// Pure logic for the team generator page. index.html and tests/teams.test.mjs both import it.
import { MAX_PLAYERS, randomInt, shuffle } from '../game-night/lib.js';

/**
 * One player per line (or comma). An optional skill from 1 to 10 goes at the end: "Ana 7" or "Ana: 7".
 * Players without a number get skill 5. Drops blanks and case-insensitive duplicates, caps the count.
 */
export function parseRated(text) {
  const seen = new Set();
  const out = [];
  for (const raw of String(text).split(/[\n,]/)) {
    let line = raw.trim(), skill = 5, rated = false;
    const m = line.match(/^(.*?)[\s:=]+(\d{1,2}(?:\.\d+)?)$/);
    if (m && m[1].trim() && Number(m[2]) >= 1 && Number(m[2]) <= 10) { line = m[1].trim(); skill = Number(m[2]); rated = true; }
    const name = line.slice(0, 40);
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    out.push({ name, skill, rated });
    if (out.length === MAX_PLAYERS) break;
  }
  return out;
}

/** How many teams: mode 'teams' uses value directly, mode 'size' fits value players per team. Never more teams than players. */
export function teamCount(players, mode, value) {
  const v = Math.max(1, Math.floor(Number(value)) || 1);
  const n = mode === 'size' ? Math.ceil(players / v) : v;
  return Math.max(1, Math.min(n, players));
}

/**
 * Teams whose sizes differ by at most one. With balance on, strongest players are placed first,
 * each onto the smallest team with the lowest skill total, so totals end up close. Ties break at random.
 */
export function buildTeams(players, count, balance = false, rand = randomInt) {
  const n = Math.max(1, Math.min(count, players.length));
  const teams = Array.from({ length: n }, () => ({ members: [], total: 0 }));
  let order = shuffle(players, rand);
  if (balance) order = order.sort((a, b) => b.skill - a.skill); // sort is stable, so equal skills keep the shuffled order
  for (const p of order) {
    const minSize = Math.min(...teams.map(t => t.members.length));
    const open = teams.filter(t => t.members.length === minSize);
    const target = balance
      ? open.reduce((best, t) => (t.total < best.total ? t : best))
      : open[rand(open.length)];
    target.members.push(p);
    target.total += p.skill;
  }
  return balance ? teams : shuffle(teams, rand);
}

export const TEAM_NAMES = ['Red', 'Blue', 'Green', 'Gold', 'Purple', 'Orange', 'Teal', 'Pink', 'Silver', 'Black', 'White', 'Lime', 'Navy', 'Coral', 'Sky', 'Olive'];
export const teamName = i => (i < TEAM_NAMES.length ? `Team ${TEAM_NAMES[i]}` : `Team ${i + 1}`);

/** Plain text for a group chat. Shows skill totals only when they were used. */
export function teamsText(teams, showTotals = false) {
  return teams.map((t, i) => `${teamName(i)}${showTotals ? ` (total ${t.total})` : ''}: ${t.members.map(m => m.name).join(', ')}`).join('\n');
}
