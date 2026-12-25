import { timingSafeEqual, createHash, randomInt } from 'node:crypto';
import { SOLO } from '../public/solo.js';
import { PAIRS, PROMPTS, TOLD } from '../public/pairs.js';
import { boards } from '../lib.js';

const KEY = process.env.SUPABASE_SERVICE_KEY, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LEAD = 4000, INVITE_MS = 180e3, HERE_MS = 45e3; // countdown before a partner game, how long an invite lasts, how recently you count as here
class Oops extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function db(path, { method = 'GET', body, prefer } = {}) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, { method, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }) }, body: body && JSON.stringify(body) });
  const t = await r.text(); if (!r.ok) { const e = new Error(`db ${r.status}: ${t}`); e.code = r.status; throw e; }
  return t ? JSON.parse(t) : null;
}
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const sha = s => createHash('sha256').update(String(s)).digest();
const isHost = pin => !!process.env.HOST_PIN && timingSafeEqual(sha(text(pin, 60).toLowerCase()), sha(process.env.HOST_PIN));
const need = me => { if (!me) throw new Oops(401, 'Tell us your name first.'); return me; };
const seed = () => randomInt(1, 2 ** 31);
const live = r => r.status === 'invited' ? Date.now() - Date.parse(r.made) < INVITE_MS : r.status === 'playing' && Date.now() - Date.parse(r.started) < (PAIRS[r.game].secs + 90) * 1000;
const key = (a, b) => b ? [a, b].sort((x, y) => x - y).join('-') : String(a);

async function saveScore(game, a, b, score) {
  if (!(score > 0)) return;
  const who = key(a, b), row = { game, who, a, b: b || null, score, at: new Date().toISOString() };
  await db('low_scores?on_conflict=game,who', { method: 'POST', body: row, prefer: 'resolution=ignore-duplicates,return=minimal' });
  await db(`low_scores?game=eq.${game}&who=eq.${who}&score=lt.${score}`, { method: 'PATCH', body: row });
}
async function state(me) {
  const [players, scores, rooms, secrets, guessed, dances, claps] = await Promise.all([
    db('low_players?select=id,name,seen&order=name'), db('low_scores?select=game,a,b,score,at&order=score.desc,at&limit=3000'), db('low_rooms?select=id,game,a,b,status,made,started,score&order=made.desc&limit=2000'),
    db('low_secrets?select=id,player,prompt,text&order=at.desc&limit=300'), db('low_guesses?select=secret,fan,who&limit=5000'), db('low_dances?select=player,title,data&order=at.desc&limit=200'), db('low_claps?select=dance,fan&limit=5000')]);
  const name = Object.fromEntries(players.map(p => [p.id, p.name])), now = Date.now(), inRoom = new Set(rooms.filter(r => r.status === 'playing' && live(r)).flatMap(r => [r.a, r.b]));
  const met = {}, meet = (a, b) => { (met[a] ||= new Set()).add(b); (met[b] ||= new Set()).add(a); };
  for (const r of rooms) if (r.status === 'done') meet(r.a, r.b);
  const mine = me && rooms.find(r => (r.a === me.id || r.b === me.id) && live(r)), brief = r => ({ id: r.id, game: r.game, status: r.status, mine: r.a === me.id, with: name[r.a === me.id ? r.b : r.a] });
  const author = Object.fromEntries(secrets.map(s => [s.id, s.player])), guesses = guessed.filter(g => author[g.secret]).map(g => ({ ...g, author: author[g.secret], right: g.who === author[g.secret] }));
  return {
    me: me && { id: me.id, name: me.name, met: met[me.id]?.size || 0 },
    players: players.map(p => ({ id: p.id, name: p.name, here: now - Date.parse(p.seen) < HERE_MS, busy: inRoom.has(p.id), met: !!me && !!met[me.id]?.has(p.id) })),
    ...boards({ scores, guesses, claps, met, name, me: me?.id }),
    room: mine ? brief(mine) : null,
    // The author's name only leaves the server once you've guessed, or if it's yours.
    secrets: secrets.map(s => { const all = guesses.filter(g => g.secret === s.id), g = me && all.find(g => g.fan === me.id), mine = s.player === me?.id, open = mine || !!g; return { id: s.id, prompt: PROMPTS[s.prompt], text: s.text, mine, by: open ? name[s.player] : null, right: g ? g.right : null, guesses: all.length, fooled: open ? all.filter(g => !g.right).length : null }; }),
    dances: dances.map(d => ({ id: d.player, by: name[d.player], title: d.title, data: d.data, claps: claps.filter(c => c.dance === d.player).length, clapped: !!me && claps.some(c => c.dance === d.player && c.fan === me.id), mine: d.player === me?.id })).sort((a, b) => b.claps - a.claps),
  };
}
async function roomFor(id, me) {
  if (!UUID.test(id || '')) throw new Oops(400, 'No such game.');
  const [r] = await db(`low_rooms?id=eq.${id}`); if (!r || (r.a !== me.id && r.b !== me.id)) throw new Oops(404, 'That game is over.');
  return r;
}
// What both phones need to draw the game. The score is worked out here, from the moves, and saved once.
async function view(r, me) {
  const t = r.started ? Date.now() - Date.parse(r.started) : 0;
  if (r.status === 'playing') {
    const s = PAIRS[r.game].play(Number(r.seed), r.moves, t);
    if (s.over) { const won = await db(`low_rooms?id=eq.${r.id}&status=eq.playing`, { method: 'PATCH', body: { status: 'done', score: s.score }, prefer: 'return=representation' }); r = { ...r, status: 'done', score: s.score }; if (won.length) await saveScore(r.game, r.a, r.b, s.score); }
  }
  const other = r.a === me.id ? r.b : r.a, [p] = await db(`low_players?id=eq.${other}&select=name`);
  return { room: { id: r.id, game: r.game, seed: Number(r.seed), role: r.a === me.id ? 'a' : 'b', with: p?.name || 'Someone', status: r.status === 'invited' && !live(r) ? 'declined' : r.status, moves: r.moves, t, next: r.next, score: r.score } };
}
const startRoom = (game, a, b) => db('low_rooms', { method: 'POST', body: { game, a, b, seed: seed(), status: 'playing', started: new Date(Date.now() + LEAD).toISOString() }, prefer: 'return=representation' });

const actions = {
  async join(b, me, device) {
    const name = text(b.name, 24); if (!name) throw new Oops(400, 'What should we call you?');
    if ((await db(`low_players?name=ilike.${encodeURIComponent(name.replace(/[*%_\\,()"]/g, '?'))}&select=id`)).some(p => p.id !== me?.id)) throw new Oops(409, `There’s already a ${name} here. Add an initial?`);
    if (me) { await db(`low_players?id=eq.${me.id}`, { method: 'PATCH', body: { name } }); return; }
    for (let i = 0; i < 8; i++) try { await db('low_players', { method: 'POST', body: { device, name, elf: randomInt(100, 1000) }, prefer: 'return=minimal' }); return; } catch (e) { if (e.code !== 409) throw e; }
    throw new Error('no elf number free');
  },
  async score(b, me) {
    need(me); if (!Object.hasOwn(SOLO, b.game) || !Number.isInteger(b.score) || b.score < 1 || b.score > SOLO[b.game].max) throw new Oops(400, 'That score doesn’t add up.');
    await saveScore(b.game, me.id, null, b.score);
  },
  async invite(b, me) {
    need(me); if (!Object.hasOwn(PAIRS, b.game)) throw new Oops(400, 'No such game.');
    const [players, rooms] = await Promise.all([db('low_players?select=id,name,seen'), db('low_rooms?select=id,game,a,b,status,made,started&order=made.desc&limit=2000')]);
    const on = rooms.filter(live), busy = id => on.some(r => r.a === id || r.b === id);
    if (busy(me.id)) throw new Oops(409, 'You already have a game or an invite going.');
    let to = players.find(p => p.id === b.to && p.id !== me.id);
    if (!to) {
      const here = players.filter(p => p.id !== me.id && !busy(p.id) && Date.now() - Date.parse(p.seen) < HERE_MS); if (!here.length) throw new Oops(409, 'Nobody else has the app open right now. Go get someone.');
      const times = p => rooms.filter(r => r.status === 'done' && [r.a, r.b].includes(p.id) && [r.a, r.b].includes(me.id)).length; const least = Math.min(...here.map(times)), pool = here.filter(p => times(p) === least); to = pool[randomInt(pool.length)];
    }
    if (busy(to.id)) throw new Oops(409, `${to.name} is in the middle of something. Try someone else.`);
    const [r] = await db('low_rooms', { method: 'POST', body: { game: b.game, a: me.id, b: to.id, seed: seed() }, prefer: 'return=representation' });
    return view(r, me);
  },
  async answer(b, me) {
    need(me); const r = await roomFor(b.id, me); if (r.status !== 'invited') return view(r, me); if (!live(r)) throw new Oops(410, 'That invite ran out. Send a new one.');
    if (b.yes && r.b !== me.id) throw new Oops(403, 'They have to say yes.');
    const [n] = await db(`low_rooms?id=eq.${r.id}&status=eq.invited`, { method: 'PATCH', body: b.yes ? { status: 'playing', started: new Date(Date.now() + LEAD).toISOString() } : { status: 'declined' }, prefer: 'return=representation' });
    return view(n || await roomFor(r.id, me), me);
  },
  async room(b, me) { need(me); return view(await roomFor(b.id, me), me); },
  async move(b, me) {
    need(me); let r = await roomFor(b.id, me); const ms = (Array.isArray(b.ms) ? b.ms : []).slice(0, 20).map(m => Object.fromEntries(['i', 'g', 'n', 'q', 'skip'].filter(k => Number.isFinite(m?.[k])).map(k => [k, m[k]])));
    if (r.status === 'playing' && ms.length && Date.now() >= Date.parse(r.started)) [r] = [...await db('rpc/low_move', { method: 'POST', body: { room: r.id, who: r.a === me.id ? 'a' : 'b', ms } }), r];
    return view(r, me);
  },
  async leave(b, me) { need(me); const r = await roomFor(b.id, me); await db(`low_rooms?id=eq.${r.id}&status=in.(invited,playing)`, { method: 'PATCH', body: { status: 'left' } }); },
  // Same partner, jobs swapped. If you both tap it, the second one joins the first.
  async again(b, me) {
    need(me); const r = await roomFor(b.id, me); if (r.status !== 'done') throw new Oops(409, 'Finish this one first.');
    if (!r.next) { const [n] = await startRoom(r.game, r.b, r.a); const won = await db(`low_rooms?id=eq.${r.id}&next=is.null`, { method: 'PATCH', body: { next: n.id }, prefer: 'return=representation' }); if (won.length) return view(n, me); await db(`low_rooms?id=eq.${n.id}`, { method: 'DELETE' }); }
    return view(await roomFor((await roomFor(r.id, me)).next, me), me);
  },
  async tell(b, me) {
    need(me); const t = text(b.text, 160); if (!t) throw new Oops(400, 'You have to actually tell us.'); if (!Number.isInteger(b.prompt) || !PROMPTS[b.prompt]) throw new Oops(400, 'Pick what it’s about first.');
    if ((await db(`low_secrets?player=eq.${me.id}&select=id`)).length >= TOLD.max) throw new Oops(409, `That’s ${TOLD.max} secrets already. Take one down first.`);
    await db('low_secrets', { method: 'POST', body: { player: me.id, prompt: b.prompt, text: t }, prefer: 'return=minimal' });
  },
  async untell(b, me) { need(me); if (!UUID.test(b.id || '')) throw new Oops(400, 'No such secret.'); await db(`low_secrets?id=eq.${b.id}&player=eq.${me.id}`, { method: 'DELETE' }); },
  // One guess each, and it counts.
  async guess(b, me) {
    need(me); if (!UUID.test(b.id || '') || !Number.isInteger(b.who)) throw new Oops(400, 'Pick somebody.');
    const [[s], players] = await Promise.all([db(`low_secrets?id=eq.${b.id}&select=player`), db('low_players?select=id')]); if (!s) throw new Oops(404, 'That secret was taken back.');
    if (s.player === me.id) throw new Oops(400, 'That one’s yours. Act natural.'); if (players.length < 3) throw new Oops(409, 'Wait until a few more people are in. It’s too easy right now.');
    if (b.who === me.id || !players.some(p => p.id === b.who)) throw new Oops(400, 'Pick somebody else.');
    if (!(await db('low_guesses?on_conflict=secret,fan', { method: 'POST', body: { secret: b.id, fan: me.id, who: b.who }, prefer: 'resolution=ignore-duplicates,return=representation' })).length) throw new Oops(409, 'You already guessed that one.');
  },
  async dance(b, me) {
    need(me); const title = text(b.title, 40), d = b.data; if (!title) throw new Oops(400, 'Every act needs a name.');
    const int = (v, max) => Number.isInteger(v) && v >= 0 && v < max; if (!d || !Array.isArray(d.men) || d.men.length !== 4 || !d.men.every(m => Array.isArray(m) && m.length === 4 && m.every(v => int(v, 8))) || !Array.isArray(d.moves) || d.moves.length !== 8 || !d.moves.every(v => int(v, 12)) || !int(d.style, 3)) throw new Oops(400, 'That dance fell apart. Try again.');
    await db('low_dances?on_conflict=player', { method: 'POST', body: { player: me.id, title, data: { men: d.men, moves: d.moves, style: d.style }, at: new Date().toISOString() }, prefer: 'resolution=merge-duplicates,return=minimal' });
  },
  async clap(b, me) {
    need(me); if (!Number.isInteger(b.id) || b.id === me.id) throw new Oops(400, 'You can’t clap for yourself. We checked.'); if (!(await db(`low_dances?player=eq.${b.id}&select=player`)).length) throw new Oops(404, 'That act left the stage.');
    await db('low_claps?on_conflict=dance,fan', { method: 'POST', body: { dance: b.id, fan: me.id }, prefer: 'resolution=ignore-duplicates,return=minimal' });
  },
  async host(b) {
    if (!isHost(b.pin)) { await new Promise(r => setTimeout(r, 800)); throw new Oops(403, 'Wrong host code.'); }
    if (b.do === 'remove' && Number.isInteger(b.id)) await db(`low_players?id=eq.${b.id}`, { method: 'DELETE' });
    else if (b.do === 'wipe' && (Object.hasOwn(SOLO, b.game) || Object.hasOwn(PAIRS, b.game))) await db(`low_scores?game=eq.${b.game}`, { method: 'DELETE' });
    else if (b.do !== 'check') throw new Oops(400, 'Unknown host action.');
  },
};

export default async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 'no-store'); const { action } = req.query, device = String(req.headers['x-device'] || '').toLowerCase();
    let me = UUID.test(device) ? (await db(`low_players?device=eq.${device}`))[0] : null;
    if (me && Date.now() - Date.parse(me.seen) > 15e3) await db(`low_players?id=eq.${me.id}`, { method: 'PATCH', body: { seen: new Date().toISOString() } });
    if (req.method === 'GET' && action === 'state') return res.status(200).json(await state(me));
    if (req.method !== 'POST' || !Object.hasOwn(actions, action)) throw new Oops(404, 'Not on the menu.');
    if (!UUID.test(device)) throw new Oops(400, 'Missing device id.');
    const out = await actions[action](req.body || {}, me, device); if (out?.room) return res.status(200).json(out); // partner games poll often, so keep it light
    if (action === 'join') [me] = await db(`low_players?device=eq.${device}`);
    return res.status(200).json({ ...out, state: await state(me) });
  } catch (e) { if (!(e instanceof Oops)) console.error(e); return res.status(e.status || 500).json({ error: e instanceof Oops ? e.message : 'The kitchen is backed up. Try again in a second.' }); }
}
