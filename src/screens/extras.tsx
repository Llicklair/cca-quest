// Los extras de una lección: el diagrama que se recorre paso a paso, la comparación de dos
// enfoques con pestañas y el ejercicio de clasificar casos con corrección al momento.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as feel from '../feel.ts';
import { shuffle, type Drill, type Lang, type Side, type Visual } from '../game.ts';
import { STR, type Strings } from '../i18n.ts';
import { Listen } from '../listen.tsx';
import { speakable } from '../reading.ts';
import { Announce, BounceIn, Btn, Panel, Press, Rich, Top, Txt } from '../term.tsx';
import { c, themed } from '../theme.ts';
import { pause, useVoice, type Part } from '../voice.ts';

const toneColor = (t: Side['tone']) => (t === 'bad' ? c.red : t === 'good' ? c.green : c.cyan);
const toneMark = (t: Side['tone']) => (t === 'bad' ? '✗ ' : t === 'good' ? '✓ ' : '');
const plain = (s: string) => s.replace(/`/g, ''); // pestañas, casillas y títulos de panel van sin resaltado

// `id`: el nombre con el que se leen en voz alta (ver listen.tsx).

/** Lo que se lee de un diagrama: cada paso con su explicación, o cada enfoque y por qué gana uno. */
export const seeParts = (id: string, v: Visual, lang: Lang): Part[] => [
  { id: `${id}:title`, text: `${plain(v.title[lang])}.` },
  ...(v.kind === 'flow'
    ? v.steps.flatMap((x, i) => [
        { id: `${id}:${i}`, text: x.label[lang], lead: `${i + 1}.` },
        { id: `${id}:${i}:note`, text: x.note[lang] },
      ])
    : [...v.sides.map((x, i) => ({ id: `${id}:${i}`, text: x.body[lang], lead: `${plain(x.label[lang])}.` })), { id: `${id}:why`, text: v.why[lang] }]),
];

/** Lo que se lee del ejercicio: entre qué hay que elegir y cada caso. */
export const drillParts = (id: string, d: Drill, lang: Lang): Part[] => [
  { id: `${id}:title`, text: `${plain(d.title[lang])}: ${d.buckets.map((b) => plain(b[lang])).join(', ')}.` },
  ...d.items.map((x, i) => ({ id: `${id}:${i}`, text: x.text[lang], lead: STR[lang].caseSaid(i + 1) })),
];

/** El paso o el enfoque que se ve: el último que se ha tocado o, si la voz anda por aquí, el que está leyendo. */
function useStep(id: string): [number, (i: number) => void] {
  const { id: heard, k, on } = useVoice();
  const [, owner, step] = heard?.match(/^(.*):(\d+)(?::note)?$/) ?? [];
  const read = owner === id ? Number(step) : null;
  const spot = `${heard} ${k}`;
  const [at, setAt] = useState(read ?? 0);
  // Va con la voz cuando cambia de frase o vuelve a hablar; al pausarla, se queda donde esté.
  const [last, setLast] = useState({ spot, on });
  if (spot !== last.spot || on !== last.on) {
    setLast({ spot, on });
    if (read !== null && (on || spot !== last.spot)) setAt(read);
  }
  const go = (i: number) => {
    if (read !== null) pause(); // si no, en la frase siguiente la voz lo devolvería a su paso
    setAt(i);
    feel.tap();
  };
  return [at, go];
}

export function SeeIt({ id, v, lang, T }: { id: string; v: Visual; lang: Lang; T: Strings }) {
  return v.kind === 'flow' ? <Flow id={id} v={v} lang={lang} T={T} /> : <Compare id={id} v={v} lang={lang} />;
}

/** Los pasos de un mecanismo: el actual se resalta y su explicación aparece debajo. */
function Flow({ id, v, lang, T }: { id: string; v: Extract<Visual, { kind: 'flow' }>; lang: Lang; T: Strings }) {
  const [at, go] = useStep(id);
  const last = v.steps.length - 1;
  return (
    <Panel title={`${plain(v.title[lang])} · ${at + 1}/${v.steps.length}`}>
      {v.steps.map((step, i) => {
        const state = i < at ? 'done' : i === at ? 'on' : 'todo';
        return (
          <View key={i}>
            {i > 0 && (
              <Txt size={12} color={i <= at ? c.greenDim : c.line} art style={{ marginLeft: 13 }}>
                │
              </Txt>
            )}
            <Press
              onPress={() => go(i)}
              aria-label={`${T.stepSaid(i + 1, v.steps.length)}. ${speakable(step.label[lang], lang)}`}
              style={[s.step, state === 'on' && s.stepOn]}
            >
              <Txt bold color={state === 'todo' ? c.muted : c.green}>
                {state === 'done' ? '✓' : state === 'on' ? '▶' : '░'}
              </Txt>
              <View style={{ flex: 1 }}>
                <Rich text={step.label[lang]} bold={state === 'on'} color={state === 'todo' ? c.muted : c.text} say={`${id}:${i}`} />
                {step.loop !== undefined && (
                  <Txt size={12} bold color={state === 'todo' ? c.muted : c.amber}>
                    {T.loopTo(step.loop + 1)}
                  </Txt>
                )}
              </View>
            </Press>
          </View>
        );
      })}
      <BounceIn key={at}>
        <View style={s.note}>
          <Rich text={v.steps[at].note[lang]} size={13} say={`${id}:${at}:note`} />
        </View>
      </BounceIn>
      <View style={s.row}>
        <Btn small label={T.stepBack} onPress={() => go(Math.max(0, at - 1))} disabled={at === 0} style={{ flex: 1 }} />
        <Btn small kind="primary" label={at === last ? T.stepAgain : T.stepNext} onPress={() => go(at === last ? 0 : at + 1)} style={{ flex: 1 }} />
      </View>
    </Panel>
  );
}

/** Dos enfoques, uno por pestaña, y por qué gana uno o cuándo usar cada cual. */
function Compare({ id, v, lang }: { id: string; v: Extract<Visual, { kind: 'compare' }>; lang: Lang }) {
  const [at, go] = useStep(id);
  const side = v.sides[at];
  return (
    <Panel title={plain(v.title[lang])}>
      <View role="tablist" style={s.row}>
        {v.sides.map((x, i) => (
          <Press
            key={i}
            role="tab"
            aria-selected={i === at}
            onPress={() => go(i)}
            style={[s.tab, { borderColor: i === at ? toneColor(x.tone) : c.line, backgroundColor: i === at ? c.bg : 'transparent' }]}
          >
            <Txt bold size={13} color={i === at ? toneColor(x.tone) : c.muted}>
              {toneMark(x.tone) + plain(x.label[lang])}
            </Txt>
          </Press>
        ))}
      </View>
      <View style={[s.code, { borderLeftColor: toneColor(side.tone) }]}>
        <Rich text={side.body[lang]} size={13} say={`${id}:${at}`} />
      </View>
      <Rich text={`// ${v.why[lang]}`} size={13} color={c.muted} style={{ marginTop: 10 }} say={`${id}:why`} />
    </Panel>
  );
}

/** Clasificar casos: se elige una casilla por caso y al comprobar se ve cuál era y por qué. */
export function TryIt({ id, d, lang, T }: { id: string; d: Drill; lang: Lang; T: Strings }) {
  // La primera vez, en el orden del contenido (de fácil a difícil); al repetir, barajados.
  const [order, setOrder] = useState(() => d.items.map((_, i) => i));
  const [picks, setPicks] = useState<(number | null)[]>(() => d.items.map(() => null));
  const [checked, setChecked] = useState(false);
  const right = d.items.filter((item, i) => picks[i] === item.bucket).length;

  const check = () => {
    setChecked(true);
    if (right === d.items.length) feel.good();
    else feel.bad();
  };
  const retry = () => {
    setOrder(shuffle(d.items.map((_, i) => i)));
    setPicks(d.items.map(() => null));
    setChecked(false);
    feel.tap();
  };

  return (
    <Panel title={plain(d.title[lang])}>
      {order.map((i) => {
        const item = d.items[i];
        const ok = picks[i] === item.bucket;
        return (
          <View key={i} style={s.case}>
            <Rich text={item.text[lang]} say={`${id}:${i}`} />
            <View role="radiogroup" aria-label={speakable(item.text[lang], lang)} style={s.chips}>
              {d.buckets.map((b, k) => {
                const on = picks[i] === k;
                const isAnswer = checked && k === item.bucket;
                const color = isAnswer ? c.green : checked && on ? c.red : on ? c.amber : c.muted;
                return (
                  <Press
                    key={k}
                    role="radio"
                    aria-checked={on}
                    disabled={checked}
                    onPress={() => {
                      setPicks(picks.map((x, j) => (j === i ? k : x)));
                      feel.tap();
                    }}
                    style={[s.chip, { borderColor: on || isAnswer ? color : c.line, backgroundColor: on ? c.bg : 'transparent' }]}
                  >
                    <Txt size={12} bold color={color}>
                      {isAnswer ? '✓ ' : checked && on ? '✗ ' : ''}
                      {plain(b[lang])}
                    </Txt>
                  </Press>
                );
              })}
            </View>
            {checked && (
              <Rich text={`${ok ? '✓' : '✗'} ${item.why[lang]}`} size={12} color={ok ? c.green : c.red} say={`${id}:${i}:why`} />
            )}
          </View>
        );
      })}
      {checked && (
        <Listen
          parts={order.map((i) => ({ id: `${id}:${i}:why`, text: d.items[i].why[lang] }))}
          lang={lang}
          label={T.listenWhy}
          style={{ marginTop: 10 }}
        />
      )}
      <Announce text={checked ? T.drillScore(right, d.items.length) : ''} />
      {checked ? (
        // `Top`: el botón de comprobar ya no está, y el foco pasa al resultado.
        <Top style={[s.row, { alignItems: 'center' }]}>
          <Txt bold color={right === d.items.length ? c.green : c.amber} style={{ flex: 1 }}>
            {T.drillScore(right, d.items.length)}
          </Txt>
          <Btn small label={T.retry} onPress={retry} style={{ flex: 1 }} />
        </Top>
      ) : (
        <View style={{ gap: 8, marginTop: 10 }}>
          <Txt size={12} color={c.muted}>
            {T.drillHint}
          </Txt>
          <Btn kind="amber" small label={T.check} onPress={check} disabled={picks.some((x) => x === null)} />
        </View>
      )}
    </Panel>
  );
}

const s = themed(() =>
  StyleSheet.create({
    step: { flexDirection: 'row', gap: 10, padding: 8, borderWidth: 1, borderColor: 'transparent', borderRadius: 3 },
    stepOn: { borderColor: c.green, backgroundColor: c.greenBg },
    note: { marginTop: 10, borderLeftWidth: 2, borderLeftColor: c.green, paddingLeft: 10 },
    row: { flexDirection: 'row', gap: 10, marginTop: 10 },
    tab: { flex: 1, borderWidth: 1, borderRadius: 3, paddingVertical: 6, paddingHorizontal: 8, alignItems: 'center' },
    code: { marginTop: 10, borderLeftWidth: 2, paddingLeft: 10, paddingVertical: 4 },
    case: { gap: 6, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { borderWidth: 1, borderRadius: 3, paddingVertical: 5, paddingHorizontal: 10 },
  }),
);
