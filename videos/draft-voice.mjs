// A draft narration with the voice Windows comes with: free and offline, to hear the story and time the picture.
//
//   node videos/draft-voice.mjs 1.1
//
// It writes the files the studio's own voice step writes (audio/voice-lead.wav and timing/words-lead.json), so an
// ElevenLabs take (`studio voice`, in videos/<ts>/) replaces it as it is: render again and every scene re-times.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(ROOT, process.argv[2]);
const gaps = JSON.parse(readFileSync(path.join(dir, 'project.json'), 'utf8')).timing;
const body = readFileSync(path.join(dir, 'script.md'), 'utf8').split(/^## Script\s*$/m)[1].split(/^## /m)[0];

// One take per sentence, with the pause that goes before it.
const takes = [];
let gap = gaps.lead;
for (const line of body.split(/\r?\n/).map((l) => l.trim())) {
  if (!line) continue;
  if (line.startsWith('**')) {
    if (takes.length) gap = gaps.gap_section;
    continue;
  }
  const text = line.replace(/\{#\w+\}|\[[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();
  for (const s of text.match(/[^.?!]+[.?!]+"?/g)) {
    takes.push({ text: s.trim(), gap });
    gap = gaps.gap_sentence;
  }
  gap = gaps.gap_paragraph;
}

const tmp = path.join(dir, 'out/draft');
for (const d of [tmp, path.join(dir, 'audio'), path.join(dir, 'timing')]) mkdirSync(d, { recursive: true });
// "stop_reason" is said "stop reason": same length, so the positions of the words still match.
writeFileSync(path.join(tmp, 'lines.txt'), takes.map((k) => k.text.replaceAll('_', ' ')).join('\r\n'));
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'draft-voice.ps1'), path.join(tmp, 'lines.txt'), tmp], { stdio: 'inherit' });
const said = JSON.parse(readFileSync(path.join(tmp, 'words.json'), 'utf8'));

const RATE = 16000;
const words = [];
const chunks = [];
let at = 0;
takes.forEach((k, i) => {
  const wav = readFileSync(path.join(tmp, `${i}.wav`));
  const data = wav.indexOf('data') + 8;
  const pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + data, wav.byteOffset + data + ((wav.length - data) & ~1)));
  // Without the silence at both ends, so the pauses are ours.
  const loud = (v) => Math.abs(v) > 250;
  const a = Math.max(0, pcm.findIndex(loud) - 300);
  const b = Math.min(pcm.length, pcm.findLastIndex(loud) + 900);
  at += k.gap;
  const times = [...k.text.matchAll(/\S+/g)].map((m) => {
    const hit = said[i].words.find((w) => w.at >= m.index && w.at < m.index + m[0].length);
    return { text: m[0], t: hit ? at + Math.max(0, hit.t - a / RATE) : null };
  });
  const end = at + (b - a) / RATE;
  times.forEach((w, n) => (w.t ??= n ? times[n - 1].t + 0.2 : at));
  times.forEach((w, n) => words.push({ text: w.text, start: w.t, end: (times[n + 1]?.t ?? end) - 0.02 }));
  chunks.push(Buffer.alloc(Math.round(k.gap * RATE) * 2), Buffer.from(pcm.buffer, a * 2, (b - a) * 2));
  at = end;
});

const pcm = Buffer.concat(chunks);
const head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16);
head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28);
head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
writeFileSync(path.join(dir, 'audio/voice-lead.wav'), Buffer.concat([head, pcm]));
writeFileSync(path.join(dir, 'timing/words-lead.json'), JSON.stringify(words, null, 1));
console.log(`${takes.length} sentences, ${words.length} words, ${at.toFixed(1)} s`);
