// The page for teachers (#teacher): every question of a quiz with its answers, and opening and publishing a quiz file. HTML and checks only; app.mjs connects them.
import { render, esc } from "./render.mjs";
import { LEVELS } from "./bank.mjs";

export const U = {
  title: "หน้าสำหรับอาจารย์", warn: "หน้านี้แสดงเฉลยทุกข้อ ไม่มีลิงก์จากหน้าแรก แต่ทุกคนที่มีลิงก์เปิดได้", all: "ข้อสอบทั้งหมดบนเว็บ", hidden: "ไม่แสดงในหน้าแรก", n: n => `${n} ข้อ`,
  upload: "เพิ่มหรืออัปเดตชุดข้อสอบ", uploadSub: "เริ่มจากเปิดไฟล์เพื่อตรวจทุกข้อก่อน เมื่อพร้อมแล้วจึงเผยแพร่", back: "หน้าสำหรับอาจารย์",
  tryIt: "ลองทำแบบนักเรียน", print: "พิมพ์หรือบันทึกเป็น PDF", topics: "หัวข้อ", levels: "ระดับความยาก", answers: "แสดงเฉลยและคำอธิบาย", shown: (n, of) => `แสดง ${n} จาก ${of} ข้อ`, min: n => `${n} นาที`,
  local: "ไฟล์นี้เปิดอยู่ในเครื่องของคุณเท่านั้น ยังไม่ได้เผยแพร่",
  publish: "เผยแพร่ไฟล์นี้", public: "ทุกคนจะเห็นข้อสอบและเฉลยได้ และประวัติไฟล์จะยังอยู่แม้ลบภายหลัง อย่าใช้ข้อสอบที่จะใช้สอบจริง",
  folder: "ชื่อโฟลเดอร์ของวิชา", file: "ชื่อไฟล์", slug: "ใช้ตัวอักษรอังกฤษพิมพ์เล็ก ตัวเลข และขีดกลางเท่านั้น เช่น calculus-1", isNew: "จะเพิ่มเป็นชุดใหม่", replaces: x => `จะแทนที่ชุดที่มีอยู่: ${x}`,
  copy: "1. คัดลอกเนื้อหาไฟล์", copied: "คัดลอกแล้ว", noCopy: "คัดลอกไม่ได้ โปรดเปิดไฟล์ด้วยโปรแกรมแก้ไขข้อความ แล้วคัดลอกทั้งหมด", github: "2. เปิดหน้าแก้ไขบน GitHub",
  steps: "3. ใน GitHub ให้ลบเนื้อหาเดิมถ้ามี วางเนื้อหาที่คัดลอก แล้วกด Commit changes ต้องเข้าสู่ระบบด้วยบัญชีที่แก้ไขเว็บนี้ได้", after: "ระบบจะตรวจไฟล์ก่อนเผยแพร่ ใช้เวลาไม่กี่นาที ถ้าไฟล์มีข้อผิดพลาด เว็บเดิมจะยังอยู่ และหน้า Actions บน GitHub จะบอกสาเหตุ", noRepo: "เผยแพร่ได้จากเว็บที่อยู่บน github.io เท่านั้น"
};

/** The GitHub repository behind a github.io address, or "" elsewhere. */
export const repo = (host, path) => { const o = /^([a-z0-9-]+)\.github\.io$/i.exec(host), r = path.split("/")[1]; return o && /^[\w.-]+$/.test(r || "") ? `https://github.com/${o[1]}/${r}` : ""; };
export const slug = x => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x) && x.length <= 60;
/** GitHub's own editor: a new file, or the one that is there already. Only people who may change the repository can save. */
export const editor = (base, path, exists) => exists ? `${base}/edit/main/quizzes/${path}.json` : `${base}/new/main?filename=${encodeURIComponent(`quizzes/${path}.json`)}`;

export const list = quizzes => [...new Set(quizzes.map(q => q.course))].map(c => `<h3>${esc(c)}</h3><ul class="banks">${quizzes.filter(q => q.course === c).map(q =>
  `<li><a href="#teacher/${esc(q.path)}" lang="${esc(q.lang)}">${esc(q.title)}</a> <span class="soft">${U.n(q.count)}${q.hidden ? ` · ${U.hidden}` : ""}</span></li>`).join("")}</ul>`).join("");

const kind = i => i.challenge ? "challenge" : LEVELS.includes(i.difficulty) ? i.difficulty : "";
const item = (q, i, n, t) => {
  const k = kind(i);
  return `<article class="item" data-topic="${esc(i.topic)}" data-level="${k}"><h3>${n + 1}. <code>${esc(i.id)}</code> <small>${[k === "challenge" ? t.challenge : t.level[k], Number(i.minutes) ? U.min(Number(i.minutes)) : ""].filter(Boolean).join(" · ")}</small></h3>
  <div class="stem">${render(i.stem)}</div><ol>${i.options.map((o, m) => `<li class="${o.correct === true ? "key" : ""}"><b>${esc(q.labels[m])}</b><div>${render(o.text)}</div>${o.correct === true ? `<span class="tick ans" role="img" aria-label="${t.correct}">✓</span>` : ""}${o.feedback ? `<div class="why ans">${render(o.feedback)}</div>` : ""}</li>`).join("")}</ol>
  ${i.hint ? `<div class="more ans"><b>${t.hint}</b>${render(i.hint)}</div>` : ""}<div class="more ans"><b>${t.solution}</b>${render(i.solution)}</div></article>`;
};

/** Every question, by topic. t: the texts of the student page. */
export function whole(q, t) {
  const topics = [...new Set([...(q.topics || []), ...q.items.map(i => i.topic)])].filter(x => q.items.some(i => i.topic === x)), levels = [...LEVELS, "challenge"].filter(x => q.items.some(i => kind(i) === x));
  const chip = (group, x, text) => `<label class="chip"><input type="checkbox" name="${group}" value="${esc(x)}" checked><span>${esc(text)}</span></label>`;
  let n = 0;
  return `<div class="pick filter">${topics.length > 1 ? `<fieldset><legend>${U.topics}</legend><div class="chips" lang="${esc(q.lang)}">${topics.map(x => chip("t", x ?? "undefined", x ?? "-")).join("")}</div></fieldset>` : ""}
    ${levels.length > 1 ? `<fieldset><legend>${U.levels}</legend><div class="chips">${levels.map(x => chip("l", x, x === "challenge" ? t.challenge : t.level[x])).join("")}</div></fieldset>` : ""}
    <label class="check"><input type="checkbox" id="answers" checked>${U.answers}</label><p id="shown" role="status"></p></div>
    <div class="whole" lang="${esc(q.lang)}">${topics.map(x => `<section><h2>${esc(x ?? "-")}</h2>${q.items.filter(i => i.topic === x).map(i => item(q, i, n++, t)).join("")}</section>`).join("")}</div>`;
}

/** Connects the filters of whole(). */
export function filter(root) {
  const items = [...root.querySelectorAll(".item")], boxes = [...root.querySelectorAll("[name=t],[name=l]")];
  const apply = () => {
    const off = name => boxes.filter(b => b.name === name && !b.checked).map(b => b.value), t = off("t"), l = off("l");
    items.forEach(e => { e.hidden = t.includes(e.dataset.topic) || l.includes(e.dataset.level); });
    root.querySelectorAll(".whole section").forEach(s => { s.hidden = !s.querySelector(".item:not([hidden])"); });
    root.querySelector("#shown").textContent = U.shown(items.filter(e => !e.hidden).length, items.length);
  };
  boxes.forEach(b => { b.onchange = apply; });
  root.querySelector("#answers").onchange = e => root.querySelector(".whole").classList.toggle("bare", !e.target.checked);
  apply();
}

export const publish = () => `<details class="publish"><summary>${U.publish}</summary><p class="err">${U.public}</p>
  <div class="names"><label>${U.folder}<input id="folder" maxlength="60" autocapitalize="none" autocomplete="off" spellcheck="false"></label><label>${U.file}<input id="name" maxlength="60" autocapitalize="none" autocomplete="off" spellcheck="false"></label></div>
  <p id="place" role="status"></p><div class="row"><button id="copy">${U.copy}</button><a class="button" id="github" target="_blank" rel="noopener">${U.github}</a></div><p id="copied" role="status"></p><p>${U.steps}</p><p class="soft">${U.after}</p></details>`;

/** Connects publish(). file: { q, text, name }; quizzes: what is on the site now. */
export function connect(root, file, quizzes, base) {
  const $ = id => root.querySelector("#" + id), same = quizzes.find(x => x.course === file.q.course && x.title === file.q.title), own = file.name.replace(/\.json$/i, "");
  [$("folder").value, $("name").value] = same ? same.path.split("/") : ["", slug(own) ? own : "bank"];
  const check = () => {
    const parts = [$("folder").value.trim(), $("name").value.trim()], ok = parts.every(slug), path = parts.join("/"), there = quizzes.find(x => x.path === path);
    $("place").textContent = !base ? U.noRepo : !ok ? U.slug : there ? U.replaces(there.title) : U.isNew;
    if (ok && base) $("github").href = editor(base, path, !!there); else $("github").removeAttribute("href");
  };
  $("folder").oninput = $("name").oninput = check;
  $("copy").onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(file.text); } catch { ok = false; } if ($("copied")) $("copied").textContent = ok ? U.copied : U.noCopy; };
  check();
}
