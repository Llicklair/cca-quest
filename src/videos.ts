// Los clips de las lecciones: uno por task statement, vertical, de alrededor de un minuto. Cada uno cuenta una
// historia con narrador, y los subtítulos van en la imagen. Se hacen en videos/<ts>/ con
// `node videos/render.mjs <ts>`, que da su línea: cuánto duran (`secs`) y su versión (`v`, del contenido del archivo).
// Cada clip va en un solo idioma (`lang`): el dominio 1 en inglés y el resto en español.
export type Clip = { ts: string; lang: 'en' | 'es'; secs: number; v: string };

export const CLIPS: Clip[] = [
  { ts: '1.1', lang: 'en', secs: 87, v: '5fc64a58' },
  { ts: '1.2', lang: 'en', secs: 88, v: '2f552e8d' },
  { ts: '1.3', lang: 'en', secs: 84, v: 'fed3661d' },
  { ts: '1.4', lang: 'en', secs: 84, v: 'f858372e' },
  { ts: '1.5', lang: 'en', secs: 73, v: 'd2a6b099' },
  { ts: '1.6', lang: 'en', secs: 93, v: '5a287763' },
  { ts: '1.7', lang: 'en', secs: 80, v: '17b50796' },
  { ts: '2.1', lang: 'es', secs: 87, v: '33cdf8fb' },
  { ts: '2.2', lang: 'es', secs: 81, v: '8389b6bd' },
  { ts: '2.3', lang: 'es', secs: 82, v: 'ebe532b1' },
  { ts: '2.4', lang: 'es', secs: 82, v: '2ecab48d' },
  { ts: '2.5', lang: 'es', secs: 77, v: 'f44a472c' },
  { ts: '3.1', lang: 'es', secs: 77, v: 'dc4004f1' },
  { ts: '3.2', lang: 'es', secs: 75, v: 'e2063883' },
  { ts: '3.3', lang: 'es', secs: 74, v: 'e0fca691' },
  { ts: '3.4', lang: 'es', secs: 75, v: '2f7d8a8c' },
  { ts: '3.5', lang: 'es', secs: 71, v: 'a3251b0c' },
  { ts: '3.6', lang: 'es', secs: 77, v: '807b31a4' },
  { ts: '4.1', lang: 'es', secs: 78, v: '3b3b7432' },
  { ts: '4.2', lang: 'es', secs: 79, v: '331d1e1b' },
  { ts: '4.3', lang: 'es', secs: 73, v: 'd6602270' },
  { ts: '4.4', lang: 'es', secs: 70, v: 'c272dc28' },
  { ts: '4.5', lang: 'es', secs: 77, v: '37f0378c' },
  { ts: '4.6', lang: 'es', secs: 73, v: 'fbdb88bd' },
  { ts: '5.1', lang: 'es', secs: 81, v: '9db5b38f' },
  { ts: '5.2', lang: 'es', secs: 77, v: 'a3a30272' },
  { ts: '5.3', lang: 'es', secs: 74, v: '276a445a' },
  { ts: '5.4', lang: 'es', secs: 83, v: '2f0dd945' },
  { ts: '5.5', lang: 'es', secs: 77, v: 'c69ce836' },
  { ts: '5.6', lang: 'es', secs: 76, v: '954064b6' },
];

const SITE = 'https://llicklair.github.io/cca-quest';

/**
 * El bucket de Supabase con los clips: la dirección que da `videos/upload.mjs` al subirlos. Vacío: se publican con
 * la web (public/videos). Va aparte del proyecto de la sincronización para poder llevarlos a otro.
 */
export const STORE: string = '';

/** El archivo en la web y en el repo: public/videos/<nombre>. */
export const clipName = (clip: Clip) => `${clip.ts}-${clip.lang}.mp4`;

/** El archivo en el bucket. Lleva la versión: un clip nuevo es otro archivo y nadie ve la copia vieja. */
export const clipFile = (clip: Clip) => `${clip.ts}-${clip.lang}.${clip.v}.mp4`;

/**
 * Dónde está el clip: en el bucket, o con la web si no hay. No van dentro de la app, que pesaría mucho más: el
 * móvil los baja de allí. `base`: la ruta de la web, o null en la app.
 */
export const clipUrl = (clip: Clip, base: string | null, store = STORE) =>
  store ? `${store}/${clipFile(clip)}` : `${base ?? SITE}/videos/${clipName(clip)}`;

/** El siguiente clip sin ver, empezando por el que va detrás de `after`. */
export function nextClip(clips: Clip[], seen: Record<string, string>, after?: string): Clip | undefined {
  const from = clips.findIndex((k) => k.ts === after) + 1;
  return [...clips.slice(from), ...clips.slice(0, from)].find((k) => !seen[k.ts] && k.ts !== after);
}
