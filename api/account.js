// Player accounts: one private file per player. Passwords are kept only as salted scrypt hashes.
import { get, put, del } from '@vercel/blob';
import { scryptSync, randomBytes, randomInt, timingSafeEqual, createHmac } from 'node:crypto';
const key = () => createHmac('sha256', process.env.BLOB_READ_WRITE_TOKEN || '').update('gh-session-v1').digest();
const file = n => `accounts/${n.toLowerCase()}.json`;
const hash = (p, s) => scryptSync(p, s, 32).toString('hex');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const sign = s => createHmac('sha256', key()).update(s).digest('base64url');
const DAY = 864e5;
async function read(n) { const r = await get(file(n), { access: 'private', useCache: false }); return r && r.statusCode === 200 ? { rec: JSON.parse(await new Response(r.stream).text()), tag: r.blob.etag } : null; }
const write = (rec, opt = { allowOverwrite: true }) => put(file(rec.name), JSON.stringify(rec), { access: 'private', contentType: 'application/json', cacheControlMaxAge: 60, ...opt });
const cookie = (rec, gone) => { const b = Buffer.from(JSON.stringify({ n: rec?.name, v: rec?.sv, e: Date.now() + 60 * DAY })).toString('base64url'); return `gh=${gone ? '' : b + '.' + sign(b)}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${gone ? 0 : 60 * 86400}`; };
function session(req) { const m = /(?:^|;\s*)gh=([\w-]+)\.([\w-]+)/.exec(req.headers.cookie || ''); if (!m || !same(sign(m[1]), m[2])) return null; const s = JSON.parse(Buffer.from(m[1], 'base64url')); return s.e > Date.now() ? s : null; }
const shown = rec => { const s = rec.save?.v >= 4 ? rec.save.save : null, n = s?.named ? String(s.name || '').normalize('NFC').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim() : ''; return [...n].length >= 2 ? n : rec.name; }; // the name other players see
class Say extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const goodName = n => { if (typeof n !== 'string' || !/^[A-Za-z0-9_]{3,16}$/.test(n)) throw new Say(400, 'Use 3 to 16 letters, numbers or underscores for the sign-in name.'); return n; };
const goodPass = p => { if (typeof p !== 'string' || p.length < 8 || p.length > 100) throw new Say(400, 'The password needs at least 8 characters.'); return p; };
const setPass = (rec, p) => { rec.salt = randomBytes(16).toString('hex'); rec.hash = hash(p, rec.salt); rec.sv = (rec.sv || 0) + 1; };
const newCode = rec => { const c = randomBytes(8).toString('hex').toUpperCase().match(/.{4}/g).join('-'); rec.rsalt = randomBytes(16).toString('hex'); rec.rhash = hash(c, rec.rsalt); return c; };
async function prove(n, secret, kind) { // checks a password or recovery code, and slows guessing
  const a = await read(goodName(n)); if (!a) { hash('x', 'y'); throw new Say(401, 'That name and password do not match.'); }
  const r = a.rec; if (r.lock > Date.now()) throw new Say(429, 'Too many tries. Wait 10 minutes and try again.');
  const ok = kind === 'code' ? same(hash(String(secret || '').trim().toUpperCase(), r.rsalt), r.rhash) : same(hash(String(secret || ''), r.salt), r.hash);
  if (!ok) { r.fails = (r.fails || 0) + 1; if (r.fails >= 8) { r.lock = Date.now() + 6e5; r.fails = 0; } await write(r); throw new Say(401, kind === 'code' ? 'That recovery code is not right.' : 'That name and password do not match.'); }
  r.fails = 0; r.lock = 0; return r;
}
async function mine(req) { const s = session(req); if (!s) throw new Say(401, 'Please sign in.'); const a = await read(s.n); if (!a || a.rec.sv !== s.v) throw new Say(401, 'Please sign in again.'); return a.rec; }

// Friends and mail: every player has an Account ID, and one more private file that other players' requests and letters land in.
const load = async f => { const r = await get(f, { access: 'private', useCache: false }); return r && r.statusCode === 200 ? { v: JSON.parse(await new Response(r.stream).text()), tag: r.blob.etag } : null; };
const store = (f, v, opt) => put(f, JSON.stringify(v), { access: 'private', contentType: 'application/json', cacheControlMaxAge: 60, ...opt });
const idFile = id => `ids/${id}.json`, socFile = id => `social/${id}.json`, wait = ms => new Promise(r => setTimeout(r, ms));
async function change(f, fn, blank) { // read, change, write; starts over if someone else wrote in between
  for (let i = 0; i < 6; i++) {
    const a = await load(f), v = a ? a.v : blank && structuredClone(blank); if (!v) return null; const out = fn(v); if (out === false) return v;
    try { await store(f, v, a ? { allowOverwrite: true, ifMatch: a.tag } : { allowOverwrite: false }); return v; } catch (e) { if (!/precondition|exist|match|conflict/i.test(`${e?.name} ${e?.message}`) || i === 5) throw e; await wait(60 + Math.random() * 200 * (i + 1)); }
  }
}
const BLANK = { friends: [], in: [], out: [], blocked: [], mail: [], seen: 0, day: 0, sent: 0 };
async function withId(rec) { // gives every profile a permanent ID the first time it is needed
  for (let i = 0; !rec.id && i < 5; i++) {
    const id = String(randomInt(1e8, 1e9)); try { await store(idFile(id), { n: rec.name }, { allowOverwrite: false }); } catch (e) { if (/exist/i.test(e?.message)) continue; throw e; }
    const v = await change(file(rec.name), x => { if (x.id) return false; x.id = id; }); rec.id = v.id; if (rec.id !== id) await del(idFile(id));
  }
  return rec;
}
const soft = new Map(), limit = (k, n, ms) => { const t = Date.now(), a = (soft.get(k) || []).filter(x => t - x < ms); if (a.length >= n) throw new Say(429, 'That is a lot at once. Please wait a few minutes.'); a.push(t); soft.set(k, a); };
const cards = new Map();
async function card(f) { // what friends may see: account name, account level and first character. Nothing else leaves the account file
  const c = cards.get(f.id); if (c && Date.now() - c.t < 3e5) return c.v; const a = await read(f.n); let v = null;
  if (a && a.rec.id === f.id) { const s = a.rec.save?.v >= 4 ? a.rec.save.save : null, lead = String(s?.party?.[0] || ''); v = { id: f.id, name: shown(a.rec), lead: /^[a-z]{2,20}$/.test(lead) ? lead : '', level: s ? Math.max(1, Math.min(99, Number(s.al) | 0)) : 0, last: a.rec.savedAt || a.rec.made || 0 }; }
  cards.set(f.id, { t: Date.now(), v }); return v;
}
const has = (a, id) => a.some(x => x.id === id), drop = (o, k, id) => { o[k] = o[k].filter(x => x.id !== id); }, push = (o, m) => { o.mail = [{ m: randomBytes(6).toString('hex'), t: Date.now(), ...m }, ...o.mail].slice(0, 60); };
const MAX = 30;
async function social(b, me) {
  const id = me.id, my = socFile(id), my1 = shown(me), self = { id, n: me.name, s: my1, t: Date.now() }, to = String(b.id || '').replace(/\D/g, '');
  const find = async () => { if (!/^[1-9]\d{8}$/.test(to)) throw new Say(400, 'An Account ID has 9 digits.'); if (to === id) throw new Say(400, 'That is your own Account ID.'); const a = await load(idFile(to)); if (!a) throw new Say(404, 'No player has that Account ID.'); const o = await read(a.v.n); return { id: to, n: a.v.n, s: o ? shown(o.rec) : a.v.n, t: Date.now() }; }, nm = p => p.s || p.n;
  const pair = (mine, other) => { for (const [o, p] of [[mine, other]]) { drop(o, 'in', p.id); drop(o, 'out', p.id); if (!has(o.friends, p.id)) o.friends.push(p); } };
  let note = {};
  if (b.act === 'add') {
    limit(id + 'add', 12, 6e5); const p = await find(), a = (await load(my))?.v || BLANK; if (has(a.friends, to)) throw new Say(409, `${nm(p)} is already your friend.`); if (a.friends.length >= MAX) throw new Say(409, `You can have up to ${MAX} friends.`);
    if (has(a.in, to)) { b.act = 'answer'; b.yes = 1; } else {
      if (has(a.out, to)) throw new Say(409, `You have already asked ${nm(p)}.`); if (a.out.length >= 20) throw new Say(409, 'You have 20 requests waiting. Cancel one first.');
      await change(my, o => { drop(o, 'blocked', to); o.out.push(p); }, BLANK); await change(socFile(to), o => { if (has(o.blocked, id) || has(o.in, id) || has(o.friends, id) || o.in.length >= 40) return false; o.in.push(self); }, BLANK); note = { said: `Request sent to ${nm(p)}.` };
    }
  }
  if (b.act === 'answer') {
    const a = (await load(my))?.v || BLANK, p = a.in.find(x => x.id === to); if (!p) throw new Say(404, 'That request is no longer there.'); if (b.yes && a.friends.length >= MAX) throw new Say(409, `You can have up to ${MAX} friends.`);
    if (b.yes) { await change(socFile(to), o => { if (has(o.friends, id)) return false; if (!has(o.out, id)) throw new Say(410, 'That request was cancelled.'); if (o.friends.length >= MAX) throw new Say(409, `${nm(p)}'s friend list is full.`); pair(o, self); push(o, { k: 'sys', title: 'A new friend', text: `${my1} accepted your friend request. You can now write to each other.` }); }); await change(my, o => pair(o, { ...p, t: Date.now() })); note = { said: `You and ${nm(p)} are now friends.` }; }
    else { await change(my, o => drop(o, 'in', to)); await change(socFile(to), o => { if (!has(o.out, id)) return false; drop(o, 'out', id); }); }
  }
  if (b.act === 'cancel' || b.act === 'remove' || b.act === 'block') {
    if (!/^[1-9]\d{8}$/.test(to) || to === id) throw new Say(400, 'An Account ID has 9 digits.');
    await change(my, o => { const p = o.friends.concat(o.in, o.out).find(x => x.id === to); for (const k of ['friends', 'in', 'out']) drop(o, k, to); if (b.act === 'block' && p && !has(o.blocked, to)) { o.blocked = [...o.blocked, p].slice(-100); o.mail = o.mail.filter(m => m.f !== to); } }, BLANK);
    await change(socFile(to), o => { if (!has(o.friends, id) && !has(o.in, id) && !has(o.out, id)) return false; for (const k of ['friends', 'in', 'out']) drop(o, k, id); });
  }
  if (b.act === 'unblock') await change(my, o => drop(o, 'blocked', to), BLANK);
  if (b.act === 'write') {
    const t = String(b.text || '').replace(/[\u0000-\u0009\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim(); if (!t) throw new Say(400, 'Write something first.'); if (t.length > 400) throw new Say(400, 'A letter can have up to 400 characters.');
    limit(id + 'w', 6, 6e4); const day = Math.floor(Date.now() / DAY); let p = null;
    await change(my, o => { p = o.friends.find(x => x.id === to); if (!p) throw new Say(403, 'You can only write to friends.'); if (o.day !== day) { o.day = day; o.sent = 0; } if (o.sent >= 30) throw new Say(429, 'You have sent 30 letters today. Try again tomorrow.'); o.sent++; });
    if (!p) throw new Say(403, 'You can only write to friends.');
    const done = await change(socFile(to), o => { if (!has(o.friends, id)) throw new Say(403, `${nm(p)} is not on your friend list any more.`); push(o, { k: 'pal', f: id, n: my1, text: t }); }); if (!done) throw new Say(404, 'That profile no longer exists.'); note = { said: `Your letter is on its way to ${nm(p)}.` };
  }
  if (b.act === 'seen') await change(my, o => { if (!o.mail.some(m => m.t > o.seen)) return false; o.seen = Date.now(); });
  if (b.act === 'burn') await change(my, o => { o.mail = o.mail.filter(m => m.m !== b.m); });
  const o = (await load(my))?.v || BLANK, thin = a => a.map(x => ({ id: x.id, name: x.s || x.n, t: x.t }));
  return { id, friends: b.full ? (await Promise.all(o.friends.map(async f => (await card(f)) || { id: f.id, name: f.s || f.n, gone: 1 }))) : thin(o.friends), in: thin(o.in), out: thin(o.out), blocked: thin(o.blocked), mail: o.mail, seen: o.seen, full: b.full ? 1 : 0, ...note };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) throw new Say(405, 'Not allowed.');
    const o = req.headers.origin; if (o && new URL(o).host !== req.headers.host) throw new Say(403, 'Not allowed.');
    const b = req.body || {}, out = async (r, more = {}) => { await withId(r); return res.status(200).json({ name: r.name, id: r.id, save: r.save || null, ...more }); };
    if (b.do === 'signup') {
      const rec = { name: goodName(b.name), made: Date.now(), save: null }; setPass(rec, goodPass(b.password)); const code = newCode(rec);
      if (await read(rec.name)) throw new Say(409, 'That sign-in name is taken.');
      try { await write(rec, { allowOverwrite: false }); } catch (e) { if (/exist/i.test(e?.message)) throw new Say(409, 'That sign-in name is taken.'); throw e; }
      res.setHeader('Set-Cookie', cookie(rec)); return await out(rec, { code });
    }
    if (b.do === 'signin') { const r = await prove(b.name, b.password); res.setHeader('Set-Cookie', cookie(r)); return await out(r); }
    if (b.do === 'recover') { goodPass(b.password); const r = await prove(b.name, b.code, 'code'); setPass(r, b.password); const code = newCode(r); await write(r); res.setHeader('Set-Cookie', cookie(r)); return await out(r, { code }); }
    if (b.do === 'me') { if (!session(req)) return res.status(200).json({ name: null }); return await out(await mine(req)); }
    if (b.do === 'social') return res.status(200).json(await social(b, await withId(await mine(req))));
    if (b.do === 'signout') { res.setHeader('Set-Cookie', cookie(null, 1)); return res.status(200).json({ name: null }); }
    if (b.do === 'save') {
      const t = JSON.stringify(b.save ?? null); if (!b.save || typeof b.save !== 'object' || Array.isArray(b.save) || t.length > 60000) throw new Say(400, 'That save could not be stored.');
      const r = await mine(req), old = () => new Say(409, 'The game has been updated. Refresh the page to keep saving.'), v = await change(file(r.name), x => { if (x.save?.v >= 4 && !(b.save.v >= 4)) throw old(); x.save = b.save; x.savedAt = Date.now(); delete x.hero; }); return res.status(200).json({ name: v.name, savedAt: v.savedAt });
    }
    if (b.do === 'password') { goodPass(b.password); const s = await mine(req), r = await prove(s.name, b.old); setPass(r, b.password); await write(r); res.setHeader('Set-Cookie', cookie(r)); return res.status(200).json({ name: r.name }); }
    if (b.do === 'delete') { const s = await mine(req), r = await prove(s.name, b.password); if (r.id) { await del(socFile(r.id)); await del(idFile(r.id)); } await del(file(r.name)); res.setHeader('Set-Cookie', cookie(null, 1)); return res.status(200).json({ name: null }); }
    throw new Say(400, 'Unknown request.');
  } catch (e) { if (!(e instanceof Say)) console.error('account', e?.name, e?.message); res.status(e instanceof Say ? e.code : 500).json({ error: e instanceof Say ? e.message : 'The save service had a problem. Your progress is still on this device.' }); }
}
