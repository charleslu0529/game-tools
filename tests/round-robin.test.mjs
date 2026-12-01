// Run with: node tests/round-robin.test.mjs
import assert from 'node:assert/strict';
import { schedule, matchKey, standings, scheduleText, fmtPts } from '../round-robin/rr.js';

const pairKey = ([a, b]) => [a, b].sort().join('|');

// Everyone meets everyone exactly once, nobody plays twice in a round.
for (let n = 2; n <= 12; n++) {
  const names = Array.from({ length: n }, (_, i) => `P${i}`);
  const rounds = schedule(names);
  assert.equal(rounds.length, n % 2 ? n : n - 1, `rounds for ${n}`);
  const seen = new Set();
  for (const round of rounds) {
    const inRound = round.flat().filter(Boolean);
    assert.equal(new Set(inRound).size, inRound.length, `no double booking, n=${n}`);
    assert.equal(inRound.length, n, `everyone appears each round, n=${n}`);
    for (const p of round) if (p[1] !== null) seen.add(pairKey(p));
  }
  assert.equal(seen.size, (n * (n - 1)) / 2, `all pairs, n=${n}`);
}
assert.deepEqual(schedule(['Solo']), []);

// Odd count: each player sits out exactly once.
const odd = schedule(['A', 'B', 'C', 'D', 'E']);
const sits = odd.flatMap(r => r.filter(p => p[1] === null).map(p => p[0]));
assert.deepEqual([...sits].sort(), ['A', 'B', 'C', 'D', 'E']);

// Double round robin: twice as many rounds, second leg has sides swapped.
const one = schedule(['A', 'B', 'C', 'D']), two = schedule(['A', 'B', 'C', 'D'], 2);
assert.equal(two.length, 6);
assert.deepEqual(two[3][0], [one[0][0][1], one[0][0][0]]);

// Standings: wins, draws, ties share a rank, unplayed matches don't count.
const names = ['Ana', 'Ben', 'Cy'];
const rr = schedule(names); // 3 rounds, one sit-out each
const results = {};
rr.forEach((round, r) => round.forEach(([a, b], i) => {
  if (b === null) return;
  const k = matchKey(r, i);
  if (pairKey([a, b]) === 'Ana|Ben') results[k] = a === 'Ana' ? 'a' : 'b'; // Ana beats Ben
  if (pairKey([a, b]) === 'Ben|Cy') results[k] = 'd'; // draw
}));
const s = standings(names, rr, results);
assert.deepEqual(s.map(r => [r.rank, r.name, r.played, r.w, r.d, r.l, r.pts]), [
  [1, 'Ana', 1, 1, 0, 0, 1],
  [2, 'Ben', 2, 0, 1, 1, 0.5],
  [2, 'Cy', 1, 0, 1, 0, 0.5], // same points and wins as Ben: shared rank
]);
const league = standings(names, rr, results, 3, 1);
assert.deepEqual(league.map(r => r.pts), [3, 1, 1]);
assert.deepEqual(standings(names, rr, {}).map(r => r.rank), [1, 1, 1]);
// A stale result for a match that no longer exists is ignored.
assert.equal(standings(names, rr, { '99-0': 'a' })[0].played, 0);

const text = scheduleText(schedule(['A', 'B', 'C']));
assert.match(text, /^Round 1\n/);
assert.match(text, /sits out/);
assert.equal(fmtPts(0.1 + 0.2), '0.3');
assert.equal(fmtPts(2), '2');

console.log('round-robin tests pass');
