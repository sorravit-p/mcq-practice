import { render, esc } from "./render.mjs";
import { recording, code, send, flush } from "./record.mjs";
import * as Game from "./game.mjs";

const T = {
  en: {
    head: "Practise before the exam", sub: "Answer, see why an answer is wrong, and try again.", other: "ภาษาไทย",
    none: "No quizzes have been added yet.", q: n => `${n} question${n === 1 ? "" : "s"}`, min: n => `about ${n} min`, last: "Last score",
    preview: "Preview a quiz", open: "Open a quiz file", openSub: "Choose a .json quiz file, or drop it here. It stays on your device.",
    badFile: "This is not a quiz file that this page can read.", noQuiz: "This quiz could not be loaded. Check the link or your connection.", home: "All quizzes",
    practice: "Practice", practiceSub: "Feedback after each question. Try again until you get it; your score counts first answers.",
    exam: "Exam", examSub: "No feedback until you submit the whole paper.", timed: n => `Stop after ${n} minutes`,
    game: "Game", gameSub: "Mistake Monsters: catch the monster behind each question. No timer, and missed ones come back.", startG: "Play", goG: "Continue the game",
    startP: "Start practice", startE: "Start exam", resume: "Continue where you stopped", instructions: "Instructions",
    store: "Your answers are saved only in this browser.", share: "Share my answers anonymously with the lecturer",
    shareSub: "This helps the lecturer see which topics need more teaching. Your answers, start time, time spent and a random code for this browser are sent. Your name, email and student ID are not. It does not affect your grade.", question: (i, n) => `Question ${i} of ${n}`,
    check: "Check answer", dunno: "I don't know", show: "Show solution", prev: "Previous", next: "Next", finish: "See results", submit: "Submit",
    right: "Correct", wrong: "Not correct", solution: "Solution", tryAgain: "Choose another answer, or show the solution.",
    yours: "Your answer", correct: "Correct answer", youRight: "Your answer: correct", triedTag: "Tried",
    confirm: "Submit the exam?", finishQ: "See your results now?", left: n => n ? `${n} question${n === 1 ? " is" : "s are"} not answered. Unanswered questions score 0.` : "All questions are answered.",
    back: "Go back", result: "Your result", redoResult: "Your result on the missed questions", firstTry: "correct on the first answer", correctN: "correct",
    later: n => `${n} more solved after another try.`, timeUp: "Time is up. Your answers were submitted.", topics: "By topic", review: "Review",
    blank: "Not answered", redo: n => `Redo the ${n} missed`, again: "Start again", all: "Every answer is correct.", leave: "Leave", time: "Time left", answered: "answered", noQ: "not answered"
  },
  th: {
    head: "ฝึกทำข้อสอบก่อนสอบจริง", sub: "ตอบคำถาม ดูว่าผิดเพราะอะไร แล้วลองใหม่", other: "English",
    none: "ยังไม่มีชุดข้อสอบ", q: n => `${n} ข้อ`, min: n => `ประมาณ ${n} นาที`, last: "คะแนนล่าสุด",
    preview: "ดูตัวอย่างข้อสอบ", open: "เปิดไฟล์ข้อสอบ", openSub: "เลือกไฟล์ข้อสอบ .json หรือลากมาวางที่นี่ ไฟล์จะอยู่ในเครื่องของคุณเท่านั้น",
    badFile: "ไฟล์นี้ไม่ใช่ไฟล์ข้อสอบที่หน้านี้อ่านได้", noQuiz: "โหลดชุดข้อสอบไม่ได้ โปรดตรวจสอบลิงก์หรืออินเทอร์เน็ต", home: "ข้อสอบทั้งหมด",
    practice: "โหมดฝึก", practiceSub: "ดูคำอธิบายหลังตอบแต่ละข้อ ลองใหม่ได้จนถูก คะแนนนับจากคำตอบแรก",
    exam: "โหมดสอบ", examSub: "ไม่แสดงเฉลยจนกว่าจะส่งข้อสอบทั้งชุด", timed: n => `หมดเวลาเมื่อครบ ${n} นาที`,
    game: "โหมดเกม", gameSub: "ล่ามอนสเตอร์ตัวหลอก จับมอนสเตอร์ที่ซ่อนอยู่ในแต่ละข้อ ไม่จับเวลา ตัวที่พลาดจะกลับมาใหม่", startG: "เล่นเกม", goG: "เล่นต่อจากที่ค้างไว้",
    startP: "เริ่มฝึก", startE: "เริ่มสอบ", resume: "ทำต่อจากที่ค้างไว้", instructions: "คำชี้แจง",
    store: "คำตอบของคุณถูกบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น", share: "ส่งคำตอบให้อาจารย์โดยไม่ระบุตัวตน",
    shareSub: "ข้อมูลนี้ช่วยให้อาจารย์รู้ว่าควรสอนเรื่องใดเพิ่ม ระบบจะส่งคำตอบ เวลาที่เริ่ม เวลาที่ใช้ และรหัสสุ่มของเบราว์เซอร์นี้ ไม่ส่งชื่อ อีเมล หรือรหัสนักศึกษา และไม่มีผลต่อเกรด", question: (i, n) => `ข้อ ${i} จาก ${n}`,
    check: "ตรวจคำตอบ", dunno: "ไม่ทราบคำตอบ", show: "ดูเฉลย", prev: "ก่อนหน้า", next: "ถัดไป", finish: "ดูผล", submit: "ส่งข้อสอบ",
    right: "ถูกต้อง", wrong: "ยังไม่ถูกต้อง", solution: "เฉลย", tryAgain: "เลือกคำตอบอื่น หรือดูเฉลย",
    yours: "คำตอบของคุณ", correct: "คำตอบที่ถูก", youRight: "คำตอบของคุณ: ถูกต้อง", triedTag: "ลองแล้ว",
    confirm: "ส่งข้อสอบหรือไม่", finishQ: "ดูผลตอนนี้หรือไม่", left: n => n ? `ยังไม่ได้ตอบ ${n} ข้อ ข้อที่ไม่ตอบได้ 0 คะแนน` : "ตอบครบทุกข้อแล้ว",
    back: "กลับไปทำต่อ", result: "ผลของคุณ", redoResult: "ผลของข้อที่ทำใหม่", firstTry: "ถูกตั้งแต่คำตอบแรก", correctN: "ถูกต้อง",
    later: n => `ทำถูกเพิ่มอีก ${n} ข้อเมื่อลองใหม่`, timeUp: "หมดเวลา ระบบส่งคำตอบของคุณแล้ว", topics: "คะแนนตามหัวข้อ", review: "ทบทวนรายข้อ",
    blank: "ไม่ได้ตอบ", redo: n => `ทำใหม่เฉพาะ ${n} ข้อที่พลาด`, again: "เริ่มใหม่ทั้งชุด", all: "ตอบถูกทุกข้อ", leave: "ออก", time: "เวลาที่เหลือ", answered: "ตอบแล้ว", noQ: "ยังไม่ตอบ"
  }
};

const app = document.getElementById("app");
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem("mcqp:" + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("mcqp:" + k, JSON.stringify(v)); } catch { /* private mode or full: carry on unsaved */ } },
  del(k) { try { localStorage.removeItem("mcqp:" + k); } catch { /* as above */ } }
};
let quiz = null, S = null, t = T.th, clock = 0, picked = null, visit = 0;

const ui = () => store.get("lang") === "en" ? "en" : "th";
const $ = (sel, root = app) => root.querySelector(sel);
const on = (sel, fn) => app.querySelectorAll(sel).forEach(e => e.addEventListener("click", () => fn(e)));
function show(html, title, game = false) {
  const lang = ui();
  if (!game) Game.stop();
  document.getElementById("css-site").media = game ? "not all" : "all";
  document.getElementById("css-game").media = game ? "all" : "not all";
  clearInterval(clock);
  t = T[lang];
  document.documentElement.lang = lang;
  document.title = title;
  app.innerHTML = html;
}
const focusHead = () => { const h = $("[tabindex='-1']"); if (h) h.focus({ preventScroll: true }); scrollTo(0, 0); };
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Home */
async function home(message = "") {
  const mine = ++visit;
  quiz = S = null;
  const lang = ui();
  let list = [], failed = false;
  try { const r = await fetch("catalogue.json", { cache: "no-cache" }); if (!r.ok) throw 0; list = await r.json(); } catch { failed = true; }
  if (mine !== visit) return;
  const u = T[lang], courses = [...new Set(list.map(q => q.course))];
  show(`${Game.poster(0, "title", [1, 9, 4, 14], `<div class="hud"><span></span><button id="lang" lang="${lang === "en" ? "th" : "en"}">${u.other}</button></div><div class="words"><h1>${u.head}</h1><p>${u.sub}</p></div>`)}
  <div class="wrap end">${list.length ? courses.map((c, n) => `<h2>${esc(c)}</h2><div class="list">${list.filter(q => q.course === c).map((q, m) => {
    const last = store.get("last:" + q.path), z = n % 4;
    return `<a class="quiz" href="#${esc(q.path)}"><span class="face" style="--c:${Game.COLOUR[z]}">${Game.monster(n * 5 + m, "", (z + 1) % 4)}</span><span class="say"><b lang="${esc(q.lang)}">${esc(q.title)}</b><small>${u.q(q.count)}${q.minutes ? ", " + u.min(q.minutes) : ""}</small>${last ? `<em>${u.last} ${last.right}/${last.of}</em>` : ""}</span></a>`;
  }).join("")}</div>`).join("") : `<h2>${failed ? u.noQuiz : u.none}</h2>`}
  <p class="err" role="alert" style="margin:28px 0 48px">${esc(message && u[message])}</p>
  </div>`, "MCQ practice");
  on("#lang", () => { store.set("lang", lang === "en" ? "th" : "en"); home(); });
}
/* #preview: the lecturer opens a quiz file before it is published. Students are not sent here. */
function preview(message = "") {
  visit++;
  quiz = S = null;
  const u = T[ui()];
  show(`${Game.poster(2, "strip", [3], `<div class="hud"><button id="home">${u.home}</button></div>`)}<div class="wrap end"><h1 tabindex="-1" style="margin-top:26px">${u.preview}</h1>
  <section class="drop"><label for="file"><strong>${u.open}</strong></label><p class="soft">${u.openSub}</p><input id="file" type="file" accept=".json,application/json"><p class="err" role="alert">${esc(message && u[message])}</p></section></div>`, u.preview);
  on("#home", () => { location.hash = ""; });
  $("#file").onchange = e => openFile(e.target.files[0]);
  const drop = $(".drop");
  drop.ondragover = e => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove("over"); openFile(e.dataTransfer.files[0]); };
  focusHead();
}
const readable = q => q && q.format === "mcq-practice/1" && Array.isArray(q.labels) && Array.isArray(q.items) && q.items.length > 0 &&
  q.items.every(i => i && typeof i.stem === "string" && Array.isArray(i.options) && i.options.length <= q.labels.length && i.options.filter(o => o && o.correct === true).length === 1);
async function openFile(file) {
  if (!file) return;
  const mine = ++visit;
  let q = null;
  try { q = JSON.parse(await file.text()); } catch { /* reported below */ }
  if (mine !== visit) return;
  if (!readable(q)) return preview("badFile");
  start(q, "file:" + q.revision);
}

/* Start */
async function route() {
  const path = decodeURIComponent(location.hash.slice(1));
  if (path === "preview") return preview();
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(path)) return home();
  const mine = ++visit;
  let q = null;
  try { const r = await fetch(`quizzes/${path}.json`, { cache: "no-cache" }); if (r.ok) q = await r.json(); } catch { /* reported below */ }
  if (mine !== visit) return;
  readable(q) ? start(q, path) : home("noQuiz");
}
function start(q, key) {
  quiz = q; quiz.key = key; S = null;
  const u = T[ui()], saved = store.get("run:" + key);
  const old = saved && saved.revision === q.revision && !saved.done ? saved : null;
  const played = store.get("game:" + key), oldGame = played && played.revision === q.revision && !played.done ? played : null;
  const z = Game.zoneOf(q, q.items.length - 1);
  show(`${Game.poster(z, "strip", [2, 7], `<div class="hud"><button id="home">${key.startsWith("file:") ? u.preview : u.home}</button><button id="lang" lang="${ui() === "en" ? "th" : "en"}">${u.other}</button></div>`)}
    <div class="wrap end"><p class="soft" style="margin:24px 0 2px">${esc(q.course)}</p><h1 tabindex="-1" lang="${esc(q.lang)}">${esc(q.title)}</h1>
    <p class="soft" style="margin-top:10px">${u.q(q.items.length)}${q.minutes ? ", " + u.min(q.minutes) : ""}</p>
    ${q.intro ? `<div class="note sol"><h3>${u.instructions}</h3><div lang="${esc(q.lang)}">${render(q.intro)}</div></div>` : ""}
    ${old ? `<div class="row"><button class="main" id="resume">${u.resume}</button></div>` : ""}
    <div class="modes"><section><div class="art" style="--c:#8ce4ee">${Game.HERO}</div><div class="in"><h2>${u.practice}</h2><p>${u.practiceSub}</p><div class="do"><button class="${old ? "" : "main"}" id="p">${u.startP}</button></div></div></section>
    <section><div class="art" style="--c:#cdbdff">${Game.PAPER}</div><div class="in"><h2>${u.exam}</h2><p>${u.examSub}</p><div class="do">${q.minutes ? `<label class="check"><input type="checkbox" id="timed" checked>${u.timed(q.minutes)}</label>` : ""}<button class="${old ? "" : "main"}" id="e">${u.startE}</button></div></div></section>
    <section><div class="art" style="--c:#ff9f80">${Game.monster(0, "", 0)}${Game.monster(5, "happy", 3)}</div><div class="in"><h2>${u.game}</h2><p>${u.gameSub}</p><div class="do">${oldGame ? `<button class="main" id="gg">${u.goG}</button>` : ""}<button class="${old || oldGame ? "" : "main"}" id="g">${u.startG}</button></div></div></section></div>
    ${recorded() ? `<div class="share"><label class="check"><input type="checkbox" id="share"${store.get("share") === false ? "" : " checked"}>${u.share}</label><p class="soft">${u.shareSub}</p></div>` : `<p class="soft">${u.store}</p>`}</div>`, q.title);
  if (recorded()) $("#share").onchange = e => store.set("share", e.target.checked);
  on("#home", leave);
  on("#lang", () => { store.set("lang", ui() === "en" ? "th" : "en"); start(q, key); });
  on("#resume", () => { S = old; question(); });
  on("#g", () => game()); on("#gg", () => game(oldGame));
  on("#p", () => begin("practice"));
  on("#e", () => begin("exam", undefined, $("#timed")?.checked));
  focusHead();
}
function leave() { if (quiz?.key.startsWith("file:")) preview(); else if (location.hash) location.hash = ""; else home(); }
function begin(mode, only, timed) {
  const all = only || quiz.items.map((_, i) => i);
  S = {
    id: code(), spent: 0, revision: quiz.revision, mode, redo: !!only, order: quiz.shuffle_items ? shuffled(all) : all, pos: 0, started: Date.now(),
    deadline: timed ? Date.now() + quiz.minutes * 60000 : null, done: false,
    ans: Object.fromEntries(all.map(i => {
      const o = quiz.items[i].options.map((_, k) => k);
      return [i, { opts: quiz.shuffle_options && !quiz.items[i].keep_order ? shuffled(o) : o, tries: [], shown: false }];
    }))
  };
  save(); question();
}
/* Time counts while a question is on a visible screen; a stretch without any action counts at most 10 minutes. */
let since = null;
const runKey = () => (S.mode === "game" ? "game:" : "run:") + quiz.key;
function save() {
  if (since !== null) { S.spent = (S.spent || 0) + Math.min(Date.now() - since, 600000); since = Date.now(); }
  store.set(runKey(), S);
}
const recorded = () => recording && !quiz.key.startsWith("file:");
function report() {
  if (!S || !recorded() || store.get("share") === false) return;
  S.id ||= code();
  send(quiz, S);
  store.set(runKey(), S);
}
function pause() { if (S && since !== null) { save(); since = null; report(); } }

/* Game mode uses the same saved state, time and recording as the other modes. */
function game(old) {
  if (old) { S = old; since = Date.now(); }
  Game.open({
    app, quiz, lang: ui(), sound: store.get("sound") === true, setSound: v => store.set("sound", v),
    show: html => show(html, quiz.title, true),
    create: state => { S = { id: code(), spent: 0, revision: quiz.revision, mode: "game", redo: false, started: Date.now(), deadline: null, done: false, ...state }; since = Date.now(); save(); return S; },
    save,
    done: () => {
      S.done = true; save(); since = null; report();
      if (S.order.length === quiz.items.length) store.set("last:" + quiz.key, { right: S.order.filter(firstRight).length, of: S.order.length });
    },
    exit: () => { pause(); start(quiz, quiz.key); }
  }, old);
}

/* Questions. tries holds option numbers in the order chosen; an exam keeps only the current choice. */
const keyOf = i => quiz.items[i].options.findIndex(o => o.correct);
const solved = i => S.ans[i].tries.includes(keyOf(i));
const firstRight = i => S.ans[i].tries[0] === keyOf(i);
const closed = i => solved(i) || S.ans[i].shown;
const label = (i, k) => quiz.labels[S.ans[i].opts.indexOf(k)];

function options(i, state) {
  const a = S.ans[i];
  return a.opts.map(k => {
    const [cls, tag, off, checked] = state(k);
    return `<label class="opt ${cls}${off ? " lock" : ""}"><input type="radio" name="o" value="${k}"${off ? " disabled" : ""}${checked ? " checked" : ""}><i>${esc(label(i, k))}</i><div lang="${esc(quiz.lang)}">${render(quiz.items[i].options[k].text, true)}</div>${tag ? `<em class="tag">${tag}</em>` : ""}</label>`;
  }).join("");
}
function bar(extra) { return `<div class="bar"><div class="wrap"><button class="link" id="leave">${t.leave}</button><b>${esc(quiz.title)}</b>${extra}</div></div>`; }

function question(keepScroll = false) {
  t = T[ui()];
  if (S.deadline && Date.now() >= S.deadline) return finish(true);
  const i = S.order[S.pos], it = quiz.items[i], a = S.ans[i], exam = S.mode === "exam", key = keyOf(i), last = S.pos === S.order.length - 1;
  const lastTry = a.tries.at(-1), end = !exam && closed(i);
  picked = null;
  since ??= Date.now();
  const opts = options(i, k => exam ? ["", "", false, k === a.tries[0]]
    : k === key && end ? ["good", t.correct, true, false] : a.tries.includes(k) ? ["bad", t.triedTag, true, false] : ["", "", end, false]);
  let note = "";
  if (!exam && a.tries.length) {
    const ok = lastTry === key;
    note = `<div class="note pal ${ok ? "good" : "bad"}">${ok ? Game.HERO : Game.monster(i, "", Game.zoneOf(quiz, i))}<div><h3>${ok ? t.right : `${t.wrong} (${esc(label(i, lastTry))})`}</h3><div lang="${esc(quiz.lang)}">${render(it.options[lastTry].feedback)}</div>${end ? "" : `<p class="soft" style="margin-top:8px">${t.tryAgain}</p>`}</div></div>`;
  }
  if (end) note += `<div class="note sol"><h3>${t.solution}</h3><div lang="${esc(quiz.lang)}">${render(it.solution)}</div></div>`;
  const nav = S.order.map((j, n) => {
    const b = S.ans[j], c = exam ? (b.tries.length ? "set" : "") : !closed(j) ? "" : firstRight(j) ? "good" : "bad";
    const say = c === "good" ? t.right : c === "bad" ? t.wrong : c ? t.answered : t.noQ;
    return `<button class="${c}" data-n="${n}"${n === S.pos ? ' aria-current="step"' : ""} aria-label="${t.question(n + 1, S.order.length)}, ${say}">${n + 1}</button>`;
  }).join("");
  show(`${bar(S.deadline ? `<span class="clock" role="timer" aria-label="${t.time}"></span>` : `<button class="link" id="end">${exam ? t.submit : t.finish}</button>`)}
    <div class="nav">${nav}</div><div class="wrap end">
    <p class="soft" id="where" tabindex="-1">${t.question(S.pos + 1, S.order.length)}${it.topic ? " · " + esc(it.topic) : ""}</p>
    <form><fieldset><legend class="stem" lang="${esc(quiz.lang)}">${render(it.stem)}</legend>${opts}</fieldset></form>
    <div id="note" aria-live="polite"></div>
    ${exam || end ? "" : `<div class="row"><button class="main" id="check" disabled>${t.check}</button><button class="link" id="show">${a.tries.length ? t.show : t.dunno}</button></div>`}
    <div class="row">${S.pos ? `<button id="prev">${t.prev}</button>` : ""}${last ? `<button class="${exam || end ? "main" : ""}" id="fin">${exam ? t.submit : t.finish}</button>` : `<button class="${exam || end ? "main" : ""}" id="next">${t.next}</button>`}</div></div>`, quiz.title);
  $("#note").innerHTML = note;
  const row = $(".nav"), here = $("[aria-current]", row);
  row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  $("form").onsubmit = e => e.preventDefault();
  $("form").onchange = e => {
    picked = +e.target.value;
    if (exam) { a.tries = [picked]; save(); $(`.nav [data-n="${S.pos}"]`).classList.add("set"); } else $("#check").disabled = false;
  };
  on("#check", () => { a.tries.push(picked); save(); question(true); });
  on("#show", () => { a.shown = true; save(); question(true); });
  on("#leave", () => { pause(); start(quiz, quiz.key); });
  on("#prev", () => go(S.pos - 1)); on("#next", () => go(S.pos + 1)); on(".nav button", b => go(+b.dataset.n));
  on("#end", ask); on("#fin", ask);
  if (S.deadline) { tick(); clock = setInterval(tick, 500); }
  if (keepScroll) { const n = $("#note"); n.tabIndex = -1; n.focus({ preventScroll: true }); n.scrollIntoView({ block: "nearest" }); } else focusHead();
}
function go(n) { S.pos = n; save(); question(); }
function tick() {
  const s = Math.max(0, Math.ceil((S.deadline - Date.now()) / 1000)), c = $(".clock");
  if (!s) return finish(true);
  c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  c.classList.toggle("low", s < 60);
}
function ask() {
  const exam = S.mode === "exam", left = S.order.filter(i => exam ? !S.ans[i].tries.length : !closed(i) && !S.ans[i].tries.length).length;
  if (!exam && !left) return finish();
  const d = document.createElement("dialog");
  d.innerHTML = `<h2 style="margin-top:0">${exam ? t.confirm : t.finishQ}</h2><p>${t.left(left)}</p><div class="row" style="margin-bottom:0"><button class="main" value="y">${exam ? t.submit : t.finish}</button><button value="n">${t.back}</button></div>`;
  app.append(d);
  d.querySelectorAll("button").forEach(b => b.onclick = () => { d.close(); if (b.value === "y") finish(); });
  d.onclose = () => d.remove();
  d.showModal();
}

/* Results */
function finish(late = false) {
  S.done = true; S.finished = Date.now(); save(); since = null; report();
  const right = S.order.filter(firstRight).length, of = S.order.length, exam = S.mode === "exam";
  if (!S.redo) store.set("last:" + quiz.key, { right, of });
  const later = exam ? 0 : S.order.filter(i => !firstRight(i) && solved(i)).length, missed = S.order.filter(i => !firstRight(i));
  const topics = [...new Set(S.order.map(i => quiz.items[i].topic).filter(Boolean))];
  show(`${Game.poster(3, "strip", missed.length ? [6, 11] : [6, 11, 4, 9], `<div class="hud"><button id="leave">${t.home}</button></div>`)}<div class="wrap end"><h1 tabindex="-1" style="margin-top:26px">${S.redo ? t.redoResult : t.result}</h1>${late ? `<p class="err">${t.timeUp}</p>` : ""}
    <div class="score"><strong>${right}/${of}</strong><span>${exam ? t.correctN : t.firstTry} (${Math.round(100 * right / of)}%)</span></div>
    <p>${missed.length ? "" : t.all}${later ? t.later(later) : ""}</p>
    <div class="row">${missed.length ? `<button class="main" id="redo">${t.redo(missed.length)}</button>` : ""}<button id="again">${t.again}</button></div>
    ${topics.length ? `<h2>${t.topics}</h2>${topics.map(x => {
      const g = S.order.filter(i => quiz.items[i].topic === x), r = g.filter(firstRight).length;
      return `<div class="topic"><span>${esc(x)}</span><b>${r}/${g.length}</b><div><i style="width:${100 * r / g.length}%"></i></div></div>`;
    }).join("")}` : ""}
    <h2>${t.review}</h2>${S.order.map((i, n) => {
      const it = quiz.items[i], a = S.ans[i], first = a.tries[0], key = keyOf(i), ok = first === key;
      return `<details${ok ? "" : " open"}><summary>${t.question(n + 1, of)}: <span class="${ok ? "good" : "bad"}">${ok ? t.right : first === undefined ? t.blank : t.wrong}</span></summary>
        <div class="stem" lang="${esc(quiz.lang)}">${render(it.stem)}</div>${options(i, k => k === key ? ["good", ok ? t.youRight : t.correct, true, false] : k === first ? ["bad", t.yours, true, false] : ["", "", true, false]).replaceAll('name="o"', `name="r${n}"`)}
        ${!ok && first !== undefined ? `<div class="note bad" lang="${esc(quiz.lang)}">${render(it.options[first].feedback)}</div>` : ""}<div class="note sol"><h3>${t.solution}</h3><div lang="${esc(quiz.lang)}">${render(it.solution)}</div></div></details>`;
    }).join("")}</div>`, quiz.title);
  on("#leave", leave);
  on("#again", () => start(quiz, quiz.key));
  on("#redo", () => begin("practice", missed));
  focusHead();
}

addEventListener("hashchange", () => { pause(); route(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else if (S && !S.done) since = Date.now(); });
addEventListener("pagehide", pause);
flush();
route();
