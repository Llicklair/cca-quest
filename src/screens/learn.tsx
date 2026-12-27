import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { selectionPrompt } from '../ask.ts';
import { SentBox, asRead, sendToClaude, useClaudeChat, type Sent } from '../chat.tsx';
import { EXTRAS } from '../extras.ts';
import { DOMAINS, mastery, type Lesson, type Progress, type Term } from '../game.ts';
import { TERMS } from '../glossary.ts';
import { STR } from '../i18n.ts';
import { LESSONS } from '../lessons.ts';
import { Listen } from '../listen.tsx';
import { QUESTIONS } from '../questions.ts';
import { soften, speakable, spokenLabel } from '../reading.ts';
import { Bar, Btn, Cmd, Panel, Press, Rich, Scroll, Sheet, TermContext, Top, Txt, Typer, caps } from '../term.tsx';
import { c, domainColor, face, px, themed } from '../theme.ts';
import type { Part } from '../voice.ts';
import { SeeIt, TryIt, drillParts, seeParts } from './extras.tsx';
import { AskConcept } from './misses.tsx';

// --- Índice de lecciones ---

export function LessonList({
  p,
  onOpen,
}: {
  p: Progress;
  onOpen: (ts: string) => void;
}) {
  const read = Object.keys(p.lessons).length;
  const T = STR[p.lang];
  return (
    <Scroll contentContainerStyle={s.page}>
      <View style={s.head}>
        <Typer text="$ ls ~/lessons" bold color={c.green} />
      </View>
      <Txt color={c.muted} size={12}>
        {'> '}
        {T.lessonsLine(read, LESSONS.length)}
      </Txt>
      <View style={{ marginTop: 6 }}>
        <Bar value={LESSONS.length ? read / LESSONS.length : 0} width={24} />
      </View>

      {DOMAINS.map((d) => {
        const lessons = LESSONS.filter((l) => l.ts.startsWith(`${d.n}.`));
        if (lessons.length === 0) return null;
        return (
          <View key={d.id} style={{ marginTop: 14 }}>
            <Txt bold color={domainColor[d.id]} head={2}>
              d{d.n}/ {d.name.toLowerCase()} <Txt color={c.muted}>w{d.weight}</Txt>
            </Txt>
            {lessons.map((l) => {
              const done = Boolean(p.lessons[l.ts]);
              const hasQs = QUESTIONS.some((q) => q.ts === l.ts);
              return (
                <Press
                  key={l.ts}
                  onPress={() => onOpen(l.ts)}
                  aria-label={`${l.ts} ${speakable(l.title[p.lang], p.lang)}${done ? `, ${T.lessonRead}` : ''}`}
                  style={({ pressed }) => [s.row, pressed && { backgroundColor: c.greenBg }]}
                >
                  <Txt color={done ? c.green : c.muted} bold>
                    {done ? '✓' : '·'}
                  </Txt>
                  <Txt bold color={c.text}>
                    {l.ts}
                  </Txt>
                  <Rich text={l.title[p.lang]} style={{ flex: 1, minWidth: px(140) }} color={done ? c.muted : c.text} />
                  {hasQs && (
                    <View style={{ marginLeft: 'auto' }}>
                      <Bar value={mastery(QUESTIONS, p, undefined, l.ts)} width={4} color={domainColor[d.id]} />
                    </View>
                  )}
                </Press>
              );
            })}
          </View>
        );
      })}
    </Scroll>
  );
}

// --- Una lección, como una página de man ---

// Los términos del glosario se pueden tocar dentro de la lección para ver qué significan.
const GLOSSARY = new Map(TERMS.map((t) => [t.term.toLowerCase(), t]));
const termOf = (code: string) => GLOSSARY.get(code.replace(/^"|"$/g, '').toLowerCase());

export function LessonView({
  lesson,
  p,
  onBack,
  onRead,
  onPractice,
  onNext,
  nextTs,
}: {
  lesson: Lesson;
  p: Progress;
  onBack: () => void;
  onRead: () => void;
  onPractice: () => void;
  onNext?: () => void;
  nextTs?: string;
}) {
  const L = p.lang;
  const domain = DOMAINS.find((d) => lesson.ts.startsWith(`${d.n}.`))!;
  const nQs = QUESTIONS.filter((q) => q.ts === lesson.ts).length;
  const read = p.lessons[lesson.ts];
  const extra = EXTRAS.find((e) => e.ts === lesson.ts);
  const T = STR[L];
  const [term, setTerm] = useState<Term | null>(null);
  const terms = { isTerm: (code: string) => Boolean(termOf(code)), open: (code: string) => setTerm(termOf(code) ?? null) };
  // Lo que se le cuenta a Claude de la lección al preguntar por un trozo (con la explicación sencilla, si la hay).
  const title = `${lesson.ts} ${lesson.title[L]}`;
  const about = [lesson.tldr[L], ...lesson.ideas.map((x) => `- ${x[L]}`), ...lesson.traps.map((x) => `✗ ${x[L]}`), lesson.example[L]];

  // Lo que se lee en voz alta, por apartados. Cada texto lleva el mismo nombre que su Rich (`say`).
  const at = (what: string) => `${lesson.ts}:${what}`;
  const names = T.sections;
  const said: Partial<Record<keyof typeof names, Part[]>> = {
    ...(extra && { plain: [{ id: at('plain'), text: extra.plain[L] }] }),
    tldr: [{ id: at('tldr'), text: lesson.tldr[L] }],
    ...(extra && { see: seeParts(at('see'), extra.see, L) }),
    ideas: lesson.ideas.map((x, i) => ({ id: at(`idea${i}`), text: x[L] })),
    traps: lesson.traps.map((x, i) => ({ id: at(`trap${i}`), text: x[L] })),
    example: [{ id: at('example'), text: lesson.example[L] }],
    ...(extra && { drill: drillParts(at('drill'), extra.drill, L) }),
  };
  const all = [
    { id: at('name'), text: `${lesson.title[L]}.` },
    ...(Object.keys(said) as (keyof typeof names)[]).flatMap((k) => said[k]!.map((x, i) => (i ? x : { ...x, lead: `${soften(names[k])}. ${x.lead ?? ''}`.trim() }))),
  ];
  const section = (k: keyof typeof names) => ({ name: names[k], parts: said[k]!, lang: L });

  return (
    <View style={{ flex: 1 }}>
      <TermContext.Provider value={terms}>
        <LessonSelection key={lesson.ts} lang={L} title={title} lines={extra ? [extra.plain[L], ...about] : about}>
        <Scroll contentContainerStyle={s.page}>
          <Top style={s.head}>
            <Press onPress={onBack} hitSlop={12} aria-label={spokenLabel(T.allLessons)}>
              <Txt bold color={c.muted}>
                [‹ ls]
              </Txt>
            </Press>
            <Listen parts={all} lang={L} label={T.listenLesson} />
          </Top>
          <Cmd head={1}>man {lesson.ts}</Cmd>

          <Section name="NAME">
            <Rich text={`${lesson.ts} — ${lesson.title[L]}`} bold color={domainColor[domain.id]} say={at('name')} />
            <Txt size={12} color={c.muted}>
              d{domain.n} {domain.name.toLowerCase()}
            </Txt>
          </Section>

          {extra && (
            <Section {...section('plain')}>
              <View style={s.plain}>
                <Rich text={extra.plain[L]} size={15} say={at('plain')} />
              </View>
              <Txt size={11} color={c.muted}>
                {T.termHint}
              </Txt>
            </Section>
          )}

          <Section {...section('tldr')}>
            <Rich text={lesson.tldr[L]} size={15} say={at('tldr')} />
          </Section>

          {extra && (
            <Section {...section('see')}>
              <SeeIt key={lesson.ts} id={at('see')} v={extra.see} lang={L} T={T} />
            </Section>
          )}

          <Section {...section('ideas')}>
            {lesson.ideas.map((idea, i) => (
              <View key={i} style={s.item}>
                <Txt bold color={c.green}>
                  ›
                </Txt>
                <Rich text={idea[L]} style={{ flex: 1 }} say={at(`idea${i}`)} />
              </View>
            ))}
          </Section>

          <Section {...section('traps')}>
            {lesson.traps.map((trap, i) => (
              <View key={i} style={s.item}>
                <Txt bold color={c.red}>
                  ✗
                </Txt>
                <Rich text={trap[L]} style={{ flex: 1 }} say={at(`trap${i}`)} />
              </View>
            ))}
          </Section>

          <Section {...section('example')}>
            <View style={s.example}>
              <Rich text={lesson.example[L]} color={c.text} say={at('example')} />
            </View>
          </Section>

          {extra && (
            <Section {...section('drill')}>
              <TryIt key={lesson.ts} id={at('drill')} d={extra.drill} lang={L} T={T} />
            </Section>
          )}

          <View style={{ gap: 10, marginTop: 10 }}>
            {read ? (
              <Txt size={12} color={c.green}>
                {T.readOn(read)}
              </Txt>
            ) : (
              <Btn kind="amber" label={T.markRead} onPress={onRead} />
            )}
            {nQs > 0 && <Btn kind="primary" label={T.practice(lesson.ts, Math.min(nQs, 5))} onPress={onPractice} />}
            <AskConcept
              lang={L}
              title={`${lesson.ts} ${lesson.title[L]}`}
              lines={[lesson.tldr[L], ...lesson.ideas.map((x) => `- ${x[L]}`), ...lesson.traps.map((x) => `✗ ${x[L]}`), lesson.example[L]]}
            />
            {/* Para seguir: la siguiente cuando ya está leída, o volver al índice. */}
            {read && nextTs && onNext && <Btn label={T.nextLesson(nextTs)} onPress={onNext} />}
            <Btn label={T.allLessons} onPress={onBack} />
          </View>
        </Scroll>
        </LessonSelection>
      </TermContext.Provider>
      {term && (
        <Sheet label={term.term} close={T.close} onClose={() => setTerm(null)}>
          <Panel title={term.term} color={domainColor[term.domain]} titleColor={domainColor[term.domain]}>
            <Rich text={term.def[L]} say={`term:${term.term}`} />
            <View style={s.asides}>
              <AskConcept inline lang={L} title={term.term} lines={[term.def[L]]} />
              <Listen inline parts={[{ id: `term:${term.term}`, text: term.def[L] }]} lang={L} />
            </View>
          </Panel>
        </Sheet>
      )}
    </View>
  );
}

/** Un apartado de la lección. Con `parts`, la nota de al lado del título lo lee en voz alta. */
function Section({ name, parts, lang, children }: { name: string; parts?: Part[]; lang?: Progress['lang']; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 8, gap: 6 }}>
      <View style={s.title}>
        <Txt bold color={c.text} head={2} label={soften(name)}>
          {caps(name)}
        </Txt>
        {parts && lang && <Listen icon parts={parts} lang={lang} label={STR[lang].listenHere(soften(name))} />}
      </View>
      <View style={{ paddingLeft: 14, gap: 8 }}>{children}</View>
    </View>
  );
}

const s = themed(() =>
  StyleSheet.create({
    page: { padding: 16, gap: 6 },
    head: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
    // Con la letra grande, la barra baja a otra línea antes que dejar el título en una columna de una palabra.
    row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingVertical: 7, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.line },
    item: { flexDirection: 'row', gap: 10 },
    example: { borderLeftWidth: 2, borderLeftColor: c.lineHi, paddingLeft: 10 },
    plain: { borderLeftWidth: 2, borderLeftColor: c.amber, paddingLeft: 10 },
    title: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    asides: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 },
  }),
);

/**
 * En la web, al seleccionar un trozo de la lección sale al lado un cuadro para preguntarle a Claude
 * por él, con la lección de contexto. La duda es opcional. En la app del móvil no cambia nada.
 */
function LessonSelection({ children, lang, title, lines }: { children: React.ReactNode; lang: Progress['lang']; title: string; lines: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLFormElement>(null);
  const [selection, setSelection] = useState<{ text: string; x: number; y: number } | null>(null);
  const [question, setQuestion] = useState('');
  const [notice, setNotice] = useState<Sent | null>(null); // lo que pasó al mandarlo, si hay que pegarlo
  const { chat } = useClaudeChat();
  const es = lang === 'es';

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let dragging = false;
    let timer: ReturnType<typeof setTimeout>;
    // Mientras se escribe la duda, el foco está en el cuadro: la selección no se toca.
    const typing = () => Boolean(popup.current?.contains(document.activeElement));
    const read = () => {
      if (dragging || typing()) return;
      const sel = window.getSelection();
      const inside = sel && !sel.isCollapsed && root.current?.contains(sel.anchorNode) && root.current.contains(sel.focusNode);
      const text = inside ? sel.toString().trim() : '';
      if (!sel || !text) return setSelection(null);
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const width = Math.min(340, window.innerWidth - 24);
      setSelection({
        text,
        x: Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)),
        y: Math.max(12, Math.min(rect.bottom + 10, window.innerHeight - 130)),
      });
      setQuestion('');
    };
    // Se espera a que acabe de seleccionar (al soltar, o un momento sin cambios con el teclado).
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(read, 300);
    };
    const down = (e: Event) => {
      if (e.target instanceof Node && popup.current?.contains(e.target)) return;
      dragging = true;
      setSelection(null);
    };
    const up = () => {
      dragging = false;
      schedule();
    };
    const hide = () => {
      if (!typing()) setSelection(null);
    };
    const escape = (e: Event) => {
      if ((e as KeyboardEvent).key === 'Escape') setSelection(null);
    };
    const listeners: [EventTarget, string, EventListener, boolean][] = [
      [document, 'pointerdown', down, false],
      [document, 'pointerup', up, false],
      [document, 'pointercancel', up, false],
      [document, 'selectionchange', schedule, false],
      [document, 'keydown', escape, false],
      [window, 'resize', hide, false],
      [document, 'scroll', hide, true],
    ];
    for (const [target, type, fn, capture] of listeners) target.addEventListener(type, fn, capture);
    return () => {
      clearTimeout(timer);
      for (const [target, type, fn, capture] of listeners) target.removeEventListener(type, fn, capture);
    };
  }, []);

  if (Platform.OS !== 'web') return <>{children}</>;
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selection) return;
    // Con tu chat vinculado se copia para pegarlo allí (y sale el aviso con el botón para abrirlo);
    // sin él, un chat nuevo con el prompt escrito.
    sendToClaude(asRead(selectionPrompt(lang, title, selection.text, question, lines), lang), chat).then((sent) =>
      setNotice(sent.kind === 'copied' || sent.kind === 'failed' ? sent : null),
    );
    setSelection(null);
  };
  const text = { ...face(), fontSize: px(13) };
  const button = { ...text, background: c.bg, color: c.cyan, border: `1px solid ${c.cyan}`, borderRadius: 3, padding: '8px 12px', cursor: 'pointer' };
  return (
    <div ref={root} data-lesson-copy="" style={{ display: 'flex', flex: 1, minHeight: 0, flexDirection: 'column' }}>
      {children}
      {selection && (
        <form
          ref={popup}
          aria-label={es ? 'Preguntar sobre el fragmento' : 'Ask about selected text'}
          onSubmit={ask}
          style={{
            position: 'fixed',
            left: selection.x,
            top: selection.y,
            width: 'min(340px, calc(100vw - 24px))',
            boxSizing: 'border-box',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: 12,
            background: c.panel,
            border: `1px solid ${c.cyan}`,
            borderRadius: 5,
            boxShadow: '0 4px 20px #0006',
          }}
        >
          <input
            aria-label={es ? 'Pregunta opcional' : 'Optional question'}
            placeholder={es ? 'Tu duda (opcional)…' : 'Your question (optional)…'}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            style={{ ...text, width: '100%', boxSizing: 'border-box', padding: 8, background: c.bg, color: c.text, border: `1px solid ${c.lineHi}` }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <button type="submit" style={button}>
              {STR[lang].askClaude} ↗
            </button>
            <button
              type="button"
              aria-label={es ? 'Cerrar' : 'Close'}
              onClick={() => setSelection(null)}
              style={{ ...button, color: c.muted, borderColor: c.lineHi }}
            >
              ×
            </button>
          </div>
        </form>
      )}
      {notice && (
        <div role="status" style={{ position: 'fixed', left: 12, right: 12, bottom: 72, zIndex: 100, background: c.bg, borderRadius: 5, boxShadow: '0 4px 20px #0006' }}>
          <SentBox sent={notice} lang={lang} />
          <button type="button" onClick={() => setNotice(null)} style={{ ...button, position: 'absolute', top: 6, right: 6, padding: '2px 8px', color: c.muted, borderColor: c.lineHi }}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
