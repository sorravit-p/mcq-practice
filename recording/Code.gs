/**
 * Receives anonymous quiz results from the practice site and summarises them in this Google Sheet.
 * Setup: recording/README.md. Paste all of this into Extensions > Apps Script of an empty Sheet.
 * @OnlyCurrentDoc  (the script may open this Sheet only, no other file)
 */
const SITE = "https://sorravit-p.github.io/mcq-practice/";
const LOG = "Log";
const HEAD = ["received", "started", "browser code", "attempt", "seq", "quiz", "version", "mode", "timed", "finished", "seconds", "first answers right", "questions", "answers"];

const COMMENTS = "Comments";
const COMMENT_HEAD = ["received", "quiz", "version", "mode", "question", "question version", "problem", "comment"];
const PROBLEMS = { answer: "answer or solution wrong", wording: "wording unclear", explanation: "explanation does not fit", display: "shown wrongly", site: "using the site" };
const MOST_COMMENTS = 5000;  // the address is public: a flood of comments must not fill the Sheet

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Quiz results").addItem("Update summary", "updateSummary").addToUi();
}

/** Run once from the editor: asks for permission and prepares the Sheet. */
function setup() {
  logSheet();
  commentSheet();
  settingsSheet();
  updateSummary();
}

function logSheet() { return tab(LOG, HEAD); }
function commentSheet() { return tab(COMMENTS, COMMENT_HEAD); }
function tab(name, head) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(head);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function settingsSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName("Settings");
  if (!sheet) {
    sheet = book.insertSheet("Settings");
    sheet.getRange(1, 1, 3, 2).setValues([["Count results from this date (empty: all results)", ""], ["Summary last updated", ""], ["Rows of the log counted", ""]]);
    sheet.getRange("B1").setNumberFormat("yyyy-mm-dd").setBackground("#fff2cc")
      .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setHelpText("Double-click and choose a date, or type it as 2027-01-15.").build());
    sheet.getRange("B2").setNumberFormat("yyyy-mm-dd hh:mm");
    sheet.setColumnWidth(1, 340);
    sheet.setColumnWidth(2, 160);
  }
  return sheet;
}

/** The first day to count, or null for all results. A date that would silently hide everything is an error. */
function firstDay(value, now) {
  if (value === "" || value === null) return null;
  if (Object.prototype.toString.call(value) !== "[object Date]" || isNaN(value)) throw new Error("Settings, B1 is not a date. Type it as 2027-01-15.");
  if (value.getFullYear() > 2400) throw new Error("Settings, B1: use the year 2027, not 2570.");
  if (value > now) throw new Error("Settings, B1 is in the future, so no result would be counted.");
  return value;
}

/** Opening the web app link in a browser shows whether it works. */
function doGet() {
  const rows = sheet => Math.max(0, sheet.getLastRow() - 1);
  return ContentService.createTextOutput("Quiz recording works. Rows in the log: " + rows(logSheet()) + ". Comments: " + rows(commentSheet()));
}

function doPost(e) {
  const body = e && e.postData && e.postData.contents, comment = readComment(body), row = comment || readResult(body);
  if (!row) return ContentService.createTextOutput("ignored");
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const sheet = comment ? commentSheet() : logSheet();
    if (comment && sheet.getLastRow() > MOST_COMMENTS) return ContentService.createTextOutput("full");
    sheet.appendRow([new Date()].concat(row));
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput("ok");
}

/** A comment on one question or on the site. It carries no browser code, so it cannot be joined with answers. */
function readComment(body) {
  if (typeof body !== "string" || body.length > 5000) return null;
  let d;
  try { d = JSON.parse(body); } catch (err) { return null; }
  if (!d || d.v !== 1 || d.kind !== "comment" || typeof d.text !== "string") return null;
  if (!/^[a-z0-9][a-z0-9-]{0,59}\/[a-z0-9][a-z0-9-]{0,59}$/.test(d.quiz) || !/^[0-9a-f]{10}$/.test(d.revision)) return null;
  if (["practice", "exam", "redo", "game"].indexOf(d.mode) < 0 || !Object.prototype.hasOwnProperty.call(PROBLEMS, d.problem)) return null;
  const site = d.problem === "site", text = d.text.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
  if (typeof d.item !== "string" || !(site ? d.item === "" : /^[A-Za-z0-9][\w.-]{0,39}$/.test(d.item)) || typeof d.rev !== "string" || !/^([0-9a-f]{8})?$/.test(d.rev)) return null;
  if (text.length > (site ? 500 : 200) || (site && !text)) return null;
  // The leading ' makes the Sheet keep the comment as text: no formula, no date.
  return [d.quiz, "v" + d.revision, d.mode, d.item && "'" + d.item, d.rev && "v" + d.rev, PROBLEMS[d.problem], text && "'" + text];
}

/** Anyone can send anything here, so every field is checked, and text that a Sheet could run as a formula cannot pass. */
function readResult(body) {
  if (typeof body !== "string" || body.length > 30000) return null;
  let d;
  try { d = JSON.parse(body); } catch (err) { return null; }
  const whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  if (!d || d.v !== 1 || !/^[a-z0-9]{12}$/.test(d.who) || !/^[a-z0-9]{12}$/.test(d.attempt) || !whole(d.seq, 1, 100000)) return null;
  if (!/^[a-z0-9][a-z0-9-]{0,59}\/[a-z0-9][a-z0-9-]{0,59}$/.test(d.quiz) || !/^[0-9a-f]{10}$/.test(d.revision)) return null;
  if (["practice", "exam", "redo", "game"].indexOf(d.mode) < 0 || typeof d.timed !== "boolean" || typeof d.done !== "boolean") return null;
  if (!whole(d.started, 1.7e12, 1e13) || !whole(d.seconds, 0, 1e7) || !whole(d.of, 1, 300)) return null;
  if (!Array.isArray(d.answers) || d.answers.length > d.of) return null;
  // Each answer: question, correct option, options chosen in order (0 = "I don't know", from the game; none = left blank, or only the solution shown), solution shown.
  const seen = {};
  for (const a of d.answers) {
    if (!Array.isArray(a) || a.length !== 4 || typeof a[0] !== "string" || !/^[A-Za-z0-9][\w.-]{0,39}$/.test(a[0]) || seen["_" + a[0]]) return null;
    if (!whole(a[1], 1, 20) || !Array.isArray(a[2]) || a[2].length > 20 || !a[2].every(k => whole(k, 0, 20)) || (a[3] !== 0 && a[3] !== 1)) return null;
    seen["_" + a[0]] = true;
  }
  // Pages since December 2026 also send, for each answer, the version of the item and before which answer the hint was opened (0 = never).
  if (d.extra !== undefined) {
    if (!Array.isArray(d.extra) || d.extra.length !== d.answers.length) return null;
    if (!d.extra.every(x => Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && /^([0-9a-f]{8})?$/.test(x[0]) && whole(x[1], 0, 20))) return null;
    d.answers = d.answers.map((a, n) => a.concat(d.extra[n]));
  }
  const right = d.answers.filter(a => a[2][0] === a[1]).length;
  // The version gets a leading "v", or the Sheet would turn one such as 12345e6789 into a number.
  return [new Date(d.started), d.who, d.attempt, d.seq, d.quiz, "v" + d.revision, d.mode, d.timed, d.done, d.seconds, right, d.of, JSON.stringify(d.answers)];
}

function updateSummary() {
  const settings = settingsSheet();
  const from = firstDay(settings.getRange("B1").getValue(), new Date());
  const log = logSheet().getDataRange().getValues().slice(1), begun = beginnings(log);
  const rows = log.filter(r => !from || begun[r[3]] >= from);
  const quizzes = {};
  rows.forEach(r => { quizzes[r[5]] = null; });
  Object.keys(quizzes).forEach(path => {
    try {
      const res = UrlFetchApp.fetch(SITE + "quizzes/" + path + ".json", { muteHttpExceptions: true });
      if (res.getResponseCode() === 200) quizzes[path] = JSON.parse(res.getContentText());
    } catch (err) { /* the numbers are still shown, without texts */ }
  });
  const out = summarise(rows, quizzes);
  write("Quizzes", out.quizzes);
  write("Questions", out.questions);
  write("Answers", answerTable(rows, begun));
  settings.getRange("B2").setValue(new Date());
  settings.getRange("B3").setValue(rows.length);
}

function write(name, table) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  sheet.clear();
  if (sheet.getMaxRows() < table.length) sheet.insertRowsAfter(sheet.getMaxRows(), table.length - sheet.getMaxRows());
  // Quiz texts are shown as text, also when they begin with "=".
  const safe = table.map(r => r.map(x => typeof x === "string" && /^[=+\-@']/.test(x) ? "'" + x : x));
  sheet.getRange(1, 1, safe.length, safe[0].length).setValues(safe).setVerticalAlignment("top");
  sheet.getRange(1, 1, 1, safe[0].length).setFontWeight("bold");
  sheet.setFrozenRows(1);
}

/**
 * When each attempt began. Results can arrive much later than they were made, so this is the start time from the student's device,
 * unless that clock is plainly wrong: after the first arrival, or more than 30 days before it. Then the first arrival counts.
 */
function beginnings(rows) {
  const begun = {}, first = {};
  rows.forEach(r => { if (!first[r[3]] || r[0] < first[r[3]][0]) first[r[3]] = r; });
  Object.keys(first).forEach(k => { const came = new Date(first[k][0]), start = new Date(first[k][1]); begun[k] = start <= came && came - start <= 30 * 864e5 ? start : came; });
  return begun;
}

/** A question left blank in a submitted exam: nothing chosen, and no solution asked for. */
function isBlank(a) { return !a[2].length && !a[3]; }

/** The newest state of every attempt, oldest attempt first. */
function newest(rows) {
  const latest = {};
  rows.forEach(r => { const o = latest[r[3]]; if (!o || r[4] > o[4]) latest[r[3]] = r; });
  return Object.keys(latest).map(k => latest[k]).sort((a, b) => new Date(a[1]) - new Date(b[1]));
}

/**
 * One row for every answer, to export. Attempt 1 is the first time this browser answered the question, over all sets and modes.
 * Browsers get new random numbers at each update, so that two exports cannot be joined.
 */
function answerTable(rows, begun) {
  const attempts = newest(rows), count = {}, out = [];
  const codes = Object.keys(attempts.reduce((o, r) => { o[r[2]] = true; return o; }, {}));
  for (let i = codes.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = codes[i]; codes[i] = codes[j]; codes[j] = x; }
  const number = {}; codes.forEach((c, i) => { number[c] = i + 1; });
  attempts.forEach(r => {
    const day = new Date(begun[r[3]]); day.setHours(0, 0, 0, 0);
    JSON.parse(r[13]).forEach(a => {
      const chosen = a[2].length ? a[2] : [isBlank(a) ? "" : 0], id = r[2] + " " + r[5] + " " + a[0];
      chosen.forEach((k, n) => {
        count[id] = (count[id] || 0) + 1;
        out.push([r[5], a[0], a[4] ? "v" + a[4] : "", k, count[id], k === a[1] ? "yes" : "no", a.length > 5 ? (a[5] && n + 1 >= a[5] ? "yes" : "no") : "", r[7], day, number[r[2]]]);
      });
    });
  });
  out.sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[9] - b[9] || a[4] - b[4]);
  return [["quiz", "question", "question version", "option chosen (0 = \"I don't know\", empty = left blank)", "attempt", "correct", "after a hint", "mode", "date", "browser number (new at each update)"]].concat(out);
}

/** 95 % range (Wilson) for a share of `right` in `n` answers. */
function likely(right, n) {
  const z = 1.96, p = right / n, mid = p + z * z / (2 * n), half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)), all = 1 + z * z / n;
  return Math.round(100 * (mid - half) / all) + "-" + Math.round(100 * (mid + half) / all) + "%";
}

/**
 * Quizzes: use. Questions: understanding, from the FIRST time each browser met a question of a quiz version, in any mode,
 * because later answers and redos show memory of the solutions. A short game covers only some questions, so this goes by question.
 */
function summarise(rows, quizzes) {
  const attempts = newest(rows);
  // A bank grows, and its items keep their ids: all its versions are counted together.
  const isBank = path => !!(quizzes[path] && quizzes[path].bank), name = r => r[5] + (isBank(r[5]) ? "" : " " + r[6]);
  const groups = {};
  attempts.forEach(r => { (groups[name(r)] = groups[name(r)] || []).push(r); });
  const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "";
  const middle = a => { if (!a.length) return ""; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const count = (list, f) => list.filter(f).length;
  const level = share => share >= 0.7 ? "easy" : share >= 0.4 ? "moderate" : "hard";   // as in FORMAT.md

  const top = [["course", "quiz", "version", "browsers", "attempts", "of these, games", "finished", "redos of missed questions", "median minutes (finished)", "average score (first attempts, whole quiz finished; bank: all first answers)", "last used", "left blank in finished exams"]];
  const low = [["course", "quiz", "version", "question", "topic", "answered by", "right at first", "said \"I don't know\"", "right after another try", "most common wrong answer", "chosen by", "what it means", "all first answers", "difficulty (estimate)", "difficulty (measured, from 50 students)", "right at first: likely range", "left blank"]];
  Object.keys(groups).sort().forEach(g => {
    const all = groups[g], path = all[0][5], bank = isBank(path), version = bank ? "all" : all[0][6];
    const course = quizzes[path] ? quizzes[path].course : "";
    const full = all.filter(r => r[7] !== "redo"), done = full.filter(r => r[9] === true);
    const seen = {}, firsts = full.filter(r => !seen[r[2]] && (seen[r[2]] = true));
    const size = Math.max.apply(null, all.map(r => r[12]).concat(quizzes[path] && "v" + quizzes[path].revision === version ? quizzes[path].items.length : 0));
    const firstDone = firsts.filter(r => r[9] === true && r[12] === size);
    const people = {}; all.forEach(r => { people[r[2]] = true; });
    const met = {}, fresh = [];
    full.forEach(r => JSON.parse(r[13]).forEach(a => {
      if (!met[r[2] + " " + a[0]]) fresh.push(a);
      met[r[2] + " " + a[0]] = true;
    }));
    const isChallenge = id => !!(quizzes[path] && quizzes[path].items.some(i => i.id === id && i.challenge)), usual = fresh.filter(a => !isChallenge(a[0]));
    const mean = bank ? (usual.length ? count(usual, a => a[2][0] === a[1]) / usual.length : null) : firstDone.length ? firstDone.reduce((s, r) => s + r[11] / r[12], 0) / firstDone.length : null;
    top.push([course, path, version, Object.keys(people).length, full.length, count(full, r => r[7] === "game"), done.length, all.length - full.length,
      done.length ? Math.round(middle(done.map(r => r[10])) / 6) / 10 : "", mean === null ? "" : Math.round(100 * mean) + "%", new Date(Math.max.apply(null, all.map(r => +new Date(r[1])))),
      // Counted from the size of the set, because pages before January 2027 did not say which questions were blank.
      done.filter(r => r[7] === "exam").reduce((s, r) => s + r[12] - count(JSON.parse(r[13]), a => !isBlank(a)), 0)]);

    const items = {}, order = [];
    // Answers to an older version of a changed question are not mixed in. Old rows without a version are kept.
    const now = {}; if (bank) quizzes[path].items.forEach(i => { now[i.id] = i.rev; });
    fresh.filter(a => !a[4] || !now[a[0]] || a[4] === now[a[0]]).forEach(a => {
      if (!items["_" + a[0]]) { items["_" + a[0]] = []; order.push(a[0]); }
      items["_" + a[0]].push(a);
    });
    const quiz = bank || quizzes[path] && "v" + quizzes[path].revision === version ? quizzes[path] : null;
    if (quiz) { const place = quiz.items.map(i => i.id); order.sort((a, b) => place.indexOf(a) - place.indexOf(b)); }
    order.forEach(id => {
      const list = items["_" + id], key = list[0][1], item = quiz && quiz.items.filter(i => i.id === id)[0];
      const letter = k => quiz && quiz.labels[k - 1] ? quiz.labels[k - 1] : "option " + k;
      const chosen = {};
      list.forEach(a => { if (a[2][0]) chosen[a[2][0]] = (chosen[a[2][0]] || 0) + 1; });
      const wrong = Object.keys(chosen).map(Number).filter(k => k !== key).sort((a, b) => chosen[b] - chosen[a] || a - b)[0];
      const missed = list.filter(a => a[2][0] && a[2][0] !== key);
      const option = item && wrong && item.options[wrong - 1];
      low.push([course, path, version, id, item ? item.topic : "", list.length, pct(count(list, a => a[2][0] === key), list.length), pct(count(list, a => !a[2][0] && !isBlank(a)), list.length),
        pct(count(missed, a => a[2].slice(1).indexOf(key) >= 0), missed.length),
        wrong ? letter(wrong) + (option ? ": " + option.text.slice(0, 300) : "") : "", wrong ? pct(chosen[wrong], list.length) : "", option ? option.feedback.slice(0, 1000) : "",
        Object.keys(chosen).map(Number).sort((a, b) => a - b).map(k => letter(k) + (k === key ? " (correct)" : "") + ": " + chosen[k]).join(", "),
        item ? item.challenge ? "challenge" : item.difficulty || "" : "", list.length < 50 || item && item.challenge ? "" : level(count(list, a => a[2][0] === key) / list.length), likely(count(list, a => a[2][0] === key), list.length), pct(count(list, isBlank), list.length)]);
    });
  });
  return { quizzes: top, questions: low };
}
