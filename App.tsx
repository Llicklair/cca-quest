import AsyncStorage from '@react-native-async-storage/async-storage';
import { JetBrainsMono_400Regular, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { useFonts } from 'expo-font';
import { StatusBar, setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, AppState, BackHandler, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import * as feel from './src/feel';
import {
  addXp,
  answer,
  buildSession,
  EXAM,
  dayKey,
  examResult,
  savedSlots,
  scoreOf,
  isRight,
  levelOf,
  liveStreak,
  readLesson,
  reviewCard,
  rollDay,
  roundPool,
  sessionBonus,
  watchVideo,
  type Lang,
  type Profile,
  type Progress,
  type Question,
  type Theme,
} from './src/game';
import { ChatContext } from './src/chat';
import { FLASHCARDS } from './src/flashcards';
import { TERMS } from './src/glossary';
import { STR } from './src/i18n';
import { LESSONS } from './src/lessons';
import { VoiceBar } from './src/listen';
import { ensurePermission, reschedule, testNotification } from './src/notify';
import { checkUpdate, type UpdateInfo } from './src/update';
import { loadPrefs, usePrefs } from './src/prefs';
import { columnOf, splitFrom } from './src/reading';
import { BANK, LEVEL_BANK } from './src/bank';
import { Config } from './src/screens/config';
import { Exam, type Slot } from './src/screens/exam';
import { Misses } from './src/screens/misses';
import { Glossary } from './src/screens/glossary';
import { LessonList, LessonView } from './src/screens/learn';
import { Live } from './src/screens/live';
import { publishMe } from './src/screens/rank';
import { Done, RoundView, Status, newRound, type Round } from './src/screens/play';
import { ReadingButton } from './src/screens/reading';
import { Videos } from './src/screens/videos';
import { parseRoom } from './src/live';
import { Shield } from './src/shield';
import { load, save, wipe } from './src/storage';
import { useSync } from './src/sync';
import { Boot, LangToggle, Press, Rain, TIGHT, ThemeToggle, Txt, confirmAction } from './src/term';
import { c, px, reading, setTheme, themed } from './src/theme';

type Tab = 'play' | 'learn' | 'videos' | 'grep' | 'config';
type PlayView = 'status' | 'round' | 'done' | 'exam' | 'misses' | 'live';
const TABS: Tab[] = ['play', 'learn', 'videos', 'grep', 'config'];

const PUBLISH_MS = 5_000;
// Centrar las preguntas en una columna: solo en la web y guardado en este navegador, no en el progreso.
const WRAP_KEY = 'cca-quest:question-wrap';
// Más estrecho ya va en una columna (y el simulacro no se parte en dos): el botón no cambiaría nada.
const WRAP_MIN_WIDTH = 900;

// El QR de una partida en grupo abre la web con ?quiz=CÓDIGO: se va directo a entrar, sin arranque.
const quizLink = Platform.OS === 'web' && typeof window !== 'undefined' ? parseRoom(window.location.search) : null;

const today = () => dayKey(new Date());
// Los avisos cuentan lo que toca repasar, también las preguntas nivel examen ya vistas.
const remind = (p: Progress) => reschedule(roundPool(BANK, LEVEL_BANK, p), p);

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const insets = useSafeAreaInsets();
  const [fontsReady] = useFonts({ Mono: JetBrainsMono_400Regular, MonoBold: JetBrainsMono_700Bold });
  const [p, setP] = useState<Progress | null>(null);
  const prefs = usePrefs();
  const [tab, setTab] = useState<Tab>('play');
  const [view, setView] = useState<PlayView>(quizLink ? 'live' : 'status');
  const [round, setRound] = useState<Round | null>(null);
  const [lesson, setLesson] = useState<string | null>(null);
  const [deckRunning, setDeckRunning] = useState(false);
  const [examRunning, setExamRunning] = useState(false);
  const [liveRunning, setLiveRunning] = useState(false);
  const [wrap, setWrap] = useState(false);
  const { width } = useWindowDimensions();
  useEffect(() => {
    if (Platform.OS === 'web') AsyncStorage.getItem(WRAP_KEY).then((value) => setWrap(value === 'true')).catch(() => {});
  }, []);
  // El botón sale en las rondas y en el simulacro en marcha, si la ventana es ancha.
  const canWrap = Platform.OS === 'web' && width >= WRAP_MIN_WIDTH && tab === 'play' && (view === 'round' || examRunning);
  const wrapped = canWrap && wrap;
  // Con más espacio entre letras, líneas de unos 70 caracteres también en una ventana ancha. El simulacro
  // partido en dos (ver exam.tsx) son dos columnas.
  const split = tab === 'play' && view === 'exam' && examRunning && width >= splitFrom(prefs.reading) && !wrapped;
  const column = prefs.reading.spacing === 'normal' ? undefined : columnOf(prefs.reading) * (split ? 2 : 1);
  const toggleWrap = () => {
    const next = !wrap;
    setWrap(next);
    AsyncStorage.setItem(WRAP_KEY, String(next)).catch(() => {});
  };
  const [booted, setBooted] = useState(quizLink !== null);
  const [boom, setBoom] = useState(0);
  const [update, setUpdate] = useState<UpdateInfo | null | undefined>(undefined);
  const [checking, setChecking] = useState(false);
  const endBoot = useCallback(() => setBooted(true), []);
  // El progreso más reciente, también para la sincronización, que trabaja fuera del render.
  const latest = useRef<Progress | null>(null);
  const applyRemote = useCallback((next: Progress) => {
    latest.current = next;
    setP(next);
    save(next);
  }, []);
  const sync = useSync(() => latest.current, applyRemote, today);
  const bootLines = useMemo(() => {
    if (!p) return [];
    const lvl = levelOf(p.xp);
    return STR[p.lang].boot(BANK.length, LESSONS.length, FLASHCARDS.length, TERMS.length, lvl.n, p.xp, liveStreak(p, today()));
    // solo al arrancar: no hace falta rehacerlo cuando cambia el progreso
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p === null]);

  useEffect(() => {
    // Con los ajustes de lectura ya leídos: así la app no se pinta un momento con los de siempre.
    Promise.all([load(today()), loadPrefs()]).then(([loaded, start]) => {
      latest.current = loaded;
      setP(loaded);
      // Sin movimiento no hay arranque. Tampoco si "calma" se quita luego: taparía lo que estés haciendo.
      if (start.reading.calm || start.reduceMotion) endBoot();
      if (loaded.reminder.on) ensurePermission().then(() => remind(loaded));
    });
  }, []);

  // Al arrancar se mira si hay una APK más nueva en las releases del repo. Solo en Android:
  // en iPhone actualiza TestFlight y en la web siempre está la última.
  useEffect(() => {
    if (Platform.OS === 'android') checkUpdate().then(setUpdate);
  }, []);

  // Al volver a la app puede ser otro día: se ponen a cero los contadores de hoy.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setP((cur) => (cur ? (latest.current = rollDay(cur, today())) : cur));
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (examRunning || liveRunning) return true;
      if (tab === 'learn' && lesson) setLesson(null);
      else if (tab === 'play' && (view === 'done' || view === 'exam' || view === 'misses' || view === 'live')) setView('status');
      else if (tab !== 'play') {
        // Un clip o un mazo a medias se cierran al salir de su pestaña, sin avisar de que paran.
        setDeckRunning(false);
        setTab('play');
      }
      else return false;
      return true;
    });
    return () => sub.remove();
  }, [tab, view, lesson, examRunning, liveRunning]);

  // Cada cambio lleva la hora para saber, al sincronizar, qué copia es la más reciente.
  const { schedule } = sync;
  const commit = useCallback(
    (next: Progress) => {
      const stamped = { ...next, stamp: Date.now() };
      latest.current = stamped;
      setP(stamped);
      save(stamped);
      schedule();
    },
    [schedule],
  );

  // Quien sale en la clasificación la mantiene al día: unos segundos después de cada cambio
  // (también de los que llegan del otro dispositivo) se publica su fila, si ha cambiado.
  useEffect(() => {
    if (!p?.profile?.public) return;
    const id = setTimeout(() => publishMe(p).catch(() => {}), PUBLISH_MS);
    return () => clearTimeout(id);
  }, [p]);

  // Antes de pintar nada: así toda la app sale ya con los colores del tema y los ajustes de lectura elegidos.
  if (p) setTheme(p.theme, prefs.reading, prefs.reduceMotion);
  useEffect(() => {
    if (p) setStatusBarStyle(p.theme === 'light' ? 'dark' : 'light');
  }, [p?.theme]);
  // Los lectores de pantalla eligen la voz por el idioma de la página, y el navegador, las barras de
  // desplazamiento por el tema: si no se le dice, en el oscuro salen blancas.
  useEffect(() => {
    if (!p || Platform.OS !== 'web') return;
    document.documentElement.lang = p.lang;
    document.documentElement.style.colorScheme = p.theme;
  }, [p?.lang, p?.theme]);

  if (!p || !fontsReady) return <View style={s.fill} />;
  if (!booted) {
    return (
      <View style={[s.fill, { paddingTop: insets.top }]}>
        <Boot lines={bootLines} onDone={endBoot} />
      </View>
    );
  }

  const celebrate = () => {
    setBoom((b) => b + 1);
    feel.big();
  };

  const start = (qs: Question[] = roundPool(BANK, LEVEL_BANK, p), label = 'daily', lessonTs?: string) => {
    const picked = buildSession(qs, rollDay(p, today()), today(), Math.min(5, qs.length));
    feel.tap();
    setRound({ ...newRound(picked, label), lessonTs });
    setTab('play');
    setView('round');
  };

  const practice = (ts: string) => start(BANK.filter((q) => q.ts === ts), `task ${ts}`, ts);

  // `chosen`: el índice original elegido, o la máscara de lo marcado en las de respuesta múltiple.
  const pick = (chosen: number) => {
    if (!round || round.picked !== null) return;
    const item = round.items[round.i];
    const ok = isRight(item.q, chosen);
    const o = answer(p, item.q.id, ok, round.combo, today(), chosen);
    commit(o.progress);
    if (ok) feel.good();
    else feel.bad();
    setRound({
      ...round,
      picked: chosen,
      combo: o.combo,
      best: Math.max(round.best, o.combo),
      right: round.right + (ok ? 1 : 0),
      xp: round.xp + o.gained,
      gain: o.gained,
      levelUp: o.levelUp ?? round.levelUp,
      goalMet: round.goalMet || o.goalJustMet,
      picks: [...round.picks, chosen],
      recovered: o.recovered ? [...round.recovered, item.q.id] : round.recovered,
    });
  };

  const next = () => {
    if (!round) return;
    if (round.i + 1 < round.items.length) {
      feel.tap();
      setRound({ ...round, i: round.i + 1, picked: null });
      return;
    }
    const { progress, levelUp } = addXp(p, sessionBonus(round.right, round.items.length));
    commit(progress);
    remind(progress);
    const done = { ...round, xp: round.xp + progress.xp - p.xp, levelUp: levelUp ?? round.levelUp };
    setRound(done);
    setView('done');
    if (done.right === done.items.length || done.levelUp || done.goalMet) celebrate();
  };

  const T = STR[p.lang];

  const quit = () =>
    confirmAction(T.leaveTitle, T.leaveBody, T.leave, T.cancel, () => {
      remind(p);
      setView('status');
    });

  const markRead = (ts: string) => {
    const r = readLesson(p, ts, today());
    commit(r.progress);
    feel.good();
    if (r.levelUp) celebrate();
  };

  const markWatched = (ts: string) => {
    const r = watchVideo(p, ts, today());
    if (r.gained) commit(r.progress);
    feel.good();
    if (r.levelUp) celebrate();
    return r.gained;
  };

  const gradeCard = (id: string, knew: boolean) => {
    const r = reviewCard(p, id, knew, today());
    commit(r.progress);
    if (r.levelUp) celebrate();
    return r;
  };

  const setLang = (lang: Lang) => {
    const next = { ...p, lang };
    commit(next);
    remind(next); // los avisos ya programados pasan al idioma nuevo
  };

  const changeTheme = (theme: Theme) => {
    feel.tap();
    commit({ ...p, theme });
  };

  // El perfil (nombre, id y si sales en la clasificación) va en el progreso: así viaja con la sincronización.
  const setProfile = (profile: Profile) => commit({ ...p, profile });

  // El simulacro cuenta como práctica: cada respuesta pasa por el mismo sistema de cajas y XP.
  const finishExam = (slots: Slot[], secs: number, label: string) => {
    let next = p;
    // Lo no contestado cuenta como fallo en la nota, pero no da XP ni suma a la meta del día.
    for (const { q, picked } of slots) if (picked !== null) next = answer(next, q.id, isRight(q, picked), 0, today(), picked).progress;
    // Con sus preguntas y lo que contestaste, para volver a verlo desde el historial.
    const result = { ...examResult(slots, today(), secs, label), slots: savedSlots(slots) };
    next = { ...next, exams: [result, ...next.exams].slice(0, 30), examDraft: null };
    commit(next);
    remind(next);
    if (levelOf(next.xp).n > levelOf(p.xp).n || scoreOf(result) >= EXAM.target) celebrate();
    return { result, gained: next.xp - p.xp };
  };

  const updateReminder = (change: Partial<Progress['reminder']>) => {
    const next = { ...p, reminder: { ...p.reminder, ...change } };
    commit(next);
    if (next.reminder.on) ensurePermission().then(() => remind(next));
    else remind(next);
  };

  const inRound = tab === 'play' && view === 'round';
  // La lección que sigue en la guía (ninguna después de la última).
  const nextLesson = (ts: string) => LESSONS[LESSONS.findIndex((l) => l.ts === ts) + 1]?.ts;
  const practiced = round?.lessonTs;
  const afterPracticed = practiced ? nextLesson(practiced) : undefined;
  const openLesson = (ts: string | null) => {
    setDeckRunning(false);
    setLesson(ts);
    setTab('learn');
  };
  const open = lesson ? LESSONS.find((l) => l.ts === lesson) : undefined;

  // El logo de arriba a la izquierda lleva siempre al inicio. Si hay algo a medias, se pregunta antes.
  // Simulacro y fichas no avisan de que paran al cerrarse, así que se les quita aquí el "en curso".
  const goHome = () => {
    const leave = () => {
      feel.tap();
      if (view === 'round') remind(p);
      setExamRunning(false);
      setDeckRunning(false);
      setLiveRunning(false);
      setLesson(null);
      setView('status');
      setTab('play');
    };
    const body = liveRunning ? T.homeLive : examRunning ? T.homeExam : view === 'round' || deckRunning ? T.homeSaved : null;
    if (body) confirmAction(T.homeTitle, body, T.homeAction, T.cancel, leave);
    else leave();
  };

  // Tu chat de Claude, para que todos los "pregúntale a Claude" vayan al mismo (src/chat.tsx).
  const claudeChat = { chat: p.claudeChat ?? null, setChat: (claudeChat: string | null) => commit({ ...p, claudeChat }) };

  return (
    <ChatContext.Provider value={claudeChat}>
      <View style={[s.fill, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* A la izquierda, el logo que vuelve al inicio; a la derecha, el tema y el idioma, que cambian toda la app. */}
        <View style={s.header}>
          <View style={s.path}>
            <Press onPress={goHome} hitSlop={12} aria-label={T.home} style={{ maxWidth: '100%' }}>
              <Txt size={12} color={c.muted} lines={1} style={TIGHT}>
                ~/cca-quest
              </Txt>
            </Press>
          </View>
          <View style={s.toggles}>
            {canWrap && (
              <Press
                role="switch"
                onPress={toggleWrap}
                aria-label={T.wrapQuestions}
                aria-checked={wrap}
                style={[s.wrapToggle, wrap && { borderColor: c.green, backgroundColor: c.greenBg }]}
              >
                <Txt size={12} bold color={wrap ? c.green : c.muted}>{T.wrap} [{wrap ? 'ON' : 'OFF'}]</Txt>
              </Press>
            )}
            <ReadingButton lang={p.lang} />
            <ThemeToggle theme={p.theme} onChange={changeTheme} labels={T.themeNames} />
            <LangToggle lang={p.lang} onChange={setLang} />
          </View>
        </View>
        <View style={[s.fill, wrapped && s.wrapped, column !== undefined && [s.wrapped, { maxWidth: wrapped ? Math.min(column, 960) : column }]]}>
          {tab === 'play' && view === 'status' && (
            <Status
              p={p}
              update={update?.available ? update.latest : null}
              onUpdate={() => setTab('config')}
              onPlay={() => start()}
              onExam={() => setView('exam')}
              onLesson={(ts) => {
                setLesson(ts);
                setTab('learn');
              }}
              onCards={() => setTab('videos')}
              onMisses={() => setView('misses')}
              onLive={() => setView('live')}
              onProfile={setProfile}
            />
          )}
          {tab === 'play' && view === 'live' && (
            <Live
              lang={p.lang}
              code={quizLink}
              profile={p.profile}
              onProfile={setProfile}
              onExit={() => setView('status')}
              onRunning={setLiveRunning}
              // La partida en grupo da XP como una ronda; no toca las preguntas ni la racha.
              onXp={(n) => {
                const r = addXp(p, n);
                commit(r.progress);
                if (r.levelUp) celebrate();
              }}
            />
          )}
          {tab === 'play' && view === 'misses' && (
            <Misses p={p} onPractice={(qs) => start(qs, 'misses')} onBack={() => setView('status')} />
          )}
          {tab === 'play' && view === 'exam' && (
            <Exam
              p={p}
              wrapped={wrapped}
              onFinish={finishExam}
              // Forma funcional: el cronómetro llama a esto desde un intervalo y no debe pisar progreso más reciente.
              onSaveDraft={(examDraft) =>
                setP((cur) => {
                  if (!cur) return cur;
                  const next = { ...cur, examDraft, stamp: Date.now() };
                  latest.current = next;
                  save(next);
                  schedule();
                  return next;
                })
              }
              onExit={() => setView('status')}
              onRunning={setExamRunning}
            />
          )}
          {tab === 'play' && view === 'round' && round && (
            <RoundView
              key={round.i}
              round={round}
              lang={p.lang}
              onAnswer={pick}
              onNext={next}
              onQuit={quit}
              onLesson={(ts) => {
                setLesson(ts);
                setTab('learn');
              }}
            />
          )}
          {tab === 'play' && view === 'done' && round && (
            <Done
              round={round}
              p={p}
              onAgain={() => (practiced ? practice(practiced) : start())}
              onHome={() => setView('status')}
              onLesson={practiced ? () => openLesson(practiced) : undefined}
              onLessons={practiced ? () => openLesson(null) : undefined}
              nextLesson={afterPracticed}
              onNextLesson={afterPracticed ? () => openLesson(afterPracticed) : undefined}
            />
          )}
          {tab === 'learn' &&
            (open ? (
              <LessonView
                key={open.ts}
                lesson={open}
                p={p}
                onBack={() => setLesson(null)}
                onRead={() => markRead(open.ts)}
                onPractice={() => practice(open.ts)}
                nextTs={nextLesson(open.ts)}
                onNext={() => setLesson(nextLesson(open.ts) ?? null)}
              />
            ) : (
              <LessonList p={p} onOpen={setLesson} />
            ))}
          {tab === 'videos' && <Videos p={p} onWatched={markWatched} onReview={gradeCard} onRunning={setDeckRunning} onLesson={openLesson} />}
          {tab === 'grep' && <Glossary p={p} />}
          {tab === 'config' && (
            <Config
              p={p}
              sync={sync}
              onReminder={updateReminder}
              update={update}
              checking={checking}
              onCheck={() => {
                setChecking(true);
                checkUpdate().then((u) => {
                  setUpdate(u);
                  setChecking(false);
                });
              }}
              onTest={async () => {
                if (!(await testNotification(p.lang))) Alert.alert(T.notifOffTitle, T.notifOffBody);
              }}
              onReset={() =>
                confirmAction(T.resetTitle, sync.channel ? `${T.resetBody} ${T.resetLinked}` : T.resetBody, T.resetAction, T.cancel, async () => {
                  // Se desvincula antes de borrar: si no, la siguiente sincronización traería el progreso de vuelta.
                  await sync.unlink();
                  await wipe();
                  const blank = await load(today());
                  commit(blank);
                  remind(blank);
                  setRound(null);
                  setView('status');
                  setTab('play');
                })
              }
            />
          )}
        </View>

        <VoiceBar lang={p.lang} />
        {!inRound && !deckRunning && !examRunning && !liveRunning && (
          <View role="tablist" style={s.tabs}>
            {TABS.map((t) => {
              const on = tab === t;
              const label = t === 'play' && view === 'round' && round ? `▶ ${T.tabs.play}` : T.tabs[t];
              return (
                <Press
                  key={t}
                  role="tab"
                  aria-selected={on}
                  aria-label={T.tabs[t]}
                  onPress={() => {
                    feel.tap();
                    if (t === 'learn' && tab === 'learn') setLesson(null);
                    setTab(t);
                  }}
                  style={[s.tab, on && { backgroundColor: c.green }]}
                >
                  <Txt bold size={12} color={on ? c.bg : c.muted} style={TIGHT}>
                    {label}
                  </Txt>
                </Press>
              );
            })}
          </View>
        )}
        {boom > 0 && <Rain key={boom} />}
        <Shield lang={p.lang} />
      </View>
    </ChatContext.Provider>
  );
}

const s = themed(() =>
  StyleSheet.create({
    fill: { flex: 1, backgroundColor: c.bg },
    wrapped: { width: '100%', maxWidth: 960, alignSelf: 'center' },
    wrapToggle: { justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: c.lineHi, borderRadius: 3 },
    header: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 6,
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderBottomWidth: 1,
      borderBottomColor: c.line,
    },
    tabs: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: c.lineHi, backgroundColor: c.panel, paddingHorizontal: 6, paddingVertical: 6, gap: 4 },
    toggles: { flexDirection: 'row', gap: 8 },
    // Con la letra grande, en un móvil no cabe todo: el logo se acorta con puntos suspensivos y las pestañas, en
    // vez de ser cinco iguales, ocupan lo suyo (y si aun así no caben, bajan a otra fila). Ninguna va con las letras separadas.
    path: { flex: 1, minWidth: px(12), marginRight: 8, alignItems: 'flex-start' },
    tab: { ...(reading.scale > 1 || reading.spacing !== 'normal' ? { flexGrow: 1, paddingHorizontal: 2 } : { flex: 1 }), alignItems: 'center', paddingVertical: 8, borderRadius: 3 },
  }),
);
