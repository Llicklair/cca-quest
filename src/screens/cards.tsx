import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import * as feel from '../feel.ts';
import { DOMAINS, type Flashcard, type Level, type Progress } from '../game.ts';
import { STR } from '../i18n.ts';
import { Bar, Btn, Panel, Pop, Rich, Txt, Typer } from '../term.tsx';
import { c, domainColor, themed } from '../theme.ts';
import { AskConcept } from './misses.tsx';

type Run = { i: number; flipped: boolean; knew: number; again: number; xp: number; gain: number };

/** Un mazo de fichas, de la primera al resumen. Para empezar otro, se monta de nuevo con otra key. */
export function Deck({
  p,
  cards,
  onReview,
  onExit,
  next,
}: {
  p: Progress;
  cards: Flashcard[];
  onReview: (id: string, knew: boolean) => { gained: number; levelUp: Level | null };
  onExit: () => void;
  next?: { label: string; onPress: () => void }; // lo que sigue al acabar
}) {
  const [run, setRun] = useState<Run>({ i: 0, flipped: false, knew: 0, again: 0, xp: 0, gain: 0 });
  const L = p.lang;
  const T = STR[L];

  if (run.i < cards.length) {
    const card = cards[run.i];
    const domain = DOMAINS.find((d) => card.ts.startsWith(`${d.n}.`))!;
    const grade = (knew: boolean) => {
      const { gained } = onReview(card.id, knew);
      if (knew) feel.good();
      else feel.tap();
      setRun({ ...run, i: run.i + 1, flipped: false, knew: run.knew + (knew ? 1 : 0), again: run.again + (knew ? 0 : 1), xp: run.xp + gained, gain: gained });
    };
    return (
      <View style={s.fill}>
        <View style={s.top}>
          <Pressable onPress={onExit} hitSlop={12}>
            <Txt bold color={c.muted}>
              [x]
            </Txt>
          </Pressable>
          <Txt bold>
            {T.card} {run.i + 1}/{cards.length}
          </Txt>
          <Bar value={run.i / cards.length} width={10} />
          <View style={{ flex: 1 }} />
        </View>
        <ScrollView contentContainerStyle={[s.page, { flexGrow: 1 }]}>
          <Pressable onPress={() => !run.flipped && setRun({ ...run, flipped: true })} style={{ flexGrow: 1 }}>
            <Panel title={`d${domain.n} · task ${card.ts}`} color={domainColor[domain.id]} titleColor={domainColor[domain.id]} style={{ minHeight: 160 }}>
              <Rich text={card.front[L]} size={18} bold />
              {run.flipped ? (
                <View style={{ marginTop: 14, gap: 10 }}>
                  <Txt color={c.lineHi}>{'─'.repeat(28)}</Txt>
                  <Rich text={card.back[L]} size={15} />
                  <AskConcept inline lang={L} title={card.front[L]} lines={[card.back[L]]} />
                </View>
              ) : (
                <Txt color={c.muted} size={12} style={{ marginTop: 18 }}>
                  {T.flipHint}
                </Txt>
              )}
            </Panel>
          </Pressable>
        </ScrollView>
        <View style={s.bottom}>
          {run.flipped ? (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn kind="danger" label={T.again} onPress={() => grade(false)} style={{ flex: 1 }} />
              <Btn kind="good" label={T.knew} onPress={() => grade(true)} style={{ flex: 1 }} />
            </View>
          ) : (
            <Btn kind="primary" label={T.flip} onPress={() => setRun({ ...run, flipped: true })} />
          )}
        </View>
        {run.i > 0 && <Pop key={`pop-${run.i}`} text={`+${run.gain} XP`} color={c.amber} />}
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[s.page, { flexGrow: 1, justifyContent: 'center' }]}>
      <Typer text="$ cards --summary" bold color={c.green} />
      <Panel title={T.deckDone}>
        <Txt bold color={c.green}>
          {T.knewN(run.knew)}
          <Txt color={c.muted}> · </Txt>
          <Txt color={c.amber}>{T.againN(run.again)}</Txt>
        </Txt>
        <Txt bold color={c.amber}>
          +{run.xp} xp
        </Txt>
        <Txt size={12} color={c.muted} style={{ marginTop: 6 }}>
          {T.missedTomorrow}
        </Txt>
      </Panel>
      <View style={{ gap: 10, marginTop: 14 }}>
        {next && <Btn kind="primary" label={next.label} onPress={next.onPress} />}
        <Btn label={T.backToVideos} onPress={onExit} />
      </View>
    </ScrollView>
  );
}

const s = themed(() =>
  StyleSheet.create({
    fill: { flex: 1, backgroundColor: c.bg },
    page: { padding: 16, gap: 12 },
    top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
    bottom: { padding: 16, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.panel },
  }),
);
