// Los clips: enganchados a su lección, con fichas y con su archivo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { FLASHCARDS } from '../src/flashcards.ts';
import { fresh, watchVideo, XP } from '../src/game.ts';
import { LESSONS } from '../src/lessons.ts';
import { merge, shared } from '../src/merge.ts';
import { CLIPS, clipUrl, nextClip, type Clip } from '../src/videos.ts';

const HOY = '2026-12-17';
const AYER = '2026-12-16';

test('cada clip tiene lección, fichas, duración y archivo', () => {
  assert.equal(new Set(CLIPS.map((k) => k.ts)).size, CLIPS.length);
  for (const { ts, secs } of CLIPS) {
    assert.ok(LESSONS.some((l) => l.ts === ts), `${ts}: sin lección`);
    assert.ok(FLASHCARDS.some((f) => f.ts === ts), `${ts}: sin fichas`);
    assert.ok(existsSync(new URL(`../public/videos/${ts}-en.mp4`, import.meta.url)), `${ts}: sin archivo`);
    assert.ok(secs > 0, `${ts}: sin duración`);
  }
});

test('la app baja los clips de la web publicada y la web, de su propia ruta', () => {
  assert.equal(clipUrl('1.1', null), 'https://llicklair.github.io/cca-quest/videos/1.1-en.mp4');
  assert.equal(clipUrl('1.1', '/cca-quest'), '/cca-quest/videos/1.1-en.mp4');
  assert.equal(clipUrl('1.1', ''), '/videos/1.1-en.mp4');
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
