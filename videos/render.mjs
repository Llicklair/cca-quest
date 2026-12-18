// Renders a lesson clip from videos/<ts>/: script.md and its voice → timing.js → video.html frame by frame → MP4.
//
//   node videos/render.mjs 1.1                  the clip → public/videos/<ts>-<lang>.mp4
//   node videos/render.mjs 1.1 stills 1,5,12    PNG stills → videos/<ts>/out/
//
// Needs ffmpeg on the PATH, Google Chrome, and playwright-core (not a dependency of the app):
//   npm install --no-save playwright-core
// The script format, the timing and the engine are Insane Marketing Studio's (videos/studio, MIT). Its own renderer
// is 16:9 only, hence this one.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { soundTrack } from './lib/sfx.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [ts, mode, times] = process.argv.slice(2);
if (!/^\d\.\d$/.test(ts ?? '')) throw new Error('usage: node videos/render.mjs <ts> [stills 1,2,3]');
const dir = path.join(ROOT, ts);
const { width, height, lang = 'en' } = JSON.parse(readFileSync(path.join(dir, 'project.json'), 'utf8'));
const voice = path.join(dir, 'audio/voice-lead.wav');
if (!existsSync(voice)) throw new Error(`no voice yet: python videos/voice.py ${ts}`);

mkdirSync(path.join(dir, 'out'), { recursive: true });
execFileSync('node', [path.join(ROOT, 'studio/build_timing.js')], { env: { ...process.env, PROJECT_DIR: dir }, stdio: 'inherit' });

const { chromium } = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width, height } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(pathToFileURL(path.join(dir, 'video.html')).href);
await page.evaluate(() => Promise.all(['400 20px JBM', '700 20px JBM'].map((f) => document.fonts.load(f))));
const info = await page.evaluate(() => ({ dur: window.DURATION, fps: window.PROJECT.fps, sfx: window.SFX, missing: window.MISSING_CUES() }));
if (info.missing.length || errors.length) throw new Error(`missing cues: ${info.missing}; page errors: ${errors}`);

if (mode === 'stills') {
  for (const t of times.split(',').map(Number)) {
    await page.evaluate((x) => window.render(x), t);
    await page.screenshot({ path: path.join(dir, 'out', `t${t.toFixed(2).padStart(5, '0')}.png`) });
  }
} else {
  const out = path.join(ROOT, `../public/videos/${ts}-${lang}.mp4`);
  const sfx = path.join(dir, 'audio/sfx.wav');
  writeFileSync(sfx, soundTrack(info.sfx, info.dur));
  mkdirSync(path.dirname(out), { recursive: true });
  // H.264 High, yuv420p and faststart: plays on every phone, tablet and browser, and starts before it is all down.
  // A keyframe per second, so jumping back is exact.
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', '-i', voice, '-i', sfx,
    '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad[v];[v][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=false[a]',
    '-map', '0:v', '-map', '[a]', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-t', String(info.dur),
    '-vf', 'scale=720:1280:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-profile:v', 'high', '-crf', '29', '-preset', 'slow', '-g', String(info.fps), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(info.dur * info.fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate((x) => window.render(x), i / info.fps);
    if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 94 }))) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  if (await new Promise((r) => ff.on('close', r))) throw new Error('ffmpeg failed');
  const v = createHash('sha256').update(readFileSync(out)).digest('hex').slice(0, 8);
  console.log(`${out}\nsrc/videos.ts: { ts: '${ts}', lang: '${lang}', secs: ${Math.round(info.dur)}, v: '${v}' },`);
}
if (errors.length) throw new Error(`page errors: ${errors}`);
await browser.close();
