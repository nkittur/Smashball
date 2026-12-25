// Column A: the games you play alone. Each make(G) returns { s, draw, update, down?, move?, up?, key? } and talks to the page through G:
// G.W/G.H (W is always 360), G.t, G.add(points, x, y), G.pop(text, x, y), G.end(message), G.beep(...). No DOM, so tests can play them.
import { TAU, INK, RED, PAPER, JADE, GOLD, PINK, SKIN, WOOD, R, pick, clamp, dist, box, dot, oval, shape, limb, word, santaHat, present, snow, lights } from './draw.js?v=255aa94878';

/* 1. Hai Karate: the aftershave so strong it came with self-defense instructions. */
const karate = G => {
  const X = 180, Y = G.H * .72, s = { foes: [], lives: 3, streak: 0 }; let next = .5, chop = 0, side = 1, stun = 0, cloud = 0;
  const hit = d => {
    if (stun > 0) return; side = d; chop = 1;
    const f = s.foes.filter(f => f.d === d && !f.out && Math.abs(f.x - X) < 118).sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X))[0];
    if (!f) { stun = .28; s.streak = 0; G.beep(180, .1, 'triangle', 0, 90); return; }
    f.out = .01;
    if (f.kid) { G.add(-3, f.x, Y - 90); s.streak = 0; G.pop('Not the kid!', X, Y - 170); G.beep(140, .3, 'sawtooth', 0, 70); return; }
    s.streak++; const close = Math.abs(f.x - X) < 78; G.add(close ? 3 : 2, f.x, Y - 90); G.beep(close ? 520 : 380, .12, 'square', 0, 120, .08);
    if (s.streak % 10 === 0) { cloud = 1; G.pop('HAI KARATE!', X, Y - 200); G.beep(900, .5, 'sawtooth', 0, 300, .03); for (const o of s.foes) if (!o.out && !o.kid) { o.out = .01; G.add(2, o.x, Y - 90); } }
  };
  return { s, hit,
    update(dt) {
      chop = Math.max(0, chop - dt * 5); stun = Math.max(0, stun - dt); cloud = Math.max(0, cloud - dt * 1.2);
      if ((next -= dt) <= 0) { const d = pick([-1, 1]); s.foes.push({ d, x: d < 0 ? -40 : 400, kid: Math.random() < .17, v: R(105, 135) + G.t * 6, c: pick([RED, '#7b4fa3', '#2f73b8', '#d97b28']), h: pick(['#cfcfd6', INK, '#8a4a2a']), w: R(0, 6) }); next = Math.max(.34, .95 - G.t * .02); }
      for (const f of s.foes) {
        if (f.out) { f.out += dt; f.x += f.d * 420 * dt; continue; }
        f.x -= f.d * f.v * dt;
        if (Math.abs(f.x - X) < 34) { f.out = .01; if (f.kid) { G.add(3, X, Y - 110); G.beep(780, .12, 'sine'); } else { s.lives--; s.streak = 0; G.pop('MWAH', X, Y - 130); G.beep(300, .3, 'sine', 0, 700, .1); if (s.lives <= 0) G.end('Kissed by every auntie in the house.'); } }
      }
      s.foes = s.foes.filter(f => !(f.out > .6));
    },
    down(x) { hit(x < 180 ? -1 : 1); }, key(d) { if (d) hit(d); },
    draw(g) {
      g.fillStyle = '#c8562a'; g.fillRect(0, 0, 360, G.H); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#d9692f' : '#b84a24'; g.fillRect(i * 40, 0, 40, Y + 40); }
      g.fillStyle = '#5b2a1a'; g.fillRect(0, Y + 40, 360, G.H); lights(g, -10, 370, G.H * .13, G.t);
      // The bottle on the wall
      box(g, 143, G.H * .24, 74, 104, 10, '#2f7d4f'); box(g, 163, G.H * .24 - 26, 34, 26, 4, INK); box(g, 150, G.H * .24 + 28, 60, 44, 4, PAPER); word(g, 'HAI', 180, G.H * .24 + 41, 17, RED); word(g, 'KARATE', 180, G.H * .24 + 58, 13, RED);
      for (const f of s.foes) {
        g.save(); g.translate(f.x, Y + (f.out ? -f.out * 160 : Math.abs(Math.sin(G.t * 9 + f.w)) * -6)); if (f.out) g.rotate(f.d * f.out * 5); g.scale(-f.d, 1);
        if (f.kid) { limb(g, [[-7, 20], [-7, 42]], 7, '#2b4a7d'); limb(g, [[7, 20], [7, 42]], 7, '#2b4a7d'); box(g, -15, -8, 30, 32, 9, JADE); dot(g, 0, -24, 16, SKIN); santaHat(g, 0, -34, .75); dot(g, 5, -24, 2, INK, null); present(g, 22, 2, 24); }
        else { shape(g, [[-22, 42], [-13, -22], [13, -22], [24, 42]], f.c); dot(g, -2, -50, 25, f.h); dot(g, 2, -46, 19, SKIN); dot(g, 9, -49, 2.4, INK, null); oval(g, 15, -40, 6, 5, RED, INK, 2); limb(g, [[8, -12], [30, -26]], 8, f.c); limb(g, [[8, -4], [32, -10]], 8, f.c); }
        g.restore();
      }
      // Our man, freshly splashed
      g.save(); g.translate(X, Y); g.scale(side, 1); if (stun) g.rotate(.12); limb(g, [[-9, 14], [-16, 42]], 11, PAPER); limb(g, [[9, 14], [18, 42]], 11, PAPER); box(g, -20, -26, 40, 46, 8, PAPER); g.fillStyle = INK; g.fillRect(-20, 6, 40, 7); shape(g, [[-9, -26], [0, -8], [9, -26]], SKIN); limb(g, [[-14, -18], [-28, -2], [-16, 4]], 9, PAPER);
      limb(g, chop ? [[14, -18], [34 + chop * 30, -26 - chop * 6]] : [[14, -18], [28, -6], [26, -30]], 9, PAPER); dot(g, chop ? 40 + chop * 32 : 26, chop ? -28 - chop * 6 : -34, 6, SKIN); dot(g, -1, -50, 24, '#2b1b14'); dot(g, 2, -46, 18, SKIN); box(g, -17, -62, 38, 7, 2, RED, INK, 2); dot(g, 9, -46, 2.4, INK, null); limb(g, [[4, -37], [13, -37]], 3, '#2b1b14', null); g.restore();
      if (cloud) for (let i = 0; i < 16; i++) { g.globalAlpha = cloud * .4; dot(g, X + Math.cos(i * 1.7) * (1 - cloud) * 210, Y - 30 + Math.sin(i * 2.3) * (1 - cloud) * 120, 34, '#b9e6a8', null); } g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < s.lives ? 1 : .25; dot(g, 145 + i * 35, G.H - 34, 12, i < s.lives ? GOLD : INK); g.globalAlpha = 1; }
    } };
};

/* 2. Cathay House: squirt the peanut butter while the egg roll is under the nozzle. */
const eggrolls = G => {
  const Y = G.H * .6, NX = 180, s = { rolls: [], on: false }; let next = 0, spill = 0, drip = [], tick = 0;
  return { s, NX,
    update(dt) {
      const v = 105 + G.t * 6.5; if ((next -= v * dt) <= 0) { const w = R(64, 128) - G.t * .9; s.rolls.push({ x: 400 + w / 2, w, fill: 0, over: 0 }); next = w + R(46, 104); }
      let under = null; for (const r of s.rolls) { r.x -= v * dt; if (Math.abs(r.x - NX) < r.w / 2) under = r; }
      if (s.on) { if (under) under.fill += v * dt; else { spill += dt; tick += dt; if (tick > .16) { tick = 0; G.add(-1, NX, Y + 50); G.beep(130, .06, 'sawtooth', 0, 90, .04); } } drip.push({ y: Y - 90, t: 0 }); }
      for (const d of drip) { d.t += dt; d.y += 520 * dt; } drip = drip.filter(d => d.y < Y - (under ? 16 : -26));
      s.rolls = s.rolls.filter(r => {
        if (!r.done && r.x + r.w / 2 < NX) { r.done = true; const k = r.fill / r.w; if (k > .85) { G.add(6, r.x, Y - 50); G.pop('Perfect', r.x, Y - 80); G.beep(880, .15, 'sine', 0, 1200); } else if (k > .55) { G.add(3, r.x, Y - 50); G.beep(620, .1, 'sine'); } else if (k > .15) { G.add(1, r.x, Y - 50); G.beep(400, .1, 'sine'); } else G.pop('No PB?!', r.x, Y - 60); }
        return r.x > -90; });
    },
    down() { s.on = true; }, up() { s.on = false; },
    draw(g) {
      g.fillStyle = '#0f5a4d'; g.fillRect(0, 0, 360, G.H); for (let y = 0; y < Y; y += 36) for (let x = 0; x < 360; x += 36) { g.fillStyle = (x + y) / 36 % 2 ? '#136a5b' : '#0f5a4d'; g.fillRect(x, y, 36, 36); }
      box(g, 52, G.H * .13, 256, 62, 10, RED, GOLD, 5); word(g, 'Cathay House', 180, G.H * .13 + 32, 32, '#ffe9b0'); lights(g, 40, 320, G.H * .13 + 68, G.t, 8, 8);
      g.fillStyle = '#083a32'; g.fillRect(0, Y + 40, 360, G.H); box(g, -10, Y + 18, 380, 28, 4, '#6a7a7a'); const off = (G.t * (105 + G.t * 3.25)) % 40; for (let x = -off; x < 360; x += 40) box(g, x, Y + 21, 4, 22, 1, '#475454', null);
      for (const r of s.rolls) { const L = r.x - r.w / 2; box(g, L, Y - 16, r.w, 34, 15, '#d9943f'); g.strokeStyle = '#a7642a'; g.lineWidth = 3; for (let x = L + 16; x < L + r.w - 8; x += 18) { g.beginPath(); g.moveTo(x, Y - 10); g.lineTo(x + 7, Y + 10); g.stroke(); } if (r.fill > 4) { const w = Math.min(r.fill, r.w) - 6; box(g, L + 3, Y - 22, Math.max(8, w), 13, 6, '#a9672c', INK, 2.5); } }
      for (const d of drip) dot(g, NX + Math.sin(d.y) * 2, d.y, 7, '#a9672c', null);
      box(g, NX - 40, Y - 210, 80, 92, 12, '#c98a45'); box(g, NX - 44, Y - 224, 88, 20, 5, RED); box(g, NX - 34, Y - 186, 68, 40, 4, PAPER); word(g, 'PEANUT', NX, Y - 174, 14, INK); word(g, 'BUTTER', NX, Y - 158, 14, INK); shape(g, [[NX - 20, Y - 118], [NX + 20, Y - 118], [NX + 9, Y - 92], [NX - 9, Y - 92]], s.on ? GOLD : '#8a99a0');
      word(g, s.on ? 'Squirting…' : 'Hold to squirt', 180, G.H * .86, 24, '#ffe9b0');
    } };
};

/* 3. Cat Man: lounge guitar, four frets, one very slow holiday crowd. */
const N = { C: 523, D: 587, E: 659, F: 698, G: 784, B: 494 }, SONG = 'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4'.split(' ');
const catman = G => {
  // Everything runs on a beat clock. The song loops and gets faster every 16 beats, until five notes have gone by.
  const BPS = 2.3, STEP = 16, UP = 1.08, LIVES = 5, LANE = { B: 0, C: 0, D: 1, E: 2, F: 3, G: 3 }, Y = G.H * .8, PX = 117, s = { notes: [], streak: 0, beat: 0, rate: 1, missed: 0, hits: 0 }; let at = 4, flash = [0, 0, 0, 0], bass = 0, last = -1, hurt = 0, level = 0;
  const more = () => { const from = at; for (const n of SONG) { const L = +n.slice(1); let lane = LANE[n[0]]; if (lane === last && L <= 1 && Math.random() < .35) lane = (lane + pick([1, 3])) % 4; last = lane; s.notes.push({ b: at, lane, f: N[n[0]] }); at += L; } at = from + Math.ceil((at - from) / 4) * 4; };
  more(); const late = n => (s.beat - n.b) / (BPS * s.rate); // seconds past the ring
  const tap = i => {
    flash[i] = 1; const n = s.notes.filter(n => !n.hit && !n.miss && n.lane === i && Math.abs(late(n)) < .17).sort((a, b) => Math.abs(late(a)) - Math.abs(late(b)))[0];
    if (!n) { s.streak = 0; G.add(-1, 45 + i * 90, Y - 40); G.beep(110, .08, 'triangle', 0, 80); return; } // so mashing every string doesn't pay
    n.hit = true; s.hits++; s.streak++; const good = Math.abs(late(n)) < .075, x = 45 + i * 90; G.add((good ? 3 : 2) + (s.streak >= 10 ? 1 : 0), x, Y - 40); if (s.streak % 10 === 0) G.pop(`${s.streak} in a row`, 180, G.H * .42); G.beep(n.f, .32, 'triangle', 0, n.f, .16); G.beep(n.f / 2, .25, 'sine', 0, n.f / 2, .08);
  };
  return { s, tap, late,
    update(dt) {
      s.beat += dt * BPS * s.rate; flash = flash.map(f => Math.max(0, f - dt * 5)); hurt = Math.max(0, hurt - dt * 3);
      const lv = Math.max(0, Math.floor((s.beat - 4) / STEP)); if (lv > level) { level = lv; s.rate = Math.min(4, UP ** lv); G.pop('Faster!', 180, G.H * .5); G.beep(600, .2, 'sine', 0, 1000, .08); }
      while (bass + 4 < s.beat + .1) { G.beep([131, 165, 196, 220, 175, 165, 147, 196][bass % 8], .2, 'sine', 0, 120, .1); if (bass % 2) G.beep(5000, .03, 'square', 0, 3000, .01); bass++; }
      for (const n of s.notes) if (!n.hit && !n.miss && late(n) > .17) { n.miss = true; s.streak = 0; hurt = 1; G.beep(140, .2, 'sawtooth', 0, 80, .05); if (++s.missed >= LIVES) return G.end(`Five missed notes. You hit ${s.hits}, at ${s.rate.toFixed(1)} times speed.`); }
      s.notes = s.notes.filter(n => n.b > s.beat - 4); if (at - s.beat < 16) more();
    },
    down(x) { tap(clamp(Math.floor(x / 90), 0, 3)); },
    draw(g) {
      g.fillStyle = '#2b1238'; g.fillRect(0, 0, 360, G.H); g.fillStyle = 'rgba(255,220,150,.13)'; shape(g, [[150, 0], [210, 0], [330, G.H * .44], [30, G.H * .44]], 'rgba(255,220,150,.16)', null); lights(g, -10, 370, 58, G.t, 10, 10);
      // Cat Man himself
      const bob = Math.sin(s.beat * Math.PI) * 4, y = G.H * .25 + bob; g.save(); g.translate(180, y); limb(g, [[-34, 58], [-58, 74], [-66, 40 + bob * 2]], 9, '#4a4a55'); box(g, -32, 28, 64, 66, 18, '#7a1f4a'); shape(g, [[-10, 30], [0, 48], [10, 30]], PAPER, INK, 2);
      shape(g, [[-34, -14], [-32, -50], [-10, -32]], '#4a4a55'); shape(g, [[34, -14], [32, -50], [10, -32]], '#4a4a55'); oval(g, 0, 0, 38, 33, '#4a4a55'); oval(g, 0, 13, 16, 11, PAPER, null); shape(g, [[-5, 6], [5, 6], [0, 12]], PINK, INK, 2); box(g, -28, -14, 25, 15, 5, INK); box(g, 3, -14, 25, 15, 5, INK); g.strokeStyle = INK; g.lineWidth = 2; for (const d of [-1, 1]) for (const k of [0, 6]) { g.beginPath(); g.moveTo(d * 14, 12 + k); g.lineTo(d * 44, 8 + k * 2); g.stroke(); }
      santaHat(g, 0, -28, .8); g.rotate(-.35); limb(g, [[10, 66], [92, 66]], 8, WOOD); oval(g, -10, 66, 32, 24, GOLD); dot(g, -8, 66, 9, INK); limb(g, [[-46, 36], [-22, 62]], 10, '#7a1f4a'); limb(g, [[30, 48], [56, 66]], 10, '#7a1f4a'); g.restore();
      for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(255,255,255,${.05 + (i % 2) * .05 + flash[i] * .25})`; g.fillRect(i * 90, G.H * .44, 90, G.H); }
      const C = [RED, GOLD, JADE, PINK]; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, Y - 2, 360, 4); for (let i = 0; i < 4; i++) dot(g, 45 + i * 90, Y, 30 + flash[i] * 5, 'rgba(0,0,0,.35)', C[i], 5);
      for (const n of s.notes) { const y = Y - (n.b - s.beat) * PX; if (n.hit || y < G.H * .44 - 20 || y > G.H + 30) continue; g.globalAlpha = (n.miss ? .3 : 1) * clamp((y - G.H * .44 + 20) / 40, 0, 1); dot(g, 45 + n.lane * 90, y, 24, C[n.lane], INK, 4); dot(g, 38 + n.lane * 90, y - 8, 6, 'rgba(255,255,255,.6)', null); g.globalAlpha = 1; }
      if (hurt) { g.fillStyle = `rgba(212,42,42,${hurt * .3})`; g.fillRect(0, 0, 360, G.H); }
      for (let i = 0; i < LIVES; i++) dot(g, 132 + i * 24, G.H - 30, 8, i < LIVES - s.missed ? GOLD : 'rgba(0,0,0,.5)', INK, 3); // misses left
    } };
};

/* 4. Neckbeards: shave the neck, spare the holly. */
const neckbeard = G => {
  const s = { hairs: [], holly: [], n: 0 }; let raz = null, face = null, nick = 0; const top = G.H * .47, mid = G.H * .6;
  const grow = () => {
    s.n++; face = { skin: pick(['#ecbf94', '#dca878', '#f2cda8']), hair: pick(['#2b1b14', '#4a3020', '#6b6460']), shirt: pick([RED, JADE, '#2f73b8', '#7b4fa3']), hat: Math.random() < .5 }; s.hairs = []; s.holly = [];
    const nH = Math.min(5, s.n); for (let i = 0; i < nH; i++) s.holly.push({ x: R(118, 242), y: R(top + 40, top + 128), on: true });
    for (let i = 0, k = 0; i < 46 + s.n * 5 && k < 900; k++) { const x = R(84, 276), y = R(top, top + 150); if (Math.abs(x - 180) > 92 - (y - top) * .28 || (y < mid - 46 && Math.abs(x - 180) < 48) || s.holly.some(h => dist(x, y, h.x, h.y) < 32)) continue; s.hairs.push({ x, y, a: R(-.5, .5), l: R(11, 19) }); i++; }
  };
  grow();
  const shave = (x, y) => {
    raz = [x, y]; const n = s.hairs.length; s.hairs = s.hairs.filter(h => dist(h.x, h.y, x, y) > 23); const cut = n - s.hairs.length; if (cut) { G.add(cut); G.beep(900 + Math.random() * 300, .03, 'sawtooth', 0, 600, .025); }
    for (const h of s.holly) if (h.on && dist(h.x, h.y, x, y) < 17) { h.on = false; nick = 1; G.add(-8, h.x, h.y - 20); G.pop('Not the holly!', 180, top - 30); G.beep(150, .25, 'sawtooth', 0, 80); }
    if (!s.hairs.length) { G.add(10, 180, top + 40); G.pop(pick(['Smooth!', 'Presentable!', 'Mom approves', 'Next!']), 180, top - 40); G.beep(700, .2, 'sine', 0, 1200, .12); grow(); }
  };
  let on = false, px = 0, py = 0;
  return { s, update(dt) { nick = Math.max(0, nick - dt * 2); }, down(x, y) { on = true; px = x; py = y; shave(x, y); }, up() { on = false; },
    move(x, y) { if (!on) return; const d = dist(x, y, px, py), n = Math.max(1, Math.ceil(d / 12)); for (let i = 1; i <= n; i++) shave(px + (x - px) * i / n, py + (y - py) * i / n); px = x; py = y; },
    draw(g) {
      g.fillStyle = '#1f6f78'; g.fillRect(0, 0, 360, G.H); for (let y = 0; y < G.H; y += 44) for (let x = 0; x < 360; x += 44) box(g, x + 2, y + 2, 40, 40, 4, '#2a808a', null);
      box(g, 30, G.H * .8, 300, G.H, 60, face.shirt); shape(g, [[104, top], [256, top], [236, G.H * .85], [124, G.H * .85]], face.skin); oval(g, 78, top - 70, 14, 24, face.skin); oval(g, 282, top - 70, 14, 24, face.skin); box(g, 80, top - 200, 200, 262, 92, face.skin);
      g.fillStyle = face.hair; g.beginPath(); g.moveTo(76, top - 90); g.quadraticCurveTo(70, top - 214, 180, top - 214); g.quadraticCurveTo(290, top - 214, 284, top - 90); g.quadraticCurveTo(262, top - 156, 180, top - 152); g.quadraticCurveTo(98, top - 156, 76, top - 90); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); if (face.hat) santaHat(g, 180, top - 176, 3.6);
      for (const d of [-1, 1]) { dot(g, 180 + d * 38, top - 76, 9, '#fff'); dot(g, 180 + d * 38 + (raz ? clamp((raz[0] - 180) / 40, -3, 3) : 0), top - 73, 4.5, INK, null); limb(g, [[180 + d * 26, top - 100 - nick * 8], [180 + d * 54, top - 98 + nick * 4]], 6, face.hair, null); }
      g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(180, top - 66); g.lineTo(172, top - 38); g.lineTo(184, top - 36); g.stroke(); g.beginPath(); if (nick) g.arc(180, top - 2, 14, Math.PI, 0); else g.arc(180, top - 24, 22, .4, Math.PI - .4); g.stroke();
      g.strokeStyle = face.hair; g.lineWidth = 4; for (const h of s.hairs) { g.beginPath(); g.moveTo(h.x, h.y); g.quadraticCurveTo(h.x + Math.sin(h.a) * h.l * 1.4, h.y + h.l * .4, h.x + Math.sin(h.a) * h.l, h.y + h.l); g.stroke(); } g.lineCap = 'butt';
      for (const h of s.holly) if (h.on) { oval(g, h.x - 10, h.y - 3, 11, 6, JADE, INK, 2.5, .5); oval(g, h.x + 10, h.y - 3, 11, 6, JADE, INK, 2.5, -.5); for (const [a, b] of [[-4, 5], [4, 5], [0, -2]]) dot(g, h.x + a, h.y + b, 5, RED, INK, 2); }
      if (raz) { g.save(); g.translate(raz[0], raz[1]); g.rotate(-.35); limb(g, [[0, 6], [0, 70]], 9, GOLD); box(g, -22, -8, 44, 15, 4, '#dfe7ea'); g.restore(); }
    } };
};

// Sally, curled up asleep.
function napping(g, x, y, k, t) {
  g.save(); g.translate(x, y); g.scale(k, k * (1 + Math.sin(t * 4) * .03)); limb(g, [[26, 8], [36, -4], [30, -14]], 7, '#c8894a'); oval(g, 5, 4, 31, 21, '#c8894a'); oval(g, 10, 12, 17, 8, '#f3dcc0', null);
  shape(g, [[-34, -12], [-36, -36], [-20, -22]], '#8f5c2c'); shape(g, [[-10, -22], [0, -36], [2, -12]], '#8f5c2c'); dot(g, -16, -4, 20, '#c8894a'); oval(g, -17, 5, 11, 8, '#f3dcc0', null); oval(g, -17, 0, 4, 3, INK, null);
  g.strokeStyle = INK; g.lineWidth = 2.5; for (const d of [-25, -8]) { g.beginPath(); g.arc(d, -8, 4, .2, Math.PI - .2); g.stroke(); } limb(g, [[-27, 15], [-16, 18], [-5, 14]], 4, RED); g.restore();
  for (let i = 0; i < 2; i++) { const q = (t * .7 + i * .5) % 1; g.globalAlpha = 1 - q; word(g, 'z', x + 18 + q * 16, y - 26 - q * 26, 20 + i * 5, INK); } g.globalAlpha = 1;
}
/* 5. Clean Room: the band only plays if the drums aren't covered in laundry. */
const cleanroom = G => {
  const cx = 180, cy = G.H * .62, P = [{ n: 'hat', x: 66, y: cy - 96, r: 46, c: GOLD }, { n: 'crash', x: 294, y: cy - 96, r: 46, c: GOLD }, { n: 'tom', x: 180, y: cy - 62, r: 48, c: PAPER }, { n: 'snare', x: 84, y: cy + 46, r: 54, c: PAPER }, { n: 'floor', x: 276, y: cy + 46, r: 54, c: PAPER }], s = { P, streak: 0, lost: 0, woke: 0 }; let nap = 2.2, bark = 0, next = .4, fly = [], beat = 0; for (const p of P) p.hit = 0;
  const SND = [() => G.beep(6000, .06, 'square', 0, 4000, .035), () => G.beep(4200, .5, 'sawtooth', 0, 1200, .04), () => G.beep(230, .2, 'triangle', 0, 110, .22), () => { G.beep(300, .1, 'triangle', 0, 140, .2); G.beep(1800, .09, 'sawtooth', 0, 700, .05); }, () => G.beep(150, .28, 'triangle', 0, 60, .25)];
  // Sally naps on the kit, and hops to another drum now and then. Wake her three times and the band packs up.
  const settle = p => { p.sally = R(1.5, 2.4); p.age = 0; p.junk = null; };
  const wake = p => { p.sally = 0; s.woke++; s.streak = 0; bark = 1; nap = 1.6; G.add(-10, p.x, p.y - 50); G.pop('You woke Sally!', 180, G.H * .3); for (const w of [0, .13]) G.beep(620, .09, 'sawtooth', w, 240, .12); if (s.woke >= 3) G.end('Sally has left the building. So has the band.'); };
  const bang = i => { const p = P[i]; p.hit = 1; SND[i](); if (p.sally > 0) wake(p); else if (p.junk) { const quick = p.age < .55; s.streak++; G.add((quick ? 3 : 2) + (s.streak >= 12 ? 1 : 0), p.x, p.y - 50); if (s.streak % 12 === 0) G.pop('SPOTLESS SOLO', 180, G.H * .2); fly.push({ x: p.x, y: p.y, k: p.junk, vx: R(-260, 260), vy: -520, t: 0 }); p.junk = null; } else { s.streak = 0; G.add(-1, p.x, p.y - 50); } };
  return { s, bang,
    update(dt) {
      const gap = Math.max(.26, .66 - G.t * .015); bark = Math.max(0, bark - dt * 2); if (G.t > beat * .5) { G.beep(beat % 2 ? 90 : 70, .14, 'sine', 0, 40, .2); beat++; }
      if ((next -= dt) <= 0) { const free = P.filter(p => !p.junk && !p.sally); if (free.length) { const p = pick(free); p.junk = pick(['sock', 'pants', 'pizza', 'sweater']); p.age = 0; } next = gap; }
      if (!P.some(p => p.sally > 0) && (nap -= dt) <= 0) { const free = P.filter(p => !p.junk && !p.sally && !p.hit); if (free.length) { settle(pick(free)); nap = Math.max(.25, 1 - G.t * .03); } }
      for (const p of P) if (p.sally > 0) { p.age += dt; if ((p.sally -= dt) <= 0) { p.sally = 0; const free = P.filter(q => q !== p && !q.junk && !q.sally && !q.hit); if (!p.hopped && free.length && Math.random() < .5) { const q = pick(free); settle(q); q.hopped = true; G.beep(500, .08, 'sine', 0, 760, .06); } else { G.add(5, p.x, p.y - 40); G.beep(780, .12, 'sine', 0, 980, .06); } p.hopped = false; } }
      for (const p of P) { p.hit = Math.max(0, p.hit - dt * 6); if (p.junk && (p.age += dt) > Math.max(.95, 1.8 - G.t * .03)) { p.junk = null; s.streak = 0; s.lost++; G.add(-1, p.x, p.y - 40); G.pop('Thud', p.x, p.y - 20); G.beep(80, .15, 'sine', 0, 50, .15); } }
      for (const f of fly) { f.t += dt; f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } fly = fly.filter(f => f.t < 1.4);
    },
    down(x, y) { let b = 0; P.forEach((p, i) => { if (dist(x, y, p.x, p.y) / p.r < dist(x, y, P[b].x, P[b].y) / P[b].r) b = i; }); if (dist(x, y, P[b].x, P[b].y) < P[b].r + 16) bang(b); },
    draw(g) {
      g.fillStyle = '#e8eef0'; g.fillRect(0, 0, 360, G.H); g.strokeStyle = '#cbd6da'; g.lineWidth = 2; for (let x = 0; x < 360; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, G.H); g.stroke(); } for (let y = 0; y < G.H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(360, y); g.stroke(); }
      lights(g, -10, 370, 60, G.t); word(g, 'CLEAN ROOM', 180, G.H * .19, 42, JADE);
      dot(g, 180, cy + 78, 78, RED, INK, 5); dot(g, 180, cy + 78, 64, PAPER, INK, 3); word(g, 'Clean', 180, cy + 66, 25, INK); word(g, 'Room', 180, cy + 92, 25, INK);
      for (const [i, p] of P.entries()) { const r = p.r * (1 - p.hit * .1); if (i < 2) { limb(g, [[p.x, p.y], [p.x + (i ? 14 : -14), G.H]], 5, '#9aa7ad'); oval(g, p.x, p.y, r, r * .74, p.c, INK, 4); oval(g, p.x, p.y, r * .55, r * .4, null, '#b27f10', 2); dot(g, p.x, p.y, 6, INK, null); } else { dot(g, p.x, p.y + 7, r, RED, INK, 4); dot(g, p.x, p.y, r, p.c, INK, 4); dot(g, p.x, p.y, r * .7, null, '#d9cfc8', 2); } if (p.junk) junk(g, p.junk, p.x, p.y, Math.sin(G.t * 12) * .08, Math.min(1, p.age * 9)); if (p.sally > 0) napping(g, p.x, p.y, Math.min(1, p.age * 9), G.t); }
      for (const f of fly) junk(g, f.k, f.x, f.y, f.t * 9, 1);
      if (bark) { g.fillStyle = `rgba(212,42,42,${bark * .3})`; g.fillRect(0, 0, 360, G.H); }
      for (let i = 0; i < 3; i++) dot(g, 156 + i * 24, G.H - 24, 8, i < 3 - s.woke ? GOLD : 'rgba(0,0,0,.35)', INK, 3); // wake-ups left
    } };
};
function junk(g, k, x, y, rot, z) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z);
  if (k === 'sock') { limb(g, [[-6, -20], [-6, 8], [14, 16]], 17, PAPER); limb(g, [[-6, -20], [-6, -12]], 17, RED, null); }
  else if (k === 'pants') shape(g, [[-18, -24], [18, -24], [24, 26], [6, 26], [0, -4], [-6, 26], [-24, 26]], '#2f73b8');
  else if (k === 'pizza') { shape(g, [[-22, -18], [22, -18], [0, 28]], GOLD); box(g, -25, -26, 50, 11, 5, '#b9743a'); dot(g, -6, -6, 5, RED, INK, 2); dot(g, 7, -5, 5, RED, INK, 2); dot(g, 0, 9, 5, RED, INK, 2); }
  else { shape(g, [[-14, -22], [14, -22], [32, 0], [22, 9], [16, 2], [16, 26], [-16, 26], [-16, 2], [-22, 9], [-32, 0]], JADE); shape(g, [[0, -10], [9, 10], [-9, 10]], '#b7e08a', INK, 2); dot(g, 0, -11, 3, GOLD, null); }
  g.restore();
}

/* 6. Char Siu Bao: pinch every pleat as the thumb comes round. */
const bao = G => {
  // The bun spins under your fingers. Each pinch flips the spin and shows the next spot, and the nearer the middle the better. Miss it and it comes round again.
  const s = { a: 0, dir: 1, m: [], cur: 0, done: 0, slips: 0 }, cx = 180, cy = G.H * .5, r = 104, PERFECT = .09; let pin = 0, bad = 0, out = 0, pile = 0, last = -1;
  const turn = d => ((d % TAU) + TAU) % TAU, gap = () => { const d = turn(s.m[s.cur].a + s.a + Math.PI / 2); return d > Math.PI ? d - TAU : d; }; s.gap = gap; s.speed = () => 3.7 * 1.08 ** s.done; s.win = () => Math.max(.24, .37 - s.done * .015);
  const start = () => {
    const n = s.done < 2 ? 3 : s.done < 5 ? 4 : 5; s.m = []; s.slips = 0; s.sharp = 0;
    for (let k = 0; s.m.length < n; k++) { if (k > 300) { s.m = []; k = 0; } const a = R(0, TAU); if (s.m.every(o => Math.min(turn(a - o.a), turn(o.a - a)) > .85)) s.m.push({ a, on: false }); }
    s.cur = 0; s.a = -Math.PI / 2 - s.m[0].a - s.dir * R(1.8, 3); // the first gold one is always a little way off
  }; start();
  return { s,
    update(dt) { pin = Math.max(0, pin - dt * 6); bad = Math.max(0, bad - dt * 3); out = Math.max(0, out - dt * 2.5); s.a += s.dir * dt * s.speed(); },
    down() {
      if (G.t - last < .07) return; const d = Math.abs(gap()); if (d > s.win()) { bad = 1; s.slips++; G.add(-1, cx, cy - 20); G.beep(120, .15, 'sawtooth', 0, 80, .05); return; }
      const neat = d < PERFECT, pts = neat ? 5 : 1 + Math.round(3 * (1 - (d - PERFECT) / (s.win() - PERFECT))); if (neat) s.sharp++; last = G.t; pin = 1; s.m[s.cur].on = true; s.dir *= -1; G.add(pts, cx + 78, cy - r + 6); if (neat) G.pop('Perfect', cx, cy); G.beep(neat ? 740 : 560, .1, 'sine', 0, neat ? 900 : 600, .14);
      const left = s.m.filter(o => !o.on); if (left.length) { // you can't see it coming, so it never starts right next to your fingers
        const away = o => turn(-s.dir * (o.a + s.a + Math.PI / 2)), far = left.filter(o => away(o) > 1.5); s.cur = s.m.indexOf(far.length ? pick(far) : left.reduce((p, o) => away(o) > away(p) ? o : p)); return; }
      G.add(s.m.length * (s.sharp === s.m.length ? 4 : 2), cx, cy + 40); G.pop(s.sharp === s.m.length ? 'Grandma-level bao' : s.slips ? 'Lumpy, but yes' : 'Beautiful bao', cx, cy + 150); pile++; G.beep(660, .3, 'sine', .05, 1300, .1); s.done++; out = 1; start();
    },
    draw(g) {
      g.fillStyle = '#d9b48a'; g.fillRect(0, 0, 360, G.H); g.strokeStyle = '#c79d70'; g.lineWidth = 3; for (let y = 30; y < G.H; y += 46) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(120, y - 10, 240, y + 12, 360, y); g.stroke(); }
      for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(40 + i * 61, G.H * (.2 + (i * .37 % .5)), 8 + i % 3 * 5, 0, TAU); g.fill(); }
      g.save(); g.translate(cx + out * out * 300, cy); g.rotate(bad * Math.sin(G.t * 60) * .04); const k = s.m.filter(o => !o.on).length / s.m.length; dot(g, 0, 0, r, '#fffaf2', INK, 5); g.fillStyle = '#a3262a'; g.beginPath(); g.arc(0, 0, 18 + k * 44, 0, TAU); g.fill(); for (let i = 0; i < 9; i++) dot(g, Math.cos(i * 2.4 + s.a) * (8 + k * 28), Math.sin(i * 2.4 + s.a) * (8 + k * 28), 5, i % 2 ? '#c8433f' : '#7d1a20', null);
      for (const [i, o] of s.m.entries()) { const x = Math.cos(o.a + s.a), y = Math.sin(o.a + s.a); if (o.on) limb(g, [[x * (r - 4), y * (r - 4)], [x * (24 + k * 40), y * (24 + k * 40)]], 14, '#fffaf2'); else if (i === s.cur) {
        // A raised lip of dough: gold is the range, red is dead center.
        const w = s.win(), c = o.a + s.a, band = (h, lw, col) => { g.beginPath(); g.arc(0, 0, r - 5, c - h, c + h); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }; g.lineCap = 'butt';
        band(w + .035, 43, INK); band(w, 36, GOLD); band(w * .55, 36, '#ffd873'); band(PERFECT + .02, 36, INK); band(PERFECT, 36, RED);
        g.strokeStyle = 'rgba(29,23,20,.45)'; g.lineWidth = 2.5; for (const q of [-.8, -.55, .55, .8]) { const m = c + q * w; g.beginPath(); g.moveTo(Math.cos(m) * (r - 18), Math.sin(m) * (r - 18)); g.lineTo(Math.cos(m) * (r + 9), Math.sin(m) * (r + 9)); g.stroke(); }
      } }
      g.strokeStyle = 'rgba(29,23,20,.35)'; g.lineWidth = 5; g.lineCap = 'round'; const q = Math.PI / 2 - s.dir * .5; g.beginPath(); g.arc(0, 0, r + 26, q, q + s.dir, s.dir < 0); g.stroke(); const ex = Math.cos(q + s.dir) * (r + 26), ey = Math.sin(q + s.dir) * (r + 26); shape(g, [[ex - s.dir * 11, ey - 2], [ex + s.dir * 1, ey + 11], [ex + s.dir * 2, ey - 11]], 'rgba(29,23,20,.5)', null); g.restore();
      // The hand: thumb and finger either side of the spot, closing on a pinch.
      g.save(); g.translate(cx, cy - r - 12 + pin * 9); const o = 15 - pin * 11; box(g, -25, -G.H, 50, G.H - 112, 4, RED); box(g, -31, -124, 62, 20, 8, PAPER);
      for (const [x, y] of [[33, -58], [28, -44]]) limb(g, [[16, -82], [x, y - 8], [x - 9, y + 8]], 15, '#dba97c'); box(g, -27, -108, 54, 44, 19, SKIN);
      for (const d of [-1, 1]) { limb(g, [[d * 17, -80], [d * (d < 0 ? 29 : 25), -42], [d * o, -4]], d < 0 ? 20 : 17, SKIN); g.save(); g.translate(d * (o + 1), -5); g.rotate(d * .42); oval(g, d * 1.5, 0, 5, 7, '#ffe3cf', '#a8744c', 2); g.restore(); g.strokeStyle = '#a8744c'; g.lineWidth = 2; g.beginPath(); g.moveTo(d * 21, -45); g.lineTo(d * 31, -42); g.stroke(); }
      g.fillStyle = SKIN; g.fillRect(-20, -92, 40, 18); g.restore();
      for (let i = 0; i < Math.min(pile, 14); i++) { const x = 40 + i % 7 * 47, y = G.H - 40 - Math.floor(i / 7) * 34; oval(g, x, y, 21, 16, '#fffaf2'); dot(g, x, y - 7, 4, '#a3262a', null); }
      word(g, 'Red is perfect', 180, cy + r + 62, 25, INK);
    } };
};

/* 7. Shy Sally: creep when she looks away, freeze when she looks at you. */
const sally = G => {
  const s = { d: 1, on: false, look: 0, warn: 0, n: 0 }; let wait = 1.4, bolt = 0, love = 0, paw = 0;
  return { s,
    update(dt) {
      bolt = Math.max(0, bolt - dt * 1.4); love = Math.max(0, love - dt);
      if (love) return; const hard = Math.min(1, s.n * .16 + G.t * .012);
      if (s.look > 0) { s.look -= dt; if (s.on && s.look > 0 && s.grace <= 0) { s.d = Math.min(1, s.d + .34); s.look = 0; s.warn = 0; bolt = 1; wait = R(.7, 1.2); G.pop('She scooted!', 180, G.H * .3); G.beep(700, .18, 'sine', 0, 300, .12); s.on = false; } s.grace -= dt; }
      else if (s.warn > 0) { s.warn -= dt; if (s.warn <= 0) { s.look = R(.6, 1.3); s.grace = .16; } }
      else if ((wait -= dt) <= 0) { s.warn = .52 - hard * .2; wait = R(.75, 1.9) - hard * .4; G.beep(480, .06, 'sine'); }
      if (s.on && s.look <= 0) { s.d -= dt * (.27 + hard * .05); if ((paw += dt) > .22) { paw = 0; G.add(1); G.beep(200, .03, 'triangle', 0, 160, .05); } if (s.d <= 0) { s.n++; love = 1; s.on = false; s.d = 1; s.look = s.warn = 0; wait = 1; G.add(12, 180, G.H * .34); G.pop(pick(['Sally likes you', 'Tail wag!', 'Belly rub granted', 'Best friends']), 180, G.H * .24); G.beep(520, .4, 'sine', 0, 1040, .12); } }
    },
    down() { if (!love) s.on = true; }, up() { s.on = false; },
    draw(g) {
      const F = G.H * .56; g.fillStyle = '#254a6b'; g.fillRect(0, 0, 360, F); for (let x = 0; x < 360; x += 45) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, 0, 22, F); } g.fillStyle = '#7b4a2d'; g.fillRect(0, F, 360, G.H); oval(g, 180, G.H * .8, 200, 90, '#a83232', '#e8c26a', 6);
      // Tree she hides beside
      for (const [w, y] of [[130, .47], [104, .36], [74, .26]]) shape(g, [[64 - w / 2, G.H * y + 60], [64 + w / 2, G.H * y + 60], [64, G.H * y - 40]], JADE); shape(g, [[64, G.H * .26 - 62], [70, G.H * .26 - 44], [56, G.H * .26 - 44]], GOLD); for (const [x, y] of [[44, .36], [84, .4], [62, .3], [30, .5], [94, .53]]) dot(g, x, G.H * y, 7, x % 4 ? RED : GOLD, INK, 2.5);
      const X = 208 + bolt * 40, Y = F + 4, see = s.look > 0, w = s.warn > 0, wag = love ? Math.sin(G.t * 26) * .7 : Math.sin(G.t * 2) * .12;
      g.save(); g.translate(X, Y); g.save(); g.translate(48, -34); g.rotate(-.6 + wag); limb(g, [[0, 0], [30, -14]], 9, '#c98f52'); g.restore(); oval(g, 8, -26, 50, 32, '#c98f52'); limb(g, [[-16, -6], [-16, 12]], 11, '#c98f52'); limb(g, [[28, -6], [28, 12]], 11, '#c98f52'); oval(g, 8, -14, 26, 14, '#f3dcc0', null);
      g.translate(-30, -62); const hx = see || love ? 0 : 14; for (const d of [-1, 1]) { g.save(); g.translate(d * 24 + hx * .4, -16); g.rotate(d * (w || see ? -.2 : .5)); if (w || see) shape(g, [[-10, 6], [10, 6], [d * 4, -30]], '#8a5a2e'); else oval(g, 0, 10, 10, 20, '#8a5a2e'); g.restore(); }
      dot(g, 0, 0, 32, '#c98f52'); if (see || love) { oval(g, 0, 11, 17, 13, '#f3dcc0', null); dot(g, 0, 5, 5, INK, null); for (const d of [-1, 1]) { if (love) { g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.arc(d * 13, -5, 6, Math.PI, 0); g.stroke(); } else { dot(g, d * 13, -6, 8, '#fff', INK, 2.5); dot(g, d * 13, -4, 4, INK, null); } } if (love) oval(g, 0, 22, 6, 9, PINK, INK, 2); } else { oval(g, 24, 8, 15, 11, '#f3dcc0', INK, 2.5); dot(g, 36, 4, 5, INK, null); if (w) dot(g, 12, -6, 5, INK, null); else limb(g, [[8, -5], [17, -5]], 3, INK, null); } box(g, -20, 26, 38, 9, 4, RED, INK, 2.5); g.restore();
      if (love) for (let i = 0; i < 5; i++) { const y = G.H * .4 - (1 - love) * 90 - i * 14, x = 130 + i * 28; dot(g, x - 5, y, 7, RED, null); dot(g, x + 5, y, 7, RED, null); shape(g, [[x - 11, y + 3], [x + 11, y + 3], [x, y + 16]], RED, null); }
      // Your hand with the treat
      const hy = G.H * (.62 + s.d * .24) + (s.on ? Math.sin(G.t * 20) * 2 : 0); limb(g, [[180, G.H + 40], [180, hy + 46]], 40, JADE); box(g, 154, hy + 28, 52, 20, 8, PAPER); oval(g, 180, hy + 12, 25, 21, SKIN); limb(g, [[166, hy - 10], [194, hy - 10]], 10, '#a5662f'); for (const x of [162, 198]) { dot(g, x, hy - 15, 6, '#a5662f'); dot(g, x, hy - 5, 6, '#a5662f'); }
      word(g, love ? '' : see ? 'FREEZE' : w ? 'Uh oh…' : 'Hold to creep closer', 180, G.H * .15, see ? 40 : 26, see ? '#ffd9a0' : PAPER);
      box(g, 60, G.H - 34, 240, 14, 7, 'rgba(0,0,0,.35)', null); box(g, 60, G.H - 34, Math.max(14, 240 * (1 - s.d)), 14, 7, GOLD, null);
    } };
};

/* 8. The Sidecar: presents only count if the sidecar catches them. */
const sidecar = G => {
  const Y = G.H * .76, s = { x: 150, it: [], lives: 3 }; let next = .3, last = null, hurt = 0, road = 0;
  const SX = 52; // how far right of the bike the sidecar rides, so presents never fall further left than it can reach
  return { s, SX, Y,
    update(dt) {
      const v = 210 + G.t * 13; road += v * dt; hurt = Math.max(0, hurt - dt);
      if ((next -= dt) <= 0) { const bad = Math.random() < .42 + G.t * .006; s.it.push({ x: R(bad ? 56 : 54 + SX, 304), y: -40, k: bad ? pick(['hole', 'snowman', 'hole']) : Math.random() < .12 ? 'gold' : 'gift', c: pick([[RED, GOLD], [JADE, PAPER], ['#7b4fa3', GOLD], ['#2f73b8', PAPER]]) }); next = Math.max(.27, .62 - G.t * .012); }
      s.it = s.it.filter(o => {
        o.y += v * dt; if (Math.abs(o.y - Y) < 34) {
          const bike = Math.abs(o.x - s.x) < 24, car = Math.abs(o.x - s.x - SX) < 31, bad = o.k === 'hole' || o.k === 'snowman';
          if (bad && (bike || car) && !hurt) { s.lives--; hurt = 1; G.pop(o.k === 'hole' ? 'Pothole!' : 'Sorry, Frosty', 180, Y - 90); G.beep(90, .4, 'sawtooth', 0, 40, .1); if (s.lives <= 0) { G.end('Grandma got out and walked.'); } return false; }
          if (!bad && car) { const n = o.k === 'gold' ? 10 : 3; G.add(n, o.x, Y - 50); G.beep(n > 3 ? 1000 : 720, .12, 'sine', 0, n > 3 ? 1500 : 900, .13); return false; }
          if (!bad && bike) { G.pop('Squashed', o.x, Y - 50); G.beep(200, .1, 'triangle', 0, 120); return false; }
        } return o.y < G.H + 50; });
    },
    down(x) { last = x; }, up() { last = null; }, move(x) { if (last !== null) { s.x = clamp(s.x + (x - last) * 1.2, 54, 260); last = x; } }, key(d) { s.x = clamp(s.x + d * 20, 54, 260); },
    draw(g) {
      g.fillStyle = '#eef4f7'; g.fillRect(0, 0, 360, G.H); g.fillStyle = '#4a4f5a'; g.fillRect(28, 0, 304, G.H); g.fillStyle = GOLD; for (let y = road % 80 - 80; y < G.H; y += 80) g.fillRect(177, y, 6, 42); for (let i = 0; i < 7; i++) { const y = (road + i * 150) % (G.H + 160) - 80, x = i % 2 ? 6 : 354; shape(g, [[x - 26, y + 26], [x + 26, y + 26], [x, y - 40]], JADE); }
      for (const o of s.it) { if (o.k === 'hole') { oval(g, o.x, o.y, 27, 15, '#1c1f26', '#30343d', 5); } else if (o.k === 'snowman') { dot(g, o.x, o.y + 10, 20, '#fff'); dot(g, o.x, o.y - 14, 14, '#fff'); dot(g, o.x - 4, o.y - 17, 2, INK, null); dot(g, o.x + 4, o.y - 17, 2, INK, null); shape(g, [[o.x, o.y - 14], [o.x + 14, o.y - 11], [o.x, o.y - 10]], '#e8842c', INK, 2); } else present(g, o.x, o.y, o.k === 'gold' ? 38 : 32, o.k === 'gold' ? GOLD : o.c[0], o.k === 'gold' ? RED : o.c[1]); }
      g.save(); g.translate(s.x, Y + Math.sin(G.t * 40)); g.globalAlpha = hurt && Math.floor(G.t * 14) % 2 ? .4 : 1; limb(g, [[4, 12], [SX, 12]], 6, '#9aa7ad'); box(g, -8, -52, 16, 34, 7, INK); box(g, -8, 24, 16, 34, 7, INK); box(g, SX + 24, 4, 11, 32, 5, INK); oval(g, 0, -2, 14, 32, RED); limb(g, [[-24, -22], [0, -28], [24, -22]], 5, '#9aa7ad'); limb(g, [[-12, 6], [-22, -20]], 9, '#33302e'); limb(g, [[12, 6], [22, -20]], 9, '#33302e'); oval(g, 0, 10, 17, 15, '#33302e'); dot(g, 0, 2, 13, GOLD); box(g, -10, -9, 20, 7, 3, '#7fb8d6', INK, 2);
      g.beginPath(); g.moveTo(SX - 24, 36); g.lineTo(SX - 24, -14); g.quadraticCurveTo(SX, -66, SX + 24, -14); g.lineTo(SX + 24, 36); g.closePath(); g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); oval(g, SX, 10, 18, 21, '#5b1414'); dot(g, SX, 8, 14, '#d8d8de'); dot(g, SX, 5, 11, SKIN); box(g, SX - 11, -1, 9, 7, 3, INK, INK, 1); box(g, SX + 2, -1, 9, 7, 3, INK, INK, 1); limb(g, [[SX - 10, 20], [SX - 16, 32 + Math.sin(G.t * 14) * 4]], 6, JADE); g.globalAlpha = 1; g.restore();
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < s.lives ? 1 : .2; box(g, 300 - i * 24, G.H - 34, 16, 22, 4, RED); g.globalAlpha = 1; } snow(g, 360, G.H, G.t * 4);
    } };
};

/* 9. The Camper Van: be at a window nobody is looking through. */
const van = G => {
  const Y = G.H * .3, s = { at: 1, w: [0, 1, 2, 3].map(() => ({ warn: 0, seen: 0, snack: false })), lives: 3 }, WX = i => 60 + i * 80; let next = 1, tick = 0, duck = 0, hurt = 0, snack = 2, road = 0; s.WX = WX;
  const go = i => { if (i === s.at) return; s.at = i; duck = 1; G.beep(300 + i * 40, .05, 'triangle'); };
  return { s, go,
    update(dt) {
      road += dt * 190; duck = Math.max(0, duck - dt * 6); hurt = Math.max(0, hurt - dt); if ((tick += dt) > .5) { tick -= .5; G.add(1); }
      if ((next -= dt) <= 0) {
        const max = G.t > 16 ? 3 : G.t > 6 ? 2 : 1, busy = s.w.filter(w => w.warn > 0 || w.seen > 0).length, free = s.w.map((w, i) => i).filter(i => !(s.w[i].warn > 0 || s.w[i].seen > 0));
        const n = Math.min(max - busy, G.t > 12 ? 2 : 1); let aim = Math.random() < .62 && free.includes(s.at) ? [s.at, ...free.filter(i => i !== s.at).sort(() => Math.random() - .5)] : free.sort(() => Math.random() - .5); for (const i of aim.slice(0, Math.max(0, n))) { s.w[i].warn = Math.max(.42, .95 - G.t * .019); s.w[i].kid = pick([RED, JADE, '#2f73b8', '#7b4fa3', GOLD]); }
        next = Math.max(.42, 1.15 - G.t * .026);
      }
      if ((snack -= dt) <= 0) { const i = pick([0, 1, 2, 3].filter(i => i !== s.at)); if (!s.w.some(w => w.snack)) s.w[i].snack = true; snack = 2; }
      s.w.forEach((w, i) => { if (w.warn > 0 && (w.warn -= dt) <= 0) { w.seen = .75; G.beep(1200, .05, 'square', 0, 900, .03); } else if (w.seen > 0) { w.seen -= dt; if (i === s.at && !hurt) { s.lives--; hurt = 1.1; G.pop(pick(['Is that YOU?', 'Nice van!', 'Hi!! Hi!!', 'Whose van is THAT']), 180, Y - 80); G.beep(420, .5, 'sawtooth', 0, 110, .06); if (s.lives <= 0) G.end('The whole school saw. Move to another state.'); } } if (w.snack && i === s.at) { w.snack = false; G.add(5, WX(i), Y - 20); G.beep(880, .1, 'sine', 0, 1300, .12); } });
    },
    down(x) { go(clamp(Math.floor((x - 20) / 80), 0, 3)); }, key(d) { if (d) go(clamp(s.at + d, 0, 3)); },
    draw(g) {
      g.fillStyle = '#9fd0e6'; g.fillRect(0, 0, 360, G.H * .6); for (let i = 0; i < 4; i++) { const x = 400 - (road * .4 + i * 130) % 520; box(g, x, G.H * .12, 86, G.H * .4, 0, i % 2 ? '#d9886a' : '#c8b28a'); for (let k = 0; k < 6; k++) box(g, x + 12 + k % 2 * 36, G.H * .15 + Math.floor(k / 2) * 40, 24, 24, 2, '#fff2b8', INK, 2); }
      g.fillStyle = '#5a606b'; g.fillRect(0, G.H * .54, 360, G.H * .12); g.fillStyle = '#d8d3cc'; g.fillRect(0, G.H * .66, 360, G.H); g.strokeStyle = '#b9b2a8'; g.lineWidth = 3; for (let x = 360 - road % 70; x > -70; x -= 70) { g.beginPath(); g.moveTo(x, G.H * .66); g.lineTo(x - 30, G.H); g.stroke(); }
      const b = Math.sin(G.t * 16) * 1.5; g.save(); g.translate(0, b); box(g, 8, Y - 62, 344, 196, 38, PAPER, INK, 5); g.beginPath(); g.roundRect(8, Y + 44, 344, 90, [0, 0, 30, 30]); g.fillStyle = '#e8842c'; g.fill(); g.stroke(); g.fillStyle = PAPER; g.fillRect(10, Y + 44, 340, 7);
      s.w.forEach((w, i) => { const x = WX(i); box(g, x - 33, Y - 38, 66, 66, 12, w.seen > 0 ? '#ffe36b' : w.warn > 0 && Math.floor(G.t * 10) % 2 ? '#ffd9a0' : '#33566b', INK, 4); if (w.snack) { dot(g, x, Y - 4, 15, PINK); dot(g, x, Y - 4, 5, '#33566b'); }
        if (i === s.at) { const y = Y + 6 + duck * 24; g.save(); g.beginPath(); g.roundRect(x - 31, Y - 36, 62, 62, 10); g.clip(); box(g, x - 23, y + 12, 46, 50, 12, '#7b4fa3'); dot(g, x, y - 4, 20, INK); dot(g, x, y, 17, SKIN); shape(g, [[x - 18, y - 4], [x - 14, y - 20], [x + 14, y - 20], [x + 18, y - 4], [x, y - 11]], INK, null); dot(g, x - 6, y + 1, hurt ? 4 : 2.2, INK, null); dot(g, x + 6, y + 1, hurt ? 4 : 2.2, INK, null); if (hurt) { dot(g, x, y + 10, 4, INK, null); g.fillStyle = 'rgba(212,42,42,.5)'; g.fillRect(x - 17, y + 3, 34, 7); } else limb(g, [[x - 4, y + 9], [x + 5, y + 8]], 2.5, INK, null); g.restore(); } });
      for (const x of [86, 274]) { dot(g, x, Y + 134, 31, INK); dot(g, x, Y + 134, 15, '#dfe7ea'); } dot(g, 336, Y + 68, 11, '#fff2b8'); word(g, 'SCHOOL', 180, Y + 90, 25, PAPER); g.restore();
      s.w.forEach((w, i) => { if (!(w.warn > 0 || w.seen > 0)) return; const x = WX(i), y = G.H * .8, up = w.seen > 0; if (up) { g.fillStyle = 'rgba(255,240,140,.45)'; g.beginPath(); g.moveTo(x - 6, y - 40); g.lineTo(x - 32, Y + 26); g.lineTo(x + 32, Y + 26); g.lineTo(x + 6, y - 40); g.fill(); } limb(g, [[x - 8, y + 26], [x - 8, y + 56]], 9, '#2b4a7d'); limb(g, [[x + 8, y + 26], [x + 8, y + 56]], 9, '#2b4a7d'); box(g, x - 18, y - 14, 36, 44, 10, w.kid); limb(g, up ? [[x + 14, y - 4], [x + 24, y - 40]] : [[x + 14, y - 4], [x + 20, y + 16]], 8, w.kid); dot(g, x, y - 32, 18, SKIN); g.beginPath(); g.arc(x, y - 36, 18, Math.PI, 0); g.fillStyle = '#4a3020'; g.fill(); if (up) { dot(g, x - 6, y - 32, 3, INK, null); dot(g, x + 6, y - 32, 3, INK, null); dot(g, x, y - 23, 5, INK, null); } else word(g, '?', x, y - 66, 28, RED); });
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < s.lives ? 1 : .22; word(g, 'cool', 130 + i * 50, G.H - 24, 19, i < s.lives ? RED : INK); g.globalAlpha = 1; }
    } };
};

export const SOLO = {
  karate: { make: karate, secs: 30, name: 'Hai Karate', tag: 'One splash and the aunties can’t resist', how: 'You put on too much. Tap the left or right side to chop away the smooches. Let the kids with presents through. Three kisses and you’re done.', max: 500 },
  eggrolls: { make: eggrolls, secs: 30, name: 'Peanut Butter Egg Rolls', tag: 'The Cathay House secret', how: 'Hold to squirt peanut butter while an egg roll is under the nozzle. Let go before it passes. Spills cost you.', max: 500 },
  catman: { make: catman, name: 'Cat Man Live', tag: 'Tonight only, in the lounge', how: 'Tap each string as the note lands on its ring. It keeps getting faster. Miss five notes and the set’s over.', max: 5000 },
  neckbeard: { make: neckbeard, secs: 30, name: 'Neckbeards', tag: 'Christmas photo in thirty seconds', how: 'Drag the razor to shave every neck clean before the family photo. Go around the holly. It’s festive.', max: 6000 },
  cleanroom: { make: cleanroom, secs: 30, name: 'Clean Room', tag: 'The band. Also an instruction.', how: 'Laundry keeps landing on the drum kit. Hit the drum to knock it off. But if Sally’s asleep on it, leave her be. Wake her three times and it’s over.', max: 700 },
  bao: { make: bao, secs: 30, name: 'Char Siu Bao', tag: 'Pinch, turn, pinch', how: 'The bun spins. Tap when the gold part is under your fingers. The closer to the red middle, the more it’s worth. Every pinch flips the spin, and every bao goes faster.', max: 1000 },
  sally: { make: sally, secs: 30, name: 'Shy Sally', tag: 'A very good, very nervous dog', how: 'Hold to creep closer with the treat. When her ears go up, let go. If she catches you moving, she scoots.', max: 300 },
  sidecar: { make: sidecar, secs: 30, name: 'The Sidecar', tag: 'Grandma rides on the right', how: 'Drag to steer. Presents only count if they land in the sidecar, not under the bike. Watch out for potholes.', max: 800 },
  van: { make: van, secs: 30, name: 'The Camper Van', tag: 'Please drop me off a block away', how: 'You’re being driven to school in the camper van. Tap a window to move there. When a kid looks up at yours, be somewhere else. Grab the donuts.', max: 300 },
};
