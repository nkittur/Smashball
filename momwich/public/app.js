import { esc, sandwichArt } from './art.js?v=83a7d22e8c';
import { beep, tune, fanfare, drumroll, confetti, soundOn, setSound } from './fx.js?v=83a7d22e8c';
import { EGGS, KEYS, found, hatch, hatchOnce, matchEgg, connect, boardRows, closeEgg, sneakRaisins, WIENER } from './eggs.js?v=83a7d22e8c';

const $ = s => document.querySelector(s), main = $('#main'), dlg = $('#dlg');
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const me = localStorage.mwDevice ||= uuid();

const RUBRICS = [
  { k: 'looks', name: 'Looks', award: 'Best Looking', say: ['Crime scene', 'Gas station, 3 a.m.', 'Packed by a raccoon', 'Seen worse', 'It’s a sandwich', 'Kinda cute', 'Would photograph', 'Turning heads', 'Centerfold', 'Hang it in the Louvre'] },
  { k: 'taste', name: 'Tastiness', award: 'Tastiest', say: ['Spit it out', 'Tastes like the bag', 'Needs everything', 'Fine if starving', 'Edible', 'Solid lunch', 'Went back for more', 'Eyes closed, humming', 'Told a stranger about it', 'I saw God, he was chewing'] },
  { k: 'build', name: 'Structural integrity', award: 'Best Built', say: ['It’s on my shirt', 'Basically a salad', 'Two-napkin collapse', 'Leaks out the back', 'Holding, barely', 'Up to code', 'Sturdy', 'Load-bearing', 'Survives a backpack', 'Could cross a river on it'] },
  { k: 'nerve', name: 'Nerve', award: 'Most Nerve', say: ['Ham. Bread. Goodbye.', 'Beige', 'Played it safe', 'One surprise', 'A little spicy', 'Okay, chef', 'Didn’t expect that', 'Who raised you?', 'Should be illegal', 'Call the authorities'] },
  { k: 'mom', name: 'How tasty is your mom?', award: 'Tastiest Mom', say: ['Ask your dad', 'She packed raisins', 'Cuts it the wrong way', 'Forgot the mayo', 'She tried', 'Good crust', 'Well seasoned', 'Secret family recipe', 'Chef’s kiss', 'Call her. Right now.'] },
];
const FEUD = { feud: 'Started the Most Fights', eggs: 'Egg Goblin' };
const awardName = k => FEUD[k] || RUBRICS.find(r => r.k === k).award;
// Which bracket you're looking at. 0 means whichever one is being judged right now.
let cur = +(new URLSearchParams(location.search).get('b') || localStorage.mwBracket) || 0;
const seen = { all: () => (localStorage.mwSeen || '').split(',').filter(Boolean), has: () => seen.all().includes(String(S.round)), set(on) { localStorage.mwSeen = [...seen.all().filter(x => x !== String(S.round)), ...(on ? [S.round] : [])].join(); } };
let S = null, raw = '', step = -1, showing = null, timers = [];

/* ---------- talking to the kitchen ---------- */
async function api(action, body) {
  let r; const want = cur;
  try {
    r = await fetch(`/api/${action}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Device': me, 'X-Bracket': want }, body: JSON.stringify(body) } : { headers: { 'X-Device': me, 'X-Bracket': want } });
  } catch { throw new Error('No signal in the kitchen. Check your connection.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something burned. Try again.');
  if (want === cur) accept(body ? j.state : j); // they may have switched brackets while we waited
  return j;
}
function accept(st) {
  const s = JSON.stringify(st); if (s === raw) return;
  const was = S?.round === st.round ? S : null; if (S && !was) { stopShow(); step = -1; } raw = s; S = st; cur = st.round;
  if (st.phase === 'open') { if (seen.has()) seen.set(false); step = -1; stopShow(); }
  else if (was?.phase === 'open' && dlg.open && !['host', 'name', 'comments'].includes(dlg.dataset.kind) && $('#stage').hidden) { dlg.close(); toast('Judging is closed. Envelope time!'); }
  render(); if (dlg.open && dlg.dataset.kind === 'comments') paintComments();
}
let seq = 0;
async function poll() {
  const n = ++seq;
  if (!document.hidden) try { await api('state'); } catch (e) { if (!S) main.innerHTML = `<p class="loading">${esc(e.message)}</p>`; }
  if (n === seq) setTimeout(() => n === seq && poll(), 6000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
let toastT;
function toast(t) { const e = $('#toast'); if (dlg.open) dlg.append(e); else document.body.append(e); e.textContent = t; requestAnimationFrame(() => e.classList.add('on')); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); }

/* ---------- the deli case ---------- */
const pic = (s, cls = 'pic') => s.photo_id ? `<img class="${cls}" src="/api/photo?id=${s.photo_id}" alt="${esc(s.name)}" loading="lazy">` : sandwichArt(s, cls);
const avg = m => RUBRICS.reduce((a, r) => a + m[r.k], 0) / RUBRICS.length;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const byId = id => S.sandwiches.find(s => s.id === id);

// The newest comment, and the way in to the rest.
const talk = s => { const c = s.comments.at(-1); return `<button class="talk" data-talk="${s.id}">${c ? `<span class="last"><b>${esc(c.name)}</b> ${esc(c.body)}</span>` : ''}<u>${c ? (s.comments.length > 1 ? `See all ${s.comments.length} comments` : 'Reply') : 'Add a comment'}</u></button>`; };

function go(id) {
  if (id === cur) return;
  cur = id; localStorage.mwBracket = id; main.innerHTML = '<p class="loading">Slicing the bread…</p>'; paintBrackets(); poll();
}
function paintBrackets() {
  const n = $('#brackets'); n.hidden = S.brackets.length < 2;
  n.innerHTML = S.brackets.map(b => `<button data-b="${b.id}" aria-pressed="${b.id === cur}"><b>${esc(b.name)}</b><span>${b.phase === 'open' ? 'Judging now' : 'Winners are in'}</span></button>`).join('');
}
$('#brackets').onclick = e => { const b = e.target.closest('[data-b]'); if (b) go(+b.dataset.b); };

function render() {
  renderArcade(); paintBrackets();
  const open = S.phase === 'open';
  $('#open-sign').textContent = signText(); $('#open-sign').classList.toggle('closed', !open);
  $('#add').hidden = !open;
  if (!open) return renderShow();
  if (!S.sandwiches.length) {
    main.innerHTML = `<div class="empty"><h2>The deli case is empty</h2><p>Somebody has to go first. Snap a photo, name your sandwich, and dare people to judge it.</p><button class="btn red" data-add>Add the first sandwich</button></div>`;
    return;
  }
  const done = Object.keys(S.mine).length;
  main.innerHTML = `<div class="status"><span>${plural(S.sandwiches.length, 'sandwich').replace('sandwichs', 'sandwiches')}, ${plural(S.judges, 'judge')}</span><span>You’ve judged ${done} of ${S.sandwiches.length}. Scores stay secret until the end.</span></div><div class="grid">${S.sandwiches.map(s => {
    const m = S.mine[s.id];
    return `<article class="ticket">${pic(s)}<span class="no">No. ${s.no}</span><div class="body"><h3>${esc(s.name)}</h3><p class="by">by ${esc(s.maker)}</p>${s.contents ? `<p class="contents">${esc(s.contents)}</p>` : ''}<div class="foot"><span class="${m ? 'mine' : ''}">${m ? `You gave it ${avg(m).toFixed(1)}` : s.votes ? plural(s.votes, 'vote') + ' in' : 'No votes yet'}</span><button class="btn ${m ? '' : 'red'}" data-rate="${s.id}" aria-label="${m ? 'Change your score for' : 'Judge'} ${esc(s.name)}">${m ? 'Change' : 'Judge it'}</button></div>${talk(s)}</div></article>`;
  }).join('')}</div>`;
}
// Every game's board, on the main screen, ready to play.
let arcadeRaw = '';
function renderArcade() {
  const { boards, overall, best, you } = S.arcade, now = JSON.stringify(S.arcade); if (now === arcadeRaw) return; arcadeRaw = now;
  $('#arcade').innerHTML = `<h2>High scores</h2><p>14 games, about 30 seconds each. Best scores count across every bracket.</p><div class="boards">
    <div class="hscard all"><h3>Overall champions</h3>${overall.length ? `${boardRows(overall, 10, you, p => `${p.points} pts`)}<p class="fine">First place in a game is worth 10 points, second 9, down to 1 for tenth.</p>` : '<p class="hs-none">Nobody has played yet.</p>'}</div>
    ${KEYS.map(k => `<div class="hscard"><h3>${EGGS[k].name}</h3>${boardRows(boards[k], 3, best[k] || 0)}<div class="foot"><span></span><button class="btn red" data-play="${k}" aria-label="Play ${EGGS[k].name}">Play</button></div></div>`).join('')}</div>`;
}
$('#arcade').addEventListener('click', e => { const b = e.target.closest('[data-play]'); if (b) hatch(b.dataset.play); });
main.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rate) rateSheet(byId(b.dataset.rate));
  else if (b.dataset.talk) commentSheet(byId(b.dataset.talk));
  else if ('add' in b.dataset) addSheet();
  else if ('next' in b.dataset) advance();
  else if ('skip' in b.dataset) finale();
  else if ('replay' in b.dataset) { step = -1; showing = null; seen.set(false); render(); scrollTo({ top: 0 }); }
});

/* ---------- sheets ---------- */
function sheet(kind, html) {
  if (dlg.contains($('#toast'))) document.body.append($('#toast')); // don't wipe it with the old sheet
  dlg.dataset.kind = kind; dlg.innerHTML = `<div class="sheet"><button class="x" data-close>Close</button>${html}</div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
// 'close' fires late, after a new egg may have opened on the page, so only end eggs that live inside the sheet.
dlg.addEventListener('close', () => { if (dlg.contains($('#stage'))) closeEgg(); if (dlg.contains($('#toast'))) document.body.append($('#toast')); });
dlg.addEventListener('cancel', e => { if (!$('#stage').hidden) { e.preventDefault(); closeEgg(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open) closeEgg(); });
async function busy(btn, fn) { btn.disabled = true; try { await fn(); } catch (e) { toast(e.message); beep(140, .3, 'sawtooth', 0, 80); } finally { btn.disabled = false; } }

async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    for (let max = 1200, q = .82; max > 300; max *= .75, q -= .06) {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, img.naturalWidth * k); c.height = Math.max(1, img.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      const d = c.toDataURL('image/jpeg', q); if (d.length < 600000) return d;
    }
    throw 0;
  } catch { throw new Error('Couldn’t read that photo. Try a different one.'); } finally { URL.revokeObjectURL(url); }
}
function addSheet() {
  let photo = null;
  sheet('add', `<h2>Add a sandwich</h2><form style="display:grid;gap:16px">
    <div class="photo"><span><b>Take or choose a photo</b><br>Skip it and we’ll draw your sandwich</span><input type="file" accept="image/*" aria-label="Sandwich photo"></div>
    <label>Sandwich name<input type="text" name="name" maxlength="60" required autocomplete="off" placeholder="The Widowmaker"></label>
    <label>Made by<input type="text" name="maker" maxlength="40" required value="${esc(localStorage.mwName || '')}" placeholder="Your name"></label>
    <label>What’s in it? (optional)<textarea name="contents" maxlength="240" placeholder="Pastrami, swiss, pickles, regret"></textarea></label>
    <button class="btn red">Put it in the case</button></form>`);
  const f = dlg.querySelector('form'), box = f.querySelector('.photo'), btn = f.querySelector('.btn');
  box.querySelector('input').onchange = e => { const file = e.target.files[0]; if (file) busy(btn, async () => { photo = await shrink(file); box.querySelector('span,img').outerHTML = `<img src="${photo}" alt="Your photo">`; }); };
  f.onsubmit = e => { e.preventDefault(); busy(btn, async () => {
    const d = Object.fromEntries(new FormData(f)); await api('add', { name: d.name, maker: d.maker, contents: d.contents, photo });
    localStorage.mwName ||= d.maker.trim(); paintName(); dlg.close(); tune([523, 659, 784]); toast(`${d.name.trim()} is in the case.`);
    const k = matchEgg(`${d.name} ${d.contents}`, ['cowboy', 'access', 'wiener', 'raisins']); if (k) hatchOnce(k);
  }); };
}
function rateSheet(s) {
  if (!s) return;
  const m = S.mine[s.id] || Object.fromEntries(RUBRICS.map(r => [r.k, 5]));
  sheet('rate', `<h2>${esc(s.name)}</h2><p class="by" style="margin-top:-10px">by ${esc(s.maker)}</p><form style="display:grid;gap:14px">
    ${RUBRICS.map(r => `<div class="rub"><b id="l-${r.k}">${r.name}</b><output></output><input type="range" min="1" max="10" step="1" name="${r.k}" value="${m[r.k]}" aria-labelledby="l-${r.k}"><span class="say"></span></div>`).join('')}
    <div class="total"><span>Your score<br><button type="button" class="linkish" data-math style="padding:6px 0">Show me the math</button></span><strong></strong></div>
    <button class="btn red">Lock it in</button>
    ${s.own ? '<button type="button" class="linkish" data-pull>Pull this sandwich from the contest</button>' : ''}</form>`);
  const f = dlg.querySelector('form'), scores = () => Object.fromEntries(RUBRICS.map(r => [r.k, +f.elements[r.k].value]));
  const paint = () => { const v = scores(); for (const r of RUBRICS) { const i = f.elements[r.k], n = v[r.k], d = i.closest('.rub'); i.style.setProperty('--p', `${(n - 1) / 9 * 100}%`); i.setAttribute('aria-valuetext', `${n}: ${r.say[n - 1]}`); d.querySelector('output').textContent = n; d.querySelector('.say').textContent = r.say[n - 1]; } f.querySelector('strong').textContent = avg(v).toFixed(1); };
  f.oninput = e => { paint(); beep(180 + e.target.value * 60, .05, 'triangle'); }; paint();
  f.querySelector('[data-math]').onclick = () => hatch('engines', { scores: Object.values(scores()) });
  const pull = f.querySelector('[data-pull]');
  if (pull) pull.onclick = () => { if (confirm(`Pull ${s.name}? Its votes go too.`)) busy(pull, async () => { await api('remove', { id: s.id }); dlg.close(); toast('Pulled. We never speak of it.'); }); };
  f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('.btn.red'), async () => {
    const v = scores(), all = Object.values(v); await api('rate', { id: s.id, scores: v }); dlg.close(); tune([440, 660], .08); toast('Locked in.');
    if (all.every(n => n === 1)) return hatchOnce('subzero'); if (all.every(n => n === 10)) return hatchOnce('sauna');
    if (v.build === 1 && hatchOnce('klinke')) return;
    const k = matchEgg(`${s.name} ${s.contents}`, ['cowboy', 'access']); if (k) hatchOnce(k);
  }); };
}
function commentSheet(s) {
  if (!s) return;
  sheet('comments', `<h2>${esc(s.name)}</h2><p class="by" style="margin-top:-10px">by ${esc(s.maker)}</p><ul class="talks" data-for="${s.id}" aria-live="polite"></ul><form style="display:grid;gap:12px">
    ${localStorage.mwName ? '' : '<label>Your name<input type="text" name="n" maxlength="40" required autocomplete="nickname"></label>'}
    <label>Your comment<textarea name="body" maxlength="240" required placeholder="Too much mayo. Not enough mom."></textarea></label><button class="btn red">Post it</button></form>`);
  paintComments();
  const f = dlg.querySelector('form'), list = dlg.querySelector('.talks');
  f.onsubmit = e => { e.preventDefault(); const body = f.elements.body.value.trim(), n = localStorage.mwName || f.elements.n.value.trim(); if (!body || !n) return; busy(f.querySelector('.btn'), async () => {
    await api('comment', { id: s.id, body, name: n }); f.elements.body.value = ''; beep(620, .1, 'triangle');
    if (!localStorage.mwName) { localStorage.mwName = n; paintName(); f.elements.n.closest('label').remove(); }
    list.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }); };
  list.onclick = e => { const b = e.target.closest('[data-del]'); if (b && confirm('Delete this comment?')) busy(b, () => api('uncomment', { id: b.dataset.del, pin: sessionStorage.mwPin })); };
}
// Only the list repaints when news arrives, so a half-typed comment survives.
function paintComments() {
  const list = dlg.querySelector('.talks'), s = byId(list.dataset.for);
  if (!s) { dlg.close(); return toast('That sandwich is gone. Somebody ate it.'); }
  list.innerHTML = s.comments.length ? s.comments.map(c => `<li><b>${esc(c.name)}</b>${c.me || sessionStorage.mwPin ? `<button class="linkish" data-del="${c.id}">Delete</button>` : ''}<p>${esc(c.body)}</p></li>`).join('') : '<li>No comments yet. Say what everyone’s thinking.</li>';
}
// Asked once, on the first visit. Sandwiches and high scores all use it from then on.
const paintName = () => { const n = localStorage.mwName; $('#who').innerHTML = n ? `Playing as ${esc(n)}. <u>Change</u>` : '<u>Set your name</u>'; };
function nameSheet() {
  const old = localStorage.mwName || '';
  sheet('name', `<h2>${old ? 'Change your name' : 'Who’s judging?'}</h2><p>${old ? 'Your high scores move to the new name too.' : 'Your name goes on your sandwiches and high scores. You only have to do this once.'}</p><form style="display:grid;gap:14px"><label>Your name<input type="text" name="n" maxlength="40" required autocomplete="nickname" value="${esc(old)}"></label><button class="btn red">${old ? 'Save' : 'Let’s eat'}</button></form>`);
  dlg.querySelector('[name=n]').focus();
  dlg.querySelector('form').onsubmit = e => { e.preventDefault(); const n = e.target.n.value.trim(); if (!n) return; busy(e.target.querySelector('.btn'), async () => {
    localStorage.mwName = n; paintName(); await api('player', { name: n, eggs: found().length }); if (dlg.dataset.kind === 'name') dlg.close(); toast(old ? `You’re ${n} now.` : `Welcome, ${n}.`);
  }); };
}
function shareSheet() {
  const url = location.origin + (S?.brackets.length > 1 ? `/?b=${cur}` : '');
  sheet('share', `<h2>Get people in here</h2><p>Scan it, or type it in. No account, no app store.</p><img class="qr" src="/qr.svg" alt="QR code for momwich.vercel.app"><p class="url">${esc(location.host)}</p><div class="row"><button class="btn red" data-send>${navigator.share ? 'Send the link' : 'Copy the link'}</button></div>`);
  dlg.querySelector('[data-send]').onclick = async () => {
    try { if (navigator.share) await navigator.share({ title: 'MOMWICH', text: 'Come judge my sandwich. And your mom.', url }); else { await navigator.clipboard.writeText(url); toast('Link copied.'); } } catch (e) { if (e.name !== 'AbortError') toast(`Copy this: ${url}`); }
  };
}
function eggSheet() {
  const have = found().length;
  sheet('eggs', `<h2>Games</h2><p>${have === KEYS.length ? 'You’ve played all 14. You absolute goblin.' : `You’ve played ${have} of 14. Play them all for a golden bun.`}</p>
    <ul class="eggs">${KEYS.map(k => `<li><b>${EGGS[k].name}</b><button class="btn red" data-egg="${k}" aria-label="Play ${EGGS[k].name}">Play</button></li>`).join('')}</ul>`);
  dlg.querySelectorAll('[data-egg]').forEach(b => { b.onclick = () => hatch(b.dataset.egg); });
}
function hostSheet() {
  const pin = sessionStorage.mwPin;
  if (!pin) {
    sheet('host', `<h2>Host controls</h2><p>The host ends the judging and crowns the winners.</p><form style="display:grid;gap:14px"><label>Host code<input type="text" name="pin" required autocomplete="off" autocapitalize="none" spellcheck="false"></label><button class="btn red">Let me in</button></form>`);
    dlg.querySelector('form').onsubmit = e => { e.preventDefault(); const p = e.target.pin.value; busy(e.target.querySelector('.btn'), async () => { await api('host', { pin: p, do: 'check' }); sessionStorage.mwPin = p; hostSheet(); }); };
    return;
  }
  const open = S.phase === 'open';
  sheet('host', `<h2>Host controls</h2><p>You’re running <b>${esc(S.name)}</b>. ${open ? 'Judging is open.' : 'Judging is closed and the winners are out.'}</p>
    ${open ? '<button class="btn red" data-do="close">End judging and crown the winners</button>' : '<button class="btn" data-do="reopen">Reopen judging</button>'}
    <form class="row" data-rename><input type="text" name="name" maxlength="40" required aria-label="Bracket name" value="${esc(S.name)}" style="flex:1 1 170px"><button class="btn">Rename</button></form>
    <h3>Add another bracket</h3><p>For a separate group of sandwiches, with its own judging and winners. This one stays put.</p>
    <form class="row" data-new><input type="text" name="name" maxlength="40" required aria-label="New bracket name" placeholder="Grilled cheese" style="flex:1 1 170px"><button class="btn red">Add bracket</button></form>
    ${S.brackets.length > 1 && !S.sandwiches.length ? '<button class="linkish" data-do="drop">Delete this empty bracket</button>' : ''}
    ${S.sandwiches.length ? `<h3>Remove a sandwich</h3><ul class="eggs">${S.sandwiches.map(s => `<li>No. ${s.no}, ${esc(s.name)}<button class="linkish" data-rm="${s.id}">Remove</button></li>`).join('')}</ul>` : ''}
    <h3>Wipe a leaderboard</h3><div class="row"><select aria-label="Game">${KEYS.map(k => `<option value="${k}">${EGGS[k].name}</option>`).join('')}</select><button class="btn" data-clear>Wipe scores</button></div>`);
  dlg.querySelector('[data-clear]').onclick = e => { const k = dlg.querySelector('select').value; if (confirm(`Wipe every ${EGGS[k].name} high score? This can’t be undone.`)) busy(e.target, async () => { await api('host', { pin, do: 'clearscores', game: k }); toast('Wiped.'); }); };
  const ask = { close: 'End judging for everyone and start the ceremony?', reopen: 'Reopen judging? Results hide again.', drop: 'Delete this empty bracket?' };
  dlg.querySelectorAll('[data-do]').forEach(b => { b.onclick = () => { if (confirm(ask[b.dataset.do])) busy(b, async () => { await api('host', { pin, do: b.dataset.do }); localStorage.mwBracket = cur; dlg.close(); scrollTo({ top: 0 }); }); }; });
  dlg.querySelector('[data-rename]').onsubmit = e => { e.preventDefault(); busy(e.target.querySelector('.btn'), async () => { await api('host', { pin, do: 'rename', name: e.target.elements.name.value }); hostSheet(); toast('Renamed.'); }); };
  dlg.querySelector('[data-new]').onsubmit = e => { e.preventDefault(); busy(e.target.querySelector('.btn'), async () => { await api('host', { pin, do: 'new', name: e.target.elements.name.value }); localStorage.mwBracket = cur; dlg.close(); scrollTo({ top: 0 }); toast(`${S.name} is open.`); }); };
  dlg.querySelectorAll('[data-rm]').forEach(b => { b.onclick = () => { const s = byId(b.dataset.rm); if (s && confirm(`Remove ${s.name}?`)) busy(b, async () => { await api('remove', { id: s.id, pin }); hostSheet(); }); }; });
}

/* ---------- the ceremony ---------- */
function script() {
  const { ranking, awards } = S.results, pod = ranking.filter(r => r.votes).slice(0, 3);
  return [...awards.map(a => ({ title: awardName(a.key), award: a })), ...pod.map((r, i) => ({ title: ['Grand Champion Sandwich', 'Second place', 'Third place'][i], row: r, place: i + 1 })).reverse()];
}
const stopShow = () => { timers.forEach(clearTimeout); timers = []; showing = null; };
const awardLine = a => a.key === 'eggs' ? `${a.value} of 14 games played` : a.key === 'feud' ? 'Nobody could agree on this one' : `${a.value.toFixed(1)} out of 10`;
function renderShow() {
  if (seen.has()) return board();
  if (step >= 0) return; // mid-ceremony: don't let a refresh spoil the reveal
  main.innerHTML = `<section class="show"><h2>The votes are in</h2><p>${plural(S.judges, 'judge')} tasted, squinted and thought about your mom.</p><button class="btn red" data-next>Open the envelope</button><button class="linkish" data-skip>Skip to the results</button></section>`;
}
function advance() {
  if (showing === 'drum') return;
  const list = script(); step++;
  if (step >= list.length) return finale();
  const it = list[step], champ = it.place === 1; showing = 'drum'; drumroll();
  main.innerHTML = `<section class="show"><h2>${it.title}</h2><p class="drum">And it goes to…</p></section>`;
  main.scrollIntoView({ block: 'start' });
  timers.push(setTimeout(() => {
    showing = 'card';
    const s = byId(it.award?.id || it.row?.id), line = it.award ? awardLine(it.award) : `${it.row.overall.toFixed(1)} overall, ${plural(it.row.votes, 'vote')}`;
    main.innerHTML = `<section class="show"><h2>${it.title}</h2><div class="winner ${champ ? 'champ' : ''}">${s ? pic(s) : ''}<div class="body"><h3>${esc(s ? s.name : it.award.person)}</h3>${s ? `<p class="by">by ${esc(s.maker)}</p>` : ''}<p class="score">${line}</p></div></div><button class="btn red" data-next>${step === list.length - 1 ? 'See the full results' : 'Next envelope'}</button></section>`;
    main.scrollIntoView({ block: 'start' });
    main.querySelector('[data-next]').focus({ preventScroll: true });
    if (champ) { fanfare(); confetti(200); const w = document.createElement('div'); w.className = 'ride'; w.style.cssText = 'position:fixed;z-index:6;pointer-events:none;bottom:80px;animation-iteration-count:1;animation-fill-mode:forwards'; w.innerHTML = WIENER; document.body.append(w); setTimeout(() => w.remove(), 4600); }
    else { tune([523, 659, 784, 1047], .1); confetti(35); }
  }, champ ? 2600 : 1400));
}
function finale() { stopShow(); seen.set(true); step = -1; board(); scrollTo({ top: 0 }); }
function board() {
  const { ranking, awards } = S.results, top = ranking.filter(r => r.votes);
  const block = i => { const r = top[i]; if (!r) return '<span></span>'; const s = byId(r.id); return `<div class="p${i + 1}">${pic(s)}<p>${esc(s.name)}<br>by ${esc(s.maker)}</p><span class="step">${i + 1}</span></div>`; };
  main.innerHTML = `<h2 style="font-size:clamp(36px,9vw,64px);text-align:center">${top[0] ? `All hail ${esc(byId(top[0].id).name)}` : 'No votes, no winner'}</h2><div class="podium">${block(1)}${block(0)}${block(2)}</div>
  <ul class="awards">${awards.map(a => { const s = byId(a.id); return `<li><b>${awardName(a.key)}</b><span>${esc(s ? `${s.name} by ${s.maker}` : a.person)}</span><span>${awardLine(a)}</span></li>`; }).join('')}</ul>
  <div class="scroll"><table class="board"><thead><tr><th></th><th>Sandwich</th><th>Overall</th>${['Looks', 'Taste', 'Build', 'Nerve', 'Mom'].map(t => `<th>${t}</th>`).join('')}<th>Votes</th></tr></thead><tbody>${ranking.map((r, i) => { const s = byId(r.id); return `<tr><td>${r.votes ? i + 1 : ''}</td><td><b>${esc(s.name)}</b><br>${esc(s.maker)}<br><button class="linkish" data-talk="${s.id}">${s.comments.length ? plural(s.comments.length, 'comment') : 'Add a comment'}</button></td><td><b>${r.votes ? r.overall.toFixed(1) : 'None'}</b></td>${RUBRICS.map(q => `<td>${r.votes ? r.avg[q.k].toFixed(1) : ''}</td>`).join('')}<td>${r.votes}</td></tr>`; }).join('')}</tbody></table></div>
  <p style="text-align:center"><button class="btn" data-replay>Replay the ceremony</button></p>`;
}

/* ---------- buttons and trapdoors ---------- */
$('#add').onclick = addSheet; $('#share').onclick = shareSheet; $('#secret').onclick = eggSheet;
$('#host').onclick = () => S && hostSheet();
const paintSound = () => { $('#sound').textContent = soundOn() ? 'Sound on' : 'Sound off'; $('#sound').setAttribute('aria-pressed', soundOn()); };
$('#sound').onclick = () => { setSound(!soundOn()); paintSound(); beep(660); }; paintSound();
// Honk the sign and the Wienermobile drives by. Catch it to play.
$('#logo').onclick = () => {
  for (const [f, at] of [[370, 0], [466, 0], [370, .26], [466, .26]]) beep(f, .2, 'sawtooth', at);
  if (document.querySelector('button.ride')) return;
  const w = document.createElement('button'); w.className = 'ride drive-by'; w.setAttribute('aria-label', 'The Wienermobile, driving by'); w.innerHTML = WIENER;
  w.onclick = () => { w.remove(); hatch('wiener'); }; document.body.append(w); setTimeout(() => w.remove(), 5000);
};
// Knock, knock: the sign answers each tap, so you know to keep going.
let knocks = 0, knockT;
const signText = () => knocks ? ['KNOCK', 'WHO?'][knocks - 1] : S?.phase === 'closed' ? 'CLOSED' : 'OPEN';
$('#open-sign').onclick = () => {
  clearTimeout(knockT); knocks++; beep(150, .09, 'triangle', 0, 70, .3);
  if (knocks > 2) { knocks = 0; hatch('gin'); }
  $('#open-sign').textContent = signText(); knockT = setTimeout(() => { knocks = 0; $('#open-sign').textContent = signText(); }, 4000);
};
$('#olive').onclick = () => hatch('golf'); $('#info').onclick = () => hatch('bowels'); $('#meatball').onclick = () => hatch('punching'); $('#moon').onclick = () => hatch('swapna');
$('#stars').innerHTML = Array.from({ length: 7 }, (_, i) => `<button aria-label="Star ${i + 1}">★</button>`).join('');
$('#stars').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.classList.add('lit'); const n = document.querySelectorAll('.lit').length; beep(500 + n * 80, .15, 'sine'); if (n === 7) { document.querySelectorAll('.lit').forEach(x => x.classList.remove('lit')); hatch('ursa'); } };
const paintEggs = () => { const n = found().length; document.body.classList.toggle('golden', n === KEYS.length); };
connect({ onName: paintName, arcade: () => S?.arcade, save: (game, score, name) => api('score', { game, score, name }), onFind() { paintEggs(); if (S) renderArcade(); if (localStorage.mwName) fetch('/api/player', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Device': me }, body: JSON.stringify({ name: localStorage.mwName, eggs: found().length }) }).catch(() => {}); } });
paintEggs();
let idle; const wake = () => { clearTimeout(idle); idle = setTimeout(() => { if (!document.hidden && !dlg.open && $('#stage').hidden && S?.phase === 'open') hatchOnce('swapna'); }, 60000); };
['pointerdown', 'keydown', 'scroll'].forEach(t => addEventListener(t, wake, { passive: true })); wake();
$('#who').onclick = nameSheet; paintName();
if (!localStorage.mwName) nameSheet();
window.mwUp = true; if (/[?&](fresh|b)=/.test(location.search)) { if (cur) localStorage.mwBracket = cur; history.replaceState(null, '', '/'); }
sneakRaisins(); poll();
