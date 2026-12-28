// Item banks: which items fit a student's choice, and which of them to draw. No page code here.
export const LEVELS = ["easy", "moderate", "hard"];
export const SIZES = [5, 10, 20, 40];

/** choice.skip lists what the student switched off, so that topics added later start switched on. */
export const fits = (q, skip) => q.items.map((_, i) => i).filter(i => !skip.includes(q.items[i].topic) && !skip.includes(q.items[i].difficulty));

const twins = (q, i) => q.items[i].group || "#" + i;
/** Twins (same group) are never drawn together, so they count once. */
export const count = (q, list) => new Set(list.map(i => twins(q, i))).size;

/** Numbers of items to offer when `max` can be drawn. */
export const sizes = max => [...SIZES.filter(n => n < max), ...(max && max <= SIZES.at(-1) ? [max] : [])];
export const nearest = (list, wish) => list.filter(n => n <= wish).at(-1) ?? list[0] ?? 0;

export const minutes = (q, list) => Math.ceil(list.reduce((s, i) => s + (Number(q.items[i].minutes) || 0), 0));

/**
 * Draws n items: new ones first, then evenly over topics, then evenly over difficulties; among old ones the longest ago first.
 * seen: item id -> time of the last answer. The result runs from easy to hard, with topics mixed.
 */
export function draw(q, list, n, seen, random = Math.random) {
  const out = [], topics = {}, levels = {};
  let left = list.map(i => [random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const rank = i => { const it = q.items[i], s = Number(seen[it.id]) || 0; return [s ? 1 : 0, topics[it.topic] || 0, levels[it.difficulty] || 0, s]; };
  while (out.length < n && left.length) {
    let best = left[0], r = rank(best);
    for (const i of left) { const x = rank(i), k = x.findIndex((v, j) => v !== r[j]); if (k >= 0 && x[k] < r[k]) { best = i; r = x; } }
    const it = q.items[best];
    out.push(best);
    topics[it.topic] = (topics[it.topic] || 0) + 1; levels[it.difficulty] = (levels[it.difficulty] || 0) + 1;
    left = left.filter(i => twins(q, i) !== twins(q, best));
  }
  return out.sort((a, b) => LEVELS.indexOf(q.items[a].difficulty) - LEVELS.indexOf(q.items[b].difficulty));
}
