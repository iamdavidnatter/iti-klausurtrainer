import React, { useRef } from 'react';
import { CheckCircle2, XCircle, BookOpen, Maximize2 } from 'lucide-react';
import { isComplete, isCorrect } from './question.js';
import { modules, questionLabel, sourceLabel } from './catalogs.js';

const formats = {
  single: ['Einfachauswahl', 'Wähle eine Antwort.'],
  multi: ['Mehrfachauswahl', 'Wähle alle zutreffenden Antworten.'],
  truth: ['Wahr oder falsch', 'Beurteile die Aussage.'],
  order: ['Reihenfolge', 'Tippe die Begriffe in der gesuchten Reihenfolge an. Erneutes Antippen entfernt einen Begriff.'],
  match: ['Zuordnung', 'Wähle zu jeder Beschreibung den passenden Begriff. Jeder Begriff gehört zu genau einer Beschreibung.'],
};

const diagrams = import.meta.glob('./exam-2024-images/*.webp', { eager: true, import: 'default', query: '?url' });

function QuestionDiagram({ question }) {
  const viewer = useRef(null);
  const filename = 'question-' + String(question.number).padStart(2, '0') + '.webp';
  const src = diagrams['./exam-2024-images/' + filename];
  return <div className="questionDiagram">
    <img src={src} alt={question.diagramAlt}/>
    <button className="outline diagramButton" type="button" onClick={() => viewer.current.showModal()}>
      <Maximize2 size={16} aria-hidden="true"/> Abbildung vergrößern
    </button>
    <dialog className="diagramViewer" ref={viewer} aria-label="Vergrößerte Prüfungsabbildung">
      <form method="dialog" className="diagramViewerActions">
        <button className="outline diagramButton">Schließen</button>
      </form>
      <div className="diagramScroll" tabIndex={0} role="region" aria-label="Bildbereich">
        <img src={src} alt={question.diagramAlt}/>
      </div>
    </dialog>
  </div>;
}

function Feedback({ question, picks }) {
  const correct = isCorrect(question, picks);
  const title = correct ? 'Richtig' : picks.some(Boolean) ? 'Noch nicht richtig' : 'Offen gelassen';
  let solution;
  if (question.kind === 'match') {
    solution = <dl className="solutionPairs">{question.labels.map((label, i) =>
      <div key={label}><dt>{label}</dt><dd>{question.solution[i]}</dd></div>)}</dl>;
  } else if (question.kind === 'order') {
    solution = <ol>{question.solution.map(value => <li key={value}>{value}</li>)}</ol>;
  } else {
    solution = <ul>{question.solution.map(value => <li key={value}>{value}</li>)}</ul>;
  }
  return <div className={'feedback ' + (correct ? 'success' : 'error')} role="status">
    <strong className="feedbackTitle">{title}</strong>
    {!correct && <><p className="solutionHeading">Musterlösung</p>{solution}</>}
    <p>{question.why}</p>
    <p className="sourceLine"><BookOpen size={15} aria-hidden="true"/>{sourceLabel(question)}</p>
  </div>;
}

export default function Question({ question, index, total, entry, revealed, exam, onAnswer, children }) {
  const picks = entry?.picks ?? [];
  const [format, hint] = formats[question.kind];
  const quick = question.kind === 'single' || question.kind === 'truth';
  const select = value => {
    if (revealed) return;
    if (quick) return onAnswer([value], !exam);
    const next = picks.includes(value) ? picks.filter(item => item !== value) : [...picks, value];
    onAnswer(next, false);
  };
  const setPair = (row, value) => {
    const next = question.labels.map((_, i) => i === row ? value : picks[i] || '');
    onAnswer(next, false);
  };
  return <section className="questionCard" aria-labelledby="question-prompt">
    <div className="questionHeader">
      <div className="chips">
        <span className="chip mainchip">{questionLabel(question)}</span>
        <span className="chip">{format}</span>
      </div>
      <span className="questionCounter" aria-label={'Frage ' + (index + 1) + ' von ' + total}>{index + 1} <span>/ {total}</span></span>
    </div>
    <div className="progress" aria-hidden="true"><div style={{width: ((index + 1) / total * 100) + '%'}}/></div>
    <p className="questionTopic">Modul {question.module} · {modules[question.module - 1].name}</p>
    <h2 id="question-prompt">{question.prompt}</h2>
    {question.diagramAlt && <QuestionDiagram key={question.id} question={question}/>}
    <p className="formatHint">{hint}</p>
    {question.kind === 'match' ? <div className="pairGrid">
      {question.labels.map((label, row) => <label key={label} className="pairRow">
        <span>{label}</span>
        <select aria-label={label} value={picks[row] || ''} disabled={revealed} onChange={event => setPair(row, event.target.value)}>
          <option value="">Bitte zuordnen</option>
          {question.options.map(value => <option key={value} disabled={picks.includes(value) && picks[row] !== value}>{value}</option>)}
        </select>
      </label>)}
    </div> : <div className="options" role="group" aria-label="Antwortmöglichkeiten">
      {question.options.map((value, i) => {
        const picked = picks.includes(value);
        const markOptions = revealed && question.kind !== 'order';
        const right = markOptions && question.solution.includes(value);
        const wrong = markOptions && picked && !right;
        const marker = question.kind === 'order' ? (picked ? picks.indexOf(value) + 1 : '·') : String.fromCharCode(65 + i);
        return <button type="button" key={value} className={['answer', picked && 'picked', right && 'right', wrong && 'wrong'].filter(Boolean).join(' ')}
          disabled={revealed} aria-pressed={picked} onClick={() => select(value)}>
          <span className="letter" aria-hidden="true">{marker}</span><span className="answerText">{value}</span>
          {right && <CheckCircle2 size={19} className="yes" aria-label="Richtige Option"/>}
          {wrong && <XCircle size={19} className="no" aria-label="Falsche Option"/>}
        </button>;
      })}
    </div>}
    {question.kind === 'order' && picks.length > 0 && <div className="chosenOrder">
      <strong>Deine Reihenfolge</strong><ol>{picks.map(value => <li key={value}>{value}</li>)}</ol>
    </div>}
    {!exam && !revealed && !quick && <button className="primary checkAnswer" disabled={!isComplete(question, picks)}
      onClick={() => onAnswer(picks, true)}>Antwort prüfen</button>}
    {revealed && <Feedback question={question} picks={picks}/>}
    {children}
  </section>;
}
