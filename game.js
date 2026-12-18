// Engine: saves, story player, battles, house, art workshop.
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let SPEED = 1;
const wait = ms => new Promise(r => SPEED ? setTimeout(r, ms * SPEED) : r());
const still = matchMedia('(prefers-reduced-motion:reduce)').matches; let calm = still;
const KEY = 'greater-heavens-2', HEIRS = ['caelum', 'sera'];
const SET = { vol: 70, speed: 2, fx: 1, music: 60, mon: 1 }; try { const o = JSON.parse(localStorage.getItem('greater-heavens-settings')); for (const k in SET) if (Number.isFinite(o?.[k])) SET[k] = o[k]; } catch { }
const applySet = () => { calm = still || !SET.fx; document.documentElement.classList.toggle('still', calm); }, keepSet = () => { applySet(); try { localStorage.setItem('greater-heavens-settings', JSON.stringify(SET)); } catch { } };
let S = null, B = null, muted = false, hist = [], P = { v: 3, saves: {}, hero: null, user: null }, dirty = 0, lastCloud = 0;

const fresh = (hero, name) => ({ v: 3, hero, name, i: 0, act: 1, gold: 0, light: 0, iron: 0, ren: 0, might: 0, roster: [hero], party: [hero], lv: {}, tal: {}, wlv: {}, items: { elixir: 1, starwater: 0, phial: 1 }, weapons: ['rust'], equip: { [hero]: 'rust' }, learned: {}, rooms: { forge: 0, infirmary: 0, walls: 0, observatory: 0 }, flags: {}, asked: {}, goal: '', bg: 'heavens', right: null, done: 0, at: 0, got: [], xp: 0, far: 0, al: 1, side: [] });
function tidy(o) { // saves come from storage, so check every field before use
  if (!o || typeof o !== 'object' || !HEIRS.includes(o.hero)) return null;
  const f = fresh(o.hero, String(o.name || '').slice(0, 16) || CHARS[o.hero].n.split(' ')[0]), int = (x, m, d = 0) => Number.isFinite(x) ? Math.max(0, Math.min(m, Math.floor(x))) : d, list = (a, ok) => Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && ok(x)))] : [], map = (m, ok, v) => Object.fromEntries(Object.entries(m && typeof m === 'object' ? m : {}).filter(([k]) => ok(k)).map(([k, x]) => [k, v(x, k)]));
  const hero = h => Object.hasOwn(CHARS, h) && CHARS[h].play && (h === o.hero || !HEIRS.includes(h)), wpn = w => Object.hasOwn(WEAPONS, w);
  f.i = int(o.i, STORY.length - 1); f.act = int(o.act, 3, 1) || 1; f.got = list(o.got, k => /^[\w-]{1,30}$/.test(k)).slice(-200); for (const k of ['gold', 'light', 'iron']) f[k] = int(o[k], 99999); f.ren = Number.isFinite(o.ren) ? Math.max(-9, Math.min(99, o.ren | 0)) : 0; f.might = int(o.might, 9); f.done = o.done ? 1 : 0; f.at = int(o.at, 9e15);
  f.roster = [o.hero, ...list(o.roster, h => hero(h) && h !== o.hero)]; f.party = [o.hero, ...list(o.party, h => f.roster.includes(h) && h !== o.hero)].slice(0, 3);
  f.lv = map(o.lv, hero, x => int(x, 15, 1) || 1); f.tal = map(o.tal, hero, t => map(t, k => TAL.includes(+k), x => x ? 1 : 0)); f.weapons = list(o.weapons, wpn); if (!f.weapons.length) f.weapons = ['rust']; f.wlv = map(o.wlv, wpn, x => int(x, 5));
  f.equip = map(o.equip, hero, (w, h) => wpn(w) && f.weapons.includes(w) && (WEAPONS[w].o === h || (WEAPONS[w].o === 'mc' && h === o.hero)) ? w : null); f.learned = map(o.learned, hero, a => list(a, c => Object.hasOwn(CARDS, c)));
  f.items = { ...f.items, ...map(o.items, k => Object.hasOwn(ITEMS, k), x => int(x, 99)) }; f.rooms = { ...f.rooms, ...map(o.rooms, k => Object.hasOwn(ROOMS, k), x => int(x, 2)) }; f.flags = map(o.flags, k => /^\w{1,20}$/.test(k), x => x ? 1 : 0);
  f.asked = map(o.asked, k => /^\w{1,20}$/.test(k), a => Array.isArray(a) ? a.filter(Number.isInteger).slice(0, 9) : []); f.goal = String(o.goal || '').slice(0, 90); f.bg = Object.hasOwn(PLACES, o.bg) ? o.bg : 'heavens'; f.right = typeof o.right === 'string' && Object.hasOwn(CHARS, o.right) ? o.right : null;
  f.xp = int(o.xp, 999999); f.side = list(o.side, k => Object.hasOwn(SIDE, k)); f.far = int(o.far, STORY.length - 1, f.weapons.includes('dawnfall') ? STORY.findIndex(n => n[0] === 'give') + 1 : 0); f.far = farOf(f); f.al = int(o.al, 99) || acc(f).l; return f;
}
const tidyAll = p => { const o = { v: 3, saves: {}, hero: null, user: typeof p?.user === 'string' ? p.user : null }; for (const h of HEIRS) { const t = tidy(p?.saves?.[h]); if (t && t.hero === h) o.saves[h] = t; } const k = Object.keys(o.saves); o.hero = k.length === 1 ? k[0] : o.saves[p?.hero] ? p.hero : null; if (o.hero) o.saves = { [o.hero]: o.saves[o.hero] }; return o; };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
const save = () => { grow(S); S.at = Date.now(); P.saves[S.hero] = S; P.hero = S.hero; dirty = 1; if (SPEED) persist(); if (Date.now() - lastCloud > 24e4) cloud(); };
function loadLocal() {
  try { P = tidyAll(JSON.parse(localStorage.getItem(KEY))); } catch { }
  try { const o = JSON.parse(localStorage.getItem('greater-heavens-1')); if (o && !Object.keys(P.saves).length) { const t = tidy({ ...o, i: 0, act: 1, roster: [], party: [], flags: {}, right: null, done: 0, light: 120, bg: 'heavens' }); if (t) { P.saves[t.hero] = t; P.hero = t.hero; persist(); setTimeout(() => toast('Chapter I has a new story. You keep your weapons and skills.'), 800); } } localStorage.removeItem('greater-heavens-1'); } catch { }
}
const other = () => S.hero === 'caelum' ? 'sera' : 'caelum', twin = () => CHARS[other()].n.split(' ')[0];
const fill = t => { const f = other() === 'sera', m = { N: S.name, T: twin(), the: f ? 'she' : 'he', The: f ? 'She' : 'He', thim: f ? 'her' : 'him', this: f ? 'her' : 'his' }; return t.replace(/\{(\w+)\}/g, (a, k) => m[k] ?? a); };
const who = id => id === 'mc' ? S.hero : id === 'twin' ? other() : id;
const nameOf = id => id[0] === '@' ? id.slice(1) : id === S?.hero ? S.name : CHARS[id].n, first = id => nameOf(id).split(' ')[0];
const owns = (card, h) => CARDS[card].o === h || (CARDS[card].o === 'mc' && HEIRS.includes(h));
const wOwner = (w, h) => WEAPONS[w].o === h || (WEAPONS[w].o === 'mc' && h === S.hero);
const level = h => S.lv[h] || 1;
const wStat = (w, k) => { const b = WEAPONS[w]?.s[k] || 0, l = S.wlv[w] || 0; return b ? b + (k === 'dmg' ? l : Math.ceil(b * .25) * l) : 0; };
const stat = (h, k) => { const l = level(h); let v = wStat(S.equip[h], k) + (k === 'hp' ? (l - 1) * 3 : ['dmg', 'wp', 'heal'].includes(k) ? Math.floor((l - 1) / 3) : 0); TAL.forEach((t, i) => { const c = S.tal[h]?.[t]; if (l >= t && c != null) v += TALENTS[h][i][c][1][k] || 0; }); return v; };
const maxHp = h => CHARS[h].hp + stat(h, 'hp') + S.rooms.infirmary * 6;
const total = k => S.party.reduce((a, h) => a + stat(h, k), 0);
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };

/* sound */
let AC;
function snd(k) {
  if (muted || !SPEED || !SET.vol) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, tone = (f, d, type = 'sine', g = .09, to = f, at = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + d); a.gain.setValueAtTime(g * SET.vol / 70, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(a).connect(AC.destination); o.start(t + at); o.stop(t + at + d); };
    ({ slash: () => tone(900, .18, 'sawtooth', .05, 160), steel: () => { tone(1400, .25, 'square', .03, 700); tone(160, .2, 'triangle', .12, 60); }, shield: () => { tone(330, .5, 'triangle', .1); tone(495, .5, 'sine', .07); }, clock: () => [0, .12, .24].forEach(a => tone(1250, .06, 'square', .03, 1000, a)), stars: () => { [880, 1174, 1568].forEach((f, i) => tone(f, .4, 'sine', .06, f / 2, i * .08)); tone(110, .5, 'triangle', .14, 40, .25); }, lances: () => [700, 900, 1100, 1300].forEach((f, i) => tone(f, .2, 'triangle', .06, 200, i * .06)), heal: () => [523, 659, 784].forEach((f, i) => tone(f, .5, 'sine', .07, f, i * .1)), needle: () => [0, .07, .14].forEach(a => tone(2000, .08, 'triangle', .05, 900, a)), fire: () => { tone(220, .5, 'sawtooth', .06, 50); tone(90, .5, 'triangle', .12, 40); }, claw: () => { tone(200, .22, 'sawtooth', .07, 60); }, shadow: () => tone(140, .7, 'sawtooth', .05, 45), ult: () => { [262, 392, 523, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', .07, f, i * .12)); tone(60, 1.6, 'sawtooth', .08, 30, .6); }, click: () => tone(600, .05, 'sine', .03) })[k]?.();
  } catch { }
}

/* effects canvas */
const cv = $('#fx'), cx = cv.getContext('2d'); let PT = [], Q = [], run = 0, last = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
const mid = el => { if (!el) return [innerWidth / 2, innerHeight / 2]; const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
const part = (x, y, n, o) => { for (let i = 0; i < n; i++) { const a = o.a ?? Math.random() * 7, s = (o.s || 200) * (.3 + Math.random()); PT.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a + (o.a != null ? (Math.random() - .5) * .8 : 0)) * s, vy: Math.sin(a + (o.a != null ? (Math.random() - .5) * .8 : 0)) * s, g: o.g || 0, l: 0, m: (o.m || .8) * (.5 + Math.random() * .7), r: (o.r || 4) * (.5 + Math.random()), c: pick(o.c), k: o.k }); } };
const shape = (m, d) => Q.push({ l: 0, m, d });
function tick(t) {
  const dt = Math.max(0, Math.min(.04, (t - last) / 1000 || .016)); last = t; cx.clearRect(0, 0, innerWidth, innerHeight); cx.globalCompositeOperation = 'lighter';
  Q = Q.filter(q => (q.l += dt) < q.m); for (const q of Q) { cx.save(); q.d(q.l / q.m, cx); cx.restore(); }
  PT = PT.filter(p => (p.l += dt) < p.m);
  for (const p of PT) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; const f = 1 - p.l / p.m; cx.globalAlpha = f; cx.fillStyle = p.c; cx.beginPath(); if (p.k === 'star') { const r = p.r * 2; cx.moveTo(p.x, p.y - r); cx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y + r); cx.quadraticCurveTo(p.x, p.y, p.x - r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); } else cx.arc(p.x, p.y, p.r * f + .4, 0, 7); cx.fill(); }
  cx.globalAlpha = 1; if (PT.length || Q.length) requestAnimationFrame(tick); else { run = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
}
const go = () => { if (!run) { run = 1; last = performance.now(); requestAnimationFrame(tick); } };
const SKY = ['#e6faff', '#8fd8ee', '#5fc3e6'], FIRE = ['#ffd98a', '#ff8a35', '#e0442a'], GOLD = ['#fff0c8', '#dcb76e', '#8fd8ee'], LEAF = ['#e4ffee', '#7fcf9d', '#dcb76e'], DARK = ['#b06cff', '#6a2fb0', '#e0c2ff'];
async function fx(k, tgt, src) { // tgt: elements
  if (!SPEED) return; snd(k);
  if (calm) return wait(150);
  const els = tgt.filter(Boolean);
  for (const el of els) {
    const [x, y, w = 160, h = 200] = mid(el), [sx, sy] = mid(src);
    const cut = (c, a, off, wd) => shape(.38, (t, g) => { g.translate(x, y); g.rotate(a); const L = Math.max(w, 150) * 1.1; g.globalAlpha = 1 - t * t; g.fillStyle = c; const e = Math.min(1, t * 3); g.beginPath(); g.moveTo(-L, off); g.quadraticCurveTo(0, off - 60 - wd, -L + 2 * L * e, off); g.quadraticCurveTo(0, off - 60 + wd, -L, off); g.fill(); });
    if (k === 'slash') { cut('#8fd8ee', -.6, 30, 24); cut('#fff', -.6, 30, 9); setTimeout(() => { cut('#8fd8ee', .7, 30, 18); go(); }, 110); part(x, y, 34, { c: SKY, s: 330, k: 'star' }); }
    if (k === 'steel') { cut('#ffd98a', .5, 20, 26); cut('#fff', .5, 20, 10); part(x, y, 46, { c: ['#fff', '#ffd98a', '#c9d3dc'], s: 460, g: 800, r: 3 }); }
    if (k === 'claw') [-34, 0, 34].forEach(o => { cut('#ff4d5e', -.8, 30 + o, 12); cut('#fff', -.8, 30 + o, 3); });
    if (k === 'claw') part(x, y, 26, { c: ['#ff4d5e', '#ffb0a8'], s: 300 });
    if (k === 'stars') for (let i = 0; i < 6; i++) setTimeout(() => { const tx = x + (Math.random() - .5) * w * .7, ty = y + (Math.random() - .3) * h * .5; shape(.34, (t, g) => { const px = tx + (1 - t) * 420, py = ty - (1 - t) * 620, gr = g.createLinearGradient(px, py, px + 150, py - 220); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#8fd8ee'); gr.addColorStop(1, '#8fd8ee00'); g.strokeStyle = gr; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 150, py - 220); g.stroke(); }); setTimeout(() => { part(tx, ty, 22, { c: SKY, s: 380, k: 'star', r: 5 }); ring(tx, ty, 90, '#8fd8ee'); go(); }, 330); go(); }, i * 85);
    if (k === 'lances') for (let i = 0; i < 5; i++) setTimeout(() => { const tx = x + (i - 2) * w * .2, ty = y + h * .2; shape(.55, (t, g) => { const e = Math.min(1, t * 2.6), py = ty - (1 - e) * 600; g.globalAlpha = t > .6 ? (1 - t) * 2.5 : 1; g.fillStyle = '#8fd8ee'; g.beginPath(); g.moveTo(tx, py); g.lineTo(tx + 13, py - 90); g.lineTo(tx, py - 230); g.lineTo(tx - 13, py - 90); g.fill(); g.fillStyle = '#fff'; g.fillRect(tx - 2, py - 200, 4, 180); }); setTimeout(() => { part(tx, ty, 14, { c: SKY, s: 280, a: -1.57 }); go(); }, 210); go(); }, i * 65);
    if (k === 'shield') shape(.95, (t, g) => { const e = 1 - (1 - t) ** 3, R = Math.max(w, 120) * .75; g.translate(x, y); g.globalAlpha = (1 - t) * .95; g.strokeStyle = '#dcb76e'; g.lineWidth = 7 * (1 - t) + 2; for (const q of [1, .78]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI * 2 / 7 - 1.57 + t * q; g.lineTo(Math.cos(a) * R * e * q, Math.sin(a) * R * e * q); } g.stroke(); } g.fillStyle = '#8fd8ee33'; g.beginPath(); g.arc(0, 0, R * e, 0, 7); g.fill(); });
    if (k === 'shield') part(x, y, 18, { c: GOLD, s: 160, k: 'star' });
    if (k === 'heal') { part(x, y + h * .35, 36, { c: LEAF, s: 170, a: -1.57, w, m: 1.2, k: 'star' }); shape(.9, (t, g) => { g.globalAlpha = (1 - t) * .5; const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, '#7fcf9d00'); gr.addColorStop(1, '#bfffd8'); g.fillStyle = gr; g.fillRect(x - w / 2, y - h / 2, w, h); }); }
    if (k === 'clock' || k === 'ult') dial(x, y, k === 'ult' ? Math.min(innerWidth, innerHeight) * .42 : 100, k === 'ult' ? 1.5 : .9);
    if (k === 'needle') for (let i = 0; i < 4; i++) setTimeout(() => { const o = (i - 1.5) * 26; shape(.26, (t, g) => { const px = sx + (x - sx) * t, py = sy + (y + o - sy) * t, a = Math.atan2(y + o - sy, x - sx); g.strokeStyle = '#f4fbff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(a) * 85, py - Math.sin(a) * 85); g.stroke(); }); setTimeout(() => { part(x, y + o, 10, { c: ['#fff', '#b9e6c9'], s: 260 }); go(); }, 250); go(); }, i * 60);
    if (k === 'fire') { shape(.3, (t, g) => { const px = sx + (x - sx) * t, py = sy + (y - sy) * t - Math.sin(t * 3.14) * 90; g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(px, py, 17, 0, 7); g.fill(); part(px, py, 3, { c: FIRE, s: 60, m: .5, r: 7 }); }); setTimeout(() => { part(x, y, 46, { c: FIRE, s: 330, r: 10, m: .8 }); part(x, y + h * .25, 40, { c: FIRE, s: 260, a: -1.57, w, r: 11, m: 1 }); ring(x, y, 130, '#ff8a35'); go(); }, 290); }
    if (k === 'shadow') { shape(.8, (t, g) => { g.translate(x, y); g.globalAlpha = 1 - t; g.strokeStyle = '#b06cff'; for (let i = 0; i < 7; i++) { g.rotate(.9); g.lineWidth = 8 * (1 - t); g.beginPath(); g.arc(50 * (1 - t), 0, 110 * (1 - t) + 14, t * 4, t * 4 + 1.9); g.stroke(); } }); part(x, y, 40, { c: DARK, s: 280, m: 1 }); }
  }
  go();
  if (k === 'ult') { const [x, y] = mid(els[0]); await wait(700); shape(.5, (t, g) => { g.globalAlpha = (1 - t) * .9; g.fillStyle = '#d4f5ff'; g.fillRect(0, 0, innerWidth, innerHeight); }); part(x, y, 130, { c: SKY, s: 900, k: 'star', r: 8, m: 1.2 }); shake(app); go(); }
  return wait(({ stars: 640, lances: 480, needle: 430, fire: 400, ult: 400, heal: 380, shadow: 420 })[k] || 260);
}
const ring = (x, y, R, c) => shape(.45, (t, g) => { g.globalAlpha = 1 - t; g.strokeStyle = c; g.lineWidth = 9 * (1 - t); g.beginPath(); g.ellipse(x, y, R * t, R * t * .7, 0, 0, 7); g.stroke(); });
const dial = (x, y, R, m) => shape(m, (t, g) => { const e = Math.min(1, t * 3); g.translate(x, y); g.globalAlpha = t > .6 ? (1 - t) * 2.5 : 1; g.strokeStyle = '#8fd8ee'; g.lineWidth = R * .035; g.beginPath(); g.arc(0, 0, R * e, 0, 7); g.stroke(); g.strokeStyle = '#dcb76e'; g.beginPath(); g.arc(0, 0, R * .86 * e, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = '#e6faff'; g.fillRect(-R * .015, -R * .82 * e, R * .03, R * .13); } for (const [s, l] of [[-9, .7], [-2, .45]]) { g.save(); g.rotate(t * s); g.fillRect(-R * .02, -R * l * e, R * .04, R * l * e); g.restore(); } });
const shake = el => { if (!el || calm || !SPEED) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const num = (el, t, c) => { if (!SPEED || !el) return; const [x, y] = mid(el), n = document.createElement('div'); n.className = 'num'; n.textContent = t; n.style.cssText = `left:${x + (Math.random() - .5) * 50}px;top:${y - 30}px;color:${c}`; document.body.append(n); setTimeout(() => n.remove(), 1000); };

/* art: uploaded (this browser) > ART map > built-in drawing */
const MINE = {}; let db;
const idb = () => new Promise((ok, no) => { if (db) return ok(db); const r = indexedDB.open('greater-heavens-art', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(db = r.result); r.onerror = no; });
async function loadArt() { try { const st = (await idb()).transaction('a').objectStore('a'); await new Promise(ok => { const r = st.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(); if (BAKED[c.key] === c.value.b.size) return c.continue(); MINE[c.key] = { url: URL.createObjectURL(c.value.b), cut: c.value.cut, b: c.value.b }; c.continue(); }; r.onerror = ok; }); } catch { } }
async function putArt(id, file) {
  const im = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height); const cut = g.getImageData(1, 1, 1, 1).data[3] < 40 && g.getImageData(c.width - 2, 1, 1, 1).data[3] < 40;
  const b = await new Promise(r => c.toBlob(r, 'image/webp', .9)); MINE[id] = { url: URL.createObjectURL(b), cut, b };
  try { const d = await idb(); await new Promise((ok, no) => { const t = d.transaction('a', 'readwrite'); t.objectStore('a').put({ b, cut }, id); t.oncomplete = ok; t.onerror = no; }); toast('Image placed in the game'); } catch { toast('Placed for now, but this browser would not save it'); }
}
async function dropArt(id) { delete MINE[id]; try { (await idb()).transaction('a', 'readwrite').objectStore('a').delete(id); } catch { } }
const sendBtn = () => { const n = Object.keys(MINE).length; return STUDIO && n ? `<button class="main" data-send>Send my ${n} ${n === 1 ? 'image' : 'images'} to Claude</button>` : ''; };
async function sendArt(btn) { // hands placed images to the artifact's owner storage, with a list of which slot each belongs to
  const ids = Object.keys(MINE); btn.disabled = true; btn.textContent = 'Getting ready';
  try {
    const store = await window.claude?.use?.('assets'); if (!store) throw new Error('This only works in the copy open beside your Claude chat.');
    const map = {}; for (const [i, id] of ids.entries()) { btn.textContent = `Sending ${i + 1} of ${ids.length}`; const r = await store.upload(MINE[id].b); map[id] = { asset: r.id, cut: MINE[id].cut }; }
    await store.upload(new Blob([JSON.stringify({ greaterHeavensArt: map, at: Date.now() })], { type: 'application/json' }));
    btn.textContent = `Sent all ${ids.length}`; toast('All sent. Now tell Claude "sent" in the chat.');
  } catch (e) { btn.disabled = false; btn.textContent = 'Try sending again'; modal(`<h3>The images were not sent</h3><p>${esc(e?.message || 'Something went wrong.')}</p><button class="main" data-x>Close</button>`); }
}
app.addEventListener('click', e => { const b = e.target.closest('[data-send]'); if (b) sendArt(b); });
const own = id => MINE[id] || (ART[id] && { url: ART[id], cut: /\.(png|webp)$/.test(ART[id]) });
const im = (a, alt = '') => `<img src="${esc(a.url)}" alt="${esc(alt)}" class="${a.cut ? 'cut' : ''}">`;
const artChar = (id, box, fit) => box === FACE && FACES[id] && !MINE[id] ? `<img class="face" src="${FACES[id]}" alt="${esc(CHARS[id].n)}">` : own(id) ? im(own(id), CHARS[id].n) : charSvg(id, box, fit);
const artBg = id => `<div class="bg">${own('bg_' + id) ? im(own('bg_' + id)) : bgSvg(id)}</div>`;
const artCard = id => own('card_' + id) ? im(own('card_' + id)) : glyph(CARDS[id].fx);
const artIcon = id => own('item_' + id) ? im(own('item_' + id)) : icon(id);
const menuBg = () => own('ui_menu') ? `<div class="bg menubg" style="border-image-source:url('${esc(own('ui_menu').url)}')"></div>` : '';
const crest = '<img class="crest" src="' + ART.ui_crest + '" alt="Crest of House Ermandor">';
const STUDIO = !location.hostname.endsWith('vercel.app'); // the art workshop stays off the public site
const FACE = '70 40 260 330';

/* title, main menu and its pages */
const ACTS = ['', 'The Sleeper\'s House', 'The Ledger of Years', 'The Seventh Seat'];
const where = s => s.done ? 'Chapter I complete' : `Act ${s.act}: ${ACTS[s.act]}`;
const heir = () => P.hero ? P.saves[P.hero] : null;
const home = () => { B = null; if (S && heir()) persist(); U.name ? hub('home') : title(); };
function title(wait) {
  SCENE = null; S = null; B = null; music.play('theme');
  app.innerHTML = `<section class="screen">${artBg('heavens')}<div class="home"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"></h1><p class="sub t">Chapter I: The Fallen House of Ermandor</p><p class="sub">You slept for a hundred years. Your house has three nights left.</p><div class="row">${wait ? '<button class="main" disabled>Opening your profile</button>' : API ? '<button class="main" id="in">Sign in to play</button><button id="up">Create a profile</button>' : '<button class="main" id="pv">Open the preview</button>'}${STUDIO ? '<button id="shop">Art workshop</button>' : ''}${sendBtn()}</div>${API ? '' : '<p class="dim">Sign-in is on the live site. This copy keeps progress in this browser.</p>'}</div>${music.btn()}</section>`;
  if ($('#in')) { $('#in').onclick = () => signin('signin'); $('#up').onclick = () => signin('signup'); } if ($('#pv')) $('#pv').onclick = () => { U.name = 'Preview'; hub('home'); };
  if (STUDIO) $('#shop').onclick = () => workshop('chars');
}
const NAV = [['profile', 'Profile', '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>'], ['characters', 'Characters', '<path d="M14 3l7 0 0 7L9 18l-4-4zM3 21l4-4M5 12l7 7"/>'], ['inventory', 'Inventory', '<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>'], ['shop', 'Shop', '<path d="M4 9h16v12H4zM3 9l2-6h14l2 6M10 21v-6h4v6"/>'], ['mail', 'Mail', '<path d="M3 5h18v14H3zM3 6l9 8 9-8"/>'], ['friends', 'Friends', '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4.500 3-6.500 7-6.500s7 2 7 6.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14c2.600.8 4 2.800 4 6"/>'], ['settings', 'Settings', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>']];
/* ornaments shared by every panel */
const GILT = '<linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0c4"/><stop offset=".5" stop-color="#dcb76e"/><stop offset="1" stop-color="#a8742c"/></linearGradient>';
const spark = (x, y, a, b = a * .16) => `M${x} ${y - a}L${x + b} ${y - b}L${x + a} ${y}L${x + b} ${y + b}L${x} ${y + a}L${x - b} ${y + b}L${x - a} ${y}L${x - b} ${y - b}Z`;
const rule = () => `<div class="rule"><svg viewBox="0 0 60 34" aria-hidden="true"><defs>${GILT}</defs><g fill="url(#gd)"><path d="${spark(30, 17, 16, 3)}"/><path d="M0 17L22 14.5V19.5ZM60 17L38 14.5V19.5Z"/></g><circle cx="30" cy="17" r="7" fill="none" stroke="#dcb76e"/></svg></div>`;
const head = t => `<h3 class="hd">${t}</h3>`;
const notch = (r, a, l, w = 1.5) => { const c = Math.cos(a), s = Math.sin(a); return `<path d="M${(400 + c * r).toFixed(1)} ${(400 + s * r).toFixed(1)}L${(400 + c * (r - l)).toFixed(1)} ${(400 + s * (r - l)).toFixed(1)}" stroke-width="${w}"/>`; };
const RING = (() => { const pt = (r, i, n = 7) => { const a = i * 2 * Math.PI / n - Math.PI / 2; return `${(400 + Math.cos(a) * r).toFixed(1)} ${(400 + Math.sin(a) * r).toFixed(1)}`; };
  const L = (c, d, e = '') => `<svg class="astro ${c}" viewBox="0 0 800 800" aria-hidden="true"><defs>${GILT}${e}</defs>${d}</svg>`, G = d => `<g fill="none" stroke="url(#gd)">${d}</g>`, path = 'M-396 0A396 190 0 1 1 396 0A396 190 0 1 1 -396 0';
  const orb = (r, x, y, dur, at) => `<circle r="${r}" cx="${x}" cy="${y}" data-o="${dur},${at}"/>`;
  const all = L('', '<circle cx="400" cy="400" r="400" fill="url(#gw)"/>' + G('<circle cx="400" cy="400" r="338" stroke-width="3"/><circle cx="400" cy="400" r="286" stroke-width="4"/><circle cx="400" cy="400" r="244" stroke-width="4"/><circle cx="400" cy="400" r="265" stroke-width="30" opacity=".32"/>'), '<radialGradient id="gw"><stop stop-color="#ffb766" stop-opacity=".5"/><stop offset=".55" stop-color="#a8451c" stop-opacity=".2"/><stop offset="1" stop-color="#a8451c" stop-opacity="0"/></radialGradient>')
    + L('a1', G('<circle cx="400" cy="400" r="265" stroke-width="12" stroke-dasharray="3 9 14 9" opacity=".8"/>'))
    + L('a2', G(`<path d="M${pt(244, 0)}L${pt(244, 3)}L${pt(244, 6)}L${pt(244, 2)}L${pt(244, 5)}L${pt(244, 1)}L${pt(244, 4)}Z" stroke-width="4"/>`))
    + L('a3', G(Array.from({ length: 84 }, (_, i) => notch(330, i * Math.PI / 42, i % 7 ? 12 : 26, i % 7 ? 1.5 : 3)).join('')) + `<g fill="url(#gd)">${Array.from({ length: 7 }, (_, i) => `<path transform="rotate(${i * 360 / 7} 400 400)" d="M400 22L407 62L400 76L393 62Z"/>`).join('')}</g>`)
    + L('a4', G('<ellipse cx="400" cy="400" rx="396" ry="190" stroke-width="2" transform="rotate(-28 400 400)"/>') + `<g fill="url(#gd)">${orb(8, 724, 178, 38, .1)}${orb(6, 88, 610, 38, .62)}<path d="${spark(400, 62, 22)}"/></g>`);
  const moving = all.replace(/<circle r="(\d+)" cx="\d+" cy="\d+" data-o="(\d+),([\d.]+)"\/>/g, (_, r, d, at) => `<g transform="translate(400 400) rotate(-28)"><circle r="${r}" fill="#f3d590"><animateMotion dur="${d}s" begin="-${d * at}s" repeatCount="indefinite" path="${path}"/></circle></g>`);
  return () => calm ? all : moving; })();
const dia = (inner, cls = '') => `<span class="dia ${cls}"><span class="cut">${inner}</span><svg viewBox="0 0 100 100" aria-hidden="true"><defs>${GILT}</defs><g fill="none" stroke="url(#gd)"><path d="M50 6L94 50L50 94L6 50Z" stroke-width="2.4"/><path d="M50 11L89 50L50 89L11 50Z" stroke-width=".9"/></g><g fill="url(#gd)"><path d="${spark(50, 6, 6, 1.6)}${spark(94, 50, 6, 1.6)}${spark(50, 94, 6, 1.6)}${spark(6, 50, 6, 1.6)}"/></g></svg></span>`;
const SICON = { level: '<path d="M4 20h4v4H4zM11 16h4v8h-4zM18 11h4v13h-4zM25 5h4v19h-4z"/>', renown: '<path d="M14 27C6 24 3 17 5 9c3 1 4 3 4 5-1-4 0-7 2-9 2 3 2 5 1 7 0 0-3 7 4 13zM18 27c8-3 11-10 9-18-3 1-4 3-4 5 1-4 0-7-2-9-2 3-2 5-1 7 0 0 3 7-4 13z"/>', people: '<circle cx="16" cy="10" r="5"/><circle cx="6" cy="13" r="3.4"/><circle cx="26" cy="13" r="3.4"/><path d="M7 26c0-6 4-9 9-9s9 3 9 9zM0 25c0-5 3-7 6-7l1 .3C5.600 20 5 22 5 25zM32 25c0-5-3-7-6-7l-1 .3c1.400 1.700 2 3.700 2 6.700z"/>', hammer: '<path d="M5 4l7-2 4 4-3 3 14 15-3 3L10 12l-3 3-4-5zM27 4l-5-2-4 4 1 3 2 2 2 1 5-4zM13 17L5 25l3 3 9-8z"/>', health: '<path d="M16 28C2 18 3 8 9 6c4-1 6 2 7 4 1-2 3-5 7-4 6 2 7 12-7 22z"/>', damage: '<path d="M27 3l2 0 0 2L14 21l-4-4zM8 17l7 7-2 2-3-3-5 5-2-2 5-5-2-2z"/>', ward: '<path d="M16 2l12 4v9c0 8-6 12-12 15C10 27 4 23 4 15V6z"/>', heal: '<path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z"/>',
  light: '<path d="M16 2c5 8 9 12 9 18a9 9 0 0 1-18 0c0-6 4-10 9-18z"/>', iron: '<path d="M9 4l12-1 8 9-3 13-13 4L3 20l1-10z"/>', gold: '<path d="M4 9l6 5 6-9 6 9 6-5-3 16H7z"/>' };
const gi = k => `<svg class="gi" viewBox="0 0 32 32" aria-hidden="true"><defs>${GILT}</defs><g fill="url(#gd)">${SICON[k]}</g></svg>`;
const CUR = { gold: 'Gilt Crowns', light: 'Hourlight', iron: 'Star Iron', ren: 'House Renown' };
const coin = k => own('item_cur_' + k) ? `<span class="gi cur">${im(own('item_cur_' + k))}</span>` : gi(k === 'ren' ? 'renown' : k);
const purse = () => `<div class="coins">${['gold', 'light', 'iron', 'ren'].map(k => `<span title="${CUR[k]}">${coin(k)}<b>${S[k]}</b><small>${CUR[k]}</small></span>`).join('')}</div>`;
const quad = a => `<div class="quad">${a.map(([i, v, t]) => `<div>${gi(i)}<b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
const bar = pct => `<div class="track" role="img" aria-label="Chapter I, ${pct}% read"><i style="left:${Math.max(1, Math.min(99, pct))}%"></i><u style="width:${pct}%"></u></div>`;
const big = t => { const s = String(t); return `<h2 class="big-name" style="--n:${Math.max(6, s.length)}">${esc(s)}</h2>`; };
const noHeir = t => `<div class="box one"><h3>No heir yet</h3><p>${t}</p><div class="row"><button class="main" data-start>Start story</button></div></div>`;
const ff = id => `<div class="ff" data-c="${id}">${artChar(id)}</div>`;
function hub(page) {
  SCENE = null; if (page !== 'manor') spot = null;
  music.play(['characters', 'inventory', 'shop'].includes(page) ? 'manor' : 'theme'); B = null; S = heir(); const s = S, pct = s ? (s.done ? 100 : Math.round(s.i / (STORY.length - 1) * 100)) : 0, h = s?.hero;
  const V = {
    home: () => `<div class="hero-fig">${RING()}${s ? ff(h) : `<div class="pair">${ff('sera')}${ff('caelum')}</div>`}</div><div class="start"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"><i class="shine" style="--l:url('${new URL(ART.ui_logo, document.baseURI)}')"></i></h1>${s ? `<h2>${s.done ? 'Chapter I complete' : `Act ${s.act}: ${ACTS[s.act]}`}</h2>${s.goal && !s.done && !shut(s) ? `<p>${esc(s.goal)}</p>` : ''}${accBar(s)}` : '<h2>Chapter I: The Fallen House of Ermandor</h2><p>Two twins sleep beneath the manor. Tonight, one of them wakes.</p>'}${homeQuests(s)}</div>`,
    quest: () => questPage(s), side: () => s ? sidePage(s) : qhead('side', 'Side Quests') + noHeir('Side quests appear once your heir is awake.'), manor: () => s ? manorPage(s) : qhead('manor', 'Manor') + noHeir('The manor opens once your heir is awake.'), places: () => s ? placesPage(s) : qhead('places', 'Places') + noHeir('Patrols and repairs open once your heir is awake.'),
    profile: () => `<div class="tri"><div class="l"><p class="kick">Profile</p>${big(U.name)}<p class="goldt">${s ? `${esc(s.name)} Ermandor` : 'No heir yet'}</p>${idTag()}${rule()}${s ? accBar(s) + quad([['level', level(h), 'Heir level'], ['renown', s.ren, 'Renown'], ['people', s.roster.length - 1, 'Companions'], ['hammer', Object.values(s.rooms).reduce((a, b) => a + b, 0) + '<small> of 8</small>', 'Repairs']]) + rule() : '<p>You choose your heir once, at the start of the story.</p><div class="row"><button class="main" data-start>Start story</button></div>'}</div><div class="c">${RING()}${s ? artChar(h) : ''}</div><div class="r">${s ? `${head('Story')}<p class="lead">${where(s)}</p>${bar(pct)}${s.goal && !s.done ? `<p class="dim">${esc(s.goal)}</p>` : ''}${rule()}${head('Party')}<div class="plist">${s.party.map(r => `<div>${dia(artChar(r, FACE))}<span><b>${esc(first(r))}</b>Level ${level(r)}</span></div>`).join('')}</div>` : ''}</div></div>`,
    characters: () => s ? buildTab(1) : `<h2 class="ttl">Characters</h2>${noHeir('Your characters appear here once the story begins.')}`,
    inventory: () => s ? bagTab() : `<h2 class="ttl">Inventory</h2>${noHeir('Weapons and items you find are kept here.')}`,
    shop: () => s ? `<div class="topline"><h2 class="ttl">Shop</h2>${purse()}</div>${shopTab()}` : `<h2 class="ttl">Shop</h2>${noHeir('The shop opens once your heir is awake.')}`,
    mail: mailPage, friends: friendsPage,
    settings: () => `<h2 class="ttl">Settings</h2><div class="cols"><div class="box one">${head('Sound and text')}<label for="mvol">Music volume</label><input type="range" id="mvol" min="0" max="100" step="5" value="${SET.mon ? SET.music : 0}"><label for="vol">Effects volume</label><input type="range" id="vol" min="0" max="100" step="5" value="${SET.vol}"><span class="lab">Text speed</span><div class="row seg" id="spd">${[[1, 'Slow'], [2, 'Normal'], [5, 'Fast'], [999, 'Instant']].map(x => `<button data-v="${x[0]}" aria-pressed="${SET.speed === x[0]}">${x[1]}</button>`).join('')}</div><span class="lab">Battle effects and movement</span><div class="row seg" id="mot">${[[1, 'On'], [0, 'Reduced']].map(x => `<button data-v="${x[0]}" aria-pressed="${SET.fx === x[0]}">${x[1]}</button>`).join('')}</div>${heir() ? '<span class="lab">Cutscenes</span><div class="row"><button id="rw">Watch the opening</button></div>' : ''}</div>${API ? `<div class="box one">${head('Saving')}<p>Progress saves to your profile as you play.</p><div class="row"><button class="main" id="sv">Save now</button><button id="out">Sign out</button></div></div><form class="box one" id="cp" novalidate>${head('Change password')}<input type="text" name="username" autocomplete="username" value="${esc(U.name)}" hidden><label for="p0">Current password</label><input type="password" id="p0" autocomplete="current-password" maxlength="100"><label for="p1">New password, at least 8 characters</label><input type="password" id="p1" autocomplete="new-password" maxlength="100"><p id="ce" role="alert"></p><div class="row"><button>Change password</button></div></form><div class="box one">${head('Delete profile')}<p>Removes your profile, heir and progress for good.</p><div class="row"><button class="plain" id="del">Delete profile</button></div></div>` : `<div class="box one">${head('Profile')}<p>Saving to a profile, passwords and sign-out are on the live site.</p><div class="row"><button id="lv">Back to title</button></div></div>`}</div>`
  };
  app.innerHTML = `<section class="screen hub p-${page}">${page === 'home' ? artBg(s && s.bg !== 'heavens' ? s.bg : 'hall') : artBg({ profile: 'hall', characters: 'court', inventory: 'crypt', shop: 'hall', mail: 'chapel', friends: 'gate', settings: 'starwell', quest: 'heavens', side: 'chapel', manor: 'gate', places: 'lowmere' }[page])}<div class="velvet"></div><header><button class="brand" data-nav="home" aria-label="Main menu">${crest}</button><nav aria-label="Main menu">${NAV.map(([k, n, d]) => `<button data-nav="${k}" ${k === page ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>${n}</button>`).join('')}</nav><div class="who">${music.btn()}<span class="me"><i class="alv" title="Account level">${acc(s).l}</i><span>${esc(U.name)}</span></span></div></header><div class="pg" data-keep>${V[page]()}</div></section>`;
  app.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { snd('click'); hub(b.dataset.nav); }); app.querySelectorAll('[data-start]').forEach(b => b.onclick = startStory);
  if (s) wire(() => hub(page)); wireQuests(page);
  wireSocial(page); if (page === 'settings') wireSettings(); if (page === 'home') menuLife(h, s && s.bg !== 'heavens' ? s.bg : 'hall');
}
const startStory = () => { if (!U.name) return title(); const s = heir(); if (!s) return choose(); S = s; hist = []; snd('shield'); if (S.done) return ending(); step(); };
function wireSettings() {
  if ($('#rw')) $('#rw').onclick = () => { S = heir(); music.play('crypt'); const [a, b] = ['cup', 'awake'].map(k => STORY.find(n => n[0] === 'cut' && n[1] === k)), back = () => hub('settings'); cutscene('cup', a[2], () => cutscene('awake', b[2], back)); };
  $('#mvol').oninput = e => { SET.music = +e.target.value; SET.mon = SET.music ? 1 : 0; music.set(); };
  $('#vol').oninput = e => { SET.vol = +e.target.value; keepSet(); }; $('#vol').onchange = () => snd('heal');
  app.querySelectorAll('#spd button').forEach(b => b.onclick = () => { SET.speed = +b.dataset.v; keepSet(); hub('settings'); }); app.querySelectorAll('#mot button').forEach(b => b.onclick = () => { SET.fx = +b.dataset.v; keepSet(); hub('settings'); });
  if ($('#lv')) $('#lv').onclick = () => { U.name = null; title(); }; if (!$('#sv')) return;
  $('#sv').onclick = async () => { dirty = 1; toast(await cloud(1) ? 'Saved to your profile' : 'Could not save. Try again in a moment'); };
  $('#out').onclick = async () => { if (dirty && !await cloud(1)) return toast('Your last progress has not been saved yet. Try again'); try { await call('signout'); } catch (e) { return toast(e.message); } leave(); };
  $('#cp').onsubmit = async e => { e.preventDefault(); const b = $('#cp button'); $('#ce').textContent = ''; b.disabled = true; try { await call('password', { old: $('#p0').value, password: $('#p1').value }); $('#p0').value = $('#p1').value = ''; toast('Password changed. Other devices are signed out'); } catch (x) { $('#ce').textContent = x.message; } b.disabled = false; };
  $('#del').onclick = () => { const d = modal('<h2>Delete your profile?</h2><p>Your profile, heir and progress are removed for good.</p><label for="dp">Password</label><input type="password" id="dp" autocomplete="current-password"><p id="de" role="alert"></p><div class="row"><button class="main" id="dy">Delete for good</button><button data-x>Keep it</button></div>'); $('#dy', d).onclick = async () => { try { await call('delete', { password: $('#dp', d).value }); leave(); toast('Profile deleted'); } catch (e) { $('#de', d).textContent = e.message; } }; };
}
function choose() { // one heir per profile, for good
  music.play('crypt');
  let h = null; const sv = P.saves, two = Object.keys(sv).length > 1;
  app.innerHTML = `<section class="screen scrolls">${artBg('crypt')}<div class="wrap"><h2>${two ? 'Which heir will you keep?' : 'Which twin wakes?'}</h2><p>${two ? 'Each profile now has one heir. Choose the one to continue with. The other save is closed.' : 'Choose carefully. This is your heir for good, and the other twin becomes part of the story.'}</p><div class="pick">${HEIRS.map(c => `<button data-h="${c}" aria-pressed="false"><div class="ph">${artChar(c, '0 30 400 480', 'xMidYMax meet')}</div><div class="tx"><h3>${CHARS[c].n}</h3><p>${c === 'caelum' ? 'Swordsman. Heavy blows on one enemy.' : 'Lance-caller. Strikes every enemy at once.'}</p>${sv[c] ? `<p style="color:var(--sky)">Level ${sv[c].lv[c] || 1}. ${where(sv[c])}</p>` : ''}</div></button>`).join('')}</div><div class="row">${two ? '' : '<label for="nm">First name</label><input type="text" id="nm" maxlength="16" style="max-width:230px" autocomplete="off">'}<button class="main" id="go" disabled>${two ? 'Keep this heir' : 'Open your eyes'}</button><button class="plain" id="bk">Back</button></div></div></section>`;
  let typed = 0; if ($('#nm')) $('#nm').oninput = () => typed = 1;
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { h = b.dataset.h; snd('shield'); app.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); if ($('#nm') && !typed) $('#nm').value = CHARS[h].n.split(' ')[0]; $('#go').disabled = false; });
  $('#bk').onclick = home;
  $('#go').onclick = () => {
    const n = CHARS[h].n.split(' ')[0], name = $('#nm')?.value.trim() || sv[h]?.name || n;
    const d = modal(`<div class="por sm">${artChar(h)}</div><h2>${two ? `Keep ${n}?` : `Wake ${n}?`}</h2><p>${two ? `${esc(sv[h].name)}, level ${sv[h].lv[h] || 1}, becomes your heir.` : `Your heir will be called ${esc(name)} Ermandor.`} You cannot change this later.</p><div class="row"><button class="main" id="yes">${two ? 'Keep' : 'Wake'} ${n}</button><button data-x>Go back</button></div>`);
    $('#yes', d).onclick = () => { S = sv[h] || fresh(h, name); P.saves = { [h]: S }; P.hero = h; hist = []; save(); cloud(1); S.done ? ending() : step(); };
  };
}

/* story */
const next = () => { S.i++; save(); step(); };
const learn = w => { S.weapons.includes(w) || S.weapons.push(w); };
const passes = o => !o || ((!o.if || S.flags[o.if]) && (!o.not || !S.flags[o.not]));
function gain(e) {
  const m = []; for (const k in e) {
    const v = e[k], sign = v > 0 ? '+' : '';
    if (k === 'gold') { S.gold = Math.max(0, S.gold + v); m.push(`${sign}${v} Gilt Crowns`); }
    else if (k === 'light') { S.light += v; m.push(`+${v} Hourlight`); } else if (k === 'iron') { S.iron += v; m.push(`+${v} Star Iron`); }
    else if (k === 'ren') { S.ren += v; m.push(`${sign}${v} renown`); }
    else if (k === 'item') { S.items[v]++; m.push(ITEMS[v].n); }
    else if (k === 'weapon') { learn(v); m.push(WEAPONS[v].n); }
    else if (k === 'might') { S.might += v; m.push(`+${v} might in the next battle`); }
    else S.flags[k] = v;
  } if (m.length) toast(m.join(', '));
}
function stage(inner, sp) {
  const V = SCENE || S, L = S.hero, R = V.right, a = (id, s) => { const o = own(id); return `<div class="act ${s} ${sp === id ? '' : 'off'} ${o && !o.cut ? 'framed' : ''} ${s === 'r' && FLIP.includes(id) ? 'flip' : ''}">${artChar(id)}</div>`; };
  app.innerHTML = `<section class="screen">${artBg(V.bg)}${SCENE || S.bg !== 'heavens' ? a(L, 'l') + (R && R !== L ? a(R, 'r') : '') : ''}<div class="topbar">${V.goal ? `<div class="goal">${esc(V.goal)}</div>` : ''}${music.btn()}<button class="plain" id="log">History</button><button class="plain" id="skip">Skip</button>${SCENE ? '' : '<button class="plain" id="pty">Party</button>'}<button class="plain" id="menu">Menu</button></div>${inner}</section>`;
  $('#menu').onclick = () => { persist(); cloud(); home(); }; if ($('#pty')) $('#pty').onclick = () => house('Your party', 'build', 1); $('#log').onclick = () => modal(`<h2>History</h2>${hist.slice(-60).map(h => `<p>${h[0] ? `<b>${esc(h[0])}:</b> ` : ''}${esc(h[1])}</p>`).join('') || '<p>Nothing yet.</p>'}<button class="main" data-x>Close</button>`);
  $('#skip').onclick = () => { if (SCENE) return SCENE.skip(); while (STORY[S.i + 1] && !shut(S) && ['say', 'bg', 'join', 'give', 'act', 'goal', 'cut'].includes(STORY[S.i][0])) { act(STORY[S.i]); S.i++; } save(); step(); };
}
const heard = (id, t) => { const w = id ? who(id) : ''; hist.push([w ? nameOf(w) : '', fill(t)]); const V = SCENE || S; if (w[0] === '@') V.right = null; else if (w && w !== S.hero) V.right = w; };
function act(n) { // state changes that also happen when skipping
  if (n[0] === 'bg') { S.bg = n[1]; S.right = null; }
  if (n[0] === 'act' && S.act !== n[1]) { S.act = n[1]; S.goal = ''; dirty = 1; cloud(1); }
  if (n[0] === 'goal') S.goal = n[1];
  if (n[0] === 'say' && passes(n[3])) heard(n[1], n[2]);
  if (n[0] === 'cut') n[2].forEach(f => hist.push(['', fill(f.t)]));
  if (n[0] === 'join' && !S.roster.includes(n[1])) { const h = n[1]; S.roster.push(h); if (S.party.length < 3) S.party.push(h); S.lv[h] = Math.max(1, level(S.hero) - 1); if (h === 'wren') { learn('cinders'); S.equip.wren ||= 'cinders'; } toast(`${CHARS[h].n} joins you at level ${level(h)}`); }
  if (n[0] === 'give') { learn(n[1]); S.wlv[n[1]] = Math.max(S.wlv[n[1]] || 0, S.wlv[S.equip[S.hero]] || 0); S.equip[S.hero] = n[1]; toast(`${WEAPONS[n[1]].n} equipped`); }
}
function say(id, text, cb) {
  const t = fill(text), sp = id ? who(id) : '';
  stage(`<div class="talk" role="button" tabindex="0">${sp ? `<div class="who">${esc(nameOf(sp))}</div>` : ''}<p class="${sp ? '' : 'nar'}"></p><div class="nx">Tap to continue</div></div>`, sp);
  const p = $('.talk p'), box = $('.talk'); let n = SET.speed > 99 ? t.length : 0; p.setAttribute('aria-label', t);
  const tm = setInterval(() => { n += SET.speed; p.textContent = t.slice(0, n); if (n >= t.length) clearInterval(tm); }, 22); p.textContent = t.slice(0, n);
  const adv = () => { if (n < t.length) { n = t.length; p.textContent = t; clearInterval(tm); } else { clearInterval(tm); snd('click'); cb(); } };
  box.onclick = adv; box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); adv(); } }; box.focus({ preventScroll: true });
}
const sayAll = (lines, done, k = 0) => k < lines.length ? (heard(...lines[k]), say(...lines[k], () => sayAll(lines, done, k + 1))) : done();
const panel = (prompt, opts) => { stage(`<div class="talk" style="cursor:default"><p class="nar" style="min-height:0">${esc(fill(prompt))}</p><div class="opts">${opts.map((o, i) => `<button data-o="${i}" class="${o[1] || ''}" ${o[2] ? 'disabled' : ''}>${esc(fill(o[0]))}</button>`).join('')}</div></div>`, S.hero); };
const onPick = f => app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => f(+b.dataset.o));
function cutscene(id, frames, done, plain) {
  if (FILM.has(id) && SPEED === 1 && !plain) return FILM.play(id, frames, done, () => cutscene(id, frames, done, 1));
  const art = own(`cut_${id}_${S.hero}`) || own('cut_' + id); let k = -1, busy = 0;
  app.innerHTML = `<section class="screen cs"><div class="film"></div><div class="lb"></div><p class="cap" role="button" tabindex="0"></p><button class="plain" id="sk">Skip</button></section>`;
  const film = $('.film'), cap = $('.cap');
  const show = () => {
    if (busy) return; if (++k >= frames.length) return done(); const f = frames[k]; busy = 1; setTimeout(() => busy = 0, 350 * SPEED);
    const d = document.createElement('div'); d.className = 'shot ' + (f.move || 'in'); d.innerHTML = art ? `<div class="bg">${im(art)}</div>` : artBg(f.bg) + (f.who || []).map(w => `<div class="fig">${artChar(who(w))}</div>`).join(''); film.append(d); while (film.children.length > 2) film.firstChild.remove();
    cap.classList.remove('on'); void cap.offsetWidth; cap.textContent = fill(f.t); cap.classList.add('on'); snd(f.fx || (k ? 'click' : 'heal')); if (f.fx && f.fx !== 'ult') { const m = muted; muted = true; fx(f.fx, [film]); muted = m; } if (f.fx === 'ult') fx('ult', [film]);
  };
  $('.cs').onclick = show; cap.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } }; $('#sk').onclick = e => { e.stopPropagation(); done(); }; show(); cap.focus({ preventScroll: true });
}
function step() {
  SCENE = null; const n = STORY[S.i]; if (!n) return home(); const k = n[0]; if (shut(S)) { music.play('theme'); return gateScreen(n[1]); } if (k !== 'battle' && k !== 'house' && k !== 'end') music.scene(S.i);
  if (k === 'say' && !passes(n[3])) return next();
  act(n);
  if (['bg', 'join', 'goal'].includes(k)) return next();
  if (k === 'give') { const w = n[1]; stage(`<button class="found"><span class="ic">${artIcon(w)}</span><h2>${WEAPONS[w].n}</h2><p>${wText(w)}</p><p class="dim">Tap to take it</p></button>`, S.hero); snd('ult'); $('.found').onclick = next; return; }
  if (k === 'act' && n[1] === 1) FILM.load('cup').catch(() => { }).then(() => FILM.load('awake').catch(() => { }));
  if (k === 'act') { app.innerHTML = `<section class="screen">${artBg('heavens')}<button class="chap" style="border:0;border-radius:0;width:100%">${crest}<p class="t" style="font-size:26px;color:var(--gilt)">Chapter I, Act ${n[1]}</p><h2>${n[2]}</h2><p>Tap to begin</p></button></section>`; $('.chap').onclick = next; return; }
  if (k === 'cut') return cutscene(n[1], n[2], next);
  if (k === 'say') return say(n[1], n[2], next);
  if (k === 'choice') { panel(n[1], n[2]. map(o => [o[0]])); return onPick(i => { const o = n[2][i]; gain(o[1]); hist.push([S.name, fill(o[0])]); S.i++; save(); sayAll(o[2], step); }); }
  if (k === 'ask') { // visit the options in any order; n[4] of them are needed before moving on
    const seen = S.asked[n[2]] ||= [], full = seen.length >= n[4];
    panel(n[1] + (full ? '' : ` (${seen.length} of ${n[4]})`), [...n[3].map((o, i) => [o[0], seen.includes(i) ? 'seen' : '', seen.includes(i) || full]), ...(full ? [[n[5], 'main']] : [])]);
    return onPick(i => { if (i >= n[3].length) return next(); const o = n[3][i]; hist.push([S.name, fill(o[0])]); sayAll(o[1], () => { seen.push(i); if (o[2]) { S.flags[o[2]] = 1; S.ren++; toast(`You grew closer to ${o[0].split(/[ ,]/)[0]}`); } save(); step(); }); });
  }
  if (k === 'quiz') { panel(n[1], n[2].map(o => [o[0]])); return onPick(i => { const o = n[2][i]; hist.push([S.name, fill(o[0])]); sayAll(o[2], () => { if (o[1]) { S.ren++; S.light += 30; toast('Well reasoned. +1 renown, +30 Hourlight'); return next(); } S.ren--; toast('That did not help. -1 renown'); save(); step(); }); }); }
  if (k === 'battle') return battle(n[1]);
  if (k === 'house') return house(n[1], 'build');
  if (k === 'end') return ending();
}
function modal(html, cls = '') { const d = document.createElement('div'); d.className = 'over ' + cls; d.innerHTML = `<div>${html}</div>`; app.append(d); d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => d.remove()); return d; }
function ending() {
  music.play('dawn');
  if (!S.done) { S.done = 1; save(); cloud(1); } const r = S.ren, t = r >= 18 ? 'In Lowmere they are already naming children after you.' : r >= 11 ? 'People in the valley say your name out loud again.' : 'The name of Ermandor is restored. Trust will take longer.', lv = Object.values(S.rooms).reduce((a, b) => a + b, 0), f = S.flags;
  const was = [f.marta && 'You stepped between Marta Harrow and the ledger.', f.buried && 'Osric lies in the family crypt. He would say it was too great an honor.', f.tea && 'You drank the last cup Osric poured.', f.told && 'You told Maelis the truth before anyone else could.', f.hid && 'You hid the signature from Maelis, and she stood by you anyway.', f.end_together && 'You promised to face the stars together.', f.end_osric && 'You picked up the pen, as Osric did.', f.end_defy && 'You told the sky to look down.'].filter(Boolean);
  app.innerHTML = `<section class="screen scrolls">${artBg('heavens')}<div class="wrap" style="max-width:760px;display:grid;gap:18px;background:#180409d9;min-height:100%;align-content:center">${crest}<h2>The seventh star burns again</h2><p>${t}</p>${was.map(x => `<p>${x}</p>`).join('')}<p class="dim">${esc(S.name)}, level ${level(S.hero)}. ${r} renown, ${lv} of 8 repairs.</p><h3>Chapter II: How to Put Out a Star</h3><p>${twin()} is leading the six stars away and is only one night ahead of them. ${other() === 'sera' ? 'She' : 'He'} cannot win that race forever.</p><div class="row"><button class="main" id="a">Main menu</button><button id="b">Keep building your party</button><button id="c">Replay Chapter I</button></div></div></section>`;
  $('#a').onclick = home; $('#b').onclick = () => hub('characters'); $('#c').onclick = () => { const d = modal('<h2>Replay Chapter I?</h2><p>The story starts again from the first night. Your heir, levels, weapons and companions are kept.</p><div class="row"><button class="main" id="ry">Replay</button><button data-x>Not now</button></div>'); $('#ry', d).onclick = () => { Object.assign(S, { i: 0, act: 1, done: 0, flags: {}, asked: {}, goal: '', right: null, bg: 'heavens', might: 0 }); hist = []; save(); cloud(1); step(); }; };
}

/* battle */
const fullDeck = () => S.party.flatMap(h => [...DECKS[h], ...(S.learned[h] || [])].map(id => ({ id, h })));
function value(e, h) { // numbers after weapons, rooms and might
  if (e.k === 'dmg') return e.v + stat(h, 'dmg') + S.rooms.forge + (B?.might || 0);
  if (e.k === 'heal') return e.v + stat(h, 'heal'); if (e.k === 'ward') return e.v + stat(h, 'wp'); if (e.k === 'burn') return e.v + stat(h, 'burn'); return e.v;
}
const describe = (id, h) => CARDS[id].e.map(e => { const v = value(e, h); return ({ dmg: `${v} damage${e.h ? ` ${e.h} times` : ''}${e.all ? ' to all' : ''}`, ward: `${v} ward`, heal: e.all ? `Heal all ${v}` : `Heal the weakest ${v}`, burn: `${v} burn${e.all ? ' to all' : ''}`, mark: `Exposed ${v}`, weak: `Weaken ${v}`, draw: `Draw ${v}`, en: `+${v} resolve`, yr: `+${v} years`, might: `+${v} might` })[e.k]; }).join('. ') + '.';
const cardHtml = (c, i, o = {}) => { const C = CARDS[c.id]; return `<button class="card ${o.sel ? 'sel' : ''} ${o.deal ? 'deal' : ''}" data-c="${i}" style="--c:${CHARS[c.h].col};--d:${i * 70}ms" ${o.off ? 'disabled' : ''}><div class="ar">${artCard(c.id)}</div><span class="co" title="Resolve cost">${C.c}</span><span class="fr"></span><div class="cx"><div class="cn">${C.n}</div><div class="ct">${describe(c.id, c.h)}</div><div class="cw">${esc(nameOf(c.h).split(' ').pop() === 'Ermandor' ? S.name : nameOf(c.h).split(' ')[0])}</div></div></button>`; };
const meta = f => FOES[f.id].c || f.id, foeName = f => FOES[f.id].n || CHARS[f.id].n;
function battle(id, back, lost) {
  const F = FIGHTS[id]; music.battle(id);
  B = { id, back, lost, bound: {}, turn: 0, en: 3, ward: 0, might: S.might + total('might'), years: S.rooms.observatory * 15 + S.party.reduce((a, h) => a + stat(h, 'yr'), 0), draw: shuffle(fullDeck()), hand: [], disc: [], sel: null, busy: 1, phase: 1, bag: { ...S.items },
    heroes: S.party.map(h => ({ id: h, hp: maxHp(h), max: maxHp(h) })), foes: F.f.map((f, i) => ({ id: f, hp: FOES[f].hp, max: FOES[f].hp, ward: 0, str: 0, burn: 0, mark: 0, weak: 0, at: i })) };
  if (id === 'malrec' && S.ren >= 9) { B.foes[0].hp = Math.round(B.foes[0].max * .88); setTimeout(() => toast('Your renown has turned the Peers. Malrec starts weakened.'), 900 * SPEED); }
  app.innerHTML = `<section class="screen">${artBg(F.bg)}<div class="bt"></div></section>`; return playerTurn();
}
const alive = a => a.filter(u => u.hp > 0);
const hEl = i => app.querySelector(`[data-hero="${i}"]`), fEl = i => app.querySelector(`[data-foe="${i}"] .pic`);
const foeMove = f => { const m = FOES[f.id].m; return m[f.at % m.length]; };
const foeDmg = (f, m) => Math.round((m.v + f.str) * (f.weak ? .7 : 1));
function intent(f) { const m = foeMove(f), t = B.heroes[f.tgt]; const to = m.all ? 'everyone' : t ? nameOf(t.id).split(' ')[0] : ''; return `<b>${m.n}</b>${({ atk: () => `${foeDmg(f, m)}${m.h ? ` × ${m.h}` : ''} to ${esc(to)}`, drain: () => `${foeDmg(f, m)} to ${esc(to)}, heals itself`, ward: () => `Gains ${m.v} ward`, str: () => `Gains ${m.v} strength`, bind: () => `Silences ${esc(to)} for a turn`, steal: () => `Steals ${m.v} years` })[m.k]()}`; }
function draw() {
  const st = u => [u.ward && `Ward ${u.ward}`, u.str && `Strength ${u.str}`, u.burn && `Burn ${u.burn}`, u.mark && `Exposed ${u.mark}`, u.weak && `Weak ${u.weak}`].filter(Boolean).map(t => `<span>${t}</span>`).join('');
  const bar = u => `<div class="bar"><i style="width:${Math.max(0, u.hp / u.max * 100)}%"></i><b>${Math.max(0, u.hp)} / ${u.max}</b></div>`;
  const bt = $('.bt'); if (!bt) return; const sc = $('.hand')?.scrollLeft || 0, F = FIGHTS[B.id], mc = B.heroes.find(h => h.id === S.hero), full = B.years >= 100 && mc.hp > 0;
  const html = { head: `<h3>${F.n}</h3><div class="row"><span>Turn ${B.turn}</span>${music.btn()}<button class="plain" id="how">How to play</button><button class="plain" id="quit">Menu</button></div>`,
    heroes: B.heroes.map((h, i) => `<div class="unit hero ${h.hp > 0 ? '' : 'down'}" data-hero="${i}"><div class="pic">${artChar(h.id, FACE)}</div><div class="nm">${esc(nameOf(h.id).split(' ')[0])}</div>${bar(h)}</div>`).join(''),
    foes: B.foes.map((f, i) => `<button class="unit foe ${f.hp > 0 ? '' : 'down'}" data-foe="${i}" aria-label="${foeName(f)}"><div class="intent">${f.hp > 0 ? intent(f) : ''}</div><div class="pic ${FLIP.includes(meta(f)) ? 'flip' : ''}">${artChar(meta(f), BEAST[meta(f)] ? undefined : '0 30 400 480', 'xMidYMax meet')}</div><div class="nm">${foeName(f)}</div>${bar(f)}<div class="st">${st(f)}</div></button>`).join('') };
  if (!$('.field')) bt.innerHTML = `<div class="head">${html.head}</div><div class="field"><div class="side heroes">${html.heroes}</div><div class="side foes">${html.foes}</div></div><div class="ctl"></div><div class="hand" aria-label="Your skills"></div>`;
  else { // update in place so portraits and animations persist
    $('.head').innerHTML = html.head; B.heroes.forEach((h, i) => { const e = hEl(i); e.classList.toggle('down', h.hp <= 0); e.classList.toggle('bound', !!B.bound[i]); $('.bar', e).outerHTML = bar(h); });
    B.foes.forEach((f, i) => { const e = app.querySelector(`[data-foe="${i}"]`); e.classList.toggle('down', f.hp <= 0); $('.bar', e).outerHTML = bar(f); $('.st', e).innerHTML = st(f); $('.intent', e).innerHTML = f.hp > 0 ? intent(f) : ''; });
  }
  $('.field').classList.toggle('aim', B.sel != null);
  $('.ctl').innerHTML = `<div class="pips" title="Resolve: what skills cost"><svg viewBox="0 0 100 100"><path d="${star(50, 50, 48)}" fill="#dcb76e"/></svg><span>${B.en} resolve</span>${B.ward ? `<span style="color:var(--sky)">${B.ward} ward</span>` : ''}${B.might ? `<span style="color:var(--gilt)">${B.might} might</span>` : ''}</div><button class="years ${full ? 'full' : ''}" id="ult" ${full && !B.busy ? '' : 'disabled'}><i style="width:${Math.min(100, B.years)}%"></i><b>${full ? 'Spend the lost century' : `${Math.min(100, B.years)} of 100 years`}</b></button><div class="end row"><div class="pile" title="Cards left to draw" aria-label="${B.draw.length} cards left to draw"><b>${B.draw.length}</b></div><div class="items">${Object.keys(ITEMS).map(k => `<button data-item="${k}" aria-label="${ITEMS[k].n}: ${ITEMS[k].t}" title="${ITEMS[k].n}: ${ITEMS[k].t}" ${S.items[k] && !B.busy ? '' : 'disabled'}>${artIcon(k)}<b>${S.items[k]}</b></button>`).join('')}</div><button class="main" id="endt" ${B.busy ? 'disabled' : ''}>End turn</button></div>${B.turn === 1 && F.tip ? `<div class="tip" style="grid-column:1/-1">${F.tip}</div>` : ''}`;
  const hand = $('.hand'); hand.innerHTML = B.hand.map((c, i) => cardHtml(c, i, { sel: B.sel === i, deal: !c.dealt, off: B.busy || CARDS[c.id].c > B.en || !able(c) })).join(''); hand.scrollLeft = sc; B.hand.forEach(c => c.dealt = 1);
  hand.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choosecard(+b.dataset.c));
  app.querySelectorAll('[data-foe]').forEach(b => b.onclick = () => { const f = B.foes[b.dataset.foe]; if (B.sel != null && !B.busy && f.hp > 0) play(B.sel, f); });
  app.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item));
  $('#endt').onclick = endTurn; $('#ult').onclick = ult; $('#quit').onclick = B.lost || B.back || home; $('#how').onclick = () => modal(HOW);
}
const able = c => { const i = B.heroes.findIndex(h => h.id === c.h); return B.heroes[i].hp > 0 && !B.bound[i]; };
const needsAim = id => CARDS[id].e.some(e => ['dmg', 'burn', 'mark', 'weak'].includes(e.k) && !e.all);
function choosecard(i) {
  if (B.busy) return; const c = B.hand[i], f = alive(B.foes);
  if (needsAim(c.id) && f.length > 1) { B.sel = B.sel === i ? null : i; snd('click'); if (B.sel != null) toast('Choose an enemy'); return draw(); }
  return play(i, f[0]);
}
function take(n) { while (n-- > 0 && B.hand.length < 8) { if (!B.draw.length) { B.draw = shuffle(B.disc); B.disc = []; } if (!B.draw.length) return; const c = B.draw.pop(); c.dealt = 0; B.hand.push(c); } }
function hit(f, v) {
  if (f.hp <= 0) return; v = Math.round(v * (f.mark ? 1.5 : 1)); const w = Math.min(f.ward, v); f.ward -= w; f.hp -= v - w; const e = fEl(B.foes.indexOf(f));
  num(e, v - w ? String(v - w) : 'Blocked', v - w > 14 ? '#ffd98a' : '#fff'); shake(e);
}
const mend = (h, v) => { if (h.hp <= 0) return; h.hp = Math.min(h.max, h.hp + v); num(hEl(B.heroes.indexOf(h)), '+' + v, '#9df0bd'); };
async function play(i, f) {
  const c = B.hand[i], C = CARDS[c.id], me = B; B.busy = 1; B.sel = null; B.en -= C.c; B.hand.splice(i, 1); draw();
  const src = hEl(B.heroes.findIndex(h => h.id === c.h)), off = C.e.some(e => ['dmg', 'burn', 'mark', 'weak'].includes(e.k)), all = C.e.some(e => e.all && (e.k === 'dmg' || e.k === 'burn'));
  const els = off ? (all ? alive(B.foes) : [f]).map(u => fEl(B.foes.indexOf(u))) : C.fx === 'heal' && !C.e.some(e => e.all) && C.e[0].k === 'heal' ? [hEl(B.heroes.indexOf(weakest()))] : C.fx === 'shield' || C.fx === 'heal' ? alive(B.heroes).map(h => hEl(B.heroes.indexOf(h))) : [src];
  await fx(C.fx, els, src); if (B !== me) return;
  for (const e of C.e) {
    const v = value(e, c.h), T = e.all ? alive(B.foes) : [f];
    if (e.k === 'dmg') for (let k = 0; k < (e.h || 1); k++) { T.forEach(u => hit(u, v)); if (e.h && k < e.h - 1) { draw(); await fx(C.fx === 'fire' ? 'steel' : C.fx, els, src); if (B !== me) return; } }
    if (e.k === 'ward') B.ward += v; if (e.k === 'heal') (e.all ? alive(B.heroes) : [weakest()]).forEach(h => mend(h, v));
    if (['burn', 'mark', 'weak'].includes(e.k)) T.forEach(u => u[e.k] += v);
    if (e.k === 'draw') take(v); if (e.k === 'en') B.en += v; if (e.k === 'yr') B.years += v; if (e.k === 'might') B.might += v;
  }
  B.years = Math.min(100, B.years + 5); B.disc.push(c); return after();
}
const weakest = () => alive(B.heroes).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
async function after() { const m = B; if (await changed()) return; if (B !== m) return; if (!alive(B.foes).length) return win(); B.busy = 0; draw(); }
async function changed() { // second phase of the Duke
  const f = B.foes[0]; if (f.id !== 'malrec2' || B.phase > 1 || f.hp > f.max / 2 || f.hp <= 0) return; B.phase = 2; f.str += 2; f.ward += 15; f.burn = f.mark = f.weak = 0; f.at = 1; draw(); banner2('He drinks the valley'); await fx('shadow', [fEl(0)]); await wait(700);
}
async function ult() {
  if (B.busy || B.years < 100) return; const m = B; B.busy = 1; B.years = 0; B.sel = null; draw(); banner2('Return of the Century');
  await fx('ult', [$('.foes')]); if (B !== m) return; const v = (S.hero === 'caelum' ? 42 : 32) + B.might * 2 + S.rooms.forge * 2; alive(B.foes).forEach(f => hit(f, v)); if (S.hero === 'sera') alive(B.heroes).forEach(h => mend(h, 12)); await wait(400); return after();
}
async function useItem(k) {
  if (B.busy || !S.items[k]) return; const m = B; B.busy = 1; S.items[k]--; draw(); await fx(ITEMS[k].fx, k === 'phial' ? alive(B.foes).map(f => fEl(B.foes.indexOf(f))) : k === 'elixir' ? alive(B.heroes).map(h => hEl(B.heroes.indexOf(h))) : [$('.pips')], $('.items')); if (B !== m) return;
  if (k === 'elixir') alive(B.heroes).forEach(h => mend(h, 10)); if (k === 'starwater') B.en += 2; if (k === 'phial') alive(B.foes).forEach(f => hit(f, 14)); return after();
}
function banner2(t) { if (!SPEED) return; const d = document.createElement('div'); d.className = 'turn t'; d.textContent = t; app.append(d); setTimeout(() => d.remove(), 1000); }
const aimFoes = () => alive(B.foes).forEach(f => { const h = B.heroes.map((x, i) => x.hp > 0 ? (x.id === 'rowan' ? [i, i] : [i]) : []).flat(); f.tgt = pick(h); });
function playerTurn() { B.turn++; B.en = 3; B.ward = B.turn === 1 ? S.rooms.walls * 5 + S.party.reduce((a, h) => a + stat(h, 'ward'), 0) : 0; take(5 + (B.turn === 1 ? total('first') : 0)); aimFoes(); B.busy = 0; draw(); }
async function endTurn() {
  if (B.busy) return; const m = B; B.busy = 1; B.sel = null; B.bound = {}; B.disc.push(...B.hand); B.hand = []; draw(); await wait(250);
  for (const f of alive(B.foes)) {
    const el = fEl(B.foes.indexOf(f)); f.ward = 0;
    if (f.burn) { await fx('fire', [el], el); if (B !== m) return; f.hp -= f.burn; num(el, String(f.burn), '#ff9a4d'); f.burn = Math.max(0, f.burn - 2); draw(); if (f.hp <= 0) continue; if (await changed()) return; if (B !== m) return; }
    const mv = foeMove(f);
    if (mv.k === 'bind') { if (!(B.heroes[f.tgt]?.hp > 0)) f.tgt = B.heroes.indexOf(alive(B.heroes)[0]); if (alive(B.heroes).length > 1) B.bound[f.tgt] = 1; const e = hEl(f.tgt); await fx('shadow', [e], el); if (B !== m) return; num(e, B.bound[f.tgt] ? 'Silenced' : 'Resisted', '#e0c2ff'); }
    if (mv.k === 'atk' || mv.k === 'drain') for (let k = 0; k < (mv.h || 1); k++) {
      if (!alive(B.heroes).length) break; if (!(B.heroes[f.tgt]?.hp > 0)) f.tgt = B.heroes.indexOf(alive(B.heroes)[0]);
      const T = mv.all ? alive(B.heroes) : [B.heroes[f.tgt]], dark = ['mourner', 'malrec'].includes(meta(f)); await fx(dark ? 'shadow' : f.id === 'wren' ? 'fire' : 'claw', T.map(h => hEl(B.heroes.indexOf(h))), el); if (B !== m) return;
      for (const h of T) { const v = foeDmg(f, mv), w = Math.min(B.ward, v); B.ward -= w; h.hp -= v - w; const e = hEl(B.heroes.indexOf(h)); num(e, v - w ? '-' + (v - w) : 'Blocked', v - w ? '#ff8f8f' : '#dcb76e'); shake(e); if (mv.k === 'drain' && v > w) { f.hp = Math.min(f.max, f.hp + v - w); num(el, '+' + (v - w), '#c99bff'); } }
      draw();
    }
    if (mv.k === 'ward') { f.ward = mv.v; await fx('shield', [el]); } if (mv.k === 'str') { f.str += mv.v; await fx('shadow', [el]); } if (mv.k === 'steal') { const s = Math.min(B.years, mv.v); B.years -= s; await fx('clock', [el]); num(el, `-${s} years`, '#8fd8ee'); }
    if (B !== m) return; f.at++; f.weak = Math.max(0, f.weak - 1); f.mark = Math.max(0, f.mark - 1); draw(); await wait(380); if (B !== m) return;
    if (!alive(B.heroes).length) return lose();
  }
  if (!alive(B.foes).length) return win(); playerTurn();
}
function lose() {
  const { back, id, lost } = B;
  S.items = B.bag;
  if (!SPEED) return GH.over = 'lose'; music.sting('fall', 'sorrow', 9500);
  const d = modal(`<h2>The house goes dark</h2><p>Rowan drags you clear. Nothing you own was lost. Raise your levels, choose talents or strengthen a weapon, then try again.</p><div class="row"><button class="main" id="rt">Try again</button><button id="hs">Prepare at the house</button></div>`); $('#rt', d).onclick = () => battle(B.id); $('#hs', d).onclick = () => house('Gather yourselves', 'build', 1); if (back) { $('#rt', d).onclick = () => battle(id, back, lost); $('#hs', d).onclick = lost || back; if (lost) $('#hs', d).textContent = 'Leave the quest'; }
}
const HOW = `<h2>How to play</h2>${[['Resolve', 'You have 3 each turn. The number on a skill is its cost.'], ['Ward', 'Absorbs damage for the whole party until your next turn.'], ['Years', 'Every skill adds 5. At 100, tap the blue bar to unleash the lost century.'], ['Burn', 'Damages the enemy before it acts, then fades by 2.'], ['Exposed', 'The enemy takes half again as much damage.'], ['Weak', 'The enemy deals 30% less damage.'], ['Might', 'Added to every attack for the rest of the battle.'], ['Silenced', 'That character cannot use skills this turn.']].map(h => `<p><b>${h[0]}.</b> ${h[1]}</p>`).join('')}<button class="main" data-x>Back to the battle</button>`;
function win() {
  const F = FIGHTS[B.id], back = B.back; S.gold += F.gold; S.light += F.light; S.iron += F.iron; S.xp += F.xp || 0; if (!F.patrol) { S.might = 0; S.ren++; }
  const pool = F.patrol ? [] : shuffle(S.party.flatMap(h => Object.keys(CARDS).filter(c => owns(c, h) && CARDS[c].x && !(S.learned[h] || []).includes(c) ).map(id => ({ id, h })))).slice(0, 3);
  if (!back) S.i++; save(); if (!SPEED) { if (pool[0]) (S.learned[pool[0].h] ||= []).push(pool[0].id); return GH.over = 'win'; }
  music.sting('win', back ? 'manor' : music.moods()[S.i], 6200);
  setTimeout(() => { snd('heal'); const was = B; B = null; const d = modal(`<h2>Victory</h2><p>${F.light} Hourlight, ${F.iron} Star Iron and ${F.gold} Gilt Crowns${F.xp ? `, and ${F.xp} account XP` : ''}.${pool.length ? ' Choose one new skill to add to the deck.' : ''}</p><div class="cards">${pool.map((c, i) => cardHtml(c, i, { deal: 1 })).join('')}</div><div class="row"><button class="${pool.length ? 'plain' : 'main'}" id="no">${pool.length ? 'Take none' : 'Continue'}</button></div>`);
    d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = pool[b.dataset.c]; (S.learned[c.h] ||= []).push(c.id); save(); step(); }); $('#no', d).onclick = back || step; }, 900);
}

/* the house: building characters, inventory, shop, repairs, patrols */
const STATN = { dmg: v => `+${v} damage`, yr: v => `Start with ${v} more years`, ward: v => `Start with ${v} more ward`, heal: v => `+${v} healing`, burn: v => `+${v} burn`, wp: v => `+${v} to ward skills`, hp: v => `+${v} health`, might: v => `Start with ${v} might`, first: v => `Draw ${v} more on the first turn` };
const sText = s => Object.entries(s).map(([k, v]) => STATN[k](v)).join('. ');
const wText = w => Object.keys(WEAPONS[w].s).map(k => STATN[k](wStat(w, k) || WEAPONS[w].s[k])).join('. ');
let picked = null;
const forgeBtn = w => { const l = S.wlv[w] || 0, c = forgeCost(l); return l < 5 ? `<button data-forge="${w}" ${S.gold >= c.gold && S.iron >= c.iron ? '' : 'disabled'}>Strengthen<small>${c.gold} Gilt Crowns, ${c.iron} Star Iron</small></button>` : '<b>Fully strengthened</b>'; };
function buildTab(all) {
  const h = S.roster.includes(picked) ? picked : S.hero, l = level(h), cap = CAP[S.act], cost = levelCost(l), w = S.equip[h], inP = S.party.includes(h), mine = S.weapons.filter(x => wOwner(x, h));
  const wrow = (x, btn) => `<div class="wp"><span class="slot">${artIcon(x)}</span><div><b>${WEAPONS[x].n}${S.wlv[x] ? ` +${S.wlv[x]}` : ''}</b><p class="dim">${wText(x)}</p></div>${btn}</div>`;
  return `<div class="tri chars"><div class="l" data-keep>${S.roster.map(r => `<button data-who="${r}" aria-pressed="${r === h}">${dia(artChar(r, FACE))}<span><b>${esc(first(r))}</b>Level ${level(r)}${S.party.includes(r) ? '<br>In party' : ''}</span></button>`).join('')}${all ? Object.keys(CHARS).filter(c => CHARS[c].play && !HEIRS.includes(c) && !S.roster.includes(c)).map(() => `<button disabled>${dia('?', 'q')}<span><b>Unknown</b>Not met yet</span></button>`).join('') : ''}</div>
<div class="c">${RING()}${artChar(h)}<div class="plate">${big(h === S.hero ? S.name : first(h))}<p class="goldt">${{ caelum: 'Heir of Ermandor, swordsman', sera: 'Heir of Ermandor, lance-caller' }[h] || CHARS[h].role}</p></div></div>
<div class="r" data-keep>${purse()}<div class="lvl"><div><b class="lv">Level ${l}</b><span class="dim">Highest in Act ${S.act}: ${cap}</span></div>${l < cap ? `<button class="main" data-lv="${h}" ${S.light >= cost ? '' : 'disabled'}>Level up<small>${cost} Hourlight</small></button>` : '<span class="goldt">At the limit for this act</span>'}</div>
<div class="quad four">${[['health', maxHp(h), 'Health'], ['damage', '+' + (stat(h, 'dmg') + S.rooms.forge), 'Damage'], ['ward', '+' + stat(h, 'wp'), 'Ward'], ['heal', '+' + stat(h, 'heal'), 'Healing']].map(x => `<div>${gi(x[0])}<b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>${h === S.hero ? '' : `<button data-p="${h}" ${inP || S.party.length < 3 ? '' : 'disabled'}>${inP ? 'Leave at home' : S.party.length < 3 ? 'Bring into the party' : 'The party is full'}</button>`}
${head('Talents')}${TALENTS[h].map((p, i) => `<div class="tal"><span>Level ${TAL[i]}</span>${p.map((t, j) => `<button data-tal="${TAL[i]}" data-j="${j}" aria-pressed="${S.tal[h]?.[TAL[i]] === j}" ${l >= TAL[i] ? '' : 'disabled'}><b>${t[0]}</b>${sText(t[1])}</button>`).join('')}</div>`).join('')}
${head('Weapon')}${w ? wrow(w, forgeBtn(w)) : '<p class="dim">Nothing equipped. The shop sells weapons for everyone.</p>'}${mine.filter(x => x !== w).map(x => wrow(x, `<button data-eq="${x}" data-h="${h}">Equip</button>`)).join('')}
${head('Skills')}<div class="skl">${[...new Set([...DECKS[h], ...(S.learned[h] || [])])].map(c => `<div><span class="slot">${artCard(c)}</span><span><b>${CARDS[c].n}</b>${describe(c, h)}</span></div>`).join('')}</div></div></div>`;
}
let seen = null; // what the inventory is showing
const shopTab = () => { const card = (k, n, d, c, btn) => `<div class="ware ${c}"><span class="glow">${artIcon(k)}</span><h3>${n}</h3><p>${d}</p>${btn}</div>`;
  return `${head('Weapons')}<div class="wares">${Object.entries(WEAPONS).filter(([k, w]) => w.g && !S.weapons.includes(k)).map(([k, w]) => { const h = S.roster.find(x => wOwner(k, x)); return card(k, w.n, h ? `<b>${esc(first(h))}</b><br>${sText(w.s)}` : 'For someone you have not met yet', h ? '' : 'far', `<button data-buy="${k}" ${h && S.gold >= w.g ? '' : 'disabled'} aria-label="Buy ${w.n} for ${w.g} Gilt Crowns">${coin('gold')}${w.g}</button>`); }).join('') || '<p>You own every weapon here.</p>'}</div>${head('Items')}<div class="wares">${Object.entries(ITEMS).map(([k, t]) => card(k, t.n, `${t.t}<br><b>${S.items[k]} held</b>`, '', `<button data-it="${k}" ${S.gold >= t.g ? '' : 'disabled'} aria-label="Buy ${t.n} for ${t.g} Gilt Crowns">${coin('gold')}${t.g}</button>`)).join('')}</div>`; };
const bagTab = () => {
  const has = k => S.weapons.includes(k) || Object.hasOwn(ITEMS, k); if (!has(seen)) seen = S.equip[S.hero] || S.weapons[0]; const k = seen, W = WEAPONS[k], T = ITEMS[k], o = W && S.roster.find(x => wOwner(k, x)), on = W && S.roster.find(x => S.equip[x] === k);
  const cell = (x, n, off) => `<button class="cell ${off ? 'none' : ''}" data-see="${x}" aria-pressed="${x === k}" aria-label="${(WEAPONS[x] || ITEMS[x]).n}">${artIcon(x)}${n ? `<b>${n}</b>` : ''}</button>`;
  return `<div class="topline"><h2 class="ttl">Inventory</h2>${purse()}</div><div class="bag"><div>${head('Weapons')}<div class="cells">${S.weapons.map(x => cell(x, S.wlv[x] ? '+' + S.wlv[x] : '')).join('')}</div>${head('Items')}<div class="cells">${Object.keys(ITEMS).map(x => cell(x, S.items[x], !S.items[x])).join('')}</div></div><div class="show"><div class="stand">${RING()}${artIcon(k)}</div><div><h2>${(W || T).n}${S.wlv[k] ? ` +${S.wlv[k]}` : ''}</h2><p class="goldt">${W ? (on ? `Equipped by ${esc(first(on))}` : o ? `For ${esc(first(o))}` : 'Not equipped') : `${S.items[k]} held`}</p>${rule()}<p>${W ? wText(k) : T.t + ' Used in battle.'}</p><div class="row">${W ? forgeBtn(k) + (!on && o ? `<button data-eq="${k}" data-h="${o}">Equip on ${esc(first(o))}</button>` : '') : ''}</div></div></div></div>`;
};
const restoreTab = () => { const lv = Object.values(S.rooms).reduce((a, b) => a + b, 0); return `<div class="topline"><h2 class="ttl">House repairs</h2>${purse()}</div><div class="hv"><div class="bg" style="filter:saturate(${.45 + lv * .08}) brightness(${.6 + lv * .06})">${im(own('bg_gate'))}</div><div class="purse"><b>${lv} of 8</b> repairs</div></div><div class="wares four">${Object.entries(ROOMS).map(([k, r]) => { const l = S.rooms[k]; return `<div class="ware"><span class="glow">${artIcon(k)}</span><h3>${r.n}</h3><p>${r.t[l]}${l < 2 ? `<br><b>Next:</b> ${r.t[l + 1]}` : ''}</p>${l < 2 ? `<button data-room="${k}" ${S.gold >= r.g[l] ? '' : 'disabled'} aria-label="${l ? 'Finish' : 'Repair'} ${r.n} for ${r.g[l]} Gilt Crowns">${l ? 'Finish' : 'Repair'} ${coin('gold')}${r.g[l]}</button>` : '<span class="goldt">Fully restored</span>'}</div>`; }).join('')}</div>`; };
const patrolTab = () => `<div class="topline"><h2 class="ttl">Patrols</h2>${purse()}</div><p class="lead">Patrols can be repeated to earn what your party needs to grow.</p><div class="wares pat">${Object.entries(FIGHTS).filter(([, f]) => f.patrol === 1).map(([k, f]) => `<div class="ware ${S.act >= f.act ? '' : 'far'}"><span class="foeart">${artChar(FOES[f.f[0]].c || f.f[0])}</span><h3>${f.n.replace('Patrol: the', 'The')}</h3><p>${f.d}</p><p class="gain"><span>${coin('light')}${f.light}</span><span>${coin('iron')}${f.iron}</span><span>${coin('gold')}${f.gold}</span><span class="xpt">${f.xp} XP</span></p>${S.act >= f.act ? `<button class="main" data-pat="${k}">Set out</button>` : `<span class="goldt">Opens in Act ${f.act}</span>`}</div>`).join('')}</div>`;
function wire(again) { // buttons shared by the main menu and the house
  const on = (s, f) => app.querySelectorAll(`[${s}]`).forEach(b => b.onclick = () => { const k = () => [...app.querySelectorAll('[data-keep]')], y = k().map(e => e.scrollTop); f(b); save(); again(); k().forEach((e, i) => e.scrollTop = y[i] || 0); });
  on('data-see', b => { seen = b.dataset.see; snd('click'); });
  on('data-who', b => { picked = b.dataset.who; }); on('data-lv', b => { const h = b.dataset.lv; S.light -= levelCost(level(h)); S.lv[h] = level(h) + 1; snd('heal'); toast(TAL.includes(S.lv[h]) ? `Level ${S.lv[h]}. A talent is ready to choose` : `${first(h)} is now level ${S.lv[h]}`); });
  on('data-tal', b => { const h = S.roster.includes(picked) ? picked : S.hero; (S.tal[h] ||= {})[b.dataset.tal] = +b.dataset.j; snd('shield'); }); on('data-forge', b => { const w = b.dataset.forge, c = forgeCost(S.wlv[w] || 0); S.gold -= c.gold; S.iron -= c.iron; S.wlv[w] = (S.wlv[w] || 0) + 1; snd('steel'); toast(`${WEAPONS[w].n} +${S.wlv[w]}`); });
  on('data-room', b => { const k = b.dataset.room; S.gold -= ROOMS[k].g[S.rooms[k]++]; S.ren++; S.xp += ROOMXP; snd('steel'); toast(`${ROOMS[k].n} repaired. +1 renown, +${ROOMXP} XP`); });
  on('data-buy', b => { const k = b.dataset.buy; S.gold -= WEAPONS[k].g; learn(k); S.equip[S.roster.find(h => wOwner(k, h))] = k; toast(`${WEAPONS[k].n} bought and equipped`); });
  on('data-eq', b => { S.equip[b.dataset.h] = b.dataset.eq; }); on('data-it', b => { S.gold -= ITEMS[b.dataset.it].g; S.items[b.dataset.it]++; });
  on('data-p', b => { const h = b.dataset.p; S.party = S.party.includes(h) ? S.party.filter(x => x !== h) : [...S.party, h]; });
  app.querySelectorAll('[data-pat]').forEach(b => b.onclick = () => battle(b.dataset.pat, again));
}
function house(title, tab, retry, menu) { // menu: opened from the main menu, so it leads back there
  music.play('manor');
  B = null; const node = STORY[S.i]?.[0], T = { build: buildTab, shop: () => `<div class="topline"><h2 class="ttl">Shop</h2>${purse()}</div>${shopTab()}`, restore: restoreTab, patrol: patrolTab }, again = t => house(title, t, retry, menu);
  app.innerHTML = `<section class="screen hub in-house p-${{ build: 'characters' }[tab] || tab}">${artBg({ build: 'court', shop: 'hall', restore: 'hall', patrol: 'gate' }[tab])}<div class="velvet"></div><header><button class="brand" id="menu" aria-label="Main menu">${crest}</button><nav aria-label="House">${[['build', 'Characters'], ['shop', 'Shop'], ['restore', 'Repairs'], ['patrol', 'Patrols']].map(([k, n]) => `<button data-t="${k}" ${k === tab ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</nav><button class="main" id="on">${menu ? 'Main menu' : S.done ? 'Back' : retry ? (node === 'battle' ? 'To the battle' : 'Back to story') : 'Continue story'}</button></header><div class="pg" data-keep>${T[tab]()}</div></section>`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => again(b.dataset.t)); $('#menu').onclick = () => { cloud(); home(); };
  $('#on').onclick = () => { if (menu) return home(); if (S.done) return ending(); if (!retry) { S.i++; cloud(); } save(); step(); };
  wire(() => again(tab));
}

/* art workshop */
const SLOTS = {
  cuts: Object.entries(CUTS).map(([id, c]) => ({ id, n: c.n, d: 'Full-screen cutscene painting. Attach the matching character images as references.', p: `${c.p} Cinematic composition, strong emotion, main subjects above the lower quarter so captions stay readable. ${STYLE} Widescreen 16:9, 1920x1080, no text.`, a: () => bgSvg('heavens') })),
  chars: Object.entries(CHARS).map(([id, c]) => ({ id, n: c.n, d: `${c.role}. ${c.bio}`, p: `${c.p} ${STYLE} ${CUT}`, a: () => charSvg(id, BEAST[id] ? undefined : FACE) })),
  places: Object.entries(PLACES).map(([id, c]) => ({ id: 'bg_' + id, n: c.n, d: 'Story and battle background.', p: `${c.p} No people. Open space in the lower third for text. ${STYLE} Wide establishing shot, landscape 16:9, 1920x1080, no text.`, a: () => bgSvg(id) })),
  skills: Object.entries(CARDS).map(([id, c]) => ({ id: 'card_' + id, n: c.n, sq: 1, d: `${c.o === 'mc' ? 'Either heir' : CHARS[c.o].n}. Costs ${c.c}.`, p: `Skill card illustration: ${c.a}. Dramatic close-up, strong silhouette readable at small size. ${STYLE} Landscape 4:3, no text, no frame.`, a: () => glyph(c.fx) })),
  gear: [...Object.entries(WEAPONS).map(([id, w]) => [id, w, sText(w.s)]), ...Object.entries(ITEMS).map(([id, t]) => [id, t, t.t])].map(([id, w, d]) => ({ id: 'item_' + id, n: w.n, sq: 1, d, p: `Game item icon: ${w.p}. Single object, centred, slight three-quarter tilt. ${STYLE} Square 1:1, plain transparent background, no text.`, a: () => icon(id) })),
  ui: Object.entries(UIPROMPTS).map(([id, u]) => ({ id, n: u.n, d: 'Part of the website design.', p: u.p, none: 1 }))
};
function workshop(tab) {
  const names = { chars: 'Characters', places: 'Places', skills: 'Skill cards', gear: 'Weapons and items', cuts: 'Cutscenes', ui: 'Website design', plot: 'Chapter plot' }, L = SLOTS[tab];
  app.innerHTML = `<section class="screen scrolls">${menuBg()}<div class="wrap"><div class="row" style="justify-content:space-between"><h2>Art workshop</h2><div class="row">${sendBtn()}<button id="bk">Back to title</button></div></div><p style="max-width:68ch;margin-top:10px">Copy a prompt into your image generator, then place the result here to see it in the game straight away. Placed images stay in this browser only.</p><div class="tabs" role="tablist">${Object.entries(names).map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${L ? `<div class="row" style="margin-bottom:14px"><button id="all">Copy all ${L.length} prompts</button></div><div class="grid">${L.map((s, i) => `<div class="box ws"><div class="ic ${s.sq ? 'sq' : ''}">${own(s.id) ? im(own(s.id), s.n) : s.a ? s.a() : `<svg viewBox="0 0 100 130"><path d="${star(50, 65, 34)}" fill="#dcb76e"/></svg>`}</div><div><h3>${s.n}</h3><p class="dim">${s.d}</p></div><p class="pr" tabindex="0">${esc(s.p)}</p><div class="row"><button data-cp="${i}">Copy prompt</button>${s.none ? '' : `<button class="plain" data-up="${i}">${own(s.id) ? 'Replace image' : 'Place image'}</button>${MINE[s.id] ? `<button class="plain" data-rm="${i}">Remove</button>` : ''}`}</div></div>`).join('')}</div><input type="file" id="file" accept="image/png,image/jpeg,image/webp" hidden>` : `<div class="road">${ROADMAP.map(r => `<div><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join('')}</div>`}</div></section>`;
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { const m = modal(`<h3>Select and copy</h3><textarea rows="10" style="width:100%;font:16px Alegreya,serif;background:#1b0710;color:inherit">${esc(t)}</textarea><button class="main" data-x>Close</button>`); $('textarea', m).select(); } };
  const keep = () => { const y = $('.scrolls').scrollTop; workshop(tab); $('.scrolls').scrollTop = y; };
  $('#bk').onclick = title; app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => workshop(b.dataset.t)); if (!L) return; let cur;
  $('#all').onclick = () => copy(L.map(s => `${s.n}\n${s.p}`).join('\n\n')); app.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copy(L[b.dataset.cp].p));
  app.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { cur = L[b.dataset.up].id; $('#file').value = ''; $('#file').click(); });
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { await dropArt(L[b.dataset.rm].id); keep(); });
  $('#file').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await putArt(cur, f); keep(); } catch { toast('That file could not be read as an image'); } };
}
const GH = window.GH = { over: null, get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, set speed(v) { SPEED = v; }, fresh, battle, play, endTurn, ult, useItem, house, workshop, step, act, playSide };
window.addEventListener('load', () => Object.entries(ART).forEach(([k, u]) => { if (CHARS[k] || /^(bg|card|item)_/.test(k)) new Image().src = u; }));
applySet();
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ i: $('.hub,.home') ? null : S && S.i, u: U.name }));
const boot = d => { loadLocal(); if (API) { title(!!P.user); whoami(); } else if (d?.u) { U.name = d.u; d.i != null && heir() && !heir().done ? startStory() : hub('home'); } else title(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
loadArt().then(() => { if (Object.keys(MINE).length && $('.home')) home(); });
