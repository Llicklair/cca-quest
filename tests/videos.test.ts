// Los clips: enganchados a su lección, con fichas y con su archivo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { FLASHCARDS } from '../src/flashcards.ts';
import { fresh, watchVideo, XP } from '../src/game.ts';
import { LESSONS } from '../src/lessons.ts';
import { merge, shared } from '../src/merge.ts';
import { CLIPS, clipName, clipsIn, clipUrl, nextClip, STORE, type Clip } from '../src/videos.ts';

const HOY = '2026-12-17';
const AYER = '2026-12-16';
const CLIP: Clip = { ts: '1.1', lang: 'en', secs: 76, v: 'abcd1234' };
const CLIP_ES: Clip = { ...CLIP, ts: '2.1', lang: 'es' };

test('cada clip tiene lección, fichas, duración y archivo', () => {
  assert.equal(new Set(CLIPS.map(clipName)).size, CLIPS.length);
  // En el orden de las lecciones, y en cada una primero en y luego es: así se ve en la lista.
  const order = CLIPS.map((k) => `${k.ts}-${k.lang}`);
  assert.deepEqual(order, [...order].sort());
  for (const clip of CLIPS) {
    const { ts, lang, secs, v } = clip;
    assert.ok(LESSONS.some((l) => l.ts === ts), `${ts}: sin lección`);
    assert.ok(FLASHCARDS.some((f) => f.ts === ts), `${ts}: sin fichas`);
    // Con los clips en el bucket, el archivo puede no estar en el repo; si está, es el de la versión apuntada.
    const file = new URL(`../public/videos/${clipName(clip)}`, import.meta.url);
    if (existsSync(file)) assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8), v, `${ts}: otra versión`);
    else assert.ok(STORE, `${ts}: sin archivo`);
    assert.ok(secs > 0, `${ts}: sin duración`);
    // El idioma apuntado es el de la voz.
    const project = JSON.parse(readFileSync(new URL(`../videos/${ts}-${lang}/project.json`, import.meta.url), 'utf8'));
    assert.equal(project.lang ?? 'en', lang, `${ts}: otro idioma`);
  }
});

test('la app baja los clips de la web publicada y la web, de su propia ruta', () => {
  assert.equal(clipUrl(CLIP, null, ''), 'https://llicklair.github.io/cca-quest/videos/1.1-en.mp4');
  assert.equal(clipUrl(CLIP, '/cca-quest', ''), '/cca-quest/videos/1.1-en.mp4');
  assert.equal(clipUrl(CLIP, '', ''), '/videos/1.1-en.mp4');
  assert.equal(clipUrl(CLIP_ES, '', ''), '/videos/2.1-es.mp4');
});

test('con bucket, la web y la app bajan de él el clip con su versión en el nombre', () => {
  for (const base of [null, '/cca-quest']) assert.equal(clipUrl(CLIP, base, 'https://x.co/videos'), 'https://x.co/videos/1.1-en.abcd1234.mp4');
  assert.equal(clipUrl(CLIP_ES, null, 'https://x.co/videos'), 'https://x.co/videos/2.1-es.abcd1234.mp4');
});

test('cada lección sale una vez, en tu idioma si lo hay y si no en el otro', () => {
  const a = (ts: string, lang: Clip['lang']) => ({ ts, lang, secs: 60, v: 'x' }) as Clip;
  const clips = [a('1.1', 'en'), a('1.1', 'es'), a('1.2', 'en'), a('2.1', 'es')];
  assert.deepEqual(clipsIn('es', clips).map(clipName), ['1.1-es.mp4', '1.2-en.mp4', '2.1-es.mp4']);
  assert.deepEqual(clipsIn('en', clips).map(clipName), ['1.1-en.mp4', '1.2-en.mp4', '2.1-es.mp4']);
  // Todas las lecciones con clip salen en los dos idiomas.
  for (const lang of ['en', 'es'] as const) assert.equal(clipsIn(lang).length, new Set(CLIPS.map((k) => k.ts)).size);
});

test('un clip da XP solo la primera vez que se ve entero', () => {
  const one = watchVideo(fresh(HOY), '1.1', HOY);
  assert.equal(one.gained, XP.video);
  assert.equal(one.progress.videos?.['1.1'], HOY);
  const two = watchVideo(one.progress, '1.1', HOY);
  assert.equal(two.gained, 0);
  assert.equal(two.progress.xp, XP.video);
});

test('el siguiente clip es el primero sin ver detrás del actual, y da la vuelta', () => {
  const clips = ['1.1', '1.2', '1.3'].map((ts) => ({ ts }) as Clip);
  assert.equal(nextClip(clips, {})?.ts, '1.1');
  assert.equal(nextClip(clips, {}, '1.1')?.ts, '1.2');
  assert.equal(nextClip(clips, { '1.3': HOY }, '1.2')?.ts, '1.1');
  assert.equal(nextClip(clips, { '1.1': HOY, '1.2': HOY, '1.3': HOY }), undefined);
  assert.equal(nextClip(clips, { '1.1': HOY, '1.3': HOY }, '1.2'), undefined);
});

test('al sincronizar se juntan los clips vistos, y sin ninguno no aparece la clave', () => {
  const a = watchVideo(watchVideo(fresh(HOY), '1.1', HOY).progress, '1.2', HOY).progress;
  const b = watchVideo(fresh(HOY), '1.1', AYER).progress;
  assert.deepEqual(merge(a, shared(b)).videos, { '1.1': AYER, '1.2': HOY });
  assert.deepEqual(merge(fresh(HOY), shared(b)).videos, { '1.1': AYER });
  assert.equal('videos' in merge(fresh(HOY), shared(fresh(HOY))), false);
});
