// The Four Brothers Revue: dress them, teach them eight moves, put on the show.
import { beep, confetti } from './fx.js?v=23811b6c87';
import { TAU, INK, RED, PAPER, JADE, GOLD, PINK, SKIN, box, dot, oval, shape, limb, word, santaHat, lights } from './draw.js?v=23811b6c87';
import { $, esc, hooks, openStage, closeStage } from './util.js?v=23811b6c87';

export const BROS = ['The oldest', 'Number two', 'Number three', 'The baby'];
export const PARTS = [['Hat', ['Nothing', 'Santa hat', 'Cowboy hat', 'Lampshade', 'Antlers', 'Karate headband', 'Chef’s hat', 'Helmet']], ['Face', ['Clean-shaven', 'Neckbeard', 'Mustache', 'Shades', 'Full beard', 'Cat whiskers']], ['Top', ['Ugly sweater', 'Tuxedo', 'Hawaiian shirt', 'Disco shirt', 'Karate robe', 'Apron', 'Band T-shirt']], ['Bottoms', ['Jeans', 'Bell-bottoms', 'Shorts', 'Tutu', 'Pajamas', 'Leather pants']]];
const HAIR = ['#2b1b14', '#3a2a22', '#2b1b14', '#1d1714'], sin = Math.sin, PI = Math.PI;
// Each move: seconds are beats. Angles run from straight down; positive swings outward. [shoulder, elbow] and [hip, knee].
const P0 = { y: 0, x: 0, rot: 0, sx: 1, la: [.35, .2], ra: [.35, .2], ll: [.12, 0], rl: [.12, 0] };
export const MOVES = [
  ['Step touch', p => ({ x: sin(p * TAU) * 14, y: -Math.abs(sin(p * TAU)) * 4, la: [.5 + sin(p * TAU) * .4, .9], ra: [.5 - sin(p * TAU) * .4, .9], ll: [.2, .1], rl: [.2, .1] })],
  ['Karate chop', p => ({ rot: p < .5 ? -.08 : .1, la: [.9, 2], ra: p < .45 ? [2.7, .3] : [1.35, 0], ll: [.55, .5], rl: [.45, .2] })],
  ['The twist', p => ({ rot: sin(p * TAU * 2) * .12, y: 4, la: [.9 + sin(p * TAU * 2) * .5, 1.4], ra: [.9 - sin(p * TAU * 2) * .5, 1.4], ll: [.35, .6], rl: [.35, .6] })],
  ['Big jump', p => ({ y: -sin(p * PI) * 46, la: [2.6 * sin(p * PI) + .3, .2], ra: [2.6 * sin(p * PI) + .3, .2], ll: [.2 + sin(p * PI) * .7, .1], rl: [.2 + sin(p * PI) * .7, .1] })],
  ['Spin', p => ({ sx: Math.cos(p * TAU), y: -6 * sin(p * PI), la: [1.5, 0], ra: [1.5, 0], ll: [.05, 0], rl: [.3, .9] })],
  ['Air guitar', p => ({ rot: -.1, la: [1.5, -.5], ra: [.6 + sin(p * TAU * 4) * .25, -1.5], ll: [.5, .1], rl: [.5, .5] })],
  ['Drum solo', p => ({ y: 5, la: [1 + sin(p * TAU * 4) * .5, .9], ra: [1 - sin(p * TAU * 4) * .5, .9], ll: [.5, .8], rl: [.5, .8] })],
  ['Sidecar lean', p => ({ rot: sin(p * PI) * .38, x: sin(p * PI) * 10, la: [1.4, .3], ra: [1.4, .3], ll: [.3, .4], rl: [.5, 0] })],
  ['Hide like Sally', p => ({ y: sin(p * PI) * 14, la: [2.4 * sin(p * PI) + .3, 1.6], ra: [2.4 * sin(p * PI) + .3, 1.6], ll: [.5, 1], rl: [.5, 1] })],
  ['Wave hello', p => ({ la: [.3, .2], ra: [2.5, sin(p * TAU * 2) * .5], ll: [.15, 0], rl: [.15, 0], rot: .04 })],
  ['Jazz hands', p => ({ y: 6, la: [1.3, .7 + sin(p * TAU * 4) * .15], ra: [1.3, .7 + sin(p * TAU * 4) * .15], ll: [.45, .3], rl: [.45, .3] })],
  ['Take a bow', p => ({ rot: sin(p * PI) * .5, y: sin(p * PI) * 5, la: [1.2, 1], ra: [.6, 1.5], ll: [.1, 0], rl: [.1, 0] })],
];
const mix = (a, b, k) => a + (b - a) * k, blend = (a, b, k) => Object.fromEntries(Object.keys(P0).map(q => [q, Array.isArray(P0[q]) ? P0[q].map((_, i) => mix(a[q][i], b[q][i], k)) : mix(a[q], b[q], k)]));
export function poseAt(moves, beat) { if (beat < 0) return P0; const n = Math.floor(beat), p = beat - n, at = (i, q) => ({ ...P0, ...MOVES[moves[(i + 800) % 8]][1](q) }), now = at(n, p); return p < .22 && n > 0 ? blend(at(n - 1, 1), now, p / .22) : now; }

export function drawMan(g, x, y, k, man, pose, i, sel) {
  const [hat, face, top, legs] = man, col = { top: ['#c0392b', INK, '#f08a4b', '#f2b632', PAPER, '#2f73b8', '#2b2b30'][top] || RED, leg: ['#2f5fa0', '#7b4fa3', '#b98a4a', '#2b2b30', '#7fb8d6', '#1d1714'][legs] || INK };
  g.save(); g.translate(x, y); g.scale(k, k); if (sel) oval(g, 0, 4, 44, 11, 'rgba(255,226,138,.75)', null); g.translate(pose.x, pose.y - 58); g.rotate(pose.rot); g.scale(Math.abs(pose.sx) < .12 ? .12 : pose.sx, 1);
  const seg = (ox, oy, [a, b], l1, l2, d) => { const kx = ox + d * sin(a) * l1, ky = oy + Math.cos(a) * l1; return [[ox, oy], [kx, ky], [kx + d * sin(a - b) * l2, ky + Math.cos(a - b) * l2]]; }, arm = (ox, oy, [a, b], d) => { const kx = ox + d * sin(a) * 22, ky = oy + Math.cos(a) * 22; return [[ox, oy], [kx, ky], [kx + d * sin(a + b) * 21, ky + Math.cos(a + b) * 21]]; };
  for (const [d, q] of [[-1, pose.ll], [1, pose.rl]]) { const s = seg(d * 9, 2, q, 28, 27, d), foot = s[2]; if (legs === 2 || legs === 3) { limb(g, s, 9, SKIN); limb(g, [s[0], [mix(s[0][0], s[1][0], .8), mix(s[0][1], s[1][1], .8)]], 14, col.leg); } else limb(g, s, legs === 1 ? 11 : 13, col.leg); if (legs === 1) shape(g, [[s[1][0] - 7, s[1][1] + 4], [s[1][0] + 7, s[1][1] + 4], [foot[0] + 14, foot[1]], [foot[0] - 14, foot[1]]], col.leg); if (legs === 4) { dot(g, s[1][0], s[1][1], 3, PAPER, null); } oval(g, foot[0] + d * 5, foot[1] + 3, 11, 6, [RED, INK, '#8a5a2e', PINK, PAPER, INK][legs] || INK); }
  if (legs === 3) for (let a = -3; a <= 3; a++) oval(g, a * 8, 6 + Math.abs(a), 9, 10, PINK, INK, 2);
  const L = arm(-19, -38, pose.la, -1), Rr = arm(19, -38, pose.ra, 1), sleeve = top === 5 || top === 6 ? 2 : 3;
  for (const s of [L, Rr]) { limb(g, s, 9, SKIN); limb(g, sleeve === 3 ? s : [s[0], [mix(s[0][0], s[1][0], .6), mix(s[0][1], s[1][1], .6)]], top === 3 ? 13 : 11, top === 5 ? PAPER : col.top); dot(g, ...s[2], 6.5, SKIN, INK, 2.5); }
  box(g, -22, -46, 44, 54, 13, top === 5 ? PAPER : col.top);
  if (top === 0) { shape(g, [[0, -38], [11, -14], [-11, -14]], '#2f9a63', INK, 2); g.fillStyle = PAPER; for (const y of [-8, -2]) for (let a = -18; a < 18; a += 8) g.fillRect(a, y + (a / 8 % 2 ? 2 : 0), 4, 4); dot(g, 0, -39, 3, GOLD, null); }
  if (top === 1) { shape(g, [[-9, -45], [0, -14], [9, -45]], PAPER, null); shape(g, [[-9, -42], [0, -37], [-9, -32]], RED, null); shape(g, [[9, -42], [0, -37], [9, -32]], RED, null); }
  if (top === 2) for (const [a, b, c] of [[-12, -34, PINK], [9, -26, PAPER], [-8, -14, GOLD], [12, -6, PINK], [-14, -2, PAPER]]) { dot(g, a, b, 5, c, null); dot(g, a, b, 2, JADE, null); }
  if (top === 3) { shape(g, [[-9, -46], [0, -18], [9, -46]], SKIN, INK, 2); dot(g, 0, -20, 4, '#fff2b8', INK, 2); }
  if (top === 4) { g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-10, -45); g.lineTo(6, -8); g.moveTo(10, -45); g.lineTo(-2, -20); g.stroke(); g.fillStyle = INK; g.fillRect(-21, -8, 42, 7); }
  if (top === 5) { box(g, -14, -34, 28, 41, 5, RED, INK, 2); }
  if (top === 6) { g.font = '10px Shrikhand, serif'; g.textAlign = 'center'; g.fillStyle = PAPER; g.fillText('CLEAN', 0, -24); g.fillText('ROOM', 0, -12); }
  dot(g, 0, -66, 23, HAIR[i]); if (face === 1) { shape(g, [[-17, -56], [17, -56], [10, -38], [0, -34], [-10, -38]], HAIR[i], INK, 2); } if (face === 4) oval(g, 0, -50, 19, 19, HAIR[i]); dot(g, 0, -63, 19, SKIN); if (face === 4) { g.fillStyle = HAIR[i]; g.beginPath(); g.arc(0, -61, 17.5, .2, PI - .2); g.fill(); }
  g.fillStyle = HAIR[i]; g.beginPath(); g.arc(0, -66, 20, PI + .25, -.25); g.quadraticCurveTo(0, -72 - i * 2, -19, -71); g.fill(); dot(g, -7, -63, 2.4, INK, null); dot(g, 7, -63, 2.4, INK, null); g.strokeStyle = face === 4 ? PAPER : INK; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -58, 6, .3, PI - .3); g.stroke();
  if (face === 2) limb(g, [[-9, -55], [0, -58], [9, -55]], 4, HAIR[i], null); if (face === 3) { box(g, -16, -69, 14, 10, 3, INK, null); box(g, 2, -69, 14, 10, 3, INK, null); g.fillStyle = INK; g.fillRect(-4, -67, 8, 3); } if (face === 5) { shape(g, [[-3, -60], [3, -60], [0, -56]], PINK, INK, 1.5); g.lineWidth = 1.5; for (const d of [-1, 1]) for (const q of [0, 4]) { g.beginPath(); g.moveTo(d * 6, -57 + q); g.lineTo(d * 24, -60 + q * 2); g.stroke(); } }
  if (hat === 1) santaHat(g, 0, -78, 1.05); if (hat === 2) { oval(g, 0, -78, 33, 7, '#9a5a33'); box(g, -15, -98, 30, 20, 7, '#9a5a33'); g.fillStyle = RED; g.fillRect(-14, -84, 28, 4); } if (hat === 3) shape(g, [[-12, -104], [12, -104], [27, -70], [-27, -70]], '#ffe9a8'); if (hat === 4) for (const d of [-1, 1]) limb(g, [[d * 9, -82], [d * 16, -100], [d * 27, -106]], 4, '#9a5a33'); if (hat === 4) for (const d of [-1, 1]) limb(g, [[d * 15, -97], [d * 8, -108]], 4, '#9a5a33');
  if (hat === 5) { box(g, -20, -79, 40, 7, 2, RED, INK, 2); limb(g, [[-19, -75], [-30, -68]], 4, RED); } if (hat === 6) { for (const a of [-11, 0, 11]) dot(g, a, -97, 11, '#fff'); box(g, -15, -94, 30, 16, 3, '#fff'); g.fillStyle = '#fff'; g.fillRect(-13, -99, 26, 10); } if (hat === 7) { g.beginPath(); g.arc(0, -68, 24, PI, 0); g.closePath(); g.fillStyle = GOLD; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.fillStyle = RED; g.fillRect(-3, -91, 6, 22); }
  g.restore();
}
export function drawShow(g, W, H, d, beat, t, sel = -1) {
  g.fillStyle = '#3b1030'; g.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4, c = ['255,120,120', '255,226,138', '130,230,190', '255,160,200'][(i + Math.max(0, Math.floor(beat))) % 4]; shape(g, [[x - 12, 0], [x + 12, 0], [x + 62, H * .86], [x - 62, H * .86]], `rgba(${c},.17)`, null); }
  g.fillStyle = '#8a4a2a'; g.fillRect(0, H * .8, W, H * .2); g.fillStyle = '#6e3a20'; for (let x = -20; x < W; x += 44) g.fillRect(x, H * .8, 3, H); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s < 0 ? i * 15 - 4 : W + 4 - i * 15; box(g, x - 10, -10, 20, H * (1.02 - i * .03), 10, i % 2 ? '#a31f27' : RED); } lights(g, 0, W, 14, t, 11, 10);
  for (let i = 0; i < 4; i++) { const flip = d.style === 2 && i % 2 ? -1 : 1, p = { ...poseAt(d.moves, d.style === 1 ? beat - i * .5 : beat) }; if (flip < 0) { p.sx *= -1; p.x *= -1; p.rot *= -1; } drawMan(g, W * (.17 + i * .22), H * .9, H / 215 * [1, .97, .94, .88][i], d.men[i], p, i, sel === i); }
}
const ri = n => Math.floor(Math.random() * n), rnd = () => ({ men: Array.from({ length: 4 }, () => PARTS.map(p => ri(p[1].length))), moves: Array.from({ length: 8 }, () => ri(MOVES.length)), style: ri(3) });
const BEAT = .52, BASS = [131, 196, 110, 165, 175, 131, 196, 98], LEAD = [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 0, 0];

export function stageShow(show, mode) {
  let d = structuredClone(show?.data || JSON.parse(localStorage.lfDance || 'null') || rnd()), t0 = 0, playing = false, last = -1, raf, sel = 0, tab = 0, slot = 0, dead = false; const edit = mode === 'edit';
  const { st } = openStage(`<div class="revue"><div class="duobar"><b>${edit ? 'Dress rehearsal' : esc(show.title)}</b><button class="quit">Close</button></div><canvas aria-label="Four brothers on a stage"></canvas><div class="ctl"></div></div>`, '#0b3f37', () => { dead = true; cancelAnimationFrame(raf); });
  const cv = $('canvas', st), ctl = $('.ctl', st), g = cv.getContext('2d'), W = Math.min(st.clientWidth, 560), H = Math.min(W * .66, st.clientHeight * .42), dpr = Math.min(2, devicePixelRatio || 1), k = W / 360; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`; $('.quit', st).onclick = closeStage;
  const loop = now => {
    if (dead) return; raf = requestAnimationFrame(loop); let beat = playing ? (now - t0) / 1000 / BEAT : -1;
    if (playing) { for (; last < Math.floor(beat * 2); last++) { const h = last + 1; if (h % 2 === 0) { beep(BASS[h / 2 % 8], .2, 'triangle', 0, BASS[h / 2 % 8], .13); beep(90, .1, 'sine', 0, 40, .18); } else beep(5000, .03, 'square', 0, 3000, .012); if (LEAD[h % 16]) beep(LEAD[h % 16], .16, 'square', 0, LEAD[h % 16], .03); } if (beat >= 17.6) { playing = false; confetti(50); paint(); } }
    g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); drawShow(g, 360, H / k, d, beat, now / 1000, edit && !playing ? sel : -1);
  };
  const go = () => { playing = true; t0 = performance.now(); last = -1; paint(); };
  const paint = () => {
    if (!edit) { const x = hooks.state().dances.find(q => q.id === show.id) || show; ctl.innerHTML = `<h2>${esc(show.title)}</h2><p>Staged by <b>${esc(show.by)}</b>. ${x.claps} ${x.claps === 1 ? 'person has' : 'people have'} clapped.</p><div class="row"><button class="btn" data-go>${playing ? 'From the top' : 'Watch again'}</button>${x.mine ? '' : `<button class="btn red" data-clap ${x.clapped ? 'disabled' : ''}>${x.clapped ? 'You clapped' : 'Clap for this'}</button>`}</div>`; return; }
    localStorage.lfDance = JSON.stringify(d);
    ctl.innerHTML = `<div class="tabs"><button data-tab="0" aria-pressed="${tab === 0}">Outfits</button><button data-tab="1" aria-pressed="${tab === 1}">Dance</button><button data-tab="2" aria-pressed="${tab === 2}">Put on the show</button></div>` + (tab === 0
      ? `<div class="chips">${BROS.map((b, i) => `<button data-bro="${i}" aria-pressed="${sel === i}">${b}</button>`).join('')}</div><div class="parts">${PARTS.map(([n, o], i) => `<div><button data-part="${i}" data-d="-1" aria-label="Previous ${n}">‹</button><span><small>${n}</small>${o[d.men[sel][i]]}</span><button data-part="${i}" data-d="1" aria-label="Next ${n}">›</button></div>`).join('')}</div>`
      : tab === 1 ? `<p>Pick a beat, then pick a move for it.</p><div class="slots">${d.moves.map((m, i) => `<button data-slot="${i}" aria-pressed="${slot === i}"><small>${i + 1}</small>${MOVES[m][0]}</button>`).join('')}</div><div class="chips moves">${MOVES.map(([n], i) => `<button data-move="${i}" aria-pressed="${d.moves[slot] === i}">${n}</button>`).join('')}</div><div class="chips">${['All together', 'One after another', 'Mirror image'].map((n, i) => `<button data-style="${i}" aria-pressed="${d.style === i}">${n}</button>`).join('')}</div>`
      : `<form><label>Name your act<input type="text" name="title" maxlength="40" required placeholder="Four Lows, One Rhythm" autocomplete="off"></label><button class="btn red">Open the curtain</button><p>Everyone can watch it and clap. One act each, and a new one replaces your old one.</p></form>`) + `<div class="row"><button class="btn red" data-go>${playing ? 'From the top' : 'Watch it'}</button><button class="btn" data-shuffle>Shuffle</button></div>`;
    const f = $('form', ctl); if (f) { f.onsubmit = async e => { e.preventDefault(); const b = $('.btn', f), title = f.elements.title.value.trim(); b.disabled = true; try { await hooks.api('dance', { title, data: d }); confetti(80); closeStage(); hooks.toast('Your act is on. Tell people to go clap.'); hooks.revue(); } catch (er) { b.disabled = false; hooks.toast(er.message); } }; const ti = f.elements.title; ti.value = hooks.state()?.dances.find(q => q.mine)?.title || ''; }
  };
  ctl.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return; const q = b.dataset, y = ctl.scrollTop;
    if ('go' in q) return go(); if ('clap' in q) { b.disabled = true; try { await hooks.api('clap', { id: show.id }); [0, .08, .17, .24, .33, .4].forEach(w => beep(1800, .04, 'square', w, 700, .04)); confetti(30); } catch (er) { hooks.toast(er.message); } if (!dead) paint(); return; }
    if ('tab' in q) tab = +q.tab; else if ('bro' in q) sel = +q.bro; else if ('part' in q) { const n = PARTS[q.part][1].length; d.men[sel][q.part] = (d.men[sel][q.part] + +q.d + n) % n; beep(500, .04, 'triangle'); } else if ('slot' in q) slot = +q.slot; else if ('move' in q) { d.moves[slot] = +q.move; slot = (slot + 1) % 8; beep(620, .05, 'triangle'); } else if ('style' in q) d.style = +q.style; else if ('shuffle' in q) { const s = rnd(); if (tab === 1) { d.moves = s.moves; d.style = s.style; } else d.men = s.men; } else return;
    paint(); ctl.scrollTop = y;
  };
  if (edit) cv.onclick = e => { const x = (e.offsetX / W - .06) / .22; sel = Math.max(0, Math.min(3, Math.floor(x))); tab = 0; paint(); };
  paint(); raf = requestAnimationFrame(loop); if (!edit) go();
}
