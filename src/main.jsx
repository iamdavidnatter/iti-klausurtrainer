import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowRight, BookOpen, ClipboardCheck, Clock, Database, Filter, GraduationCap, Layers, Menu, RotateCcw, X } from 'lucide-react';
import Question from './dbd/Question.jsx';
import { allQuestions, catalogs, catalogById, modules } from './dbd/catalogs.js';
import { isComplete, isCorrect } from './dbd/question.js';
import { currentRun, emptySession, incorrectIds, recordAnswer, resetRun, restoreSession, storageKey, submitExam } from './dbd/session.js';
import './style.css';
import './dbd.css';

const icons = { kahoot: ClipboardCheck, practice: BookOpen, sample: GraduationCap, all: Layers };

function readSaved() {
  try { return restoreSession(localStorage.getItem(storageKey)); } catch { return emptySession(); }
}

function App() {
  const [state, setState] = useState(readSaved);
  const [navOpen, setNavOpen] = useState(false);
  const anchor = useRef(null);
  const menuButton = useRef(null);
  const catalog = catalogById.get(state.catalog);
  const exam = state.mode === 'exam';
  const run = currentRun(state);
  const { questions, entries, submitted } = run;
  const index = Math.min(state.index, Math.max(0, questions.length - 1));
  const question = questions[index];
  const entry = question && entries[question.id];
  const answered = questions.filter(q => isComplete(q, entries[q.id]?.picks)).length;
  const evaluated = questions.filter(q => entries[q.id]?.checked);
  const correct = evaluated.filter(q => isCorrect(q, entries[q.id].picks)).length;
  const errors = incorrectIds(questions, entries);
  const score = questions.length ? Math.round(correct / questions.length * 100) : 0;
  const pointsPerQuestion = catalog.pointsPerQuestion ?? 1;
  const showResults = !exam || submitted;
  const revealed = exam ? submitted : Boolean(entry?.checked);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Private or full browser storage. */ }
  }, [state]);
  useEffect(() => {
    if (!navOpen) return;
    function closeOnEscape(event) {
      if (event.key === 'Escape') { setNavOpen(false); menuButton.current?.focus(); }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [navOpen]);

  function update(patch) { setState(previous => ({...previous, ...patch})); }
  function showQuestion(nextIndex) {
    update({index: nextIndex, result: false});
    requestAnimationFrame(() => anchor.current?.scrollIntoView({ block: 'start' }));
  }
  function chooseCatalog(id) {
    update({catalog: id, mode: 'learn', module: 0, index: 0, result: false, retry: null});
    setNavOpen(false);
  }
  function changeMode(mode) {
    if (mode === state.mode) return;
    update({mode, index: 0, result: mode === 'exam' && Boolean(state.exams[state.catalog]?.submitted), retry: null});
  }
  function startRetry() {
    if (state.retry) {
      update({retry: null, index: 0, result: false});
    } else if (errors.length) {
      update({mode: 'learn', retry: {ids: errors, answers: {}}, index: 0, result: false});
    }
  }
  function finish() {
    if (!exam || submitted) {
      update({result: true});
    } else {
      const open = questions.length - answered;
      if (open && !window.confirm(open + (open === 1 ? ' Aufgabe ist' : ' Aufgaben sind') + ' noch offen. Prüfung trotzdem abgeben?')) return;
      setState(submitExam);
    }
    requestAnimationFrame(() => anchor.current?.scrollIntoView({ block: 'start' }));
  }
  function clearProgress() {
    if (window.confirm('Alle DBD-Lernantworten und gespeicherten DBD-Prüfungen in diesem Browser löschen?')) {
      setState(emptySession());
      setNavOpen(false);
    }
  }
  function catalogButton(item) {
    const Icon = icons[item.id] ?? BookOpen;
    return <button key={item.id} className={'sidebutton ' + (catalog.id === item.id ? 'active' : '')}
      aria-current={catalog.id === item.id ? 'page' : undefined} onClick={() => chooseCatalog(item.id)}>
      <Icon size={17} aria-hidden="true"/><span>{item.number ? item.number + ' · ' : ''}{item.name}</span><b>{item.questions.length}</b>
    </button>;
  }

  return <div className="shell">
    <header className="topbar">
      <div className="brand"><div className="brandmark"><Database size={22} aria-hidden="true"/></div><span>DBD<span className="brandmuted">TRAINER</span></span></div>
      <div className="headerRight"><span className="desktopLabel">DATENBANKDESIGN</span><span className="tag">{allQuestions.length} FRAGEN</span></div>
    </header>
    <div className="layout">
      {navOpen && <button className="navBackdrop" aria-label="Katalogmenü schließen" onClick={() => setNavOpen(false)}/>}
      <aside className={'sidebar ' + (navOpen ? 'visible' : '')} id="catalog-navigation" aria-label="Kataloge">
        <button className="sidebarClose" onClick={() => {setNavOpen(false); menuButton.current?.focus();}}><X size={17}/> Schließen</button>
        <nav aria-label="Fragenkataloge">
          <div className="asideTitle">FRAGENKATALOGE</div>{catalogs.filter(c => !c.number).map(catalogButton)}
          <div className="asideTitle chapterTitle">PRÜFUNGSMODULE</div>{modules.slice(0, 6).map(catalogButton)}
          <div className="asideTitle chapterTitle">ZUSATZTRAINING</div>{catalogButton(modules[6])}
        </nav>
        <button className="reset" onClick={clearProgress}><RotateCcw size={15}/> Lernstand löschen</button>
      </aside>
      <main className="content">
        <button className="mobileNav" ref={menuButton} aria-expanded={navOpen} aria-controls="catalog-navigation" onClick={() => setNavOpen(!navOpen)}><Menu size={17}/> Katalog wählen</button>
        <h1>{catalog.name}</h1>
        <p className="intro">{catalog.description}</p>
        <div className="dashboard">
          <div className="metric"><small>AUFGABEN</small><strong>{questions.length}</strong><span>{state.retry ? 'in der Fehlerübung' : 'in deiner Auswahl'}</span></div>
          <div className="metric"><small>BEANTWORTET</small><strong>{answered}<span className="smallUnit"> / {questions.length}</span></strong><span>vollständig bearbeitet</span></div>
          <div className="metric"><small>RICHTIG</small><strong>{showResults && evaluated.length ? correct : '–'}</strong><span>{showResults ? evaluated.length + ' bewertet' : 'nach Abgabe sichtbar'}</span></div>
        </div>
        <div className="controlPanel">
          <div className="switches" role="group" aria-label="Trainingsmodus">
            <button aria-pressed={!exam} className={!exam ? 'selected' : ''} onClick={() => changeMode('learn')}><BookOpen size={16}/> Lernmodus</button>
            <button aria-pressed={exam} className={exam ? 'selected' : ''} onClick={() => changeMode('exam')}><Clock size={16}/> Prüfungsmodus</button>
          </div>
          <div className="controlRight">
            {!catalog.number && !exam && !state.retry && <select aria-label="Modulfilter" value={state.module} onChange={event => update({module: Number(event.target.value), index: 0, result: false})}>
              <option value="0">Alle Prüfungsmodule</option>{modules.slice(0, 6).map(m => <option key={m.id} value={m.number}>{m.number} · {m.name}</option>)}
            </select>}
            {showResults && <button className={'subtle ' + (state.retry ? 'selectedSmall' : '')} disabled={!state.retry && !errors.length} onClick={startRetry}>
              <Filter size={15}/>{state.retry ? 'Fehlerübung beenden' : 'Fehler üben (' + errors.length + ')'}
            </button>}
          </div>
        </div>
        {exam && !submitted && <p className="examNotice"><Clock size={17}/>Du bearbeitest den ganzen Katalog. Bis zur Abgabe kannst du Antworten ändern. Für jede vollständig richtige Aufgabe bekommst du {pointsPerQuestion === 1 ? 'einen Punkt' : pointsPerQuestion + ' Punkte'}.</p>}
        <div ref={anchor} className="questionAnchor">
          {state.result ? <section className="questionCard finish" aria-label="Auswertung">
            <h2>{exam ? 'Prüfung ausgewertet' : 'Lernstand'}</h2>
            {exam && pointsPerQuestion > 1
              ? <strong className="score">{correct * pointsPerQuestion} / {questions.length * pointsPerQuestion} Punkte</strong>
              : <strong className="score">{correct} / {questions.length}</strong>}
            <p>{score} % der Aufgaben richtig. {exam ? (questions.length - answered) + ' offen gelassen.' : (questions.length - evaluated.length) + ' noch unbewertet.'}</p>
            {exam && catalog.id === 'sample' && <p>{correct * 2 > questions.length ? 'Übungsziel erreicht.' : 'Übungsziel noch offen.'} Für mehr als die Hälfte brauchst du hier {Math.floor(questions.length / 2) + 1} richtige Aufgaben.</p>}
            <div className="resultActions"><button className="outline" onClick={() => showQuestion(0)}><BookOpen size={16}/> Antworten ansehen</button>
              <button className="primary" onClick={() => setState(resetRun)}><RotateCcw size={16}/> Neuer Durchgang</button></div>
          </section> : question && <Question question={question} entry={entry} index={index} total={questions.length}
            exam={exam} revealed={revealed} onAnswer={(picks, checked) => setState(previous => recordAnswer(previous, question.id, picks, checked))}>
            <div className="actions">
              <button className="outline" disabled={index === 0} onClick={() => showQuestion(index - 1)}><ArrowLeft size={16}/> Zurück</button>
              <div className="actionRight">
                {exam && !submitted && index < questions.length - 1 && <button className="outline" onClick={finish}>Prüfung abgeben</button>}
                {index < questions.length - 1
                  ? <button className="primary" onClick={() => showQuestion(index + 1)}>Nächste Frage <ArrowRight size={16}/></button>
                  : <button className="primary" onClick={finish}>{exam && !submitted ? 'Prüfung abgeben' : 'Auswertung'}</button>}
              </div>
            </div>
          </Question>}
        </div>
        <section className="navigator" aria-label="Fragenübersicht">
          <div className="navHead"><strong>Fragenübersicht</strong><span>{state.retry ? 'Fragen aus deiner letzten Auswertung' : 'Direkt zu einer Aufgabe springen'}</span></div>
          <div className="numberGrid">{questions.map((q, i) => {
            const done = Boolean(entries[q.id]?.checked);
            const edited = entries[q.id]?.picks?.some(Boolean);
            return <button key={q.id} aria-current={i === index && !state.result ? 'step' : undefined} aria-label={'Aufgabe ' + (i + 1)}
              className={[i === index && !state.result && 'current', done && 'done', edited && 'answered'].filter(Boolean).join(' ')}
              title={'Modul ' + q.module + ' · ' + (done ? 'Bewertet' : edited ? 'Bearbeitet' : 'Offen')} onClick={() => showQuestion(i)}>{i + 1}</button>;
          })}</div>
        </section>
        <details className="courseInfo"><summary>Prüfungsstoff und Bewertung laut Lehrveranstaltung</summary>
          <p>Prüfungsstoff sind die Module 1 bis 6. Modul 7 behandelt die Werkzeuge HeidiSQL und DBeaver als Ergänzung. Die Moodle-Klausur sieht Einfach- und Mehrfachauswahl, Ja/Nein-Fragen und Zuordnungen vor.</p>
          <p>Klausur und Fallbeispiel zählen je zur Hälfte. In beiden Teilen sind jeweils mehr als 50 % erforderlich. Die 24 Aufgaben der Probeklausur und die Punktevergabe im Trainer dienen zum Üben. Die tatsächlichen Klausurfragen können abweichen.</p>
          <p className="sourceLine">Modul 0 · Folien 14, 18 und 20</p>
        </details>
        <footer>Der Lernstand wird in diesem Browser gespeichert.</footer>
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
