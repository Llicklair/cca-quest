// Los clips de las lecciones: uno por task statement, vertical, de alrededor de un minuto. Cada uno cuenta una
// historia con narrador, y los subtítulos van en la imagen. Se hacen en videos/<ts>/ con
// `node videos/render.mjs <ts>`, que da su línea: cuánto duran (`secs`) y su versión (`v`, del contenido del archivo).
export type Clip = { ts: string; secs: number; v: string };

export const CLIPS: Clip[] = [
  { ts: '1.1', secs: 76, v: '6202ed0c' },
  { ts: '1.2', secs: 78, v: '3a434d77' },
  { ts: '1.3', secs: 73, v: '66a0b453' },
  { ts: '1.4', secs: 71, v: 'd08146a7' },
  { ts: '1.5', secs: 62, v: 'ca96054f' },
  { ts: '1.6', secs: 75, v: 'f28d13e2' },
  { ts: '1.7', secs: 69, v: 'c301758f' },
];

const SITE = 'https://llicklair.github.io/cca-quest';

/**
 * El bucket de Supabase con los clips: la dirección que da `videos/upload.mjs` al subirlos. Vacío: se publican con
 * la web (public/videos). Va aparte del proyecto de la sincronización para poder llevarlos a otro.
 */
export const STORE: string = '';

/** El archivo en el bucket. Lleva la versión: un clip nuevo es otro archivo y nadie ve la copia vieja. */
export const clipFile = (clip: Clip) => `${clip.ts}-en.${clip.v}.mp4`;

/**
 * Dónde está el clip: en el bucket, o con la web si no hay. No van dentro de la app, que pesaría mucho más: el
 * móvil los baja de allí. `base`: la ruta de la web, o null en la app.
 */
export const clipUrl = (clip: Clip, base: string | null, store = STORE) =>
  store ? `${store}/${clipFile(clip)}` : `${base ?? SITE}/videos/${clip.ts}-en.mp4`;

/** El siguiente clip sin ver, empezando por el que va detrás de `after`. */
export function nextClip(clips: Clip[], seen: Record<string, string>, after?: string): Clip | undefined {
  const from = clips.findIndex((k) => k.ts === after) + 1;
  return [...clips.slice(from), ...clips.slice(0, from)].find((k) => !seen[k.ts] && k.ts !== after);
}
