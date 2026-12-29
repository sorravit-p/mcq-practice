// Two small forms: a problem with one question, and how the site is to use. Comments are sent without the browser code, so they cannot be joined with answers.
import { esc } from "./render.mjs";
import { comments, sendComment } from "./record.mjs";

const PRIVATE = "ส่งแบบไม่ระบุตัวตน จึงตอบกลับไม่ได้ อย่าใส่ชื่อหรือข้อมูลส่วนตัว";
const U = {
  open: "แจ้งข้อผิดพลาดของข้อนี้", scope: "ใช้แจ้งเมื่อข้อนี้มีสิ่งที่ผิดหรืออ่านไม่ออก ไม่ใช่ช่องสำหรับถามวิธีทำ", what: "พบปัญหาอะไร", site: "การใช้งานเว็บนี้มีอะไรที่ยากหรือสับสนไหม",
  siteSub: "เขียนเฉพาะเรื่องการใช้งาน เช่น ปุ่ม ตัวหนังสือ โหมดต่าง ๆ หรือสิ่งที่หาไม่พบ ถ้าโจทย์หรือเฉลยผิด ให้กด “แจ้งข้อผิดพลาดของข้อนี้” ใต้ข้อนั้นแทน", siteLabel: "สิ่งที่ยากหรือสับสน", siteEg: "เช่น หาปุ่มดูเฉลยไม่เจอในโหมดเกม",
  send: "ส่ง", cancel: "ยกเลิก", sending: "กำลังส่ง…", sent: "ส่งแล้ว ขอบคุณที่ช่วยแจ้ง", failed: "ส่งไม่ได้ โปรดตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง"
};
/** Kinds of problem: the name that is sent, what the student reads, the question for the optional details, an example. */
const KINDS = [
  ["answer", "เฉลยหรือคำตอบที่ถูกน่าจะผิด", "คำตอบที่ถูกควรเป็นอะไร", "เช่น ได้ 12 เพราะมี 6 พจน์ ไม่ใช่ 5 พจน์"],
  ["wording", "โจทย์หรือตัวเลือกไม่ชัดเจน", "คำหรือประโยคใดไม่ชัดเจน", "เช่น ไม่บอกว่า n เริ่มจาก 0 หรือ 1"],
  ["explanation", "คำอธิบายไม่ตรงกับข้อนี้", "ส่วนใดไม่ตรง", "เช่น คำอธิบายพูดถึงตัวเลขที่ไม่มีในโจทย์"],
  ["display", "สูตร รูป หรือตัวหนังสือแสดงผิด", "ส่วนใดแสดงผิด และใช้อุปกรณ์อะไร", "เช่น สูตรในตัวเลือก ข ถูกตัดบนมือถือ"]
];
const done = new Set();   // sent since the page was opened
const place = (quiz, item) => quiz.key + " " + quiz.revision + " " + (item?.id || "");

/** One line of text under a question. It opens the form only when pressed. */
export const tell = i => comments ? `<div class="tell" data-tell="${i}"></div>` : "";
export const feedback = () => comments ? `<section class="tell whole-site" data-tell="site"></section>` : "";

/** Fills every place that tell() and feedback() left in the page. */
export function connect(root, quiz, mode) {
  root.querySelectorAll("[data-tell]").forEach(box => { const i = box.dataset.tell; i === "site" ? form(box, quiz, null, mode) : closed(box, quiz, quiz.items[+i], mode); });
}
function closed(box, quiz, item, mode, focus = false) {
  if (done.has(place(quiz, item))) { box.innerHTML = `<p class="told" role="status" tabindex="-1">${U.sent}</p>`; if (focus) box.firstChild.focus({ preventScroll: true }); return; }
  box.innerHTML = `<button type="button" class="tellme">${U.open}</button>`;
  box.firstChild.onclick = () => form(box, quiz, item, mode);
  if (focus) box.firstChild.focus({ preventScroll: true });
}
function form(box, quiz, item, mode) {
  if (!item && done.has(place(quiz))) return closed(box, quiz, null, mode);
  const max = item ? 200 : 500, name = "why" + box.dataset.tell;
  box.innerHTML = item ? `<div class="ask"><fieldset><legend>${U.what}</legend><p>${U.scope}</p>${KINDS.map(([k, say]) => `<label><input type="radio" name="${name}" value="${k}">${say}</label>`).join("")}</fieldset>
      <div class="more-on" hidden><label><span></span> (ไม่บังคับ)<textarea rows="2" maxlength="${max}"></textarea></label><p>${PRIVATE}</p></div>
      <div class="do"><button type="button" class="send" disabled>${U.send}</button><button type="button" class="tellme">${U.cancel}</button></div><p class="told" role="status"></p></div>`
    : `<div class="ask"><h2>${U.site}</h2><p>${U.siteSub}</p><label>${U.siteLabel}<textarea rows="3" maxlength="${max}" placeholder="${esc(U.siteEg)}"></textarea></label><p>${PRIVATE}</p>
      <div class="do"><button type="button" class="send" disabled>${U.send}</button></div><p class="told" role="status"></p></div>`;
  const $ = s => box.querySelector(s), text = $("textarea"), send = $(".send"), say = $(".told");
  if (item) {
    box.querySelectorAll("[type=radio]").forEach(r => { r.onchange = () => {
      const [, , ask, eg] = KINDS.find(k => k[0] === r.value);
      $(".more-on").hidden = false; $(".more-on span").textContent = ask; text.placeholder = eg; send.disabled = false;
    }; });
    $(".tellme").onclick = () => closed(box, quiz, item, mode, true);
    $("[type=radio]").focus({ preventScroll: true });
    box.scrollIntoView({ block: "nearest" });
  } else text.oninput = () => { send.disabled = text.value.trim().length < 3; };
  send.onclick = async () => {
    send.disabled = text.readOnly = true; say.textContent = U.sending;
    const ok = await sendComment({ v: 1, kind: "comment", quiz: quiz.key, revision: quiz.revision, mode, item: item?.id || "", rev: item?.rev || "", problem: item ? $("[type=radio]:checked").value : "site", text: text.value.trim() });
    if (ok) { done.add(place(quiz, item)); if (box.isConnected) closed(box, quiz, item, mode, true); }
    else { send.disabled = text.readOnly = false; say.textContent = U.failed; }
  };
}
