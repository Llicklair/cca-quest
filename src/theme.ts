import type { Domain, Theme } from './game.ts';
import { PLAIN, letterOf, lineOf, sizeOf, wordOf, type Face, type Look, type Reading } from './reading.ts';

// Todos los colores de texto (text, muted, green, amber, cyan, red, violet, pink) se leen sobre todos los
// fondos (bg, panel, greenBg, amberBg y redBg): 4,5:1 como poco, y 7:1 en alto contraste. Sobre spokenBg solo
// van text y cyan. Lo comprueba tests/reading.test.ts.

// Terminal de fósforo verde: negro casi puro, verde para lo importante,
// ámbar para avisos y recordatorios, cian para el código y rojo para los fallos.
const DARK = {
  bg: '#07090A',
  panel: '#0B110E',
  line: '#1A2820',
  lineHi: '#2A4535',
  green: '#4BF58A',
  greenDim: '#2C8A52',
  greenBg: '#0E2619',
  text: '#C9F2D5',
  muted: '#6F937C',
  amber: '#FFB547',
  amberBg: '#2A2110',
  cyan: '#62D6E8',
  red: '#FF5F6D',
  redBg: '#2A0F14',
  violet: '#B48CFF',
  pink: '#FF7FB0',
  spokenBg: '#1D4060', // la frase que se está leyendo en voz alta
  heatLo: '#1E5A37',
  heatHi: '#3CC873',
};

type Palette = typeof DARK;

// El mismo terminal impreso en papel: fondo claro y los mismos tonos, más oscuros para que se lean.
const LIGHT: Palette = {
  bg: '#F3F6F1',
  panel: '#FFFFFF',
  line: '#D6E0D8',
  lineHi: '#AFC4B5',
  green: '#0C7437',
  greenDim: '#46906A',
  greenBg: '#E1F2E7',
  text: '#15251B',
  muted: '#55695C',
  amber: '#965700',
  amberBg: '#FCEFD9',
  cyan: '#0A6B79',
  red: '#C2263A',
  redBg: '#FBE2E5',
  violet: '#7044CC',
  pink: '#B52F6D',
  spokenBg: '#CDE2FA',
  heatLo: '#BFE3CC',
  heatHi: '#2E9E5C',
};

// Suaves: sin negro ni blanco puros, que a algunas personas con dislexia les deslumbran. De día, papel crema
// con tinta gris; de noche, pizarra con letra marfil. Los tonos, los mismos pero apagados.
const SOFT_DARK: Palette = {
  bg: '#22262B',
  panel: '#2A2F35',
  line: '#3D444C',
  lineHi: '#7F8A95',
  green: '#8EDDA6',
  greenDim: '#5FAE7B',
  greenBg: '#2B3F34',
  text: '#E8E3D9',
  muted: '#B9B5AB',
  amber: '#F2C582',
  amberBg: '#43392A',
  cyan: '#93D3E0',
  red: '#F5A9AD',
  redBg: '#483133',
  violet: '#CDB8F5',
  pink: '#F3B1CC',
  spokenBg: '#3B526C',
  heatLo: '#3F6B50',
  heatHi: '#74C58F',
};

const SOFT_LIGHT: Palette = {
  bg: '#FAF4E4',
  panel: '#FFFBF1',
  line: '#E4DAC3',
  lineHi: '#8F8263',
  green: '#23693F',
  greenDim: '#4C8A63',
  greenBg: '#E2EFD9',
  text: '#2E2B25',
  muted: '#5D574A',
  amber: '#85500B',
  amberBg: '#F8E7C4',
  cyan: '#165F6D',
  red: '#A12C39',
  redBg: '#F8DFD8',
  violet: '#65469F',
  pink: '#9C3465',
  spokenBg: '#C6DAEE',
  heatLo: '#C4DDBF',
  heatHi: '#5A9A6C',
};

// Alto contraste, para baja visión: blanco y negro puros y bordes que se ven.
const CONTRAST_DARK: Palette = {
  bg: '#000000',
  panel: '#000000',
  line: '#8A8A8A',
  lineHi: '#FFFFFF',
  green: '#5CFF9D',
  greenDim: '#37D477',
  greenBg: '#00331A',
  text: '#FFFFFF',
  muted: '#DADADA',
  amber: '#FFCB66',
  amberBg: '#3A2A00',
  cyan: '#8BEBFF',
  red: '#FFB0B6',
  redBg: '#4A0A12',
  violet: '#DCC7FF',
  pink: '#FFBBD8',
  spokenBg: '#0F4176',
  heatLo: '#1B7A42',
  heatHi: '#46E889',
};

const CONTRAST_LIGHT: Palette = {
  bg: '#FFFFFF',
  panel: '#FFFFFF',
  line: '#767676',
  lineHi: '#1A1A1A',
  green: '#00502A',
  greenDim: '#1E7A48',
  greenBg: '#DFF5E6',
  text: '#000000',
  muted: '#333333',
  amber: '#633900',
  amberBg: '#FFEDD0',
  cyan: '#004957',
  red: '#8A0015',
  redBg: '#FFE1E4',
  violet: '#47217F',
  pink: '#7C0F44',
  spokenBg: '#CFE5FF',
  heatLo: '#8CCBA3',
  heatHi: '#0F6A3A',
};

export const PALETTES: Record<Look, Record<Theme, Palette>> = {
  terminal: { dark: DARK, light: LIGHT },
  soft: { dark: SOFT_DARK, light: SOFT_LIGHT },
  contrast: { dark: CONTRAST_DARK, light: CONTRAST_LIGHT },
};

const domainsOf = (p: Palette): Record<Domain, string> => ({ agentic: p.green, tools: p.cyan, 'claude-code': p.violet, prompting: p.amber, context: p.pink });

// Se cambian en su sitio al elegir tema, así que todo lo que los lee al pintar sale ya con el nuevo.
export const c = { ...DARK };
export const domainColor: Record<Domain, string> = domainsOf(DARK);

/** Los ajustes de lectura con los que se está pintando. */
export let reading: Reading = PLAIN;
/** Si nada debe moverse: por el ajuste "calma" o porque lo pide el sistema. */
export let still = false;

let theme: Theme = 'dark';
let version = 0;

/** La llama App antes de pintar: el tema, los ajustes de lectura y si el sistema pide menos movimiento. */
export function setTheme(next: Theme, look: Reading = reading, reduceMotion = false): void {
  still = look.calm || reduceMotion;
  if (next === theme && look === reading) return;
  theme = next;
  reading = look;
  version += 1;
  const palette = PALETTES[look.look][next];
  Object.assign(c, palette);
  Object.assign(domainColor, domainsOf(palette));
}

/**
 * Para los StyleSheet.create de cada pantalla: se crean al cargar el módulo y se quedarían con los
 * colores y la letra de entonces. Así se rehacen la primera vez que se leen después de cambiarlos.
 */
export function themed<T extends object>(make: () => T): T {
  let made = make();
  let at = version;
  return new Proxy(made, {
    get(_, key) {
      if (at !== version) {
        made = make();
        at = version;
      }
      return made[key as keyof T];
    },
  });
}

// --- Letra ---

const web = typeof document !== 'undefined';

type FaceStyle = { fontFamily?: string; fontWeight?: '400' | '700' };

/**
 * La letra del terminal, para el código y los dibujos hechos con caracteres. Se carga en App.tsx (useFonts). Su
 * negrita es otra letra, no otro grosor: pidiéndole además el grosor, Android no la encuentra.
 */
export const mono = (bold = false): FaceStyle => ({ fontFamily: bold ? 'MonoBold' : 'Mono', fontWeight: '400' });

const FACES: Record<Face, (bold: boolean) => FaceStyle> = {
  mono,
  // Se carga al elegirla (prefs.ts). En la web lleva detrás la del terminal, por los símbolos que no tiene (▶ ■ └).
  atkinson: (bold) => ({ fontFamily: `${bold ? 'AtkinsonBold' : 'Atkinson'}${web ? `, ${mono(bold).fontFamily}` : ''}` }),
  // En la web, la letra sin serifa que tengas puesta en el navegador; en el móvil, sin nombre, la del sistema.
  system: (bold) => ({ ...(web && { fontFamily: 'sans-serif' }), fontWeight: bold ? '700' : '400' }),
};

/** La letra elegida. */
export const face = (bold = false): FaceStyle => FACES[reading.face](bold);

/** Un tamaño de letra y su interlineado, con los ajustes de quien lee. */
export const px = (size: number) => sizeOf(reading, size);
export const lineHeight = (size: number) => lineOf(reading, size);

/** Letra, tamaño, interlineado y espacios de un texto. */
export const typeset = (size: number, bold = false) => ({
  ...face(bold),
  fontSize: px(size),
  lineHeight: lineHeight(size),
  // El espacio entre palabras solo existe como estilo en la web; en el móvil lo pone Txt (term.tsx).
  ...(reading.spacing !== 'normal' && { letterSpacing: letterOf(reading, size), ...(web && { wordSpacing: wordOf(reading, size) }) }),
});

/** El código dentro de un texto. Al lado de otra letra, la del terminal se ve más grande: se baja un poco. */
export const codeFace = (size: number) => ({
  ...mono(true),
  ...(reading.face !== 'mono' && { fontSize: Math.round(px(size) * 0.92) }),
});
