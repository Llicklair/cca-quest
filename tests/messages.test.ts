// Los mensajes de ánimo: cada uno dice algo concreto, así que solo puede salir cuando es verdad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answer, daysAway, fresh, mostToGain, type ExamResult } from '../src/game.ts';
import { STR } from '../src/i18n.ts';

const HOY = '2026-10-11';

test('recuperada: solo si la última vez la fallaste y esta la aciertas', () => {
  const miss = answer(fresh(HOY), 'q1', false, 0, HOY);
  assert.equal(miss.recovered, false);
  assert.equal(answer(miss.progress, 'q1', false, 0, '2026-10-12').recovered, false); // fallada otra vez
  const back = answer(miss.progress, 'q1', true, 0, '2026-10-12');
  assert.equal(back.recovered, true);
  assert.equal(answer(back.progress, 'q1', true, 0, '2026-10-15').recovered, false); // la última vez ya la acertaste
  assert.equal(answer(back.progress, 'q2', true, 0, '2026-10-12').recovered, false); // nueva, a la primera
});

test('días sin venir: desde lo último que estudiaste, sea lo que sea', () => {
  assert.equal(daysAway(fresh(HOY), HOY), null);
  const p = { ...fresh(HOY), history: { '2026-10-06': 2, '2026-09-30': 5 } };
  assert.equal(daysAway(p, HOY), 5);
  const read = { ...p, lessons: { '1.1': '2026-10-09', '1.2': '2026-10-01' } };
  assert.equal(daysAway(read, HOY), 2);
  assert.equal(daysAway({ ...read, videos: { '1.1': '2026-10-10' } }, HOY), 1); // ayer: no has faltado ningún día
  assert.equal(daysAway({ ...read, history: { ...p.history, [HOY]: 1 } }, HOY), 0);
});

test('lo que más sube la nota: donde se dejó más puntos, contados como los cuenta esa nota', () => {
  const mk = (label: string, byDomain: ExamResult['byDomain']): ExamResult => ({ label, day: HOY, right: 0, total: 0, secs: 1, byDomain });
  const byDomain: ExamResult['byDomain'] = { agentic: [6, 10], tools: [1, 4], context: [5, 5] };
  assert.equal(mostToGain(mk('exam 1', byDomain))?.id, 'agentic'); // por aciertos: 4 fallos frente a 3
  assert.equal(mostToGain(mk('exam-level 60', byDomain))?.id, 'tools'); // ponderada: 18 × 3/4 frente a 27 × 4/10
  // con los mismos puntos por ganar, el que más pesa en el examen, venga en el orden que venga
  assert.equal(mostToGain(mk('quick', { context: [1, 3], tools: [1, 3], prompting: [1, 3] }))?.id, 'prompting');
  assert.equal(mostToGain(mk('quick', { agentic: [5, 5], tools: [0, 0] })), null);
  assert.equal(mostToGain(mk('exam-level', {})), null);
});

test('mensajes: singular y plural, y la nota solo se compara si has subido', () => {
  assert.equal(STR.es.toGain(8, 1, 'agents'), '// 8 puntos más que la vez anterior. lo que más te sube la nota: dominio 1 (agents).');
  assert.equal(STR.en.toGain(1, 2, 'tools & mcp'), '// up 1 point from your previous attempt. what would raise your score most: domain 2 (tools & mcp).');
  for (const up of [0, -3]) assert.equal(STR.es.toGain(up, 1, 'agents'), '// lo que más te sube la nota: dominio 1 (agents).');
  assert.equal(STR.es.recovered(1), '// has recuperado 1 pregunta que tenías fallada.');
  assert.equal(STR.es.recovered(2), '// has recuperado 2 preguntas que tenías falladas.');
  assert.equal(STR.es.welcomeBack(1), '// has vuelto. tu progreso sigue aquí: 1 pregunta vista.');
  assert.equal(STR.en.welcomeBack(84), '// welcome back. your progress is still here: 84 questions seen.');
});
