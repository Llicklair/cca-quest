// Los clips de las lecciones: un vídeo que se ve de principio a fin. Al acabar, sus fichas preguntan lo mismo
// sin el vídeo delante, con la repetición espaciada de siempre.
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import * as feel from '../feel.ts';
import { FLASHCARDS } from '../flashcards.ts';
import { dayKey, deckDue, deckSession, DOMAINS, type Flashcard, type Level, type Progress } from '../game.ts';
import { STR } from '../i18n.ts';
import { LESSONS } from '../lessons.ts';
import { speakable, spokenLabel } from '../reading.ts';
import { Bar, BounceIn, Btn, Panel, Pop, Press, Quit, Rich, Txt, Typer } from '../term.tsx';
import { c, domainColor, px, themed } from '../theme.ts';
import { clipsIn, clipUrl, nextClip, type Clip } from '../videos.ts';
import { Deck } from './cards.tsx';

// En desarrollo la web se sirve desde la raíz, pero EXPO_BASE_URL trae igualmente la ruta de Pages.
const WEB_BASE = Platform.OS !== 'web' ? null : __DEV__ ? '' : (process.env.EXPO_BASE_URL ?? '');
const cardsOf = (ts: string) => FLASHCARDS.filter((f) => f.ts === ts);
const clock = (secs: number) => `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;

type Open = { kind: 'clip'; clip: Clip; n: number } | { kind: 'deck'; cards: Flashcard[]; n: number };

export function Videos({
  p,
  onWatched,
  onReview,
  onRunning,
  onLesson,
}: {
  p: Progress;
  onWatched: (ts: string) => number;
  onReview: (id: string, knew: boolean) => { gained: number; levelUp: Level | null };
  onRunning: (running: boolean) => void;
  onLesson: (ts: string) => void;
}) {
  const [view, setView] = useState<Open | null>(null);
  const L = p.lang;
  const T = STR[L];
  const today = dayKey(new Date());
  const seen = p.videos ?? {};
  const CLIPS = clipsIn(L); // uno por lección, en tu idioma si lo hay

  // `n` cambia la key: el mismo clip u otro mazo empiezan de cero.
  const open = (next: { kind: 'clip'; clip: Clip } | { kind: 'deck'; cards: Flashcard[] }) => {
    feel.tap();
    setView((cur) => ({ ...next, n: (cur?.n ?? 0) + 1 }));
    onRunning(true);
  };
  const watch = (clip: Clip) => open({ kind: 'clip', clip });
  const recall = (ts: string) => open({ kind: 'deck', cards: deckSession(cardsOf(ts), p, today) });
  const review = () => open({ kind: 'deck', cards: deckSession(FLASHCARDS, p, today) });
  const close = () => {
    setView(null);
    onRunning(false);
  };

  if (view?.kind === 'clip') {
    const { clip } = view;
    const after = nextClip(CLIPS, seen, clip.ts);
    return (
      <ClipView
        key={view.n}
        clip={clip}
        p={p}
        onWatched={() => onWatched(clip.ts)}
        onExit={close}
        onReplay={() => watch(clip)}
        onRecall={() => recall(clip.ts)}
        onLesson={() => onLesson(clip.ts)}
        onNext={after && { label: T.watchNext(after.ts), onPress: () => watch(after) }}
      />
    );
  }
  if (view) {
    const unseen = nextClip(CLIPS, seen);
    const next = unseen ? { label: T.watchNext(unseen.ts), onPress: () => watch(unseen) } : { label: T.anotherDeck, onPress: review };
    return <Deck key={view.n} p={p} cards={view.cards} onReview={onReview} onExit={close} next={next} />;
  }

  const due = deckDue(FLASHCARDS, p, today);
  const fresh = FLASHCARDS.filter((f) => !p.cards[f.id]).length;
  const watched = CLIPS.filter((k) => seen[k.ts]).length;
  const up = nextClip(CLIPS, seen);

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Typer text="$ ls ~/videos" bold color={c.green} />
      <Txt color={c.muted} size={12}>
        {'> '}
        {T.videosLine(watched, CLIPS.length)}
      </Txt>
      <Btn kind="primary" label={up ? T.watchNext(up.ts) : T.watchAgain(CLIPS[0].ts)} onPress={() => watch(up ?? CLIPS[0])} />

      <Panel title={T.deck}>
        <Txt>
          <Txt color={due > 0 ? c.amber : c.muted} bold>
            {T.dueWord(due)}
          </Txt>
          <Txt color={c.muted}>{T.restLine(fresh, FLASHCARDS.length)}</Txt>
        </Txt>
        <Btn small kind={due > 0 ? 'amber' : 'ghost'} label={T.startDeck(Math.min(10, FLASHCARDS.length))} onPress={review} style={{ marginTop: 8 }} />
      </Panel>

      <View>
        {DOMAINS.map((d) => (
          <View key={d.id} style={{ marginTop: 14 }}>
            <Txt bold color={domainColor[d.id]} head={2}>
              d{d.n}/ {d.name.toLowerCase()} <Txt color={c.muted}>w{d.weight}</Txt>
            </Txt>
            {LESSONS.filter((l) => l.ts.startsWith(`${d.n}.`)).map((l) => {
              const clip = CLIPS.find((k) => k.ts === l.ts);
              const done = Boolean(seen[l.ts]);
              return (
                <Press
                  key={l.ts}
                  onPress={() => (clip ? watch(clip) : recall(l.ts))}
                  aria-label={[
                    `${l.ts} ${speakable(l.title[L], L)}`,
                    clip ? `${T.tabs.videos} ${clip.lang} ${clock(clip.secs)}` : T.noClip(cardsOf(l.ts).length),
                    ...(done ? [T.clipSeen] : []),
                  ].join(', ')}
                  style={({ pressed }) => [s.row, pressed && { backgroundColor: c.greenBg }]}
                >
                  <Txt bold color={done ? c.green : clip ? c.amber : c.muted}>
                    {done ? '✓' : clip ? '▶' : '·'}
                  </Txt>
                  <Txt bold>{l.ts}</Txt>
                  <Rich text={l.title[L]} style={{ flex: 1, minWidth: px(140) }} color={clip && !done ? c.text : c.muted} />
                  <Txt size={12} color={clip ? c.text : c.muted} style={{ marginLeft: 'auto' }}>
                    {clip ? `${clip.lang} ${clock(clip.secs)}` : T.noClip(cardsOf(l.ts).length)}
                  </Txt>
                </Press>
              );
            })}
          </View>
        ))}
      </View>
      <Txt size={12} color={c.muted}>
        {T.videosNote}
      </Txt>
    </ScrollView>
  );
}

function ClipView({
  clip,
  p,
  onWatched,
  onExit,
  onReplay,
  onRecall,
  onLesson,
  onNext,
}: {
  clip: Clip;
  p: Progress;
  onWatched: () => number;
  onExit: () => void;
  onReplay: () => void;
  onRecall: () => void;
  onLesson: () => void;
  onNext?: { label: string; onPress: () => void };
}) {
  const L = p.lang;
  const T = STR[L];
  const domain = DOMAINS.find((d) => clip.ts.startsWith(`${d.n}.`))!;
  const [time, setTime] = useState(0);
  const [gained, setGained] = useState<number | null>(null); // la XP al acabar; null = aún no ha acabado
  const [muted, setMuted] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const player = useVideoPlayer({ uri: clipUrl(clip, WEB_BASE), useCaching: true }, (v) => {
    v.timeUpdateEventInterval = 0.1;
  });
  // Aquí y no al crearlo: en la web, play() solo llega a los vídeos que ya están en pantalla.
  useEffect(() => player.play(), [player]);
  // eslint-disable-next-line react-hooks/immutability -- el reproductor se maneja así
  useEffect(() => void (player.muted = muted), [player, muted]);
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  useEventListener(player, 'timeUpdate', ({ currentTime }) => setTime(currentTime));
  useEventListener(player, 'playToEnd', () => {
    if (gained === null) setGained(onWatched());
  });

  const toggle = () => {
    if (gained !== null) return;
    if (isPlaying) player.pause();
    else player.play();
  };

  // El vídeo entero cabe siempre: en vertical en un móvil y en una columna en una tableta o un PC.
  const w = Math.min(box.w, (box.h * 9) / 16);

  return (
    <View style={s.fill}>
      <View style={s.top}>
        <Quit label={T.leave} onPress={onExit} />
        <Txt bold color={domainColor[domain.id]}>
          {clip.ts}
        </Txt>
        <Bar value={time / clip.secs} width={8} color={domainColor[domain.id]} />
        <Txt size={12} color={c.muted}>
          {clock(time)}/{clock(clip.secs)}
        </Txt>
        <View style={{ flex: 1 }} />
        {gained === null && status !== 'error' && (
          <>
            <Press role="switch" onPress={() => setMuted(!muted)} hitSlop={12} aria-checked={!muted}>
              <Txt bold color={muted ? c.muted : c.green}>
                {T.sound(!muted)}
              </Txt>
            </Press>
            <Press onPress={() => player.seekBy(-5)} hitSlop={12} aria-label={spokenLabel(T.back5)}>
              <Txt bold color={c.muted}>
                {T.back5}
              </Txt>
            </Press>
          </>
        )}
      </View>
      <View style={s.stage} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        <View style={{ width: w, height: (w * 16) / 9 }}>
          <VideoView player={player} style={s.video} contentFit="contain" nativeControls={false} playsInline />
          <Pressable style={[StyleSheet.absoluteFill, s.tap]} onPress={toggle} accessibilityRole="button" accessibilityLabel={isPlaying ? T.pauseClip : T.playClip}>
            {status === 'readyToPlay' && !isPlaying && gained === null && (
              <Txt size={44} bold color={c.green} style={s.big}>
                ▶
              </Txt>
            )}
            {status === 'loading' && time === 0 && <Txt color={LIT}>{T.clipLoading}</Txt>}
          </Pressable>

          {status === 'error' && (
            <View style={s.sheet}>
              <Txt>{T.clipError}</Txt>
              <Btn kind="primary" label={T.clipRetry} onPress={onReplay} />
            </View>
          )}
        </View>

        {gained !== null && (
          <ScrollView style={[StyleSheet.absoluteFill, { backgroundColor: c.bg }]} contentContainerStyle={s.done}>
            <BounceIn>
              <Panel title={T.clipDone} color={c.green} titleColor={c.green}>
                <Rich text={LESSONS.find((l) => l.ts === clip.ts)!.tldr[L]} size={15} />
                <Txt size={12} color={c.muted} style={{ marginTop: 10 }}>
                  {T.clipRecall}
                </Txt>
              </Panel>
            </BounceIn>
            <Btn kind="primary" label={T.recall(cardsOf(clip.ts).length)} onPress={onRecall} />
            {onNext && <Btn label={onNext.label} onPress={onNext.onPress} />}
            <Btn label={T.readLesson(clip.ts)} onPress={onLesson} />
            <Btn label={T.replay} onPress={onReplay} />
            <Btn label={T.backToVideos} a11y={T.tabs.videos} onPress={onExit} />
            {gained > 0 && <Pop text={`+${gained} XP`} color={c.amber} />}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

// El clip es siempre negro, también con el tema claro.
const LIT = '#C9F2D5';

const s = themed(() =>
  StyleSheet.create({
    fill: { flex: 1, backgroundColor: c.bg },
    page: { padding: 16, gap: 12 },
    row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: c.line },
    top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line },
    stage: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000', overflow: 'hidden' },
    video: { width: '100%', height: '100%' },
    tap: { alignItems: 'center', justifyContent: 'center' },
    big: { lineHeight: 60 },
    sheet: { position: 'absolute', left: 10, right: 10, bottom: 10, gap: 8, padding: 12, borderWidth: 1, borderColor: c.lineHi, borderRadius: 3, backgroundColor: c.panel },
    done: { flexGrow: 1, justifyContent: 'center', gap: 10, padding: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  }),
);
