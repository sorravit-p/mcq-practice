// Sends anonymous results. One attempt may be sent several times; the highest seq is the newest state.
import * as config from "./config.mjs";

const { RECORD_URL } = config;

export const recording = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(RECORD_URL);
/** Comments need the Google script of 2026-12-29 or later: an older one would drop them. */
export const comments = recording && config.COMMENTS === true;
export const code = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("");

const BOX = "mcqp:outbox";
let memory = {}, who = "";
const load = () => { try { return JSON.parse(localStorage.getItem(BOX)) || {}; } catch { return memory; } };
const keep = box => { memory = box; try { localStorage.setItem(BOX, JSON.stringify(box)); } catch { /* memory only */ } };
function browserCode() {
  try { who = localStorage.getItem("mcqp:who") || who; } catch { /* no storage */ }
  if (!who) { who = code(); try { localStorage.setItem("mcqp:who", who); } catch { /* for this visit only */ } }
  return who;
}

export function flush() {
  if (!recording) return;
  for (const [id, data] of Object.entries(load())) {
    // no-cors with text/plain: the script's reply cannot be read, but a lost connection is noticed and tried again later.
    fetch(RECORD_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data) })
      .then(() => { const box = load(); if (box[id]?.seq === data.seq) { delete box[id]; keep(box); } }, () => {});
  }
}

export function send(quiz, S) {
  if (!recording) return;
  // An exam that ran out of time long after the student had left is sent as not finished.
  const done = S.done && !S.away;
  // A submitted exam also sends its blank questions, as [id, correct, [], 0].
  const met = S.order.filter(i => S.ans[i].tries.length || S.ans[i].shown || done && S.mode === "exam");
  const answers = met.map(i => {
    const it = quiz.items[i], a = S.ans[i];
    // Options are numbered from 1 in the order of the quiz file, also when they were shuffled on screen.
    // 0 stands for "I don't know" in game mode, where the question comes back later.
    return [it.id, it.options.findIndex(o => o.correct) + 1, a.tries.map(k => k + 1), a.shown ? 1 : 0];
  });
  if (!answers.length && !done) return;
  const state = JSON.stringify([answers, done]);
  if (S.sent === state) return;
  S.sent = state; S.seq = (S.seq || 0) + 1;
  keep({ ...load(), [S.id]: {
    v: 1, who: browserCode(), attempt: S.id, seq: S.seq, quiz: quiz.key, revision: quiz.revision, mode: S.redo ? "redo" : S.mode,
    timed: !!S.deadline, started: S.started, seconds: Math.round((S.spent || 0) / 1000), done, of: S.order.length, answers,
    // Beside the answers and not inside them, because a script without this field would refuse longer answers.
    // For each answer: version of the item, and before which answer the hint was opened (1 = the first, 0 = never).
    extra: met.map(i => [quiz.items[i].rev || "", Math.min(S.ans[i].hint || 0, 20)])
  } });
  flush();
}

/** Resolves to true only when the script says that the comment is in the Sheet. */
export async function sendComment(data) {
  try {
    const r = await fetch(RECORD_URL, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data), signal: AbortSignal.timeout(30000) });
    return r.ok && await r.text() === "ok";
  } catch { return false; }
}
