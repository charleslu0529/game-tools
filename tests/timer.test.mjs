// Run with: node tests/timer.test.mjs
import assert from 'node:assert/strict';
import { parseTurn, newTimer, start, pause, next, remaining, running, formatTime } from '../timer/timer.js';

assert.equal(parseTurn('90'), 90);
assert.equal(parseTurn(' 1:30 '), 90);
assert.equal(parseTurn('2m'), 120);
assert.equal(parseTurn('1m 15s'), 75);
assert.equal(parseTurn('45s'), 45);
for (const bad of ['', '0', 'abc', '1:75', '-5', '3601', 'm', '1.5']) assert.equal(parseTurn(bad), null, bad);

let t = newTimer(['Ana', 'Ben', 'Cy'], 60);
assert.equal(running(t), false);
assert.equal(remaining(t, 0), 60000);
t = start(t, 1000);
assert.equal(remaining(t, 11000), 50000);
t = pause(t, 11000);
assert.equal(remaining(t, 99999), 50000); // paused clock doesn't move
t = start(t, 20000);
assert.equal(remaining(t, 30000), 40000);
assert.equal(start(t, 50000), t); // starting twice changes nothing

t = next(t, 30000);
assert.deepEqual([t.current, t.round, remaining(t, 30000), running(t)], [1, 1, 60000, true]);
t = next(next(t, 30000), 30000);
assert.deepEqual([t.current, t.round], [0, 2]); // wraps to a new round
t = next(t, 30000, -1);
assert.deepEqual([t.current, t.round], [2, 1]); // back across the round line
t = next(next(next(t, 0, -1), 0, -1), 0, -1);
assert.deepEqual([t.current, t.round], [0, 1]); // can't go before the first turn

let p = pause(newTimer(['Solo'], 10), 0);
p = next(p, 0);
assert.deepEqual([p.current, p.round, running(p)], [0, 2, false]);

assert.equal(formatTime(65000), '1:05');
assert.equal(formatTime(8001), '0:09');
assert.equal(formatTime(0), '0:00');
assert.equal(formatTime(-4500), '+0:04');
assert.equal(formatTime(3600000), '60:00');
console.log('timer tests passed');
