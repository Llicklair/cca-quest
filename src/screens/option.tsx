// Una opción de una pregunta, la misma en las rondas, los simulacros y el quiz en grupo. Sin corregir se
// toca; corregida ya no es un botón, sino un texto con la buena en verde, la tuya en rojo si fallaste y el
// porqué de cada una. El acierto y el fallo se ven también sin distinguir los colores (✓ y ✗).
import { StyleSheet, View } from 'react-native';

import type { Strings } from '../i18n.ts';
import { Bar, Press, Rich, Txt } from '../term.tsx';
import { c, themed } from '../theme.ts';

/** `right`: la buena, ya corregida. `wrong`: la que elegiste mal. `rest`: las demás de una pregunta corregida. */
export type OptionState = 'open' | 'chosen' | 'right' | 'wrong' | 'rest';

export const stateOfOption = (shown: boolean, right: boolean, mine: boolean): OptionState =>
  !shown ? (mine ? 'chosen' : 'open') : right ? 'right' : mine ? 'wrong' : 'rest';

export function Option({
  T,
  id,
  orig,
  pos,
  text,
  why,
  state,
  onPress,
  kind = 'button',
  tint,
  mark,
  votes,
  k = 1,
}: {
  T: Strings;
  id: string; // la pregunta: con ella y `orig` se resalta lo que se lee en voz alta (ver listen.tsx)
  orig: number; // índice original de la opción
  pos: number; // en qué posición sale: su letra
  text: string;
  why: string;
  state: OptionState;
  onPress?: () => void; // sin él no se puede elegir
  kind?: 'button' | 'radio' | 'checkbox'; // tocarla contesta, elige una o marca varias
  tint?: 'cyan' | 'amber'; // el color de la elegida sin corregir
  mark?: string; // lo que lleva la elegida en vez de su letra
  votes?: { n: number; share: number }; // en el quiz en grupo, cuántos la eligieron
  k?: number;
}) {
  const letter = 'ABCDE'[pos];
  const shown = state === 'right' || state === 'wrong' || state === 'rest';
  const chosen = tint === 'amber' ? { line: c.amber, back: c.amberBg } : { line: c.cyan, back: c.greenBg };
  const look = {
    open: { line: c.lineHi, back: c.panel, mark: c.muted, sign: letter },
    chosen: { line: chosen.line, back: chosen.back, mark: chosen.line, sign: mark ?? letter },
    right: { line: c.green, back: c.greenBg, mark: c.green, sign: '✓' },
    wrong: { line: c.red, back: c.redBg, mark: c.red, sign: '✗' },
    rest: { line: c.line, back: c.panel, mark: c.muted, sign: letter },
  }[state];
  const body = (
    <View style={s.row}>
      <Txt bold size={14 * k} color={look.mark}>
        [{look.sign}]
      </Txt>
      <View style={s.body}>
        {/* Lo que el color y el signo dicen a quien mira, dicho a quien escucha. */}
        {shown && state !== 'rest' && (
          <Txt bold size={12 * k} color={look.mark}>
            {state === 'right' ? T.rightSaid : T.mineSaid}
          </Txt>
        )}
        <Rich text={text} size={14 * k} color={state === 'rest' ? c.muted : c.text} say={`${id}:o${orig}`} />
        {votes && shown && (
          <View style={s.votes}>
            <Bar value={votes.share} width={12} color={state === 'right' ? c.green : c.muted} />
            <Txt bold size={13 * k} color={state === 'right' ? c.green : c.muted}>
              {` ${votes.n}`}
            </Txt>
          </View>
        )}
        {shown && <Rich text={`└ ${why}`} size={12 * k} color={state === 'right' ? c.text : c.muted} say={`${id}:w${orig}`} />}
      </View>
    </View>
  );
  const box = [s.box, { borderColor: look.line, backgroundColor: look.back }];
  if (shown) return <View style={box}>{body}</View>;
  return (
    <Press
      role={kind}
      disabled={!onPress}
      onPress={onPress}
      aria-checked={kind === 'button' ? undefined : state === 'chosen'}
      style={({ pressed }) => [...box, pressed && { backgroundColor: c.greenBg }]}
    >
      {body}
    </Press>
  );
}

const s = themed(() =>
  StyleSheet.create({
    box: { borderWidth: 1, borderRadius: 3, padding: 12 },
    row: { flexDirection: 'row', gap: 10 },
    body: { flex: 1, gap: 6 },
    votes: { flexDirection: 'row', alignItems: 'center' },
  }),
);
