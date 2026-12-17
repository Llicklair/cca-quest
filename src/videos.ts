// Los clips de las lecciones: uno por task statement, vertical, de alrededor de un minuto. Cada uno cuenta una
// historia con narrador, y los subtítulos van en la imagen. Se hacen en videos/<ts>/ con
// `node videos/render.mjs <ts>`, que dice cuánto duran (`secs`).
export type Clip = { ts: string; secs: number };

export const CLIPS: Clip[] = [
  { ts: '1.1', secs: 73 },
  { ts: '1.2', secs: 72 },
  { ts: '1.3', secs: 68 },
  { ts: '1.4', secs: 69 },
  { ts: '1.5', secs: 59 },
  { ts: '1.6', secs: 71 },
  { ts: '1.7', secs: 66 },
];

const SITE = 'https://llicklair.github.io/cca-quest';

/**
 * Dónde está el clip. Se publican con la web (public/videos) y no van dentro de la app, que pesaría mucho
 * más: el móvil los baja de allí. `base`: la ruta de la web, o null en la app.
 */
export const clipUrl = (ts: string, base: string | null) => `${base ?? SITE}/videos/${ts}-en.mp4`;

/** El siguiente clip sin ver, empezando por el que va detrás de `after`. */
export function nextClip(clips: Clip[], seen: Record<string, string>, after?: string): Clip | undefined {
  const from = clips.findIndex((k) => k.ts === after) + 1;
  return [...clips.slice(from), ...clips.slice(0, from)].find((k) => !seen[k.ts] && k.ts !== after);
}
