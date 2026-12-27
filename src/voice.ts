// Leer en voz alta con la voz del dispositivo (expo-speech; en la web, la del navegador). Va frase a frase:
// así se sabe cuál se está diciendo para resaltarla, se puede volver a oír la anterior y se puede pausar en
// Android, que no sabe. Tiene que estar en la app porque la web no deja seleccionar el texto de las preguntas
// (ver guard.ts), que es lo que necesitan los lectores de fuera.
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Speech from 'expo-speech';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import type { Lang } from './game.ts';
import { readingNow } from './prefs.ts';
import { breaths, sayable, sentences, speakable } from './reading.ts';

/** Un texto de la pantalla. `id`: el mismo que lleva su `Rich` en `say`. `lead`: lo que se dice antes ("Opción A."). */
export type Part = { id: string; text: string; lead?: string };
type Line = { id: string; k: number; text: string }; // k = qué frase de ese texto

/** `owner`: el botón que lo puso en marcha. `on`: hablando; si no, en pausa en esa frase. `failed`: no hay voz. */
export type Voice = { owner: string | null; on: boolean; id: string | null; k: number; failed: boolean };

const QUIET: Voice = { owner: null, on: false, id: null, k: -1, failed: false };
const VOICE: Record<Lang, string> = { en: 'en-US', es: 'es-ES' };
const START_MS = 6_000; // si en este tiempo no ha empezado, es que no hay voz
const AWAKE = 'cca-quest:voice';

export const canSpeak = Platform.OS !== 'web' || (typeof window !== 'undefined' && 'speechSynthesis' in window);

let state = QUIET;
let lines: Line[] = [];
let at = 0;
let lang: Lang = 'es';
let turn = 0; // cada locución tiene el suyo: lo que avise una anterior, que se cortó, ya no cuenta
let watch: ReturnType<typeof setTimeout> | undefined;
let tongues: string[] | null = []; // en qué idiomas hay voz; null, el motor aún no lo ha dicho (ver sayLine)

// Mientras habla, la pantalla no se apaga sola: con ella apagada, la lectura se para. Cada petición espera a la
// anterior, para que ninguna se cruce y la deje encendida. Donde no se pueda, se sigue sin ello.
let awake = false;
let asked: Promise<void> = Promise.resolve();
const keepAwake = (on: boolean) => {
  if (on === awake) return;
  awake = on;
  asked = asked.then(() => (on ? activateKeepAwakeAsync(AWAKE) : deactivateKeepAwake(AWAKE))).catch(() => {});
};

const subs = new Set<() => void>();
const set = (next: Voice) => {
  state = next;
  keepAwake(next.on);
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

/** Cómo va la lectura que puso en marcha este botón o, sin decir cuál, la que haya. */
export const useVoice = (owner?: string): Voice => useSyncExternalStore(subscribe, () => (owner === undefined || state.owner === owner ? state : QUIET));

/** Qué frase de este texto se está leyendo (-1, ninguna). */
export const useSpoken = (id: string | undefined): number => useSyncExternalStore(subscribe, () => (id && state.id === id ? state.k : -1));

function hush(): number {
  clearTimeout(watch);
  Speech.stop().catch(() => {});
  return ++turn;
}

function sayLine() {
  const line = lines[at];
  const mine = ++turn;
  const { rate } = readingNow(); // en cada frase: si la cambias a media lectura, se nota en la siguiente
  clearTimeout(watch);
  if (!line) return set(QUIET);
  set({ owner: state.owner, on: true, id: line.id, k: line.k, failed: false });
  const next = () => {
    if (mine !== turn) return;
    at += 1;
    sayLine();
  };
  const fail = () => {
    if (mine !== turn) return;
    hush();
    set({ ...QUIET, owner: state.owner, failed: true });
  };
  watch = setTimeout(fail, START_MS);
  // El motor de voz de Android arranca la primera vez que se usa, y lo que se le mande antes de estar listo lo dirá
  // aunque ya se haya parado. Se espera a que diga qué voces tiene, que es cuando ha arrancado.
  if (!tongues) {
    Speech.getAvailableVoicesAsync()
      .catch(() => [])
      .then((voices) => {
        tongues = voices.map((v) => v.language);
        if (mine === turn) sayLine();
      });
    return;
  }
  // Sin voz en este idioma, lo leería la de otro y no se entendería. Si no dice cuáles tiene, se prueba.
  if (tongues.length && !tongues.some((x) => x.toLowerCase().startsWith(lang))) return fail();
  Speech.speak(line.text, {
    language: VOICE[lang],
    rate,
    onStart: () => {
      if (mine !== turn) return;
      // Alguna voz se queda sin avisar de que ha acabado: pasado de sobra el tiempo de decirla, se sigue.
      clearTimeout(watch);
      watch = setTimeout(next, 4_000 + (line.text.length * 150) / rate);
    },
    onDone: next,
    onError: fail,
  });
}

/** Empieza a leer. Si había otra lectura en marcha, la corta. */
export function play(owner: string, parts: Part[], as: Lang) {
  hush();
  lang = as;
  at = 0;
  // En la web hay que hablar en el mismo toque, sin esperar a nada. El iPhone trae voces en los dos idiomas.
  tongues = Platform.OS === 'android' ? null : Platform.OS === 'web' ? window.speechSynthesis.getVoices().map((v) => v.lang) : [];
  lines = parts.flatMap((p) =>
    sentences(p.text).flatMap((s, k) =>
      breaths([k === 0 ? p.lead : '', speakable(s.text, as)].filter(Boolean).join(' '))
        .filter(sayable)
        .map((text) => ({ id: p.id, k, text })),
    ),
  );
  state = { ...QUIET, owner };
  sayLine();
}

/** Se para en la frase en la que va; `resume` sigue desde ella. */
export function pause() {
  if (!state.on) return;
  hush();
  set({ ...state, on: false });
}

export function resume() {
  if (!state.owner || state.on) return;
  sayLine();
}

const sameSentence = (a: Line, b: Line) => a.id === b.id && a.k === b.k;

/** A la frase anterior o a la siguiente, siguiendo o no según estuviera. Después de la última, se acaba. */
export function jump(by: 1 | -1) {
  if (!state.owner || !lines.length) return;
  const starts = lines.flatMap((x, i) => (i === 0 || !sameSentence(x, lines[i - 1]) ? [i] : []));
  const now = starts.filter((i) => i <= at).length - 1;
  const to = starts[Math.max(0, now + by)];
  if (to === undefined) return silence();
  at = to;
  const { on } = state;
  hush();
  if (on) sayLine();
  else set({ ...state, id: lines[at].id, k: lines[at].k });
}

/** Calla. Con `owner`, solo si la lectura es de ese botón. */
export function silence(owner?: string) {
  if (!state.owner || (owner && state.owner !== owner)) return;
  hush();
  set(QUIET);
}
