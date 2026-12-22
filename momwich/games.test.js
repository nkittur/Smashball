import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAMES, ANALOGIES } from './public/games.js';
import { buildMaze, FOES, SIZE } from './public/maze.js';
import { GAME_MAX, arcade, validGameScore } from './lib.js';

// Skilled bots: prove each game can be scored in, always ends, and stays under the server's ceiling.
const D = 1 / 60, BOT = {
  raisins: (m, G) => { // walk to the nearest crumb, steering around whoever is close
    const s = m.s, p = s.p, near = s.foes.filter(f => !f.eyes && !(f.wait > 0) && s.fright <= 0), risk = (x, y) => near.some(f => Math.abs(f.x - x) + Math.abs(f.y - y) < 3);
    if (G.t > 200) return; if (near.some(f => Math.abs(f.x - p.x) + Math.abs(f.y - p.y) < 2)) s.sneakNow();
    const X = p.x + (p.d?.[0] || 0), Y = p.y + (p.d?.[1] || 0), k0 = `${s.level},${X},${Y}`; if (p.d && s.k0 === k0) return; s.k0 = k0; // decide once per tile
    const seen = new Set([`${X},${Y}`]), q = [[X, Y, null]]; for (const [x, y, first] of q) { if (first && (s.dots.has(`${x},${y}`) || s.cookie && x === SIZE.MX && y === SIZE.MID)) return s.want(...first); for (const d of [[0, -1], [-1, 0], [0, 1], [1, 0]]) { const a = x + d[0], b = y + d[1], k = `${a},${b}`; if (a < 0 || a >= SIZE.CW || seen.has(k) || !s.can(a, b) || risk(a, b)) continue; seen.add(k); q.push([a, b, first || d]); } }
  },
  bowels: (m, G) => { const z = m.s.d + G.H - m.s.py, dx = m.s.mid(z + 8) - m.s.x; m.down(0, 0); m.move(dx, 0); m.up(); if (G.t > 60) m.key(99); },
  cowboy: (m, G) => { const h = m.s.herd.find(h => h.x > 40 && h.x < 320); if (h && !m.s.rope) m.down(h.x + h.v * .32, h.y); },
  access: (m, G, f) => { if (f % 40 === 0) m.down(m.s.ok ? 300 : 20, 500); },
  punching: (m, G, f) => { if (f % 6 === 0) m.down(m.s.x, m.s.y); },
  swapna: (m, G, f) => { const s = m.s; if (s.rock || f % 30) return; const t = 1.1, sway = Math.sin((G.t + t) * .8) * 24, p = s.bride, [x, y] = s.home, vx = (p.x0 + sway - x) / t, vy = (p.y - y - s.GR / 2 * t * t) / t; m.down(200, 300); m.move(200 - vx / s.K, 300 - vy / s.K); m.up(); },
  sauna: (m) => { m.s.v < m.s.z ? m.down() : m.up(); },
  gin: (m) => { if (m.s.st === 'ready') m.down(); else if (m.s.st === 'pour' && m.s.lv > m.s.goal - .01) m.up(); },
  golf: (m) => { const s = m.s; if (s.b || s.rest && s.done === s.n || s.done === s.n) return; s.done = s.n; const t = .95, [x, y] = s.home; const vx = (s.t[0] - x - s.wind * t * t / 2) / t, vy = (s.t[1] - y - 450 * t * t) / t; const k = 5.2; m.down(200, 400); m.move(200 - vx / k, 400 - vy / k); m.up(); },
  klinke: (m, G, f) => { const t = m.s.st[0]; if (!t) return; if (f % 2) m.down(t.x, t.y); else m.move(t.x + 14, t.y); },
  ursa: (m, G, f) => { if (m.s.st === 'go' && f % 20 === 0) m.down(...m.P[(m.s.seq[m.s.i] + (G.score > 11 ? 1 : 0)) % 7]); },
  engines: (m, G, f) => { if (f % 60 === 0) m.down(...m.s.spot(m.s.opts.indexOf(m.s.ans))); },
  wiener: (m, G, f) => { if (f % 8 || G.t > 60) return; const r = m.s.rows.find(r => r.y < m.s.y + 60); if (!r) return; const ok = i => r.it[i] === null || r.it[i] === 'bun'; if (!ok(m.s.lane)) { const best = [0, 1, 2].filter(ok).sort((a, b) => Math.abs(a - m.s.lane) - Math.abs(b - m.s.lane))[0]; m.down(best > m.s.lane ? 300 : 20, 0); } },
  subzero: (m, G) => { if (Math.abs(m.s.cur.x - m.s.pile.at(-1).x) < 5 || G.t > 80) m.down(); },
};
function run(k, bot, H = 700) {
  const def = GAMES[k]; let over = false;
  const G = { W: 360, H, t: 0, score: 0, add(n) { assert.ok(Number.isInteger(n)); G.score = Math.max(0, G.score + n); }, pop() {}, beep() {}, img() {}, end() { over = true; } };
  const m = def.make(G); let f = 0;
  while (!over && f < 60 * 400) { G.t += D; if (def.secs && G.t >= def.secs) break; m.update(D); if (!over) bot?.(m, G, f); f++; }
  return { score: G.score, secs: G.t, ended: over || !!def.secs };
}
for (const k of Object.keys(GAMES)) test(`${k} is playable at every screen height`, t => {
  const got = [514, 620, 700, 800].map(H => run(k, BOT[k], H));
  t.diagnostic(got.map(g => `${g.score} in ${g.secs.toFixed(0)}s`).join(', '));
  for (const g of got) { assert.ok(g.ended, 'never ends'); assert.ok(g.secs <= 35, `ran ${g.secs}s`); assert.ok(g.score > 4, `only ${g.score}`); assert.ok(g.score <= GAME_MAX[k]); }
});
test('eggs, games and server ceilings all list the same 14', () => {
  const eggs = [...readFileSync(new URL('./public/eggs.js', import.meta.url), 'utf8').matchAll(/^  (\w+): \{ name:/gm)].map(m => m[1]).sort();
  assert.equal(eggs.length, 14);
  assert.deepEqual(Object.keys(GAMES).sort(), eggs); assert.deepEqual(Object.keys(GAME_MAX).sort(), eggs);
});
test('arcade boards and overall points', () => {
  const a = arcade([{ game: 'gin', voter: 'v2', name: 'B', score: 5, place: 2 }, { game: 'gin', voter: 'v1', name: 'A', score: 9, place: 1 }, { game: 'golf', voter: 'v2', name: 'B', score: 80, place: 1 }], 'v1');
  assert.deepEqual(a.boards.gin, [{ name: 'A', score: 9, me: true }, { name: 'B', score: 5, me: false }]);
  assert.deepEqual(a.overall.map(p => [p.name, p.points, p.firsts]), [['B', 19, 1], ['A', 10, 1]]);
  assert.ok(!JSON.stringify(a).includes('v2'));
});
test('score checks', () => { assert.ok(validGameScore('gin', 500)); for (const [g, s] of [['gin', 501], ['gin', 0], ['gin', 1.5], ['nope', 1], ['constructor', 1]]) assert.ok(!validGameScore(g, s)); });
test('300 random mazes: every crumb reachable, no dead ends', () => {
  for (let n = 0; n < 300; n++) {
    const m = buildMaze(), all = m.flatMap((r, y) => r.map((v, x) => v && `${x},${y}`).filter(Boolean)), seen = new Set([`${SIZE.MX},${SIZE.PY}`]), q = [[SIZE.MX, SIZE.PY]];
    for (const [x, y] of q) { const out = [[0, -1], [-1, 0], [0, 1], [1, 0]].map(([a, b]) => [(x + a + SIZE.CW) % SIZE.CW, y + b]).filter(([a, b]) => m[b]?.[a]); assert.ok(out.length >= 2, `dead end at ${x},${y}`); for (const [a, b] of out) if (!seen.has(`${a},${b}`)) { seen.add(`${a},${b}`); q.push([a, b]); } }
    assert.equal(seen.size, all.length); for (const k of ['5,5', '1,3', '9,3', '1,9', '9,9']) assert.ok(seen.has(k));
  }
});
test('the other thirteen eggs are the hunters', () => assert.deepEqual([...Object.keys(FOES), 'raisins'].sort(), Object.keys(GAMES).sort()));
test('every analogy has four different answers and no repeats', () => {
  for (const a of ANALOGIES) { assert.equal(a.length, 7, a.join()); assert.equal(new Set(a.slice(3)).size, 4, a.join()); assert.ok(a.every(w => w.trim() === w && w)); }
  assert.equal(new Set(ANALOGIES.map(a => a.slice(0, 4).join())).size, ANALOGIES.length);
});
test('the meatball never sits still', () => {
  const G = { W: 360, H: 600, t: 0, score: 0, add() {}, pop() {}, beep() {} }, m = GAMES.punching.make(G); let far = 0, x = m.s.x, y = m.s.y;
  for (let f = 1; f <= 600; f++) { G.t += D; m.update(D); if (f % 60 === 0) { far = Math.hypot(m.s.x - x, m.s.y - y); x = m.s.x; y = m.s.y; } if (f % 30 === 0) { m.down(m.s.x, m.s.y); m.update(D); assert.ok(Math.hypot(m.s.vx, m.s.vy) > 400); } assert.ok(m.s.x >= m.s.r - 1 && m.s.x <= 361 - m.s.r && m.s.y >= 56 && m.s.y <= 600); }
});
