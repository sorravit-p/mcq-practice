// Item banks: which items fit a student's choice, and which of them to draw. No page code here.
export const LEVELS = ["easy", "moderate", "hard"];
export const SIZES = [5, 10, 20, 40];

/** choice.skip lists what the student switched off, so that topics added later start switched on. */
export const fits = (q, skip) => q.items.map((_, i) => i).filter(i => !q.items[i].challenge && !skip.includes(q.items[i].topic) && !skip.includes(q.items[i].difficulty));
/** Challenges follow the choice of topics, not of difficulty: they have a switch of their own. */
export const challenges = (q, skip) => q.items.map((_, i) => i).filter(i => q.items[i].challenge && !skip.includes(q.items[i].topic));

const level = it => it.challenge ? "challenge" : it.difficulty, place = it => [...LEVELS, "challenge"].indexOf(level(it));
const twins = (q, i) => q.items[i].group || "#" + i;
/** Twins (same group) are never drawn together, so they count once. */
export const count = (q, list) => new Set(list.map(i => twins(q, i))).size;

/** Items of `list` that may join a set that already holds `set`. */
export const apart = (q, list, set) => list.filter(i => !set.some(j => twins(q, i) === twins(q, j)));

/** Numbers of items to offer when `max` can be drawn. */
export const sizes = max => [...SIZES.filter(n => n < max), ...(max && max <= SIZES.at(-1) ? [max] : [])];
export const nearest = (list, wish) => list.filter(n => n <= wish).at(-1) ?? list[0] ?? 0;

export const minutes = (q, list) => Math.ceil(list.reduce((s, i) => s + (Number(q.items[i].minutes) || 0), 0));

/**
 * Draws n items: new ones first, then evenly over topics, then evenly over difficulties; among old ones the longest ago first.
 * seen: item id -> time of the last answer. The result runs from easy to hard, challenges last, with topics mixed.
 */
export function draw(q, list, n, seen, random = Math.random) {
  const out = [], topics = {}, levels = {};
  let left = list.map(i => [random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const rank = i => { const it = q.items[i], s = Number(seen[it.id]) || 0; return [s ? 1 : 0, topics[it.topic] || 0, levels[level(it)] || 0, s]; };
  while (out.length < n && left.length) {
    let best = left[0], r = rank(best);
    for (const i of left) { const x = rank(i), k = x.findIndex((v, j) => v !== r[j]); if (k >= 0 && x[k] < r[k]) { best = i; r = x; } }
    const it = q.items[best];
    out.push(best);
    topics[it.topic] = (topics[it.topic] || 0) + 1; levels[level(it)] = (levels[level(it)] || 0) + 1;
    left = left.filter(i => twins(q, i) !== twins(q, best));
  }
  return out.sort((a, b) => place(q.items[a]) - place(q.items[b]));
}
