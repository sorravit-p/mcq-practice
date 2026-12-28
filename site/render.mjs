// Text with LaTeX and a little Markdown -> safe HTML. Quiz text is never trusted as HTML.
import katex from "./vendor/katex/katex.mjs";

const MATH = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<!\\)\$((?:\\.|[^$\\])+?)\$/g;
const IMG = /!\[([^\]]*)\]\((data:image\/(?:png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+)\)/g;

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function split(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(MATH)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ math: m[1] ?? m[2] ?? m[3] ?? m[4], display: m[1] !== undefined || m[2] !== undefined });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

const cells = row => row.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());

function block(s) {
  const rows = s.trim().split("\n");
  if (rows.length > 1 && /^\s*\|?[\s:|-]*-[\s:|-]*$/.test(rows[1]) && rows[0].includes("|")) {
    const tr = (r, t) => `<tr>${cells(r).map(c => `<${t}>${c}</${t}>`).join("")}</tr>`;
    return `<div class="scroll"><table><thead>${tr(rows[0], "th")}</thead><tbody>${rows.slice(2).map(r => tr(r, "td")).join("")}</tbody></table></div>`;
  }
  return `<p>${rows.join("<br>")}</p>`;
}

// Formulas and pictures are set aside as private-use characters, so that Markdown cannot touch them.
export function render(text, inline = false) {
  const kept = [];
  const keep = html => `\uE000${kept.push(html) - 1}\uE001`;
  let s = String(text ?? "").replace(/[\uE000\uE001]/g, "").replace(IMG, (_, alt, src) => keep(`<img src="${src}" alt="${esc(alt)}">`));
  s = split(s).map(p => p.math === undefined ? esc(p.text.replace(/\\\$/g, "$"))
    : keep(katex.renderToString(p.math, { displayMode: p.display, throwOnError: false, strict: false }))).join("");
  s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])/g, "<em>$1</em>").replace(/`([^`]+)`/g, "<code>$1</code>");
  s = inline ? s.replace(/\n/g, "<br>") : s.split(/\n\s*\n/).filter(b => b.trim()).map(block).join("");
  return s.replace(/\uE000(\d+)\uE001/g, (_, i) => kept[i]);
}
