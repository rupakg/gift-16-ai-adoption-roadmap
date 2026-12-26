// Pure roadmap engine for gift 16. No DOM. Six answers in, a three-phase plan out.
// Every string a reader can see in a plan comes from this file, so the tests can scan all of it.

export const CAVEAT =
  "This roadmap is a starting point, not advice. It is a template to adapt, not a prescription.";

export const DATA_LINE =
  "Before any information goes into a tool, check your organization's policy and the tool's data settings.";

/** The six questions, in order. Option ids are what is stored. */
export const QUESTIONS = [
  {
    id: "scope",
    label: "Who is the roadmap for?",
    short: "For",
    options: [
      { id: "me", label: "Just me" },
      { id: "team", label: "One small team" },
      { id: "org", label: "Several teams or a department" },
    ],
  },
  {
    id: "stage",
    label: "Where are things with AI tools today?",
    short: "Today",
    options: [
      { id: "new", label: "Not started yet" },
      { id: "trying", label: "Some trying here and there" },
      { id: "regular", label: "Regular use, but no shared habits" },
    ],
  },
  {
    id: "task",
    label: "Which kind of work comes first?",
    short: "First work",
    options: [
      { id: "writing", label: "Writing and editing" },
      { id: "reading", label: "Reading and summarizing" },
      { id: "planning", label: "Planning and brainstorming" },
      { id: "code", label: "Code, spreadsheets and data" },
    ],
  },
  {
    id: "data",
    label: "What information will that work involve?",
    short: "Information",
    options: [
      { id: "public", label: "Public or made-up material only" },
      { id: "internal", label: "Internal work material" },
      { id: "sensitive", label: "Personal or confidential details may come up" },
      { id: "unsure", label: "Not sure yet" },
    ],
  },
  {
    id: "time",
    label: "How much time each week can go to this?",
    short: "Time each week",
    options: [
      { id: "small", label: "About 30 minutes" },
      { id: "medium", label: "1 to 2 hours" },
      { id: "large", label: "3 hours or more" },
    ],
  },
  {
    id: "concern",
    label: "What matters most right now?",
    short: "Matters most",
    options: [
      { id: "trust", label: "Answers that can be checked and trusted" },
      { id: "care", label: "Handling information with care" },
      { id: "habit", label: "Comfort and a steady habit" },
      { id: "value", label: "Knowing whether it actually helps" },
    ],
  },
];

export const PHASE_RANGES = ["Days 1 to 30", "Days 31 to 60", "Days 61 to 90"];

// Each table holds one entry per phase (first 30 days, second 30, third 30).

const STAGE = {
  new: {
    titles: ["Try it on small tasks", "Build a routine", "Review and choose what stays"],
    goals: [
      "Get first-hand experience with low-stakes work before deciding anything.",
      "Turn the first experiments into a repeatable way of working.",
      "Look back at what happened and decide what to keep, change or drop.",
    ],
    actions: [
      "Learn the basics with practice material: ask, read the answer, ask again with more context.",
      "Choose the one or two uses that felt worth repeating and set the rest aside for now.",
      "Write a short page on how AI tools are being used, in plain words, and date it.",
    ],
  },
  trying: {
    titles: ["Pick a few uses and compare", "Make the good ones routine", "Review and choose what stays"],
    goals: [
      "Move from scattered experiments to a few uses that can be compared.",
      "Make the most useful experiments repeatable.",
      "Look back at what happened and decide what to keep, change or drop.",
    ],
    actions: [
      "List what has already been tried, what went well and what went wrong.",
      "Keep the prompts that worked, with a line on when to use each one.",
      "Retire the uses that did not earn their place and note why.",
    ],
  },
  regular: {
    titles: ["Write down what already happens", "Share and tidy what works", "Review and plan the next round"],
    goals: [
      "Get a clear picture of current use before adding anything new.",
      "Turn loose habits into written ones.",
      "Check that the habits still fit and set up the following quarter.",
    ],
    actions: [
      "Write down the tools and uses already in play, including the informal ones.",
      "Collect working prompts and examples into one short reference.",
      "Update the written reference, remove what is stale and choose one new use to explore next.",
    ],
  },
};

const SCOPE = {
  me: {
    actions: [
      "Pick one task you do often and note how it goes today, before changing anything.",
      "Explain your routine to one other person and ask what they would check.",
      "Set a date on your calendar to revisit the roadmap after day 90.",
    ],
    checks: [
      "Which task will you keep using a tool for, and which will you do by hand?",
      "What would you change about your routine?",
      "What is the one next thing you want to learn?",
    ],
  },
  team: {
    actions: [
      "Agree on who looks after the roadmap and pick one shared task to start with.",
      "Hold a short show-and-tell where people share one thing that worked and one that did not.",
      "Review the roadmap together and agree on an owner for the next round.",
    ],
    checks: [
      "Does everyone who wants to take part know how to start?",
      "What are people hesitant about, and has it been discussed openly?",
      "What does the team want to keep, stop and try next?",
    ],
  },
  org: {
    actions: [
      "Name a contact in each team and let each one pick a starting task that fits its work.",
      "Bring the contacts together to compare notes and agree on a few shared ground rules.",
      "Publish a short summary of what each team learned, including what did not work.",
    ],
    checks: [
      "Does each team know who to ask?",
      "Where do teams differ, and is that difference fine?",
      "Which lessons apply across teams, and who keeps the shared rules current?",
    ],
  },
};

const TASK = {
  writing: {
    actions: [
      "Try outlines, first drafts and tone changes on text with nothing at stake.",
      "Create two or three writing prompts that state the audience, purpose and length.",
      "Compare drafts made with and without a tool, and note which parts still need a human rewrite.",
    ],
    first: "Take a short message you need to write and ask for two versions in different tones.",
  },
  reading: {
    actions: [
      "Summarize a document you already know well and mark what the summary missed or got wrong.",
      "Set up a reusable prompt that asks for key points, open questions and where each point came from.",
      "Decide which kinds of documents still need a full read by a person.",
    ],
    first: "Summarize an article you have already read and compare the result with what you remember.",
  },
  planning: {
    actions: [
      "Ask for several options and their trade-offs on a low-stakes decision.",
      "Try one planning session where a tool drafts the agenda or the list of risks, and a person edits it.",
      "Note which kinds of planning gained new ideas and which only gained more text.",
    ],
    first: "Ask for ten ideas on a small upcoming event, then pick two and improve them yourself.",
  },
  code: {
    actions: [
      "Try explanations of an existing formula or script before asking for new code.",
      "Run every generated formula or script on sample data with a known answer before relying on it.",
      "Agree on which changes get a second review by a person before they are used.",
    ],
    first: "Ask a tool to explain a formula or script you already understand, and check the explanation.",
  },
};

const DATA = {
  public: {
    actions: [
      "Keep to public or made-up material while learning.",
      "Before moving to real work material, check the policy and data settings again.",
    ],
  },
  internal: {
    actions: [
      "Confirm which internal material is allowed in which tool, and write the answer down.",
      "Practice removing names and identifying details before pasting internal material that is allowed.",
    ],
  },
  sensitive: {
    actions: [
      "Leave personal and confidential details out; use made-up stand-ins for practice.",
      "Ask whoever handles privacy or security which uses are allowed, and record the answer.",
    ],
  },
  unsure: {
    actions: [
      "List the kinds of information the work touches and find out who can say what is allowed.",
      "Until that is answered, use public or made-up material only.",
    ],
  },
};

const TIME = {
  small: {
    pace: "Light pace: one short session a week",
    actions: [
      "Book one 30-minute slot each week and try a single task in it.",
      "Keep the same weekly slot and repeat one use until it feels familiar.",
      "Use one of the weekly slots to look back over the notes from the first 60 days.",
    ],
  },
  medium: {
    pace: "Steady pace: 1 to 2 hours a week",
    actions: [
      "Block two sessions a week, one to try things and one to write down what happened.",
      "Try a second use alongside the first and compare them.",
      "Hold one longer review session and rewrite the roadmap for the following quarter.",
    ],
  },
  large: {
    pace: "Fuller pace: 3 hours or more a week",
    actions: [
      "Try two or three different uses and keep a running log of prompts and results.",
      "Run a small trial on one complete task, using only material that is allowed, and have a person review the result before it is used.",
      "Document the trial, including where it fell short, so others can repeat or question it.",
    ],
  },
};

const CONCERN = {
  trust: {
    actions: [
      "Check facts, figures and quotes against a source outside the tool, every time.",
      "Keep a short list of mistakes you have seen and what gave each one away.",
      "Write a review checklist for the uses that stay, based on that list.",
    ],
    checks: ["Which errors turned up?", "Is the review step actually happening?", "Which uses need more checking than they are worth?"],
  },
  care: {
    actions: [
      "Read the tool's data settings and note what is stored and who can see it.",
      "Make a one-page list of what stays out of the tool, with examples.",
      "Recheck the policy and data settings, since either may have changed.",
    ],
    checks: ["Is it clear what stays out of the tool?", "Has anything gone in that had no place there?", "Who gets asked when a case is unclear?"],
  },
  habit: {
    actions: [
      "Tie the practice session to something already in the week, so it is easy to remember.",
      "Share one small win and one dud each week, even if only in your own notes.",
      "Drop the parts of the routine that feel like a chore and keep the parts that get used.",
    ],
    checks: ["Did the sessions happen?", "Does starting a task with a tool feel more comfortable?", "Which habit will still be there next quarter?"],
  },
  value: {
    actions: [
      "Write down how the chosen task is done today: the steps, the effort and the usual problems.",
      "Note for each try whether the result was used as is, edited heavily or thrown away.",
      "Compare those notes with the starting description and say plainly where the tool did not help.",
    ],
    checks: ["Is there a written starting point to compare against?", "What share of results was actually used?", "Where did the tool add work instead of removing it?"],
  },
};

const byId = (q, id) => QUESTIONS.find((x) => x.id === q).options.find((o) => o.id === id);

/** Keeps only known answers. Anything else (damaged storage, hand edits) is dropped. */
export function sanitizeAnswers(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const q of QUESTIONS) {
    const v = Object.prototype.hasOwnProperty.call(raw, q.id) ? raw[q.id] : undefined;
    if (q.options.some((o) => o.id === v)) out[q.id] = v;
  }
  return out;
}

export const missingQuestions = (answers) => {
  const a = sanitizeAnswers(answers);
  return QUESTIONS.filter((q) => !a[q.id]);
};

/** Returns the plan, or null while any question is unanswered. */
export function buildRoadmap(answers) {
  const a = sanitizeAnswers(answers);
  if (QUESTIONS.some((q) => !a[q.id])) return null;
  const stage = STAGE[a.stage];
  const scope = SCOPE[a.scope];
  return {
    pace: TIME[a.time].pace,
    first: TASK[a.task].first,
    dataLine: DATA_LINE,
    basis: QUESTIONS.map((q) => ({ label: q.short, value: byId(q.id, a[q.id]).label })),
    phases: PHASE_RANGES.map((range, i) => ({
      range,
      title: stage.titles[i],
      goal: stage.goals[i],
      actions: [
        scope.actions[i],
        stage.actions[i],
        TASK[a.task].actions[i],
        // Information handling matters most at the start and again when the work widens.
        ...(i < 2 ? [DATA[a.data].actions[i]] : []),
        CONCERN[a.concern].actions[i],
        TIME[a.time].actions[i],
      ],
      checkLabel: `Questions for day ${(i + 1) * 30}`,
      checks: [CONCERN[a.concern].checks[i], scope.checks[i]],
    })),
  };
}

/** Plain-text copy of a plan, for pasting into a document and editing. */
export function roadmapText(plan) {
  const lines = ["AI Adoption Roadmap 30-60-90", CAVEAT, ""];
  for (const b of plan.basis) lines.push(`${b.label}: ${b.value}`);
  lines.push(plan.pace, "", `First step this week: ${plan.first}`, plan.dataLine);
  for (const p of plan.phases) {
    lines.push("", `${p.range}: ${p.title}`, p.goal);
    for (const x of p.actions) lines.push(`- ${x}`);
    lines.push(`${p.checkLabel}:`);
    p.checks.forEach((x, i) => lines.push(`${i + 1}. ${x}`));
  }
  return lines.join("\n") + "\n";
}

/** Every possible set of answers (cross product of all options). */
export function allAnswerSets() {
  return QUESTIONS.reduce((sets, q) => sets.flatMap((s) => q.options.map((o) => ({ ...s, [q.id]: o.id }))), [{}]);
}
