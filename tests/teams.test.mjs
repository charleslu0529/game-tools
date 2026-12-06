// Run with: node tests/teams.test.mjs
import assert from 'node:assert/strict';
import { parseRated, teamCount, buildTeams, teamName, teamsText } from '../teams/teams.js';

// Parsing: optional skill at the end, default 5, duplicates and blanks dropped.
assert.deepEqual(parseRated('Ana 7\nBen: 3\n\nana 9\nCy\nAgent 47 10\nDee 11'), [
  { name: 'Ana', skill: 7, rated: true },
  { name: 'Ben', skill: 3, rated: true },
  { name: 'Cy', skill: 5, rated: false },
  { name: 'Agent 47', skill: 10, rated: true },
  { name: 'Dee 11', skill: 5, rated: false }, // 11 is out of range, so it's part of the name
]);
assert.deepEqual(parseRated('7').map(p => p.name), ['7']); // a lone number is a name, not a skill
assert.equal(parseRated(Array.from({ length: 80 }, (_, i) => `P${i}`).join('\n')).length, 64);

// Team count by number of teams or by team size.
assert.equal(teamCount(10, 'teams', 3), 3);
assert.equal(teamCount(10, 'size', 4), 3); // 4 + 3 + 3
assert.equal(teamCount(10, 'size', 2), 5);
assert.equal(teamCount(3, 'teams', 8), 3); // never more teams than players
assert.equal(teamCount(5, 'teams', 0), 1);

// Random mode: everyone placed once, sizes within one.
const ten = parseRated(Array.from({ length: 10 }, (_, i) => `P${i}`).join('\n'));
for (let k = 0; k < 50; k++) {
  const t = buildTeams(ten, 3);
  const sizes = t.map(x => x.members.length);
  assert.equal(Math.max(...sizes) - Math.min(...sizes) <= 1, true);
  assert.deepEqual(t.flatMap(x => x.members.map(m => m.name)).sort(), ten.map(p => p.name).sort());
}

// Balanced mode: totals end up close.
const rated = parseRated('A 10\nB 9\nC 8\nD 7\nE 3\nF 2\nG 2\nH 1');
for (let k = 0; k < 50; k++) {
  const t = buildTeams(rated, 2, true);
  assert.deepEqual(t.map(x => x.members.length), [4, 4]);
  const totals = t.map(x => x.total);
  assert.equal(Math.abs(totals[0] - totals[1]) <= 2, true, `totals ${totals}`);
}
const three = buildTeams(parseRated('A 10\nB 10\nC 10\nD 1\nE 1\nF 1'), 3, true);
assert.deepEqual(three.map(x => x.total), [11, 11, 11]); // each team gets one strong and one weak player

assert.equal(teamName(0), 'Team Red');
assert.equal(teamName(16), 'Team 17');
assert.equal(teamsText([{ members: [{ name: 'A' }, { name: 'B' }], total: 9 }], true), 'Team Red (total 9): A, B');

console.log('teams tests pass');
