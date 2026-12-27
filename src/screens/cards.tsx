import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as feel from '../feel.ts';
import { DOMAINS, type Flashcard, type Level, type Progress } from '../game.ts';
import { STR } from '../i18n.ts';
import { Listen } from '../listen.tsx';
import { speakable } from '../reading.ts';
import { Announce, Bar, Btn, Panel, Pop, Press, Quit, Rich, Scroll, Top, Txt, Typer } from '../term.tsx';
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
    const flip = () => setRun({ ...run, flipped: true });
    const face = (side: 'front' | 'back') => ({ id: `${card.id}:${side}`, text: card[side][L] });
    const body = (
      <Panel title={`d${domain.n} · task ${card.ts}`} color={domainColor[domain.id]} titleColor={domainColor[domain.id]} style={{ minHeight: 160 }}>
        <Rich text={card.front[L]} size={18} bold say={face('front').id} />
        {run.flipped ? (
          <View style={{ marginTop: 14, gap: 10 }}>
            <View style={s.fold} />
            <Rich text={card.back[L]} size={15} say={face('back').id} />
            <AskConcept inline lang={L} title={card.front[L]} lines={[card.back[L]]} />
          </View>
        ) : (
          <Txt color={c.muted} size={12} style={{ marginTop: 18 }}>
            {T.flipHint}
          </Txt>
        )}
      </Panel>
    );
    return (
      <View style={s.fill}>
        <View style={s.top}>
          <Quit label={T.leave} onPress={onExit} />
          <Txt bold>
            {T.card} {run.i + 1}/{cards.length}
          </Txt>
          <Bar value={run.i / cards.length} width={10} />
          <View style={{ flex: 1 }} />
        </View>
        <Scroll contentContainerStyle={[s.page, { flexGrow: 1 }]} key={run.i}>
          <Top>
            <Listen parts={[face(run.flipped ? 'back' : 'front')]} lang={L} />
          </Top>
          <Announce text={run.flipped ? speakable(card.back[L], L) : ''} />
          {/* Se le da la vuelta tocándola. Con el teclado o un lector de pantalla, con el botón de abajo. */}
          {run.flipped ? (
            <View style={{ flexGrow: 1 }}>{body}</View>
          ) : (
            <Press role="none" tabIndex={-1} onPress={flip} style={{ flexGrow: 1 }}>
              {body}
            </Press>
          )}
        </Scroll>
        <View style={s.bottom}>
          {run.flipped ? (
            // `Top`: el botón de girar ya no está, y el foco pasa a estos dos.
            <Top style={{ flexDirection: 'row', gap: 10 }}>
              <Btn tight kind="danger" label={T.again} onPress={() => grade(false)} style={{ flex: 1 }} />
              <Btn tight kind="good" label={T.knew} onPress={() => grade(true)} style={{ flex: 1 }} />
            </Top>
          ) : (
            <Btn kind="primary" label={T.flip} onPress={flip} />
          )}
        </View>
        {run.i > 0 && <Pop key={`pop-${run.i}`} text={`+${run.gain} XP`} color={c.amber} />}
      </View>
    );
  }

  return (
    <Scroll contentContainerStyle={[s.page, { flexGrow: 1, justifyContent: 'center' }]}>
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
        <Btn label={T.backToVideos} a11y={T.tabs.videos} onPress={onExit} />
      </View>
    </Scroll>
  );
}

const s = themed(() =>
  StyleSheet.create({
    fill: { flex: 1, backgroundColor: c.bg },
    page: { padding: 16, gap: 12 },
    fold: { height: 1, backgroundColor: c.lineHi, marginVertical: 8 },
    top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
    bottom: { padding: 16, borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.panel },
  }),
);
