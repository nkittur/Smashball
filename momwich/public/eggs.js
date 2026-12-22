import { beep, tune, confetti } from './fx.js';
import { esc } from './art.js';
import { GAMES, word } from './games.js';
const $ = s => document.querySelector(s);
export const RAISIN = '<svg viewBox="0 0 60 60"><path d="M30 5c14 0 24 9 24 24S45 55 30 55 6 46 6 30 16 5 30 5z" fill="#4b2a3a" stroke="#2a1a12" stroke-width="3"/><path d="M14 20q8-6 14-2M34 12q8 2 11 8M12 38q6 8 14 9M36 49q8-2 11-9" stroke="#7c5067" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="23" cy="29" r="6" fill="#fff"/><circle cx="38" cy="29" r="6" fill="#fff"/><circle cx="25" cy="30" r="3"/><circle cx="40" cy="30" r="3"/></svg>';
const COWBOY = `<svg class="bump" viewBox="0 0 420 340"><g stroke="#2a1a12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="330" cy="60" rx="70" ry="26" fill="none" stroke="#e8c98d"/><path d="M262 66Q220 90 214 136" fill="none" stroke="#e8c98d"/>
<path d="M120 300l-18 34M270 300l20 34M160 304l-6 32M232 304l8 32" fill="none"/>
<rect x="100" y="200" width="190" height="110" rx="24" fill="#b9773a"/><rect x="88" y="180" width="214" height="34" rx="10" fill="#d7261e"/>
<rect x="100" y="232" width="190" height="46" fill="#fffdf6"/><path d="M180 180q-26-4-24-50h62q6 40-10 50z" fill="#3f6fa5"/><path d="M160 178l-14 60M212 178l16 60" stroke-width="16" stroke="#3a2b63"/><path d="M212 140l22-10" stroke-width="12"/>
<ellipse cx="186" cy="98" rx="33" ry="36" fill="#d79a5b"/><path d="M118 76q68 26 138 0-12-12-32-10-4-44-38-44t-38 44q-20-2-30 10z" fill="#8a4524"/></g>
<circle cx="176" cy="98" r="5"/><circle cx="202" cy="98" r="5"/><path d="M168 114q20 14 38 0" stroke="#2a1a12" stroke-width="6" fill="none"/><text x="195" y="265" text-anchor="middle" font-family="Bagel" font-size="28" fill="#2a1a12">CRUNCHY</text></svg>`;
export const WIENER = `<svg class="bump" viewBox="0 0 460 220"><g stroke="#2a1a12" stroke-width="6" stroke-linejoin="round"><path d="M50 118q0-34 40-34h286q44 0 44 36v30q0 26-30 26H80q-30 0-30-30z" fill="#f0b03c"/><rect x="14" y="54" width="434" height="70" rx="35" fill="#d5512f"/><path d="M300 56l10-24h66l24 26z" fill="#a9cbe0"/><circle cx="120" cy="180" r="30" fill="#2a1a12"/><circle cx="340" cy="180" r="30" fill="#2a1a12"/></g><path d="M50 82q26-20 50 0t50 0 50 0 50 0 50 0" stroke="#ffd43f" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#fffdf6"><circle cx="120" cy="180" r="11"/><circle cx="340" cy="180" r="11"/><circle cx="424" cy="136" r="9"/></g></svg>`;

// Pictures the games draw on their canvases.
const pics = {};
for (const [k, svg, w, h] of [['raisin', RAISIN, 120, 120], ['cowboy', COWBOY, 420, 340]]) {
  pics[k] = new Image(w, h); pics[k].src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`));
}

export const EGGS = {
  raisins: { name: 'Raisin Sneaks', hint: 'Not everything on this page is a sandwich. Some of it is watching you.', nudge: 'A raisin peeks in from the side of the screen every so often. Tap it.', re: /raisin/, bg: '#2b1630' },
  bowels: { name: 'Info Bowels', hint: 'Looking for information? It’s in there somewhere. Way in there.', nudge: 'At the bottom of the page, tap the circle with the letter i.', re: /bowel/, bg: '#5a1f2e' },
  cowboy: { name: 'Peanut Butter Cowboy', hint: 'This town runs on one sticky ingredient, partner.', nudge: 'Add or judge a sandwich with peanut butter in it.', re: /peanut|cowboy|\bpb/, bg: 'linear-gradient(#e2743a,#f3b562)' },
  access: { name: 'Asian Access', hint: 'Some sandwiches know people in Vietnam and Japan.', nudge: 'Add or judge a bánh mì or a katsu sando.', re: /asian|b[aá]nh ?m[iì]|katsu|sando\b|vada pav|gua bao|roti john|inkigayo/, bg: '#3a2b63' },
  punching: { name: 'Ball Punching', hint: 'Somebody dropped their lunch down there, and it has a very punchable face.', nudge: 'At the bottom of the page, tap the meatball.', re: /ball|punch/, bg: '#a3201a' },
  swapna: { name: 'Swapna', hint: 'After dark, a guest nobody invited is getting bored.', nudge: 'At the bottom of the page, tap the moon.', re: /swapna|wedding/, bg: 'linear-gradient(#3a1f4d,#8d4a6e 70%,#c9788a)' },
  sauna: { name: 'Public Sauna', hint: 'Love a sandwich so completely that things get steamy.', nudge: 'Give one sandwich a 10 in every category.', re: /sauna/, bg: 'repeating-linear-gradient(90deg,#9a5d2b 0 58px,#7d4820 58px 62px)' },
  gin: { name: 'Hot Gin', hint: 'The bar is open, but they’re slow to answer the door.', nudge: 'Tap the OPEN sign at the top three times, quickly.', re: /gin\b/, bg: '#173a3a' },
  golf: { name: 'Top Golf', hint: 'Part of the big sandwich is already sitting on a tee.', nudge: 'Tap the olive at the top of the page.', re: /golf/, bg: '#a9cbe0' },
  klinke: { name: 'Klinke Cleaners', hint: 'When a sandwich falls apart, your shirt pays for it.', nudge: 'Give a sandwich a 1 for structural integrity.', re: /klinke|clean/, bg: '#a9cbe0' },
  ursa: { name: 'Ursa Major', hint: 'A big animal is hiding in the dark. Turn on the lights.', nudge: 'At the bottom of the page, tap all seven stars.', re: /ursa|bear|dipper/, bg: 'linear-gradient(#070b24,#1d2a58)' },
  engines: { name: 'Anal Engines', hint: 'Good judges show their work.', nudge: 'While judging a sandwich, tap “Show me the math”.', re: /anal|engine/, bg: '#5b3a1c' },
  wiener: { name: 'Oscar Mayer Wienermobile', hint: 'Something with a very big name also has a horn.', nudge: 'Tap the MOMWICH title five times, quickly.', re: /oscar|wiener|weiner|hot ?dog/, bg: '#6f9a37' },
  subzero: { name: 'Subzero', hint: 'Be heartless. Not one kind word.', nudge: 'Give one sandwich a 1 in every category.', re: /sub ?-?zero|frozen|freez/, bg: 'linear-gradient(#2f7fa6,#8fd0e8)' },
};
export const KEYS = Object.keys(EGGS);
export const hintHtml = k => `<p class="hint">${EGGS[k].hint}</p><details><summary>Bigger hint</summary><p>${EGGS[k].nudge}</p></details>`;
const load = () => { try { return JSON.parse(localStorage.mwEggs || '[]').filter(k => EGGS[k]); } catch { return []; } };
export const found = () => load();

// The page plugs in: what to do on a new find, how to read the boards, how to save a score.
let hooks = { onFind() {}, arcade: () => null, save: async () => {} }, cleanup = null, back = null;
export const connect = h => { hooks = h; };
export const boardRows = (rows, n = 10) => rows?.length ? `<ol class="hs">${rows.slice(0, n).map(r => `<li class="${r.me ? 'me' : ''}"><span>${esc(r.name)}</span><b>${r.score.toLocaleString('en-US')}</b></li>`).join('')}</ol>` : '<p class="hs-none">No scores yet. The crown is just sitting there.</p>';

export function closeEgg() {
  const st = $('#stage'); if (st.hidden) return;
  cleanup?.(); cleanup = null; st.hidden = true; st.innerHTML = ''; back?.focus?.({ preventScroll: true });
  if (st.parentNode === $('#dlg')) document.body.append(st);
}
export function hatch(key, ctx) {
  const e = EGGS[key], def = GAMES[key], st = $('#stage'); closeEgg(); back = document.activeElement;
  // A modal dialog sits above everything else, so the game has to happen inside it.
  if ($('#dlg').open) $('#dlg').append(st);
  st.style.background = e.bg;
  st.innerHTML = `<canvas></canvas><div class="hud" hidden><b class="pts">0</b><span class="clock"></span><button class="quit">Quit</button></div><div class="panel" role="dialog" aria-label="${e.name}"></div>`;
  st.hidden = false;
  const cv = st.querySelector('canvas'), hud = st.querySelector('.hud'), panel = st.querySelector('.panel'), g = cv.getContext('2d');
  const vh = st.clientHeight, w = Math.min(st.clientWidth, vh * .7), k = w / 360, dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = `${w}px`; cv.style.height = `${vh}px`; cv.width = w * dpr; cv.height = vh * dpr;
  let raf = 0, m, G, pops = [], playing = false, last = 0, dead = false;
  const ready = () => {
    pops = [];
    G = { W: 360, H: vh / k, t: 0, score: 0, beep, img: n => pics[n], end: msg => finish(msg),
      add(n, x, y) { G.score = Math.max(0, G.score + n); hud.firstChild.textContent = G.score.toLocaleString('en-US'); if (x !== undefined && playing) G.pop(n > 0 ? `+${n}` : n, x, y); },
      pop(text, x, y) { pops.push({ text, x, y, t: 0 }); } };
    m = def.make(G);
  };
  const paint = () => {
    g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); g.clearRect(0, 0, 360, G.H); m.draw(g);
    for (const p of pops) { g.globalAlpha = Math.max(0, 1 - p.t); g.lineJoin = 'round'; g.strokeStyle = '#2a1a12'; g.lineWidth = 6; g.font = '26px Bagel, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = p.y - p.t * 40; g.strokeText(p.text, p.x, y); word(g, p.text, p.x, y, 26, '#ffdf5d'); g.globalAlpha = 1; }
  };
  const frame = now => {
    if (!playing) return; const dt = Math.min(1 / 30, (now - last) / 1000 || 0); last = now; G.t += dt;
    if (def.secs) { hud.children[1].textContent = `${Math.max(0, Math.ceil(def.secs - G.t))}s`; if (G.t >= def.secs) { finish('Time!'); return; } }
    m.update(dt); for (const p of pops) p.t += dt * 1.3; pops = pops.filter(p => p.t < 1); if (dead) return; paint(); if (playing) raf = requestAnimationFrame(frame);
  };
  const start = () => { ready(); hud.firstChild.textContent = '0'; hud.children[1].textContent = ''; panel.hidden = true; hud.hidden = false; playing = true; last = performance.now(); beep(660, .12); raf = requestAnimationFrame(frame); document.activeElement?.blur?.(); };
  const board = () => `<h3>High scores</h3>${boardRows(hooks.arcade()?.boards[key])}`;
  const actions = again => `<div class="row"><button class="btn red play">${again}</button><button class="btn done">Back to the sandwiches</button></div>`;
  const wire = () => { panel.querySelector('.play').onclick = start; panel.querySelector('.done').onclick = closeEgg; };
  const intro = note => { const best = hooks.arcade()?.best[key]; panel.hidden = false; hud.hidden = true; panel.innerHTML = `<h2>${e.name}</h2>${note ? `<p class="note">${esc(note)}</p>` : ''}<p>${def.how}</p>${best ? `<p><b>Your best: ${best.toLocaleString('en-US')}</b></p>` : ''}${actions('Play')}${board()}`; wire(); panel.querySelector('.play').focus({ preventScroll: true }); };
  const finish = msg => {
    if (!playing) return; playing = false; cancelAnimationFrame(raf); paint(); const score = G.score, old = hooks.arcade()?.best[key] || 0, best = score > old;
    if (best) { tune([523, 659, 784, 1047], .1); confetti(50); } else beep(220, .4, 'triangle', 0, 110);
    hud.hidden = true; panel.hidden = false;
    const show = (status, ask) => {
      panel.innerHTML = `<p>${esc(msg)}</p><h2 class="final">${score.toLocaleString('en-US')}</h2><p class="saved" aria-live="polite">${esc(status)}</p>${ask ? `<form class="row"><input type="text" name="n" maxlength="40" required aria-label="Your name for the leaderboard" placeholder="Your name" autocomplete="off" value="${esc(localStorage.mwName || '')}"><button class="btn red">Save score</button></form>` : ''}${actions('Play again')}${board()}`; wire();
      const f = panel.querySelector('form'); if (f) f.onsubmit = ev => { ev.preventDefault(); const n = f.n.value.trim(); if (n) { localStorage.mwName = n; send(); } };
    };
    const send = async () => { show('Saving your score…'); try { await hooks.save(key, score, localStorage.mwName); if (dead || playing) return; const at = (hooks.arcade()?.boards[key] || []).findIndex(r => r.me); show(at === 0 ? 'New best, and you’re in first place!' : at > 0 ? `New best! You’re number ${at + 1}.` : 'New best! Keep going to crack the top 10.'); } catch (er) { if (!dead && !playing) show(`Not saved: ${er.message}`, true); } };
    if (!best) show(old ? `Your best is still ${old.toLocaleString('en-US')}.` : 'Nothing on the board. Try that again.'); else if (localStorage.mwName) send(); else show('New best! Put a name on it.', true);
    // Taps meant for the game shouldn't land on a button that just appeared.
    panel.inert = true; setTimeout(() => { panel.inert = false; }, 450);
  };
  const at = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; };
  const on = (n, f) => { cv.addEventListener(n, ev => { if (!playing) return; ev.preventDefault(); f(ev); }); };
  on('pointerdown', ev => { try { cv.setPointerCapture(ev.pointerId); } catch {} m.down?.(...at(ev)); }); on('pointermove', ev => m.move?.(...at(ev))); on('pointerup', ev => m.up?.(...at(ev))); on('pointercancel', () => m.up?.());
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const kd = ev => { if (!playing || ev.target.closest?.('button')) return; if (ARROWS[ev.key] && m.key) { ev.preventDefault(); m.key(...ARROWS[ev.key]); } else if (ev.key === ' ') { ev.preventDefault(); if (!ev.repeat) m.down?.(180, G.H / 2); } }, ku = ev => { if (playing && ev.key === ' ') m.up?.(); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  hud.querySelector('.quit').onclick = closeEgg;
  cleanup = () => { dead = true; playing = false; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
  ready(); paint(); document.fonts?.ready.then(() => { if (!playing && !dead && panel.querySelector('.play')) paint(); });
  let note = ctx?.scores ? `(${ctx.scores.join(' + ')}) ÷ 5 = ${(ctx.scores.reduce((a, b) => a + b) / 5).toFixed(1)}. Every rubric counts the same. Yes, including your mom.` : '';
  const have = load();
  if (!have.includes(key)) {
    have.push(key); localStorage.mwEggs = JSON.stringify(have); hooks.onFind(key, have.length); tune([659, 880], .09);
    note ||= `Secret game found! That’s ${have.length} of 14.`;
    if (have.length === KEYS.length) { confetti(160); note = 'That was the last egg. All 14 found. Your bun is golden now.'; }
  }
  intro(note);
}
// Natural triggers only fire the first time, so judging never gets annoying.
export const hatchOnce = (key, ctx) => { if (load().includes(key)) return false; hatch(key, ctx); return true; };
export const matchEgg = (words, only = KEYS) => only.find(k => EGGS[k].re.test(words.toLowerCase()));

export function sneakRaisins() {
  const go = () => {
    if (!document.hidden && !document.querySelector('.raisin') && !$('#dlg').open && $('#stage').hidden) {
      const left = Math.random() < .5, b = document.createElement('button');
      b.className = 'raisin gone'; b.setAttribute('aria-label', 'A suspicious raisin'); b.innerHTML = RAISIN;
      b.style.cssText = `${left ? 'left' : 'right'}:-14px;top:${25 + Math.random() * 45}vh;--off:${left ? -60 : 60}px`;
      b.onclick = () => { b.remove(); hatch('raisins'); };
      document.body.append(b); setTimeout(() => b.classList.remove('gone'), 60);
      setTimeout(() => { b.classList.add('gone'); setTimeout(() => b.remove(), 600); }, 6000);
    }
    setTimeout(go, 18000 + Math.random() * 22000);
  };
  setTimeout(go, 9000);
}
