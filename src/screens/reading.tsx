// Los ajustes de lectura (reading.ts): el panel, el primero en config, y el botón "Aa" de la cabecera, que lo
// abre encima de lo que estés haciendo para ajustarlo con la pregunta delante. No se pregunta a nadie por qué
// lo necesita: son ajustes para cualquiera, y la app solo dice para qué sirve cada uno.
import { useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import * as feel from '../feel.ts';
import type { Lang } from '../game.ts';
import { STR } from '../i18n.ts';
import { Listen } from '../listen.tsx';
import { setReading, useReading } from '../prefs.ts';
import { CHOICES, EASY, isEasy, looksPlain, plainLook, type Reading } from '../reading.ts';
import { Btn, Choice, Panel, Press, Rich, Sheet, Txt } from '../term.tsx';
import { c, themed } from '../theme.ts';

/** Cómo se piden las adaptaciones para el examen real: la página de Pearson VUE para los exámenes de Anthropic. */
const ACCOMMODATIONS_URL = 'https://www.pearsonvue.com/us/en/test-takers/accommodations/pearson_approve.anthropic.html';

const SAMPLE = 'reading-sample';
// En el iPhone la voz se calla con el interruptor de silencio, también en su navegador.
const iphone = Platform.OS === 'ios' || (Platform.OS === 'web' && typeof navigator !== 'undefined' && /iphone|ipad/i.test(navigator.userAgent));

export function ReadingPanel({ lang }: { lang: Lang }) {
  const r = useReading();
  const T = STR[lang];
  const plain = looksPlain(r);
  const set = (change: Partial<Reading>) => {
    feel.tap();
    setReading(change);
  };
  const yesNo = [
    { value: false, label: T.liveNo },
    { value: true, label: T.liveYes },
  ];
  const note = (text: string) => (
    <Txt size={12} color={c.muted} style={{ marginTop: 6 }}>
      {text}
    </Txt>
  );
  return (
    <Panel title={T.readingTitle} color={plain ? c.lineHi : c.green} titleColor={plain ? c.muted : c.green}>
      {!isEasy(r) && <Btn kind="primary" label={T.readingEasy} onPress={() => set(EASY)} />}
      {!plain && <Btn label={T.readingPlain} onPress={() => set(plainLook(r))} style={{ marginTop: isEasy(r) ? 0 : 8 }} />}
      {note(isEasy(r) ? T.readingNote : T.readingEasyNote)}

      <View style={s.sample}>
        <Rich text={T.readingSample} size={15} say={SAMPLE} />
        <Listen parts={[{ id: SAMPLE, text: T.readingSample }]} lang={lang} />
      </View>

      <Choice stack label={T.readingScale} options={CHOICES.scale.map((x) => ({ value: x, label: `${Math.round(x * 100)}%` }))} value={r.scale as (typeof CHOICES.scale)[number]} onChange={(scale) => set({ scale })} />
      <Choice stack label={T.readingSpacing} options={CHOICES.spacing.map((x) => ({ value: x, label: T.readingSpacings[x] }))} value={r.spacing} onChange={(spacing) => set({ spacing })} />
      <Choice stack label={T.readingSentences} options={yesNo} value={r.sentences} onChange={(sentences) => set({ sentences })} />
      <Choice stack label={T.readingLook} options={CHOICES.look.map((x) => ({ value: x, label: T.readingLooks[x] }))} value={r.look} onChange={(look) => set({ look })} />
      <Choice stack label={T.readingCalm} options={yesNo} value={r.calm} onChange={(calm) => set({ calm })} />
      <Choice stack label={T.readingFace} options={CHOICES.face.map((x) => ({ value: x, label: T.readingFaces[x] }))} value={r.face} onChange={(face) => set({ face })} />
      {note(T.readingFaceNote)}

      <Choice stack label={T.readingRate} options={CHOICES.rate.map((x) => ({ value: x, label: T.readingRates(x) }))} value={r.rate as (typeof CHOICES.rate)[number]} onChange={(rate) => set({ rate })} />
      {iphone && note(T.readingRateSilent)}

      <Choice stack label={T.readingExtra} options={CHOICES.extra.map((x) => ({ value: x, label: T.times(x) }))} value={r.extra as (typeof CHOICES.extra)[number]} onChange={(extra) => set({ extra })} />
      {note(T.extraNote)}
      <Btn small label={T.extraLink} onPress={() => Linking.openURL(ACCOMMODATIONS_URL)} style={{ marginTop: 8 }} />
    </Panel>
  );
}

/** El botón "Aa" de la cabecera. En verde si has cambiado algo. */
export function ReadingButton({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const on = !looksPlain(useReading());
  const T = STR[lang];
  return (
    <>
      <Press onPress={() => setOpen(true)} hitSlop={10} aria-label={T.readingTitle} style={[s.aa, on && { borderColor: c.green, backgroundColor: c.greenBg }]}>
        <Txt size={14} bold color={on ? c.green : c.muted}>
          Aa
        </Txt>
      </Press>
      {open && (
        <Sheet label={T.readingTitle} close={T.close} onClose={() => setOpen(false)}>
          <ReadingPanel lang={lang} />
        </Sheet>
      )}
    </>
  );
}

const s = themed(() =>
  StyleSheet.create({
    sample: { gap: 8, marginTop: 12, padding: 12, borderWidth: 1, borderColor: c.line, borderRadius: 3, backgroundColor: c.bg },
    aa: { justifyContent: 'center', alignItems: 'center', minWidth: 40, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: c.lineHi, borderRadius: 3 },
  }),
);
