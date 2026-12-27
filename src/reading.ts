// Lectura y accesibilidad: la parte pura (qué se puede ajustar, cómo se parte un texto en frases, cómo
// se dice en voz alta y cuánto dura un simulacro con tiempo extra). Los colores y la letra los pone
// theme.ts, se guardan en prefs.ts, la voz va en voice.ts y el panel en screens/reading.tsx.
//
// De dónde salen los valores (los enlaces, en el README):
// - Letra: ninguna tipografía "para dislexia" ha demostrado que se lea mejor con ella, y en un estudio con
//   48 personas con dislexia salieron mejor las monoespaciadas y sin serifa, como la de la app. Por eso
//   `EASY` no la cambia: es cuestión de gusto.
// - Espacios: ayudan, pero separar las letras sin separar también las palabras empeora la lectura.
//   Van siempre juntos (ver SPACE).
// - Líneas de unos 70 caracteres e interlineado de 1,5 o más: WCAG 1.4.8 y 1.4.12.
// - Voz: oír un texto ayuda a entenderlo a quien le cuesta leer.
import { EXAM, type Lang } from './game.ts';

export type Face = 'mono' | 'atkinson' | 'system';
export type Spacing = 'normal' | 'wide' | 'extra';
export type Look = 'terminal' | 'soft' | 'contrast';

export type Reading = {
  face: Face; // la letra: la del terminal, Atkinson Hyperlegible (hecha para baja visión) o la del dispositivo
  scale: number; // tamaño del texto
  spacing: Spacing; // aire entre letras, palabras y líneas, y líneas más cortas
  sentences: boolean; // cada frase en su línea
  look: Look; // colores: los de siempre, suaves o de alto contraste (cada uno, en claro y en oscuro)
  calm: boolean; // sin animaciones, parpadeos ni rótulos en mayúsculas
  rate: number; // velocidad de la voz
  extra: number; // tiempo de los simulacros, como el que se puede pedir para el examen real
};

export const CHOICES = {
  face: ['mono', 'atkinson', 'system'],
  scale: [1, 1.15, 1.3, 1.5],
  spacing: ['normal', 'wide', 'extra'],
  look: ['terminal', 'soft', 'contrast'],
  rate: [0.75, 1, 1.25],
  extra: [1, 1.25, 1.5, 2],
} as const;

/** La app de siempre. */
export const PLAIN: Reading = { face: 'mono', scale: 1, spacing: 'normal', sentences: false, look: 'terminal', calm: false, rate: 1, extra: 1 };

/** "Lectura fácil": lo que más se recomienda, de un toque. Ni la letra, ni la voz ni el tiempo: eso va aparte. */
export const EASY = { scale: 1.15, spacing: 'wide', sentences: true, look: 'soft', calm: true } as const satisfies Partial<Reading>;

/** Quita todo lo que cambia cómo se ve. La voz y el tiempo extra se quedan como los tengas. */
export const plainLook = (r: Reading): Reading => ({ ...PLAIN, rate: r.rate, extra: r.extra });
export const isEasy = (r: Reading) => (Object.keys(EASY) as (keyof typeof EASY)[]).every((k) => r[k] === EASY[k]);
export const looksPlain = (r: Reading) => (Object.keys(PLAIN) as (keyof Reading)[]).every((k) => k === 'rate' || k === 'extra' || r[k] === PLAIN[k]);

/** Lee lo guardado tal como venga: lo que no sea una de las opciones se queda como siempre. */
export function readReading(raw: unknown): Reading {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const one = <K extends keyof typeof CHOICES>(k: K) => ((CHOICES[k] as readonly unknown[]).includes(r[k]) ? r[k] : PLAIN[k]) as Reading[K];
  return {
    face: one('face'),
    scale: one('scale'),
    spacing: one('spacing'),
    look: one('look'),
    rate: one('rate'),
    extra: one('extra'),
    sentences: r.sentences === true,
    calm: r.calm === true,
  };
}

// --- Tamaño y espacios ---

/** Al agrandar, la letra pequeña (11 y 12, las notas) parte de 13: si no, seguiría siendo pequeña. */
export const sizeOf = (r: Reading, size: number) => (r.scale === 1 ? size : Math.round(Math.max(size, 13) * r.scale));

// En em. `word` es lo que se suma al espacio normal. En una monoespaciada el espacio ya es enorme (0,6 em
// frente a 0,25), así que necesita menos.
const SPACE: Record<Spacing, { line: number; letter: number; word: number; monoWord: number }> = {
  normal: { line: 1.5, letter: 0, word: 0, monoWord: 0 },
  wide: { line: 1.8, letter: 0.05, word: 0.2, monoWord: 0.1 },
  extra: { line: 2, letter: 0.12, word: 0.36, monoWord: 0.2 },
};

export const lineOf = (r: Reading, size: number) => Math.round(sizeOf(r, size) * SPACE[r.spacing].line);
export const letterOf = (r: Reading, size: number) => sizeOf(r, size) * SPACE[r.spacing].letter;
export const wordOf = (r: Reading, size: number) => sizeOf(r, size) * (r.face === 'mono' ? SPACE[r.spacing].monoWord : SPACE[r.spacing].word);

/** Ancho de una columna de unos 70 caracteres del texto normal, con los márgenes de la página y del panel. */
export const columnOf = (r: Reading) => Math.round(70 * (sizeOf(r, 15) * (r.face === 'mono' ? 0.6 : 0.5) + letterOf(r, 15))) + 64;

/** Desde qué ancho de ventana cabe el simulacro partido en dos: el caso a un lado y la pregunta al otro. */
export const splitFrom = (r: Reading) => 900 * r.scale;

// --- Frases ---

// Letras del inglés y del español. Con \p{Lu} sería más corto, pero no todos los motores de los móviles lo entienden.
const UP = 'A-ZÁÉÍÓÚÜÑ';
const LOW = 'a-záéíóúüñ';

export type Sentence = { text: string; at: number }; // `at`: dónde empieza en el texto original

const STOPS = '.!?…';
const CLOSERS = ')]"”»’';
// Un punto detrás de estas no acaba la frase. "etc." y "EE. UU." pueden acabarla: decide lo que venga detrás.
const ABBREVIATIONS = /(?:^|[\s("“«[/])(?:p|pp|ej|e\.g|i\.e|vs|cf|aprox|approx|fig|núm|art|EE|Dr|Dra|Mr|Mrs|Ms|Sr|Sra)\.$/i;
const NUMBER_ABBREVIATION = /(?:^|\s)no\.$/i; // "No. 5" es un número; "No. Hace falta…" es una frase
// (1) …; (2) …, y (3) …: un punto de una lista, detrás de un signo. "Arreglar (1) y (2)" solo los nombra.
const LIST_ITEM = /^\((?:\d{1,2}|[a-e])\)\s/;
const BEFORE_ITEM = /[:;,.](?:\s(?:and|or|y|o|e|u))?\s$/;
const STARTS = new RegExp(`[${UP}\\d\`"“«(¿¡~$]`); // con qué puede empezar una frase: con minúscula, no

const balanced = (text: string, open: string, close: string) => text.split(open).length === text.split(close).length;

/**
 * Parte un texto en frases sin perder nada: juntas dan el texto original, cada una con el espacio que la
 * separa de la siguiente. No corta dentro de `código`, comillas ni paréntesis, ni detrás de una abreviatura.
 * Los puntos de una enumeración —(1)…; (2)…— y los saltos de línea también empiezan línea.
 */
export function sentences(text: string): Sentence[] {
  const bare = text.replace(/`[^`]*`/g, (code) => 'x'.repeat(code.length)); // lo de dentro del código no cuenta
  // Con comillas o paréntesis sin cerrar no se sabe qué hay dentro: se hace como si no estuvieran.
  const quotes = (bare.split('"').length - 1) % 2 === 0;
  const pairs = [
    ['(', ')'],
    ['[', ']'],
    ['“', '”'],
    ['«', '»'],
  ].filter(([a, b]) => balanced(bare, a, b));
  const opens = pairs.map((x) => x[0]).join('');
  const closes = pairs.map((x) => x[1]).join('');
  const listed = /\(1\)\s/.test(bare) || /\(a\)\s/.test(bare);

  const cuts: number[] = [];
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < bare.length; i++) {
    const ch = bare[i];
    if (listed && depth === 0 && !quoted && LIST_ITEM.test(bare.slice(i, i + 6)) && BEFORE_ITEM.test(bare.slice(Math.max(0, i - 6), i))) cuts.push(i);
    if (quotes && ch === '"') quoted = !quoted;
    else if (opens.includes(ch)) depth += 1;
    else if (closes.includes(ch)) depth = Math.max(0, depth - 1);
    if (depth > 0 || quoted) continue;
    if (ch === '\n') {
      if (bare[i + 1] !== '\n') cuts.push(i + 1);
      continue;
    }
    // Acaba en un signo de final, o en las comillas o el paréntesis que lo encierran.
    const ends = STOPS.includes(ch) || (CLOSERS.includes(ch) && STOPS.includes(bare[i - 1] ?? ''));
    if (!ends || !/\s/.test(bare[i + 1] ?? '')) continue;
    let next = i + 1;
    while (next < bare.length && /[^\S\n]/.test(bare[next])) next += 1;
    if (next >= text.length || !STARTS.test(text[next])) continue;
    const before = bare.slice(Math.max(0, i - 12), i + 1);
    if (ABBREVIATIONS.test(before) || (NUMBER_ABBREVIATION.test(before) && /\d/.test(text[next]))) continue;
    // El número de una lista ("1. Primero") va con su frase, y el "? " que la app pone delante de las preguntas, también.
    const sofar = bare.slice(cuts.length ? cuts[cuts.length - 1] : 0, i + 1);
    if (/^\s*\d{1,2}\.$/.test(sofar) || !sayable(sofar)) continue;
    cuts.push(next);
  }
  const starts = [0, ...new Set(cuts)].filter((at, k) => k === 0 || (at > 0 && at < text.length)).sort((a, b) => a - b);
  return starts.map((at, k) => ({ text: text.slice(at, starts[k + 1]), at }));
}

/**
 * Las notas de la interfaz van como comentarios de código: "// en minúsculas. todo seguido". Con frases
 * sueltas pierden las barras y cada una sale en su línea y con su mayúscula.
 */
export function noteLines(text: string): string {
  return text
    .replace(/^\/\/ /, '')
    .replace(/([.!?])\s+/g, '$1\n')
    .split('\n')
    .reduce<string[]>((out, part) => {
      const last = out[out.length - 1];
      if (last !== undefined && ABBREVIATIONS.test(last)) out[out.length - 1] = `${last} ${part}`;
      else out.push(part);
      return out;
    }, [])
    .map((line) => line.replace(FIRST_LOW, (_, sign: string, first: string) => sign + first.toUpperCase()))
    .join('\n');
}

const FIRST_LOW = new RegExp(`^([¿¡]?)([${LOW}])`);
const LETTER = new RegExp(`[${UP}${LOW}]`);
const CAPS = new RegExp(`[${UP}]{2,}(?:\\s+[${UP}]+(?![${LOW}]))*`, 'g'); // palabras seguidas en mayúsculas
const CAPS_WORD = new RegExp(`[${UP}]+`, 'g');
// Lo que no baja a minúsculas, o no del todo.
const KEEP: Record<string, string> = Object.fromEntries(['XP', 'QR', 'PC', 'APK', 'TL', 'DR', 'VUE'].map((word) => [word, word]));
Object.assign(KEEP, { CLAUDE: 'Claude', PEARSON: 'Pearson' });

/** "▶ EMPEZAR RONDA" → "▶ Empezar ronda". Las siglas y los nombres se quedan. Solo para los rótulos de la interfaz. */
export function soften(label: string): string {
  const start = label.search(LETTER);
  return label.replace(CAPS, (run: string, at: number) => {
    const low = run.replace(CAPS_WORD, (word) => KEEP[word] ?? word.toLowerCase());
    return at === start ? low.charAt(0).toUpperCase() + low.slice(1) : low;
  });
}

/** Cómo dice un botón un lector de pantalla: sin los símbolos de los lados ni mayúsculas, que algunos deletrean. */
export const spokenLabel = (label: string) =>
  soften(label)
    .replace(/^\? |\[x\]|[[\]▶◀▸▾↻↺⟲✓✗✦✎⚑≡‹›↗⏸■♪$]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// --- En voz alta ---

const SAID: Record<Lang, [RegExp, string][]> = {
  en: [
    [/\be\.g\.,?/gi, 'for example,'],
    [/\bvs\.?(?=\s)/gi, 'versus'],
    [/\s*≠\s*/g, ' is not '],
    [/(\d)–(?=\d)/g, '$1 to '],
  ],
  es: [
    [/\bp\.\s?ej\.,?/gi, 'por ejemplo,'],
    [/\bvs\.?(?=\s)/gi, 'frente a'],
    [/\s*≠\s*/g, ' no es '],
    [/(\d)–(?=\d)/g, '$1 a '],
  ],
};

/** Los nombres de código, como se dicen: tool_use → tool use, --resume → resume, PostToolUse → Post Tool Use. */
const spokenCode = (text: string) =>
  text
    .replace(/(^|[\s(])-{1,2}(?=[A-Za-z])/g, '$1')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2');

/** Si queda algo que decir: un trozo que solo es un signo se salta. */
export const sayable = (text: string) => /\d/.test(text) || LETTER.test(text);

/** Un trozo de texto tal como se le da a la voz: sin marcas, flechas ni símbolos que leería uno a uno. */
export function speakable(text: string, lang: Lang): string {
  // En todo el texto y no solo entre comillas invertidas: las preguntas nombran el código sin ellas.
  let out = spokenCode(text.replace(/`/g, ''));
  for (const [rx, said] of SAID[lang]) out = out.replace(rx, said);
  return out
    .replace(/^\s*(?:\/\/|└|[-+?›✗✓])\s+/, '')
    .replace(/\s*(?:→|·|—|–(?=\s))\s*/g, ', ')
    .replace(/[`{}[\]<>|*#│└─═✓✗✦⚑↑↗▲▶◀]/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([,;:]),/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Trozos de hasta `max` caracteres, cortando donde ya hay una pausa (coma, punto y coma, dos puntos) o, si no
 * la hay, entre palabras. Hay navegadores que dejan una locución larga a medias.
 */
export function breaths(text: string, max = 180): string[] {
  const out: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const head = rest.slice(0, max);
    const pause = Math.max(head.lastIndexOf(', '), head.lastIndexOf('; '), head.lastIndexOf(': '));
    const cut = pause > max / 3 ? pause + 1 : head.lastIndexOf(' ');
    if (cut <= 0) break;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

const NEAR = 110; // px que se dejan por encima de lo que se está leyendo, si caben

/** A qué altura poner la pantalla (está en `y` y mide `h`) para ver lo que va de `from` a `to`. Null, si ya se ve entero. */
export function scrollFor(from: number, to: number, y: number, h: number): number | null {
  if (from >= y + 8 && to <= y + h - 8) return null;
  // Una frase más alta que la pantalla (con la letra muy grande, en un móvil) empieza arriba del todo.
  const above = Math.min(NEAR, Math.max(8, (h - (to - from)) / 3));
  return Math.max(0, from - above);
}

// --- Simulacros ---

/** Segundos de un simulacro de `n` preguntas: los 2 min por pregunta del examen real, más el tiempo extra. */
export const examSecs = (n: number, extra: number) => Math.round(n * EXAM.secsPerQuestion * extra);
