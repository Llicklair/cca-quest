// Uploads the clips of src/videos.ts to the `videos` bucket of Supabase Storage (supabase/videos.sql creates it).
//
//   node --env-file=.env.videos.local videos/upload.mjs
//
// .env.videos.local (git-ignored) has SUPABASE_URL=https://<project>.supabase.co and SUPABASE_SECRET_KEY=sb_secret_...
// The secret key opens the whole project: never commit it, and never give it an EXPO_PUBLIC_ name.
//
// The name of each file carries its version, so a new take is a new file: nobody sees an old copy, and browsers can
// keep each one for a year, which saves traffic. What is already up is skipped, so it can be run again at any time.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { CLIPS, clipFile, clipName } from '../src/videos.ts';

const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are missing: see the top of videos/upload.mjs');
const store = `${url}/storage/v1/object/public/videos`;

// All the versions first, so a forgotten one uploads nothing.
const files = CLIPS.map((clip) => {
  const body = readFileSync(new URL(`../public/videos/${clipName(clip)}`, import.meta.url));
  const v = createHash('sha256').update(body).digest('hex').slice(0, 8);
  if (v !== clip.v) throw new Error(`${clip.ts}: the file is ${v} but src/videos.ts says ${clip.v}`);
  return { name: clipFile(clip), body };
});

for (const { name, body } of files) {
  const up = await fetch(`${store}/${name}`, { method: 'HEAD' });
  if (!up.ok) {
    const res = await fetch(`${url}/storage/v1/object/videos/${name}`, {
      method: 'POST',
      headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'video/mp4', 'cache-control': 'max-age=31536000' },
      body,
    });
    if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`);
  }
  // iPhones only play a video whose server can send a part of it.
  const part = await fetch(`${store}/${name}`, { headers: { range: 'bytes=0-99' } });
  const size = Number(part.headers.get('content-range')?.split('/')[1]);
  await part.body?.cancel();
  if (part.status !== 206 || size !== body.length) throw new Error(`${name}: uploaded, but it does not play in parts (${part.status}, ${size} of ${body.length} bytes)`);
  console.log(`${up.ok ? 'already there' : 'uploaded'}  ${name}`);
}
console.log(`\nAll up. In src/videos.ts:\nexport const STORE = '${store}';`);
