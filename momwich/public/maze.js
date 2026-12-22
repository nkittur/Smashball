// Raisin Sneaks: a maze chase. The raisin eats crumbs; the other thirteen eggs do the chasing.
const TAU = Math.PI * 2, INK = '#2a1a12', CW = 11, CH = 13, T = 32, MID = 5, MX = 5, PY = CH - 2, Z = T / 24;
export const SIZE = { CW, CH, MID, MX, PY };
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const THEME = [['#c77d33', '#2b1630'], ['#7fae3d', '#17261a'], ['#f28c9c', '#33142a'], ['#ffd43f', '#2b1c0c'], ['#6db6d6', '#0f1f33'], ['#d5512f', '#260f14']];

// ai: chase = straight at you, ambush = where you're headed, flank = the far side of you, shy = backs off up close, drunk = who knows.
export const FOES = {
  wiener: { ai: 'chase', by: 'the Wienermobile', c: '#d5512f', art: (g, b) => { b(-13, -7, 26, 14, 7, '#d5512f'); g.strokeStyle = '#ffd43f'; g.lineWidth = 2; g.beginPath(); for (let i = -9; i <= 9; i += 3) g.lineTo(i, 4 + (i % 2 ? 1.5 : -1.5)); g.stroke(); } },
  ursa: { ai: 'chase', by: 'Ursa Major', art: (g, b, o) => { o(-8, -8, 5, '#7a4a2a'); o(8, -8, 5, '#7a4a2a'); o(0, 0, 11, '#7a4a2a'); } },
  punching: { ai: 'chase', by: 'a vengeful meatball', art: (g, b, o) => { o(0, 0, 11, '#8a4a26'); g.fillStyle = '#b56d42'; g.fillRect(-6, 5, 3, 3); g.fillRect(4, 6, 3, 3); } },
  golf: { ai: 'ambush', by: 'a golfed olive', art: (g, b, o) => { o(0, 0, 11, '#8fb544'); o(0, -8, 3.5, '#d7261e'); } },
  cowboy: { ai: 'ambush', by: 'the Peanut Butter Cowboy', art: (g, b, o) => { o(0, 2, 10, '#d79a5b'); b(-13, -7, 26, 4, 2, '#8a4524'); b(-7, -14, 14, 8, 3, '#8a4524'); } },
  engines: { ai: 'flank', by: 'an engine part', art: (g, b, o, t) => { g.save(); g.rotate(t * 2); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); b(-13, -3, 26, 6, 1, '#e0a100'); } g.restore(); o(0, 0, 9, '#ffdf5d'); } },
  access: { ai: 'flank', by: 'backstage security', art: (g, b) => { b(-9, -11, 18, 23, 3, '#fffdf6'); b(-9, -11, 18, 6, 2, '#d7261e'); } },
  bowels: { ai: 'shy', by: 'the bowels', art: (g, b) => { b(-11, -10, 22, 8, 4, '#f28c9c'); b(-11, -3, 22, 8, 4, '#f28c9c'); b(-11, 4, 22, 8, 4, '#f28c9c'); } },
  klinke: { ai: 'shy', by: 'the dry cleaning', art: (g, b) => { b(-13, -9, 26, 9, 3, '#fffdf6'); b(-8, -9, 16, 20, 2, '#fffdf6'); } },
  gin: { ai: 'drunk', by: 'hot gin', art: (g) => { g.beginPath(); g.moveTo(-12, -9); g.lineTo(12, -9); g.lineTo(0, 6); g.closePath(); g.fillStyle = '#bfe3ea'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 12); g.moveTo(-6, 12); g.lineTo(6, 12); g.stroke(); } },
  sauna: { ai: 'drunk', by: 'the public sauna', art: (g, b, o) => { b(-11, -4, 22, 15, 3, '#9a5d2b'); o(-5, -7, 4, '#eee'); o(3, -9, 5, '#eee'); } },
  swapna: { ai: 'ambush', by: 'Swapna, a guest of a guest', art: (g, b, o) => { for (let i = 0; i < 6; i++) o(Math.cos(i * TAU / 6) * 8, Math.sin(i * TAU / 6) * 8, 5, '#f6a5b0'); o(0, 0, 7, '#ffdf5d'); } },     // sneaks up: fades in and out
  subzero: { ai: 'chase', by: 'Subzero', art: (g, b) => { b(-10, -10, 20, 20, 3, '#bfe9f7'); g.fillStyle = '#fff'; g.fillRect(-7, 5, 8, 2); } },            // chills you when close
};

// Half a maze, mirrored: always connected, never a dead end.
export function buildMaze() {
  const o = Array.from({ length: CH }, () => Array(CW).fill(false)), open = (x, y) => { o[y][x] = o[y][CW - 1 - x] = true; };
  const seen = new Set(['2,5']), todo = [[2, 5]]; open(MX, PY);
  while (todo.length) {
    const [x, y] = todo.at(-1), n = DIRS.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && a <= 2 && b >= 0 && b <= 5 && !seen.has(`${a},${b}`));
    if (!n.length) { todo.pop(); continue; } const [a, b] = pick(n); seen.add(`${a},${b}`); todo.push([a, b]); open(a * 2 + 1, b * 2 + 1); open(x + a + 1, y + b + 1);
  }
  o[MID][0] = o[MID][CW - 1] = true;
  for (let y = 1; y < CH; y += 2) for (let x = 1; x <= MX; x += 2) {
    const shut = DIRS.filter(([a, b]) => x + a > 0 && y + b > 0 && y + b < CH - 1 && !o[y + b][x + a]);
    const ways = DIRS.filter(([a, b]) => o[y + b]?.[x + a]).length;
    if (shut.length && (ways < 2 || Math.random() < .16)) { const [a, b] = pick(shut); open(x + a, y + b); }
  }
  return o;
}

export const raisins = G => {
  const oy = Math.max(56, (G.H - CH * T) / 2), px = v => (360 - CW * T) / 2 + v * T + T / 2, py = v => oy + v * T + T / 2;
  const s = { level: 0, lives: 2, sneak: 0, cool: 0, fright: 0 };
  let ready = 0, freeze = 0, chain = 0, streak = 0, idle = 0, clock = 0, order = [], from = null, moved = false, downAt = 0, bits = [];
  const can = (x, y) => (y === MID && (x < 0 || x >= CW)) || !!s.map[y]?.[x];
  const mult = () => Math.min(5, 1 + Math.floor(streak / 18));
  const place = () => {
    s.p = { x: MX, y: PY, d: null, want: null, t: 0 }; s.fright = s.sneak = 0; ready = .7; clock = 0;
    s.foes.forEach((f, i) => Object.assign(f, { x: MX, y: MID, d: null, t: 0, wait: i * 1.4, eyes: 0 }));
  };
  const next = () => {
    s.level++; s.map = buildMaze(); s.dots = new Map(); s.cookie = null;
    s.map.forEach((r, y) => r.forEach((v, x) => { if (v && !(x === MX && y === PY)) s.dots.set(`${x},${y}`, 1); }));
    for (const [x, y] of [[1, 3], [CW - 2, 3], [1, 9], [CW - 2, 9]]) s.dots.set(`${x},${y}`, 5);
    s.total = s.dots.size;
    if (order.length < 3) order.push(...Object.keys(FOES).filter(k => !order.includes(k)).sort(() => Math.random() - .5));
    s.foes = order.splice(0, s.level === 1 ? 2 : 3).map(k => ({ k })); place();
  };
  next();
  const step = (e, speed, dt, choose) => {
    if (!e.d) { e.d = choose(e); if (!e.d) return; e.t = 0; }
    e.t += speed * dt;
    while (e.t >= 1) { e.t--; e.x += e.d[0]; e.y += e.d[1]; if (e.x >= CW) e.x = -1; else if (e.x < 0) e.x = CW; const d = choose(e); e.arrive?.(); if (!d) { e.d = null; e.t = 0; return; } e.d = d; }
  };
  const at = e => [px(e.x + (e.d ? e.d[0] * e.t : 0)), py(e.y + (e.d ? e.d[1] * e.t : 0))];
  const eat = () => {
    const p = s.p, k = `${p.x},${p.y}`, v = s.dots.get(k), [x, y] = [px(p.x), py(p.y)];
    if (v) {
      s.dots.delete(k); streak++; idle = 0; G.add(v * mult()); G.beep(v > 1 ? 700 : 300 + (streak % 2) * 60, v > 1 ? .2 : .035, 'triangle');
      if (streak % 18 === 0 && mult() > 1) G.pop(`COMBO x${mult()}`, x, y - 24);
      if (v > 1) { s.fright = Math.max(2.5, 4.5 - s.level * .4); chain = 0; for (const f of s.foes) if (f.d && !f.eyes) turn(f); }
      if (!s.cookie && s.dots.size < s.total * .45) { s.cookie = [MX, MID]; G.pop('GOLDEN COOKIE', 180, py(MID) - 22); G.beep(1100, .3, 'sine'); }
    }
    if (s.cookie && p.x === s.cookie[0] && p.y === s.cookie[1] || !s.dots.size) { G.add(s.dots.size ? 100 : 250); G.pop(s.dots.size ? 'NEXT MAZE' : 'CLEAN PLATE +250', 180, py(MID)); G.beep(520, .4, 'square', 0, 1040); next(); }
  };
  const turn = e => { e.x += e.d[0]; e.y += e.d[1]; e.d = [-e.d[0], -e.d[1]]; e.t = 1 - e.t; };
  const steer = p => { if (p.want && can(p.x + p.want[0], p.y + p.want[1])) return p.want; return p.d && can(p.x + p.d[0], p.y + p.d[1]) ? p.d : null; };
  const think = f => {
    const p = s.p, opt = DIRS.filter(([a, b]) => can(f.x + a, f.y + b)), fwd = opt.filter(([a, b]) => !f.d || a !== -f.d[0] || b !== -f.d[1]), use = fwd.length ? fwd : opt;
    const ai = FOES[f.k].ai, i = s.foes.indexOf(f), far = Math.hypot(p.x - f.x, p.y - f.y), pd = p.d || [0, 0];
    if (s.fright > 0 || s.sneak > 0 || ai === 'drunk' && Math.random() < .4) return pick(use);
    let to = [p.x, p.y];
    if (clock % 14 < 2 || ai === 'shy' && far < 3) to = [i % 2 ? CW - 2 : 1, i % 4 < 2 ? 1 : PY];
    else if (ai === 'ambush') to = [p.x + pd[0] * 3, p.y + pd[1] * 3];
    else if (ai === 'flank') to = [p.x * 2 - (s.foes[0].x), p.y * 2 - s.foes[0].y];
    return use.reduce((b, d) => Math.hypot(f.x + d[0] - to[0], f.y + d[1] - to[1]) < Math.hypot(f.x + b[0] - to[0], f.y + b[1] - to[1]) ? d : b);
  };
  const want = (a, b) => { const p = s.p; p.want = [a, b]; if (p.d && a === -p.d[0] && b === -p.d[1]) turn(p); };
  const sneak = () => { if (s.cool <= 0 && ready <= 0) { s.sneak = .9; s.cool = 4.5; G.beep(900, .25, 'sine', 0, 200); } };
  Object.assign(s, { can, sneakNow: sneak, want });
  return { s,
    update(dt) {
      for (const b of bits) b.t += dt; bits = bits.filter(b => b.t < .5);
      if (freeze > 0) { freeze -= dt; return; } if (ready > 0) { ready -= dt; return; }
      clock += dt; s.sneak = Math.max(0, s.sneak - dt); s.cool = Math.max(0, s.cool - dt); s.fright = Math.max(0, s.fright - dt); if ((idle += dt) > 1.6) streak = 0;
      const base = Math.min(8.4, 5.9 + s.level * .4), lv = s.level, p = s.p, [ax, ay] = at(p);
      const cold = s.foes.some(f => f.k === 'subzero' && !f.eyes && s.fright <= 0 && Math.hypot(at(f)[0] - ax, at(f)[1] - ay) < 95);
      p.arrive = eat; step(p, base * (cold ? .85 : 1) * (s.sneak > 0 ? 1.25 : 1), dt, steer); if (s.level !== lv) return;
      const [x, y] = at(p);
      for (const f of s.foes) {
        if (f.eyes > 0) { if ((f.eyes -= dt) <= 0) Object.assign(f, { x: MX, y: MID, d: null, t: 0, wait: .8, eyes: 0 }); continue; }
        if (f.wait > 0) { f.wait -= dt; continue; }
        step(f, base * (s.fright > 0 ? .55 : Math.min(.96, .8 + s.level * .03) * (f.k === 'wiener' ? 1.06 : 1)), dt, think);
        const [a, b] = at(f); if (Math.hypot(a - x, b - y) > 19) continue;
        if (s.fright > 0) { const pts = 20 * 2 ** Math.min(chain++, 4); G.add(pts); G.pop(`+${pts}`, a, b - 20); G.beep(400 + chain * 150, .2, 'square'); f.eyes = 1.5; f.fx = a; f.fy = b; freeze = .14; for (let i = 0; i < 8; i++) bits.push({ x: a, y: b, a: i * TAU / 8, t: 0 }); }
        else if (s.sneak > 0) { if (!f.snuck) { f.snuck = true; G.add(10); G.pop('SNEAKY +10', x, y - 24); setTimeout(() => { f.snuck = false; }, 1500); } }
        else { G.beep(500, .7, 'sawtooth', 0, 60); streak = 0; if (--s.lives <= 0) return G.end(`Caught by ${FOES[f.k].by}. You made it to maze ${s.level}.`); G.pop('OW', x, y - 24); freeze = .5; return place(); }
      }
    },
    down(x, y) { from = [x, y]; moved = false; downAt = G.t; },
    move(x, y) { if (!from) return; const a = x - from[0], b = y - from[1]; if (Math.max(Math.abs(a), Math.abs(b)) < 16) return; Math.abs(a) > Math.abs(b) ? want(Math.sign(a), 0) : want(0, Math.sign(b)); from = [x, y]; moved = true; },
    up() { if (from && !moved && G.t - downAt < .35) sneak(); from = null; },
    key(a, b) { want(a, b); },
    draw(g) {
      const [wall, floor] = THEME[(s.level - 1) % THEME.length], t = G.t; g.fillStyle = floor; g.fillRect(0, 0, G.W, G.H); g.lineCap = 'round';
      for (const [w, c] of [[16, INK], [11, wall]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (!s.map[y][x]) { g.moveTo(px(x), py(y)); g.lineTo(px(x) + .01, py(y)); if (x < CW - 1 && !s.map[y][x + 1]) { g.moveTo(px(x), py(y)); g.lineTo(px(x + 1), py(y)); } if (y < CH - 1 && !s.map[y + 1][x]) { g.moveTo(px(x), py(y)); g.lineTo(px(x), py(y + 1)); } } g.stroke(); }
      g.lineCap = 'butt';
      for (const [k, v] of s.dots) { const [x, y] = k.split(',').map(Number); if (v === 1) { g.fillStyle = '#ffe9b8'; g.fillRect(px(x) - 2, py(y) - 2, 4, 4); } else { const q = Math.sin(t * 6) * 1.2; g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(px(x) - 7 - q, py(y) - 9 - q); g.lineTo(px(x) + 7 + q, py(y) - 9 - q); g.lineTo(px(x) + 5, py(y) + 9 + q); g.lineTo(px(x) - 5, py(y) + 9 + q); g.closePath(); g.fill(); g.stroke(); } }
      const disc = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.stroke(); }, slab = (x, y, w, h, r, c) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); g.stroke(); };
      g.strokeStyle = INK; g.lineWidth = 2;
      if (s.cookie) { const x = px(MX), y = py(MID); g.save(); g.shadowColor = '#ffdf5d'; g.shadowBlur = 16; disc(x, y, 11 + Math.sin(t * 5), '#ffcf3a'); g.restore(); g.fillStyle = '#7a4a1a'; for (const [a, b] of [[-4, -3], [4, 1], [-2, 5]]) g.fillRect(x + a, y + b, 3, 3); }
      for (const f of s.foes) {
        const u = f.eyes > 0 ? 1 - f.eyes / 1.5 : 0, [x, y] = f.eyes > 0 ? [f.fx + (px(MX) - f.fx) * u, f.fy + (py(MID) - f.fy) * u] : at(f);
        g.save(); g.translate(x, y + (f.eyes ? 0 : Math.sin(t * 9 + x) * 1)); g.scale(Z, Z); g.strokeStyle = INK; g.lineWidth = 2;
        if (f.k === 'swapna' && s.fright <= 0) g.globalAlpha = .55 + Math.sin(t * 2.2) * .4; if (f.wait > 0) g.globalAlpha = .45;
        if (!f.eyes) { if (s.fright > 0) disc(0, 0, 11, s.fright < 1.6 && t * 8 % 2 < 1 ? '#fff' : '#3f6fd8'); else FOES[f.k].art(g, slab, disc, t); }
        const [a, b] = f.d || [0, 0]; g.globalAlpha = 1; for (const e of [-4.5, 4.5]) { g.beginPath(); g.arc(e, -1, 3.8, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.2; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(e + a * 1.6, -1 + b * 1.6, 1.9, 0, TAU); g.fill(); } g.restore();
      }
      for (const b of bits) { g.fillStyle = '#ffdf5d'; g.fillRect(b.x + Math.cos(b.a) * b.t * 90 - 2, b.y + Math.sin(b.a) * b.t * 90 - 2, 5, 5); }
      const [x, y] = at(s.p), sn = s.sneak > 0; g.save(); g.translate(x, y); g.scale(Z, Z); if (sn) { g.globalAlpha = .55; g.scale(1.25, .5); } const q = s.p.d ? Math.sin(t * 20) * .1 : 0; g.scale(1 + q, 1 - q); g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fillStyle = '#fff3c4'; g.fill(); g.drawImage(G.img('raisin'), -14, -14, 28, 28); g.restore();
      g.strokeStyle = s.cool > 0 ? 'rgba(255,255,255,.5)' : '#d8f59a'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 17 * Z, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - s.cool / 4.5)); g.stroke();
      for (let i = 0; i < s.lives - 1; i++) g.drawImage(G.img('raisin'), 8 + i * 20, oy + CH * T - 21, 18, 18);
      g.font = '15px Bagel, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = INK; g.strokeStyle = INK; g.fillStyle = '#fffdf6'; g.lineWidth = 4; const lab = `Maze ${s.level}${mult() > 1 ? `  x${mult()}` : ''}`; g.strokeText(lab, 350, oy + CH * T - 11); g.fillText(lab, 350, oy + CH * T - 11);
      if (ready > 0) { g.font = '34px Bagel, sans-serif'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeText('GET SNEAKY', 180, py(8)); g.fillText('GET SNEAKY', 180, py(8)); }
    } };
};
