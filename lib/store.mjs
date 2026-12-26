// Saves the answers in this browser only. Every call is safe when storage is blocked.
import { sanitizeAnswers } from "./roadmap.mjs";

export const KEY = "ai-adoption-roadmap.answers.v1";

export function loadState(storage) {
  try {
    const d = JSON.parse(storage.getItem(KEY));
    if (!d || d.v !== 1) return { answers: {}, built: false };
    return { answers: sanitizeAnswers(d.answers), built: d.built === true };
  } catch {
    return { answers: {}, built: false };
  }
}

export function saveState(storage, { answers, built }) {
  try {
    storage.setItem(KEY, JSON.stringify({ v: 1, answers: sanitizeAnswers(answers), built: !!built }));
    return true;
  } catch {
    return false;
  }
}

export function clearState(storage) {
  try {
    storage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
