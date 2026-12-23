import { timingSafeEqual, createHash } from 'node:crypto';
import { RUBRICS, validScores, results, arcade, validGameScore, GAME_MAX } from '../lib.js';

const URL_ = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_SANDWICHES = 150, MAX_PHOTO = 900_000, MAX_COMMENTS = 200;

class Oops extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function db(path, { method = 'GET', body, prefer } = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(prefer && { Prefer: prefer }) },
    body: body && JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`db ${r.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const sha = s => createHash('sha256').update(String(s)).digest();
const isHost = pin => !!process.env.HOST_PIN && timingSafeEqual(sha(text(pin, 60).toLowerCase()), sha(process.env.HOST_PIN));
const brackets = () => db('mw_brackets?order=id');
// The one they asked for, or else the newest one still being judged.
const choose = (all, id) => all.find(b => b.id === id) || all.findLast(b => b.phase === 'open') || all.at(-1);

async function sandwich(id) {
  if (!UUID.test(id || '')) throw new Oops(400, 'That is not a sandwich.');
  const [[s], all] = await Promise.all([db(`mw_sandwiches?id=eq.${id}&select=id,round,owner,photo_id`), brackets()]);
  const st = s && all.find(b => b.id === s.round);
  if (!st) throw new Oops(404, 'That sandwich is gone. Somebody ate it.');
  return { s, st };
}
const mustBeOpen = st => { if (st.phase !== 'open') throw new Oops(409, 'Judging is closed. The crumbs have settled.'); };

async function state(me, want) {
  const [all, top, own] = await Promise.all([brackets(), db('mw_top'), me ? db(`mw_scores?voter=eq.${me}&select=game,score`) : []]);
  const st = choose(all, want), sandwiches = await db(`mw_sandwiches?round=eq.${st.id}&order=created_at&select=id,name,maker,contents,photo_id,owner`);
  const ratings = sandwiches.length
    ? await db(`mw_ratings?select=sandwich_id,voter,${RUBRICS.join()},mw_sandwiches!inner(round)&mw_sandwiches.round=eq.${st.id}&limit=10000`)
    : [];
  // Oldest first, but if there are ever too many, it's the oldest that drop off.
  const said = sandwiches.length
    ? (await db(`mw_comments?select=id,sandwich_id,voter,body,mw_players(name),mw_sandwiches!inner(round)&mw_sandwiches.round=eq.${st.id}&order=at.desc&limit=1000`)).reverse()
    : [];
  const comments = {};
  for (const c of said) (comments[c.sandwich_id] ||= []).push({ id: c.id, name: c.mw_players.name, body: c.body, me: !!me && c.voter === me });
  const mine = {}, votes = {};
  for (const r of ratings) {
    votes[r.sandwich_id] = (votes[r.sandwich_id] || 0) + 1;
    if (me && r.voter === me) mine[r.sandwich_id] = Object.fromEntries(RUBRICS.map(k => [k, r[k]]));
  }
  const out = {
    round: st.id, name: st.name, phase: st.phase, brackets: all, mine,
    arcade: { ...arcade(top, me), best: Object.fromEntries(own.map(o => [o.game, o.score])) },
    judges: new Set(ratings.map(r => r.voter)).size,
    // Device ids are the only thing proving who you are, so they never leave the server.
    sandwiches: sandwiches.map(({ owner, ...s }, i) => ({ ...s, no: i + 1, votes: votes[s.id] || 0, comments: comments[s.id] || [], own: !!me && owner === me })),
  };
  // Scores stay secret until the host crowns a winner.
  if (st.phase === 'closed') {
    const voters = [...new Set(ratings.map(r => r.voter).concat(sandwiches.map(s => s.owner)))];
    const players = (await db('mw_players?eggs=gt.0&order=eggs.desc&limit=500')).filter(p => voters.includes(p.voter));
    out.results = results(sandwiches, ratings, players);
  }
  return out;
}

const actions = {
  async add(b, me, want) {
    const st = choose(await brackets(), want); mustBeOpen(st);
    const name = text(b.name, 60), maker = text(b.maker, 40), contents = text(b.contents, 240);
    if (!name || !maker) throw new Oops(400, 'A sandwich needs a name and a maker.');
    const all = await db(`mw_sandwiches?round=eq.${st.id}&select=id`);
    if (all.length >= MAX_SANDWICHES) throw new Oops(409, 'The deli case is full.');
    let photo_id = null;
    if (b.photo) {
      const data = typeof b.photo === 'string' && b.photo.startsWith('data:image/jpeg;base64,') ? b.photo.slice(23) : '';
      if (!data || data.length > MAX_PHOTO || !/^\/9j\/[A-Za-z0-9+/]+=*$/.test(data)) throw new Oops(400, 'That photo did not work. Try another one.');
      [{ id: photo_id }] = await db('mw_photos?select=id', { method: 'POST', body: { data }, prefer: 'return=representation' });
    }
    const [s] = await db('mw_sandwiches?select=id', { method: 'POST', body: { round: st.id, name, maker, contents, photo_id, owner: me }, prefer: 'return=representation' });
    return { id: s.id };
  },
  async rate(b, me) {
    if (!validScores(b.scores)) throw new Oops(400, 'Every score needs to be 1 to 10.');
    const { s, st } = await sandwich(b.id); mustBeOpen(st);
    const scores = Object.fromEntries(RUBRICS.map(k => [k, b.scores[k]]));
    await db('mw_ratings?on_conflict=sandwich_id,voter', { method: 'POST', body: { sandwich_id: s.id, voter: me, ...scores, updated_at: new Date().toISOString() }, prefer: 'resolution=merge-duplicates,return=minimal' });
  },
  async remove(b, me) {
    const { s, st } = await sandwich(b.id);
    if (!isHost(b.pin)) {
      if (s.owner !== me) throw new Oops(403, 'Only its maker or the host can pull a sandwich.');
      mustBeOpen(st);
    }
    await db(`mw_sandwiches?id=eq.${s.id}`, { method: 'DELETE' });
    if (s.photo_id) await db(`mw_photos?id=eq.${s.photo_id}`, { method: 'DELETE' });
  },
  // Open even after judging closes: arguing about the result is half the fun.
  async comment(b, me) {
    const body = text(b.body, 240), name = text(b.name, 40);
    if (!body) throw new Oops(400, 'Say something first.');
    if (!name) throw new Oops(400, 'What should we call you?');
    const { s } = await sandwich(b.id);
    if ((await db(`mw_comments?sandwich_id=eq.${s.id}&select=id`)).length >= MAX_COMMENTS) throw new Oops(409, 'This sandwich has heard enough.');
    await db('mw_players?on_conflict=voter', { method: 'POST', body: { voter: me, name }, prefer: 'resolution=merge-duplicates,return=minimal' });
    await db('mw_comments', { method: 'POST', body: { sandwich_id: s.id, voter: me, body }, prefer: 'return=minimal' });
  },
  async uncomment(b, me) {
    if (!UUID.test(b.id || '')) throw new Oops(400, 'No such comment.');
    const [c] = await db(`mw_comments?id=eq.${b.id}&select=id,voter`);
    if (!c) return;
    if (c.voter !== me && !isHost(b.pin)) throw new Oops(403, 'Only whoever wrote it or the host can delete a comment.');
    await db(`mw_comments?id=eq.${c.id}`, { method: 'DELETE' });
  },
  async player(b, me) {
    const name = text(b.name, 40), eggs = Math.max(0, Math.min(14, Math.trunc(Number(b.eggs)) || 0));
    if (!name) throw new Oops(400, 'What should we call you?');
    await db('mw_players?on_conflict=voter', { method: 'POST', body: { voter: me, name, eggs }, prefer: 'resolution=merge-duplicates,return=minimal' });
  },
  async score(b, me) {
    if (!validGameScore(b.game, b.score)) throw new Oops(400, 'That score does not add up.');
    const name = text(b.name, 40);
    if (!name) throw new Oops(400, 'What should we call you?');
    // Leaves the egg count alone: only the columns sent here are updated.
    await db('mw_players?on_conflict=voter', { method: 'POST', body: { voter: me, name }, prefer: 'resolution=merge-duplicates,return=minimal' });
    const row = { game: b.game, voter: me, score: b.score, at: new Date().toISOString() };
    await db('mw_scores?on_conflict=game,voter', { method: 'POST', body: row, prefer: 'resolution=ignore-duplicates,return=minimal' });
    await db(`mw_scores?game=eq.${b.game}&voter=eq.${me}&score=lt.${b.score}`, { method: 'PATCH', body: row });
  },
  async host(b, me, want) {
    if (!isHost(b.pin)) { await new Promise(r => setTimeout(r, 800)); throw new Oops(403, 'Wrong host code.'); }
    if (b.do === 'clearscores') {
      if (!Object.hasOwn(GAME_MAX, b.game)) throw new Oops(400, 'No such game.');
      return void await db(`mw_scores?game=eq.${b.game}`, { method: 'DELETE' });
    }
    const all = await brackets(), st = choose(all, want), name = text(b.name, 40);
    if (b.do === 'check') return;
    if (b.do === 'new') {
      const id = all.at(-1).id + 1;
      await db('mw_brackets', { method: 'POST', body: { id, name: name || `Bracket ${id}` }, prefer: 'return=minimal' });
      return { bracket: id };
    }
    if (b.do === 'drop') {
      if (all.length < 2) throw new Oops(409, 'You need at least one bracket.');
      if ((await db(`mw_sandwiches?round=eq.${st.id}&select=id&limit=1`)).length) throw new Oops(409, 'There are sandwiches in there. Remove them first.');
      return void await db(`mw_brackets?id=eq.${st.id}`, { method: 'DELETE' });
    }
    if (b.do === 'rename' && !name) throw new Oops(400, 'Give it a name.');
    const patch = { close: { phase: 'closed' }, reopen: { phase: 'open' }, rename: { name } }[b.do];
    if (!patch) throw new Oops(400, 'Unknown host action.');
    if (b.do === 'close' && !(await db(`mw_ratings?select=voter,mw_sandwiches!inner(round)&mw_sandwiches.round=eq.${st.id}&limit=1`)).length)
      throw new Oops(409, 'Nobody has rated anything yet.');
    await db(`mw_brackets?id=eq.${st.id}`, { method: 'PATCH', body: patch });
  },
};

export default async function handler(req, res) {
  try {
    const { action } = req.query;
    const id = String(req.headers['x-device'] || ''), me = UUID.test(id) ? id.toLowerCase() : null, want = Number(req.headers['x-bracket']) || 0;
    if (req.method === 'GET' && action === 'photo') {
      if (!UUID.test(req.query.id || '')) throw new Oops(400, 'No such photo.');
      const [p] = await db(`mw_photos?id=eq.${req.query.id}&select=data`);
      if (!p) throw new Oops(404, 'No such photo.');
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000');
      return res.status(200).send(Buffer.from(p.data, 'base64'));
    }
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET' && action === 'state') return res.status(200).json(await state(me, want));
    if (req.method !== 'POST' || !Object.hasOwn(actions, action)) throw new Oops(404, 'Nothing on the menu here.');
    if (!me) throw new Oops(400, 'Missing device id.');
    const out = await actions[action](req.body || {}, me, want);
    return res.status(200).json({ ok: true, ...out, state: await state(me, out?.bracket || want) });
  } catch (e) {
    if (!(e instanceof Oops)) console.error(e);
    return res.status(e.status || 500).json({ error: e instanceof Oops ? e.message : 'The kitchen is on fire. Try again in a second.' });
  }
}
