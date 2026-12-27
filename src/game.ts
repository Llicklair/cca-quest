// Lógica pura del juego: fechas, repetición espaciada, XP, niveles y racha.
// Sin React ni Expo, para poder probarla con node --test.

export type Domain = 'agentic' | 'claude-code' | 'prompting' | 'tools' | 'context';

// Los cinco dominios del examen, con la numeración y el peso (%) de la guía oficial
// (Claude Certified Architect – Foundations Exam Guide v1.0, julio 2026).
export const DOMAINS: { id: Domain; n: number; name: string; short: string; weight: number }[] = [
  { id: 'agentic', n: 1, name: 'Agentic Architecture & Orchestration', short: 'Agents', weight: 27 },
  { id: 'tools', n: 2, name: 'Tool Design & MCP Integration', short: 'Tools & MCP', weight: 18 },
  { id: 'claude-code', n: 3, name: 'Claude Code Configuration & Workflows', short: 'Claude Code', weight: 20 },
  { id: 'prompting', n: 4, name: 'Prompt Engineering & Structured Output', short: 'Prompting', weight: 20 },
  { id: 'context', n: 5, name: 'Context Management & Reliability', short: 'Context', weight: 15 },
];

export type Setting = 'support' | 'codegen' | 'research' | 'devprod' | 'ci' | 'extraction';

// Los seis escenarios oficiales; el examen saca cuatro al azar.
export const SETTINGS: Record<Setting, { name: string; emoji: string }> = {
  support: { name: 'Customer Support Resolution Agent', emoji: '🎧' },
  codegen: { name: 'Code Generation with Claude Code', emoji: '⌨️' },
  research: { name: 'Multi-Agent Research System', emoji: '🔭' },
  devprod: { name: 'Developer Productivity with Claude', emoji: '🧰' },
  ci: { name: 'Claude Code for Continuous Integration', emoji: '🔁' },
  extraction: { name: 'Structured Data Extraction', emoji: '🧾' },
};

export type Question = {
  id: string;
  domain: Domain;
  setting?: Setting; // escenario oficial en el que se enmarca
  ts?: string; // task statement de la guía que evalúa, p. ej. '1.4'
  scenario: string;
  ask: string;
  options: string[];
  answer: number; // índice en options (en las de respuesta múltiple, la primera buena)
  answers?: number[]; // solo en las de respuesta múltiple ("select 2"): todas las buenas, en orden
  why: string[]; // una explicación por opción, en el mismo orden
  rule: string; // la idea que hay que llevarse
  // Solo en las de calibración (questions-calibration.ts):
  twist?: string; // las palabras de `ask` que le dan la vuelta (NOT, LEAST, FIRST…), resaltadas mientras se contesta
  clue?: string; // la frase de `scenario` que decide la respuesta, resaltada al corregir
  traps?: (Trap | null)[]; // la trampa que representa cada opción mala (null en la buena), en el orden de options
  pair?: string; // la gemela: el mismo caso con una frase cambiada y otra respuesta buena
};

/** Las trampas en las que se cae en el examen real (ver calibration.ts para sus nombres y explicaciones). */
export type Trap =
  | 'invented'
  | 'overforce'
  | 'underforce'
  | 'capacity'
  | 'overbuild'
  | 'wrong-diagnosis'
  | 'mixed-up'
  | 'voting'
  | 'ignored-clue'
  | 'negation'
  | 'order';

// --- Respuesta múltiple ---
// El examen real tiene preguntas de "elige 2" (guía v1.0). Lo elegido en una de ellas se guarda
// como máscara de bits (opciones 0 y 2 → 0b101), así que en el progreso, los simulacros a medias y
// la sincronización sigue siendo un número, como el índice elegido en las de una respuesta.

export const isMulti = (q: Question) => (q.answers?.length ?? 0) > 1;

/** Las opciones buenas, como índices originales. */
export const rightOf = (q: Question) => q.answers ?? [q.answer];

export const maskOf = (picked: number[]) => picked.reduce((m, i) => m | (1 << i), 0);

/** Lo elegido como lista de índices originales: el índice tal cual, o lo que marca la máscara. */
export const pickedOf = (q: Question, picked: number): number[] =>
  isMulti(q) ? q.options.map((_, i) => i).filter((i) => picked & (1 << i)) : [picked];

/** Acierto: en las de respuesta múltiple, exactamente las buenas (sin puntos parciales, como en el examen). */
export const isRight = (q: Question, picked: number | null | undefined) =>
  picked !== null && picked !== undefined && (isMulti(q) ? picked === maskOf(q.answers!) : picked === q.answer);

// --- Días locales como 'YYYY-MM-DD' ---

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const parts = (day: string) => day.split('-').map(Number) as [number, number, number];

export function addDays(day: string, n: number): string {
  const [y, m, d] = parts(day);
  return dayKey(new Date(y, m - 1, d + n));
}

/** Días de a hasta b (b - a). */
export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = parts(a);
  const [yb, mb, db] = parts(b);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86_400_000);
}

export function at(day: string, hour: number, minute: number): Date {
  const [y, m, d] = parts(day);
  return new Date(y, m - 1, d, hour, minute);
}

// --- Repetición espaciada (cajas de Leitner) ---

// Días hasta volver a ver una pregunta según su caja. Fallar la manda a la caja 1
// (vuelve mañana); acertar la sube una caja, y acertarla a la primera ya la deja en la 2.
export const INTERVALS = [0, 1, 3, 7, 16];
export const MASTERED = 4;

export type Card = { box: number; due: string; seen: number; right: number; last?: number }; // last = opción elegida la última vez

export function review(card: Card | undefined, correct: boolean, today: string, picked?: number): Card {
  const box = !correct ? 1 : card ? Math.min(card.box + 1, MASTERED) : 2;
  return {
    box,
    due: addDays(today, INTERVALS[box]),
    seen: (card?.seen ?? 0) + 1,
    right: (card?.right ?? 0) + (correct ? 1 : 0),
    ...(picked === undefined ? {} : { last: picked }),
  };
}

// --- Progreso ---

export const GOAL = 5; // preguntas al día para mantener la racha

export type Lang = 'en' | 'es';
export type Theme = 'dark' | 'light';

/** Lo traducible de una pregunta. */
export type QuestionText = { scenario: string; ask: string; options: string[]; why: string[]; rule: string; twist?: string; clue?: string };

/** Texto en los dos idiomas: inglés como el examen, español para cuando algo no se entienda. */
export type Bi = { en: string; es: string };

export type Lesson = { ts: string; title: Bi; tldr: Bi; ideas: Bi[]; traps: Bi[]; example: Bi };

// Lo que acompaña al texto de una lección: un diagrama para ver el mecanismo y un
// ejercicio de clasificar casos para practicar la decisión, como en el examen.
export type FlowStep = { label: Bi; note: Bi; loop?: number }; // loop: índice del paso al que se vuelve
export type Side = { label: Bi; body: Bi; tone: 'bad' | 'good' | 'neutral' };
export type Visual = { kind: 'flow'; title: Bi; steps: FlowStep[] } | { kind: 'compare'; title: Bi; sides: [Side, Side]; why: Bi };
export type Drill = { title: Bi; buckets: Bi[]; items: { text: Bi; bucket: number; why: Bi }[] };
export type LessonExtra = { ts: string; plain: Bi; see: Visual; drill: Drill }; // plain: la idea con una analogía cotidiana
export type Flashcard = { id: string; ts: string; front: Bi; back: Bi };
export type Term = { term: string; domain: Domain; def: Bi };

export type Progress = {
  xp: number;
  cards: Record<string, Card>; // preguntas y fichas, cada una por su id
  lessons: Record<string, string>; // task statement → día en que se leyó la lección
  videos?: Record<string, string>; // task statement → día en que se vio entero su clip; sin ninguno, ni la clave
  lang: Lang;
  theme: Theme; // oscuro o claro; de cada dispositivo, como los avisos
  streak: number; // días seguidos cumpliendo la meta, hasta goalDay
  best: number;
  goalDay: string | null; // último día en que se cumplió la meta
  day: string; // día al que se refieren answered y correct
  answered: number;
  correct: number;
  bestCombo: number;
  reminder: { on: boolean; hour: number; minute: number };
  history: Record<string, number>; // día → preguntas y fichas contestadas (para el mapa de actividad)
  exams: ExamResult[]; // simulacros, el más reciente primero
  examDraft: ExamDraft | null; // simulacro a medias, para seguir otro rato
  stamp: number; // hora (ms) del último cambio, para saber qué copia es la más reciente al sincronizar
  profile: Profile | null; // quién eres en el quiz en grupo y en la clasificación; viaja con la sincronización
  claudeChat?: string | null; // tu chat de claude.ai, para mandar ahí todos los "pregúntale a Claude"; viaja con la sincronización
};

/** El mismo id en todos tus dispositivos vinculados. `public`: si sales en la clasificación con tu progreso. */
export type Profile = { id: string; name: string; public: boolean };

export type ExamResult = {
  label: string; // 'exam 1'…'exam 4', 'random', 'quick', 'exam-level' (66), 'exam-level 60', 'calibration A' o 'calibration B'
  day: string;
  right: number;
  total: number;
  secs: number;
  byDomain: Partial<Record<Domain, [number, number]>>; // [aciertos, preguntas]
  slots?: SavedSlot[]; // las preguntas y lo que contestaste, para volver a verlas (no está en los simulacros antiguos)
};

/**
 * Una pregunta de un simulacro hecho: cuál, en qué orden salieron sus opciones y qué elegiste.
 * `sure`: si marcaste que estabas seguro (true) o que dudabas (false); en la calibración siempre, en el resto si quisiste.
 */
export type SavedSlot = { id: string; order: number[]; picked: number | null; flag?: boolean; note?: string; sure?: boolean };

/** Lo que se guarda de cada pregunta al entregar: sin marcas ni notas vacías, para que ocupe poco. */
export function savedSlots(
  slots: { q: Question; order: number[]; picked: number | null; flag?: boolean; note?: string; sure?: boolean | null }[],
): SavedSlot[] {
  return slots.map(({ q, order, picked, flag, note, sure }) => ({
    id: q.id,
    order,
    picked,
    ...(flag ? { flag: true } : {}),
    ...(note?.trim() ? { note: note.trim() } : {}),
    ...(typeof sure === 'boolean' ? { sure } : {}),
  }));
}

/**
 * Las preguntas de un simulacro ya hecho, para repasarlo. Con lo guardado al entregar, tal cual
 * (`known`). Los antiguos no guardaban nada: si era uno fijo (`fixed`, por su etiqueta) y cuadra en
 * número de preguntas por dominio, salen sus preguntas sin tus respuestas (`picked` undefined).
 */
export function replayExam(
  e: ExamResult,
  byId: Map<string, Question>,
  fixed: Record<string, Question[]>,
): { known: boolean; slots: { q: Question; order: number[]; picked?: number | null; flag?: boolean; note?: string; sure?: boolean }[] } | null {
  if (e.slots) {
    const slots = e.slots.flatMap((x) => {
      const q = byId.get(x.id);
      return q ? [{ q, order: x.order, picked: x.picked, flag: x.flag, note: x.note, sure: x.sure }] : [];
    });
    return slots.length ? { known: true, slots } : null;
  }
  const qs = fixed[e.label];
  if (!qs || qs.length !== e.total) return null;
  const count = (d: Domain) => qs.filter((q) => q.domain === d).length;
  if (DOMAINS.some((d) => count(d.id) !== (e.byDomain[d.id]?.[1] ?? 0))) return null;
  return { known: false, slots: qs.map((q) => ({ q, order: q.options.map((_, k) => k) })) };
}

export function fresh(today: string): Progress {
  return {
    xp: 0,
    cards: {},
    lessons: {},
    lang: 'en',
    theme: 'dark',
    streak: 0,
    best: 0,
    goalDay: null,
    day: today,
    answered: 0,
    correct: 0,
    bestCombo: 0,
    reminder: { on: true, hour: 19, minute: 30 },
    history: {},
    exams: [],
    examDraft: null,
    stamp: 0,
    profile: null,
  };
}

/** Suma actividad al día de hoy (para el mapa de actividad). */
const bump = (h: Record<string, number>, day: string) => ({ ...h, [day]: (h[day] ?? 0) + 1 });

/** Al cambiar de día se ponen a cero los contadores de hoy. */
export function rollDay(p: Progress, today: string): Progress {
  return p.day === today ? p : { ...p, day: today, answered: 0, correct: 0 };
}

/** La racha sigue viva si se cumplió la meta hoy o ayer. */
export function liveStreak(p: Progress, today: string): number {
  return p.goalDay === today || p.goalDay === addDays(today, -1) ? p.streak : 0;
}

export const goalDone = (p: Progress, today: string) => p.day === today && p.answered >= GOAL;

// --- XP y niveles ---

export const XP = {
  right: 10,
  combo3: 5,
  combo5: 10,
  wrong: 2,
  goal: 25,
  session: 10,
  perfect: 30,
  lesson: 15, // la primera vez que se lee hasta el final
  video: 15, // la primera vez que se ve entero
  knew: 3, // ficha que ya se sabía
  again: 1, // ficha que hay que repasar
};

/** Un título por nivel del 1 al 10; a partir de ahí, uno por tramo (TIERS). */
export const LEVELS = [
  'Prompt Rookie',
  'Token Tinkerer',
  'Tool Smith',
  'Context Keeper',
  'Hook Handler',
  'Subagent Wrangler',
  'Orchestrator',
  'Harness Builder',
  'Claude Architect',
  'Certified Legend',
];

/** [primer nivel, título] de cada tramo después del 10: el título vale hasta que empieza el siguiente. */
export const TIERS: [number, string][] = [
  [10, 'Certified Legend'],
  [25, 'Agent Whisperer'],
  [50, 'MCP Maestro'],
  [100, 'Context Sage'],
  [200, 'Swarm Conductor'],
  [300, 'Eval Oracle'],
  [400, 'Prompt Alchemist'],
  [500, 'Token Titan'],
  [600, 'Harness Sovereign'],
  [700, 'Loop Grandmaster'],
  [800, 'Model Whisperer'],
  [900, 'Grand Architect'],
  [1000, 'Claude Ascendant'],
];

export const MAX_LEVEL = 1000;

/**
 * XP con la que empieza el nivel n (desde 1). Hasta el 10, 50·n·(n−1): 0, 100, 300, 600… 4500.
 * Después, 1000 por nivel, lo mismo que costaba pasar del 9 al 10: el 11 en 5500, el 100 en 94 500
 * y el 1000 en 994 500.
 */
export const levelStart = (n: number) => (n <= 10 ? 50 * n * (n - 1) : 4500 + 1000 * (n - 10));

export type Level = { n: number; title: string; from: number; to: number | null };

/** El nivel como nombre de usuario de terminal: 'Tool Smith' → 'tool_smith'. */
export const handle = (title: string) => title.toLowerCase().replace(/ /g, '_');

const titleOf = (n: number) => (n <= LEVELS.length ? LEVELS[n - 1] : TIERS.filter(([from]) => from <= n).pop()![1]);

export function levelOf(xp: number): Level {
  let n = 1;
  if (xp >= levelStart(10)) n = Math.min(MAX_LEVEL, 10 + Math.floor((xp - levelStart(10)) / 1000));
  else while (xp >= levelStart(n + 1)) n++;
  return { n, title: titleOf(n), from: levelStart(n), to: n < MAX_LEVEL ? levelStart(n + 1) : null };
}

export type Outcome = {
  progress: Progress;
  gained: number;
  combo: number;
  goalJustMet: boolean;
  levelUp: Level | null;
  recovered: boolean; // la última vez la fallaste y esta la aciertas
};

/** Apunta una respuesta: caja de la pregunta, XP con combo, meta del día y racha. */
export function answer(p0: Progress, id: string, correct: boolean, combo: number, today: string, picked?: number): Outcome {
  const p = rollDay(p0, today);
  const nextCombo = correct ? combo + 1 : 0;
  let gained = correct ? XP.right + (nextCombo >= 5 ? XP.combo5 : nextCombo >= 3 ? XP.combo3 : 0) : XP.wrong;

  const answered = p.answered + 1;
  const goalJustMet = p.answered < GOAL && answered >= GOAL;
  let { streak, best, goalDay } = p;
  if (goalJustMet) {
    gained += XP.goal;
    streak = liveStreak(p, today) + 1;
    best = Math.max(best, streak);
    goalDay = today;
  }

  const progress: Progress = {
    ...p,
    xp: p.xp + gained,
    cards: { ...p.cards, [id]: review(p.cards[id], correct, today, picked) },
    answered,
    correct: p.correct + (correct ? 1 : 0),
    bestCombo: Math.max(p.bestCombo, nextCombo),
    streak,
    best,
    goalDay,
    history: bump(p.history, today),
  };
  return { progress, gained, combo: nextCombo, goalJustMet, levelUp: levelChange(p.xp, progress.xp), recovered: correct && p.cards[id]?.box === 1 };
}

export function sessionBonus(right: number, total: number): number {
  if (total === 0) return 0;
  return right === total ? XP.perfect : XP.session;
}

export function addXp(p: Progress, n: number): { progress: Progress; levelUp: Level | null } {
  const progress = { ...p, xp: p.xp + n };
  return { progress, levelUp: levelChange(p.xp, progress.xp) };
}

function levelChange(before: number, after: number): Level | null {
  const l = levelOf(after);
  return l.n > levelOf(before).n ? l : null;
}

// --- Sesiones ---

export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Las preguntas que toca repasar, las más atrasadas y flojas antes. Mientras queden
 * preguntas sin ver solo vuelven las falladas: las acertadas esperan a que se haya
 * visto todo el banco, porque repetir lo que ya se sabe mientras quedan nuevas se
 * siente como preguntas repetidas.
 */
function dueReviews(qs: Question[], p: Progress, day: string): Question[] {
  const card = (q: Question) => p.cards[q.id];
  const unseenLeft = qs.some((q) => !card(q));
  return qs
    .filter((q) => card(q) && card(q).due <= day && (!unseenLeft || card(q).box === 1))
    .sort((a, b) => card(a).due.localeCompare(card(b).due) || card(a).box - card(b).box);
}

/**
 * Las preguntas de una ronda: primero los repasos que tocan (ver dueReviews),
 * siempre con al menos una nueva si quedan, elegida del dominio que va más
 * retrasado respecto a su peso en el examen. Si no hay bastantes, se adelantan
 * repasos de las cajas más bajas.
 */
export function buildSession(
  qs: Question[],
  p: Progress,
  today: string,
  size = GOAL,
  rand: () => number = Math.random,
): Question[] {
  const card = (q: Question) => p.cards[q.id];
  const due = dueReviews(qs, p, today);
  const unseen = qs.filter((q) => !card(q));

  const picked: Question[] = [];
  const wantNew = unseen.length > 0 ? Math.max(1, size - due.length) : 0;
  picked.push(...due.slice(0, size - Math.min(wantNew, size)));

  const seenIn = (d: Domain) => qs.filter((q) => q.domain === d && (card(q) || picked.includes(q))).length;
  while (picked.length < size) {
    const left = unseen.filter((q) => !picked.includes(q));
    if (left.length === 0) break;
    const domains = DOMAINS.filter((d) => left.some((q) => q.domain === d.id));
    const behind = domains.reduce((a, b) => (seenIn(b.id) / b.weight < seenIn(a.id) / a.weight ? b : a));
    const pool = left.filter((q) => q.domain === behind.id);
    picked.push(pool[Math.floor(rand() * pool.length)]);
  }

  if (picked.length < size) {
    const early = qs
      .filter((q) => card(q) && !picked.includes(q))
      .sort((a, b) => card(a).box - card(b).box || card(a).due.localeCompare(card(b).due));
    picked.push(...early.slice(0, size - picked.length));
  }
  return shuffle(picked, rand);
}

// --- Lecciones y fichas ---

/** Marca una lección como leída; solo da XP la primera vez. */
export function readLesson(p: Progress, ts: string, today: string): { progress: Progress; gained: number; levelUp: Level | null } {
  if (p.lessons[ts]) return { progress: p, gained: 0, levelUp: null };
  const { progress, levelUp } = addXp({ ...p, lessons: { ...p.lessons, [ts]: today } }, XP.lesson);
  return { progress, gained: XP.lesson, levelUp };
}

/** Marca un clip como visto; como las lecciones, solo da XP la primera vez. */
export function watchVideo(p: Progress, ts: string, today: string): { progress: Progress; gained: number; levelUp: Level | null } {
  if (p.videos?.[ts]) return { progress: p, gained: 0, levelUp: null };
  const { progress, levelUp } = addXp({ ...p, videos: { ...p.videos, [ts]: today } }, XP.video);
  return { progress, gained: XP.video, levelUp };
}

/** Repaso de una ficha: “me la sabía” la sube de caja, “otra vez” la trae mañana. */
export function reviewCard(p: Progress, id: string, knew: boolean, today: string) {
  const gained = knew ? XP.knew : XP.again;
  const { progress, levelUp } = addXp(
    { ...p, cards: { ...p.cards, [id]: review(p.cards[id], knew, today) }, history: bump(p.history, today) },
    gained,
  );
  return { progress, gained, levelUp };
}

/** Las fichas de un mazo: primero las que tocan, luego nuevas, y si faltan, repasos adelantados. */
export function deckSession<T extends { id: string }>(
  deck: T[],
  p: Progress,
  today: string,
  size = 10,
  rand: () => number = Math.random,
): T[] {
  const card = (c: T) => p.cards[c.id];
  const due = deck
    .filter((c) => card(c) && card(c).due <= today)
    .sort((a, b) => card(a).due.localeCompare(card(b).due) || card(a).box - card(b).box);
  const unseen = shuffle(
    deck.filter((c) => !card(c)),
    rand,
  );
  const early = deck
    .filter((c) => card(c) && card(c).due > today)
    .sort((a, b) => card(a).box - card(b).box || card(a).due.localeCompare(card(b).due));
  return shuffle([...due, ...unseen, ...early].slice(0, size), rand);
}

export function deckDue(deck: { id: string }[], p: Progress, day: string): number {
  return deck.filter((c) => p.cards[c.id] && p.cards[c.id].due <= day).length;
}

// --- Dominio y preparación ---

/** De 0 a 1: media de la caja de cada pregunta sobre la caja de dominada. */
export function mastery(qs: Question[], p: Progress, domain?: Domain, ts?: string): number {
  const list = qs.filter((q) => (!domain || q.domain === domain) && (!ts || q.ts === ts));
  if (list.length === 0) return 0;
  return list.reduce((s, q) => s + (p.cards[q.id]?.box ?? 0), 0) / (list.length * MASTERED);
}

/** De 0 a 1: el dominio de cada parte ponderado por su peso en el examen. */
export function readiness(qs: Question[], p: Progress): number {
  return DOMAINS.reduce((s, d) => s + (d.weight / 100) * mastery(qs, p, d.id), 0);
}

/** Los repasos que traerá la ronda: los mismos que elige buildSession. */
export function dueCount(qs: Question[], p: Progress, day: string): number {
  return dueReviews(qs, p, day).length;
}

// --- Qué hacer ahora ---

export type Todo =
  | { kind: 'round'; done: boolean; left: number }
  | { kind: 'lesson'; ts: string }
  | { kind: 'cards'; due: number }
  | { kind: 'misses'; count: number };

/** La lista de tareas del día: la ronda, la siguiente lección sin leer y las fichas pendientes. */
export function todo(p: Progress, today: string, lessons: { ts: string }[], deck: { id: string }[], failed = 0): Todo[] {
  const list: Todo[] = [{ kind: 'round', done: goalDone(p, today), left: Math.max(0, GOAL - (p.day === today ? p.answered : 0)) }];
  const unread = lessons.find((l) => !p.lessons[l.ts]);
  if (unread) list.push({ kind: 'lesson', ts: unread.ts });
  const due = deckDue(deck, p, today);
  if (due > 0) list.push({ kind: 'cards', due });
  if (failed > 0) list.push({ kind: 'misses', count: failed });
  return list;
}

/**
 * Días desde lo último que estudiaste (preguntas, fichas, lecciones o clips), o null si aún no has empezado.
 * Desde 2 ha pasado al menos un día entero sin venir, y la racha se ha perdido.
 */
export function daysAway(p: Progress, today: string): number | null {
  const days = [...Object.keys(p.history), ...Object.values(p.lessons), ...Object.values(p.videos ?? {})];
  return days.length ? daysBetween(days.reduce((a, b) => (a > b ? a : b)), today) : null;
}

/** Actividad de las últimas `weeks` semanas: una columna por semana (lunes a domingo); null = futuro. */
export function heatmap(p: Progress, today: string, weeks = 12): (number | null)[][] {
  const [y, m, d] = today.split('-').map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7; // 0 = lunes
  const monday = addDays(today, -weekday - 7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = addDays(monday, w * 7 + i);
      return day > today ? null : (p.history[day] ?? 0);
    }),
  );
}

// --- Simulacros de examen ---

// Como el real: 60 preguntas en 120 minutos, 4 escenarios de 6 con 15 preguntas cada uno.
// Los de nivel real tienen los 6 escenarios: el completo, 11 de cada uno (66, 2h12); el de 2 h, 10 de cada uno (60).
export const EXAM = { scenarios: 4, perScenario: 15, quickPerScenario: 5, levelPerScenario: 10, secsPerQuestion: 120, target: 0.72 };

// Los cuatro simulacros fijos, para poder repetirlos y comparar. Cada escenario sale en 2 o 3.
export const FIXED_EXAMS: Setting[][] = [
  ['support', 'codegen', 'research', 'ci'],
  ['devprod', 'extraction', 'support', 'research'],
  ['codegen', 'ci', 'extraction', 'devprod'],
  ['research', 'support', 'extraction', 'codegen'],
];

/** Generador repetible (para que los simulacros fijos sean siempre los mismos). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/**
 * Los simulacros fijos. Se eligen las preguntas de una en una, turnándose entre los
 * escenarios del examen: primero las que menos han salido en los anteriores (así se
 * repite lo mínimo) y, entre esas, las del dominio que más se aleja de su peso.
 */
export function fixedExams(qs: Question[], per = EXAM.perScenario): Question[][] {
  const used = new Map<string, number>();
  return FIXED_EXAMS.map((settings, n) => {
    const total = settings.length * per;
    const count = new Map<Domain, number>();
    const deficit = (d: Domain) => (total * (DOMAINS.find((x) => x.id === d)!.weight / 100)) - (count.get(d) ?? 0);
    const pools = settings.map((setting, k) => shuffle(qs.filter((q) => q.setting === setting), seeded(1000 * (n + 1) + k)));
    const picked: Question[][] = settings.map(() => []);
    for (let round = 0; round < per; round++) {
      pools.forEach((pool, k) => {
        const left = pool.filter((q) => !picked[k].includes(q));
        if (left.length === 0) return;
        const best = left.reduce((a, b) => {
          const reuse = (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0);
          if (reuse !== 0) return reuse > 0 ? b : a;
          return deficit(b.domain) > deficit(a.domain) ? b : a;
        });
        picked[k].push(best);
        count.set(best.domain, (count.get(best.domain) ?? 0) + 1);
      });
    }
    for (const q of picked.flat()) used.set(q.id, (used.get(q.id) ?? 0) + 1);
    return picked.flatMap((group, k) => shuffle(group, seeded(7 * (n + 1) + k)));
  });
}

/**
 * Simulacro al azar: escenarios al azar y sus preguntas, agrupadas por escenario. Con
 * progreso, primero salen las nunca acertadas (sin ver o falladas la última vez) y
 * luego las acertadas de caja más baja, para que un simulacro tras otro repita lo mínimo.
 */
export function buildExam(
  qs: Question[],
  rand: () => number = Math.random,
  scenarios = EXAM.scenarios,
  perScenario = EXAM.perScenario,
  p?: Progress,
): Question[] {
  const rank = (q: Question) => {
    const box = p?.cards[q.id]?.box ?? 0;
    return box <= 1 ? 0 : box;
  };
  const settings = shuffle(Object.keys(SETTINGS) as Setting[], rand)
    .filter((s) => qs.filter((q) => q.setting === s).length >= perScenario)
    .slice(0, scenarios);
  return settings.flatMap((s) =>
    shuffle(
      shuffle(qs.filter((q) => q.setting === s), rand)
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, perScenario),
      rand,
    ),
  );
}

/** El simulacro nivel examen: todas sus preguntas, agrupadas por escenario y siempre en el mismo orden. */
export function levelExam(qs: Question[]): Question[] {
  return (Object.keys(SETTINGS) as Setting[]).flatMap((s, k) => shuffle(qs.filter((q) => q.setting === s), seeded(500 + k)));
}

/**
 * Las preguntas que entran en las rondas y el repaso: el banco y, de las de nivel examen,
 * solo las que ya salieron en su simulacro. Así no se gastan antes de hacerlo, y las falladas vuelven.
 */
export function roundPool(base: Question[], level: Question[], p: Progress): Question[] {
  return [...base, ...level.filter((q) => p.cards[q.id])];
}

/** Simulacro a medias: lo justo para retomarlo donde se dejó. */
export type ExamDraft = {
  label: string;
  ids: string[];
  orders: number[][]; // orden en que se muestran las opciones de cada pregunta
  picked: (number | null)[]; // índice original elegido, o máscara en las de respuesta múltiple
  i: number;
  elapsed: number; // segundos consumidos
  limit: number; // segundos totales
  flags?: boolean[]; // marcadas para revisar, como el "Flag question" del examen (no están en borradores antiguos)
  notes?: string[]; // el comentario que dejaste en cada pregunta, que sale luego en el informe
  sure?: (boolean | null)[]; // seguro (true), dudo (false) o sin marcar (null); en la calibración, obligatorio
  shown?: boolean[]; // las ya corregidas al momento (todas en la calibración), cuya respuesta ya no se puede cambiar
};

/** Nota de un simulacro. `picked` es el índice original elegido (la máscara, en las de respuesta múltiple) o null si se quedó sin contestar. */
export function examResult(items: { q: Question; picked: number | null }[], day: string, secs: number, label = 'quick'): ExamResult {
  const byDomain: ExamResult['byDomain'] = {};
  let right = 0;
  for (const { q, picked } of items) {
    const ok = isRight(q, picked);
    if (ok) right++;
    const [r, t] = byDomain[q.domain] ?? [0, 0];
    byDomain[q.domain] = [r + (ok ? 1 : 0), t + 1];
  }
  return { label, day, right, total: items.length, secs, byDomain };
}

/** Los dos simulacros "nivel real", los únicos cuya nota pondera por dominio: el completo (66) y el de 60 en 2 h. */
export const EXAM_LEVEL_LABEL = 'exam-level';
export const EXAM_LEVEL_60_LABEL = 'exam-level 60';

/** Nota ponderada por el peso oficial de cada dominio, de 0 a 1. Solo cuentan los dominios con preguntas (se renormaliza). */
export function weightedScore(byDomain: ExamResult['byDomain']): number {
  let sum = 0;
  let weights = 0;
  for (const d of DOMAINS) {
    const [r, t] = byDomain[d.id] ?? [0, 0];
    if (t > 0) {
      sum += (d.weight * r) / t;
      weights += d.weight;
    }
  }
  return weights ? sum / weights : 0;
}

/** Las dos tandas de calibración: preguntas que no salen en ningún otro sitio, para hacer una vez antes del examen. */
export const CALIBRATION_LABELS = ['calibration A', 'calibration B'] as const;
export const isCalibration = (label: string): boolean => (CALIBRATION_LABELS as readonly string[]).includes(label);

/** Si la nota de este simulacro se pondera por dominio: los de nivel real y la calibración. */
export const isWeighted = (label: string): boolean => label === EXAM_LEVEL_LABEL || label === EXAM_LEVEL_60_LABEL || isCalibration(label);

/** Nota de un intento (de 0 a 1): ponderada en el nivel real, aciertos/preguntas en el resto. */
export function scoreOf(e: ExamResult): number {
  if (isWeighted(e.label)) return weightedScore(e.byDomain);
  return e.total ? e.right / e.total : 0;
}

/** Mejor nota (de 0 a 1) de un simulacro concreto, o null si no se ha hecho. */
export function bestScore(p: Progress, label: string): number | null {
  const mine = p.exams.filter((e) => e.label === label);
  return mine.length ? Math.max(...mine.map(scoreOf)) : null;
}

/** Lo que identifica un simulacro hecho, también en la copia que llega de otro dispositivo. */
export const examKey = (e: ExamResult) => `${e.label}|${e.day}|${e.secs}|${e.right}/${e.total}`;

/**
 * El intento anterior de este mismo simulacro, o null si es el primero (el historial va del más
 * reciente al más antiguo). En la calibración, para ver si vas mejorando de un intento a otro.
 */
export function previousAttempt(p: Progress, e: ExamResult): ExamResult | null {
  const k = p.exams.findIndex((x) => examKey(x) === examKey(e));
  return (k >= 0 ? p.exams.slice(k + 1) : p.exams).find((x) => x.label === e.label) ?? null;
}

/**
 * El dominio que más subiría la nota de este simulacro: donde se dejó más puntos, contados como los cuenta
 * su nota (ver scoreOf). Si empatan, el que más pesa en el examen. Null si no se falló nada.
 */
export function mostToGain(e: ExamResult): (typeof DOMAINS)[number] | null {
  const lost = (d: (typeof DOMAINS)[number]) => {
    const [r, t] = e.byDomain[d.id] ?? [0, 0];
    return t === 0 ? 0 : isWeighted(e.label) ? (d.weight * (t - r)) / t : t - r;
  };
  const top = [...DOMAINS].sort((a, b) => lost(b) - lost(a) || b.weight - a.weight)[0];
  return lost(top) > 0 ? top : null;
}

// --- Fallos ---

/** Las preguntas que se fallaron la última vez que salieron (caja 1), las más recientes primero. */
export function misses(qs: Question[], p: Progress): Question[] {
  return qs
    .filter((q) => p.cards[q.id]?.box === 1)
    .sort((a, b) => p.cards[b.id].due.localeCompare(p.cards[a.id].due) || a.id.localeCompare(b.id));
}
