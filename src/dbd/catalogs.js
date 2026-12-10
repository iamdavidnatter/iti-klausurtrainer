import { prepareQuestion } from './question.js';
import * as design from './module1.js';
import * as infrastructure from './module2.js';
import * as users from './module3.js';
import * as privileges from './module4.js';
import * as monitoring from './module5.js';
import * as distribution from './module6.js';
import * as tools from './module7.js';
import { pastExamDate, pastExamQuestions } from './pastExam2024.js';

const pastExamId = 'exam-2024-11-29';
const pastExam = pastExamQuestions.map(q => prepareQuestion(q, q.module, pastExamId));

const syllabus = [
  ['Datenbankdesign', design],
  ['Datenbankinfrastrukturen', infrastructure],
  ['Benutzerverwaltung', users],
  ['Berechtigungsverwaltung', privileges],
  ['Monitoring von Datenbanken', monitoring],
  ['Verteilen von Datenbanken', distribution],
  ['DBMS-Tools', tools],
];

export const modules = syllabus.map(([name, data], index) => {
  const number = index + 1;
  return {
    id: 'm' + number, number, name,
    questions: [
      ...data.kahoot.map(q => prepareQuestion(q, number, 'kahoot')),
      ...data.practice.map(q => prepareQuestion(q, number, 'practice')),
    ],
  };
});

export const allQuestions = [...modules.flatMap(module => module.questions), ...pastExam];
export const byId = new Map(allQuestions.map(q => [q.id, q]));
const examMaterial = allQuestions.filter(q => q.module <= 6);
const kahoot = examMaterial.filter(q => q.origin === 'kahoot');
const practice = examMaterial.filter(q => q.origin === 'practice');

// Four original practice tasks per exam-relevant module, interleaved by module.
const sampleNumbers = [
  [3, 8, 14, 6], [3, 8, 14, 11], [2, 6, 9, 15],
  [8, 11, 17, 18], [2, 13, 7, 15], [9, 11, 16, 14],
];
const sample = [0, 1, 2, 3].flatMap(round =>
  sampleNumbers.map((numbers, index) => byId.get('practice-' + (index + 1) + '-' + numbers[round]))
);

export const catalogs = [
  {
    id: 'kahoot', name: 'Kahoot-Wiederholung', questions: kahoot,
    description: 'Die sechs Wissenschecks der Lehrveranstaltung. Bildaufgaben enthalten alle nötigen Angaben im Fragetext.',
  },
  {
    id: 'practice', name: 'Neue Übungsfragen', questions: practice,
    description: 'Zusätzliche Aufgaben zu den Modulen 1 bis 6. Übe auch mit Rechenbeispielen, SQL-Situationen und Zuordnungen.',
  },
  {
    id: 'sample', name: 'Probeklausur', questions: sample,
    description: 'Eine Übungsklausur mit vier Aufgaben aus jedem der sechs Prüfungsmodule. Im Prüfungsmodus bekommst du die Lösungen nach der Abgabe.',
  },
  {
    id: pastExamId, name: 'Altklausur ' + pastExamDate, questions: pastExam,
    description: '40 geprüfte Aufgaben in der ursprünglichen Reihenfolge. Im Prüfungsmodus sind bis zu 80 Punkte möglich.',
    pointsPerQuestion: 2,
  },
  {
    id: 'all', name: 'Gesamter Prüfungsstoff', questions: examMaterial,
    description: 'Altklausur, Kahoot-Wiederholung und zusätzliche Aufgaben zu den sechs Prüfungsmodulen.',
  },
  ...modules.map(module => ({
    ...module,
    description: module.number === 7
      ? 'Freiwilliges Zusatztraining zu HeidiSQL und DBeaver.'
      : 'Kahoot-Wiederholung und neue Übungsfragen zu Modul ' + module.number + '.',
  })),
];

export const catalogById = new Map(catalogs.map(catalog => [catalog.id, catalog]));

export function questionLabel(q) {
  if (q.origin === pastExamId) return 'Altklausur · Frage ' + q.number;
  return (q.origin === 'kahoot' ? 'Kahoot ' : 'Übungsfrage ') + q.module + '.' + q.number;
}

export function sourceLabel(q) {
  const slides = 'Modul ' + q.module + ' · ' + (/^[0-9]+$/.test(q.pages) ? 'Folie ' : 'Folien ') + q.pages;
  if (q.origin === pastExamId) return 'Altklausur ' + pastExamDate + ' · Frage ' + q.number + ' / ' + slides;
  return q.origin === 'kahoot' ? 'Kahoot ' + q.module + ' · Frage ' + q.number + ' / ' + slides : slides;
}
