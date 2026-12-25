import test from 'node:test';
import assert from 'node:assert/strict';
import { SOLO } from './public/solo.js';
const D = 1 / 60;
const BOT = {
  karate: (m, G, f) => { if (f % 4) return; const o = m.s.foes.find(o => !o.out && !o.kid && Math.abs(o.x - 180) < 76); if (o && !m.s.foes.some(k => k.kid && !k.out && k.d === o.d && Math.abs(k.x - 180) < Math.abs(o.x - 180))) m.hit(o.d); },
  eggrolls: (m) => { m.s.rolls.some(r => Math.abs(r.x - m.NX) < r.w / 2 - 4) ? m.down() : m.up(); },
  catman: (m, G) => { if (G.t < 45) for (const n of m.s.notes) if (!n.hit && !n.miss && Math.abs(m.late(n)) < .03) m.tap(n.lane); },
  neckbeard: (m, G, f) => { if (f % 5) return; const h = m.s.hairs[0]; if (h) { m.down(h.x, h.y); m.up(); } },
  cleanroom: (m, G, f) => { if (f % 14) return; const i = m.s.P.findIndex(p => p.junk); if (i >= 0) m.bang(i); },
  bao: m => { if (Math.abs(m.s.gap()) < .06) m.down(); },
  sally: m => { m.s.look > 0 || m.s.warn > 0 && m.s.warn < .15 ? m.up() : m.down(); },
  sidecar: (m, G) => { const bad = m.s.it.filter(o => /hole|snowman/.test(o.k) && o.y > m.Y - 170 && o.y < m.Y + 40), good = m.s.it.filter(o => !/hole|snowman/.test(o.k) && o.y < m.Y); const risk = x => bad.reduce((a, o) => a + (o.x > x - 32 && o.x < x + m.SX + 38 ? 100 : 0), 0) - good.reduce((a, o) => a + (Math.abs(o.x - x - m.SX) < 20 ? 5 : 0), 0) + Math.abs(x - m.s.x) * .02; let best = m.s.x; for (let x = 54; x <= 260; x += 8) if (risk(x) < risk(best)) best = x; m.s.x += Math.max(-7, Math.min(7, best - m.s.x)); },
  van: (m, G, f) => { if (f % 10) return; const ok = i => !(m.s.w[i].warn > 0 || m.s.w[i].seen > 0); const sn = m.s.w.findIndex((w, i) => w.snack && ok(i)); if (sn >= 0) m.go(sn); else if (!ok(m.s.at)) { const i = [0, 1, 2, 3].find(ok); if (i >= 0) m.go(i); } },
};
const ctx = new Proxy({}, { get: (t, k) => k === 'measureText' ? () => ({ width: 9 }) : () => {}, set: () => true });
function run(k, bot, H) {
  const def = SOLO[k]; let over = false; const G = { W: 360, H, t: 0, score: 0, add(n) { assert.ok(Number.isInteger(n)); G.score = Math.max(0, G.score + n); }, pop() {}, beep(...a) { assert.ok(a.every(x => typeof x !== 'number' || Number.isFinite(x))); }, end() { over = true; } }, m = def.make(G); let f = 0;
  while (!over && f < 6000) { G.t += D; if (def.secs && G.t >= def.secs) break; m.update(D); if (!over) bot?.(m, G, f); if (f % 30 === 0) m.draw(ctx); f++; }
  return { score: G.score, secs: G.t, ended: over || !!def.secs };
}
for (const k of Object.keys(SOLO)) test(`${k} plays at every screen height and stays short`, t => {
  const got = [514, 620, 700, 800].map(H => run(k, BOT[k], H)), idle = run(k, null, 700);
  t.diagnostic(`${k}: bot ${got.map(g => `${g.score} in ${g.secs.toFixed(0)}s`).join(', ')}; doing nothing: ${idle.score}`);
  for (const g of got) { assert.ok(g.ended); if (k !== 'catman') assert.ok(g.secs <= 35); assert.ok(g.score > 15, `only ${g.score}`); assert.ok(g.score <= SOLO[k].max); assert.ok(g.score > idle.score * 1.5); }
});

test('Cat Man speeds up, loops, ends on the fifth miss, and mashing does not pay', () => {
  const go = bot => { let over = false; const G = { W: 360, H: 640, t: 0, score: 0, add(n) { G.score = Math.max(0, G.score + n); }, pop() {}, beep() {}, end() { over = true; } }, m = SOLO.catman.make(G); for (let f = 0; !over && f < 6000; f++) { G.t += 1 / 60; m.update(1 / 60); if (!over) bot(m, G, f); } return { m, G, over }; };
  const idle = go(() => {}); assert.ok(idle.over && idle.m.s.missed === 5 && idle.G.t < 8);
  const pro = go(m => { for (const n of m.s.notes) if (!n.hit && !n.miss && Math.abs(m.late(n)) < .05) m.tap(n.lane); }); assert.ok(!pro.over && pro.m.s.rate > 2, 'keeps going past one song');
  const mash = go((m, G, f) => { if (f % 6 === 0) for (let i = 0; i < 4; i++) m.tap(i); }); assert.ok(mash.G.score < 60, `mashing scored ${mash.G.score}`);
});

test('Clean Room: letting Sally sleep pays, waking her three times ends it', () => {
  const go = (bot, secs = 30) => { let over = false; const G = { W: 360, H: 640, t: 0, score: 0, add(n) { G.score = Math.max(0, G.score + n); }, pop() {}, beep() {}, end() { over = true; } }, m = SOLO.cleanroom.make(G); let naps = 0; for (let f = 0; !over && G.t < secs; f++) { G.t += 1 / 60; m.update(1 / 60); naps += m.s.P.some(p => p.sally > 0); if (!over) bot(m, G, f); assert.ok(m.s.P.every(p => !(p.junk && p.sally > 0)), 'never laundry and Sally on one drum'); assert.ok(m.s.P.filter(p => p.sally > 0).length < 2, 'there is one Sally'); } return { s: m.s, G, over, naps }; };
  const good = go((m, G, f) => { if (f % 14 === 0) { const i = m.s.P.findIndex(p => p.junk); if (i >= 0) m.bang(i); } }); assert.ok(!good.over && good.s.woke === 0 && good.naps > 500);
  const mash = go((m, G, f) => { if (f % 6 === 0) m.bang(f / 6 % 5); }); assert.ok(mash.over && mash.s.woke === 3 && mash.G.score < good.G.score / 3);
});

test('Char Siu Bao: 3 pinches, then 4, then 5; each pinch flips the spin; missing just goes round again', () => {
  const G = { W: 360, H: 640, t: 0, score: 0, add(n) { G.score = Math.max(0, G.score + n); }, pop() {}, beep() {}, end() {} }, m = SOLO.bao.make(G), sizes = []; let done = -1, v = 0;
  for (let f = 0; f < 60 * 30; f++) { G.t += 1 / 60; m.update(1 / 60); if (m.s.done !== done) { done = m.s.done; sizes.push(m.s.m.length); assert.ok(m.s.speed() > v); v = m.s.speed(); } if (Math.abs(m.s.gap()) < .1) { const d = m.s.dir; m.down(); assert.equal(m.s.dir, -d); } }
  assert.deepEqual(sizes.slice(0, 6), [3, 3, 4, 4, 4, 5]);
  const l = SOLO.bao.make(G), cur = l.s.cur; let passes = 0, was = false; for (let f = 0; f < 600; f++) { l.update(1 / 60); const near = Math.abs(l.s.gap()) < .3; if (near && !was) passes++; was = near; } assert.ok(passes >= 3 && l.s.cur === cur && l.s.done === 0);
});

test('Sidecar: every present falls where the sidecar can go', () => {
  const G = { W: 360, H: 640, t: 0, score: 0, add() {}, pop() {}, beep() {}, end() {} }, m = SOLO.sidecar.make(G); m.key(-99); const lo = m.s.x + m.SX; m.key(99); const hi = m.s.x + m.SX; let n = 0;
  for (let f = 0; f < 18000; f++) { G.t = f / 60 % 30; m.update(1 / 60); for (const o of m.s.it) if (o.k === 'gift' || o.k === 'gold') { n++; assert.ok(o.x >= lo && o.x <= hi, `present at ${o.x}`); } } assert.ok(n > 1000);
});
test('Char Siu Bao: the nearer the middle, the more a pinch is worth', () => {
  const at = q => { let got = 0; const G = { W: 360, H: 640, t: 1, score: 0, add(n) { got += n; }, pop() {}, beep() {}, end() {} }, m = SOLO.bao.make(G); m.s.a -= m.s.gap(); m.s.a += q * m.s.win(); m.down(); return got; };
  assert.deepEqual([0, .4, .7, .97, 1.05].map(at), [5, 3, 2, 1, -1]); assert.equal(at(-.4), 3);
});
