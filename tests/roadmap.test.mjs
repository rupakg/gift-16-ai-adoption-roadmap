import test from "node:test";
import assert from "node:assert/strict";
import { QUESTIONS, CAVEAT, DATA_LINE, PHASE_RANGES, allAnswerSets, buildRoadmap, roadmapText, sanitizeAnswers, missingQuestions } from "../lib/roadmap.mjs";
import { KEY, loadState, saveState, clearState } from "../lib/store.mjs";

const sets = allAnswerSets();
const plans = sets.map(buildRoadmap);
const uiStrings = QUESTIONS.flatMap((q) => [q.label, q.short, ...q.options.map((o) => o.label)]);
const planText = plans.map(roadmapText).join("\n");
const everything = [CAVEAT, DATA_LINE, ...uiStrings, planText].join("\n");

test("six questions, and the cross product is 3*3*4*4*3*4 = 1728", () => {
  assert.equal(QUESTIONS.length, 6);
  assert.equal(sets.length, 1728);
});

test("every answer set builds three phases of six or five actions", () => {
  for (const p of plans) {
    assert.deepEqual(p.phases.map((x) => x.range), PHASE_RANGES);
    assert.deepEqual(p.phases.map((x) => x.actions.length), [6, 6, 5]);
    assert.deepEqual(p.phases.map((x) => x.checkLabel), ["Questions for day 30", "Questions for day 60", "Questions for day 90"]);
    for (const ph of p.phases) {
      assert.equal(new Set(ph.actions).size, ph.actions.length);
      for (const s of [ph.title, ph.goal, ...ph.actions, ...ph.checks]) assert.ok(typeof s === "string" && s.length > 10, s);
    }
    assert.doesNotMatch(roadmapText(p), /undefined|null|\[object/);
  }
});

test("all 1728 plans are different", () => {
  assert.equal(new Set(plans.map((p) => JSON.stringify(p.phases) + p.pace + p.first)).size, 1728);
});

test("changing any one answer changes the actions or checks, not only the answer summary", () => {
  const body = (a) => buildRoadmap(a).phases.flatMap((p) => [...p.actions, ...p.checks]);
  for (const a of sets) {
    for (const q of QUESTIONS) {
      for (const o of q.options) {
        if (o.id === a[q.id]) continue;
        const before = body(a);
        const changed = body({ ...a, [q.id]: o.id }).filter((s) => !before.includes(s));
        assert.ok(changed.length >= 2, `${q.id}: ${a[q.id]} to ${o.id} changed ${changed.length}`);
      }
    }
  }
});

const BANNED = {
  "verdict language": /\b(safe|safely|safety|safer|guarantee[sd]?|you should|should|must|ensures?|proven|best practice|best|risk[- ]free|secure|compliant|compliance|correct choice|recommended?|recommends?)\b/i,
  "vendor or product names": /\b(chatgpt|openai|claude|anthropic|copilot|gemini|google|microsoft|meta|llama|mistral|perplexity|midjourney|github|slack|notion|excel|apple|amazon|aws)\b/i,
  "job impact and productivity claims": /\b(headcount|jobs?|hir(e|es|ed|ing)|fir(e|es|ed|ing)|layoffs?|redundan\w+|replac\w+|automat\w+|sav(e[sd]?|ing|ings)|productiv\w+|efficien\w+|roi|costs?|faster|speed\w*|roles?|staff|workforce|hours saved|percent)\b|%|\b\d+x\b/i,
  "vendor claims": /\b(train(s|ed|ing)? on|retain\w*|retention|never stored|not stored|encrypted)\b/i,
  "British spelling": /\b(organis\w+|summaris\w+|colour|behaviour|favour\w*|centre|licence|programme|practise[sd]?|analyse\w*)\b/i,
  "long dashes and emoji": /[\u2013\u2014\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u,
};

test("no banned wording in any question, option, caveat or generated plan text", () => {
  // Claims about how a vendor handles data are banned; the data-settings line is the only data statement.
  for (const [label, re] of Object.entries(BANNED)) {
    const hit = everything.match(re);
    assert.equal(hit, null, hit && `${label}: "${hit[0]}" near "${everything.slice(Math.max(0, hit.index - 60), hit.index + 40)}"`);
  }
});

test("the scan itself catches banned samples", () => {
  const samples = ["This is safe", "guaranteed", "you should try", "ask ChatGPT", "cut headcount", "it will save time", "30% faster", "productivity"];
  for (const s of samples) assert.ok(Object.values(BANNED).some((re) => re.test(s)), s);
});

test("the caveat has both lines verbatim and is in every text copy", () => {
  assert.ok(CAVEAT.includes("starting point, not advice"));
  assert.ok(CAVEAT.includes("template to adapt, not a prescription"));
  for (const p of plans) assert.ok(roadmapText(p).includes(CAVEAT));
});

test("every plan says to check the organization's policy and the tool's data settings", () => {
  assert.match(DATA_LINE, /check your organization's policy and the tool's data settings/);
  for (const p of plans) assert.ok(roadmapText(p).includes(DATA_LINE));
});

test("hand-checked example: one person, new, writing, public, 30 minutes, habit", () => {
  const p = buildRoadmap({ scope: "me", stage: "new", task: "writing", data: "public", time: "small", concern: "habit" });
  assert.equal(p.pace, "Light pace: one short session a week");
  assert.equal(p.phases[0].title, "Try it on small tasks");
  assert.equal(p.phases[0].actions[0], "Pick one task you do often and note how it goes today, before changing anything.");
  assert.equal(p.phases[0].actions[3], "Keep to public or made-up material while learning.");
  assert.equal(p.phases[2].checks[0], "Which habit will still be there next quarter?");
});

test("information answers drive the information actions", () => {
  const base = { scope: "team", stage: "trying", task: "reading", time: "medium", concern: "trust" };
  const at = (data) => buildRoadmap({ ...base, data }).phases[0].actions[3];
  assert.match(at("sensitive"), /Leave personal and confidential details out/);
  assert.match(at("unsure"), /find out who can say what is allowed/);
  assert.match(at("internal"), /Confirm which internal material is allowed/);
});

test("unfinished or damaged answers build nothing", () => {
  assert.equal(buildRoadmap({}), null);
  assert.equal(buildRoadmap(null), null);
  assert.equal(buildRoadmap({ ...sets[0], concern: "nope" }), null);
  assert.deepEqual(sanitizeAnswers({ scope: "me", stage: "<b>", extra: 1 }), { scope: "me" });
  assert.equal(missingQuestions({ scope: "me" }).length, 5);
});

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };

test("answers round-trip through storage and clear", () => {
  const s = memory();
  assert.ok(saveState(s, { answers: sets[5], built: true }));
  assert.deepEqual(loadState(s), { answers: sets[5], built: true });
  assert.ok(clearState(s));
  assert.deepEqual(loadState(s), { answers: {}, built: false });
});

test("damaged or blocked storage is ignored", () => {
  for (const bad of ["{x", "null", "5", '{"v":2}', '{"v":1,"answers":"x"}']) {
    const s = memory();
    s.setItem(KEY, bad);
    assert.deepEqual(loadState(s).answers, {});
  }
  const blocked = { getItem() { throw new Error("no"); }, setItem() { throw new Error("no"); }, removeItem() { throw new Error("no"); } };
  assert.deepEqual(loadState(blocked), { answers: {}, built: false });
  assert.equal(saveState(blocked, { answers: {}, built: false }), false);
  assert.equal(clearState(blocked), false);
});
