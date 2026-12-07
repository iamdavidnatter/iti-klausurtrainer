import { byId, catalogById } from './catalogs.js';
import { isCorrect } from './question.js';

export const storageKey = 'datenbankdesign-klausurtrainer-v1';

export function emptySession() {
  return {
    catalog: 'kahoot', mode: 'learn', module: 0, index: 0, result: false,
    learning: {}, exams: {}, retry: null,
  };
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function validEntries(entries) {
  if (!isRecord(entries)) return {};
  return Object.fromEntries(Object.entries(entries).filter(([id, entry]) => {
    const question = byId.get(id);
    return question && isRecord(entry) && Array.isArray(entry.picks)
      && entry.picks.length <= question.options.length
      && entry.picks.every(pick => pick === '' || question.options.includes(pick));
  }).map(([id, entry]) => [id, { picks: entry.picks, checked: entry.checked === true }]));
}

export function restoreSession(serialized) {
  const clean = emptySession();
  let saved;
  try { saved = JSON.parse(serialized); } catch { return clean; }
  if (!isRecord(saved) || !catalogById.has(saved.catalog)) return clean;
  clean.catalog = saved.catalog;
  clean.mode = saved.mode === 'exam' ? 'exam' : 'learn';
  clean.module = Number.isInteger(saved.module) && saved.module >= 1 && saved.module <= 6 ? saved.module : 0;
  clean.index = Number.isInteger(saved.index) && saved.index >= 0 ? saved.index : 0;
  clean.result = saved.result === true;
  clean.learning = validEntries(saved.learning);
  if (isRecord(saved.exams)) {
    for (const [id, exam] of Object.entries(saved.exams)) {
      if (catalogById.has(id) && isRecord(exam)) {
        clean.exams[id] = { answers: validEntries(exam.answers), submitted: exam.submitted === true };
      }
    }
  }
  if (clean.mode === 'learn' && Array.isArray(saved.retry?.ids)) {
    const allowed = new Set(catalogById.get(clean.catalog).questions.map(q => q.id));
    const ids = [...new Set(saved.retry.ids.filter(id => allowed.has(id)))];
    if (ids.length) clean.retry = { ids, answers: validEntries(saved.retry.answers) };
  }
  if (clean.mode === 'exam' && !clean.exams[clean.catalog]?.submitted) clean.result = false;
  return clean;
}

export function currentRun(state) {
  const catalog = catalogById.get(state.catalog);
  const exam = state.exams[state.catalog];
  if (state.mode === 'exam') {
    return { questions: catalog.questions, entries: exam?.answers ?? {}, submitted: exam?.submitted ?? false };
  }
  if (state.retry) {
    return { questions: state.retry.ids.map(id => byId.get(id)), entries: state.retry.answers, submitted: false };
  }
  const questions = state.module && !catalog.number
    ? catalog.questions.filter(q => q.module === state.module) : catalog.questions;
  return { questions, entries: state.learning, submitted: false };
}

export function recordAnswer(state, id, picks, checked) {
  const entry = { picks, checked };
  if (state.mode === 'exam') {
    const exam = state.exams[state.catalog];
    if (exam?.submitted) return state;
    const answers = { ...exam?.answers, [id]: { picks, checked: false } };
    return { ...state, exams: { ...state.exams, [state.catalog]: { submitted: false, answers } } };
  }
  if (state.retry) {
    const answers = { ...state.retry.answers, [id]: entry };
    const learning = checked ? { ...state.learning, [id]: entry } : state.learning;
    return { ...state, learning, retry: { ...state.retry, answers } };
  }
  return { ...state, learning: { ...state.learning, [id]: entry } };
}

export function submitExam(state) {
  const { questions, entries } = currentRun(state);
  if (state.mode !== 'exam') return state;
  const answers = Object.fromEntries(questions.map(q => [q.id, { picks: entries[q.id]?.picks ?? [], checked: true }]));
  return {
    ...state, result: true, learning: { ...state.learning, ...answers },
    exams: { ...state.exams, [state.catalog]: { submitted: true, answers } },
  };
}

export function resetRun(state) {
  const next = { ...state, result: false, index: 0 };
  if (state.mode === 'exam') {
    return { ...next, exams: { ...state.exams, [state.catalog]: { submitted: false, answers: {} } } };
  }
  if (state.retry) return { ...next, retry: { ...state.retry, answers: {} } };
  const learning = { ...state.learning };
  for (const q of currentRun(state).questions) delete learning[q.id];
  return { ...next, learning };
}

export function incorrectIds(questions, entries) {
  return questions.filter(q => entries[q.id]?.checked && !isCorrect(q, entries[q.id].picks)).map(q => q.id);
}
