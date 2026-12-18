// Player accounts: one private file per player. Passwords are kept only as salted scrypt hashes.
import { get, put, del } from '@vercel/blob';
import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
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
class Say extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const goodName = n => { if (typeof n !== 'string' || !/^[A-Za-z0-9_]{3,16}$/.test(n)) throw new Say(400, 'Use 3 to 16 letters, numbers or underscores for the player name.'); return n; };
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method !== 'POST' || !/^application\/json/.test(req.headers['content-type'] || '')) throw new Say(405, 'Not allowed.');
    const o = req.headers.origin; if (o && new URL(o).host !== req.headers.host) throw new Say(403, 'Not allowed.');
    const b = req.body || {}, out = (r, more = {}) => res.status(200).json({ name: r.name, save: r.save || null, ...more });
    if (b.do === 'signup') {
      const rec = { name: goodName(b.name), made: Date.now(), save: null }; setPass(rec, goodPass(b.password)); const code = newCode(rec);
      if (await read(rec.name)) throw new Say(409, 'That player name is taken.');
      try { await write(rec, { allowOverwrite: false }); } catch (e) { if (/exist/i.test(e?.message)) throw new Say(409, 'That player name is taken.'); throw e; }
      res.setHeader('Set-Cookie', cookie(rec)); return out(rec, { code });
    }
    if (b.do === 'signin') { const r = await prove(b.name, b.password); res.setHeader('Set-Cookie', cookie(r)); return out(r); }
    if (b.do === 'recover') { goodPass(b.password); const r = await prove(b.name, b.code, 'code'); setPass(r, b.password); const code = newCode(r); await write(r); res.setHeader('Set-Cookie', cookie(r)); return out(r, { code }); }
    if (b.do === 'me') { if (!session(req)) return res.status(200).json({ name: null }); return out(await mine(req)); }
    if (b.do === 'signout') { res.setHeader('Set-Cookie', cookie(null, 1)); return res.status(200).json({ name: null }); }
    if (b.do === 'save') {
      const t = JSON.stringify(b.save ?? null); if (!b.save || typeof b.save !== 'object' || Array.isArray(b.save) || t.length > 60000) throw new Say(400, 'That save could not be stored.');
      const r = await mine(req), h = ['caelum', 'sera'].includes(b.save.hero) ? b.save.hero : null; if (r.hero && h !== r.hero) throw new Say(409, 'This profile already has its heir.'); if (h) r.hero = h; r.save = b.save; r.savedAt = Date.now(); await write(r); return res.status(200).json({ name: r.name, savedAt: r.savedAt });
    }
    if (b.do === 'password') { goodPass(b.password); const s = await mine(req), r = await prove(s.name, b.old); setPass(r, b.password); await write(r); res.setHeader('Set-Cookie', cookie(r)); return res.status(200).json({ name: r.name }); }
    if (b.do === 'delete') { const s = await mine(req), r = await prove(s.name, b.password); await del(file(r.name)); res.setHeader('Set-Cookie', cookie(null, 1)); return res.status(200).json({ name: null }); }
    throw new Say(400, 'Unknown request.');
  } catch (e) { if (!(e instanceof Say)) console.error('account', e?.name, e?.message); res.status(e instanceof Say ? e.code : 500).json({ error: e instanceof Say ? e.message : 'The save service had a problem. Your progress is still on this device.' }); }
}
