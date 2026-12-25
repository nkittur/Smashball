// Runs a Column B game: canvas, clock, score, high-score panel.
import { beep, tune, confetti } from './fx.js?v=9fff7c92a3';
import { SOLO } from './solo.js?v=9fff7c92a3';
import { $, esc, num, board, hooks, openStage, closeStage } from './util.js?v=9fff7c92a3';

export function playSolo(key) {
  const def = SOLO[key], { st, signal } = openStage(`<canvas></canvas><div class="hud" hidden><b class="pts">0</b><span class="clock"></span><button class="quit">Quit</button></div><div class="panel" role="dialog" aria-label="${def.name}"></div>`, '#0b3f37', () => { dead = true; playing = false; cancelAnimationFrame(raf); });
  const cv = $('canvas', st), hud = $('.hud', st), panel = $('.panel', st), g = cv.getContext('2d'), vh = st.clientHeight, w = Math.min(st.clientWidth, vh * .7), k = w / 360, dpr = Math.min(2, devicePixelRatio || 1);
  cv.style.width = `${w}px`; cv.style.height = `${vh}px`; cv.width = w * dpr; cv.height = vh * dpr;
  let G, m, pops = [], raf = 0, last = 0, playing = false, dead = false; const S = () => hooks.state();
  const ready = () => { pops = []; G = { W: 360, H: vh / k, t: 0, score: 0, beep, end: msg => finish(msg), add(n, x, y) { G.score = Math.max(0, G.score + n); hud.firstChild.textContent = num(G.score); if (x !== undefined && playing) G.pop(n > 0 ? `+${n}` : n, x, y); }, pop(text, x, y) { pops.push({ text, x, y, t: 0 }); } }; m = def.make(G); };
  const paint = () => {
    g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); g.clearRect(0, 0, 360, G.H); m.draw(g);
    for (const p of pops) { g.globalAlpha = Math.max(0, 1 - p.t); g.lineJoin = 'round'; g.font = '27px Shrikhand, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const hw = g.measureText(p.text).width / 2 + 6, x = Math.max(hw, Math.min(360 - hw, p.x)), y = p.y - p.t * 40; g.strokeStyle = '#1d1714'; g.lineWidth = 7; g.strokeText(p.text, x, y); g.fillStyle = '#ffe28a'; g.fillText(p.text, x, y); g.globalAlpha = 1; }
  };
  const frame = now => {
    if (!playing) return; const dt = Math.min(1 / 30, (now - last) / 1000 || 0); last = now; G.t += dt;
    if (def.secs) { hud.children[1].textContent = Math.max(0, Math.ceil(def.secs - G.t)); if (G.t >= def.secs) return finish('Time!'); }
    m.update(dt); for (const p of pops) p.t += dt * 1.3; pops = pops.filter(p => p.t < 1); if (dead) return; paint(); if (playing) raf = requestAnimationFrame(frame);
  };
  const start = () => { getSelection()?.removeAllRanges(); ready(); hud.firstChild.textContent = '0'; hud.children[1].textContent = ''; panel.hidden = true; hud.hidden = false; playing = true; document.body.classList.add('playing'); last = performance.now(); beep(660, .12); raf = requestAnimationFrame(frame); document.activeElement?.blur?.(); };
  const foot = again => `<div class="row"><button class="btn red play">${again}</button><button class="btn done">Back to the menu</button></div><h3>High scores</h3>${board(S()?.boards[key], S()?.best[key] || 0)}`;
  const wire = () => { $('.play', panel).onclick = start; $('.done', panel).onclick = closeStage; };
  const finish = msg => {
    if (!playing) return; playing = false; document.body.classList.remove('playing'); cancelAnimationFrame(raf); paint(); const score = G.score, old = S()?.best[key] || 0, best = score > old; hud.hidden = true; panel.hidden = false;
    if (best) { tune([523, 659, 784, 1047], .1); confetti(40); } else beep(220, .4, 'triangle', 0, 110);
    const show = (line, retry) => { panel.innerHTML = `<p>${esc(msg)}</p><h2 class="final">${num(score)}</h2><p class="saved" aria-live="polite">${esc(line)}</p>${retry ? '<button class="btn retry">Try saving again</button>' : ''}${foot('Play again')}`; wire(); if (retry) $('.retry', panel).onclick = send; };
    const send = async () => { show('Saving your score…'); try { await hooks.api('score', { game: key, score }); if (dead || playing) return; const at = S().boards[key].findIndex(r => r.me); show(at === 0 ? 'You’re in first place!' : at > 0 ? `New best! You’re number ${at + 1}.` : 'New best!'); } catch (e) { if (!dead && !playing) show(`Not saved: ${e.message}`, true); } };
    if (best) send(); else show(old ? `Your best is still ${num(old)}.` : 'Nothing on the board. Try that again.');
    panel.inert = true; setTimeout(() => { panel.inert = false; }, 450); // taps meant for the game shouldn't land on a button
  };
  const at = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; }, on = (n, f) => cv.addEventListener(n, ev => { if (!playing) return; ev.preventDefault(); f(ev); });
  on('pointerdown', ev => { try { cv.setPointerCapture(ev.pointerId); } catch {} m.down?.(...at(ev)); }); on('pointermove', ev => m.move?.(...at(ev))); on('pointerup', () => m.up?.()); on('pointercancel', () => m.up?.());
  // Holding a finger down is a move, not a request to select text.
  for (const n of ['touchstart', 'touchmove', 'selectstart', 'contextmenu', 'dragstart']) st.addEventListener(n, ev => { if (playing && !ev.target.closest?.('button')) ev.preventDefault(); }, { passive: false, signal });
  addEventListener('keydown', ev => { if (!playing || ev.target.closest?.('button')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d && m.key) { ev.preventDefault(); m.key(d); } else if (key === 'catman' && '1234'.includes(ev.key)) m.down((+ev.key - .5) * 90, 0); else if (ev.key === ' ') { ev.preventDefault(); if (!ev.repeat) m.down?.(180, G.H / 2); } }, { signal });
  addEventListener('keyup', ev => { if (playing && ev.key === ' ') m.up?.(); }, { signal });
  $('.quit', hud).onclick = closeStage; ready(); paint(); document.fonts?.ready.then(() => { if (!playing && !dead) paint(); });
  const best = S()?.best[key]; panel.innerHTML = `<h2>${def.name}</h2><p>${def.how}</p>${best ? `<p><b>Your best: ${num(best)}</b></p>` : ''}${foot('Play')}`; wire(); $('.play', panel).focus({ preventScroll: true });
}
