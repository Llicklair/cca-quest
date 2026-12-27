// Lectura y accesibilidad: que los colores se lean, que partir un texto en frases no pierda ni estropee
// nada (se prueba con todo el contenido de la app) y que lo que se dice en voz alta se entienda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easyToRead } from '../src/ask.ts';
import { BANK, BANK_ES, CALIBRATION, LEVEL_BANK } from '../src/bank.ts';
import { EXTRAS } from '../src/extras.ts';
import { FLASHCARDS } from '../src/flashcards.ts';
import type { Bi } from '../src/game.ts';
import { TERMS } from '../src/glossary.ts';
import { LESSONS } from '../src/lessons.ts';
import {
  CHOICES,
  EASY,
  PLAIN,
  breaths,
  examSecs,
  isEasy,
  letterOf,
  looksPlain,
  noteLines,
  plainLook,
  readReading,
  scrollFor,
  sentences,
  sizeOf,
  soften,
  speakable,
  spokenLabel,
  wordOf,
} from '../src/reading.ts';
import { PALETTES } from '../src/theme.ts';

const split = (text: string) => sentences(text).map((x) => x.text.trim());

// --- Colores ---

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('todos los colores de texto se leen sobre todos los fondos (WCAG: 4,5:1, y 7:1 en alto contraste)', () => {
  const texts = ['text', 'muted', 'green', 'amber', 'cyan', 'red', 'violet', 'pink'] as const;
  const pairs = [
    ...texts.flatMap((t) => (['bg', 'panel', 'greenBg', 'amberBg', 'redBg'] as const).map((b) => [t, b] as const)),
    ['text', 'spokenBg'] as const, // la frase que se lee en voz alta va siempre en `text`, y el código en `cyan`
    ['cyan', 'spokenBg'] as const,
  ];
  for (const [look, themes] of Object.entries(PALETTES))
    for (const [theme, p] of Object.entries(themes))
      for (const [text, back] of pairs) {
        const ratio = contrast(p[text], p[back]);
        assert.ok(ratio >= (look === 'contrast' ? 7 : 4.5), `${look} ${theme}: ${text} sobre ${back} da ${ratio.toFixed(2)}`);
      }
});

// --- Ajustes ---

test('lo guardado se lee aunque venga estropeado o de otra versión', () => {
  assert.deepEqual(readReading(null), PLAIN);
  assert.deepEqual(readReading('{'), PLAIN);
  assert.deepEqual(readReading({ face: 'comic', scale: 9, spacing: 1, sentences: 'yes', calm: 1, extra: '2' }), PLAIN);
  const mine = { ...PLAIN, ...EASY, face: 'atkinson', rate: 0.75, extra: 1.5 };
  assert.deepEqual(readReading(JSON.parse(JSON.stringify(mine))), mine);
});

test('la lectura fácil se pone y se quita sin tocar la voz ni el tiempo extra', () => {
  const mine = { ...PLAIN, rate: 0.75, extra: 1.5 };
  assert.ok(looksPlain(mine));
  const easy = { ...mine, ...EASY };
  assert.ok(isEasy(easy) && !looksPlain(easy));
  assert.deepEqual(plainLook(easy), mine);
});

test('sin tocar nada, el texto sale como siempre; al agrandarlo, también la letra pequeña', () => {
  assert.equal(sizeOf(PLAIN, 11), 11);
  assert.equal(letterOf(PLAIN, 15) + wordOf(PLAIN, 15), 0);
  for (const scale of CHOICES.scale.slice(1)) assert.ok(sizeOf({ ...PLAIN, scale }, 11) >= 13 * scale - 1);
});

test('las letras nunca se separan más que las palabras: así leer costaría más, no menos', () => {
  for (const spacing of ['wide', 'extra'] as const) for (const face of CHOICES.face) assert.ok(wordOf({ ...PLAIN, spacing, face }, 15) > letterOf({ ...PLAIN, spacing, face }, 15));
});

test('el tiempo extra alarga los 2 minutos por pregunta del examen', () => {
  assert.equal(examSecs(60, 1), 2 * 3600);
  assert.equal(examSecs(60, 1.25), 2.5 * 3600);
  assert.equal(examSecs(20, 1.5), 3600);
});

// --- Frases ---

test('partir en frases no pierde nada en ningún texto de la app, ni corta el código', () => {
  const texts: string[] = [];
  const bi = (b: Bi) => texts.push(b.en, b.es);
  for (const q of [...BANK, ...LEVEL_BANK, ...Object.values(CALIBRATION).flat()])
    for (const x of [q, BANK_ES[q.id]]) if (x) texts.push(x.scenario, `? ${x.ask}`, ...x.options, ...x.why.map((w) => `└ ${w}`), `// ${x.rule}`);
  for (const l of LESSONS) [l.tldr, l.example, ...l.ideas, ...l.traps].forEach(bi);
  for (const e of EXTRAS) {
    bi(e.plain);
    if (e.see.kind === 'flow') e.see.steps.forEach((x) => bi(x.note));
    else [e.see.why, ...e.see.sides.map((x) => x.body)].forEach(bi);
    e.drill.items.forEach((x) => [x.text, x.why].forEach(bi));
  }
  for (const f of FLASHCARDS) [f.front, f.back].forEach(bi);
  for (const t of TERMS) bi(t.def);

  assert.ok(texts.length > 10_000);
  for (const text of texts) {
    const parts = sentences(text);
    assert.equal(parts.map((x) => x.text).join(''), text);
    for (const x of parts) {
      assert.equal(text.slice(x.at, x.at + x.text.length), x.text);
      assert.equal(x.text.split('`').length % 2, 1, `código partido: ${x.text}`);
      // Los ejemplos de código traen sus propios saltos de línea, y ahí sí puede haber una línea con solo "…".
      if (!text.includes('\n')) assert.match(x.text, /[\p{L}\d]/u, `una línea sin nada que leer: ${text}`);
    }
  }
});

test('una frase por línea, sin cortar en abreviaturas, decimales, código ni comillas', () => {
  assert.deepEqual(split('Falla el 1.5% de las veces. ¿Qué haces? Mira `a. B` y sigue.'), ['Falla el 1.5% de las veces.', '¿Qué haces?', 'Mira `a. B` y sigue.']);
  assert.deepEqual(split('Use hooks, e.g. PostToolUse. They always run.'), ['Use hooks, e.g. PostToolUse.', 'They always run.']);
  assert.deepEqual(split('It says "Stop. Ask first." Then it waits.'), ['It says "Stop. Ask first."', 'Then it waits.']);
  assert.deepEqual(split('No. Los subagentes no lo ven.'), ['No.', 'Los subagentes no lo ven.']);
  assert.deepEqual(split('? Which one first? Pick one.'), ['? Which one first?', 'Pick one.'], 'el signo que la app pone delante va con su frase');
});

test('una enumeración sale punto por punto, pero nombrar los puntos no parte la frase', () => {
  assert.deepEqual(split('Tres cambios: (1) uno; (2) dos, y (3) tres.'), ['Tres cambios:', '(1) uno;', '(2) dos, y', '(3) tres.']);
  assert.deepEqual(split('Fixing (1) and (2) is enough.'), ['Fixing (1) and (2) is enough.']);
});

// --- Rótulos ---

test('las notas de la interfaz, con una frase por línea, pierden las barras y ganan la mayúscula', () => {
  assert.equal(noteLines('// piensa la respuesta. ¿la tienes? tócala, p. ej. aquí.'), 'Piensa la respuesta.\n¿La tienes?\nTócala, p. ej. aquí.');
});

test('los rótulos en mayúsculas se pueden bajar sin estropear las siglas', () => {
  assert.equal(soften('▶ EMPEZAR RONDA'), '▶ Empezar ronda');
  assert.equal(soften('✓ MARK AS READ  +15 XP'), '✓ Mark as read  +15 XP');
  assert.equal(soften('TL;DR'), 'TL;DR');
  assert.equal(soften('PEDIRLA A PEARSON VUE ↗'), 'Pedirla a Pearson VUE ↗');
  assert.equal(spokenLabel('[⏸ pausa]'), 'pausa');
  assert.equal(spokenLabel('[x] cerrar'), 'cerrar');
});

// --- En voz alta ---

test('lo que se dice va sin símbolos, y el código como se pronuncia', () => {
  assert.equal(speakable('? Set `tool_choice` → `"any"`, e.g. here.', 'en'), 'Set tool choice, "any", for example, here.');
  assert.equal(speakable('└ `PostToolUse` va detrás, p. ej. con `--resume`.', 'es'), 'Post Tool Use va detrás, por ejemplo, con resume.');
  assert.equal(speakable('process_refund returns {"isError": true} (-p).', 'en'), 'process refund returns "is Error": true (p).');
  assert.equal(speakable('Usa 2–4 ejemplos: más tools ≠ más capacidad.', 'es'), 'Usa 2 a 4 ejemplos: más tools no es más capacidad.');
});

test('una frase larga se dice en trozos, cortando donde hay una pausa', () => {
  const long = `${'palabra '.repeat(15)}, ${'otra '.repeat(30)}fin.`;
  const parts = breaths(long);
  assert.ok(parts.length > 1 && parts.every((x) => x.length <= 180));
  assert.equal(parts.join(' ').replace(/\s+/g, ' '), long.replace(/\s+/g, ' '));
  assert.deepEqual(breaths('Corta.'), ['Corta.']);
});

test('la pantalla sigue a la voz: solo se mueve si la frase no se ve entera', () => {
  assert.equal(scrollFor(200, 300, 0, 500), null);
  assert.equal(scrollFor(450, 550, 0, 500), 340); // se sale por abajo: queda con aire por encima
  assert.equal(scrollFor(100, 200, 400, 500), 0); // quedó atrás: vuelve
  const [from, to] = [900, 1500];
  assert.equal(scrollFor(from, to, 0, 500), from - 8); // no cabe: por lo menos, desde el principio
});

test('a Claude se le pide que escriba fácil de leer al final, sin tocar lo demás', () => {
  const prompt = easyToRead('Explícame los hooks.', 'es');
  assert.ok(prompt.startsWith('Explícame los hooks.\n\n') && /frases cortas/.test(prompt));
});
