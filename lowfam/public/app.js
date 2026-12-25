import { beep, soundOn, setSound, tune } from './fx.js?v=9fff7c92a3';
import { SOLO } from './solo.js?v=9fff7c92a3';
import { PAIRS } from './pairs.js?v=9fff7c92a3';
import { playSolo } from './shell.js?v=9fff7c92a3';
import { openRoom, inRoom } from './duo.js?v=9fff7c92a3';
import { stageShow } from './revue.js?v=9fff7c92a3';
import { $, esc, num, board, hooks, closeStage } from './util.js?v=9fff7c92a3';

const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const device = localStorage.lfDevice ||= uuid(), main = $('#main'), dlg = $('#dlg');
let S = null, sig = '', dismissed = '', asked = false;

async function raw(action, body) {
  let r; try { r = await fetch(`/api/${action}`, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', 'X-Device': device }, body: body && JSON.stringify(body) }); } catch { throw new Error('No signal. Check your connection.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something burned. Try again.'); return j;
}
const api = async (a, b) => { const j = await raw(a, b); if (b ? j.state : j) accept(b ? j.state : j); return j; };
let timer, turn = 0;
async function poll() { const n = ++turn; clearTimeout(timer); if (!document.hidden) try { await api('state'); } catch (e) { if (!S) main.innerHTML = `<p class="loading">${esc(e.message)}</p>`; } if (n === turn) timer = setTimeout(poll, inRoom() ? 12000 : 4500); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
let toastT; function toast(t) { const e = $('#toast'); (dlg.open ? dlg : document.body).append(e); e.textContent = t; requestAnimationFrame(() => e.classList.add('on')); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3400); }
Object.assign(hooks, { api, raw, state: () => S, poll, toast, revue: () => revueSheet() });

function accept(st) {
  S = st; const s = JSON.stringify(st); invite(); if (s === sig) return; sig = s; render();
  if (!S.me && !dlg.open && !asked) { asked = true; nameSheet(); } if (dlg.open && dlg.dataset.kind === 'pair') folk(); if (dlg.open && dlg.dataset.kind === 'hunt') paintCard();
}
function invite() {
  const el = $('#invite'), r = S.room; if (!r || inRoom() === r.id || dismissed === r.id) { el.hidden = true; return; }
  const asked = r.status === 'invited' && !r.mine, k = r.id + r.status; if (!el.hidden && el.dataset.k === k) return; el.dataset.k = k; el.hidden = false; (dlg.open ? dlg : document.body).append(el);
  el.innerHTML = `<b>${asked ? `${esc(r.with)} wants to play ${PAIRS[r.game].name}` : `You and ${esc(r.with)} are in ${PAIRS[r.game].name}`}</b>${asked ? '<span>Sit together, then say yes.</span>' : ''}<div class="row"><button class="btn red" data-yes>${asked ? 'Yes, let’s go' : 'Back to it'}</button><button class="btn" data-no>${asked ? 'Not now' : 'Leave it'}</button></div>`;
  if (asked) tune([784, 988, 1175], .12, 'sine');
  el.querySelector('[data-yes]').onclick = async e => { e.target.disabled = true; try { const j = await raw(asked ? 'answer' : 'room', { id: r.id, yes: true }); el.hidden = true; if (dlg.open) dlg.close(); openRoom(j.room); } catch (er) { toast(er.message); e.target.disabled = false; poll(); } };
  el.querySelector('[data-no]').onclick = async () => { dismissed = r.id; el.hidden = true; try { await raw(asked ? 'answer' : 'leave', { id: r.id, yes: false }); } catch {} poll(); };
}

/* ---------- the menu ---------- */
const COL_A = Object.keys(PAIRS), COL_B = Object.keys(SOLO), NAMES = { hunt: 'Find Someone Who', revue: 'The Four Brothers Revue' };
const item = (n, k, name, tag) => { const top = S.boards[k][0], b = S.best[k]; return `<button class="item" data-go="${k}"><i>${n}</i><b>${name}</b><small>${tag}${b ? `. You: ${num(b)}` : ''}</small><em>${top ? `<strong>${num(top.score)}</strong>${esc(top.name)}` : ''}</em></button>`; };
function render() {
  $('#you').innerHTML = S.me ? `Hi, ${esc(S.me.name)}. Your elf number is <b>${S.me.elf}</b> <button data-name>Change name</button>` : '<button data-name>Tell us your name to play</button>';
  let n = 0; main.innerHTML = `<section class="sheet"><h2>Column A</h2><p>For two. Grab someone you haven’t talked to yet.</p>${COL_A.map(k => item(++n, k, PAIRS[k].name, PAIRS[k].tag)).join('')}</section>
  <section class="sheet"><h2>For the whole table</h2><p>These go all night.</p>${item(++n, 'hunt', NAMES.hunt, 'Nine squares. Real conversations.')}${item(++n, 'revue', NAMES.revue, 'Dress them, teach them a dance')}</section>
  <section class="sheet tall"><h2>Column B</h2><p>For one. About 30 seconds each.</p>${COL_B.map(k => item(++n, k, SOLO[k].name, SOLO[k].tag)).join('')}</section>
  <section class="sheet"><h2>House champions</h2>${board(S.overall, S.me ? S.points : undefined, 10, 'Nobody’s on the board yet.')}<p>10 points for first in any game, down to 1 for tenth. Partners both score. Every new person you play with is worth 2 more${S.me ? `, and you’ve met ${S.me.met}` : ''}.</p></section>
  <section class="sheet"><h2>Heard around the table</h2>${S.heard.length ? `<ul class="heard">${S.heard.map(h => `<li><b>${esc(h.who)}</b> ${esc(h.note)}<small>${esc(h.who)} ${esc(h.find)}</small></li>`).join('')}</ul>` : '<p>Stories from Find Someone Who show up here.</p>'}</section>`;
}
main.onclick = e => { const b = e.target.closest('[data-go]'); if (!b) return; if (!S.me) return nameSheet(); const k = b.dataset.go; if (k in SOLO) playSolo(k); else if (k in PAIRS) pairSheet(k); else if (k === 'hunt') huntSheet(); else revueSheet(); };
$('#you').onclick = e => { if (e.target.closest('button')) nameSheet(); };

/* ---------- sheets ---------- */
function sheet(kind, html) { for (const q of ['#toast', '#invite']) if (dlg.contains($(q))) document.body.append($(q)); dlg.dataset.kind = kind; dlg.innerHTML = `<div class="dlg"><button class="x" data-close>Close</button>${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; if (!$('#invite').hidden) dlg.append($('#invite')); }
dlg.onclick = e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); };
dlg.addEventListener('close', () => { for (const q of ['#toast', '#invite']) if (dlg.contains($(q))) document.body.append($(q)); });
async function busy(b, f) { b.disabled = true; try { await f(); } catch (e) { toast(e.message); beep(140, .3, 'sawtooth', 0, 80); } finally { b.disabled = false; } }
function nameSheet() {
  const old = S?.me?.name || ''; sheet('name', `<h2>${old ? 'Change your name' : 'Welcome in'}</h2><p>${old ? 'Your scores come with you.' : 'What does the family call you? You only have to do this once.'}</p><form><label>Your name<input type="text" name="n" maxlength="24" required autocomplete="nickname" value="${esc(old)}"></label><button class="btn red">${old ? 'Save' : 'Seat me'}</button></form>`); const f = $('form', dlg); f.elements.n.focus();
  f.onsubmit = e => { e.preventDefault(); const name = f.elements.n.value.trim(); if (name) busy($('.btn', f), async () => { await api('join', { name }); dlg.close(); toast(old ? `You’re ${S.me.name} now.` : `Welcome, ${S.me.name}. Your elf number is ${S.me.elf}.`); }); };
}
function pairSheet(k) {
  const d = PAIRS[k]; sheet('pair', `<h2>${d.name}</h2><p>${d.how}</p><h3>Who’s your partner?</h3><button class="btn red" data-any>Surprise me</button><ul class="folk"></ul><h3>Best teams</h3>${board(S.boards[k], S.best[k])}`); dlg.dataset.game = k; folk();
  const ask = (b, to) => busy(b, async () => { const j = await raw('invite', { game: k, to }); dlg.close(); openRoom(j.room); }); $('[data-any]', dlg).onclick = e => ask(e.target); $('.folk', dlg).onclick = e => { const b = e.target.closest('[data-p]'); if (b) ask(b, +b.dataset.p); };
}
function folk() {
  const l = S.players.filter(p => p.id !== S.me?.id).sort((a, b) => b.here - a.here || a.met - b.met || a.name.localeCompare(b.name)), html = l.length ? l.map(p => `<li><button data-p="${p.id}" class="${p.here ? 'here' : ''}" ${p.busy ? 'disabled' : ''}><i></i><span>${esc(p.name)}</span><small>${p.busy ? 'Playing now' : !p.here ? 'App closed. Go get them' : p.met ? 'Ready' : 'Ready, and new to you'}</small></button></li>`).join('') : '<li>You’re the first one here. Tap “Get people in” at the bottom of the menu.</li>';
  const el = $('.folk', dlg); if (el && el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
}
function huntSheet() { sheet('hunt', `<h2>${NAMES.hunt}</h2><p>Ask around. When you find someone who fits a square, get the story and their <b>elf number</b> (it’s at the top of their screen). Each person can sign twice. Squares are 5 points, and three in a row is 10 more.</p><div class="card"></div><p>Your elf number is <b>${S.me.elf}</b>. Give it to anyone who asks nicely.</p><h3>Best cards</h3>${board(S.boards.hunt, S.best.hunt || 0)}`); paintCard(); $('.card', dlg).onclick = e => { const b = e.target.closest('[data-sq]'); if (b) signSheet(+b.dataset.sq); }; }
function paintCard() { const el = $('.card', dlg), html = S.card.map((c, i) => `<button data-sq="${i}" class="${c.by ? 'got' : ''}">${c.by ? `<b>${esc(c.by)}</b>` : ''}${esc(c.find)}</button>`).join(''); if (el && el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } }
function signSheet(i) {
  const c = S.card[i]; sheet('sign', `<h2>Someone who ${esc(c.find)}</h2>${c.by ? `<p>Signed by <b>${esc(c.by)}</b>${c.note ? `: ${esc(c.note)}` : ''}. You can still swap in someone else.</p>` : '<p>Found them? Hand over the phone or type it yourself.</p>'}<form><label>Their elf number<input type="text" name="elf" inputmode="numeric" pattern="[0-9]{3}" maxlength="3" required autocomplete="off" placeholder="3 digits"></label><label>The story, in one line (optional)<input type="text" name="note" maxlength="120" autocomplete="off" placeholder="It was 1974 and the brakes were gone"></label><p>Stories go up on the menu for everyone, so ask first.</p><button class="btn red">Sign the square</button></form><button class="link" data-back>Back to the card</button>`);
  const f = $('form', dlg); f.onsubmit = e => { e.preventDefault(); busy($('.btn', f), async () => { const j = await api('sign', { square: i, elf: f.elements.elf.value, note: f.elements.note.value }); tune([523, 659, 784], .1); huntSheet(); toast(`Signed by ${j.by}.`); }); }; $('[data-back]', dlg).onclick = huntSheet;
}
function revueSheet() {
  sheet('revue', `<h2>${NAMES.revue}</h2><p>Four brothers. Eight beats. Dress them, choreograph them, and put on a show. The most claps wins.</p><button class="btn red" data-make>${S.dances.some(d => d.mine) ? 'Change your act' : 'Stage your act'}</button><h3>Now playing</h3>${S.dances.length ? S.dances.map(d => `<div class="act"><b>${esc(d.title)}</b><span>Staged by ${esc(d.by)}. ${d.claps} ${d.claps === 1 ? 'clap' : 'claps'}.</span><button class="btn" data-watch="${d.id}">Watch</button></div>`).join('') : '<p>The stage is empty.</p>'}`);
  $('[data-make]', dlg).onclick = () => { dlg.close(); stageShow(S.dances.find(d => d.mine) && !localStorage.lfDance ? S.dances.find(d => d.mine) : null, 'edit'); }; dlg.querySelectorAll('[data-watch]').forEach(b => { b.onclick = () => { const d = S.dances.find(d => d.id === +b.dataset.watch); dlg.close(); if (d) stageShow(d, 'watch'); }; });
}
$('#share').onclick = () => { sheet('share', `<h2>Get people in</h2><p>Scan it or type it in. No account, no app store.</p><img class="qr" src="/qr.svg" alt="QR code for this page"><p style="text-align:center"><b>${esc(location.host)}</b></p><button class="btn red">${navigator.share ? 'Send the link' : 'Copy the link'}</button>`); $('.btn', dlg).onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'The Low Family Christmas', url: location.origin }); else { await navigator.clipboard.writeText(location.origin); toast('Link copied.'); } } catch (e) { if (e.name !== 'AbortError') toast(`Copy this: ${location.host}`); } }; };
const paintSound = () => { $('#sound').textContent = soundOn() ? 'Sound on' : 'Sound off'; }; $('#sound').onclick = () => { setSound(!soundOn()); paintSound(); beep(660); }; paintSound();
$('#host').onclick = () => {
  const pin = sessionStorage.lfPin; if (!pin) { sheet('host', '<h2>Host controls</h2><form><label>Host code<input type="text" name="pin" required autocomplete="off" autocapitalize="none" spellcheck="false"></label><button class="btn red">Let me in</button></form>'); $('form', dlg).onsubmit = e => { e.preventDefault(); const p = e.target.elements.pin.value; busy($('.btn', dlg), async () => { await api('host', { pin: p, do: 'check' }); sessionStorage.lfPin = p; $('#host').click(); }); }; return; }
  const all = { ...Object.fromEntries([...COL_A.map(k => [k, PAIRS[k].name]), ...COL_B.map(k => [k, SOLO[k].name])]) }; sheet('host', `<h2>Host controls</h2><h3>Wipe a leaderboard</h3><select aria-label="Game">${Object.entries(all).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><button class="btn" data-wipe>Wipe it</button><h3>Remove a player</h3><ul class="folk">${S.players.map(p => `<li><button data-rm="${p.id}"><span>${esc(p.name)}</span><small>Remove</small></button></li>`).join('')}</ul>`);
  $('[data-wipe]', dlg).onclick = e => { const g = $('select', dlg).value; if (confirm(`Wipe every ${all[g]} score? This can’t be undone.`)) busy(e.target, async () => { await api('host', { pin, do: 'wipe', game: g }); toast('Wiped.'); }); };
  $('.folk', dlg).onclick = e => { const b = e.target.closest('[data-rm]'), p = b && S.players.find(p => p.id === +b.dataset.rm); if (p && confirm(`Remove ${p.name}, with all their scores and stories?`)) busy(b, async () => { await api('host', { pin, do: 'remove', id: p.id }); $('#host').click(); }); };
};
addEventListener('keydown', e => { if (e.key === 'Escape' && !dlg.open && !inRoom()) closeStage(); });
window.lfUp = true; if (/[?&]fresh=/.test(location.search)) history.replaceState(null, '', '/');
poll();
