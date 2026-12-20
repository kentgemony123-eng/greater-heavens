// Engine: saves, effects, menus and battles. Story, stages and the character draw are in god.js.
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
let S = null, B = null, muted = false, P = { v: 3, saves: {}, hero: null, user: null }, dirty = 0, lastCloud = 0;

const fresh = (hero, name) => ({ v: 3, sv: 3, hero, name, act: 1, gold: 0, light: 0, iron: 0, writ: 0, pity: 0, peak: 0, echo: {}, cs: [], st: [], rift: 0, party: [hero], own: [hero], lv: {}, tal: {}, wlv: {}, items: { elixir: 1, starwater: 0, phial: 1 }, weapons: ['rust'], equip: { [hero]: 'rust' }, learned: {}, gear: [], worn: {}, at: 0, got: [], xp: 0, al: 1 });
const OLDXP = [[5,40],[13,65],[19,165],[21,185],[23,225],[41,250],[43,290],[50,310],[51,410],[64,450],[69,475],[70,500],[72,540],[88,640],[90,660],[97,700],[105,800],[108,825],[119,845],[122,885],[129,985],[142,1005],[145,1045],[159,1070],[162,1110],[166,1210],[173,1235],[175,1260],[177,1285],[188,1305],[192,1405],[194,1505],[204,1525],[218,1565]];
const OLDXP2 = [[5,40],[17,60],[18,85],[24,185],[31,225],[68,250],[70,290],[77,310],[78,410],[91,450],[96,475],[97,500],[99,540],[116,640],[118,660],[125,700],[133,800],[136,825],[148,845],[151,885],[158,985],[181,1005],[184,1045],[207,1070],[210,1110],[214,1210],[221,1230],[223,1255],[225,1280],[227,1305],[239,1325],[246,1425],[248,1525],[259,1545],[277,1585]];
const OLDROOM = { forge: [60, 110], infirmary: [50, 100], walls: [50, 100], observatory: [60, 110] }, OLDSIDE = { seeds: 'wool', wall: 'plate', nights: 'nightbook', toll: 'tollbrace' };
function retold(o) { // the two earlier versions of the game: account XP from the story is kept, and repairs are paid back
  if (!o || typeof o !== 'object' || o.sv >= 3) return o; const two = o.sv >= 2, at = Math.max(+o.far || 0, o.done ? 999 : +o.i || 0, !two && Array.isArray(o.weapons) && o.weapons.includes('dawnfall') ? 140 : 0), was = (two ? OLDXP2 : OLDXP).filter(x => x[0] <= at).pop();
  const back = Object.entries(OLDROOM).reduce((a, [k, c]) => a + c.slice(0, Math.max(0, Math.min(2, o.rooms?.[k] | 0))).reduce((x, y) => x + y, 0), 0), gear = [...(Array.isArray(o.gear) ? o.gear : []), ...(Array.isArray(o.side) ? o.side : []).map(q => OLDSIDE[q]).filter(Boolean)];
  return { ...o, sv: 3, xp: (+o.xp || 0) + (was ? was[1] : 0), gold: (+o.gold || 0) + back, gear, act: 1, cs: [], st: [], rift: 0, writ: 0, echo: {} };
}
function tidy(o) { // saves come from storage, so check every field before use
  o = retold(o);
  if (!o || typeof o !== 'object' || !HEIRS.includes(o.hero)) return null;
  const f = fresh(o.hero, String(o.name || '').slice(0, 16) || CHARS[o.hero].n.split(' ')[0]), int = (x, m, d = 0) => Number.isFinite(x) ? Math.max(0, Math.min(m, Math.floor(x))) : d, list = (a, ok) => Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && ok(x)))] : [], map = (m, ok, v) => Object.fromEntries(Object.entries(m && typeof m === 'object' ? m : {}).filter(([k]) => ok(k)).map(([k, x]) => [k, v(x, k)]));
  const hero = h => Object.hasOwn(CHARS, h) && CHARS[h].play && (h === o.hero || !HEIRS.includes(h)), wpn = w => Object.hasOwn(WEAPONS, w);
  f.got = list(o.got, k => /^[\w-]{1,30}$/.test(k)).slice(-200); for (const k of ['gold', 'light', 'iron', 'writ']) f[k] = int(o[k], 99999); f.pity = int(o.pity, DRAW.pity); f.peak = int(o.peak, DRAW.peak); f.rift = int(o.rift, RIFT); f.st = list(o.st, k => Object.hasOwn(FIGHTS, k)); f.cs = list(o.cs, k => /^\d{1,2}$/.test(k)); f.echo = map(o.echo, hero, x => int(x, DRAW.echo)); f.at = int(o.at, 9e15);
  f.own = [o.hero, ...list(o.own, h => hero(h) && h !== o.hero)]; f.gear = list(o.gear, k => Object.hasOwn(GEAR, k)); f.party = [o.hero, ...list(o.party, h => f.own.includes(h) && h !== o.hero)].slice(0, 3);
  f.lv = map(o.lv, hero, x => int(x, 15, 1) || 1); f.tal = map(o.tal, hero, t => map(t, k => TAL.includes(+k), x => x ? 1 : 0)); f.weapons = list(o.weapons, wpn); if (!f.weapons.length) f.weapons = ['rust']; f.wlv = map(o.wlv, k => Object.hasOwn(EQ, k), x => int(x, 5));
  f.equip = map(o.equip, hero, (w, h) => wpn(w) && f.weapons.includes(w) && (WEAPONS[w].heir ? h === o.hero : WEAPONS[w].c === CLASS[h]) ? w : null); f.learned = map(o.learned, hero, a => list(a, c => Object.hasOwn(CARDS, c)));
  f.items = { ...f.items, ...map(o.items, k => Object.hasOwn(ITEMS, k), x => int(x, 99)) };
  f.xp = int(o.xp, 999999); f.al = int(o.al, 99) || acc(f).l; f.act = tier(f); return settle(f, o);
}
const tidyAll = p => { const o = { v: 3, saves: {}, hero: null, user: typeof p?.user === 'string' ? p.user : null }; for (const h of HEIRS) { const t = tidy(p?.saves?.[h]); if (t && t.hero === h) o.saves[h] = t; } const k = Object.keys(o.saves); o.hero = k.length === 1 ? k[0] : o.saves[p?.hero] ? p.hero : null; if (o.hero) o.saves = { [o.hero]: o.saves[o.hero] }; return o; };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
const save = () => { grow(S); S.at = Date.now(); P.saves[S.hero] = S; P.hero = S.hero; dirty = 1; if (SPEED) persist(); if (Date.now() - lastCloud > 24e4) cloud(); };
function loadLocal() {
  try { P = tidyAll(JSON.parse(localStorage.getItem(KEY))); } catch { }
}
const nameOf = id => id === S?.hero ? S.name : CHARS[id].n, first = id => nameOf(id).split(' ')[0];
const owns = (card, h) => CARDS[card].o === h || (CARDS[card].o === 'mc' && HEIRS.includes(h));
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };

/* sound */
let AC;
function snd(k) {
  if (muted || !SPEED || !SET.vol) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, tone = (f, d, type = 'sine', g = .09, to = f, at = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + d); a.gain.setValueAtTime(g * SET.vol / 70, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(a).connect(AC.destination); o.start(t + at); o.stop(t + at + d); };
    ({ pillar: () => { tone(62, .9, 'triangle', .22, 30); tone(150, .3, 'square', .05, 40); tone(1046, 1.1, 'sine', .04, 1040, .05); }, slash: () => tone(900, .18, 'sawtooth', .05, 160), steel: () => { tone(1400, .25, 'square', .03, 700); tone(160, .2, 'triangle', .12, 60); }, shield: () => { tone(330, .5, 'triangle', .1); tone(495, .5, 'sine', .07); }, clock: () => [0, .12, .24].forEach(a => tone(1250, .06, 'square', .03, 1000, a)), stars: () => { [880, 1174, 1568].forEach((f, i) => tone(f, .4, 'sine', .06, f / 2, i * .08)); tone(110, .5, 'triangle', .14, 40, .25); }, lances: () => [700, 900, 1100, 1300].forEach((f, i) => tone(f, .2, 'triangle', .06, 200, i * .06)), heal: () => [523, 659, 784].forEach((f, i) => tone(f, .5, 'sine', .07, f, i * .1)), needle: () => [0, .07, .14].forEach(a => tone(2000, .08, 'triangle', .05, 900, a)), fire: () => { tone(220, .5, 'sawtooth', .06, 50); tone(90, .5, 'triangle', .12, 40); }, claw: () => { tone(200, .22, 'sawtooth', .07, 60); }, shadow: () => tone(140, .7, 'sawtooth', .05, 45), ult: () => { [262, 392, 523, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', .07, f, i * .12)); tone(60, 1.6, 'sawtooth', .08, 30, .6); }, click: () => tone(600, .05, 'sine', .03) })[k]?.();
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
function pillar(g, x, top, bot, w) { // a column of light from the Waypoint
  if (bot - top < 4) return; g.globalCompositeOperation = 'lighter'; const a = g.globalAlpha; for (const [k, c, o] of [[1.9, '#ffcf6a', .28], [1.1, '#ffe7a8', .5], [.46, '#ffffff', .95]]) { const q = w * k / 2, gr = g.createLinearGradient(x - q, 0, x + q, 0); gr.addColorStop(0, c + '00'); gr.addColorStop(.5, c); gr.addColorStop(1, c + '00'); g.globalAlpha = a * o; g.fillStyle = gr; g.fillRect(x - q, top, q * 2, bot - top); }
}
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
    if (k === 'clock') dial(x, y, 100, .9);
    if (k === 'ult') { // the Waypoint's Light comes down on each target
      const pw = Math.max(64, Math.min(150, w * .46)), base = y + h * .46, d = els.indexOf(el) * 130; setTimeout(() => { shape(1.5, (t, g) => { const e = Math.min(1, t * 1.5 / .24) ** 2; g.globalAlpha = t > .72 ? (1 - t) / .28 : 1; pillar(g, x, -60 - (1 - e) * innerHeight, base - (1 - e) * (base + 80), pw); }); go(); }, d);
      setTimeout(() => { ring(x, base, pw * 2.2, '#e6faff'); part(x, base, 46, { c: ['#fff', '#ffe7a8', '#f7c948'], s: 620, a: -1.57, g: 900, w: pw, r: 5 }); shake(app); snd('pillar'); go(); }, d + 240);
    }
    if (k === 'needle') for (let i = 0; i < 4; i++) setTimeout(() => { const o = (i - 1.5) * 26; shape(.26, (t, g) => { const px = sx + (x - sx) * t, py = sy + (y + o - sy) * t, a = Math.atan2(y + o - sy, x - sx); g.strokeStyle = '#f4fbff'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(a) * 85, py - Math.sin(a) * 85); g.stroke(); }); setTimeout(() => { part(x, y + o, 10, { c: ['#fff', '#b9e6c9'], s: 260 }); go(); }, 250); go(); }, i * 60);
    if (k === 'fire') { shape(.3, (t, g) => { const px = sx + (x - sx) * t, py = sy + (y - sy) * t - Math.sin(t * 3.14) * 90; g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(px, py, 17, 0, 7); g.fill(); part(px, py, 3, { c: FIRE, s: 60, m: .5, r: 7 }); }); setTimeout(() => { part(x, y, 46, { c: FIRE, s: 330, r: 10, m: .8 }); part(x, y + h * .25, 40, { c: FIRE, s: 260, a: -1.57, w, r: 11, m: 1 }); ring(x, y, 130, '#ff8a35'); go(); }, 290); }
    if (k === 'shadow') { shape(.8, (t, g) => { g.translate(x, y); g.globalAlpha = 1 - t; g.strokeStyle = '#b06cff'; for (let i = 0; i < 7; i++) { g.rotate(.9); g.lineWidth = 8 * (1 - t); g.beginPath(); g.arc(50 * (1 - t), 0, 110 * (1 - t) + 14, t * 4, t * 4 + 1.9); g.stroke(); } }); part(x, y, 40, { c: DARK, s: 280, m: 1 }); }
  }
  go();
  if (k === 'ult') { const [x, y] = mid(els[0]); await wait(330 + els.length * 130); shape(.5, (t, g) => { g.globalAlpha = (1 - t) * .7; g.fillStyle = '#fff3cf'; g.fillRect(0, 0, innerWidth, innerHeight); }); part(x, y, 90, { c: GOLD, s: 900, k: 'star', r: 8, m: 1.2 }); go(); }
  return wait(({ stars: 640, lances: 480, needle: 430, fire: 400, ult: 400, heal: 380, shadow: 420 })[k] || 260);
}
const ring = (x, y, R, c) => shape(.45, (t, g) => { g.globalAlpha = 1 - t; g.strokeStyle = c; g.lineWidth = 9 * (1 - t); g.beginPath(); g.ellipse(x, y, R * t, R * t * .7, 0, 0, 7); g.stroke(); });
const dial = (x, y, R, m) => shape(m, (t, g) => { const e = Math.min(1, t * 3); g.translate(x, y); g.globalAlpha = t > .6 ? (1 - t) * 2.5 : 1; g.strokeStyle = '#8fd8ee'; g.lineWidth = R * .035; g.beginPath(); g.arc(0, 0, R * e, 0, 7); g.stroke(); g.strokeStyle = '#dcb76e'; g.beginPath(); g.arc(0, 0, R * .86 * e, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillStyle = '#e6faff'; g.fillRect(-R * .015, -R * .82 * e, R * .03, R * .13); } for (const [s, l] of [[-9, .7], [-2, .45]]) { g.save(); g.rotate(t * s); g.fillRect(-R * .02, -R * l * e, R * .04, R * l * e); g.restore(); } });
const shake = el => { if (!el || calm || !SPEED) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const num = (el, t, c) => { if (!SPEED || !el) return; const [x, y] = mid(el), n = document.createElement('div'); n.className = 'num'; n.textContent = t; n.style.cssText = `left:${x + (Math.random() - .5) * 50}px;top:${y - 30}px;color:${c}`; document.body.append(n); setTimeout(() => n.remove(), 1000); };

/* art: uploaded (this browser) > ART map > built-in drawing */
const MINE = {};
const own = id => MINE[id] || (ART[id] && { url: ART[id], cut: /\.(png|webp)$/.test(ART[id]) });
const im = (a, alt = '') => `<img src="${esc(a.url)}" alt="${esc(alt)}" class="${a.cut ? 'cut' : ''}">`;
const artChar = (id, box, fit) => box === FACE && FACES[id] && !MINE[id] ? `<img class="face" src="${FACES[id]}" alt="${esc(CHARS[id].n)}">` : own(id) ? im(own(id), CHARS[id].n) : charSvg(id, box, fit);
const artBg = id => `<div class="bg">${own('bg_' + id) ? im(own('bg_' + id)) : bgSvg(id)}</div>`;
const artCard = id => own('card_' + id) ? im(own('card_' + id)) : glyph(CARDS[id].fx);
const artIcon = id => own('item_' + id) ? im(own('item_' + id)) : icon(id);
const crest = '<img class="crest" src="' + ART.ui_crest + '" alt="">';
const FACE = '70 40 260 330';

/* title, main menu and its pages */
const where = s => s.st.length ? `Stage ${FIGHTS[s.st.filter(k => FIGHTS[k].st).pop()]?.st || '1-1'} cleared` : s.cs.length ? 'Chapter I, cutscene 1 watched' : 'Chapter I, not started';
const heir = () => P.hero ? P.saves[P.hero] : null;
const home = () => { B = null; if (S && heir()) persist(); U.name ? hub('home') : title(); };
function title(wait) {
  S = null; B = null; music.play('theme');
  app.innerHTML = `<section class="screen">${artBg('chamber')}<div class="home"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"></h1><p class="sub t">Chapter I: The Creator and the First Hero</p><p class="sub">One of them does not belong to this world. Find him before it ends.</p><div class="row">${wait ? '<button class="main" disabled>Opening your profile</button>' : API ? '<button class="main" id="in">Sign in to play</button><button id="up">Create a profile</button>' : '<button class="main" id="pv">Open the preview</button>'}</div>${API ? '' : '<p class="dim">Sign-in is on the live site. This copy keeps progress in this browser.</p>'}</div>${music.btn()}</section>`;
  CUT.title($('.screen'));
  if ($('#in')) { $('#in').onclick = () => signin('signin'); $('#up').onclick = () => signin('signup'); } if ($('#pv')) $('#pv').onclick = () => { U.name = 'Preview'; hub('home'); };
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
const CUR = { gold: 'Gilt Crowns', light: 'Hourlight', iron: 'Star Iron', writ: 'Faded Writs' };
const coin = k => own('item_cur_' + k) ? `<span class="gi cur">${im(own('item_cur_' + k))}</span>` : gi(SICON[k] ? k : 'renown');
const purse = () => `<div class="coins">${['gold', 'light', 'iron', 'writ'].map(k => `<span title="${CUR[k]}">${coin(k)}<b>${S[k]}</b><small>${CUR[k]}</small></span>`).join('')}</div>`;
const quad = a => `<div class="quad">${a.map(([i, v, t]) => `<div>${gi(i)}<b>${v}</b><span>${t}</span></div>`).join('')}</div>`;
const big = t => { const s = String(t); return `<h2 class="big-name" style="--n:${Math.max(6, s.length)}">${esc(s)}</h2>`; };
const noHeir = t => `<div class="box one"><h3>Choose your character first</h3><p>${t}</p><div class="row"><button class="main" data-nav="story">Start the story</button></div></div>`;
const ff = id => `<div class="ff" data-c="${id}">${artChar(id)}</div>`;
const PAGEBG = { home: 'sylvarenne', story: 'chamber', battle: 'palace', draw: 'chamber', profile: 'palace', characters: 'starwell', inventory: 'chapel', shop: 'palace', mail: 'sky', friends: 'sky', settings: 'sky' };
function hub(page) {
  music.play(['characters', 'inventory', 'shop'].includes(page) ? 'manor' : page === 'battle' ? 'road' : 'theme'); B = null; S = heir(); const s = S, h = s?.hero;
  const V = {
    home: () => `<div class="hero-fig">${RING()}${s ? ff(h) : `<div class="pair">${ff('sera')}${ff('caelum')}</div>`}</div><div class="start"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"><i class="shine" style="--l:url('${new URL(ART.ui_logo, document.baseURI)}')"></i></h1><h2>Chapter I: The Creator and the First Hero</h2><p>${goalOf(s)}</p>${s ? accBar(s) : ''}${homeGrid(s)}</div>`,
    story: () => storyPage(s), battle: () => s ? battlePage(s) : `<h2 class="ttl">Battle</h2>${noHeir('Battles open after the first cutscene.')}`, draw: () => s ? drawPage(s) : `<h2 class="ttl">Draw</h2>${noHeir('You can draw characters after the first cutscene.')}`,
    profile: () => `<div class="tri"><div class="l"><p class="kick">Profile</p>${big(U.name)}<p class="goldt">${s ? esc(s.name) : 'No character yet'}</p>${idTag()}${rule()}${s ? accBar(s) + quad([['level', level(h), 'Level'], ['people', s.own.length, 'Characters'], ['damage', s.st.filter(k => FIGHTS[k].st).length + '<small> of 3</small>', 'Stages'], ['renown', s.rift, 'Rift floor']]) : '<p>You choose your own character once, at the start of the story.</p><div class="row"><button class="main" data-nav="story">Start the story</button></div>'}</div><div class="c">${RING()}${s ? artChar(h) : ''}</div><div class="r">${s ? `${head('Story')}<p class="lead">${where(s)}</p><p class="dim">${goalOf(s)}</p>${rule()}${head('Party')}<div class="plist">${s.party.map(r => `<div>${dia(artChar(r, FACE))}<span><b>${esc(first(r))}</b>Level ${level(r)}</span></div>`).join('')}</div>` : ''}</div></div>`,
    characters: () => s ? buildTab() : `<h2 class="ttl">Characters</h2>${noHeir('Your characters appear here once the story begins.')}`,
    inventory: () => s ? bagTab() : `<h2 class="ttl">Inventory</h2>${noHeir('Weapons and items you find are kept here.')}`,
    shop: () => s ? `<div class="topline"><h2 class="ttl">Shop</h2>${purse()}</div>${shopTab()}` : `<h2 class="ttl">Shop</h2>${noHeir('The shop opens after the first cutscene.')}`,
    mail: mailPage, friends: friendsPage,
    settings: () => `<h2 class="ttl">Settings</h2><div class="cols"><div class="box one">${head('Sound and text')}<label for="mvol">Music volume</label><input type="range" id="mvol" min="0" max="100" step="5" value="${SET.mon ? SET.music : 0}"><label for="vol">Effects volume</label><input type="range" id="vol" min="0" max="100" step="5" value="${SET.vol}"><span class="lab">Text speed</span><div class="row seg" id="spd">${[[1, 'Slow'], [2, 'Normal'], [5, 'Fast'], [999, 'Instant']].map(x => `<button data-v="${x[0]}" aria-pressed="${SET.speed === x[0]}">${x[1]}</button>`).join('')}</div><span class="lab">Battle effects and movement</span><div class="row seg" id="mot">${[[1, 'On'], [0, 'Reduced']].map(x => `<button data-v="${x[0]}" aria-pressed="${SET.fx === x[0]}">${x[1]}</button>`).join('')}</div></div>${API ? `<div class="box one">${head('Saving')}<p>Progress saves to your profile as you play.</p><div class="row"><button class="main" id="sv">Save now</button><button id="out">Sign out</button></div></div><form class="box one" id="cp" novalidate>${head('Change password')}<input type="text" name="username" autocomplete="username" value="${esc(U.name)}" hidden><label for="p0">Current password</label><input type="password" id="p0" autocomplete="current-password" maxlength="100"><label for="p1">New password, at least 8 characters</label><input type="password" id="p1" autocomplete="new-password" maxlength="100"><p id="ce" role="alert"></p><div class="row"><button>Change password</button></div></form><div class="box one">${head('Delete profile')}<p>Removes your profile, characters and progress for good.</p><div class="row"><button class="plain" id="del">Delete profile</button></div></div>` : `<div class="box one">${head('Profile')}<p>Saving to a profile, passwords and sign-out are on the live site.</p><div class="row"><button id="lv">Back to title</button></div></div>`}</div>`
  };
  app.innerHTML = `<section class="screen hub p-${page}">${artBg(PAGEBG[page])}<div class="velvet"></div><header><button class="brand" data-nav="home" aria-label="Main menu">${crest}</button><nav aria-label="Main menu">${NAV.map(([k, n, d]) => `<button data-nav="${k}" ${k === page ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>${n}</button>`).join('')}</nav><div class="who">${music.btn()}<span class="me"><i class="alv" title="Account level">${acc(s).l}</i><span>${esc(U.name)}</span></span></div></header><div class="pg" data-keep>${V[page]()}</div></section>`;
  app.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { snd('click'); hub(b.dataset.nav); }); if (s) wire(() => hub(page)); wireGod(page);
  wireSocial(page); if (page === 'settings') wireSettings(); if (page === 'home') menuLife(h, 'sylvarenne');
}
function wireSettings() {
  $('#mvol').oninput = e => { SET.music = +e.target.value; SET.mon = SET.music ? 1 : 0; music.set(); };
  $('#vol').oninput = e => { SET.vol = +e.target.value; keepSet(); }; $('#vol').onchange = () => snd('heal');
  app.querySelectorAll('#spd button').forEach(b => b.onclick = () => { SET.speed = +b.dataset.v; keepSet(); hub('settings'); }); app.querySelectorAll('#mot button').forEach(b => b.onclick = () => { SET.fx = +b.dataset.v; keepSet(); hub('settings'); });
  if ($('#lv')) $('#lv').onclick = () => { U.name = null; title(); }; if (!$('#sv')) return;
  $('#sv').onclick = async () => { dirty = 1; toast(await cloud(1) ? 'Saved to your profile' : 'Could not save. Try again in a moment'); };
  $('#out').onclick = async () => { if (dirty && !await cloud(1)) return toast('Your last progress has not been saved yet. Try again'); try { await call('signout'); } catch (e) { return toast(e.message); } leave(); };
  $('#cp').onsubmit = async e => { e.preventDefault(); const b = $('#cp button'); $('#ce').textContent = ''; b.disabled = true; try { await call('password', { old: $('#p0').value, password: $('#p1').value }); $('#p0').value = $('#p1').value = ''; toast('Password changed. Other devices are signed out'); } catch (x) { $('#ce').textContent = x.message; } b.disabled = false; };
  $('#del').onclick = () => { const d = modal('<h2>Delete your profile?</h2><p>Your profile, characters and progress are removed for good.</p><label for="dp">Password</label><input type="password" id="dp" autocomplete="current-password"><p id="de" role="alert"></p><div class="row"><button class="main" id="dy">Delete for good</button><button data-x>Keep it</button></div>'); $('#dy', d).onclick = async () => { try { await call('delete', { password: $('#dp', d).value }); leave(); toast('Profile deleted'); } catch (e) { $('#de', d).textContent = e.message; } }; };
}
function choose(then) { // one per profile, for good
  let h = null; const sv = P.saves, two = Object.keys(sv).length > 1;
  app.innerHTML = `<section class="screen scrolls">${artBg('palace')}<div class="wrap chz"><h2>${two ? 'Which character will you keep?' : 'Who are you in this world?'}</h2><p>${two ? 'Each profile has one character of its own. The other save is closed.' : 'You live in Sylvarenne, below the Ancient Tree. You have no title yet. Choose carefully, because you cannot change this later.'}</p><div class="pick">${HEIRS.map(c => `<button data-h="${c}" aria-pressed="false"><div class="ph">${artChar(c, '0 30 400 480', 'xMidYMax meet')}</div><div class="tx"><h3>${CHARS[c].n}</h3><p>${c === 'caelum' ? 'Fighter. Heavy blows on one enemy.' : 'Mage. Strikes every enemy at once.'}</p>${sv[c] ? `<p style="color:var(--sky)">Level ${sv[c].lv[c] || 1}</p>` : ''}</div></button>`).join('')}</div><div class="row">${two ? '' : '<label for="nm">Name</label><input type="text" id="nm" maxlength="16" style="max-width:230px" autocomplete="off">'}<button class="main" id="go" disabled>${two ? 'Keep this character' : 'Begin the story'}</button><button class="plain" id="bk">Back</button></div></div></section>`;
  let typed = 0; if ($('#nm')) $('#nm').oninput = () => typed = 1;
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { h = b.dataset.h; snd('shield'); app.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); if ($('#nm') && !typed) $('#nm').value = CHARS[h].n; $('#go').disabled = false; });
  $('#bk').onclick = home;
  $('#go').onclick = () => {
    const name = $('#nm')?.value.trim() || sv[h]?.name || CHARS[h].n, d = modal(`<h2>${two ? 'Keep' : 'Play as'} ${esc(name)}?</h2><p>You cannot change this later.</p><div class="row"><button class="main" id="yes">Yes</button><button data-x>Go back</button></div>`);
    $('#yes', d).onclick = () => { S = sv[h] || fresh(h, name); P.saves = { [h]: S }; P.hero = h; save(); cloud(1); then(); };
  };
}
function modal(html, cls = '') { const d = document.createElement('div'); d.className = 'over ' + cls; d.innerHTML = `<div>${html}</div>`; app.append(d); d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => d.remove()); return d; }
/* battle */
const deckOf = h => [...DECKS[h], ...(S.learned[h] || [])];
function value(e, h) { // numbers after weapons, rooms and might
  if (e.k === 'dmg') return e.v + stat(h, 'dmg') + (B?.might || 0);
  if (e.k === 'heal') return e.v + stat(h, 'heal'); if (e.k === 'ward') return e.v + stat(h, 'wp'); if (e.k === 'burn') return e.v + stat(h, 'burn'); return e.v;
}
const describe = (id, h) => CARDS[id].e.map(e => { const v = value(e, h); return ({ dmg: `${v} damage${e.h ? ` ${e.h} times` : ''}${e.all ? ' to all' : ''}`, ward: `${v} ward`, heal: e.all ? `Heal all ${v}` : `Heal the weakest ${v}`, burn: `${v} burn${e.all ? ' to all' : ''}`, mark: `Exposed ${v}`, weak: `Weaken ${v}`, draw: `Draw ${v}`, en: `+${v} resolve`, yr: `Light +${v}%`, might: `+${v} might` })[e.k]; }).join('. ') + '.';
const cardHtml = (c, i, o = {}) => { const C = CARDS[c.id]; return `<button class="card ${o.sel ? 'sel' : ''} ${o.deal ? 'deal' : ''}" data-c="${i}" style="--c:${CHARS[c.h].col};--d:${i * 70}ms" ${o.off ? 'disabled' : ''}><div class="ar">${artCard(c.id)}</div><span class="co" title="Resolve cost">${C.c}</span><span class="fr"></span><div class="cx"><div class="cn">${C.n}</div><div class="ct">${describe(c.id, c.h)}</div><div class="cw">${esc(first(c.h))}</div></div></button>`; };
const meta = f => FOES[f.id].c || f.id, foeName = f => FOES[f.id].n || CHARS[f.id].n;
const foeHp = (f, F, T) => Math.round(FOES[f].hp * (F.k || 1) * [1, 1.35, 1.65][T.length - 1]); // enemies last longer against a larger party
function battle(id, back, lost) {
  const F = FIGHTS[id], T = team(id); music.battle(id); B = { id, heroes: T.map(id => ({ id })) };
  B = { id, back, lost, bound: {}, turn: 0, en: 3, ward: 0, might: total('might'), years: Math.min(60, total('yr')), draw: shuffle(T.flatMap(h => deckOf(h).map(id => ({ id, h })))), hand: [], disc: [], sel: null, busy: 1, phase: 1, bag: { ...S.items },
    heroes: T.map(h => ({ id: h, hp: maxHp(h), max: maxHp(h), ally: 0 })), foes: F.f.map((f, i) => ({ id: f, k: F.k || 1, hp: foeHp(f, F, T), max: foeHp(f, F, T), ward: 0, str: 0, burn: 0, mark: 0, weak: 0, at: i })) };
  app.innerHTML = `<section class="screen">${artBg(F.bg)}<div class="bt"></div></section>`; return playerTurn();
}
const alive = a => a.filter(u => u.hp > 0);
const hEl = i => app.querySelector(`[data-hero="${i}"]`), fEl = i => app.querySelector(`[data-foe="${i}"] .pic`);
const foeMove = f => { const m = FOES[f.id].m; return m[f.at % m.length]; };
const foeDmg = (f, m) => Math.round((m.v * (1 + (f.k - 1) * 1.05) + f.str) * (f.weak ? .7 : 1));
function intent(f) { const m = foeMove(f), t = B.heroes[f.tgt]; const to = m.all ? 'everyone' : t ? nameOf(t.id).split(' ')[0] : ''; return `<b>${m.n}</b>${({ atk: () => `${foeDmg(f, m)}${m.h ? ` × ${m.h}` : ''} to ${esc(to)}`, drain: () => `${foeDmg(f, m)} to ${esc(to)}, heals itself`, ward: () => `Gains ${m.v} ward`, str: () => `Gains ${m.v} strength`, bind: () => `Silences ${esc(to)} for a turn`, steal: () => `Dims the Light by ${m.v}%` })[m.k]()}`; }
function draw() {
  const st = u => [u.ward && `Ward ${u.ward}`, u.str && `Strength ${u.str}`, u.burn && `Burn ${u.burn}`, u.mark && `Exposed ${u.mark}`, u.weak && `Weak ${u.weak}`].filter(Boolean).map(t => `<span>${t}</span>`).join('');
  const bar = u => `<div class="bar"><i style="width:${Math.max(0, u.hp / u.max * 100)}%"></i><b>${Math.max(0, u.hp)} / ${u.max}</b></div>`;
  const bt = $('.bt'); if (!bt) return; const sc = $('.hand')?.scrollLeft || 0, F = FIGHTS[B.id], mc = B.heroes.find(h => h.id === S.hero), full = B.years >= 100 && mc.hp > 0;
  const html = { head: `<h3>${F.n}</h3><div class="row"><span>Turn ${B.turn}</span>${music.btn()}<button class="plain" id="how">How to play</button><button class="plain" id="quit">Menu</button></div>`,
    heroes: B.heroes.map((h, i) => `<div class="unit hero ${h.hp > 0 ? '' : 'down'}" data-hero="${i}"><div class="pic">${artChar(h.id, FACE)}</div><div class="nm">${esc(nameOf(h.id).split(' ')[0])}${h.ally ? '<small>Ally</small>' : ''}</div>${bar(h)}</div>`).join(''),
    foes: B.foes.map((f, i) => `<button class="unit foe ${f.hp > 0 ? '' : 'down'}" data-foe="${i}" aria-label="${foeName(f)}"><div class="intent">${f.hp > 0 ? intent(f) : ''}</div><div class="pic ${FLIP.includes(meta(f)) ? 'flip' : ''}">${artChar(meta(f), BEAST[meta(f)] ? undefined : '0 30 400 480', 'xMidYMax meet')}</div><div class="nm">${foeName(f)}</div>${bar(f)}<div class="st">${st(f)}</div></button>`).join('') };
  if (!$('.field')) bt.innerHTML = `<div class="head">${html.head}</div><div class="field"><div class="side heroes">${html.heroes}</div><div class="side foes">${html.foes}</div></div><div class="ctl"></div><div class="hand" aria-label="Your skills"></div>`;
  else { // update in place so portraits and animations persist
    $('.head').innerHTML = html.head; B.heroes.forEach((h, i) => { const e = hEl(i); e.classList.toggle('down', h.hp <= 0); e.classList.toggle('bound', !!B.bound[i]); $('.bar', e).outerHTML = bar(h); });
    B.foes.forEach((f, i) => { const e = app.querySelector(`[data-foe="${i}"]`); e.classList.toggle('down', f.hp <= 0); $('.bar', e).outerHTML = bar(f); $('.st', e).innerHTML = st(f); $('.intent', e).innerHTML = f.hp > 0 ? intent(f) : ''; });
  }
  $('.field').classList.toggle('aim', B.sel != null);
  $('.ctl').innerHTML = `<div class="pips" title="Resolve: what skills cost"><svg viewBox="0 0 100 100"><path d="${star(50, 50, 48)}" fill="#dcb76e"/></svg><span>${B.en} resolve</span>${B.ward ? `<span style="color:var(--sky)">${B.ward} ward</span>` : ''}${B.might ? `<span style="color:var(--gilt)">${B.might} might</span>` : ''}</div><button class="years ${full ? 'full' : ''}" id="ult" ${full && !B.busy ? '' : 'disabled'}><i style="width:${Math.min(100, B.years)}%"></i><b>${full ? 'Call the Waypoint\'s Light' : `Light ${Math.min(100, B.years)}%`}</b></button><div class="end row"><div class="pile" title="Cards left to draw" aria-label="${B.draw.length} cards left to draw"><b>${B.draw.length}</b></div><div class="items">${Object.keys(ITEMS).map(k => `<button data-item="${k}" aria-label="${ITEMS[k].n}: ${ITEMS[k].t}" title="${ITEMS[k].n}: ${ITEMS[k].t}" ${S.items[k] && !B.busy ? '' : 'disabled'}>${artIcon(k)}<b>${S.items[k]}</b></button>`).join('')}</div><button class="main" id="endt" ${B.busy ? 'disabled' : ''}>End turn</button></div>${B.turn === 1 && F.tip ? `<div class="tip" style="grid-column:1/-1">${F.tip}</div>` : ''}`;
  const hand = $('.hand'); hand.innerHTML = B.hand.map((c, i) => cardHtml(c, i, { sel: B.sel === i, deal: !c.dealt, off: B.busy || CARDS[c.id].c > B.en || !able(c) })).join(''); hand.scrollLeft = sc; B.hand.forEach(c => c.dealt = 1);
  hand.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choosecard(+b.dataset.c));
  app.querySelectorAll('[data-foe]').forEach(b => b.onclick = () => { const f = B.foes[b.dataset.foe]; if (B.sel != null && !B.busy && f.hp > 0) play(B.sel, f); });
  app.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item));
  $('#endt').onclick = endTurn; $('#ult').onclick = ult; $('#quit').onclick = B.back; $('#how').onclick = () => modal(HOW);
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
async function after() { if (!B) return; if (!alive(B.foes).length) return win(); B.busy = 0; draw(); }
async function ult() {
  if (B.busy || B.years < 100) return; const m = B; B.busy = 1; B.years = 0; B.sel = null; draw(); banner2('Waypoint\'s Light');
  await fx('ult', alive(B.foes).map(f => fEl(B.foes.indexOf(f)))); if (B !== m) return; const v = (S.hero === 'caelum' ? 42 : 32) + B.might * 2 * 2; alive(B.foes).forEach(f => hit(f, v)); if (S.hero === 'sera') alive(B.heroes).forEach(h => mend(h, 12)); await wait(400); return after();
}
async function useItem(k) {
  if (B.busy || !S.items[k]) return; const m = B; B.busy = 1; S.items[k]--; draw(); await fx(ITEMS[k].fx, k === 'phial' ? alive(B.foes).map(f => fEl(B.foes.indexOf(f))) : k === 'elixir' ? alive(B.heroes).map(h => hEl(B.heroes.indexOf(h))) : [$('.pips')], $('.items')); if (B !== m) return;
  if (k === 'elixir') alive(B.heroes).forEach(h => mend(h, 10)); if (k === 'starwater') B.en += 2; if (k === 'phial') alive(B.foes).forEach(f => hit(f, 14)); return after();
}
function banner2(t) { if (!SPEED) return; const d = document.createElement('div'); d.className = 'turn t'; d.textContent = t; app.append(d); setTimeout(() => d.remove(), 1000); }
const aimFoes = () => alive(B.foes).forEach(f => { const h = B.heroes.map((x, i) => x.hp > 0 ? (CLASS[x.id] === 'knight' ? [i, i] : [i]) : []).flat(); f.tgt = pick(h); });
function playerTurn() { B.turn++; B.en = 3; B.ward = B.turn === 1 ? total('ward') : 0; take(5 + (B.turn === 1 ? total('first') : 0)); aimFoes(); B.busy = 0; draw(); }
async function endTurn() {
  if (B.busy) return; const m = B; B.busy = 1; B.sel = null; B.bound = {}; B.disc.push(...B.hand); B.hand = []; draw(); await wait(250);
  for (const f of alive(B.foes)) {
    const el = fEl(B.foes.indexOf(f)); f.ward = 0;
    if (f.burn) { await fx('fire', [el], el); if (B !== m) return; f.hp -= f.burn; num(el, String(f.burn), '#ff9a4d'); f.burn = Math.max(0, f.burn - 2); draw(); if (f.hp <= 0) continue; }
    const mv = foeMove(f);
    if (mv.k === 'bind') { if (!(B.heroes[f.tgt]?.hp > 0)) f.tgt = B.heroes.indexOf(alive(B.heroes)[0]); if (alive(B.heroes).length > 1) B.bound[f.tgt] = 1; const e = hEl(f.tgt); await fx('shadow', [e], el); if (B !== m) return; num(e, B.bound[f.tgt] ? 'Silenced' : 'Resisted', '#e0c2ff'); }
    if (mv.k === 'atk' || mv.k === 'drain') for (let k = 0; k < (mv.h || 1); k++) {
      if (!alive(B.heroes).length) break; if (!(B.heroes[f.tgt]?.hp > 0)) f.tgt = B.heroes.indexOf(alive(B.heroes)[0]);
      const T = mv.all ? alive(B.heroes) : [B.heroes[f.tgt]], dark = ['mourner'].includes(meta(f)); await fx(dark ? 'shadow' : 'claw', T.map(h => hEl(B.heroes.indexOf(h))), el); if (B !== m) return;
      for (const h of T) { const v = foeDmg(f, mv), w = Math.min(B.ward, v); B.ward -= w; h.hp -= v - w; const e = hEl(B.heroes.indexOf(h)); num(e, v - w ? '-' + (v - w) : 'Blocked', v - w ? '#ff8f8f' : '#dcb76e'); shake(e); if (mv.k === 'drain' && v > w) { f.hp = Math.min(f.max, f.hp + v - w); num(el, '+' + (v - w), '#c99bff'); } }
      draw();
    }
    if (mv.k === 'ward') { f.ward = mv.v; await fx('shield', [el]); } if (mv.k === 'str') { f.str += mv.v; await fx('shadow', [el]); } if (mv.k === 'steal') { const s = Math.min(B.years, mv.v); B.years -= s; await fx('clock', [el]); num(el, `Light -${s}%`, '#8fd8ee'); }
    if (B !== m) return; f.at++; f.weak = Math.max(0, f.weak - 1); f.mark = Math.max(0, f.mark - 1); draw(); await wait(380); if (B !== m) return;
    if (!alive(B.heroes).length) return lose();
  }
  if (!alive(B.foes).length) return win(); playerTurn();
}
function lose() {
  const { back, id } = B; S.items = B.bag; save();
  if (!SPEED) return GH.over = 'lose'; music.sting('fall', 'sorrow', 9500);
  const d = modal(`<h2>You were driven back</h2><p>You lost nothing. Raise your levels, improve your equipment or draw new characters, then try again.</p><div class="row"><button class="main" id="rt">Try again</button><button data-to="characters">Characters</button><button data-to="draw">Draw</button><button id="hs">Leave</button></div>`); $('#rt', d).onclick = () => battle(id, back); $('#hs', d).onclick = back; d.querySelectorAll('[data-to]').forEach(b => b.onclick = () => hub(b.dataset.to));
}
const HOW = `<h2>How to play</h2>${[['Resolve', 'You have 3 each turn. The number on a skill is its cost.'], ['Ward', 'Absorbs damage for the whole party until your next turn.'], ['Waypoint\'s Light', 'Every skill fills the blue bar by 5%. At 100%, tap it to bring the light down on every enemy.'], ['Burn', 'Damages the enemy before it acts, then fades by 2.'], ['Exposed', 'The enemy takes half again as much damage.'], ['Weak', 'The enemy deals 30% less damage.'], ['Might', 'Added to every attack for the rest of the battle.'], ['Silenced', 'That character cannot use skills this turn.']].map(h => `<p><b>${h[0]}.</b> ${h[1]}</p>`).join('')}<button class="main" data-x>Back to the battle</button>`;
function win() {
  const id = B.id, F = FIGHTS[id], back = B.back, gain = F.rift || !S.st.includes(id), r = { gold: F.gold, light: F.light, iron: F.iron, writ: gain ? F.writ : 0 }, rate = gain ? 1 : .6; for (const k of ['gold', 'light', 'iron']) r[k] = Math.max(1, Math.round(r[k] * rate));
  for (const k in r) S[k] += r[k]; S.xp += Math.round(F.xp * rate); if (F.rift) S.rift = Math.max(S.rift, F.rift); else if (gain) S.st.push(id);
  const pool = !gain || (F.rift && !F.boss) ? [] : shuffle(S.own.flatMap(h => Object.keys(CARDS).filter(c => owns(c, h) && CARDS[c].x && !(S.learned[h] || []).includes(c)).map(id => ({ id, h })))).slice(0, 3);
  save(); if (!SPEED) { if (pool[0]) (S.learned[pool[0].h] ||= []).push(pool[0].id); return GH.over = 'win'; } cloud();
  music.sting('win', 'road', 6200);
  setTimeout(() => { snd('heal'); B = null; const d = modal(`<h2>Victory</h2><p class="gain big5">${Object.entries(r).filter(x => x[1]).map(([k, v]) => `<span title="${CUR[k]}">${coin(k)}${v}</span>`).join('')}<span class="xpt">${Math.round(F.xp * rate)} XP</span></p>${pool.length ? '<p>Choose one new skill to add to the deck.</p>' : ''}<div class="cards">${pool.map((c, i) => cardHtml(c, i, { deal: 1 })).join('')}</div><div class="row"><button class="${pool.length ? 'plain' : 'main'}" id="no">${pool.length ? 'Take none' : 'Continue'}</button></div>`);
    d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = pool[b.dataset.c]; (S.learned[c.h] ||= []).push(c.id); save(); back(); }); $('#no', d).onclick = back; }, 900);
}

/* buttons shared by the menu pages */
function wire(again) {
  const on = (s, f) => app.querySelectorAll(`[${s}]`).forEach(b => b.onclick = () => { const k = () => [...app.querySelectorAll('[data-keep]')], y = k().map(e => e.scrollTop); f(b); save(); again(); k().forEach((e, i) => e.scrollTop = y[i] || 0); });
  on('data-see', b => { seen = b.dataset.see; snd('click'); });
  on('data-who', b => { picked = b.dataset.who; }); on('data-lv', b => { const h = b.dataset.lv; S.light -= levelCost(level(h)); S.lv[h] = level(h) + 1; snd('heal'); toast(TAL.includes(S.lv[h]) ? `Level ${S.lv[h]}. A talent is ready to choose` : `${first(h)} is now level ${S.lv[h]}`); });
  on('data-tal', b => { const h = owned(picked) ? picked : S.hero; (S.tal[h] ||= {})[b.dataset.tal] = +b.dataset.j; snd('shield'); }); on('data-forge', b => { const w = b.dataset.forge, c = forgeCost(S.wlv[w] || 0); S.gold -= c.gold; S.iron -= c.iron; S.wlv[w] = (S.wlv[w] || 0) + 1; snd('steel'); toast(`${EQ[w].n} +${S.wlv[w]}`); });
  on('data-buy', b => { const k = b.dataset.buy; S.gold -= EQ[k].g; find(k); const t = slotOf(k), h = S.own.find(r => canUse(k, r) && (t === 'weapon' ? !S.equip[r] : !S.worn[r]?.[t])); if (h) wear(k, h); snd('steel'); toast(h ? `${EQ[k].n} bought. ${first(h)} ${t === 'weapon' ? 'is using' : 'is wearing'} it` : `${EQ[k].n} bought. Equip it on the Characters page`); });
  on('data-eq', b => { wear(b.dataset.eq, b.dataset.h); snd('steel'); }); on('data-off5', b => { S.worn[b.dataset.off5][slot5] = null; }); on('data-slot5', b => { slot5 = b.dataset.slot5; snd('click'); }); on('data-it', b => { S.gold -= ITEMS[b.dataset.it].g; S.items[b.dataset.it]++; });
  on('data-writ', () => { if (S.gold < WRIT) return; S.gold -= WRIT; S.writ++; snd('heal'); });
  on('data-p', b => { const h = b.dataset.p; S.party = S.party.includes(h) ? S.party.filter(x => x !== h) : [...S.party, h]; });
}

const GH = window.GH = { over: null, get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, set speed(v) { SPEED = v; }, fresh, battle, play, endTurn, ult, useItem, recruit, pull1 };
window.addEventListener('load', () => Object.entries(ART).forEach(([k, u]) => { if (CHARS[k] || /^(bg|card|item)_/.test(k)) new Image().src = u; }));
applySet();
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ u: U.name }));
const boot = d => { loadLocal(); if (API) { title(!!P.user); whoami(); } else if (d?.u) { U.name = d.u; hub('home'); } else title(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
