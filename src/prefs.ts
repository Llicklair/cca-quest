// Los ajustes de lectura de este dispositivo (qué es cada uno, en reading.ts). Se guardan aparte del
// progreso: no viajan con la sincronización, que en el móvil y en el PC no se lee igual, y "borrar progreso"
// no los toca. También mira si el sistema pide menos movimiento.
import { AtkinsonHyperlegible_400Regular } from '@expo-google-fonts/atkinson-hyperlegible/400Regular';
import { AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible/700Bold';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Font from 'expo-font';
import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

import { PLAIN, readReading, type Face, type Reading } from './reading.ts';

const KEY = 'cca-quest:reading';
const FACE_MS = 2_000;

export type Prefs = { reading: Reading; reduceMotion: boolean };

let state: Prefs = { reading: PLAIN, reduceMotion: false };
const subs = new Set<() => void>();
const set = (change: Partial<Prefs>) => {
  state = { ...state, ...change };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

export const usePrefs = (): Prefs => useSyncExternalStore(subscribe, () => state);
export const useReading = (): Reading => usePrefs().reading;
export const readingNow = (): Reading => state.reading;

/** Atkinson solo se carga si se elige: en la web hay que descargarla. Dice si ha llegado. */
const loadFace = (face: Face): Promise<boolean> =>
  face !== 'atkinson' || Font.isLoaded('Atkinson')
    ? Promise.resolve(true)
    : Font.loadAsync({ Atkinson: AtkinsonHyperlegible_400Regular, AtkinsonBold: AtkinsonHyperlegible_700Bold }).then(
        () => true,
        () => false,
      );

/** Lee los ajustes guardados. Hay que esperarla antes de pintar, para que la app salga ya como la quieres. */
export async function loadPrefs(): Promise<Prefs> {
  AccessibilityInfo.addEventListener('reduceMotionChanged', (reduceMotion) => set({ reduceMotion }));
  const [raw, reduceMotion] = await Promise.all([
    AsyncStorage.getItem(KEY).catch(() => null),
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false),
  ]);
  let saved: unknown = null;
  try {
    saved = raw ? JSON.parse(raw) : null;
  } catch {
    // ilegible: como siempre
  }
  const reading = readReading(saved);
  // Si tarda (la web con mala red), se empieza sin ella: detrás va la del terminal, y al llegar se cambia sola.
  await Promise.race([loadFace(reading.face), new Promise((go) => setTimeout(go, FACE_MS))]);
  set({ reading, reduceMotion });
  return state;
}

export async function setReading(change: Partial<Reading>): Promise<void> {
  if (change.face && !(await loadFace(change.face))) return; // no ha llegado: se sigue con la que había
  set({ reading: { ...state.reading, ...change } });
  AsyncStorage.setItem(KEY, JSON.stringify(state.reading)).catch(() => {});
}
