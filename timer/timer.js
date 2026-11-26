// Pure logic for the turn timer. timer/index.html and tests/timer.test.mjs both import it.
// State: { players, turnMs, current, round, left, endsAt }. While running, endsAt is a clock time (ms);
// while paused, endsAt is null and left holds the time remaining. left can go negative (overtime).

export const MAX_TURN_S = 3600;

/** Reads "90", "1:30" or "1m30s" as seconds (1 to 3600). Returns null for anything else. */
export function parseTurn(text) {
  const s = String(text).trim().toLowerCase();
  let m = s.match(/^(\d+)$/);
  let secs = m ? +m[1] : null;
  if ((m = s.match(/^(\d+):([0-5]\d)$/))) secs = +m[1] * 60 + +m[2];
  if ((m = s.match(/^(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?$/)) && (m[1] || m[2])) secs = (+m[1] || 0) * 60 + (+m[2] || 0);
  return secs >= 1 && secs <= MAX_TURN_S ? secs : null;
}

export function newTimer(players, turnSeconds) {
  return { players: [...players], turnMs: turnSeconds * 1000, current: 0, round: 1, left: turnSeconds * 1000, endsAt: null };
}

export const running = t => t.endsAt !== null;
export const remaining = (t, now) => (running(t) ? t.endsAt - now : t.left);
export const start = (t, now) => (running(t) ? t : { ...t, endsAt: now + t.left });
export const pause = (t, now) => (running(t) ? { ...t, left: t.endsAt - now, endsAt: null } : t);

/** Ends the turn: moves to the next (or previous, step -1) player with a full clock, keeping run/pause as it was. */
export function next(t, now, step = 1) {
  const n = t.players.length;
  const raw = t.current + step;
  const fresh = { left: t.turnMs, endsAt: running(t) ? now + t.turnMs : null };
  if (raw < 0 && t.round === 1) return { ...t, ...fresh }; // no one before the first turn: just restart it
  return { ...t, ...fresh, current: ((raw % n) + n) % n, round: t.round + (raw >= n ? 1 : raw < 0 ? -1 : 0) };
}

/** "1:05", "0:09"; overtime shows as "+0:04". Rounds up while time is left, so it reads 0:00 only at zero. */
export function formatTime(ms) {
  const over = ms < 0;
  const s = over ? Math.floor(-ms / 1000) : Math.ceil(ms / 1000);
  return `${over ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
