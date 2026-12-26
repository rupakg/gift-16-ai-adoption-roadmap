"use client";

import StopSign from "./StopSign";
import { useEffect, useRef, useState } from "react";
import { QUESTIONS, CAVEAT, buildRoadmap, missingQuestions, roadmapText } from "../lib/roadmap.mjs";
import { loadState, saveState, clearState } from "../lib/store.mjs";
import PrintSheet from "./PrintSheet";
import type { Answers, Roadmap } from "./types";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export default function Roadmapper() {
  const [answers, setAnswers] = useState<Answers>({});
  const [built, setBuilt] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(true);
  const [formMsg, setFormMsg] = useState("");
  const [copyMsg, setCopyMsg] = useState("");
  const [fallback, setFallback] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [jump, setJump] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const startOver = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const s = loadState(storage());
    setAnswers(s.answers);
    setBuilt(s.built);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const untouched = !built && Object.keys(answers).length === 0;
    if (untouched) { setSaving(clearState(storage())); return; }
    setSaving(saveState(storage(), { answers, built }));
  }, [answers, built, ready]);

  // After the button is pressed, bring the roadmap on screen (it sits below the questions).
  useEffect(() => {
    if (!jump || !heading.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, [jump]);

  const plan = (built ? buildRoadmap(answers) : null) as Roadmap | null;
  const done = QUESTIONS.length - missingQuestions(answers).length;

  function choose(q: string, v: string) {
    setAnswers((a) => ({ ...a, [q]: v }));
    setFormMsg("");
    setCopyMsg("");
    setFallback("");
  }

  function build() {
    const missing = missingQuestions(answers);
    if (missing.length) {
      const n = QUESTIONS.findIndex((q) => q.id === missing[0].id) + 1;
      setFormMsg(`Answer question ${n} to build the roadmap.`);
      document.querySelector<HTMLInputElement>(`input[name="q-${missing[0].id}"]`)?.focus();
      return;
    }
    setFormMsg("");
    setBuilt(true);
    setJump((j) => j + 1);
  }

  async function copy() {
    if (!plan) return;
    const text = roadmapText(plan);
    try {
      await navigator.clipboard.writeText(text);
      setFallback("");
      setCopyMsg("Roadmap copied. Paste it into a document and edit it.");
    } catch {
      setFallback(text);
      setCopyMsg("Copy the text below.");
    }
  }

  function toQuestions() {
    const first = document.querySelector<HTMLInputElement>(`input[name="q-${QUESTIONS[0].id}"]:checked`) ?? document.querySelector<HTMLInputElement>(`input[name="q-${QUESTIONS[0].id}"]`);
    first?.focus({ preventScroll: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("questions")?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }

  function reset() {
    clearState(storage());
    setAnswers({});
    setBuilt(false);
    setConfirmReset(false);
    setCopyMsg("");
    setFallback("");
    requestAnimationFrame(toQuestions);
  }

  return (
    <>
      <div className="planner screen-only">
        <form className="card form" id="questions" aria-labelledby="q-title" onSubmit={(e) => { e.preventDefault(); build(); }}>
          <h2 id="q-title">Six questions</h2>
          {QUESTIONS.map((q, i) => (
            <fieldset className="field" key={q.id}>
              <legend>{i + 1}. {q.label}</legend>
              <div className="chip-row">
                {q.options.map((o) => (
                  <label className="chip" key={o.id}>
                    <input className="visually-hidden" type="radio" name={`q-${q.id}`} value={o.id} checked={answers[q.id] === o.id} onChange={() => choose(q.id, o.id)} />
                    <span>{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="build-row">
            <button type="submit" className="btn">{plan ? "Show my roadmap" : "Build my roadmap"}</button>
            <p className="help" id="progress">{done} of {QUESTIONS.length} answered</p>
          </div>
          <p className="issue" role="alert">{formMsg}</p>
          <p className="help">
            {saving ? "Your answers are kept in this browser only. The app sends nothing anywhere." : "Saving is turned off in this browser, so your answers last only while this page is open. The app sends nothing anywhere."}
          </p>
        </form>

        {plan && (
          <section className="result" aria-labelledby="roadmap-title">
            <h2 id="roadmap-title" ref={heading} tabIndex={-1}>Your <span className="nowrap">30-60-90</span> roadmap</h2>
            <p className="notice">{CAVEAT}</p>
            <div className="card first fx-fade-rise">
              <p className="eyebrow">{plan.pace}</p>
              <h3>First step this week</h3>
              <p>{plan.first}</p>
              <p className="help data-line"><StopSign /><span>{plan.dataLine}</span></p>
            </div>
            <ol className="phases">
              {plan.phases.map((ph, i) => (
                <li className="card phase fx-fade-rise" style={{ ["--i" as string]: i + 1 }} key={ph.range}>
                  <p className="range">{ph.range}</p>
                  <h3>{ph.title}</h3>
                  <p className="goal">{ph.goal}</p>
                  <ul className="actions-list">
                    {ph.actions.map((a) => <li key={a}>{a}</li>)}
                  </ul>
                  <div className="checks">
                    <h4>{ph.checkLabel}</h4>
                    <ol>{ph.checks.map((c) => <li key={c}>{c}</li>)}</ol>
                  </div>
                </li>
              ))}
            </ol>
            <div className="help built-from">
              <p>Built from these answers:</p>
              <ul>
                {plan.basis.map((b) => <li key={b.label}>{b.label}: {b.value}</li>)}
              </ul>
              <p>Change any answer above and the roadmap updates.</p>
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={() => window.print()}>Print the roadmap</button>
              <button type="button" className="btn btn--ghost" onClick={copy}>Copy as text</button>
              <button type="button" className="btn btn--ghost" onClick={toQuestions}>Change answers</button>
              <button type="button" className="btn btn--ghost" ref={startOver} onClick={() => setConfirmReset(true)}>Start over</button>
            </div>
            {confirmReset && (
              <div className="card confirm" role="alertdialog" aria-labelledby="reset-q">
                <p id="reset-q">Clear all six answers and this roadmap?</p>
                <div className="actions">
                  <button type="button" className="btn" autoFocus onClick={reset}>Clear my answers</button>
                  <button type="button" className="btn btn--ghost" onClick={() => { setConfirmReset(false); startOver.current?.focus(); }}>Keep them</button>
                </div>
              </div>
            )}
            <p className="status" role="status">{copyMsg}</p>
            {fallback && <textarea className="fallback" readOnly rows={8} aria-label="Roadmap text to copy" value={fallback} onFocus={(e) => e.currentTarget.select()} />}
          </section>
        )}
      </div>
      <PrintSheet plan={plan} />
    </>
  );
}
