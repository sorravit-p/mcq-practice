/**
 * Receives anonymous quiz results from the practice site and summarises them in this Google Sheet.
 * Setup: recording/README.md. Paste all of this into Extensions > Apps Script of an empty Sheet.
 * @OnlyCurrentDoc  (the script may open this Sheet only, no other file)
 */
const SITE = "https://sorravit-p.github.io/mcq-practice/";
const LOG = "Log";
const HEAD = ["received", "started", "browser code", "attempt", "seq", "quiz", "version", "mode", "timed", "finished", "seconds", "first answers right", "questions", "answers"];

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Quiz results").addItem("Update summary", "updateSummary").addToUi();
}

/** Run once from the editor: asks for permission and prepares the Sheet. */
function setup() {
  logSheet();
  settingsSheet();
  updateSummary();
}

function logSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(LOG);
  if (!sheet) {
    sheet = book.insertSheet(LOG);
    sheet.appendRow(HEAD);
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
  const n = Math.max(0, logSheet().getLastRow() - 1);
  return ContentService.createTextOutput("Quiz recording works. Rows in the log: " + n);
}

function doPost(e) {
  const row = readResult(e && e.postData && e.postData.contents);
  if (!row) return ContentService.createTextOutput("ignored");
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { logSheet().appendRow([new Date()].concat(row)); } finally { lock.releaseLock(); }
  return ContentService.createTextOutput("ok");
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
  // Each answer: question, correct option, options chosen in order (0 = "I don't know", from the game), solution shown.
  const seen = {};
  for (const a of d.answers) {
    if (!Array.isArray(a) || a.length !== 4 || typeof a[0] !== "string" || !/^[A-Za-z0-9][\w.-]{0,39}$/.test(a[0]) || seen["_" + a[0]]) return null;
    if (!whole(a[1], 1, 20) || !Array.isArray(a[2]) || a[2].length > 20 || !a[2].every(k => whole(k, 0, 20)) || (a[3] !== 0 && a[3] !== 1)) return null;
    seen["_" + a[0]] = true;
  }
  const right = d.answers.filter(a => a[2][0] === a[1]).length;
  // The version gets a leading "v", or the Sheet would turn one such as 12345e6789 into a number.
  return [new Date(d.started), d.who, d.attempt, d.seq, d.quiz, "v" + d.revision, d.mode, d.timed, d.done, d.seconds, right, d.of, JSON.stringify(d.answers)];
}

function updateSummary() {
  const settings = settingsSheet();
  const from = firstDay(settings.getRange("B1").getValue(), new Date());
  // "received" is Google's clock; the start time comes from the student's device and may be wrong.
  const rows = logSheet().getDataRange().getValues().slice(1).filter(r => !from || r[0] >= from);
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
  settings.getRange("B2").setValue(new Date());
  settings.getRange("B3").setValue(rows.length);
}

function write(name, table) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(name) || book.insertSheet(name);
  sheet.clear();
  // Quiz texts are shown as text, also when they begin with "=".
  const safe = table.map(r => r.map(x => typeof x === "string" && /^[=+\-@']/.test(x) ? "'" + x : x));
  sheet.getRange(1, 1, safe.length, safe[0].length).setValues(safe).setVerticalAlignment("top");
  sheet.getRange(1, 1, 1, safe[0].length).setFontWeight("bold");
  sheet.setFrozenRows(1);
}

/**
 * Quizzes: use. Questions: understanding, from the FIRST time each browser met a question of a quiz version, in any mode,
 * because later answers and redos show memory of the solutions. A short game covers only some questions, so this goes by question.
 */
function summarise(rows, quizzes) {
  const latest = {};
  rows.forEach(r => { const o = latest[r[3]]; if (!o || r[4] > o[4]) latest[r[3]] = r; });
  const attempts = Object.keys(latest).map(k => latest[k]).sort((a, b) => new Date(a[1]) - new Date(b[1]));
  // A bank grows, and its items keep their ids: all its versions are counted together.
  const isBank = path => !!(quizzes[path] && quizzes[path].bank), name = r => r[5] + (isBank(r[5]) ? "" : " " + r[6]);
  const groups = {};
  attempts.forEach(r => { (groups[name(r)] = groups[name(r)] || []).push(r); });
  const pct = (a, b) => b ? Math.round(100 * a / b) + "%" : "";
  const middle = a => { if (!a.length) return ""; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const count = (list, f) => list.filter(f).length;
  const level = share => share >= 0.7 ? "easy" : share >= 0.4 ? "moderate" : "hard";   // as in FORMAT.md

  const top = [["course", "quiz", "version", "browsers", "attempts", "of these, games", "finished", "redos of missed questions", "median minutes (finished)", "average score (first attempts, whole quiz finished; bank: all first answers)", "last used"]];
  const low = [["course", "quiz", "version", "question", "topic", "answered by", "right at first", "said \"I don't know\"", "right after another try", "most common wrong answer", "chosen by", "what it means", "all first answers", "difficulty (estimate)", "difficulty (measured, from 20 students)"]];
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
    const mean = bank ? (fresh.length ? count(fresh, a => a[2][0] === a[1]) / fresh.length : null) : firstDone.length ? firstDone.reduce((s, r) => s + r[11] / r[12], 0) / firstDone.length : null;
    top.push([course, path, version, Object.keys(people).length, full.length, count(full, r => r[7] === "game"), done.length, all.length - full.length,
      done.length ? Math.round(middle(done.map(r => r[10])) / 6) / 10 : "", mean === null ? "" : Math.round(100 * mean) + "%", new Date(Math.max.apply(null, all.map(r => +new Date(r[1]))))]);

    const items = {}, order = [];
    fresh.forEach(a => {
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
      low.push([course, path, version, id, item ? item.topic : "", list.length, pct(count(list, a => a[2][0] === key), list.length), pct(count(list, a => !a[2][0]), list.length),
        pct(count(missed, a => a[2].slice(1).indexOf(key) >= 0), missed.length),
        wrong ? letter(wrong) + (option ? ": " + option.text.slice(0, 300) : "") : "", wrong ? pct(chosen[wrong], list.length) : "", option ? option.feedback.slice(0, 1000) : "",
        Object.keys(chosen).map(Number).sort((a, b) => a - b).map(k => letter(k) + (k === key ? " (correct)" : "") + ": " + chosen[k]).join(", "),
        item && item.difficulty || "", list.length < 20 ? "" : level(count(list, a => a[2][0] === key) / list.length)]);
    });
  });
  return { quizzes: top, questions: low };
}
