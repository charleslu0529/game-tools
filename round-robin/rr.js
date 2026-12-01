// Pure logic for the round robin page. index.html and tests/round-robin.test.mjs both import it.
import { roundRobin } from '../game-night/lib.js';

/** Schedule: rounds of [a, b] pairs ([name, null] = sits out). legs 2 plays everyone twice, sides swapped. */
export function schedule(entries, legs = 1) {
  const first = roundRobin(entries);
  if (legs !== 2) return first;
  return [...first, ...first.map(round => round.map(([a, b]) => (b === null ? [a, null] : [b, a])))];
}

/** Key for one match in the results map. */
export const matchKey = (r, i) => `${r}-${i}`;

/**
 * Standings from results. results[matchKey(r, i)] is 'a' (first name won), 'b' (second won) or 'd' (draw).
 * A win is worth winPts, a draw drawPts. Sorted by points, then wins, then name; tied rows share a rank.
 */
export function standings(entries, rounds, results, winPts = 1, drawPts = 0.5) {
  const rows = new Map(entries.map(name => [name, { name, played: 0, w: 0, d: 0, l: 0, pts: 0 }]));
  rounds.forEach((round, r) => round.forEach(([a, b], i) => {
    const res = results[matchKey(r, i)];
    if (b === null || !res || !rows.has(a) || !rows.has(b)) return;
    const A = rows.get(a), B = rows.get(b);
    A.played++; B.played++;
    if (res === 'd') { A.d++; B.d++; A.pts += drawPts; B.pts += drawPts; }
    else {
      const [win, lose] = res === 'a' ? [A, B] : [B, A];
      win.w++; lose.l++; win.pts += winPts;
    }
  }));
  const list = [...rows.values()].sort((x, y) => y.pts - x.pts || y.w - x.w || x.name.localeCompare(y.name));
  list.forEach((row, k) => {
    const prev = list[k - 1];
    row.rank = prev && prev.pts === row.pts && prev.w === row.w ? prev.rank : k + 1;
  });
  return list;
}

/** Plain-text schedule for pasting into a group chat. */
export function scheduleText(rounds) {
  return rounds.map((round, r) => [`Round ${r + 1}`, ...round.map(([a, b]) => (b === null ? `  ${a} sits out` : `  ${a} vs ${b}`))].join('\n')).join('\n\n');
}

/** Points shown without float noise: 1.5, 2, 0.5. */
export const fmtPts = p => String(Math.round(p * 100) / 100);
