// El botón de "escuchar": lee en voz alta los textos que se le dan (voice.ts). La frase que va sonando sale
// resaltada en su `Rich` (prop `say`) y la pantalla la sigue (Scroll, en term.tsx). Mientras suena, abajo del
// todo sale una barra para pausar, volver a oír la frase anterior o dejarlo.
import { useEffect, useId } from 'react';
import { AppState, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { Lang, QuestionText } from './game.ts';
import { STR } from './i18n.ts';
import { Press, Quit, TIGHT, Txt } from './term.tsx';
import { c, themed } from './theme.ts';
import { canSpeak, jump, pause, play, resume, silence, useVoice, type Part } from './voice.ts';

/** Lo que se lee de una pregunta sin corregir: el caso, la pregunta, cuántas hay que elegir y las opciones, cada una con su letra. */
export const questionParts = (id: string, tx: QuestionText, order: number[], lang: Lang, picks = 1): Part[] => [
  { id: `${id}:scenario`, text: tx.scenario },
  { id: `${id}:ask`, text: tx.ask },
  ...(picks > 1 ? [{ id: `${id}:n`, text: `${STR[lang].selectN(picks)}.` }] : []),
  ...order.map((orig, pos) => ({ id: `${id}:o${orig}`, text: tx.options[orig], lead: STR[lang].optionSaid('ABCDE'[pos]) })),
];

/** Lo que se lee de una pregunta corregida: la buena y su porqué, lo que elegiste mal y el suyo, y la regla. */
export const answerParts = (id: string, tx: QuestionText, rights: number[], picked: number[], lang: Lang): Part[] => {
  const T = STR[lang];
  const option = (i: number, lead: string) => [
    { id: `${id}:o${i}`, text: tx.options[i], lead: `${lead}:` },
    { id: `${id}:w${i}`, text: tx.why[i] },
  ];
  return [
    ...rights.flatMap((i) => option(i, T.rightSaid)),
    ...picked.filter((i) => !rights.includes(i)).flatMap((i) => option(i, T.mineSaid)),
    { id: `${id}:rule`, text: tx.rule, lead: `${T.remember}:` },
  ];
};

/** `inline`: como enlace de texto, para listas largas. `label`: otro texto que "escuchar". `icon`: solo la nota, y `label` se dice. */
export function Listen({
  parts,
  lang,
  inline,
  label,
  icon,
  style,
}: {
  parts: Part[];
  lang: Lang;
  inline?: boolean;
  label?: string;
  icon?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const owner = useId();
  const voice = useVoice(owner);
  const T = STR[lang];

  // Al irse de la pantalla o cambiar lo que hay que leer (otra pregunta, ya corregida, otro idioma), se calla.
  const what = `${lang} ${parts.map((p) => p.id).join(' ')}`;
  useEffect(() => () => silence(owner), [owner, what]);

  if (!canSpeak) return null;
  const mine = voice.owner !== null && !voice.failed;
  const [sign, text] = !mine ? ['♪', label ?? T.listen] : voice.on ? ['❚❚', T.listenPause] : ['▶', T.listenGo];
  return (
    <View style={[{ gap: 4, alignItems: 'flex-start', maxWidth: '100%' }, style]}>
      <Press
        onPress={!mine ? () => play(owner, parts, lang) : voice.on ? pause : resume}
        hitSlop={8}
        aria-label={`${text}, ${T.listenSaid}`}
        style={({ pressed }) => [inline || icon ? s.inline : s.btn, pressed && { backgroundColor: c.greenBg }]}
      >
        <Txt size={12} bold color={c.cyan}>
          {icon ? sign : `${sign} ${text}`}
        </Txt>
      </Press>
      {voice.failed && (
        <Txt size={12} color={c.amber}>
          {Platform.OS === 'web' ? T.listenNoVoiceWeb : T.listenNoVoice}
        </Txt>
      )}
    </View>
  );
}

/** La barra de lo que se está leyendo. La pinta App abajo del todo: el botón que lo puso en marcha puede quedar lejos. */
export function VoiceBar({ lang }: { lang: Lang }) {
  const voice = useVoice();
  const T = STR[lang];
  // Al salir de la app o de la pestaña, se para donde estaba. Bajar el centro de control del iPhone no es salir.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') pause();
    });
    return () => sub.remove();
  }, []);

  if (voice.owner === null || voice.failed) return null;
  const key = (sign: string, said: string, onPress: () => void) => (
    <Press onPress={onPress} hitSlop={4} aria-label={said} style={({ pressed }) => [s.key, pressed && { backgroundColor: c.greenBg }]}>
      <Txt bold color={c.cyan} style={TIGHT}>
        {sign}
      </Txt>
    </Press>
  );
  return (
    <View role="toolbar" aria-label={T.listenSaid} style={s.bar}>
      {key('◀◀', T.listenBack, () => jump(-1))}
      {voice.on ? key(`❚❚ ${T.listenPause}`, T.listenPause, pause) : key(`▶ ${T.listenGo}`, T.listenGo, resume)}
      {key('▶▶', T.listenSkip, () => jump(1))}
      <Quit label={T.listenStop} onPress={() => silence()} />
    </View>
  );
}

const s = themed(() =>
  StyleSheet.create({
    btn: { borderWidth: 1, borderColor: c.lineHi, borderRadius: 3, paddingHorizontal: 10, paddingVertical: 5, minHeight: 28, justifyContent: 'center' },
    inline: { minHeight: 24, minWidth: 24, justifyContent: 'center' },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderTopWidth: 1,
      borderTopColor: c.cyan,
      backgroundColor: c.panel,
    },
    key: { minHeight: 40, minWidth: 48, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  }),
);
