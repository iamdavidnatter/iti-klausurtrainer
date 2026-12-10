import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { allQuestions, byId, catalogs, catalogById, modules, sourceLabel } from '../src/dbd/catalogs.js';
import { isComplete, isCorrect, prepareQuestion } from '../src/dbd/question.js';
import { currentRun, emptySession, incorrectIds, recordAnswer, resetRun, restoreSession, submitExam } from '../src/dbd/session.js';

const slideCounts = [99, 102, 85, 76, 116, 122, 32];

test('every supplied Kahoot item and every new task is uniquely addressable and sourced', () => {
  assert.equal(modules.length, 7);
  assert.equal(allQuestions.length, 228);
  assert.equal(byId.size, allQuestions.length);
  assert.equal(new Set(allQuestions.map(q => q.diagramAlt ? q.prompt + ' ' + q.diagramAlt : q.prompt)).size, allQuestions.length);
  for (const module of modules) {
    for (const [origin, count] of [['kahoot', module.number === 7 ? 0 : 12], ['practice', module.number === 7 ? 8 : 18]]) {
      const tasks = module.questions.filter(q => q.origin === origin);
      assert.deepEqual(tasks.map(q => q.number), Array.from({length: count}, (_, i) => i + 1));
      for (const q of tasks) {
        assert.match(q.pages, /^\d+(?:[–, ]+\d+)*$/);
        const pages = q.pages.match(/\d+/g).map(Number);
        assert.ok(pages.every((p, i) => p > 0 && p <= slideCounts[q.module - 1] && (i === 0 || p > pages[i - 1])), q.id);
        assert.ok(q.why.trim().length > 30 && q.prompt.trim().length > 15, q.id);
        assert.ok(sourceLabel(q).includes('Modul ' + module.number), q.id);
        if (origin === 'kahoot') assert.ok(sourceLabel(q).includes('Frage ' + q.number), q.id);
        assert.equal(new Set(q.options).size, q.options.length, q.id);
        assert.ok(q.options.every(o => o.trim().length > 0), q.id);
        assert.ok(q.solution.length > 0 && q.solution.every(v => q.options.includes(v)), q.id);
        assert.equal(new Set(q.solution).size, q.solution.length, q.id);
        assert.ok(isCorrect(q, q.solution), q.id);
        assert.equal(isCorrect(q, []), false, q.id);
        if (q.kind === 'match') {
          assert.equal(q.labels.length, q.solution.length, q.id);
          assert.equal(new Set(q.labels).size, q.labels.length, q.id);
        }
        if (['order','match'].includes(q.kind)) assert.notDeepEqual(q.options, q.solution, q.id);
        if (q.kind === 'truth') assert.deepEqual(q.options, ['Wahr', 'Falsch'], q.id);
      }
    }
  }
});

test('all ten original diagrams are attached to their past-exam question and have descriptive alt text', () => {
  const imageQuestions = allQuestions.filter(q => q.diagramAlt);
  assert.ok(imageQuestions.every(q => q.origin === 'exam-2024-11-29' && q.diagramAlt.length > 40));
  assert.deepEqual(imageQuestions.map(q => q.number), [1, 3, 8, 10, 13, 29, 30, 34, 37, 40]);
  const files = readdirSync(new URL('../src/dbd/exam-2024-images/', import.meta.url)).sort();
  assert.deepEqual(files, imageQuestions.map(q => 'question-' + String(q.number).padStart(2, '0') + '.webp'));
});

test('exam scope, practice totals and balanced sample use the same question identities', () => {
  assert.equal(catalogById.get('kahoot').questions.length, 72);
  assert.equal(catalogById.get('practice').questions.length, 108);
  assert.equal(catalogById.get('all').questions.length, 220);
  for (const catalog of catalogs) {
    assert.equal(new Set(catalog.questions.map(q => q.id)).size, catalog.questions.length);
    assert.ok(catalog.questions.every(q => q === byId.get(q.id)));
    if (catalog.number !== 7) assert.ok(catalog.questions.every(q => q.module <= 6));
  }
  const sample = catalogById.get('sample').questions;
  assert.equal(sample.length, 24);
  assert.equal(new Set(sample.map(q => q.kind)).size, 5);
  for (let m = 1; m <= 6; m++) assert.equal(sample.filter(q => q.module === m).length, 4);
  assert.ok(sample.every(q => q.origin === 'practice'));
});

test('the 2024 exam keeps its 40 question numbers and corrects both zero-point responses', () => {
  const pastExam = catalogById.get('exam-2024-11-29');
  assert.equal(pastExam.questions.length * pastExam.pointsPerQuestion, 80);
  assert.deepEqual(pastExam.questions.map(q => q.number), Array.from({length: 40}, (_, i) => i + 1));
  assert.deepEqual(pastExam.questions.filter(q => q.kind === 'multi').map(q => q.number), [
    2, 4, 6, 7, 9, 11, 14, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 31, 33, 35, 36, 38, 39,
  ]);
  for (const q of pastExam.questions) {
    const pages = q.pages.match(/\d+/g).map(Number);
    assert.ok(pages.every((p, i) => p > 0 && p <= slideCounts[q.module - 1] && (i === 0 || p > pages[i - 1])), q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(q.why.trim().length > 30 && isCorrect(q, q.solution), q.id);
    assert.match(sourceLabel(q), new RegExp('29\\.11\\.2024 · Frage ' + q.number + ' / Modul ' + q.module));
  }
  const replication = pastExam.questions[3];
  assert.deepEqual(replication.solution, [
    'Die Koordination konkurrierender Änderungen kann die Antwortzeit erhöhen.',
    'Mehrere Primärserver können Schreibanfragen verarbeiten.',
  ]);
  assert.equal(isCorrect(replication, replication.options), false);
  const migration = pastExam.questions[5];
  assert.equal(migration.kind, 'multi');
  assert.deepEqual(migration.solution, ['Bei der Übernahme vorhandener Daten aus einem Altsystem in die neue Datenbank']);
  assert.equal(isCorrect(migration, [...migration.solution, 'Bei der Entwicklung jeder neuen Anwendung']), false);
});

test('shuffling is stable and preserves the authored answer key', () => {
  const raw = {number: 1, kind: 'multi', options: ['A', 'B', 'C', 'D'], solution: ['A', 'B']};
  const prepared = prepareQuestion(raw, 1, 'practice');
  assert.deepEqual(prepareQuestion(raw, 1, 'practice'), prepared);
  assert.deepEqual(prepared.solution, ['A', 'B']);
  assert.deepEqual(raw.options, ['A', 'B', 'C', 'D']);
  assert.deepEqual([...prepared.options].sort(), raw.options);
});

test('multi-select uses exact sets and ordered tasks require the exact sequence or mapping', () => {
  for (const q of allQuestions) {
    assert.equal(isCorrect(q, ['unbekannt']), false, q.id);
    assert.equal(isCorrect(q, [...q.solution, q.solution[0]]), false, q.id);
    if (q.kind === 'multi') {
      assert.ok(isCorrect(q, [...q.solution].reverse()), q.id);
      assert.equal(isCorrect(q, q.solution.slice(1)), false, q.id);
      assert.equal(isCorrect(q, q.options), false, q.id);
    } else if (['order', 'match'].includes(q.kind)) {
      assert.equal(isCorrect(q, [...q.solution].reverse()), false, q.id);
      assert.equal(isComplete(q, q.solution.slice(1)), false, q.id);
      assert.equal(isComplete(q, ['', ...q.solution.slice(1)]), false, q.id);
    }
  }
});

test('exam drafts, learning history, reload, submission and isolated error practice', () => {
  const first = byId.get('kahoot-1-1');
  const second = byId.get('kahoot-1-2');
  let state = recordAnswer(emptySession(), first.id, first.solution, true);
  state = {...state, mode: 'exam', module: 2};
  assert.equal(currentRun(state).questions.length, 72);
  assert.deepEqual(currentRun(state).entries, {});
  state = recordAnswer(state, first.id, first.options, true);
  assert.equal(currentRun(state).entries[first.id].checked, false);
  state = recordAnswer(state, first.id, first.solution, false);
  state = recordAnswer(state, second.id, ['Wahr'], false);
  state = {...state, index: 1};
  state = restoreSession(JSON.stringify(state));
  assert.equal(state.index, 1);
  assert.deepEqual(currentRun(state).entries[first.id].picks, first.solution);
  assert.equal(currentRun(state).submitted, false);
  state = submitExam(state);
  assert.equal(currentRun(state).submitted, true);
  assert.equal(Object.keys(currentRun(state).entries).length, 72);
  assert.deepEqual(incorrectIds(currentRun(state).questions, currentRun(state).entries).length, 71);
  assert.equal(recordAnswer(state, second.id, second.solution, true), state);
  assert.deepEqual(restoreSession(JSON.stringify(state)), state);
  state = {...state, mode: 'learn', retry: {ids: [second.id], answers: {}}, result: false, index: 0};
  state = recordAnswer(state, second.id, second.solution, true);
  assert.ok(isCorrect(second, state.learning[second.id].picks));
  assert.equal(currentRun(state).questions.length, 1);
  assert.deepEqual(state.exams.kahoot.answers[second.id].picks, ['Wahr']);
  assert.deepEqual(restoreSession(JSON.stringify(state)), state);
});

test('module filters, reset boundaries and missing or damaged browser storage', () => {
  const course = {...emptySession(), module: 2};
  assert.ok(currentRun(course).questions.every(q => q.module === 2));
  const inside = byId.get('kahoot-2-2'), outside = byId.get('kahoot-3-3');
  const answered = recordAnswer(recordAnswer(course, inside.id, inside.solution, true), outside.id, outside.solution, true);
  const reset = resetRun(answered);
  assert.equal(reset.learning[inside.id], undefined);
  assert.ok(reset.learning[outside.id].checked);
  assert.deepEqual(restoreSession(null), emptySession());
  assert.deepEqual(restoreSession('{'), emptySession());
  assert.deepEqual(restoreSession('{"catalog":"obsolete"}'), emptySession());
  const restored = restoreSession(JSON.stringify({...course, learning: {[inside.id]: {picks: ['unknown'], checked: true}}}));
  assert.deepEqual(restored.learning, {});
  const exam = resetRun({...answered, mode: 'exam'});
  assert.deepEqual(exam.learning, answered.learning);
  assert.equal(currentRun(exam).submitted, false);
});
