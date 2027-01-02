import { render, esc } from "./render.mjs";
import { recording, code, send, flush } from "./record.mjs";
import * as Teacher from "./teacher.mjs";
import * as Game from "./game.mjs";
import * as Bank from "./bank.mjs";
import * as Comment from "./comment.mjs";

const T = {
  en: {
    head: "Practise before the exam", sub: "Answer, see why an answer is wrong, and try again.", notReal: "Everything here is for practice only. None of it is a real exam.", other: "ภาษาไทย",
    none: "No quizzes have been added yet.", q: n => `${n} question${n === 1 ? "" : "s"}`, min: n => `about ${n} min`, last: "Last score",
    open: "Open a quiz file", openSub: "Choose a .json quiz file, or drop it here. It stays on your device.",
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
    head: "ฝึกทำข้อสอบก่อนสอบจริง", sub: "ตอบคำถาม ดูว่าผิดเพราะอะไร แล้วลองใหม่", notReal: "ทุกชุดในเว็บนี้ใช้ฝึกทำเท่านั้น ไม่ใช่ข้อสอบจริง", other: "English",
    heroLevel: (l, xp) => `เลเวล ${l} · ${xp} EXP`, challenge: "ข้อท้าทาย", withChallenges: n => `เพิ่มข้อท้าทาย (${n} ข้อ)`, challengeSub: "ข้อที่ต้องคิดต่อจากที่เรียน มีคำใบ้ให้ ไม่ออกในโหมดสอบ และเป็นบอสในโหมดเกม", hint: "คำใบ้", showHint: "ดูคำใบ้",
    pick: "เลือกข้อสอบ", way: "เลือกวิธีทำ", pickTopics: "หัวข้อ", pickLevels: "ระดับความยาก", pickCount: "จำนวนข้อ", levels: "คะแนนตามระดับความยาก",
    level: { easy: "ง่าย", moderate: "ปานกลาง", hard: "ยาก" }, inBank: n => `มี ${n} ข้อให้เลือก`, newSet: "เลือกชุดใหม่",
    found: (n, fresh) => `มีให้เลือก ${n} ข้อ ${fresh === n ? "ยังไม่เคยทำทั้งหมด" : fresh ? `ยังไม่เคยทำ ${fresh} ข้อ` : "เคยทำครบแล้ว จะเริ่มจากข้อที่ทำไว้นานที่สุด"}`, noFit: "เลือกอย่างน้อยหนึ่งหัวข้อ และหนึ่งระดับหรือข้อท้าทาย",
    change: "เปลี่ยน", fold: "ย่อ", topicsOn: (n, of) => n === of ? `ทั้งหมด ${of} หัวข้อ` : `เลือก ${n} จาก ${of} หัวข้อ`, onlyMissed: n => `เฉพาะข้อที่เคยพลาด (${n} ข้อ)`, missedFound: n => `มีข้อที่เคยพลาด ${n} ข้อในหัวข้อและระดับที่เลือก`, noMissed: "ไม่มีข้อที่เคยพลาดในหัวข้อและระดับที่เลือก",
    progress: (n, of) => `ความก้าวหน้าของคุณ: ทำแล้ว ${n} จาก ${of} ข้อ`, progressSub: "แถบสีเหลืองคือข้อที่ตอบถูกตั้งแต่ครั้งแรกในการทำครั้งล่าสุด ข้อมูลนี้อยู่ในเบราว์เซอร์นี้เท่านั้น", rightOf: (r, of) => `ถูก ${r} จาก ${of}`,
    unfinished: (mode, n, of) => `${mode}: ตอบแล้ว ${n} จาก ${of} ข้อ`,
    none: "ยังไม่มีชุดข้อสอบ", q: n => `${n} ข้อ`, min: n => `ประมาณ ${n} นาที`, last: "คะแนนล่าสุด",
    open: "เปิดไฟล์ข้อสอบ", openSub: "เลือกไฟล์ข้อสอบ .json หรือลากมาวางที่นี่ ไฟล์จะอยู่ในเครื่องของคุณเท่านั้น",
    badFile: "ไฟล์นี้ไม่ใช่ไฟล์ข้อสอบที่หน้านี้อ่านได้", noQuiz: "โหลดชุดข้อสอบไม่ได้ โปรดตรวจสอบลิงก์หรืออินเทอร์เน็ต", home: "ข้อสอบทั้งหมด",
    practice: "โหมดฝึก", practiceSub: "ดูคำอธิบายหลังตอบแต่ละข้อ ลองใหม่ได้จนถูก คะแนนนับจากคำตอบแรก",
    exam: "โหมดสอบ", examSub: "ไม่แสดงเฉลยจนกว่าจะส่งข้อสอบทั้งชุด", timed: n => `หมดเวลาเมื่อครบ ${n} นาที`,
    game: "โหมดเกม", gameSub: "ล่ามอนสเตอร์ตัวหลอก จับมอนสเตอร์ที่ซ่อนอยู่ในแต่ละข้อ ไม่จับเวลา ตัวที่พลาดจะกลับมาใหม่", startG: "เล่นเกม", goG: "เล่นต่อจากที่ค้างไว้",
    startP: "เริ่มฝึก", startE: "เริ่มสอบ", resume: "ทำต่อจากที่ค้างไว้", instructions: "คำชี้แจง",
    store: "คำตอบของคุณถูกบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น", share: "ส่งคำตอบให้อาจารย์โดยไม่ระบุตัวตน",
    shareSub: "ข้อมูลนี้ช่วยให้อาจารย์รู้ว่าควรสอนเรื่องใดเพิ่ม ระบบจะส่งคำตอบ การเปิดคำใบ้ เวลาที่เริ่ม เวลาที่ใช้ และรหัสสุ่มของเบราว์เซอร์นี้ ไม่ส่งชื่อ อีเมล หรือรหัสนักศึกษา และไม่มีผลต่อเกรด", question: (i, n) => `ข้อ ${i} จาก ${n}`,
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

// The interface is Thai. English is parked (ROADMAP.md): its texts in T.en and game.mjs are kept but no longer updated.
const ui = () => "th";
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
  reach();
}
// Wide formulas, tables and rows that scroll sideways can also be reached with the keyboard.
const reach = () => app.querySelectorAll(".katex-display,.scroll,.trail,.nav").forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && !e.querySelector("button")) e.tabIndex = 0; });
const focusHead = () => { const h = $("[tabindex='-1']"); if (h) h.focus({ preventScroll: true }); scrollTo(0, 0); };
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Home */
/** Short names for the menus: a bank without the words "item bank", and the course without a repeated title. */
function names(q) {
  const title = (q.bank && q.title.replace(/^คลังข้อสอบ(ฝึกทำ)?\s*/, "")) || q.title;
  return { title, course: q.course.endsWith(title) ? q.course.slice(0, -title.length).trim() : q.course };
}
const facts = (q, n, u) => [names(q).course, q.bank ? u.inBank(n) : u.q(n), q.minutes ? u.min(q.minutes) : ""].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(" · ");
async function home(message = "") {
  const mine = ++visit;
  quiz = S = null;
  const lang = ui();
  let list = [], failed = false;
  try { const r = await fetch("catalogue.json", { cache: "no-cache" }); if (!r.ok) throw 0; list = await r.json(); } catch { failed = true; }
  if (mine !== visit) return;
  const u = T[lang], courses = [...new Set(list.map(q => q.course))], sorted = courses.flatMap(c => list.filter(q => q.course === c));
  show(`${Game.poster(0, "title", [1, 9, 4, 14], `<div class="words"><h1>${u.head}</h1><p>${u.sub}</p></div>`)}
  <div class="wrap end"><p class="soft" id="not-real">${u.notReal}</p>${list.length ? `<div class="list">${sorted.map((q, n) => {
    const last = store.get("last:" + q.path), z = courses.indexOf(q.course) % 4;
    return `<a class="quiz" href="#${esc(q.path)}"><span class="face" style="--c:${Game.COLOUR[z]}">${Game.monster(n * 5, "", (z + 1) % 4)}</span><span class="say"><b lang="${esc(q.lang)}">${esc(names(q).title)}</b><small>${facts(q, q.count, u)}${last ? ` <em>${u.last} ${last.right}/${last.of}</em>` : ""}</small></span></a>`;
  }).join("")}</div>` : `<h2>${failed ? u.noQuiz : u.none}</h2>`}
  <p class="err" role="alert" style="margin:28px 0 48px">${esc(message && u[message])}</p>
  </div>`, "MCQ practice");
}
/* #teacher: every quiz with its answers, and a quiz file before it is published. Students are not sent here. */
const published = async () => { try { const r = await fetch("teacher.json", { cache: "no-cache" }); return r.ok ? await r.json() : null; } catch { return null; } };
let opened = null;
async function teacher(message = "") {
  const mine = ++visit;
  quiz = S = opened = null;
  const all = await published();
  if (mine !== visit) return;
  const u = T[ui()], w = Teacher.U;
  show(`${Game.poster(2, "strip", [3], `<div class="hud"><button id="home">${u.home}</button></div>`)}<div class="wrap end"><h1 tabindex="-1" style="margin-top:26px">${w.title}</h1><p class="soft">${w.warn}</p>
  <h2>${w.all}</h2>${all?.length ? Teacher.list(all) : `<p>${all ? u.none : u.noQuiz}</p>`}
  <h2>${w.upload}</h2><p>${w.uploadSub}</p><section class="drop"><label for="file"><strong>${u.open}</strong></label><p class="soft">${u.openSub}</p><input id="file" type="file" accept=".json,application/json"><p class="err" role="alert">${esc(message && u[message])}</p></section></div>`, w.title);
  on("#home", () => { location.hash = ""; });
  $("#file").onchange = e => openFile(e.target.files[0]);
  const drop = $(".drop");
  drop.ondragover = e => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove("over"); openFile(e.dataTransfer.files[0]); };
  message ? $(".drop").scrollIntoView() : focusHead();
}
/** All questions of a quiz: one on the site (path), or the opened file. */
async function whole(q, path) {
  const mine = ++visit, all = path ? [] : await published() || [];
  if (mine !== visit) return;
  quiz = S = null;
  const u = T[ui()], w = Teacher.U;
  show(`${Game.poster(2, "strip", [3], `<div class="hud"><button id="home">${w.back}</button></div>`)}<div class="wrap end"><p class="soft" style="margin:24px 0 2px">${esc(q.course)}</p><h1 tabindex="-1" lang="${esc(q.lang)}">${esc(q.title)}</h1>
    <p class="soft">${path ? w.warn : w.local}</p><div class="row"><button class="main" id="try">${w.tryIt}</button><button id="print">${w.print}</button></div>
    ${path ? "" : Teacher.publish()}${Teacher.whole(q, u)}</div>`, q.title);
  Teacher.filter(app);
  if (!path) Teacher.connect(app, opened, all, Teacher.repo(location.hostname, location.pathname));
  on("#home", () => { if (path) location.hash = "teacher"; else teacher(); });
  on("#try", () => { if (path) location.hash = path; else start(q, "file:" + q.revision); });
  on("#print", () => print());
  focusHead();
}
const readable = q => q && q.format === "mcq-practice/1" && Array.isArray(q.labels) && Array.isArray(q.items) && q.items.length > 0 && (!q.bank || Array.isArray(q.topics)) &&
  q.items.every(i => i && typeof i.stem === "string" && Array.isArray(i.options) && i.options.length <= q.labels.length && i.options.filter(o => o && o.correct === true).length === 1);
async function openFile(file) {
  if (!file) return;
  const mine = ++visit;
  let q = null, text = "";
  try { text = await file.text(); q = JSON.parse(text); } catch { /* reported below */ }
  if (mine !== visit) return;
  if (!readable(q)) return teacher("badFile");
  opened = { q, text, name: file.name };
  whole(q);
}

/* Start */
async function route() {
  const path = decodeURIComponent(location.hash.slice(1));
  if (path === "teacher") return teacher();
  const all = path.startsWith("teacher/"), key = all ? path.slice(8) : path;
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(key)) return home();
  const mine = ++visit;
  let q = null;
  try { const r = await fetch(`quizzes/${key}.json`, { cache: "no-cache" }); if (r.ok) q = await r.json(); } catch { /* reported below */ }
  if (mine !== visit) return;
  if (all) return readable(q) ? whole(q, key) : teacher();
  readable(q) ? start(q, key) : home("noQuiz");
}
function start(q, key) {
  quiz = q; quiz.key = key; S = null;
  const u = T[ui()], saved = store.get("run:" + key);
  const old = saved && saved.revision === q.revision && !saved.done ? saved : null;
  const played = store.get("game:" + key), oldGame = played && played.revision === q.revision && !played.done ? played : null;
  const z = Game.zoneOf(q, q.items.length - 1);
  show(`${Game.poster(z, "strip", [2, 7], `<div class="hud"><button id="home">${key.startsWith("file:") ? Teacher.U.back : u.home}</button></div>`)}
    <div class="wrap end"><h1 class="name" tabindex="-1" lang="${esc(q.lang)}">${esc(names(q).title)}</h1><p class="soft">${facts(q, q.items.length, u)}</p>
    ${q.intro ? `<div class="note sol intro"><h2>${u.instructions}</h2><div lang="${esc(q.lang)}">${render(q.intro)}</div></div>` : ""}
    ${old ? `<div class="row"><button class="main" id="resume">${u.resume}</button><span class="soft">${u.unfinished(old.mode === "exam" ? u.exam : u.practice, old.order.filter(i => old.ans[i].tries.length || old.ans[i].shown).length, old.order.length)}</span></div>` : ""}
    ${q.bank ? chooser(q, u) : ""}<div class="modes"><section><div class="art" style="--c:#8ce4ee">${Game.HERO}</div><h2>${u.practice}</h2><button class="${old ? "" : "main"}" id="p">${u.startP}</button><div class="in"><p>${u.practiceSub}</p></div></section>
    <section><div class="art" style="--c:#cdbdff">${Game.PAPER}</div><h2>${u.exam}</h2><button class="${old ? "" : "main"}" id="e">${u.startE}</button><div class="in"><p>${u.examSub}</p>${q.bank || q.minutes ? `<label class="check"><input type="checkbox" id="timed" checked><span id="limit">${q.bank ? "" : u.timed(q.minutes)}</span></label>` : ""}</div></section>
    <section><div class="art" style="--c:#ff9f80">${Game.monster(0, "", 0)}</div><h2>${u.game}</h2><button class="${old || oldGame ? "" : "main"}" id="g">${u.startG}</button><div class="in"><p>${u.gameSub}</p>${xpTotal() ? `<p><b class="badge">${u.heroLevel(Game.levelOf(xpTotal()), xpTotal())}</b></p>` : ""}${oldGame ? `<button class="main" id="gg">${u.goG}</button>` : ""}</div></section></div>
    ${recorded() ? `<div class="share"><label class="check"><input type="checkbox" id="share"${store.get("share") === false ? "" : " checked"}>${u.share}</label><p class="soft">${u.shareSub}</p></div>` : `<p class="soft">${u.store}</p>`}</div>`, q.title);
  if (recorded()) $("#share").onchange = e => store.set("share", e.target.checked);
  on("#home", leave);
  on("#resume", () => { S = old; question(); });
  on("#g", () => game()); on("#gg", () => game(oldGame));
  const set = q.bank ? choose(q, u) : () => q.items.map((_, i) => i).filter(i => !q.items[i].challenge);
  on("#p", () => begin("practice", q.bank ? set() : q.items.map((_, i) => i)));
  on("#e", () => begin("exam", set(true), { timed: $("#timed")?.checked }));
  focusHead();
}
/* The choice of a set from a bank: topics, difficulty, number. It is remembered for the next visit. */
const chosen = key => { const c = store.get("choice:" + key); return { skip: Array.isArray(c?.skip) ? c.skip : [], n: Number(c?.n) || 10, missed: c?.missed === true, challenge: c?.challenge === true }; };
const seen = () => store.get("seen:" + quiz.key) || {};
// Item id -> 1 or 0: was the first answer right, the last time the student met the item in a set?
const firsts = () => store.get("first:" + quiz.key) || {};
/** Items that fit the choice. "Only missed" is ignored once nothing is missed any more. */
const missedOnes = c => { const f = firsts(); return quiz.items.filter(i => f[i.id] === 0 && (c.challenge || !i.challenge)).length; };
/** plain: without challenges, for exam and game. */
function fitting(c, plain = false) {
  const f = firsts(), fit = [...Bank.fits(quiz, c.skip), ...(c.challenge && !plain ? Bank.challenges(quiz, c.skip) : [])];
  return c.missed && missedOnes(c) ? fit.filter(i => f[quiz.items[i].id] === 0) : fit;
}
const offered = c => Bank.nearest(Bank.sizes(Bank.count(quiz, fitting(c))), c.n);
const drawSet = (plain = false) => { const c = chosen(quiz.key); return Bank.draw(quiz, fitting(c, plain), offered(c), seen()); };
/** The boss of a game: a challenge from the chosen topics that has no twin in the set. */
const drawBoss = set => Bank.draw(quiz, Bank.apart(quiz, Bank.challenges(quiz, chosen(quiz.key).skip), set), 1, seen())[0];
function chooser(q, u) {
  const { skip, missed, challenge } = chosen(q.key), f = firsts(), extra = q.items.filter(i => i.challenge), plain = q.items.filter(i => !i.challenge);
  const chip = (group, x, text) => `<label class="chip"><input type="checkbox" name="${group}" value="${esc(x)}"${skip.includes(x) ? "" : " checked"}><span>${esc(text)}</span></label>`;
  const met = plain.filter(i => i.id in f).length, beaten = extra.filter(i => f[i.id] === 1).length;
  const progress = q.items.some(i => i.id in f) ? `<details class="mine"><summary>${u.progress(met, plain.length)}</summary>${q.topics.map(x => {
    const all = plain.filter(i => i.topic === x), r = all.filter(i => f[i.id] === 1).length;
    return all.length ? `<div class="topic"><span lang="${esc(q.lang)}">${esc(x)}</span><b>${u.rightOf(r, all.length)}</b><div><i style="width:${100 * r / all.length}%"></i></div></div>` : "";
  }).join("")}${extra.length ? `<p class="line"><span>${u.challenge}</span><b>${u.rightOf(beaten, extra.length)}</b></p>` : ""}<p class="soft">${u.progressSub}</p></details>` : "";
  return `${progress}<h2 class="pick-head">${u.pick}</h2><div class="pick">
    <div class="chips" id="missedbox"><label class="chip"><input type="checkbox" id="missed"${missed ? " checked" : ""}><span></span></label></div>
    <fieldset><legend>${u.pickTopics}</legend><details id="topics"${q.topics.every(x => skip.includes(x)) ? " open" : ""}><summary><b></b> <span class="change">${u.change}</span><span class="fold">${u.fold}</span></summary><div class="chips" lang="${esc(q.lang)}">${q.topics.map(x => chip("topic", x, x)).join("")}</div></details></fieldset>
    <fieldset><legend>${u.pickLevels}</legend><div class="chips">${Bank.LEVELS.map(x => chip("level", x, u.level[x])).join("")}</div>${extra.length ? `<div class="chips extra"><label class="chip"><input type="checkbox" id="challenge"${challenge ? " checked" : ""}><span>${u.withChallenges(extra.length)}</span></label></div><p class="soft">${u.challengeSub}</p>` : ""}</fieldset>
    <fieldset><legend>${u.pickCount}</legend><div class="chips" id="sizes"></div></fieldset>
    <p id="found" role="status"></p></div><h2 class="pick-head">${u.way}</h2>`;
}
/** Connects the chooser. Returns a function that gives the drawn set. */
function choose(q, u) {
  let set = [], paper = [], built = "";
  const refresh = () => {
    const c = chosen(q.key), fit = fitting(c), max = Bank.count(q, fit), offer = Bank.sizes(max), n = offered(c), old = seen(), wrong = missedOnes(c), only = c.missed && wrong > 0;
    $("#missedbox").hidden = !wrong;
    $("#missedbox span").textContent = u.onlyMissed(wrong);
    const topicsOn = q.topics.filter(x => !c.skip.includes(x)).length;
    $("#topics summary b").textContent = u.topicsOn(topicsOn, q.topics.length);
    $("#topics").classList.toggle("none", !topicsOn);
    // A difficulty without items in the chosen topics cannot be chosen.
    const topical = Bank.fits(q, c.skip.filter(x => !Bank.LEVELS.includes(x)));
    app.querySelectorAll("[name=level]").forEach(e => { e.disabled = topical.length > 0 && !topical.some(i => q.items[i].difficulty === e.value); });
    $("#sizes").parentElement.hidden = !max;
    const html = offer.map(x => `<label class="chip"><input type="radio" name="size" value="${x}"><span>${x}</span></label>`).join("");
    if (html !== built) { $("#sizes").innerHTML = built = html; app.querySelectorAll("[name=size]").forEach(e => { e.onchange = () => keep({ n: +e.value }); }); }
    app.querySelectorAll("[name=size]").forEach(e => { e.checked = +e.value === n; });
    set = drawSet(); paper = c.challenge ? drawSet(true) : set;
    $("#found").textContent = only && max ? u.missedFound(max) : max ? u.found(max, Bank.count(q, fit.filter(i => !old[q.items[i].id]))) : only && fitting({ ...c, missed: false }).length ? u.noMissed : u.noFit;
    $("#found").classList.toggle("err", !max);
    $("#limit").textContent = u.timed(Bank.minutes(q, paper));
    $("#p").disabled = !set.length;
    ["#e", "#g"].forEach(b => { $(b).disabled = !paper.length; });
  };
  const keep = change => { store.set("choice:" + q.key, { ...chosen(q.key), ...change }); refresh(); };
  app.querySelectorAll("[name=topic],[name=level]").forEach(e => {
    e.onchange = () => { const skip = chosen(q.key).skip.filter(x => x !== e.value); keep({ skip: e.checked ? skip : [...skip, e.value] }); };
  });
  $("#missed").onchange = e => keep({ missed: e.target.checked });
  if ($("#challenge")) $("#challenge").onchange = e => keep({ challenge: e.target.checked });
  refresh();
  return plain => plain ? paper : set;
}
function leave() { if (quiz?.key.startsWith("file:")) whole(opened.q); else if (location.hash) location.hash = ""; else home(); }
function begin(mode, all, { timed = false, redo = false } = {}) {
  S = {
    id: code(), spent: 0, revision: quiz.revision, mode, redo, order: quiz.shuffle_items && !quiz.bank ? shuffled(all) : all, pos: 0, started: Date.now(),
    deadline: timed ? Date.now() + (quiz.bank ? Bank.minutes(quiz, all) : quiz.minutes) * 60000 : null, done: false,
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
  if (!quiz.bank) return;
  // An item counts as seen once it was answered, or shown in the review of a finished set.
  const old = seen(), now = S.order.filter(i => (S.done || S.ans[i].tries.length || S.ans[i].shown) && !(old[quiz.items[i].id] >= S.started));
  if (now.length) store.set("seen:" + quiz.key, { ...old, ...Object.fromEntries(now.map(i => [quiz.items[i].id, Date.now()])) });
  // A redo comes right after the solution, so it does not clear a miss. An exam answer counts once it is submitted.
  if (S.redo || S.mode === "exam" && !S.done) return;
  const f = firsts(), news = S.order.filter(i => S.ans[i].tries.length || S.ans[i].shown || S.mode === "exam").filter(i => f[quiz.items[i].id] !== +firstRight(i));
  if (news.length) store.set("first:" + quiz.key, { ...f, ...Object.fromEntries(news.map(i => [quiz.items[i].id, +firstRight(i)])) });
}
const recorded = () => recording && !quiz.key.startsWith("file:");
function report() {
  if (!S || !recorded() || store.get("share") === false) return;
  S.id ||= code();
  send(quiz, S);
  store.set(runKey(), S);
}
function pause() { if (S && since !== null) { S.left = Date.now(); save(); since = null; report(); } }

/* Experience is kept for each quiz as item id -> points, so a question never gives more than its full points; a better result later adds the difference. The level adds up all quizzes;
   a file on the page for teachers counts alone. It stays on this device. */
const earned = key => store.get("xp:" + key) || {};
function xpTotal() {
  let keys = [quiz.key];
  if (!quiz.key.startsWith("file:")) try { keys = Object.keys(localStorage).filter(k => k.startsWith("mcqp:xp:") && !k.startsWith("mcqp:xp:file:")).map(k => k.slice(8)); } catch { /* no storage */ }
  return keys.reduce((s, k) => s + Object.values(earned(k)).reduce((a, x) => a + (Number(x) || 0), 0), 0);
}
function earn(i, points) {
  const got = earned(quiz.key), id = quiz.items[i].id;
  const more = points - (Number(got[id]) || 0);
  if (more <= 0) return 0;
  store.set("xp:" + quiz.key, { ...got, [id]: points });
  return more;
}

/* Game mode uses the same saved state, time and recording as the other modes. */
function game(old) {
  if (old) { S = old; since = Date.now(); }
  Game.open({
    app, quiz, drawSet: quiz.bank ? () => drawSet(true) : null, drawBoss: quiz.bank ? drawBoss : null, xp: xpTotal, earn, lang: ui(), sound: store.get("sound") === true, setSound: v => store.set("sound", v),
    show: html => { show(html, quiz.title, true); Comment.connect(app, quiz, "game"); }, tell: i => recorded() ? Comment.tell(i) : "", feedback: () => recorded() ? Comment.feedback() : "",
    create: state => { S = { id: code(), spent: 0, revision: quiz.revision, mode: "game", redo: false, started: Date.now(), deadline: null, done: false, ...state }; since = Date.now(); save(); return S; },
    save,
    done: () => {
      S.done = true; save(); since = null; report();
      if (quiz.bank || S.order.length === quiz.items.length) store.set("last:" + quiz.key, score());
    },
    exit: () => { pause(); start(quiz, quiz.key); }
  }, old);
}

/* Questions. tries holds option numbers in the order chosen; an exam keeps only the current choice. */
const keyOf = i => quiz.items[i].options.findIndex(o => o.correct);
const solved = i => S.ans[i].tries.includes(keyOf(i));
const firstRight = i => S.ans[i].tries[0] === keyOf(i);
/** Challenges are counted apart, unless the set has nothing else. */
const isExtra = i => !!quiz.items[i].challenge;
const counted = () => { const plain = S.order.filter(i => !isExtra(i)); return plain.length ? plain : S.order; };
const score = () => ({ right: counted().filter(firstRight).length, of: counted().length });
const badge = i => isExtra(i) ? ` <b class="badge">${t.challenge}</b>` : "";
const closed = i => solved(i) || S.ans[i].shown;
const label = (i, k) => quiz.labels[S.ans[i].opts.indexOf(k)];

function options(i, state) {
  const a = S.ans[i];
  return a.opts.map(k => {
    const [cls, tag, off, checked] = state(k);
    return `<label class="opt ${cls}${off ? " lock" : ""}"><input type="radio" name="o" value="${k}"${off ? " disabled" : ""}${checked ? " checked" : ""}><i>${esc(label(i, k))}</i><div lang="${esc(quiz.lang)}">${render(quiz.items[i].options[k].text, true)}</div>${tag ? `<em class="mark" role="img" aria-label="${tag}">${cls === "good" ? "✓" : "✗"}</em>` : ""}</label>`;
  }).join("");
}
function bar(extra) { return `<div class="bar"><div class="wrap"><button class="link" id="leave">${t.leave}</button><b>${esc(quiz.title)}</b>${extra}</div></div>`; }

function question(keepScroll = false) {
  t = T[ui()];
  if (S.deadline && Date.now() >= S.deadline) return finish(true);
  const i = S.order[S.pos], it = quiz.items[i], a = S.ans[i], exam = S.mode === "exam", key = keyOf(i), last = S.pos === S.order.length - 1;
  const lastTry = a.tries.at(-1), end = !exam && closed(i);
  picked = null;
  delete S.left;
  since ??= Date.now();
  const opts = options(i, k => exam ? ["", "", false, k === a.tries[0]]
    : k === key && end ? ["good", t.correct, true, false] : a.tries.includes(k) ? ["bad", t.triedTag, true, false] : ["", "", end, false]);
  let note = "";
  if (!exam && a.tries.length) {
    const ok = lastTry === key;
    note = `<div class="note pal ${ok ? "good" : "bad"}">${ok ? Game.HERO : Game.monster(i, "", Game.zoneOf(quiz, i))}<div><h2>${ok ? t.right : `${t.wrong} (${esc(label(i, lastTry))})`}</h2><div lang="${esc(quiz.lang)}">${render(it.options[lastTry].feedback)}</div>${end ? "" : `<p class="soft" style="margin-top:8px">${t.tryAgain}</p>`}</div></div>`;
  }
  if (end) note += `<div class="note sol"><h2>${t.solution}</h2><div lang="${esc(quiz.lang)}">${render(it.solution)}</div></div>`;
  const nav = S.order.map((j, n) => {
    const b = S.ans[j], c = exam ? (b.tries.length ? "set" : "") : !closed(j) ? "" : firstRight(j) ? "good" : "bad";
    const say = c === "good" ? t.right : c === "bad" ? t.wrong : c ? t.answered : t.noQ;
    return `<button class="${c}" data-n="${n}"${n === S.pos ? ' aria-current="step"' : ""} aria-label="${t.question(n + 1, S.order.length)}, ${say}">${n + 1}</button>`;
  }).join("");
  show(`${bar(S.deadline ? `<span class="clock" role="timer" aria-label="${t.time}"></span>` : `<button class="link" id="end">${exam ? t.submit : t.finish}</button>`)}
    <div class="nav">${nav}</div><div class="wrap end">
    <h1 class="soft" id="where" tabindex="-1">${t.question(S.pos + 1, S.order.length)}${it.topic ? " · " + esc(it.topic) : ""}${badge(i)}</h1>
    <form><fieldset><legend class="stem" lang="${esc(quiz.lang)}">${render(it.stem)}</legend>${opts}</fieldset></form>
    ${!exam && !end && it.hint ? a.hint ? `<div class="note hint"><h2 tabindex="-1" id="hinted">${t.hint}</h2><div lang="${esc(quiz.lang)}">${render(it.hint)}</div></div>` : `<div class="row"><button id="hint">${t.showHint}</button></div>` : ""}
    <div id="note" aria-live="polite"></div>
    ${exam || end ? "" : `<div class="row"><button class="main" id="check" disabled>${t.check}</button><button class="link" id="show">${a.tries.length ? t.show : t.dunno}</button></div>`}
    <div class="row">${S.pos ? `<button id="prev">${t.prev}</button>` : ""}${last ? `<button class="${exam || end ? "main" : ""}" id="fin">${exam ? t.submit : t.finish}</button>` : `<button class="${exam || end ? "main" : ""}" id="next">${t.next}</button>`}</div>${end && recorded() ? Comment.tell(i) : ""}</div>`, quiz.title);
  Comment.connect(app, quiz, S.mode);
  $("#note").innerHTML = note;
  reach();
  const row = $(".nav"), here = $("[aria-current]", row);
  row.scrollLeft = here.offsetLeft - row.offsetLeft - (row.clientWidth - here.offsetWidth) / 2;
  $("form").onsubmit = e => e.preventDefault();
  $("form").onchange = e => {
    picked = +e.target.value;
    if (exam) { a.tries = [picked]; save(); $(`.nav [data-n="${S.pos}"]`).classList.add("set"); } else $("#check").disabled = false;
  };
  on("#check", () => { a.tries.push(picked); save(); question(true); });
  on("#hint", () => { const keep = picked; a.hint = a.tries.length + 1; save(); question(true); if (keep !== null) { const r = $(`[name=o][value="${keep}"]`); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); } $("#hinted").focus({ preventScroll: true }); $("#hinted").scrollIntoView({ block: "nearest" }); });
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
  // Time ran out more than 10 minutes after the page was left: the student gave up, and the record says so. A phone may sleep for a while during work on paper.
  if (late && S.left && S.deadline - S.left > 600000) S.away = true;
  S.done = true; S.finished = Date.now(); save(); since = null; report();
  const { right, of } = score(), exam = S.mode === "exam", extra = S.order.filter(isExtra), apart = extra.length > 0 && extra.length < S.order.length;
  if (!S.redo) store.set("last:" + quiz.key, { right, of });
  const later = exam ? 0 : S.order.filter(i => !firstRight(i) && solved(i)).length, missed = S.order.filter(i => !firstRight(i));
  const bars = (title, name, list) => list.length ? `<h2>${title}</h2>${list.map(([x, say]) => {
    const g = counted().filter(i => quiz.items[i][name] === x), r = g.filter(firstRight).length;
    return `<div class="topic"><span>${esc(say)}</span><b>${r}/${g.length}</b><div><i style="width:${100 * r / g.length}%"></i></div></div>`;
  }).join("")}` : "";
  const has = name => [...new Set(S.order.filter(i => !isExtra(i)).map(i => quiz.items[i][name]).filter(Boolean))];
  const topics = quiz.bank ? quiz.topics.filter(x => has("topic").includes(x)) : has("topic");
  show(`${Game.poster(3, "strip", missed.length ? [6, 11] : [6, 11, 4, 9], `<div class="hud"><button id="leave">${t.home}</button></div>`)}<div class="wrap end"><h1 tabindex="-1" style="margin-top:26px">${S.redo ? t.redoResult : t.result}</h1>${late ? `<p class="err">${t.timeUp}</p>` : ""}
    <div class="score"><strong>${right}/${of}</strong><span>${exam ? t.correctN : t.firstTry} (${Math.round(100 * right / of)}%)</span></div>
    ${apart ? `<p class="line" id="extra"><span>${t.challenge}</span><b>${extra.filter(firstRight).length}/${extra.length}</b></p>` : ""}
    <p>${missed.length ? "" : t.all}${later ? t.later(later) : ""}</p>
    <div class="row">${missed.length ? `<button class="main" id="redo">${t.redo(missed.length)}</button>` : ""}<button id="again">${quiz.bank ? t.newSet : t.again}</button></div>
    ${bars(t.topics, "topic", topics.map(x => [x, x]))}${quiz.bank ? bars(t.levels, "difficulty", Bank.LEVELS.filter(x => has("difficulty").includes(x)).map(x => [x, t.level[x]])) : ""}
    <h2>${t.review}</h2>${S.order.map((i, n) => {
      const it = quiz.items[i], a = S.ans[i], first = a.tries[0], key = keyOf(i), ok = first === key;
      return `<details${ok ? "" : " open"}><summary>${t.question(n + 1, S.order.length)}${badge(i)}: <span class="${ok ? "good" : "bad"}">${ok ? t.right : first === undefined ? t.blank : t.wrong}</span></summary>
        <div class="stem" lang="${esc(quiz.lang)}">${render(it.stem)}</div>${options(i, k => k === key ? ["good", ok ? t.youRight : t.correct, true, false] : k === first ? ["bad", t.yours, true, false] : ["", "", true, false]).replaceAll('name="o"', `name="r${n}"`)}
        ${!ok && first !== undefined ? `<div class="note bad" lang="${esc(quiz.lang)}">${render(it.options[first].feedback)}</div>` : ""}<div class="note sol"><h2>${t.solution}</h2><div lang="${esc(quiz.lang)}">${render(it.solution)}</div></div>${recorded() ? Comment.tell(i) : ""}</details>`;
    }).join("")}${recorded() ? Comment.feedback() : ""}</div>`, quiz.title);
  Comment.connect(app, quiz, S.redo ? "redo" : S.mode);
  on("#leave", leave);
  on("#again", () => start(quiz, quiz.key));
  on("#redo", () => begin("practice", missed, { redo: true }));
  focusHead();
}

addEventListener("hashchange", () => { pause(); route(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); else if (S && !S.done) { since = Date.now(); if (!S.deadline || since < S.deadline) delete S.left; } });
addEventListener("pagehide", pause);
flush();
route();
