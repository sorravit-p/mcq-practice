// Typeset every formula with the KaTeX copy that students use, and fail on any it cannot read.
import { readFileSync } from "node:fs";
import katex from "../site/vendor/katex/katex.mjs";
import { split } from "../site/render.mjs";

let bad = 0;
for (const file of process.argv.slice(2)) {
  const quiz = JSON.parse(readFileSync(file, "utf8"));
  const check = (where, text) => {
    for (const part of split(text || "")) {
      if (part.math === undefined) continue;
      try { katex.renderToString(part.math, { displayMode: part.display, strict: false }); }
      catch (e) { bad++; console.error(`  ${file}, ${where}: ${e.message}`); }
    }
  };
  check("intro", quiz.intro);
  quiz.items.forEach((item, i) => {
    check(`item ${i + 1}`, item.stem);
    check(`item ${i + 1}, hint`, item.hint);
    check(`item ${i + 1}, solution`, item.solution);
    item.options.forEach((o, k) => { check(`item ${i + 1}, option ${k + 1}`, o.text); check(`item ${i + 1}, feedback ${k + 1}`, o.feedback); });
  });
}
if (bad) { console.error(`${bad} formulas cannot be typeset.`); process.exit(1); }
