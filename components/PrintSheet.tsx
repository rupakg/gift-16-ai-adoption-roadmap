import StopSign from "./StopSign";
import { config } from "../lib/gift";
import { CAVEAT } from "../lib/roadmap.mjs";
import RoadMark from "./RoadMark";
import type { Roadmap } from "./types";

// The only thing shown in print. One page on A4 and Letter.
export default function PrintSheet({ plan }: { plan: Roadmap | null }) {
  return (
    <div className="print-sheet">
      <div className="p-head">
        <h1 className="p-title">AI Adoption Roadmap 30-60-90</h1>
        <RoadMark className="p-mark" />
      </div>
      <p className="p-caveat">{CAVEAT}</p>
      {!plan ? (
        <p>Answer the six questions in the app to build a roadmap, then print it.</p>
      ) : (
        <>
          <ul className="p-basis">
            {plan.basis.map((b) => (
              <li key={b.label}><strong>{b.label}:</strong> {b.value}</li>
            ))}
            <li><strong>{plan.pace}</strong></li>
          </ul>
          <p className="p-first"><strong>First step this week:</strong> {plan.first}</p>
          <p className="p-first data-line"><StopSign /><span>{plan.dataLine}</span></p>
          {plan.phases.map((ph) => (
            <section className="p-phase" key={ph.range}>
              <h2 className="p-h2">{ph.range}: {ph.title}</h2>
              <p className="p-goal">{ph.goal}</p>
              <ul className="p-list">
                {ph.actions.map((a) => <li key={a}><span className="pbox" />{a}</li>)}
              </ul>
              <div className="p-end">
                <div>
                  <p className="p-checks"><strong>{ph.checkLabel}:</strong></p>
                  <ol className="p-questions">
                    {ph.checks.map((c) => <li key={c}>{c}</li>)}
                  </ol>
                </div>
                <p className="p-notes">My changes:</p>
              </div>
            </section>
          ))}
        </>
      )}
      <p className="p-foot">{config.disclaimer}</p>
    </div>
  );
}
