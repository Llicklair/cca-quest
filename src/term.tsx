// Piezas de la interfaz de terminal: texto monoespaciado, paneles, barras ASCII,
// botones, cursor, tecleo y la lluvia de caracteres para celebrar.
//
// Todas siguen los ajustes de lectura (reading.ts) y dicen qué son a un lector de pantalla. Lo que es
// dibujo (barras, cajas, cursores) se lo saltan, y nada se mueve si `still`.
import { Children, createContext, useCallback, useContext, useEffect, useRef, useState, type Ref } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { marked } from './calibration.ts';
import type { Lang, Theme } from './game.ts';
import { noteLines, scrollFor, sentences, soften, spokenLabel, type Sentence } from './reading.ts';
import { c, codeFace, lineHeight, mono, px, reading, still, themed, typeset } from './theme.ts';
import { useSpoken } from './voice.ts';

const web = Platform.OS === 'web';

/** Un rótulo en mayúsculas de la interfaz: con "calma", como cualquier frase, que se reconoce antes. */
export const caps = (label: string) => (reading.calm ? soften(label) : label);

type TxtProps = {
  children: React.ReactNode;
  color?: string;
  size?: number;
  bold?: boolean;
  style?: StyleProp<TextStyle>;
  onPress?: () => void;
  head?: 1 | 2 | 3; // es un título: los lectores de pantalla saltan de uno a otro
  art?: boolean; // un dibujo hecho con caracteres: siempre la letra del terminal, y los lectores se lo saltan
  label?: string; // lo que dice un lector de pantalla en vez del texto (en títulos y en lo que se toca)
  lines?: number; // cuántas líneas como mucho: lo que no quepa se queda en puntos suspensivos
  ref?: Ref<Text>;
};

// En la web, un texto que se toca no se alcanza con el teclado si no se le dice.
const keyboard = (onPress: () => void) => ({
  tabIndex: 0,
  onKeyDown: (e: { key: string; preventDefault: () => void }) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    onPress();
  },
});

// En el móvil no hay estilo para separar las palabras: se dobla el espacio. A la letra del terminal no le
// hace falta, que su espacio ya es más del doble de ancho que el de las demás.
const airy = (node: React.ReactNode): React.ReactNode =>
  web || reading.spacing === 'normal' || reading.face === 'mono'
    ? node
    : Children.map(node, (x) => (typeof x === 'string' ? x.replace(/(\S) (?=\S)/g, '$1  ') : x));

/** Para los rótulos cortos que comparten fila (pestañas, barras fijas): sin separar las letras, que en un móvil no cabrían. */
export const TIGHT = { letterSpacing: 0 } as const;

/** Los dibujos crecen con la letra, pero menos, para que quepan en un móvil. */
const artType = (size: number, bold?: boolean): TextStyle => {
  const fontSize = Math.round(size * Math.min(reading.scale, 1.3));
  return { ...mono(bold), fontSize, lineHeight: Math.round(fontSize * 1.5) };
};

export function Txt({ children, color = c.text, size = 14, bold, style, onPress, head, art, label, lines, ref }: TxtProps) {
  // Las notas de la interfaz ("// en minúsculas. todo seguido"), también frase a frase.
  const body = reading.sentences && typeof children === 'string' && children.startsWith('// ') ? noteLines(children) : children;
  const role = head ? { role: 'heading', 'aria-level': head } : onPress ? { role: 'link', ...(web && keyboard(onPress)) } : art ? { 'aria-hidden': true } : null;
  return (
    <Text ref={ref} onPress={onPress} aria-label={label} numberOfLines={lines} {...(role as object)} style={[{ color }, art ? artType(size, bold) : typeset(size, bold), style]}>
      {art ? body : airy(body)}
    </Text>
  );
}

/**
 * Términos que se pueden tocar dentro de `Rich`: quien lo provee decide qué `código` es un
 * término (normalmente, los del glosario) y qué pasa al tocarlo. Sin proveedor, no se toca nada.
 */
export const TermContext = createContext<{ isTerm: (code: string) => boolean; open: (code: string) => void } | null>(null);

// Trae a la vista un trozo de un texto: en qué bloque está y de qué altura a qué altura de él va (0, arriba; 1, abajo).
const RevealContext = createContext<((block: View | Text, from: number, to: number) => void) | null>(null);

/** Un ScrollView que sigue a la voz: si la frase que se lee queda fuera de la pantalla, baja (o sube) hasta ella. */
export function Scroll({ children, ...rest }: ScrollViewProps) {
  const ref = useRef<ScrollView>(null);
  const seen = useRef({ y: 0, h: 0 }); // qué parte se ve
  const reveal = useCallback((block: View | Text, from: number, to: number) => {
    // Existe en el móvil y en la web, pero a los tipos de React Native se les olvida.
    const page = (ref.current as unknown as { getInnerViewRef: () => View | null } | null)?.getInnerViewRef();
    if (!page) return;
    block.measureLayout(
      page,
      (_x, top, _w, height) => {
        const next = scrollFor(top + height * from, top + height * to, seen.current.y, seen.current.h);
        if (next !== null) ref.current?.scrollTo({ y: next, animated: !still });
      },
      () => {},
    );
  }, []);
  return (
    <ScrollView
      ref={ref}
      scrollEventThrottle={64}
      onScroll={(e) => (seen.current.y = e.nativeEvent.contentOffset.y)}
      onLayout={(e) => (seen.current.h = e.nativeEvent.layout.height)}
      {...rest}
    >
      <RevealContext.Provider value={reveal}>{children}</RevealContext.Provider>
    </ScrollView>
  );
}

/**
 * Texto con `código` entre comillas invertidas resaltado. `mark`: frases que pintar en ámbar sobre
 * fondo (la palabra que da la vuelta a una pregunta, la pista de un caso), con o sin código dentro.
 * `say`: el nombre con el que se lee en voz alta (listen.tsx), para resaltar la frase que va sonando.
 * Con el ajuste "una frase por línea", cada frase sale en la suya.
 */
export function Rich({
  text,
  color = c.text,
  size = 14,
  bold,
  style,
  mark,
  say,
}: { text: string; mark?: (string | undefined)[]; say?: string } & Pick<TxtProps, 'color' | 'size' | 'bold' | 'style'>) {
  const terms = useContext(TermContext);
  const spoken = useSpoken(say);
  const reveal = useContext(RevealContext);
  const block = useRef<View & Text>(null);
  const line = useRef<Text>(null); // la frase que suena, cuando cada una va en su línea
  // Qué caracteres del texto (contando las comillas invertidas) van resaltados.
  const on: boolean[] = [];
  if (mark?.some(Boolean)) for (const seg of marked(text, mark)) for (let k = 0; k < seg.text.length; k++) on.push(seg.on);

  // Una frase (o el texto entero), que empieza en el carácter `at` del texto original.
  const paint = ({ text: piece, at }: Sentence) => {
    const parts = piece.split('`');
    // Dónde empieza cada trozo en el texto original (cada comilla invertida ocupa un carácter).
    const starts = parts.map((_, i) => at + parts.slice(0, i).reduce((n, x) => n + x.length + 1, 0));
    return parts.map((part, i) => {
      const start = starts[i];
      const code = i % 2 === 1;
      const tappable = code && terms?.isTerm(part);
      const base = code ? [{ color: c.cyan }, codeFace(size), tappable && s.term] : [];
      // Trozos seguidos con el mismo resaltado.
      const runs: { text: string; hi: boolean }[] = [];
      for (let k = 0; k < part.length; k++) {
        const hi = on[start + k] ?? false;
        const last = runs[runs.length - 1];
        if (last && last.hi === hi) last.text += part[k];
        else runs.push({ text: part[k], hi });
      }
      if (!code && runs.every((r) => !r.hi)) return airy(part);
      const open = () => terms!.open(part);
      return (
        <Text key={`${at}-${i}`} onPress={tappable ? open : undefined} {...((tappable ? { role: 'link', ...(web && keyboard(open)) } : null) as object)} style={base}>
          {runs.map((r, k) =>
            r.hi ? (
              <Text key={k} style={[s.mark, !code && typeset(size, true)]}>
                {r.text}
              </Text>
            ) : (
              r.text
            ),
          )}
        </Text>
      );
    });
  };

  const list = reading.sentences || spoken >= 0 ? sentences(text) : [{ text, at: 0 }];
  // Dentro de un texto seguido no se puede medir una frase: se calcula por dónde cae según sus letras.
  const from = spoken < 0 ? -1 : (list[spoken]?.at ?? 0) / text.length;
  const to = (list[spoken + 1]?.at ?? text.length) / text.length;
  useEffect(() => {
    if (from < 0) return;
    if (line.current) reveal?.(line.current, 0, 1);
    else if (block.current) reveal?.(block.current, from, to);
  }, [from, to, reveal]);
  if (reading.sentences && list.length > 1)
    return (
      <View ref={block} style={[{ gap: px(8) }, style as StyleProp<ViewStyle>]}>
        {list.map((x, k) => (
          <Txt key={x.at} ref={k === spoken ? line : undefined} color={color} size={size} bold={bold} style={k === spoken && s.spoken}>
            {paint({ ...x, text: x.text.trimEnd() })}
          </Txt>
        ))}
      </View>
    );
  return (
    <Txt ref={block} color={color} size={size} bold={bold} style={style}>
      {list.map((x, k) =>
        k === spoken ? (
          <Text key={x.at} style={s.spoken}>
            {paint(x)}
          </Text>
        ) : (
          paint(x)
        ),
      )}
    </Txt>
  );
}

/** Una línea de comando: “$ cca-quest status”. */
export function Cmd({ children, size = 14, head = 2 }: { children: React.ReactNode; size?: number; head?: TxtProps['head'] }) {
  return (
    <Txt size={size} bold head={head}>
      <Text style={{ color: c.green }}>$ </Text>
      {children}
    </Txt>
  );
}

/** Caja con el título incrustado en el borde superior. */
export function Panel({
  title,
  children,
  color = c.lineHi,
  titleColor = c.muted,
  style,
}: {
  title?: string;
  children: React.ReactNode;
  color?: string;
  titleColor?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.panel, { borderColor: color }, style]}>
      {/* El título va sobre el borde, como la leyenda de un fieldset. Ocupa su sitio, así que si no cabe en una
          línea empuja el contenido en vez de taparlo; y es transparente salvo una franja que corta el borde,
          para que no se vea como una caja de otro color, ni en el tema claro ni en el oscuro. */}
      {title ? (
        <View style={s.panelTitle}>
          <View style={s.panelGap} />
          <Txt size={12} color={titleColor} bold head={2}>
            {` ${title} `}
          </Txt>
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Barra de progreso ASCII: [██████░░░░]. Es un dibujo: el dato va siempre escrito al lado. */
export function Bar({ value, width = 16, color = c.green }: { value: number; width?: number; color?: string }) {
  const n = Math.round(Math.max(0, Math.min(1, value)) * width);
  return (
    <Txt color={c.muted} art>
      [<Text style={{ color }}>{'█'.repeat(n)}</Text>
      <Text style={{ color: c.lineHi }}>{'░'.repeat(width - n)}</Text>]
    </Txt>
  );
}

/**
 * Un Pressable que dice qué es a un lector de pantalla (por defecto, un botón). Los que no son botones
 * tampoco responden a la barra espaciadora en la web, y con el teclado se marcan con ella.
 */
export function Press({ role = 'button', onPress, ...rest }: Omit<PressableProps, 'onPress'> & { onPress?: () => void }) {
  const space =
    web && role !== 'button' && onPress && !rest.disabled
      ? {
          onKeyDown: (e: { key: string; repeat: boolean; preventDefault: () => void }) => {
            if (e.key !== ' ') return;
            e.preventDefault();
            if (!e.repeat) onPress(); // con la tecla mantenida solo cuenta una vez
          },
        }
      : null;
  return <Pressable role={role} onPress={onPress} {...(space as object)} {...rest} />;
}

type BtnKind = 'primary' | 'ghost' | 'danger' | 'good' | 'amber';

export function Btn({
  label,
  a11y,
  onPress,
  kind = 'ghost',
  disabled,
  style,
  small,
  tight,
}: {
  label: string;
  a11y?: string; // lo que dice un lector de pantalla, si el rótulo no se entiende solo ("$ cd ~")
  tight?: boolean; // ver TIGHT
  onPress: () => void;
  kind?: BtnKind;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const tone = { primary: c.green, ghost: c.lineHi, danger: c.red, good: c.green, amber: c.amber }[kind];
  const filled = kind === 'primary' || kind === 'good' || kind === 'amber';
  return (
    <Press
      disabled={disabled}
      onPress={onPress}
      aria-label={a11y ?? spokenLabel(label)}
      style={({ pressed }) => [
        s.btn,
        small && s.btnSmall,
        { borderColor: tone, backgroundColor: filled ? tone : 'transparent', opacity: disabled ? 0.4 : 1 },
        pressed && { backgroundColor: filled ? c.text : c.greenBg },
        style,
      ]}
    >
      <Txt size={small ? 13 : 15} bold color={filled ? c.bg : kind === 'danger' ? c.red : c.text} style={[s.btnText, tight && TIGHT]}>
        {caps(label)}
      </Txt>
    </Press>
  );
}

/** Salir de una ronda, un simulacro, un vídeo…: [x]. */
export function Quit({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} hitSlop={12} aria-label={label}>
      <Txt bold color={c.muted}>
        [x]
      </Txt>
    </Press>
  );
}

/** Cursor de bloque que parpadea. */
export function Cursor({ color = c.green, size = 14 }: { color?: string; size?: number }) {
  const [t] = useState(() => new Animated.Value(1));
  const quiet = still;
  useEffect(() => {
    if (quiet) return t.setValue(1);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 0, duration: 1, delay: 530, useNativeDriver: true }),
        Animated.timing(t, { toValue: 1, duration: 1, delay: 530, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, quiet]);
  return (
    <Animated.Text aria-hidden style={[artType(size), { opacity: t, color }]}>
      ▋
    </Animated.Text>
  );
}

/** El título de una pantalla, que se escribe solo, letra a letra. Para reiniciarlo, cambia su key. */
export function Typer({ text, size = 14, color = c.text, bold, speed = 14 }: { text: string; size?: number; color?: string; bold?: boolean; speed?: number }) {
  const [n, setN] = useState(0);
  const quiet = still;
  useEffect(() => {
    if (quiet) return;
    let k = 0;
    const id = setInterval(() => {
      k = Math.min(text.length, k + 2);
      setN(k);
      if (k >= text.length) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, quiet]);
  return (
    <Txt size={size} color={color} bold={bold} head={1} label={text}>
      {quiet ? text : text.slice(0, n)}
      {!quiet && n < text.length ? <Text style={{ color: c.green }}>▋</Text> : null}
    </Txt>
  );
}

/** Algo que late mientras `on` (la racha en peligro). */
export function Pulse({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [t] = useState(() => new Animated.Value(1));
  const beat = on && !still;
  useEffect(() => {
    if (!beat) {
      t.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 0.35, duration: 500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [beat, t]);
  return <Animated.View style={{ opacity: t }}>{children}</Animated.View>;
}

/** Entrada con rebote (subida de nivel, resultado). */
export function BounceIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const [t] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still) return;
    Animated.spring(t, { toValue: 1, delay, friction: 5, tension: 80, useNativeDriver: true }).start();
  }, [t, delay]);
  return (
    <Animated.View style={{ opacity: t, transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
      {children}
    </Animated.View>
  );
}

/** “+15 XP” que sube y se desvanece. Se reinicia al cambiar de key. Sin movimiento, no sale: la XP ya está arriba. */
export function Pop({ text, color }: { text: string; color: string }) {
  const [t] = useState(() => new Animated.Value(0));
  const [quiet] = useState(still); // si salió en calma, tampoco al quitarla
  useEffect(() => {
    if (quiet) return;
    Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [t, quiet]);
  if (quiet || still) return null;
  return (
    <Animated.Text
      aria-hidden
      pointerEvents="none"
      style={[
        s.pop,
        {
          color,
          opacity: t.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
          transform: [
            { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [10, -50] }) },
            { scale: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0.6, 1.25, 1] }) },
          ],
        },
      ]}
    >
      {text}
    </Animated.Text>
  );
}

const GLYPHS = 'アイウエオカキクケコサシスセソ01{}[]<>/$#*+=ﾊﾋﾌﾍﾎ';
const glyphs = (n: number) => Array.from({ length: n }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('\n');

type Drop = { x: number; chars: string; t: Animated.Value; delay: number; bright: boolean };

/** Lluvia de caracteres estilo Matrix. Para otra, se monta de nuevo con otra key. Sin movimiento, no llueve. */
export function Rain() {
  const { width, height } = useWindowDimensions();
  const [quiet] = useState(still); // si salió en calma, tampoco al quitarla
  const [drops] = useState<Drop[]>(() =>
    Array.from({ length: Math.ceil(width / 22) }, (_, i) => ({
      x: i * 22 + Math.random() * 6,
      chars: glyphs(10 + Math.floor(Math.random() * 10)),
      t: new Animated.Value(0),
      delay: Math.random() * 600,
      bright: Math.random() < 0.3,
    })),
  );
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (quiet) return;
    const anim = Animated.parallel(
      drops.map((d) =>
        Animated.timing(d.t, { toValue: 1, duration: 1400 + Math.random() * 900, delay: d.delay, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ),
    );
    anim.start(() => setDone(true));
    return () => anim.stop();
  }, [drops, quiet]);

  if (done || quiet || still) return null;
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {drops.map((d, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            left: d.x,
            top: -400,
            color: d.bright ? c.text : c.green,
            ...mono(true),
            fontSize: 16,
            lineHeight: 20,
            textShadowColor: c.green,
            textShadowRadius: 8,
            opacity: d.t.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 0.95, 0.8, 0] }),
            transform: [{ translateY: d.t.interpolate({ inputRange: [0, 1], outputRange: [0, height + 400] }) }],
          }}
        >
          {d.chars}
        </Animated.Text>
      ))}
    </View>
  );
}

/** Dos o tres opciones pegadas, con la elegida en verde: idioma, tema. */
function Toggle<V extends string>({ options, value, onChange }: { options: { value: V; label: string; text: string }[]; value: V; onChange: (v: V) => void }) {
  return (
    <View role="radiogroup" style={s.toggle}>
      {options.map((o) => (
        <Press
          key={o.value}
          role="radio"
          aria-label={o.label}
          aria-checked={o.value === value}
          onPress={() => onChange(o.value)}
          hitSlop={10}
          style={[s.toggleItem, o.value === value && { backgroundColor: c.green }]}
        >
          <Txt size={14} bold color={o.value === value ? c.bg : c.muted}>
            {o.text}
          </Txt>
        </Press>
      ))}
    </View>
  );
}

/** Selector [EN|ES]. */
export function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <Toggle
      options={[
        { value: 'en', label: 'English', text: 'EN' },
        { value: 'es', label: 'Español', text: 'ES' },
      ]}
      value={lang}
      onChange={onChange}
    />
  );
}

/** Selector [☾|☀]: tema oscuro (el de siempre) o claro. */
export function ThemeToggle({ theme, onChange, labels }: { theme: Theme; onChange: (t: Theme) => void; labels: Record<Theme, string> }) {
  return (
    <Toggle
      options={[
        { value: 'dark', label: labels.dark, text: '☾' },
        { value: 'light', label: labels.light, text: '☀' },
      ]}
      value={theme}
      onChange={onChange}
    />
  );
}

/** Un ajuste con sus opciones en fila, y la elegida en verde. `stack`: el nombre encima, para los nombres largos. */
export function Choice<V extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
  stack,
}: {
  label: string;
  options: { value: V; label: string; a11y?: string }[];
  value: V;
  onChange: (v: V) => void;
  stack?: boolean;
}) {
  return (
    <View role="radiogroup" aria-label={label} style={stack ? s.choiceStack : s.choiceRow}>
      <Txt size={12} color={c.muted} style={!stack && { minWidth: px(102) }}>
        {label}
      </Txt>
      <View style={s.choice}>
        {options.map((o, i) => (
          <Press
            key={String(o.value)}
            role="radio"
            aria-checked={o.value === value}
            aria-label={o.a11y ?? spokenLabel(o.label)}
            onPress={() => onChange(o.value)}
            hitSlop={6}
            style={[s.choiceItem, i > 0 && s.choiceNext, o.value === value && { backgroundColor: c.green }]}
          >
            <Txt size={12} bold color={o.value === value ? c.bg : c.muted}>
              {o.label}
            </Txt>
          </Press>
        ))}
      </View>
    </View>
  );
}

/** Algo que sale por encima de la pantalla y se cierra tocando fuera, con Escape o con el botón atrás. */
export function Sheet({ label, close, onClose, children }: { label: string; close: string; onClose: () => void; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent aria-label={label}>
      <View style={[s.sheet, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <Pressable aria-hidden tabIndex={-1} style={[StyleSheet.absoluteFill, s.sheetBack]} onPress={onClose} />
        <ScrollView style={s.sheetBody} contentContainerStyle={{ padding: 12, gap: 12 }}>
          {children}
          <Btn label={close} onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

/**
 * Lo que un lector de pantalla tiene que decir cuando pasa, sin que haya que ir a buscarlo: si has acertado,
 * qué pregunta es la nueva. No se ve. En la web es una región viva, que tiene que estar puesta antes de cambiar.
 */
export function Announce({ text }: { text: string }) {
  const first = useRef(true);
  useEffect(() => {
    if (!web && !first.current && text) AccessibilityInfo.announceForAccessibility(text);
    first.current = false;
  }, [text]);
  return web ? (
    <View role="status" aria-live="polite" style={s.unseen}>
      <Text>{text}</Text>
    </View>
  ) : null;
}

/**
 * El principio de algo nuevo (una pregunta, una lección). En la web, al montarse se lleva el foco: el botón que
 * se pulsó ya no está o queda detrás, y con el teclado habría que volver desde el principio de la página.
 */
export function Top({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useRef<View>(null);
  useEffect(() => {
    if (web) (ref.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, []);
  return (
    <View ref={ref} {...((web ? { tabIndex: -1 } : null) as object)} style={[style, web && (s.noOutline as ViewStyle)]}>
      {children}
    </View>
  );
}

/** Confirmación antes de algo que no se deshace. En la web, el confirm del navegador. */
export function confirmAction(title: string, message: string, action: string, cancel: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: cancel, style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

/** Etiqueta pequeña entre corchetes: [d1 agents]. */
export function Tag({ label, color = c.muted }: { label: string; color?: string }) {
  return (
    <Txt size={12} color={color} bold>
      [{label}]
    </Txt>
  );
}

const s = themed(() =>
  StyleSheet.create({
    term: { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: c.cyan },
    mark: { color: c.amber, backgroundColor: c.amberBg },
    spoken: { color: c.text, backgroundColor: c.spokenBg },
    panel: { borderWidth: 1, borderRadius: 4, padding: 14, paddingTop: 16, backgroundColor: c.panel, marginTop: 8 },
    // El centro de la primera línea del título, justo sobre el borde de arriba, sea cual sea su tamaño.
    panelTitle: { alignSelf: 'flex-start', marginTop: -17 - Math.round(lineHeight(12) / 2), marginHorizontal: -4, marginBottom: 8 },
    panelGap: { position: 'absolute', left: 0, right: 0, top: Math.round(lineHeight(12) / 2) - 1, height: 2, backgroundColor: c.bg },
    btn: { borderWidth: 1, borderRadius: 3, paddingVertical: 13, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
    btnSmall: { paddingVertical: 7, paddingHorizontal: 10 },
    btnText: { textAlign: 'center' },
    pop: { position: 'absolute', alignSelf: 'center', top: '40%', ...mono(true), fontSize: 30 },
    toggle: { flexDirection: 'row', borderWidth: 1, borderColor: c.lineHi, borderRadius: 3, overflow: 'hidden' },
    toggleItem: { paddingHorizontal: 10, paddingVertical: 6, minWidth: 40, alignItems: 'center' },
    choiceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: 4, columnGap: 8, marginTop: 10 },
    choiceStack: { gap: 4, marginTop: 12 },
    choice: { flexDirection: 'row', alignSelf: 'flex-start', flexShrink: 1, borderWidth: 1, borderColor: c.lineHi, borderRadius: 3, overflow: 'hidden', flexWrap: 'wrap' },
    choiceItem: { paddingHorizontal: 10, paddingVertical: 5, minHeight: 28, justifyContent: 'center' },
    choiceNext: { borderLeftWidth: 1, borderLeftColor: c.lineHi },
    sheet: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 12 },
    sheetBack: { backgroundColor: 'rgba(0,0,0,0.6)' },
    sheetBody: { flexGrow: 0, width: '100%', maxWidth: 640, backgroundColor: c.bg, borderWidth: 1, borderColor: c.lineHi, borderRadius: 4 },
    unseen: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
    noOutline: { outlineStyle: 'none' } as unknown as ViewStyle,
  }),
);

// Rótulo en letras de caja (estilo “Calvin S”), compuesto glifo a glifo para que no se descuadre.
const GLYPH: Record<string, [string, string, string]> = {
  C: ['╔═╗', '║  ', '╚═╝'],
  A: ['╔═╗', '╠═╣', '╩ ╩'],
  Q: ['╔═╗ ', '║ ║ ', '╚═╩═'],
  U: ['╦ ╦', '║ ║', '╚═╝'],
  E: ['╔═╗', '║╣ ', '╚═╝'],
  S: ['╔═╗', '╚═╗', '╚═╝'],
  T: ['╔╦╗', ' ║ ', ' ╩ '],
  ' ': [' ', ' ', ' '],
};

export function Banner({ text, color = c.green, size = 15 }: { text: string; color?: string; size?: number }) {
  const rows = [0, 1, 2].map((r) => [...text].map((ch) => GLYPH[ch]?.[r] ?? '').join(''));
  return (
    <Text aria-hidden style={{ color, ...mono(true), fontSize: size, lineHeight: Math.round(size * 1.15), textShadowColor: color, textShadowRadius: 6 }}>
      {rows.join('\n')}
    </Text>
  );
}

/** Un cartel dentro de una caja de caracteres. Con el texto grande, tan grande como quepa. */
export function Box({ text, color, size = 18 }: { text: string; color: string; size?: number }) {
  const { width } = useWindowDimensions();
  const line = '═'.repeat(text.length + 2);
  const fontSize = Math.min(px(size), Math.floor((width - 40) / (0.61 * (text.length + 4))));
  return (
    <Text role="heading" aria-label={spokenLabel(text)} style={{ color, ...mono(true), fontSize, lineHeight: Math.round(fontSize * 1.5), textAlign: 'center', marginVertical: 10 }}>
      {`╔${line}╗\n║ ${caps(text)} ║\n╚${line}╝`}
    </Text>
  );
}

// Una función y no una constante: los colores cambian con el tema.
const heat = () => [c.line, c.heatLo, c.greenDim, c.heatHi, c.green];
const heatLevel = (n: number) => (n === 0 ? 0 : n < 5 ? 1 : n < 10 ? 2 : n < 20 ? 3 : 4);

/** Mapa de actividad estilo GitHub: filas lunes→domingo, columnas semanas. `summary`: lo mismo, dicho en una frase. */
export function Heatmap({
  weeks,
  labels = ['mon', '', 'wed', '', 'fri', '', 'sun'],
  less = 'less',
  more = 'more',
  summary,
}: {
  weeks: (number | null)[][];
  labels?: string[];
  less?: string;
  more?: string;
  summary: string;
}) {
  return (
    <View accessible role="img" aria-label={summary}>
      {labels.map((label, day) => (
        <View key={day} style={{ flexDirection: 'row' }}>
          <Text style={{ width: 36, ...mono(), fontSize: 11, lineHeight: 16, color: c.muted }}>{label}</Text>
          <Text style={{ ...mono(), fontSize: 13, lineHeight: 16 }}>
            {weeks.map((w, i) => {
              const n = w[day];
              return (
                <Text key={i} style={{ color: n === null ? 'transparent' : heat()[heatLevel(n)] }}>
                  ■{' '}
                </Text>
              );
            })}
          </Text>
        </View>
      ))}
      <Text style={{ ...mono(), fontSize: 11, color: c.muted, marginTop: 4 }}>
        {less}{' '}
        {heat().map((col, i) => (
          <Text key={i} style={{ color: col }}>
            ■{' '}
          </Text>
        ))}
        {more}
      </Text>
    </View>
  );
}

/** Arranque de un segundo con líneas tipo “[ ok ] …”. Un toque lo salta. */
export function Boot({ lines, onDone }: { lines: string[]; onDone: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let k = 0;
    const id = setInterval(() => {
      k += 1;
      setN(k);
      if (k > lines.length + 2) {
        clearInterval(id);
        onDone();
      }
    }, 170);
    return () => clearInterval(id);
  }, [lines, onDone]);
  return (
    <Pressable onPress={onDone} style={{ flex: 1, backgroundColor: c.bg, padding: 20, paddingTop: 60, gap: 4 }}>
      <Banner text="CCA QUEST" />
      <View style={{ height: 16 }} />
      {lines.slice(0, n).map((line, i) => (
        <Txt key={i} size={13} color={line.startsWith('[ ok ]') ? c.text : c.green}>
          {line.startsWith('[ ok ]') ? (
            <>
              <Text style={{ color: c.green }}>[ ok ]</Text>
              {line.slice(6)}
            </>
          ) : (
            line
          )}
        </Txt>
      ))}
      {n <= lines.length && <Cursor />}
    </Pressable>
  );
}
