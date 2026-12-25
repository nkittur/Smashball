// Column A: two phones on the same game. The server keeps the list of moves; each phone replays it and shows its own half.
import { beep, tune, confetti } from './fx.js?v=8b2abd9cce';
import { PAIRS, FILLINGS, closeness } from './pairs.js?v=8b2abd9cce';
import { $, esc, num, board, hooks, openStage, closeStage } from './util.js?v=8b2abd9cce';

export function snowman(l) {
  const hat = { top: '<path d="M36 25h28v-19h-28zM28 25h44" fill="#1d1714" stroke="#1d1714" stroke-width="5" stroke-linecap="round"/>', santa: '<path d="M33 25q5-24 26-20l13 11-8 1 3 8z" fill="#d42a2a"/><path d="M32 26h36" stroke-width="7" stroke="#1d1714" stroke-linecap="round"/><path d="M33 26h34" stroke-width="3" stroke="#fff" stroke-linecap="round"/><circle cx="74" cy="17" r="4.500" fill="#fff"/>', none: '<path d="M50 23v-9M50 17l-6-6M50 17l7-5" fill="none"/>' }[l.hat];
  const arm = { up: 'M26 72L8 50M8 50l-1-8M8 50l-8 0M74 72L92 50M92 50l1-8M92 50l8 0', down: 'M26 72L8 92M8 92l-7 1M8 92l1 8M74 72L92 92M92 92l7 1M92 92l-1 8', wave: 'M26 72L8 92M8 92l-7 1M8 92l1 8M74 72L92 50M92 50l1-8M92 50l8 0' }[l.arms];
  return `<svg class="snow" viewBox="-4 0 108 132" fill="none" stroke="#1d1714" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Snowman"><path d="${arm}" stroke="#7a4a2a" stroke-width="4"/><circle cx="50" cy="98" r="31" fill="#fff"/><circle cx="50" cy="66" r="24" fill="#fff" stroke="none"/><path d="M29 77a24 24 0 1 1 42 0"/><circle cx="50" cy="40" r="19" fill="#fff"/><path d="M50 40l${l.nose === 'left' ? -22 : 22} 3-${l.nose === 'left' ? -22 : 22} 4z" fill="#e8842c" stroke-width="2.500"/><g fill="#1d1714" stroke="none"><circle cx="43" cy="34" r="2.600"/><circle cx="57" cy="34" r="2.600"/>${Array.from({ length: l.buttons }, (_, i) => `<circle cx="50" cy="${74 + i * 15}" r="4"/>`).join('')}</g><path d="${l.mouth === 'smile' ? 'M42 49q8 7 16 0' : 'M42 53q8-7 16 0'}" stroke-width="2.500"/>${hat}</svg>`;
}
const FOOD = ['<path d="M5 24q-2-18 15-19 17 1 15 19-15 12-30 0z" fill="#9ed07c"/><path d="M20 8v22M20 18l-9-6M20 20l9-7" fill="none"/>', '<path d="M4 14q8-9 16-3t16-1v14q-8 8-16 2t-16 2z" fill="#e98b8b"/><path d="M5 19q8-7 15-2t15-1" stroke="#fff" fill="none"/>', '<path d="M33 9q-24-6-27 10 0 14 16 13l-2-8q-7 1-7-5 2-7 18-4z" fill="#f4a07a"/><path d="M22 32l8 3-3-8z" fill="#d9643a"/>', '<path d="M6 34l8-22q7-6 13 1t0 12z" fill="#ee8a2f"/><path d="M22 11l3-9M26 13l8-6" stroke="#1f8a70" stroke-width="4"/>', '<path d="M8 34q2-20-2-26M20 35q-2-18 2-28M31 34q-2-16 3-24" fill="none" stroke="#1d1714" stroke-width="6"/><path d="M8 34q2-20-2-26M20 35q-2-18 2-28M31 34q-2-16 3-24" fill="none" stroke="#fff6d8" stroke-width="3"/><circle cx="6" cy="8" r="4" fill="#f2d14a"/><circle cx="22" cy="7" r="4" fill="#f2d14a"/><circle cx="34" cy="10" r="4" fill="#f2d14a"/>', '<path d="M8 13h24v21h-24z" fill="#b97434"/><path d="M6 6h28v7h-28z" fill="#d42a2a"/><path d="M8 19h24v9h-24z" fill="#fff"/>'];
const food = i => `<svg viewBox="0 0 40 40" stroke="#1d1714" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${FOOD[i]}</svg>`;
const mv = o => `data-m='${JSON.stringify(o)}'`;

const VIEW = {
  hotline: (w, s, me) => me === 'a'
    ? `<div class="order">${snowman(w.book[w.orders[s.n % 60]].look)}<div><b>Customer ${s.n + 1}</b><p>${s.last === 'no' ? 'Wrong filling! Start this one over.' : s.last === 'done' && !s.step.length ? 'Order up! Next customer.' : 'Describe them. Every little thing.'}</p><div class="tray">${s.step.map(food).join('') || '<span>Empty wrapper</span>'}</div></div></div><div class="six">${FILLINGS.map((f, i) => `<button class="tile" ${mv({ i })}>${food(i)}${f}</button>`).join('')}</div>`
    : `<p class="tip"><b>${s.made}</b> served. Ask about the hat, arms, nose, mouth and buttons.</p><div class="book">${w.book.map(b => `<div>${snowman(b.look)}<ol>${b.recipe.map(i => `<li>${FILLINGS[i]}</li>`).join('')}</ol></div>`).join('')}</div>`,
  tags: (w, s, me) => `<p class="tip">${me === 'a' ? 'Red words are gifts. Black is coal. Clue: one word and a number.' : 'Tap what you think your partner means.'} <b>${s.found} of 6</b></p><div class="words">${w.words.map((t, i) => { const o = s.open[i], k = o || (me === 'a' ? (w.gifts.includes(i) ? 'gift key' : i === w.coal ? 'coal key' : 'key') : ''); return me === 'b' && !o ? `<button class="tile" ${mv({ i })}>${t}</button>` : `<div class="tile ${k}">${t}${o ? `<small>${{ gift: 'Gift!', plain: 'Nope', coal: 'Coal' }[o]}</small>` : ''}</div>`; }).join('')}</div>`,
  sleigh: (w, s, me, other) => {
    const q = w.rounds[s.n], mine = q.giver === me, shown = s.guess !== null, spot = shown || mine;
    return `<p class="tip"><b>Round ${s.n + 1} of 4</b></p><div class="line"><div class="ends"><b>${q.line[0]}</b><b>${q.line[1]}</b></div><div class="track">${spot ? `<i class="zone" style="left:${q.spot}%"></i><i class="spot" style="left:${q.spot}%"></i>` : ''}${shown ? `<i class="guess" style="left:${s.guess}%"></i>` : ''}</div>${!mine && !shown ? '<input type="range" min="0" max="100" value="50" aria-label="Your guess">' : ''}</div>
      ${shown ? `<h2>${closeness(Math.abs(s.guess - q.spot))} points</h2><p>${Math.abs(s.guess - q.spot) <= 4 ? 'Same brain.' : Math.abs(s.guess - q.spot) <= 16 ? 'Pretty close.' : 'Discuss.'}</p><button class="btn red" ${mv({ n: s.n })}>${s.n === 3 ? 'See your score' : 'Next round'}</button>` : mine ? `<h3>You give the clue</h3><p>The sleigh is parked in the red spot. Name one thing that belongs exactly there. A person, a food, anything.</p>` : `<h3>${esc(other)} gives the clue</h3><p>Listen, then slide to where you think it goes.</p><button class="btn red" data-lock>Lock it in</button>`}`;
  },
  peas: (w, s, me, other) => {
    const [q, ...o] = w.asks[s.n], both = 'a' in s.pick && 'b' in s.pick, mine = s.pick[me], theirs = s.pick[me === 'a' ? 'b' : 'a'];
    return `<p class="tip"><b>${s.n + 1} of 8</b></p><h2 class="ask">${q}</h2><div class="opts">${o.map((t, i) => `<button class="tile ${mine === i ? 'sel' : ''} ${both && theirs === i ? 'them' : ''}" ${mine === undefined ? mv({ i, q: s.n }) : 'disabled'}>${t}${both && theirs === i ? `<small>${esc(other)}</small>` : ''}${both && mine === i ? '<small>You</small>' : ''}</button>`).join('')}</div>${both ? `<h3>${mine === theirs ? 'Match! +10' : 'No match. Explain yourselves.'}</h3><button class="btn red" ${mv({ n: s.n })}>${s.n === 7 ? 'See your score' : 'Next question'}</button>` : `<p>${mine === undefined ? '“You” means whoever is reading. No talking yet.' : `Waiting for ${esc(other)}…`}</p>`}`;
  },
  hum: (w, s, me) => { const q = w.qs[s.n]; return me === 'a' ? `<p class="tip"><b>${s.right}</b> right so far</p><p>Hum this. No words!</p><h2 class="ask big">${q.song}</h2><button class="btn" ${mv({ skip: 1, n: s.n })}>Skip it</button>` : `<p class="tip"><b>${s.right}</b> right. ${s.last === 'no' ? 'Not that one.' : 'Which song is it?'}</p><div class="opts">${q.opts.map((t, i) => `<button class="tile" ${s.tried.includes(i) ? 'disabled' : mv({ i, n: s.n })}>${t}</button>`).join('')}</div>`; },
};

let live = null;
export const inRoom = () => live;
export function openRoom(room) {
  let r = room, w, off, pend = [], busy = false, over = false, sig = '', timer, tick, fails = 0, done = false; const def = PAIRS[r.game]; live = r.id;
  const { st } = openStage('<div class="duo"><div class="duobar"><b class="clock"></b><span class="who"></span><button class="quit">Leave</button></div><div class="duomain" aria-live="polite"></div></div>', '#0b3f37', () => { over = true; live = null; clearTimeout(timer); clearInterval(tick); hooks.poll(); });
  const main = $('.duomain', st), clock = $('.clock', st), now = () => performance.now() - off;
  $('.quit', st).onclick = () => { if (['invited', 'playing'].includes(r.status)) { if (r.status === 'playing' && !confirm(`Leave ${r.with} hanging?`)) return; hooks.api('leave', { id: r.id }).catch(() => {}); } closeStage(); };
  const take = n => {
    if (over) return; if (r.next && !done) return; const fresh = n.id !== r.id;
    if (fresh) { pend = []; sig = ''; done = false; live = n.id; w = null; off = undefined; } else if (n.moves.length < r.moves.length) return;
    const o = performance.now() - n.t; if (off === undefined || r.status !== n.status || Math.abs(o - off) > 500) off = o;
    r = n; w ||= def.setup(r.seed); draw();
  };
  const loop = async () => {
    clearTimeout(timer); if (over || busy) return; busy = true; const sent = pend.slice();
    try { const j = await hooks.raw(sent.length ? 'move' : 'room', { id: r.id, ms: sent.map(({ p, t, ...m }) => m) }); pend = pend.slice(sent.length); fails = 0; busy = false; if (j.room.next && j.room.status === 'done') { const n = await hooks.raw('room', { id: j.room.next }); beep(520, .15, 'sine', 0, 780); take(n.room); } else take(j.room); }
    catch (e) { busy = false; if (++fails > 6) { main.innerHTML = `<h2>Lost the connection</h2><p>${esc(e.message)}</p><button class="btn red" data-back>Back to the menu</button>`; fails = 0; sig = ''; } }
    if (!over) timer = setTimeout(loop, pend.length ? 30 : r.status === 'done' ? 1600 : ['left', 'declined'].includes(r.status) ? 9e6 : document.hidden ? 3000 : 850);
  };
  const act = m => { if (r.status !== 'playing' || now() < 0) return; const before = def.play(r.seed, [...r.moves, ...pend], now(), w), mm = { ...m, p: r.role, t: Math.floor(now()) }; pend.push(mm); const after = def.play(r.seed, [...r.moves, ...pend], now(), w); if (after.score > before.score) beep(720, .14, 'sine', 0, 1080, .13); else if (after.score < before.score || after.last === 'no') beep(150, .2, 'sawtooth', 0, 90, .05); else beep(420, .06, 'sine'); draw(); loop(); };
  const draw = () => {
    if (over) return; const t = now(), s = r.status === 'playing' ? def.play(r.seed, [...r.moves, ...pend], t, w) : null, [head, job] = def.roles[r.role]; let html = '', k;
    if (r.status === 'invited') { clock.textContent = ''; k = 'inv'; html = `<div class="center"><h2>Go find ${esc(r.with)}</h2><p>We asked them to play <b>${def.name}</b>. Walk over, say hi, and get them to open the app.</p><div class="dots"><i></i><i></i><i></i></div><p>${def.how}</p></div>`; }
    else if (r.status === 'playing' && t < 0) { k = `c${Math.ceil(-t / 1000)}`; clock.textContent = ''; html = `<div class="center"><p>Sit where you can hear ${esc(r.with)}${r.game === 'peas' || r.game === 'hotline' || r.game === 'tags' || r.game === 'sleigh' ? ', but not see their screen' : ''}.</p><h2>${head}</h2><p>${job}</p><h2 class="final">${Math.ceil(-t / 1000)}</h2></div>`; }
    else if (r.status === 'playing') { clock.textContent = Math.max(0, Math.ceil(def.secs - t / 1000)); clock.classList.toggle('hot', def.secs - t / 1000 < 11); k = `p${r.id}${JSON.stringify({ ...s, over: 0 })}`; html = s.over ? '<div class="center"><h2>Adding it up…</h2></div>' : VIEW[r.game](w, s, r.role, r.with); if (s.over) k = 'add'; }
    else if (r.status === 'done') {
      const S = hooks.state(); clock.textContent = ''; k = `d${r.id}${JSON.stringify(S?.boards[r.game])}`; const end = def.play(r.seed, r.moves, 1e9, w);
      html = `<div class="center"><p>${end.why && end.why !== 'Time!' ? end.why : 'That’s the game.'}</p><h2 class="final">${num(r.score)}</h2><p><b>You & ${esc(r.with)}</b></p><div class="row"><button class="btn red" data-again>Again, swap jobs</button><button class="btn" data-back>Try a new partner</button></div><h3>Best teams</h3>${board(S?.boards[r.game], S?.best[r.game])}</div>`;
      if (!done) { done = true; if (r.score) { tune([523, 659, 784, 1047], .1); confetti(50); } hooks.poll(); }
    } else { k = 'x'; html = `<div class="center"><h2>${r.status === 'left' ? `${esc(r.with)} had to go` : `${esc(r.with)} can’t right now`}</h2><p>${r.status === 'left' ? 'Happens to the best of us.' : 'Or the invite ran out. Try again in a minute, or pick someone else.'}</p><button class="btn red" data-back>Back to the menu</button></div>`; }
    if (k !== sig) { sig = k; main.innerHTML = html; $('.who', st).textContent = r.status === 'playing' && s ? `${num(s.score)} pts` : def.name; const sl = $('input[type=range]', main); if (sl) { const fill = () => sl.style.setProperty('--p', `${sl.value}%`); sl.oninput = fill; fill(); } }
  };
  main.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.m) act(JSON.parse(b.dataset.m)); else if ('lock' in b.dataset) act({ g: +$('input', main).value }); else if ('back' in b.dataset) closeStage();
    else if ('again' in b.dataset) { b.disabled = true; hooks.raw('again', { id: r.id }).then(j => { if (!over) take(j.room); }).catch(er => { b.disabled = false; hooks.toast(er.message); }); }
  };
  tick = setInterval(() => { if (r.status === 'playing') { const t = now(); if (t > -3100 && t < 0 && sig !== `c${Math.ceil(-t / 1000)}`) beep(440, .1, 'sine'); draw(); } }, 200);
  take(room); timer = setTimeout(loop, 700);
}
