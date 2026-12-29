// Game mode: every question is a monster, and every wrong option is one of its tricks.
// Hard items are mini-bosses (one for every five items). A challenge may appear as the boss after the hunt; the student may decline.
// First answers count as in practice. A missed monster returns two questions later. No timer and no game over.
import { render, esc } from "./render.mjs";

const W = {
  th: { name: "ล่ามอนสเตอร์ตัวหลอก", rule: "มอนสเตอร์แต่ละตัวซ่อนความเข้าใจผิดไว้ ตอบให้ถูกเพื่อจับมันลงสมุดสติกเกอร์ ถ้าพลาด มันจะหนีไปแล้วกลับมาใหม่", short: "ล่าสั้น 5 ตัว", all: n => `ล่าทั้งหมด ${n} ตัว`, note: "ไม่จับเวลา ไม่มีแพ้ สติกเกอร์ทองได้จากการตอบถูกครั้งแรก",
    quit: "เลิกล่า", back: "กลับมาแล้ว!", help: "ไม่ทราบ ขอดูเฉลย", eraser: n => `ใช้ยางลบ (${n})`, gold: "จับได้แล้ว! สติกเกอร์ทอง", silver: "จับได้แล้ว! สติกเกอร์เงิน", ran: n => `${n}หลอกคุณสำเร็จ แล้วหนีไป`, trick: "กลลวงของมัน", again: "มันจะกลับมาอีกครั้ง คราวนี้คุณรู้ทันแล้ว", helped: n => `${n}แอบหนีไประหว่างที่คุณดูเฉลย`, sol: "วิธีทำ", seeSol: "ดูวิธีทำ", next: "ไปต่อ", end: "เปิดสมุดสติกเกอร์", won: "ได้ยางลบ 1 ก้อน! ใช้ลบตัวเลือกผิดเมื่อมอนสเตอร์กลับมา", streak: "จับทองติดกัน", album: "สมุดสติกเกอร์ของคุณ", first: "จับได้ตั้งแต่ครั้งแรก", tricks: "กลลวงที่หลอกคุณได้", none: "ไม่มีตัวไหนหลอกคุณได้เลย", more: "ล่าอีกรอบ", home: "กลับไปหน้าข้อสอบ", leave: "กลับ", g: "ทอง", s: "เงิน", sound: "เสียง", on: "เปิด", off: "ปิด", tries: n => `พลาด ${n} ครั้ง`, caught: "จับแล้ว", wait: "ยังไม่จับ",
    mini: "มินิบอส", boss: "บอส", bossIn: "บอสปรากฏตัว!", bossSay: "บอสคือข้อท้าทายที่ต้องคิดต่อจากที่เรียน ดูจุดอ่อนของมันได้ และถ้าแพ้ คะแนนที่ล่ามาก็ไม่ลด", fight: "สู้กับบอส", flee: "ไว้คราวหน้า", bossGold: "ชนะบอสตั้งแต่ครั้งแรก!", bossSilver: "ชนะบอสแล้ว!", bossRan: n => `${n}ยังไม่แพ้`, rematch: "ตอนนี้คุณรู้กลลวงของมันแล้ว สู้อีกครั้งได้เลย หรือไว้คราวหน้าก็ได้", refight: "สู้อีกครั้ง", bossWait: "ยังไม่ชนะ", hint: "คำใบ้", showHint: "ดูคำใบ้", weak: "จุดอ่อนของบอส", showWeak: "ดูจุดอ่อน",
    level: "เลเวล", xp: "EXP", gain: n => `+${n} EXP`, had: "เคยได้ EXP จากข้อนี้แล้ว", up: (n, r) => `เลเวลอัป! เลเวล ${n} ${r}`, hunt: n => `ได้ ${n} EXP จากการล่ารอบนี้`, xpNote: "ตอบถูกครั้งแรกได้ EXP เต็ม จับได้ตอนมันกลับมาก็ได้บางส่วน",
    ranks: ["ดินสอฝึกหัด", "นักล่ามือใหม่", "นักจับกลลวง", "นักสืบตัวหลอก", "ผู้พิชิตมินิบอส", "อัศวินไส้ดินสอ", "จอมยุทธ์สมการ", "ราชาแห่งการล่า", "ตำนานตัวหลอก"],
    bossNote: "ข้อยากเป็นมินิบอส และอาจมีบอสรออยู่ตอนจบ" },
  en: { name: "Mistake Monsters", rule: "Every monster hides a common mistake. Answer correctly to catch it in your sticker book. If it fools you, it runs away and comes back.", short: "Quick hunt: 5", all: n => `Hunt all ${n}`, note: "No timer and no game over. Gold stickers are for first answers.",
    quit: "Stop", back: "It's back!", help: "I don't know, show me", eraser: n => `Use eraser (${n})`, gold: "Caught! Gold sticker", silver: "Caught! Silver sticker", ran: n => `${n} fooled you and ran away`, trick: "Its trick", again: "It will come back. This time you know its trick.", helped: n => `${n} sneaked away while you were looking`, sol: "Solution", seeSol: "See the solution", next: "Go on", end: "Open the sticker book", won: "You got an eraser! Use it to remove a wrong option when a monster returns.", streak: "Gold in a row", album: "Your sticker book", first: "caught on the first answer", tricks: "Tricks that fooled you", none: "No monster fooled you.", more: "Hunt again", home: "Back to the quiz", leave: "Back", g: "gold", s: "silver", sound: "Sound", on: "on", off: "off", tries: n => `missed ${n}×`, caught: "caught", wait: "not caught yet" }
};
/* Ordinary monsters are drawn anew for every hunt: a name and its body belong together, but to no question. Mini-bosses and bosses keep
   a name of their own for each hard question or challenge. When names run out they get a second part, never a number. */
const NAMES = {
  th: "ฟูฟู ตุ้มตุ้ม จ๊ะเอ๋ งุบงิบ ป๋องแป๋ง กุกกัก ดุ๊กดิ๊ก หงุงหงิง โบ๋เบ๋ ยุกยิก ปุ๊กลุก ขยุกขยิก อุ๊บอิ๊บ จุ๋มจิ๋ม งัวเงีย ตุ๊บตั๊บ มุบมิบ ฟุ้งฟิ้ง กระดึ๊บ ลั้ลลา แป๋วแหวว ปุกปุย ก๊องแก๊ง บุ๋มบิ๋ม โมจิ บัวลอย ทองหยอด ขนมครก ลูกชุบ สาคู เฉาก๊วย ลอดช่อง ครองแครง ทองม้วน ฝอยทอง ตะโก้ ข้าวตัง ข้าวเกรียบ ข้าวพอง ปาท่องโก๋ ซาลาเปา เกี๊ยวกรอบ ลูกชิ้น วุ้นเส้น เต้าหู้ เต้าทึง ถั่วงอก ฟักทอง แตงโม มะยม ส้มจี๊ด ลูกตาล มังคุด ลำไย น้อยหน่า กระท้อน ข้าวโพด เห็ดหอม เยลลี่ คุกกี้ วาฟเฟิล พุดดิ้ง โดนัท มาการอง คาราเมล ป๊อปคอร์น โกโก้ ชาเย็น น้ำแข็งไส ไอติม สายไหม อมยิ้ม ขนมปัง แพนเค้ก บราวนี่ ทาร์ตไข่ ก้อนเมฆ สายฟ้า ฟองสบู่ ลูกโป่ง กระดุม ลูกข่าง ว่าวน้อย หิมะ พายุ ดาวตก กังหัน กระดิ่ง ลูกแก้ว ตุ๊กตุ๊ก ปุยฝ้าย ใบเตย ถั่วแดง ลูกหยี นมเย็น เกาลัด".split(" "),
  en: "Fuzzle Wobble Peekaboo Mumble Pompom Bonk Jiggle Whimper Blip Fidget Tubby Squiggle Hiccup Nibbles Snooze Thud Whisper Twinkle Inchy Lala Doodle Fluff Clank Dimple".split(" ")
};
const TITLES = {
  mini: { th: "เขาเหล็ก เขี้ยวเงิน หมัดหิน หางดาบ เกราะทองแดง ตาไฟ กรงเล็บ หมวกเหล็ก หลังหนาม โล่เงิน ค้อนหิน ปีกเงา คิ้วดก เสียงก้อง ลมกรด ฟ้าแลบ ฟ้าร้อง ภูผา ขนเหล็ก หมัดสายฟ้า เขาคู่ ดาบหัก หอกเงิน หนามแหลม เท้าไฟ หมอกหนา คลื่นยักษ์ ทรายดูด ลูกเห็บ เงาดำ กำปั้นเหล็ก ก้อนหิน".split(" "), en: " Ironhorn, Silverfang, Stonefist, Bladetail, Fire-Eye, Thornback, Thunder, Shadowwing".split(",") },
  boss: { th: "ราชาเงา พญาเพลิง จอมลวงราตรี มังกรหมอก เจ้าหมื่นกล จ้าวลาวา อสูรจันทรา เจ้าแห่งหอคอย จอมเวทเขาวงกต ราชินีน้ำแข็ง พญาพายุ ขุนเขาทมิฬ มหาเมฆา อัศวินรัตติกาล ราชาดาวดับ จอมมายา".split(" "), en: " Shadow King, Lord of Flames, Mist Dragon, Master of Tricks, Lava Lord, Moon Beast".split(",") }
};
const SECOND = { th: ["จอมซน", "จอมป่วน", "จอมแก่น", "ขี้เล่น", "ขี้เซา", "จอมกวน"], en: [" the Sly", " the Loud", " the Sleepy", " the Quick", " the Shy", " the Bold"] };
export const nameAt = (n, l, role) => { const list = role ? TITLES[role][l] : NAMES[l]; return list[n % list.length] + ["", ...SECOND[l]][Math.floor(n / list.length) % 7]; };
const calm = matchMedia("(prefers-reduced-motion:reduce)");
let ctx, app, quiz, TOPICS = [], lang = "th", sound = false, G = null, t = W.th, busy = false, turn = 0;
const on = (s, f) => app.querySelectorAll(s).forEach(e => e.addEventListener("click", () => busy || f(e)));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = seed => () => { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };

/* Monsters: every body is a polar curve r = 1 + a cos(nθ) + b sin(mθ), so no two questions look alike */
const zone = i => TOPICS.indexOf(quiz.items[i].topic) % 4;
const COAT = [["#ff6b6b", "#ff9f1c", "#f15bb5"], ["#ffe14d", "#7ae7c7", "#ff8f5a"], ["#b57bff", "#ff7a59", "#ff5d9e"], ["#c6f24e", "#ff85c0", "#5ce1e6"]], INK = "#2a1f4a";
function monster(i, mood = "", z = zone(i)) {
  const r = rnd(i * 7919 + 137), coat = COAT[z][i % 3], n = 3 + (i * 5 + z) % 7, a = .06 + r() * .11, b = .05 + r() * .06, m = 2 + i % 2, ph = r() * 6;
  const pts = Array.from({ length: 121 }, (_, k) => { const q = k * Math.PI / 60, R = 62 * (1 + a * Math.cos(n * q + ph) + b * Math.sin(m * q)); return `${(100 + R * Math.cos(q)).toFixed(1)},${(104 + R * .95 * Math.sin(q)).toFixed(1)}`; }).join(" ");
  const eyes = 1 + (i + z) % 3, size = [21, 15, 12][eyes - 1], xs = [[100], [80, 120], [70, 100, 130]][eyes - 1], happy = mood === "happy";
  const horn = [`<path d="M66 54Q46 30 58 12Q74 28 86 46M134 54Q154 30 142 12Q126 28 114 46" fill="#fff3d6"/>`, `<path d="M84 48Q78 24 64 16M116 48Q122 24 136 16" fill="none"/><circle cx="62" cy="14" r="8" fill="${COAT[z][(i + 1) % 3]}"/><circle cx="138" cy="14" r="8" fill="${COAT[z][(i + 1) % 3]}"/>`, `<path d="M74 52L82 22L94 42L102 12L110 42L122 22L128 52Z" fill="${COAT[z][(i + 1) % 3]}"/>`, `<path d="M52 66Q22 40 40 24Q66 30 74 52M148 66Q178 40 160 24Q134 30 126 52" fill="${coat}"/>`][(i + (i >> 2)) % 4];
  const mouth = happy ? `<path d="M76 124Q100 158 124 124Z" fill="#7a1f3d"/><path d="M58 122h1M141 122h1" stroke="#ff5a8a" stroke-width="13"/>` : [`<path d="M74 124Q100 160 126 124Z" fill="#7a1f3d"/><path d="M84 125v9h10v-8M108 126v8h9v-9" fill="#fff" stroke-width="3"/>`, `<path d="M80 128Q100 146 120 128" fill="none"/><path d="M108 135v10h9v-13" fill="#fff" stroke-width="3"/>`, `<ellipse cx="100" cy="133" rx="13" ry="11" fill="#7a1f3d"/>`, `<path d="M72 126l9 10 9-10 10 10 9-10 10 10 9-10" fill="none"/>`][(i * 3 + z) % 4];
  const spots = Array.from({ length: 4 }, () => { const q = r() * 6.28, d = 30 + r() * 16; return `<circle cx="${(100 + d * Math.cos(q)).toFixed(0)}" cy="${(108 + d * Math.sin(q)).toFixed(0)}" r="${(4 + r() * 5).toFixed(0)}" fill="#fff" opacity=".35" stroke="none"/>`; }).join("");
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M76 158v28h-14M124 158v28h14" fill="none"/>${horn}<path d="M40 112Q18 112 14 84M160 112Q182 112 186 84" fill="none"/><polygon points="${pts}" fill="${coat}"/>${spots}${xs.map((x, k) => { const y = eyes === 3 && k === 1 ? 88 : 96; return happy ? `<path d="M${x - size * .7} ${y + 5}Q${x} ${y - size} ${x + size * .7} ${y + 5}" fill="none"/>` : `<circle cx="${x}" cy="${y}" r="${size}" fill="#fff"/><circle cx="${x - size * .3}" cy="${y + 2}" r="${size * .42}" fill="${INK}" stroke="none"/>`; }).join("")}${mouth}</g></svg>`;
}
/* A mini-boss wears a silver helmet, a boss a cape and a golden crown. */
const roleOf = i => G?.boss?.i === i ? "boss" : G?.mini?.includes(i) ? "mini" : "";
const callOf = i => (roleOf(i) ? t[roleOf(i)] : "") + nameOf(i);
function creature(i, mood = "", role = roleOf(i)) {
  const svg = monster(role ? i : G?.names?.[i] ?? i, mood, zone(i));
  if (!role) return svg;
  const brow = mood === "happy" ? "" : `<path d="M62 66L92 80M138 66L108 80" stroke-width="9"/>`;
  const back = role === "boss" ? `<path d="M52 76Q4 130 16 190L50 176 74 194 100 178 126 194 150 176 184 190Q196 130 148 76Z" fill="#c2255c"/>` : "";
  const hat = role === "boss" ? `<path d="M58 54L48 4L76 26L100 -8L124 26L152 4L142 54Z" fill="#ffd23f"/><circle cx="100" cy="36" r="7" fill="#ff5a5f" stroke-width="4"/><circle cx="74" cy="40" r="4" fill="#5ce1e6" stroke-width="3"/><circle cx="126" cy="40" r="4" fill="#5ce1e6" stroke-width="3"/>`
    : `<path d="M56 62Q56 20 100 20Q144 20 144 62Z" fill="#c9d3e6"/><path d="M92 22L100 -2L108 22Z" fill="#fff"/><path d="M58 50h84" stroke-width="4"/>`;
  return svg.replace('viewBox="0 0 200 200"', 'viewBox="0 -12 200 212"').replace(/(<g [^>]*>)/, `$1${back}`).replace(/<\/g><\/svg>$/, `${hat}${brow}</g></svg>`);
}
const HERO = `<svg viewBox="0 0 150 230" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M44 96Q6 130 14 190Q34 176 52 178" fill="#ff5a5f"/><path d="M60 196v26H46M90 196v26h14" fill="none"/><path d="M48 62h54v138H48z" fill="#ffd23f"/><path d="M66 62v138M84 62v138" stroke="#e0a800" stroke-width="3"/><path d="M48 62L75 10L102 62Q93 54 84 62Q75 54 66 62Q57 54 48 62Z" fill="#ffe9c2"/><path d="M67 26L75 10L83 26Z" fill="${INK}"/><path d="M48 176h54v12H48z" fill="#c9d3e6"/><path d="M48 188h54v8q0 8-8 8H56q-8 0-8-8z" fill="#ff9fb5"/><path d="M102 116Q128 112 134 84" fill="none"/><circle cx="135" cy="80" r="8" fill="#ffd23f"/><circle cx="64" cy="98" r="10" fill="#fff"/><circle cx="89" cy="98" r="10" fill="#fff"/><circle cx="67" cy="99" r="4" fill="${INK}" stroke="none"/><circle cx="92" cy="99" r="4" fill="${INK}" stroke="none"/><path d="M66 122Q78 136 90 120" fill="none"/></g></svg>`;
const ERASER = `<svg viewBox="0 0 60 40" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M16 5h38L42 35H4z" fill="#ff9fb5"/><path d="M34 5h20L42 35H22z" fill="#5aa9ff"/></g></svg>`, FLAME = `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3Q36 18 35 31Q34 45 20 45Q6 45 5 31Q5 22 13 16Q14 24 19 24Q24 16 20 3Z" fill="#ff7a1a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;

/* Mini-bosses and bosses have an arena of their own. */
const placeOf = i => roleOf(i) || zone(i);
/* One landscape per topic. Hills are sine curves; the last one is a Riemann sum. */
const SKY = Object.assign(["#8ce4ee", "#ffb08f", "#bfe6ff", "#2f2a86"], { mini: "#1d4657", boss: "#3a0c2c" });
const hill = (y, amp, f, p, c) => `<path d="M0 400L0 ${y}${Array.from({ length: 61 }, (_, k) => `L${k * 20} ${(y - amp * Math.sin(k * f + p)).toFixed(0)}`).join("")}L1200 400Z" fill="${c}"/>`;
function land(z) {
  const cloud = (x, y, s, c = "#fff") => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle cx="0" cy="0" r="22"/><circle cx="28" cy="-12" r="28"/><circle cx="60" cy="0" r="22"/><rect x="0" y="0" width="60" height="22"/></g>`;
  const inner = z === "mini" ? () => `<g fill="#2f6474"><ellipse cx="380" cy="60" rx="190" ry="44"/><ellipse cx="640" cy="40" rx="230" ry="52"/><ellipse cx="930" cy="66" rx="200" ry="42"/><ellipse cx="120" cy="40" rx="190" ry="46"/></g><path class="bolt" d="M560 84L520 168L556 164L528 246L610 144L572 148L604 84Z" fill="#ffe14d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0 400V250L70 180L130 262L220 150L300 280L372 196L450 300L540 262L620 306L700 212L770 286L860 140L950 268L1030 190L1110 270L1200 170V400Z" fill="#173745"/><path d="M220 150L252 202L226 196L204 222L190 186ZM860 140L896 192L868 184L842 212L830 186Z" fill="#8fb9c4"/>${hill(336, 10, .3, 0, "#0f2833")}${hill(366, 6, .4, 2, "#0a1c25")}`
  : z === "boss" ? () => `<g class="rays">${Array.from({ length: 14 }, (_, k) => { const at = d => { const q = (k * 360 / 14 + d) * Math.PI / 180; return `${(600 + 900 * Math.cos(q)).toFixed(0)} ${(170 + 900 * Math.sin(q)).toFixed(0)}`; }; return `<path d="M600 170L${at(0)}L${at(12)}Z" fill="#5f1540"/>`; }).join("")}</g><circle cx="600" cy="170" r="104" fill="#ff7a3c"/><circle cx="600" cy="170" r="78" fill="#ffb347"/><path d="M520 320V196H536V178H550V196H566V178H580V214H586V132L600 104L614 132V214H620V178H634V196H650V178H664V196H680V320Z" fill="#26081f"/><path d="M594 152h12v20h-12zM542 226h12v18h-12zM646 226h12v18h-12z" fill="#ffd23f"/><path d="M0 400V270L150 120L190 136L230 118L400 330ZM1200 400V260L1060 110L1020 128L980 112L800 330Z" fill="#26081f"/><path class="glow" d="M150 120L190 136L230 118L216 176L200 150L184 196L172 148ZM1060 110L1020 128L980 112L996 172L1012 142L1028 190L1040 142Z" fill="#ff7a1a"/>${hill(328, 8, .3, 0, "#1b0617")}<path class="glow" d="M300 372L370 350L430 374L510 346L590 378L660 350L740 376L820 348L900 372" fill="none" stroke="#ff7a1a" stroke-width="6" stroke-linejoin="round"/>`
  : [
    () => `<circle cx="930" cy="90" r="46" fill="#ffd23f"/>${cloud(180, 100, 1.1)}${cloud(620, 66, .8)}<rect y="220" width="1200" height="180" fill="#2ba9bf"/><path d="M0 252h1200M0 284h1200" stroke="#8ce4ee" stroke-width="4" stroke-dasharray="46 60"/><path d="M430 222Q500 150 590 222Z" fill="#4c9b6a"/><path d="M505 184q-6-40 6-66" stroke="#7a4b2a" stroke-width="8" fill="none"/><path d="M511 118q-34-18-52 8q30-10 52-8q34-20 56 6q-30-10-56-6q-6-30 16-40q-4 24-16 40" fill="#2f8f5b"/>${hill(330, 14, .16, 0, "#f7cf7a")}${hill(366, 8, .22, 2, "#eab54f")}`,
    () => `<circle cx="600" cy="150" r="74" fill="#ffe9a8"/><path d="M0 400L0 250L150 110L290 250L420 90L600 270L760 120L900 240L1040 100L1200 240V400Z" fill="#d2607a"/><path d="M150 110l-32 30 20 0 12 14 14-14 20 0zM420 90l-34 34 20-2 14 16 16-16 20 4zM1040 100l-34 34 20-2 14 16 16-16 20 4z" fill="#fff3e6"/>${hill(310, 34, .14, 1, "#8a3f73")}${hill(356, 12, .2, 0, "#532a5e")}`,
    () => `${cloud(120, 90, 1.2)}${cloud(780, 70, 1)}<circle cx="1050" cy="86" r="42" fill="#ffd23f"/>${hill(230, 34, .11, 0, "#a6dc7c")}${hill(290, 26, .15, 2, "#6cbd5b")}<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M560 262v-66h92v66z" fill="#e4483f"/><path d="M548 200l58-46 58 46z" fill="#7a2d2a"/><path d="M592 262v-34h28v34z" fill="#fff3d6"/></g>${hill(346, 10, .2, 1, "#3f9a4c")}<path d="M0 330h1200M0 346h1200" stroke="#fff3d6" stroke-width="6"/>${Array.from({ length: 25 }, (_, k) => `<path d="M${k * 50} 316v46" stroke="#fff3d6" stroke-width="9"/>`).join("")}`,
    () => `${Array.from({ length: 46 }, (_, k) => `<circle cx="${(k * 263) % 1200}" cy="${(k * 97) % 210}" r="${1.5 + k % 3}" fill="#fff"/>`).join("")}<path d="M905 44a54 54 0 1 0 50 84a44 44 0 0 1-50-84" fill="#ffe9a8"/>${Array.from({ length: 24 }, (_, k) => { const h = 110 + 62 * Math.sin(k * .42 + .4); return `<rect x="${k * 50}" y="${(400 - h - 40).toFixed(0)}" width="50" height="400" fill="${k % 2 ? "#5a55c9" : "#6b66dd"}" stroke="#2f2a86" stroke-width="3"/>`; }).join("")}<path d="M0 ${400 - 40 - 110 - 62 * Math.sin(.4)}${Array.from({ length: 61 }, (_, k) => `L${k * 20} ${(250 - 62 * Math.sin(k * .168 + .2)).toFixed(0)}`).join("")}" fill="none" stroke="#ffd23f" stroke-width="6"/>${hill(362, 8, .2, 0, "#1d1950")}`
  ][z];
  return `<svg class="land" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner()}</svg>`;
}
/** Small effects of an arena: rain for a mini-boss, embers and signs for a boss. */
const fx = z => z === "mini" ? `<div class="rain" aria-hidden="true"></div>` : z === "boss" ? `<div class="embers" aria-hidden="true">${Array.from({ length: 16 }, (_, k) => `<i class="${k % 4 ? "" : "sign"}" style="left:${(k * 37 + 5) % 97}%;--d:${(4 + k % 5 * .9).toFixed(1)}s;--w:-${(k * 1.3 % 6).toFixed(1)}s;--s:${k % 2 ? 26 : -22}px">${k % 4 ? "" : ["∂", "∇", "∫", "Σ"][k / 4]}</i>`).join("")}</div>` : "";
const ground = z => land(z) + fx(z);

/* Sound, off until asked for */
let audio;
function beep(notes, type = "triangle") {
  if (!sound) return;
  audio ||= new AudioContext();
  notes.forEach((f, k) => { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + k * .11; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.12, at); g.gain.exponentialRampToValueAtTime(.001, at + .2); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .22); });
}

/* Game */
const keyOf = i => quiz.items[i].options.findIndex(o => o.correct), nameOf = i => {
  const role = roleOf(i), same = role === "boss" ? x => x.challenge : x => x.difficulty === "hard" && !x.challenge;
  return role ? nameAt(quiz.items.slice(0, i).filter(same).length, lang, role) : nameAt(G.names?.[i] ?? i, lang);
};
const nb = s => s.replace(/มอนสเตอร์ตัวหลอก|มอนสเตอร์|สติกเกอร์|ตัวหลอก|ความเข้าใจผิดไว้|กลับมาใหม่|ครั้งแรก/g, w => `<span class="nb">${w}</span>`);
function draw(html) { ctx.show(html(t)); }
const top = () => { const h = app.querySelector("[tabindex='-1']"); h?.focus({ preventScroll: true }); scrollTo(0, 0); };

function title() {
  G = null;
  const n = ctx.drawSet ? ctx.drawSet().length : quiz.items.length, all = quiz.items.length, pick = [Math.min(1, all - 1), 6 % all, 9 % all, 15 % all];
  draw(t => `<div class="scene title" style="--sky:${SKY[1]}">${land(1)}<div class="hud"><button id="back">${t.leave}</button></div>
    <div class="words"><h1 tabindex="-1">${t.name.replace(/(มอนสเตอร์|Mistake)/, "$1<wbr>").replace(/^(.*)<wbr>(.*)$/, `<span class="nb">$1</span> <span class="nb">$2</span>`)}</h1><p>${nb(t.rule)}</p></div>
    <div class="crowd">${pick.slice(0, 2).map((i, k) => `<div class="bob" style="animation-delay:-${k * .5}s">${monster(i)}</div>`).join("")}<div class="heroic">${HERO}</div>${pick.slice(2).map((i, k) => `<div class="bob" style="animation-delay:-${k * .7 + .3}s">${monster(i)}</div>`).join("")}</div></div>
    <div class="start"><div class="row">${n > 5 && !ctx.drawSet ? `<button class="go" style="background:#fff" id="five">${t.short}</button>` : ""}<button id="all">${t.all(n)}</button></div>${xpBar()}<p class="hand" style="margin-top:6px">${rank(levelOf(ctx.xp()))}</p><p>${nb(t.note)}<br>${t.xpNote}${ctx.drawBoss && quiz.items.some(i => i.challenge) ? "<br>" + t.bossNote : ""}</p><p><strong lang="${esc(quiz.lang)}">${esc(quiz.title)}</strong></p></div>`);
  on("#back", ctx.exit);
  on("#five", () => begin(5)); on("#all", () => begin(n));
}
function begin(n) {
  const list = ctx.drawSet ? ctx.drawSet() : mix(quiz.items.map((_, i) => i).filter(i => !quiz.items[i].challenge)).slice(0, n).sort((a, b) => a - b);
  // ans has the same shape as in the other modes, so that recording is shared. A try of -1 means "I don't know".
  const mini = list.filter(i => quiz.items[i].difficulty === "hard").slice(-Math.floor(list.length / 5) || list.length);
  const names = {}, pool = mix(Array.from({ length: Math.max(NAMES[lang].length, list.length) }, (_, n) => n));
  list.forEach((i, n) => { names[i] = pool[n]; });
  G = ctx.create({ order: list, mini, names, queue: [...list], ans: Object.fromEntries(list.map(i => [i, { tries: [], shown: false, miss: 0, got: 0 }])), streak: 0, erasers: 1, opts: null, rub: [], after: null });
  meet();
}
const trail = () => `<div class="trail">${G.order.map(i => { const r = G.ans[i], now = i === (G.after ? G.after.i : G.queue[0]); return `<div class="${r.got ? "g" + r.got : r.miss ? "" : "hid"}${now ? " now" : ""} ${roleOf(i)}" role="img" aria-label="${r.got || r.miss || now ? nameOf(i) : "?"}: ${r.got ? t.caught : t.wait}">${creature(i, r.got ? "happy" : "")}</div>`; }).join("")}</div>${xpBar()}`;
/* Experience: level L starts at 30 L (L - 1) points, so each level needs 60 more than the one before. */
export const POINTS = { easy: 10, moderate: 20, hard: 30, challenge: 50 };
export const COMEBACK = .3;
export const pointsOf = it => it.challenge ? POINTS.challenge : POINTS[it.difficulty] || 15;
export const levelOf = xp => Math.floor((1 + Math.sqrt(1 + 4 * xp / 30)) / 2);
const from = l => 30 * l * (l - 1), rank = l => t.ranks?.[Math.min(l, t.ranks.length) - 1] || "";
function xpBar() {
  const xp = ctx.xp(), l = levelOf(xp), a = from(l), b = from(l + 1);
  return `<div class="xp"><b>${t.level} ${l}</b><div role="img" aria-label="${xp} ${t.xp}, ${t.level} ${l + 1}: ${b}"><i style="width:${100 * (xp - a) / (b - a)}%"></i></div><span>${xp}/${b} ${t.xp}</span></div>`;
}
const hud = () => `<h1 class="sr">${esc(quiz.title)}</h1><div class="hud"><button id="quit">${t.quit}</button><div style="display:flex;gap:8px"><span class="pill" aria-label="${t.streak}: ${G.streak}">${FLAME}${G.streak}</span><span class="pill" aria-label="${t.eraser(G.erasers)}">${ERASER}${G.erasers}</span><button id="snd" aria-label="${t.sound}: ${sound ? t.on : t.off}"><svg viewBox="0 0 48 40" height="22" aria-hidden="true"><path d="M4 14h10l12-10v32L14 26H4z" fill="${INK}"/>${sound ? `<path d="M33 12q6 8 0 16M39 7q10 13 0 26" stroke="${INK}" stroke-width="4" fill="none"/>` : `<path d="M34 14l12 12M46 14L34 26" stroke="${INK}" stroke-width="4"/>`}</svg></button></div></div>`;
function wire(redraw) { on("#quit", ctx.exit); on("#snd", () => { sound = !sound; ctx.setSound(sound); beep([660]); redraw(); }); const n = app.querySelector(".now"), r = app.querySelector(".trail"); if (n) r.scrollLeft = n.offsetLeft - r.offsetLeft - r.clientWidth / 2 + 22; }
function scene(i, extra = "", cls = "bob") { const role = roleOf(i); return `<div class="scene" style="--sky:${SKY[placeOf(i)]}">${ground(placeOf(i))}${hud()}<div class="stage"><div class="hero">${HERO}</div>${extra}<div class="mon ${role}"><div class="${cls}">${creature(i)}</div></div></div></div>`; }

function meet(entering = true) {
  const i = G.queue[0], it = quiz.items[i], r = G.ans[i], labels = quiz.labels;
  G.after = null;
  if (!G.opts) { const o = it.options.map((_, k) => k); G.opts = quiz.shuffle_options && !it.keep_order ? mix(o) : o; G.rub = []; }
  draw(t => `${scene(i, `<div class="tag">${callOf(i)}${r.miss ? " · " + t.back : ""}</div>`, entering ? "enter" : "bob")}${trail()}
    <div class="wrap"><h2 tabindex="-1" class="stem" style="font:inherit;font-size:20px" lang="${esc(quiz.lang)}">${render(it.stem)}</h2>
    <div class="opts">${G.opts.map((k, n) => `<button class="opt${G.rub.includes(k) ? " rub" : ""}" data-k="${k}" ${G.rub.includes(k) ? "disabled" : ""}><b>${esc(labels[n])}</b><span lang="${esc(quiz.lang)}">${render(it.options[k].text, true)}</span></button>`).join("")}</div>
    ${it.hint && r.hint ? `<div class="box hint"><h2 tabindex="-1" id="hinted">${roleOf(i) === "boss" ? t.weak : t.hint}</h2><div lang="${esc(quiz.lang)}">${render(it.hint)}</div></div>` : ""}
    <div class="row">${it.hint && !r.hint ? `<button id="hint">${roleOf(i) === "boss" ? t.showWeak : t.showHint}</button>` : ""}${r.miss && G.erasers && !G.rub.length ? `<button class="go" id="rub">${t.eraser(G.erasers)}</button>` : ""}<button class="plain" id="help">${t.help}</button></div></div>`);
  wire(() => meet(false));
  on(".opt", b => answer(i, +b.dataset.k));
  on("#hint", () => { r.hint = r.tries.length + 1; ctx.save(); beep([440, 587]); meet(false); const h = app.querySelector("#hinted"); h.focus({ preventScroll: true }); h.scrollIntoView({ block: "nearest" }); });
  on("#help", () => answer(i, null));
  // The eraser works only on a returning monster, so a first answer always shows what the student knows.
  on("#rub", () => { G.erasers--; G.rub = [mix(G.opts.filter(k => k !== keyOf(i)))[0]]; ctx.save(); beep([300, 240]); meet(false); });
  if (entering) top();
}
function answer(i, k) {
  const r = G.ans[i], right = k === keyOf(i), first = !r.tries.length && !r.miss;
  r.tries.push(k ?? -1);
  if (k === null) r.shown = true;
  G.queue.shift();
  let won = false;
  if (right) { r.got = first ? 1 : 2; if (first && roleOf(i) !== "boss" && ++G.streak % 3 === 0) { G.erasers++; won = true; } }
  else { r.miss++; G.streak = 0; G.queue.splice(Math.min(2, G.queue.length), 0, i); }
  // Full experience for a right first answer, a part of it for beating a monster that came back. Never more than the full amount for one question (see app.mjs).
  const before = levelOf(ctx.xp()), full = pointsOf(quiz.items[i]), gain = right ? ctx.earn(i, first ? full : Math.round(full * COMEBACK)) : 0, up = levelOf(ctx.xp());
  G.xp = (G.xp || 0) + gain;
  G.after = { i, k, won, gain, up: up > before ? up : 0 };
  G.opts = null;
  ctx.save();
  const mon = app.querySelector(".mon>div"), hero = app.querySelector(".hero"), chosen = app.querySelector(`.opt[data-k="${k}"]`);
  chosen?.classList.add(right ? "yes" : "no");
  app.querySelectorAll(".wrap button").forEach(b => b.disabled = true);
  beep(right ? [523, 659, 784, 1047] : k === null ? [330, 294] : [260, 196, 147], right ? "triangle" : "sawtooth");
  if (calm.matches) return result();
  scrollTo({ top: 0, behavior: "smooth" });
  busy = true;
  const mine = turn;
  if (right) {
    hero.classList.add("lunge"); mon.className = "poof";
    app.querySelector(".stage").insertAdjacentHTML("beforeend", ["π", "∫", "Σ", "√", "∞", "Δ", "+", "∂"].map((c, n) => `<span class="bit" style="right:${15 + n * 1.5}%;bottom:32%;--x:${Math.round(150 * Math.cos(n * .8))}px;--y:${Math.round(-90 - 80 * Math.abs(Math.sin(n * .8)))}px;--r:${n * 50 - 180}deg">${c}</span>`).join(""));
  } else { mon.className = "flee"; if (k !== null) hero.classList.add("shake"); }
  setTimeout(() => { if (mine === turn) { busy = false; result(); } }, right ? 1350 : 1050);
}
function result(entering = true) {
  const { i, k, won, gain = 0, up = 0 } = G.after, it = quiz.items[i], r = G.ans[i], right = k === keyOf(i), last = !G.queue.length, boss = roleOf(i) === "boss";
  // After a first miss only the trick is told: the solution would turn the rematch into a memory test.
  const showSol = k === null || (!right && r.miss > 1), sol = `<div class="box sol" lang="${esc(quiz.lang)}"><h3>${t.sol}</h3>${render(it.solution)}</div>`;
  draw(t => `<div class="scene" style="--sky:${SKY[placeOf(i)]}">${ground(placeOf(i))}${hud()}<div class="stage"><div class="hero bob">${HERO}</div>${right ? `<div class="mon enter"><div class="stick g${r.got} ${roleOf(i)}">${creature(i, "happy")}<b>${callOf(i)}</b></div></div>` : boss ? `<div class="mon boss"><div class="bob">${creature(i)}</div></div>` : ""}</div></div>${trail()}
    <div class="wrap"><div class="box ${right ? "good" : "bad"}"><h2 tabindex="-1">${right ? boss ? r.got === 1 ? t.bossGold : t.bossSilver : r.got === 1 ? nb(t.gold) : nb(t.silver) : boss ? t.bossRan(callOf(i)) : k === null ? t.helped(nameOf(i)) : t.ran(nameOf(i))}</h2>
      ${k === null ? "" : `<div lang="${esc(quiz.lang)}">${right ? "" : `<h3>${t.trick}</h3>`}${render(it.options[k].feedback)}</div>`}${right ? "" : `<p style="margin-top:10px"><strong>${boss ? t.rematch : t.again}</strong></p>`}${right ? `<p class="gain">${gain ? `<b>${t.gain(gain)}</b>` : `<small>${t.had}</small>`}</p>` : ""}${won ? `<p style="margin-top:10px" class="hand">${t.won}</p>` : ""}</div>${up ? `<div class="box levelup"><div>${HERO}</div><p class="hand">${t.up(up, rank(up))}</p></div>` : ""}
      ${showSol ? sol : right ? `<details><summary>${t.seeSol}</summary>${sol}</details>` : ""}
      <div class="row"><button class="go" id="next">${boss && !right ? t.refight : last && G.boss ? t.end : t.next}</button>${boss && !right ? `<button id="give">${t.flee}</button>` : ""}</div>${right || showSol ? ctx.tell(i) : ""}</div>`);
  wire(() => result(false));
  on("#next", () => last ? end() : meet());
  on("#give", () => { G.queue = []; album(); });
  if (entering) top();
}
/** After the hunt a boss may be waiting. It is drawn once, so that a reload cannot change it. */
function end() {
  G.boss ||= { i: ctx.drawBoss?.(G.order) ?? -1, met: false };
  ctx.save();
  if (G.boss.i < 0 || G.boss.met || G.done) return album();
  const { i } = G.boss;
  G.after = null;
  draw(t => `<div class="scene tall" style="--sky:${SKY.boss}">${ground("boss")}${hud()}<div class="stage"><div class="hero">${HERO}</div><div class="mon boss"><div class="enter">${creature(i)}</div></div></div></div>
    <div class="wrap"><h2 tabindex="-1" style="font-size:34px;line-height:1.3">${t.bossIn}</h2><p style="margin-top:8px"><b class="hand">${callOf(i)}</b><br>${t.bossSay}</p>
    <div class="row"><button class="go" id="fight">${t.fight}</button><button id="later">${t.flee}</button></div></div>`);
  wire(end);
  on("#fight", () => { G.boss.met = true; G.order.push(i); G.queue = [i]; G.ans[i] = { tries: [], shown: false, miss: 0, got: 0 }; ctx.save(); meet(); });
  on("#later", album);
  beep([196, 185, 175, 147], "sawtooth"); top();
}
function album() {
  const all = G.order, list = all.filter(i => roleOf(i) !== "boss"), gold = list.filter(i => G.ans[i].got === 1).length, fooled = all.filter(i => G.ans[i].tries.some(k => k >= 0 && k !== keyOf(i)));
  if (!G.done) ctx.done();
  draw(t => `<div class="scene" style="--sky:${SKY[3]}">${land(3)}<div class="stage"><div class="hero bob" style="left:50%;margin-left:-62px">${HERO}</div></div></div>
    <div class="wrap"><h1 tabindex="-1" style="font-size:36px;line-height:1.25">${nb(t.album)}</h1><div class="row" style="margin-top:12px;align-items:baseline"><span class="big">${gold}/${list.length}</span><span class="hand">${t.first}</span></div>${all.length > list.length ? `<p class="hand" id="bossline" style="font-size:20px;margin-top:6px">${t.boss}: ${[t.bossWait, t.bossGold, t.bossSilver][G.ans[G.boss.i].got]}</p>` : ""}
    ${xpBar()}<p class="soft" style="margin:8px 0 0"><b class="hand">${rank(levelOf(ctx.xp()))}</b> · ${t.hunt(G.xp || 0)}</p>
    <div class="book">${all.map(i => { const r = G.ans[i]; return r.got ? `<div class="stick g${r.got} ${roleOf(i)}">${creature(i, "happy")}<b>${callOf(i)}</b>${roleOf(i) ? `<span class="stars" aria-hidden="true">${roleOf(i) === "boss" ? "★★★" : "★★"}</span>` : ""}<small>${r.got === 1 ? t.g : t.s}${r.miss ? ", " + t.tries(r.miss) : ""}</small></div>` : `<div class="stick" style="background:none;color:var(--soft);border:4px dashed var(--line);box-shadow:none"><div style="filter:brightness(0);opacity:.35">${creature(i)}</div><b>?</b><small>${t.wait}</small></div>`; }).join("")}</div>
    <h2 style="margin-bottom:12px">${t.tricks}</h2>${fooled.length ? fooled.map(i => `<div class="trick">${creature(i)}<div lang="${esc(quiz.lang)}"><b class="hand">${callOf(i)}</b>${[...new Set(G.ans[i].tries.filter(k => k >= 0 && k !== keyOf(i)))].map(k => `<div>${render(quiz.items[i].options[k].feedback)}</div>`).join("")}<details><summary>${t.seeSol}</summary><div class="stem">${render(quiz.items[i].stem)}</div>${render(quiz.items[i].solution)}</details></div></div>`).join("") : `<p>${t.none}</p>`}
    <div class="row"><button class="go" id="more">${t.more}</button><button id="home">${t.home}</button></div>${ctx.feedback()}</div>`);
  on("#more", () => begin(list.length)); on("#home", ctx.exit);
  beep([523, 659, 784, 659, 784, 1047]); top();
}
document.addEventListener("keydown", e => {
  if (!app || busy || e.ctrlKey || e.metaKey || e.altKey) return;
  const o = app.querySelectorAll("button.opt")[+e.key - 1];
  if (o && !o.disabled) o.click();
});

function use(q, l) { quiz = q; lang = l; t = W[l]; TOPICS = [...new Set(q.items.map(i => i.topic))]; }

/* Pictures for the other pages. z is one of four landscapes, each with its own monster colours. */
export { HERO, monster };
export const COLOUR = ["#8ce4ee", "#ffb08f", "#a6dc7c", "#8f88f0"];
export const PAPER = `<svg viewBox="0 0 160 200" aria-hidden="true"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M58 172v22H44M102 172v22h14M28 104Q8 112 12 140M132 104Q152 96 150 70" fill="none"/><path d="M28 16h80l24 24v134H28z" fill="#fff"/><path d="M108 16v24h24" fill="#cdbdff"/><circle cx="64" cy="66" r="10" fill="#fff"/><circle cx="96" cy="66" r="10" fill="#fff"/><circle cx="66" cy="68" r="4" fill="${INK}" stroke="none"/><circle cx="98" cy="68" r="4" fill="${INK}" stroke="none"/><path d="M72 88h16" fill="none"/>${[112, 134, 156].map((y, r) => [48, 69, 90, 111].map((x, c) => `<circle cx="${x}" cy="${y}" r="7" stroke-width="3.5" fill="${c === [1, 3, 0][r] ? INK : "#fff"}"/>`).join("")).join("")}</g></svg>`;
export const zoneOf = (q, i) => { use(q, lang); return zone(i); };
/** A landscape with the hero and monsters. inner: buttons and words on top. */
export function poster(z, cls, monsters, inner) {
  const half = Math.ceil(monsters.length / 2), one = (i, k) => `<div class="bob" style="animation-delay:-${k * .45}s">${monster(i, "", (z + k) % 4)}</div>`;
  return `<header class="scene ${cls}" style="--sky:${SKY[z]}">${land(z)}${inner}<div class="crowd">${monsters.slice(0, half).map(one).join("")}<div class="heroic">${HERO}</div>${monsters.slice(half).map((i, k) => one(i, k + half)).join("")}</div></header>`;
}

/** ctx: app, quiz, lang, sound, setSound, show, create, save, done, exit (see app.mjs). saved: a game to go on with. */
export function open(c, saved) {
  ctx = c; app = c.app; sound = c.sound; busy = false; turn++;
  use(c.quiz, c.lang);
  G = saved || null;
  if (!G) title(); else if (!G.queue.length && !G.after) end(); else if (G.after) result(); else meet();
}

/** Another page is shown: a running animation must not bring the game back. */
export function stop() { turn++; busy = false; }
