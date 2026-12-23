// The fourteen minigames. Each make(G) returns { draw, update?, down?, move?, up?, key? } and talks to the page only through G:
// G.W/G.H (size; W is always 360), G.add(points, x, y), G.pop(text, x, y), G.end(), G.beep(...), G.img(name).
// No DOM in here, so games.test.js can play them with bots.
import { raisins } from './maze.js?v=83a7d22e8c';
const TAU = Math.PI * 2, INK = '#2a1a12', RED = '#d7261e', CREAM = '#fffdf6', CRUST = '#c77d33', LEAF = '#7fae3d', YEL = '#ffdf5d', PINK = '#f28c9c';
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b, c, d) => Math.hypot(a - c, b - d);

function box(g, x, y, w, h, r, fill, line = INK, lw = 3) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
function dot(g, x, y, r, fill, line = INK, lw = 3) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } }
export function word(g, t, x, y, size = 24, fill = CREAM, align = 'center') { g.font = `${size}px Bagel, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(t, x, y); }
function fit(g, t, x, y, size, fill, max) { g.font = `${size}px Bagel, sans-serif`; word(g, t, x, y, Math.min(size, size * max / g.measureText(t).width), fill); }
function sandwich(g, x, y, w = 50, mid = PINK, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(w / 50, w / 50);
  box(g, -25, 7, 50, 11, 5, CRUST, INK, 2.5); box(g, -27, 1, 54, 7, 3, mid, INK, 2.5); box(g, -27, -5, 54, 7, 3, LEAF, INK, 2.5);
  g.beginPath(); g.moveTo(-25, -4); g.quadraticCurveTo(-24, -24, 0, -24); g.quadraticCurveTo(24, -24, 25, -4); g.closePath(); g.fillStyle = CRUST; g.fill(); g.stroke();
  g.fillStyle = '#ffefc4'; for (const [a, b] of [[-9, -14], [2, -18], [11, -12]]) g.fillRect(a, b, 4, 2.5); g.restore();
}
const FILL = [PINK, YEL, RED, '#8a4524', '#b9773a'];

// Info Bowels: too many browser tabs, one digestive system. Every tab swallowed trails behind and speeds things up.
const TABS = ['New Tab', 'New Tab (2)', 'Inbox (4,812)', 'is burrito sandwich', 'Untitled document', 'why stomach hurts', 'Cheap flights Ohio', 'Accept all cookies?', 'recipe, 9,000 words', 'Mom’s Facebook', 'Read later (2019)', 'how to close tabs', 'Cart (1 pickle)', 'Is mayo a drink', 'Wi-Fi password???', 'Video, paused 2021', 'ham near me', 'Page not found'];
function tab(g, x, y, c, k = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.beginPath(); g.moveTo(-27, 11); g.quadraticCurveTo(-21, 11, -20, 4); g.lineTo(-19, -5); g.quadraticCurveTo(-18, -11, -12, -11); g.lineTo(12, -11); g.quadraticCurveTo(18, -11, 19, -5); g.lineTo(20, 4); g.quadraticCurveTo(21, 11, 27, 11); g.closePath();
  g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); dot(g, -11, 0, 4, c, null); g.fillStyle = '#a9a9b2'; g.fillRect(-4, -2, 10, 4); g.lineWidth = 1.8; g.beginPath(); g.moveTo(10, -3); g.lineTo(15, 3); g.moveTo(15, -3); g.lineTo(10, 3); g.stroke(); g.restore();
}
const bowels = G => {
  const s = { d: 0, x: G.W / 2, py: G.H * .66, n: 1, food: [], tail: [] }, trail = [], hue = [RED, '#3f6fd8', '#4a7328', '#e0a100', '#7b5aa6', '#e8742c']; let last = null, pts = 0, gear = 1, next = 700, gulp = 0;
  s.mid = z => { const k = clamp(z / 500 - .8, 0, 1); return G.W / 2 + k * (Math.sin(z / 170) * 68 + Math.sin(z / 73 + 1) * 26); };
  s.half = z => 62 - Math.min(52, z / 300);
  const Y = z => s.d + G.H - z, fx = f => s.mid(f.z) + f.o * Math.max(0, s.half(f.z) - 20);
  return { s,
    update(dt) {
      s.d += dt * 170 * Math.exp(G.t * .065) * (1 + (s.n - 1) * .008); const z = s.d + G.H - s.py; gulp = Math.max(0, gulp - dt * 5);
      if (G.t > gear * 5) { G.pop(['FASTER', 'FASTER!', 'FASTER!!', 'TOO FAST', 'WAY TOO FAST', 'OH NO'][Math.min(gear - 1, 5)], G.W / 2, G.H * .3); G.beep(300 + gear * 90, .3, 'sawtooth', 0, 600 + gear * 180, .05); gear++; }
      while (s.d / 20 > pts + 1) { pts++; G.add(1); }
      while (next < s.d + G.H + 60) { s.food.push({ z: next, o: R(-1, 1), c: pick(hue) }); next += R(150, 230) + G.t * 14; }
      s.food = s.food.filter(f => { const near = Math.abs(f.z - z) < 24 && Math.abs(fx(f) - s.x) < 32; if (near) { s.n++; gulp = 1; s.tail.unshift(f.c); G.add(5); G.pop(pick(TABS), G.W / 2, G.H * .17); G.beep(260, .14, 'sine', 0, 720, .12); } return !near && Y(f.z) < G.H + 40; });
      trail.push([z, s.x]); while (trail.length > 2 && trail[1][0] < z - 420) trail.shift();
      if (Math.abs(s.x - s.mid(z)) > s.half(z) - 10) { G.beep(110, .5, 'sawtooth'); G.end(s.n === 1 ? 'Indigestion. Over one single tab.' : `Indigestion. You had ${s.n} tabs open.`); }
    },
    down(x) { last = x; }, move(x) { if (last !== null) { s.x = clamp(s.x + (x - last) * 1.15, 0, G.W); last = x; } }, up() { last = null; }, key(d) { s.x = clamp(s.x + d * 14, 0, G.W); },
    draw(g) {
      const edge = k => { const a = []; for (let y = -20; y <= G.H + 20; y += 12) { const z = s.d + G.H - y; a.push([s.mid(z) + k * s.half(z), y]); } return a; };
      const l = edge(-1), r = edge(1); g.beginPath(); l.concat(r.slice().reverse()).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = PINK; g.fill();
      g.lineWidth = 11; g.lineJoin = 'round'; g.strokeStyle = '#c75a70'; for (const e of [l, r]) { g.beginPath(); e.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.lineWidth = 3; g.globalAlpha = .5; for (let y = (s.d % 48) - 48; y < G.H + 48; y += 48) { const z = s.d + G.H - y; g.beginPath(); g.arc(s.mid(z), y - 40, s.half(z) * 1.1, .7, Math.PI - .7); g.stroke(); } g.globalAlpha = 1;
      for (const f of s.food) tab(g, fx(f), Y(f.z), f.c, .8, Math.sin(G.t * 4 + f.z) * .15);
      const z = s.d + G.H - s.py, n = Math.min(s.tail.length, 14); for (let i = n; i > 0; i--) { const zi = z - i * 25; let p = trail[0]; for (let j = trail.length - 1; j >= 0; j--) if (trail[j][0] <= zi) { p = trail[j]; break; } if (Y(zi) < G.H + 20) tab(g, p ? p[1] : s.x, Y(zi), s.tail[i - 1], .72 - i * .012); }
      tab(g, s.x, s.py, '#3f6fd8', 1 + gulp * .3); word(g, `${s.n} tab${s.n === 1 ? '' : 's'} open`, 74, G.H - 26, 20);
    } };
};

const cowboy = G => {
  const s = { herd: [], rope: null }, me = [G.W / 2, G.H - 120], rows = [.18, .33, .48]; let wait = 0;
  return { s,
    update(dt) {
      if ((wait -= dt) <= 0) { const r = Math.floor(R(0, 3)), dir = pick([-1, 1]), gold = Math.random() < .1; s.herd.push({ x: dir > 0 ? -30 : G.W + 30, y: G.H * rows[r], v: dir * (R(75, 110) + (2 - r) * 28 + G.t * 2) * (gold ? 1.5 : 1), p: gold ? 8 : 3 - r, gold, mid: pick(FILL) }); wait = R(.45, .85); }
      for (const h of s.herd) h.x += h.v * dt; s.herd = s.herd.filter(h => h.x > -60 && h.x < G.W + 60);
      if (s.rope && (s.rope.t += dt) >= .32 && !s.rope.done) { s.rope.done = true; const got = s.herd.filter(h => dist(h.x, h.y, s.rope.x, s.rope.y) < 40); for (const h of got) { G.add(h.p, h.x, h.y - 25); s.herd.splice(s.herd.indexOf(h), 1); } G.beep(got.length ? 620 : 170, .12); }
      if (s.rope && s.rope.t > .5) s.rope = null;
    },
    down(x, y) { if (!s.rope && y < G.H - 170) { s.rope = { x, y, t: 0 }; G.beep(300, .2, 'sine', 0, 600); } },
    draw(g) {
      g.fillStyle = '#d99a4e'; for (const r of rows) g.fillRect(0, G.H * r + 20, G.W, 6);
      for (const h of s.herd) { if (h.gold) dot(g, h.x, h.y, 32 + Math.sin(G.t * 10) * 3, YEL, null); const k = Math.sin(h.x / 7) * 6; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(h.x - 10, h.y + 16); g.lineTo(h.x - 10 + k, h.y + 28); g.moveTo(h.x + 10, h.y + 16); g.lineTo(h.x + 10 - k, h.y + 28); g.stroke(); sandwich(g, h.x, h.y, 46, h.mid); }
      g.drawImage(G.img('cowboy'), me[0] - 85, G.H - 150, 170, 138);
      if (s.rope) { const u = Math.min(1, s.rope.t / .32), x = me[0] + (s.rope.x - me[0]) * u, y = me[1] + (s.rope.y - me[1]) * u; g.strokeStyle = '#fff1c9'; g.lineWidth = 4; g.beginPath(); g.moveTo(...me); g.quadraticCurveTo(x + 30, (y + me[1]) / 2, x, y + 16); g.stroke(); g.beginPath(); g.ellipse(x, y, 40 * u, 24 * u, 0, 0, TAU); g.stroke(); }
    } };
};

// [sandwich, where it's from, places too arguable to use as the wrong answer]
export const MENU = [
  ['Bánh mì', 'Vietnam'], ['Katsu sando', 'Japan'], ['Fruit sando', 'Japan'], ['Vada pav', 'India', 'Pakistan'], ['Bombay sandwich', 'India', 'Pakistan'], ['Gua bao', 'Taiwan', 'China'],
  ['Roti john', 'Singapore'], ['Kaya toast', 'Singapore'], ['Inkigayo sandwich', 'South Korea'], ['Gilgeori toast', 'South Korea'], ['Roujiamo', 'China', 'Taiwan'], ['Bun kebab', 'Pakistan', 'India'],
];
const PLACES = [...new Set(MENU.map(m => m[1])), 'Wisconsin', 'Belgium', 'Ohio'];
const access = G => {
  const s = {}; let hold = 0, msg = '', slide = 0, last = '';
  const deal = () => { let m; do m = pick(MENU); while (m[0] === last); last = m[0]; s.ok = Math.random() < .5; s.name = m[0]; s.home = m[1]; s.from = s.ok ? m[1] : pick(PLACES.filter(p => p !== m[1] && p !== m[2])); msg = ''; slide = 1; };
  deal();
  const answer = yes => { if (hold > 0) return; if (yes === s.ok) { G.add(1, G.W / 2, G.H * .22); G.beep(880, .08); hold = .12; msg = yes ? 'COME ON IN' : 'NICE TRY'; } else { G.add(-1, G.W / 2, G.H * .22); G.beep(120, .4, 'sawtooth'); hold = 1.1; msg = s.home; } };
  return { s, update(dt) { slide = Math.max(0, slide - dt * 7); if (hold > 0 && (hold -= dt) <= 0) deal(); }, down(x) { answer(x > G.W / 2); }, key(d) { if (d) answer(d > 0); },
    draw(g) {
      g.save(); g.translate(slide * 40, 0); g.fillStyle = RED; g.fillRect(G.W / 2 - 9, 0, 18, G.H * .26); box(g, 40, G.H * .25, 280, 220, 16, CREAM); word(g, 'ALL ACCESS PASS', G.W / 2, G.H * .25 + 32, 20, RED);
      fit(g, s.name, G.W / 2, G.H * .25 + 92, 38, INK, 250); word(g, msg ? '' : 'from', G.W / 2, G.H * .25 + 130, 18, '#5d4a3e'); fit(g, msg || s.from, G.W / 2, G.H * .25 + 168, 32, msg ? RED : INK, 250); g.restore();
      box(g, 14, G.H - 150, 160, 100, 14, RED, CREAM); box(g, 186, G.H - 150, 160, 100, 14, '#4a7328', CREAM); word(g, 'FAKE', 94, G.H - 100, 30); word(g, 'LEGIT', 266, G.H - 100, 30);
    } };
};

const punching = G => {
  const s = { x: G.W / 2, y: G.H * .45, r: 70, vx: 150, vy: -110 }; let sq = 0, n = 0;
  // Always on the move: it cruises, speeds up with the clock, and every punch sends it flying off the walls.
  return { s, update(dt) {
      sq = Math.max(0, sq - dt * 8); s.r = 70 - Math.min(22, G.t * 2.2); const v = Math.hypot(s.vx, s.vy) || 1, cruise = 170 + G.t * 14, k = 1 + (cruise / v - 1) * Math.min(1, dt * 3.5); s.vx *= k; s.vy *= k; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx); } if (s.x > G.W - s.r) { s.x = G.W - s.r; s.vx = -Math.abs(s.vx); } if (s.y < s.r + 56) { s.y = s.r + 56; s.vy = Math.abs(s.vy); } if (s.y > G.H - s.r - 10) { s.y = G.H - s.r - 10; s.vy = -Math.abs(s.vy); }
    },
    down(x, y) { if (dist(x, y, s.x, s.y) > s.r + 14) return G.beep(90, .1); n++; sq = 1; G.add(1, x, y - 30); G.beep(150 + n, .1, 'triangle', 0, 50, .3); const a = Math.atan2(s.y - y, s.x - x) + R(-.9, .9); s.vx = Math.cos(a) * 620; s.vy = Math.sin(a) * 620; },
    draw(g) { g.save(); g.translate(s.x, s.y); g.rotate(Math.sin(n) * .3); g.scale(1 + sq * .22, 1 - sq * .28); dot(g, 0, 0, s.r, '#8a4a26', INK, 5); g.fillStyle = '#b56d42'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(Math.cos(i * 2.4) * s.r * .6, Math.sin(i * 2.4) * s.r * .6 * (i % 2 ? .6 : 1), 7, 0, TAU); g.fill(); } g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 5; if (sq > .2) { g.beginPath(); g.moveTo(-34, -20); g.lineTo(-16, -8); g.lineTo(-34, 4); g.moveTo(34, -20); g.lineTo(16, -8); g.lineTo(34, 4); g.stroke(); } else { dot(g, -22, -8, 7, INK, null); dot(g, 22, -8, 7, INK, null); } g.beginPath(); g.arc(0, 32, 14, Math.PI, 0); g.stroke(); g.restore(); } };
};

// The wedding: fling pebbles out of the centerpiece. Near guests are easy, the happy couple is far away and tiny.
const SKIN = ['#f2c9a0', '#d79a5b', '#a86b3c', '#7a4a2a'], HAIR = [INK, '#5b2e14', '#d9a441', '#8d8d93'], WEAR = ['#d7261e', '#3f6fa5', '#7b5aa6', '#4a7328', '#e8742c', '#c2417c'];
const swapna = G => {
  const home = [54, G.H - 138], GR = 900, K = 6.6, TOP = 1200, floor = G.H - 62;
  const s = { left: 8, rock: null, home, K, GR }; let from = null, aim = null, wait = 0, chain = 0, bits = [];
  const guest = (x, y, r, pts) => ({ x0: x, x, y, r, pts, down: 0, skin: pick(SKIN), hair: pick(HAIR), wear: pick(WEAR), ph: R(0, 6) });
  s.crowd = [[165, .53], [218, .53], [271, .53], [324, .53]].map(([x, y]) => guest(x, G.H * y, 12, 25)).concat([[190, .72], [252, .72], [314, .72]].map(([x, y]) => guest(x, G.H * y, 17, 10)));
  s.bride = { ...guest(276, G.H * .33, 7, 100), who: 'BRIDE' }; s.groom = { ...guest(298, G.H * .33, 7, 100), who: 'GROOM' }; s.cake = { x: 222, y: G.H * .33 + 4, r: 11, pts: 50, down: 0, who: 'CAKE' };
  const all = [s.bride, s.groom, s.cake, ...s.crowd];
  const launch = () => { let vx = (from[0] - aim[0]) * K, vy = (from[1] - aim[1]) * K; const m = Math.hypot(vx, vy), q = m > TOP ? TOP / m : 1; return [vx * q, vy * q]; };
  const pulled = () => from && dist(...from, ...aim) > 12;
  return { s, update(dt) {
      for (const p of all) { if (p.down > 0) p.down -= dt; } const sway = Math.sin(G.t * .8) * 24; s.bride.x = s.bride.x0 + sway; s.groom.x = s.groom.x0 + sway; for (const p of s.crowd) p.x = p.x0 + Math.sin(G.t * 1.6 + p.ph) * 5;
      for (const b of bits) { b.t += dt; b.vy += 700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < .8);
      if (wait > 0) { if ((wait -= dt) <= 0 && !s.left) G.end(G.score < 200 ? 'Nobody noticed. Then again, nobody knew you were here.' : G.score < 600 ? '“Who is that?” “Came with someone who came with someone.”' : 'Swapna has been asked to leave. So has the guest who brought Swapna, and the guest who brought that guest.'); return; }
      const k = s.rock; if (!k) return; k.vy += GR * dt; const n = Math.ceil(Math.hypot(k.vx, k.vy) * dt / 5);
      for (let i = 0; i < n; i++) { k.x += k.vx * dt / n; k.y += k.vy * dt / n; const p = all.find(p => p.down <= 0 && dist(k.x, k.y, p.x, p.y) < p.r + 5); if (!p) continue;
        chain++; const pts = p.pts * chain; p.down = p.who === 'CAKE' ? 6 : 2.2; G.add(pts, p.x, p.y - 26); if (p.who || chain > 1) G.pop(p.who ? `${p.who}!` : `x${chain} COMBO`, 180, G.H * .2 + chain * 26); G.beep(p.who ? 880 : 260, .2, p.who ? 'square' : 'triangle', 0, p.who ? 1320 : 120, .12);
        for (let j = 0; j < 9; j++) bits.push({ x: p.x, y: p.y, vx: R(-120, 120), vy: R(-240, -40), t: 0, c: p.who === 'CAKE' ? CREAM : pick([YEL, PINK, CREAM]) }); k.vx *= .7; k.vy = -230; break; }
      if (k.y > floor || k.x > G.W + 30 || k.x < -30) { if (!chain) G.beep(120, .15, 'triangle'); s.rock = null; wait = s.left ? .15 : .7; }
    },
    down(x, y) { if (!s.rock && wait <= 0 && s.left) { from = [x, y]; aim = [x, y]; } }, move(x, y) { if (from) aim = [x, y]; },
    up() { if (pulled()) { const [vx, vy] = launch(); s.rock = { x: home[0], y: home[1], vx, vy }; s.left--; chain = 0; G.beep(240, .18, 'triangle', 0, 720, .12); } from = aim = null; },
    draw(g) {
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; for (const y of [.08, .14]) { g.beginPath(); g.moveTo(0, G.H * y); g.quadraticCurveTo(180, G.H * (y + .07), 360, G.H * y); g.stroke(); for (let i = 0; i <= 12; i++) { const u = i / 12; dot(g, u * 360, G.H * y + 4 * u * (1 - u) * G.H * .035, 4, Math.sin(G.t * 3 + i + y * 90) > -.3 ? '#ffeeb0' : '#b98a4a', null); } }
      const person = p => { g.save(); g.translate(p.x, p.y); const q = p.r / 17; g.scale(q, q); if (p.down > 0) { g.rotate(Math.min(1, (2.2 - p.down) * 8) * 1.1); g.translate(0, 6); }
        g.beginPath(); g.moveTo(-10, 14); g.lineTo(10, 14); g.lineTo(p.who === 'BRIDE' ? 28 : 19, 62); g.lineTo(p.who === 'BRIDE' ? -28 : -19, 62); g.closePath(); g.fillStyle = p.who === 'BRIDE' ? '#fff' : p.who === 'GROOM' ? '#23232b' : p.wear; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
        if (p.who === 'BRIDE') { g.beginPath(); g.moveTo(-8, -18); g.lineTo(-30, 40); g.lineTo(0, 20); g.closePath(); g.fillStyle = '#ffffffcc'; g.fill(); } dot(g, 0, -3, 18, p.hair); dot(g, 0, 1, 15, p.skin); if (p.who === 'GROOM') box(g, -8, 15, 16, 7, 3, RED, null);
        if (p.down > 0) { word(g, 'x', -6, -2, 15, INK); word(g, 'x', 6, -2, 15, INK); dot(g, 0, 9, 3, INK, null); } else { dot(g, -5, 0, 2.2, INK, null); dot(g, 5, 0, 2.2, INK, null); g.beginPath(); g.arc(0, 4, 5, .2, Math.PI - .2); g.lineWidth = 2; g.stroke(); } g.restore(); };
      const table = (x, y, w, h) => { box(g, x, y, w, h, 6, CREAM); for (let i = 1; i < w / 40; i++) { g.strokeStyle = '#d8ccb4'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + i * 40, y + 10); g.lineTo(x + i * 40, y + h - 4); g.stroke(); } };
      const far = G.H * .33 + 24; box(g, 185, far, 150, 12, 3, '#c98a4a', INK, 2);
      const c = s.cake; if (c.down > 0) box(g, c.x - 12, far - 7, 24, 7, 3, '#fff', INK, 1.5); else { box(g, c.x - 12, far - 12, 24, 12, 2, '#fff', INK, 1.5); box(g, c.x - 8, far - 21, 16, 9, 2, PINK, INK, 1.5); box(g, c.x - 4, far - 28, 8, 7, 2, '#fff', INK, 1.5); }
      person(s.bride); person(s.groom); s.crowd.slice(0, 4).forEach(person); table(138, G.H * .53 + 22, 212, 34); s.crowd.slice(4).forEach(person); table(158, G.H * .72 + 30, 196, 48);
      g.fillStyle = '#5a2f4a'; g.fillRect(0, floor, G.W, 80); table(8, home[1] + 46, 96, 40); box(g, 16, home[1] + 51, 80, 31, 3, '#fff', INK, 2); word(g, 'SWAPNA', 56, home[1] + 60, 15, RED); word(g, 'guest of a guest', 56, home[1] + 74, 9, INK);
      const [hx, hy] = home; g.strokeStyle = '#7a4a2a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy + 44); g.lineTo(hx, hy + 18); g.lineTo(hx - 14, hy - 4); g.moveTo(hx, hy + 18); g.lineTo(hx + 14, hy - 4); g.stroke();
      for (const [a, b, col] of [[-26, 34, PINK], [-14, 28, YEL], [16, 30, PINK], [28, 36, '#cdb6e6']]) { dot(g, hx + a, hy + b, 8, col, INK, 2); dot(g, hx + a, hy + b, 3, CREAM, null); } box(g, hx - 24, hy + 36, 48, 14, 6, '#bfe3ea');
      let px = hx, py = hy - 4; if (pulled()) { const [vx, vy] = launch(), m = Math.hypot(vx, vy); px -= vx / m * 46 * m / TOP; py -= vy / m * 46 * m / TOP; for (let i = 1; i < 10; i++) { const t = i * .055; dot(g, hx + vx * t, hy + vy * t + GR * t * t / 2, 4.5 - i * .3, CREAM, INK, 1.5); } }
      if (!s.rock && s.left && wait <= 0) { g.strokeStyle = '#d7261e'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx - 14, hy - 4); g.lineTo(px, py); g.lineTo(hx + 14, hy - 4); g.stroke(); dot(g, px, py, 8, '#9a9aa2'); }
      g.lineCap = 'butt'; if (s.rock) dot(g, s.rock.x, s.rock.y, 7, '#9a9aa2'); for (const b of bits) { g.fillStyle = b.c; g.fillRect(b.x, b.y, 5, 5); }
      for (let i = 0; i < s.left; i++) dot(g, 122 + i * 17, G.H - 28, 6, '#9a9aa2', INK, 2); word(g, 'Pebbles', 60, G.H - 28, 20);
    } };
};

const sauna = G => {
  const s = { v: .3, z: .5, h: .14, on: false }; let vel = 0, tick = 0, puffs = [];
  return { s, update(dt) {
      vel += (s.on ? 1.5 : -1.3) * dt; vel *= 1 - 1.6 * dt; s.v += vel * dt; if (s.v < 0 || s.v > 1) { s.v = clamp(s.v, 0, 1); vel = 0; }
      const k = Math.min(1, G.t / 6); s.z = .5 + k * (Math.sin(G.t * .9) * .2 + Math.sin(G.t * 1.7 + 1) * .1); s.h = .14 - G.t * .0022;
      if ((tick += dt) >= .1) { tick -= .1; if (Math.abs(s.v - s.z) < s.h) G.add(1); } if (s.on) puffs.push({ x: R(150, 300), y: G.H * .7, t: 0 }); for (const p of puffs) { p.t += dt; p.y -= 130 * dt; } puffs = puffs.filter(p => p.t < 1.6);
    }, down() { s.on = true; G.beep(2600, .3, 'sawtooth', 0, 1800, .015); }, up() { s.on = false; },
    draw(g) {
      const y0 = G.H * .16, h = G.H * .58, Y = v => y0 + h * (1 - v), good = Math.abs(s.v - s.z) < s.h;
      box(g, 40, y0 - 8, 48, h + 16, 24, CREAM, INK, 5); g.fillStyle = LEAF; g.fillRect(44, Y(s.z + s.h), 40, s.h * 2 * h); g.fillStyle = RED; g.fillRect(56, Y(s.v), 16, y0 + h - Y(s.v)); dot(g, 64, y0 + h + 14, 28, RED, INK, 5); box(g, 30, Y(s.v) - 4, 68, 8, 4, INK, null);
      box(g, 130, G.H * .7, 200, 18, 4, '#d99a5b'); sandwich(g, 185, G.H * .7 - 28, 76, YEL, good ? Math.sin(G.t * 8) * .06 : 0); sandwich(g, 280, G.H * .7 - 24, 64); for (const p of puffs) dot(g, p.x, p.y, 14 + p.t * 22, `rgba(255,255,255,${.35 * (1 - p.t / 1.6)})`, null);
      word(g, good ? 'PERFECT STEAM' : s.v > s.z ? 'TOO HOT' : 'TOO COLD', 230, G.H * .3, 24, good ? '#d8f59a' : CREAM);
    } };
};

const gin = G => {
  const s = { n: 0 }; let wait = 0;
  const fresh = () => { s.n++; s.lv = 0; s.goal = R(.42, .9); s.rate = R(.38, .5) + s.n * .09; s.st = 'ready'; }; fresh();
  const settle = () => { const off = Math.abs(s.lv - s.goal), p = s.lv >= 1 ? 0 : Math.max(0, Math.round(100 - off * 450)); s.st = 'done'; wait = 1; G.pop(p > 96 ? 'PERFECT' : p > 70 ? 'NICE' : p ? 'SLOPPY' : s.lv >= 1 ? 'SPILLED' : 'NOPE', G.W / 2, G.H * .2); if (p) G.add(p, G.W / 2, G.H * .28); G.beep(p > 70 ? 900 : 200, .2); };
  return { s, update(dt) { if (s.st === 'pour') { s.lv += s.rate * dt * (.7 + s.lv * .6); if (s.lv >= 1) { s.lv = 1; settle(); } } else if (s.st === 'done' && (wait -= dt) <= 0) s.n >= 5 ? G.end('Last call. Everybody out.') : fresh(); },
    down() { if (s.st === 'ready') { s.st = 'pour'; G.beep(300, .5, 'sine', 0, 500, .05); } }, up() { if (s.st === 'pour') settle(); },
    draw(g) {
      const x = 180, y = G.H * .38, w = 110, h = 230, L = v => y + h * (1 - v); word(g, `Glass ${s.n} of 5`, x, G.H * .13, 24);
      if (s.st === 'pour') { g.fillStyle = '#bfe3ea'; g.fillRect(x - 5, G.H * .22, 10, L(s.lv) - G.H * .22); } g.fillStyle = '#bfe3ea'; g.fillRect(x - w / 2, L(s.lv), w, h * s.lv);
      g.strokeStyle = CREAM; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - w / 2 - 4, y); g.lineTo(x - w / 2, y + h); g.lineTo(x + w / 2, y + h); g.lineTo(x + w / 2 + 4, y); g.stroke();
      g.strokeStyle = YEL; g.lineWidth = 5; g.setLineDash([12, 8]); g.beginPath(); g.moveTo(x - 90, L(s.goal)); g.lineTo(x + 90, L(s.goal)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 5; for (const d of [-26, 0, 26]) { g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(x + d + Math.sin(i + G.t * 4) * 5, L(s.lv) - 12 - i * 7); if (s.st !== 'pour') g.stroke(); } if (s.st !== 'pour') word(g, s.st === 'ready' ? 'Hold to pour' : '', x, y + h + 40, 22, YEL);
    } };
};

const golf = G => {
  const s = { n: 0, home: [44, G.H - 130] }; let from = null, aim = null, wait = 0;
  const fresh = () => { s.n++; s.b = null; s.t = [R(190, 305), R(G.H * .42, G.H - 140)]; s.wind = s.n < 2 ? 0 : Math.round(R(-9, 9)) * 9; from = aim = null; }; fresh();
  const K = 5.2, GR = 900, launch = () => { let vx = (from[0] - aim[0]) * K, vy = (from[1] - aim[1]) * K; const m = Math.hypot(vx, vy); if (m > 1050) { vx *= 1050 / m; vy *= 1050 / m; } return [vx, vy]; };
  const miss = t => { G.pop(t, G.W / 2, G.H * .3); G.beep(180, .35, 'sawtooth', 0, 80); s.b = null; wait = .9; };
  return { s, launch: (vx, vy) => { s.b = { x: s.home[0], y: s.home[1], vx, vy }; },
    update(dt) {
      if (wait > 0) { if ((wait -= dt) <= 0) s.n >= 5 ? G.end('Back to the clubhouse.') : fresh(); return; } const b = s.b; if (!b) return; const y = b.y; b.vx += s.wind * dt; b.vy += GR * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.vy > 0 && y <= s.t[1] && b.y >= s.t[1] && Math.abs(b.x - s.t[0]) < 48) { const p = Math.round(100 - Math.abs(b.x - s.t[0]) * 1.3); G.add(p, s.t[0], s.t[1] - 50); G.pop(p > 90 ? 'OLIVE IN ONE' : 'ON THE BUN', G.W / 2, G.H * .25); G.beep(900, .2); b.x = clamp(b.x, 0, G.W); b.y = s.t[1] - 14; s.b = null; s.rest = [b.x, b.y]; wait = 1; }
      else if (b.y > G.H - 90) miss('IN THE GRASS'); else if (b.x > G.W + 60 || b.x < -60) miss('PARKING LOT');
    },
    down(x, y) { if (!s.b && wait <= 0) { from = [x, y]; aim = [x, y]; s.rest = null; } }, move(x, y) { if (from) aim = [x, y]; },
    up() { if (from && dist(...from, ...aim) > 12) { const [vx, vy] = launch(); s.b = { x: s.home[0], y: s.home[1], vx, vy }; G.beep(700, .06); } from = aim = null; },
    draw(g) {
      g.fillStyle = '#6f9a37'; g.fillRect(0, G.H - 100, G.W, 100); word(g, `Shot ${s.n} of 5`, 180, G.H * .12, 24, INK); word(g, s.wind ? `Wind ${s.wind > 0 ? '→' : '←'} ${Math.abs(s.wind / 9)}` : 'No wind', 180, G.H * .12 + 30, 18, INK);
      g.fillStyle = '#8a5a2b'; g.fillRect(s.t[0] - 5, s.t[1] + 8, 10, G.H - 90 - s.t[1]); box(g, s.t[0] - 48, s.t[1], 96, 16, 8, CRUST); box(g, s.t[0] - 8, s.t[1] - 3, 16, 6, 3, RED, null);
      g.fillStyle = '#8a5a2b'; g.fillRect(s.home[0] - 2, s.home[1] + 10, 5, 24);
      if (from && dist(...from, ...aim) > 12) { const [vx, vy] = launch(); for (let i = 1; i < 8; i++) { const t = i * .055; dot(g, s.home[0] + vx * t, s.home[1] + vy * t + GR * t * t / 2, 4, CREAM, INK, 2); } }
      const [x, y] = s.b ? [s.b.x, s.b.y] : s.rest || s.home; dot(g, x, y, 13, '#a9c94a'); dot(g, x + 4, y - 4, 4.5, RED, null);
    } };
};

const klinke = G => {
  const s = { st: [] }; let held = false, px = 0, py = 0, n = 0, slide = 1, shine = [];
  const cx = 180, cy = G.H * .46, fresh = () => { n++; slide = 1; s.st = Array.from({ length: Math.min(6, 2 + n) }, (_, i) => ({ x: cx + (i % 2 ? 1 : -1) * R(12, 52), y: cy - 80 + i * 34 + R(-8, 8), r: R(17, 26), hp: 1, c: pick(['#e0a100', RED, '#7a2a68', LEAF]) })); }; fresh();
  return { s, update(dt) { slide = Math.max(0, slide - dt * 6); for (const p of shine) p.t += dt; shine = shine.filter(p => p.t < .4); if (!s.st.length) fresh(); },
    down(x, y) { held = true; px = x; py = y; }, up() { held = false; },
    move(x, y) { if (!held) return; const d = Math.min(60, dist(x, y, px, py)); px = x; py = y; for (const t of s.st) if (dist(x, y, t.x, t.y) < t.r + 20) { t.hp -= d / 210; if (t.hp <= 0) { G.add(1, t.x, t.y - 20); G.beep(1100, .1, 'sine'); shine.push({ x: t.x, y: t.y, t: 0 }); } } s.st = s.st.filter(t => t.hp > 0); },
    draw(g) {
      g.save(); g.translate(slide * 260, 0); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, cy - 180); g.lineTo(G.W, cy - 180); g.moveTo(cx, cy - 180); g.lineTo(cx, cy - 125); g.stroke();
      g.beginPath(); [[-45, -125], [45, -125], [135, -75], [108, -15], [78, -32], [78, 140], [-78, 140], [-78, -32], [-108, -15], [-135, -75]].forEach(([a, b], i) => i ? g.lineTo(cx + a, cy + b) : g.moveTo(cx + a, cy + b)); g.closePath(); g.fillStyle = CREAM; g.fill(); g.lineJoin = 'round'; g.stroke(); g.beginPath(); g.arc(cx, cy - 128, 42, .1, Math.PI - .1); g.stroke();
      for (const t of s.st) { g.globalAlpha = .25 + t.hp * .75; dot(g, t.x, t.y, t.r, t.c, null); dot(g, t.x + t.r * .8, t.y + 6, t.r * .5, t.c, null); dot(g, t.x - t.r * .6, t.y - t.r * .6, t.r * .45, t.c, null); } g.globalAlpha = 1; g.restore();
      for (const p of shine) word(g, '✦', p.x, p.y, 40 + p.t * 60, YEL); if (held) box(g, px - 24, py - 15, 48, 30, 8, YEL);
      word(g, `Shirt ${n}`, 180, G.H - 80, 22, INK);
    } };
};

const ursa = G => {
  const P = [[34, .24], [92, .3], [138, .38], [196, .45], [212, .6], [316, .58], [324, .42]].map(([x, y]) => [x, y * G.H]);
  const s = { seq: [], st: 'show', i: 0 }; let t = -.6, lit = -1, off = 0;
  const grow = () => { let n; do n = Math.floor(R(0, 7)); while (n === s.seq.at(-1)); s.seq.push(n); s.st = 'show'; s.i = 0; t = -.15; }; grow(); grow();
  const ping = n => { lit = n; off = .28; G.beep(330 * 2 ** ([0, 2, 4, 7, 9, 12, 14][n] / 12), .3, 'sine'); };
  return { s, update(dt) { if ((off -= dt) <= 0) lit = -1; if (s.st !== 'show') return; t += dt; const gap = Math.max(.26, .44 - s.seq.length * .02); if (t >= gap) { t = 0; if (s.i < s.seq.length) ping(s.seq[s.i++]); else { s.st = 'go'; s.i = 0; } } },
    down(x, y) { if (s.st !== 'go') return; let n = 0; P.forEach((p, i) => { if (dist(x, y, ...p) < dist(x, y, ...P[n])) n = i; }); if (dist(x, y, ...P[n]) > 55) return; ping(n); if (n !== s.seq[s.i]) { G.beep(100, .6, 'sawtooth'); return G.end('Wrong star. The bear is disappointed.'); } if (++s.i === s.seq.length) { G.add(1, 180, G.H * .75); grow(); } }, P,
    draw(g) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 3; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineTo(...P[3]); g.stroke(); P.forEach(([x, y], i) => { const r = i === lit ? 30 : 17; if (i === lit) dot(g, x, y, 38, 'rgba(255,223,93,.35)', null); g.fillStyle = i === lit ? '#fff' : YEL; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? r * .34 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }); word(g, s.st === 'show' ? 'Watch the stars' : 'Your turn', 180, G.H * .82, 26); } };
};

// A is to B as C is to D, then three wrong answers.
export const ANALOGIES = `Bread,Sandwich,Tortilla,Burrito,Soup,Salad,Chip
Ham,Pig,Pastrami,Cow,Duck,Rye,Deli
Grape,Raisin,Plum,Prune,Apricot,Fig,Date
Cucumber,Pickle,Cabbage,Sauerkraut,Lettuce,Kale,Vinegar
Wheat,Bread,Grapes,Wine,Vine,Corkscrew,Hangover
Knife,Cut,Spoon,Scoop,Fork,Soup,Drawer
Bun,Hot dog,Envelope,Letter,Stamp,Mailman,Glue
Calf,Cow,Cub,Bear,Den,Honey,Goat
Ursa Major,Bear,Leo,Lion,Star,Crab,Zodiac
Toothpick,Olive,Pole,Flag,Country,Wind,Stripe
Golf,Club,Baseball,Bat,Inning,Diamond,Pitcher
Gin,Juniper,Cider,Apple,Barrel,Potato,Ice
Sauna,Hot,Freezer,Cold,Ice cream,Kitchen,Door
Dry cleaner,Shirt,Car wash,Car,Soap,Driver,Garage
Wienermobile,Road,Boat,Water,Captain,Sail,Anchor
Bride,Groom,Queen,King,Crown,Castle,Prince
Crust,Bread,Peel,Orange,Juice,Knife,Tree
Lettuce,Crunchy,Mayo,Creamy,Jar,Egg,Deli
Cowboy,Lasso,Fisherman,Net,Fish,Boat,Dock
Nucleus,Atom,Sun,Solar system,Planet,Orbit,Moon
Heart,Pump,Kidney,Filter,Bean,Blood,Organ
Eye,Camera,Ear,Microphone,Speaker,Headphones,Sound
Bird,Nest,Bee,Hive,Honey,Sting,Flower
Author,Book,Chef,Meal,Oven,Apron,Restaurant
Key,Lock,Password,Account,Hacker,Keyboard,Secret
Burr,Velcro,Bird,Airplane,Feather,Pilot,Sky
Caterpillar,Butterfly,Tadpole,Frog,Pond,Fish,Lily pad
Day,Week,Month,Year,Moon,Calendar,Hour
Toe,Foot,Finger,Hand,Ring,Nail,Glove
Conductor,Orchestra,Coach,Team,Whistle,Stadium,Bus
Hungry,Eat,Tired,Sleep,Coffee,Yawn,Bed
Page,Book,Slice,Loaf,Toast,Butter,Crumb
Water,Pipe,Electricity,Wire,Shock,Lamp,Battery
Shell,Egg,Wrapper,Candy bar,Trash,Tooth,Store
Doctor,Patient,Mechanic,Car,Wrench,Garage,Oil
Pea,Pod,Kernel,Cob,Popcorn,Field,Butter
Thermometer,Temperature,Scale,Weight,Bathroom,Fish,Music
Dam,River,Stoplight,Traffic,Red,Street,Police
Seed,Tree,Egg,Chicken,Omelet,Nest,Carton
Meatball,Sub,Patty,Burger,Grill,Cow,Ketchup
Mom,Dad,Aunt,Uncle,Cousin,Niece,Grandma
Virus,Immune system,Troublemaker,Bouncer,Nightclub,Bartender,Velvet rope
Toaster,Bread,Kiln,Clay,Fire,Potter,Museum
Umbrella,Rain,Sunscreen,Sun,Beach,Lotion,Towel
Napkin,Mouth,Towel,Body,Laundry,Hotel,Pool
Ant,Colony,Wolf,Pack,Howl,Moon,Sheep`.split('\n').map(l => l.split(','));
const engines = G => {
  const s = {}; let deck = [], streak = 0, hold = 0, hit = -1, spin = 0;
  const deal = () => { if (!deck.length) deck = [...ANALOGIES].sort(() => Math.random() - .5); const [a, b, c, d, ...no] = deck.pop(); Object.assign(s, { a, b, c, ans: d, opts: [d, ...no].sort(() => Math.random() - .5) }); hit = -1; }; deal();
  s.spot = i => [96 + (i % 2) * 168, G.H - 146 + Math.floor(i / 2) * 82];
  return { s, update(dt) { spin += dt * (.4 + streak * .35); if (hold > 0 && (hold -= dt) <= 0) deal(); },
    down(x, y) { if (hold > 0) return; const i = s.opts.findIndex((_, i) => Math.abs(x - s.spot(i)[0]) < 82 && Math.abs(y - s.spot(i)[1]) < 40); if (i < 0) return; hit = i;
      if (s.opts[i] === s.ans) { G.add(10 + Math.min(streak, 5) * 2, 180, G.H * .3); streak++; G.beep(400 + streak * 50, .12); hold = .22; } else { G.add(-5, 180, G.H * .3); streak = 0; G.beep(120, .4, 'sawtooth'); hold = 1.4; } },
    draw(g) {
      for (const [x, y, r, k] of [[40, G.H * .3, 74, 1], [326, G.H * .46, 92, -.8]]) { g.save(); g.translate(x, y); g.rotate(spin * k); g.fillStyle = '#7a4f28'; for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.fillRect(-9, -r - 14, 18, 24); } dot(g, 0, 0, r, '#7a4f28', null); dot(g, 0, 0, r * .45, '#5b3a1c', null); g.restore(); }
      const sign = 'ANALOGICAL', top = Math.max(84, G.H * .13); g.font = '30px Bagel, sans-serif'; const ws = [...sign].map(c => g.measureText(c).width); let lx = 180 - ws.reduce((a, b) => a + b) / 2;
      [...sign].forEach((c, i) => { const f = i > 3 ? Math.max(0, G.t - .5 - i * .09) : 0; if (f < 1.6) word(g, c, lx + ws[i] / 2, top + f * f * 500, 30, YEL); lx += ws[i]; }); word(g, 'ENGINES', 180, top + 32, 30, YEL);
      const y = G.H * .5 - 126 + (G.H - 514) * .04; box(g, 24, y, 312, 176, 16, CREAM); const line = (a, b, yy, c) => { fit(g, a, 96, yy, 27, INK, 126); word(g, 'is to', 180, yy, 16, '#5d4a3e'); fit(g, b, 264, yy, 27, c, 126); };
      line(s.a, s.b, y + 46, INK); word(g, 'as', 180, y + 88, 18, '#5d4a3e'); line(s.c, hold > 0 ? s.ans : '?', y + 130, RED);
      s.opts.forEach((o, i) => { const [bx, by] = s.spot(i), good = hold > 0 && o === s.ans, bad = hit === i && !good; box(g, bx - 80, by - 36, 160, 72, 14, good ? '#4a7328' : bad ? RED : YEL, INK, 4); fit(g, o, bx, by, 25, good || bad ? CREAM : INK, 140); });
      if (streak > 1) word(g, `${streak} in a row`, 180, y + 196, 18, YEL);
    } };
};

const wiener = G => {
  const X = [75, 180, 285], s = { lane: 1, rows: [], y: G.H - 150 }; let x = 180, next = 0, d = 0, free = 1; // the open lane only ever shifts by one
  const go = k => { const n = clamp(s.lane + k, 0, 2); if (n !== s.lane) { s.lane = n; G.beep(350, .06); } };
  return { s, update(dt) {
      const sp = Math.min(860, 290 + G.t * 17); s.sp = sp; d += sp * dt; if (d > 60) { d -= 60; G.add(1); } x += (X[s.lane] - x) * Math.min(1, dt * 16);
      if ((next -= sp * dt) <= 0) { free = clamp(free + pick([-1, 0, 1]), 0, 2); s.rows.push({ y: -50, it: X.map((_, i) => i === free ? (Math.random() < .45 ? 'bun' : null) : Math.random() < .62 ? pick(['fork', 'jar']) : null) }); next = sp * Math.max(.19, .82 - G.t * .021); }
      for (const r of s.rows) { r.y += sp * dt; if (Math.abs(r.y - s.y) < 52) r.it.forEach((k, i) => { if (!k || Math.abs(X[i] - x) > 46) return; if (k === 'bun') { r.it[i] = null; G.add(5, X[i], s.y - 60); G.beep(900, .1); } else { G.beep(90, .5, 'sawtooth'); G.end('Total bun damage. Your mom is on the phone with the insurance.'); } }); } s.rows = s.rows.filter(r => r.y < G.H + 60);
    }, down(px) { go(px > 180 ? 1 : -1); }, key(d) { if (d) go(d); },
    draw(g) {
      g.fillStyle = '#5a5a61'; g.fillRect(20, 0, 320, G.H); g.fillStyle = CREAM; for (let y = -80 + (G.t * (s.sp || 0)) % 80; y < G.H; y += 80) { g.fillRect(125, y, 6, 42); g.fillRect(229, y, 6, 42); }
      for (const r of s.rows) r.it.forEach((k, i) => { const a = X[i], y = r.y; if (k === 'bun') { box(g, a - 24, y - 16, 48, 32, 14, CRUST); g.fillStyle = '#ffefc4'; g.fillRect(a - 9, y - 6, 6, 3); g.fillRect(a + 5, y - 2, 6, 3); } if (k === 'jar') { box(g, a - 23, y - 22, 46, 50, 9, RED); box(g, a - 18, y - 36, 36, 14, 4, CREAM); word(g, 'HOT', a, y + 4, 16); } if (k === 'fork') { box(g, a - 5, y - 6, 10, 44, 5, '#d9dde2'); for (const q of [-14, -4, 6]) box(g, a + q, y - 40, 8, 26, 4, '#d9dde2'); box(g, a - 16, y - 18, 32, 14, 6, '#d9dde2'); } });
      g.save(); g.translate(x, s.y); g.rotate((X[s.lane] - x) * .004); for (const [a, b] of [[-36, -34], [24, -34], [-36, 22], [24, 22]]) box(g, a, b, 12, 26, 4, INK, null); box(g, -29, -50, 58, 104, 22, '#f0b03c'); box(g, -18, -68, 36, 138, 18, '#d5512f'); box(g, -12, -40, 24, 18, 6, '#a9cbe0'); g.strokeStyle = YEL; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(Math.sin(i * 1.3) * 7, -12 + i * 5.5); g.stroke(); g.lineCap = 'butt'; g.restore();
    } };
};

const subzero = G => {
  const HT = 30, C = [LEAF, PINK, YEL, RED, '#8a4524'], s = { pile: [{ x: 95, w: 170, c: CRUST }] }; let cam = 0, bits = [];
  const fresh = () => { const n = s.pile.length, left = n % 2; s.cur = { x: left ? -40 : 200, w: s.pile.at(-1).w, dir: left ? 1 : -1, c: n % 6 === 0 ? CRUST : C[n % 5] }; }; fresh();
  return { s, update(dt) { const c = s.cur; c.x += c.dir * dt * Math.min(600, 200 + s.pile.length * 12); if (c.x < -60) c.dir = 1; if (c.x + c.w > G.W + 60) c.dir = -1; cam += (Math.max(0, s.pile.length * HT - G.H * .4) - cam) * dt * 6; for (const b of bits) { b.v += 900 * dt; b.y += b.v * dt; } bits = bits.filter(b => b.y < G.H + 100); },
    down() { const c = s.cur, p = s.pile.at(-1), l = Math.max(c.x, p.x), r = Math.min(c.x + c.w, p.x + p.w), y = G.H - 110 - s.pile.length * HT + cam; if (r - l < 4) { G.beep(100, .5, 'sawtooth'); return G.end('Timber. The sub is at absolute zero.'); }
      if (Math.abs(c.x - p.x) < 6) { s.pile.push({ x: p.x, w: p.w, c: c.c }); G.add(2, 180, y - 30); G.pop('PERFECT', 180, y - 60); G.beep(1000, .15, 'sine'); } else { s.pile.push({ x: l, w: r - l, c: c.c }); bits.push({ x: c.x < p.x ? c.x : r, w: c.w - (r - l), y, v: 0, c: c.c }); G.add(1, 180, y - 30); G.beep(480, .08); } fresh(); },
    draw(g) { const Y = i => G.H - 110 - i * HT + cam, slab = (x, y, w, c) => { box(g, x, y, Math.max(4, w), HT, 7, c); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 5, y + 5, Math.max(0, w - 10), 5); }; g.fillStyle = '#eefaff'; g.fillRect(0, G.H - 80 + cam, G.W, 400); s.pile.forEach((p, i) => { if (Y(i) < G.H + 40) slab(p.x, Y(i), p.w, p.c); }); for (const b of bits) slab(b.x, b.y, b.w, b.c); slab(s.cur.x, Y(s.pile.length), s.cur.w, s.cur.c); } };
};

// secs: timed games. The rest run until you mess up (or finish five tries).
export const GAMES = {
  raisins: { make: raisins, secs: 30, how: 'Thirty seconds, two lives. Swipe to run, eat crumbs, dodge the other eggs. Milk lets you eat them back. Tap to sneak right through one. Grab the golden cookie for the next maze.' },
  bowels: { make: bowels, how: 'Too many browser tabs, one digestive system. Drag left and right to steer, and don’t touch the walls. Swallow more tabs for 5 points each, but every one makes it faster.' },
  cowboy: { make: cowboy, secs: 30, how: 'Tap ahead of a runaway sandwich to throw the lasso. Farther rows pay more. Gold pays 8.' },
  access: { make: access, secs: 30, how: 'Is the sandwich really from there? Tap LEGIT or FAKE. Wrong answers cost a point.' },
  punching: { make: punching, secs: 10, how: 'Ten seconds, one meatball. Every punch sends it flying, so chase it down and hit it again.' },
  swapna: { make: swapna, how: 'You are Swapna, a guest of a guest. You know nobody, and the centerpiece is full of little rocks. Pull back, aim, let go. Guests pay 10 or 25, the cake 50, and the tiny bride and groom in the back 100 each. One rock can hit several people for a combo.' },
  sauna: { make: sauna, secs: 30, how: 'Hold to throw water on the rocks, let go to cool off. Keep the needle in the green.' },
  gin: { make: gin, how: 'Hold to pour, let go at the dotted line. Five glasses, 100 points each.' },
  golf: { make: golf, how: 'Pull back and let go to launch the olive. Land it in the middle of the bun. Five shots, and mind the wind.' },
  klinke: { make: klinke, secs: 30, how: 'Scrub the stains out of every shirt before pickup.' },
  ursa: { make: ursa, secs: 30, how: 'Watch the stars light up, then tap them in the same order. Get as many rounds as you can in 30 seconds.' },
  engines: { make: engines, secs: 30, how: 'Short for Analogical Engines. Finish as many analogies as you can in 30 seconds. Streaks pay extra, wrong answers cost 5.' },
  wiener: { make: wiener, how: 'Tap left or right to change lanes. Dodge forks and hot sauce, grab buns for 5. It gets fast.' },
  subzero: { make: subzero, secs: 30, how: 'Stack as high as you can in 30 seconds. Tap to drop each frozen layer. Whatever hangs over snaps off.' },
};
