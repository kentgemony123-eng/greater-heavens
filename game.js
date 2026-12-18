// Engine: saves, story player, battles, house, art workshop.
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let SPEED = 1;
const wait = ms => new Promise(r => SPEED ? setTimeout(r, ms * SPEED) : r());
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'greater-heavens-1';
let S = null, B = null, muted = false, hist = [];

const fresh = (hero, name) => ({ v: 1, hero, name, i: 0, gold: 0, ren: 0, might: 0, roster: [hero], party: [hero], items: { elixir: 1, starwater: 0, phial: 1 }, weapons: ['rust'], equip: { [hero]: 'rust' }, learned: {}, rooms: { forge: 0, infirmary: 0, walls: 0, observatory: 0 }, flags: {}, bg: 'heavens', right: null, done: 0 });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const twin = () => S.hero === 'caelum' ? 'Seraphine' : 'Caelum';
const fill = t => t.replaceAll('{N}', S.name).replaceAll('{T}', twin());
const who = id => id === 'mc' ? S.hero : id;
const nameOf = id => id === S?.hero ? S.name : CHARS[id].n;
const owns = (card, h) => CARDS[card].o === h || (CARDS[card].o === 'mc' && (h === 'caelum' || h === 'sera'));
const wOwner = (w, h) => WEAPONS[w].o === h || (WEAPONS[w].o === 'mc' && h === S.hero);
const stat = (h, k) => WEAPONS[S.equip[h]]?.s[k] || 0;
const maxHp = h => CHARS[h].hp + S.rooms.infirmary * 6;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };

/* sound */
let AC;
function snd(k) {
  if (muted || !SPEED) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, tone = (f, d, type = 'sine', g = .09, to = f, at = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + d); a.gain.setValueAtTime(g, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(a).connect(AC.destination); o.start(t + at); o.stop(t + at + d); };
    ({ slash: () => tone(900, .18, 'sawtooth', .05, 160), steel: () => { tone(1400, .25, 'square', .03, 700); tone(160, .2, 'triangle', .12, 60); }, shield: () => { tone(330, .5, 'triangle', .1); tone(495, .5, 'sine', .07); }, clock: () => [0, .12, .24].forEach(a => tone(1250, .06, 'square', .03, 1000, a)), stars: () => { [880, 1174, 1568].forEach((f, i) => tone(f, .4, 'sine', .06, f / 2, i * .08)); tone(110, .5, 'triangle', .14, 40, .25); }, lances: () => [700, 900, 1100, 1300].forEach((f, i) => tone(f, .2, 'triangle', .06, 200, i * .06)), heal: () => [523, 659, 784].forEach((f, i) => tone(f, .5, 'sine', .07, f, i * .1)), needle: () => [0, .07, .14].forEach(a => tone(2000, .08, 'triangle', .05, 900, a)), fire: () => { tone(220, .5, 'sawtooth', .06, 50); tone(90, .5, 'triangle', .12, 40); }, claw: () => { tone(200, .22, 'sawtooth', .07, 60); }, shadow: () => tone(140, .7, 'sawtooth', .05, 45), ult: () => { [262, 392, 523, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', .07, f, i * .12)); tone(60, 1.6, 'sawtooth', .08, 30, .6); }, click: () => tone(600, .05, 'sine', .03) })[k]?.();
  } catch { }
}

/* effects canvas */
const cv = $('#fx'), cx = cv.getContext('2d'); let P = [], Q = [], run = 0, last = 0;
function size() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
const mid = el => { if (!el) return [innerWidth / 2, innerHeight / 2]; const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
const part = (x, y, n, o) => { for (let i = 0; i < n; i++) { const a = o.a ?? Math.random() * 7, s = (o.s || 200) * (.3 + Math.random()); P.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a + (o.a != null ? (Math.random() - .5) * .8 : 0)) * s, vy: Math.sin(a + (o.a != null ? (Math.random() - .5) * .8 : 0)) * s, g: o.g || 0, l: 0, m: (o.m || .8) * (.5 + Math.random() * .7), r: (o.r || 4) * (.5 + Math.random()), c: pick(o.c), k: o.k }); } };
const shape = (m, d) => Q.push({ l: 0, m, d });
function tick(t) {
  const dt = Math.min(.04, (t - last) / 1000 || .016); last = t; cx.clearRect(0, 0, innerWidth, innerHeight); cx.globalCompositeOperation = 'lighter';
  Q = Q.filter(q => (q.l += dt) < q.m); for (const q of Q) { cx.save(); q.d(q.l / q.m, cx); cx.restore(); }
  P = P.filter(p => (p.l += dt) < p.m);
  for (const p of P) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; const f = 1 - p.l / p.m; cx.globalAlpha = f; cx.fillStyle = p.c; cx.beginPath(); if (p.k === 'star') { const r = p.r * 2; cx.moveTo(p.x, p.y - r); cx.quadraticCurveTo(p.x, p.y, p.x + r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y + r); cx.quadraticCurveTo(p.x, p.y, p.x - r, p.y); cx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); } else cx.arc(p.x, p.y, p.r * f + .4, 0, 7); cx.fill(); }
  cx.globalAlpha = 1; if (P.length || Q.length) requestAnimationFrame(tick); else { run = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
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

/* title */
function home() {
  B = null; const sv = load();
  app.innerHTML = `<section class="screen">${artBg('heavens')}<div class="home"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"></h1><p class="sub t">Chapter I: The Fallen House of Ermandor</p><p class="sub">You slept for a hundred years. Your house has three nights left.</p><div class="row">${sv && !sv.done ? '<button class="main" id="cont">Continue</button>' : ''}<button class="${sv && !sv.done ? '' : 'main'}" id="new">New story</button>${STUDIO ? '<button id="shop">Art workshop</button>' : ''}${sendBtn()}<button class="plain" id="mute">${muted ? 'Sound off' : 'Sound on'}</button></div></div></section>`;
  $('#new').onclick = choose; if (STUDIO) $('#shop').onclick = () => workshop('chars'); $('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; };
  if ($('#cont')) $('#cont').onclick = () => { S = sv; hist = []; step(); };
}
function choose() {
  let h = null;
  app.innerHTML = `<section class="screen scrolls">${artBg('crypt')}<div class="wrap"><h2>Which twin wakes?</h2><p>The other one is part of the story.</p><div class="pick">${['caelum', 'sera'].map(c => `<button data-h="${c}" aria-pressed="false"><div class="ph">${artChar(c, '0 30 400 480', 'xMidYMax meet')}</div><div class="tx"><h3>${CHARS[c].n}</h3><p>${c === 'caelum' ? 'Swordsman. Heavy blows on one enemy. 40 health.' : 'Lance-caller. Strikes every enemy at once. 36 health.'}</p></div></button>`).join('')}</div><div class="row"><label for="nm">First name</label><input type="text" id="nm" maxlength="16" style="max-width:230px" autocomplete="off"><button class="main" id="go" disabled>Open your eyes</button><button class="plain" id="bk">Back</button></div></div></section>`;
  let typed = 0; $('#nm').oninput = () => typed = 1;
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { h = b.dataset.h; snd('shield'); app.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (!typed) $('#nm').value = CHARS[h].n.split(' ')[0]; $('#go').disabled = false; });
  $('#go').onclick = () => { S = fresh(h, $('#nm').value.trim() || CHARS[h].n.split(' ')[0]); hist = []; save(); step(); }; $('#bk').onclick = home;
}

/* story */
const next = () => { S.i++; save(); step(); };
const learn = w => { S.weapons.includes(w) || S.weapons.push(w); };
function gain(e) {
  const m = []; for (const k in e) {
    if (k === 'gold') { S.gold = Math.max(0, S.gold + e.gold); m.push(`${e.gold > 0 ? '+' : ''}${e.gold} crowns`); }
    else if (k === 'ren') { S.ren += e.ren; m.push(`${e.ren > 0 ? '+' : ''}${e.ren} renown`); }
    else if (k === 'item') { S.items[e.item]++; m.push(ITEMS[e.item].n); }
    else if (k === 'weapon') { learn(e.weapon); m.push(WEAPONS[e.weapon].n); }
    else if (k === 'might') { S.might = e.might; m.push(`+${e.might} might in the next battle`); }
    else S.flags[k] = e[k];
  } if (m.length) toast(m.join(', '));
}
function stage(inner, sp) {
  const L = S.hero, R = S.right, a = (id, s) => { const o = own(id); return `<div class="act ${s} ${sp === id ? '' : 'off'} ${o && !o.cut ? 'framed' : ''} ${s === 'r' && FLIP.includes(id) ? 'flip' : ''}">${artChar(id)}</div>`; };
  app.innerHTML = `<section class="screen">${artBg(S.bg)}${S.bg !== 'heavens' && sp !== null ? a(L, 'l') + (R ? a(R, 'r') : '') : ''}<div class="topbar"><button class="plain" id="log">History</button><button class="plain" id="skip">Skip scene</button><button class="plain" id="menu">Menu</button></div>${inner}</section>`;
  $('#menu').onclick = home; $('#log').onclick = () => modal(`<h2>History</h2>${hist.slice(-40).map(h => `<p>${h[0] ? `<b>${esc(h[0])}:</b> ` : ''}${esc(h[1])}</p>`).join('') || '<p>Nothing yet.</p>'}<button class="main" data-x>Close</button>`);
  $('#skip').onclick = () => { while (STORY[S.i + 1] && ['say', 'bg', 'join', 'give', 'title'].includes(STORY[S.i][0])) { act(STORY[S.i]); S.i++; } save(); step(); };
}
function act(n) { // state changes that also happen when skipping
  if (n[0] === 'bg') { S.bg = n[1]; S.right = null; }
  if (n[0] === 'say' && n[1] && n[1] !== 'mc') S.right = n[1];
  if (n[0] === 'say') hist.push([n[1] ? nameOf(who(n[1])) : '', fill(n[2])]);
  if (n[0] === 'join' && !S.roster.includes(n[1])) { S.roster.push(n[1]); if (S.party.length < 3) S.party.push(n[1]); if (n[1] === 'wren') { learn('cinders'); S.equip.wren = 'cinders'; } toast(`${CHARS[n[1]].n} joins you`); }
  if (n[0] === 'give') { learn(n[1]); S.equip[S.hero] = n[1]; toast(`${WEAPONS[n[1]].n} equipped`); }
}
function say(id, text, cb) {
  const t = fill(text), sp = id ? who(id) : '';
  stage(`<div class="talk" role="button" tabindex="0">${sp ? `<div class="who">${esc(nameOf(sp))}</div>` : ''}<p class="${sp ? '' : 'nar'}"></p><div class="nx">Tap to continue</div></div>`, sp);
  const p = $('.talk p'), box = $('.talk'); let n = calm ? t.length : 0; p.setAttribute('aria-label', t);
  const tm = setInterval(() => { n += 2; p.textContent = t.slice(0, n); if (n >= t.length) clearInterval(tm); }, 22); p.textContent = t.slice(0, n);
  const adv = () => { if (n < t.length) { n = t.length; p.textContent = t; clearInterval(tm); } else { clearInterval(tm); snd('click'); cb(); } };
  box.onclick = adv; box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); adv(); } }; box.focus({ preventScroll: true });
}
function step() {
  const n = STORY[S.i]; if (!n) return home(); act(n);
  if (['bg', 'join', 'give'].includes(n[0])) return next();
  if (n[0] === 'title') { app.innerHTML = `<section class="screen">${artBg('heavens')}<button class="chap" style="border:0;border-radius:0;width:100%">${crest}<p class="t" style="font-size:26px;color:var(--gilt)">${n[1]}</p><h2>${n[2]}</h2><p>Tap to begin</p></button></section>`; $('.chap').onclick = next; return; }
  if (n[0] === 'say') return say(n[1], n[2], next);
  if (n[0] === 'choice') {
    stage(`<div class="talk" style="cursor:default"><p class="nar" style="min-height:0">${esc(fill(n[1]))}</p><div class="opts">${n[2].map((o, i) => `<button data-o="${i}">${esc(fill(o[0]))}</button>`).join('')}</div></div>`, S.hero);
    app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = n[2][b.dataset.o]; gain(o[1]); hist.push([S.name, fill(o[0])]); S.right = o[2][0]; S.i++; save(); hist.push([nameOf(o[2][0]), fill(o[2][1])]); say(o[2][0], o[2][1], step); }); return;
  }
  if (n[0] === 'battle') return battle(n[1]);
  if (n[0] === 'house') return house(n[1], 'restore');
  if (n[0] === 'end') return ending();
}
function modal(html, cls = '') { const d = document.createElement('div'); d.className = 'over ' + cls; d.innerHTML = `<div>${html}</div>`; app.append(d); d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => d.remove()); return d; }
function ending() {
  S.done = 1; save(); const r = S.ren, t = r >= 8 ? 'The Peers rose when you left the room.' : r >= 5 ? 'The valley says your name without lowering its voice.' : 'The name is restored. The trust will take longer.', lv = Object.values(S.rooms).reduce((a, b) => a + b, 0);
  app.innerHTML = `<section class="screen scrolls">${artBg('heavens')}<div class="wrap" style="max-width:760px;display:grid;gap:18px;background:#180409d9;min-height:100%;align-content:center">${crest}<h2>The seventh star burns again</h2><p>${t}</p><div class="hv"><svg viewBox="40 20 560 510" preserveAspectRatio="xMidYMax meet">${manor(lv)}</svg><div class="purse">${r} renown, ${lv} of 8 repairs</div></div><h3>Chapter II: The Empty Coffin</h3><p>${twin()} left the crypt in spring, and the other six heavens are lying. The search begins there.</p><div class="row"><button class="main" id="a">Return to title</button><button id="b">Play as ${twin()}</button></div></div></section>`;
  $('#a').onclick = home; $('#b').onclick = () => { const h = S.hero === 'caelum' ? 'sera' : 'caelum'; S = fresh(h, CHARS[h].n.split(' ')[0]); save(); step(); };
}

/* battle */
const fullDeck = () => S.party.flatMap(h => [...DECKS[h], ...(S.learned[h] || [])].map(id => ({ id, h })));
function value(e, h) { // numbers after weapons, rooms and might
  if (e.k === 'dmg') return e.v + stat(h, 'dmg') + S.rooms.forge + (B?.might || 0);
  if (e.k === 'heal') return e.v + stat(h, 'heal'); if (e.k === 'burn') return e.v + stat(h, 'burn'); return e.v;
}
const describe = (id, h) => CARDS[id].e.map(e => { const v = value(e, h); return ({ dmg: `${v} damage${e.h ? ` ${e.h} times` : ''}${e.all ? ' to all' : ''}`, ward: `${v} ward`, heal: e.all ? `Heal all ${v}` : `Heal the weakest ${v}`, burn: `${v} burn${e.all ? ' to all' : ''}`, mark: `Exposed ${v}`, weak: `Weaken ${v}`, draw: `Draw ${v}`, en: `+${v} resolve`, yr: `+${v} years`, might: `+${v} might` })[e.k]; }).join('. ') + '.';
const cardHtml = (c, i, o = {}) => { const C = CARDS[c.id]; return `<button class="card ${o.sel ? 'sel' : ''} ${o.deal ? 'deal' : ''}" data-c="${i}" style="--c:${CHARS[c.h].col};--d:${i * 70}ms" ${o.off ? 'disabled' : ''}><div class="ar">${artCard(c.id)}</div><span class="co" title="Resolve cost">${C.c}</span><span class="fr"></span><div class="cx"><div class="cn">${C.n}</div><div class="ct">${describe(c.id, c.h)}</div><div class="cw">${esc(nameOf(c.h).split(' ').pop() === 'Ermandor' ? S.name : nameOf(c.h).split(' ')[0])}</div></div></button>`; };
function battle(id) {
  const F = FIGHTS[id];
  B = { id, turn: 0, en: 3, ward: 0, might: S.might, years: S.rooms.observatory * 15 + S.party.reduce((a, h) => a + stat(h, 'yr'), 0), draw: shuffle(fullDeck()), hand: [], disc: [], sel: null, busy: 1, phase: 1, bag: { ...S.items },
    heroes: S.party.map(h => ({ id: h, hp: maxHp(h), max: maxHp(h) })), foes: F.f.map((f, i) => ({ id: f, hp: FOES[f].hp, max: FOES[f].hp, ward: 0, str: 0, burn: 0, mark: 0, weak: 0, at: i })) };
  if (id === 'malrec' && S.ren >= 5) { B.foes[0].hp = Math.round(B.foes[0].max * .88); setTimeout(() => toast('Your renown has turned the Peers. Malrec starts weakened.'), 900 * SPEED); }
  app.innerHTML = `<section class="screen">${artBg(F.bg)}<div class="bt"></div></section>`; return playerTurn();
}
const alive = a => a.filter(u => u.hp > 0);
const hEl = i => app.querySelector(`[data-hero="${i}"]`), fEl = i => app.querySelector(`[data-foe="${i}"] .pic`);
const foeMove = f => { const m = FOES[f.id].m; return m[f.at % m.length]; };
const foeDmg = (f, m) => Math.round((m.v + f.str) * (f.weak ? .7 : 1));
function intent(f) { const m = foeMove(f), t = B.heroes[f.tgt]; const to = m.all ? 'everyone' : t ? nameOf(t.id).split(' ')[0] : ''; return `<b>${m.n}</b>${({ atk: () => `${foeDmg(f, m)}${m.h ? ` × ${m.h}` : ''} to ${esc(to)}`, drain: () => `${foeDmg(f, m)} to ${esc(to)}, heals itself`, ward: () => `Gains ${m.v} ward`, str: () => `Gains ${m.v} strength`, steal: () => `Steals ${m.v} years` })[m.k]()}`; }
function draw() {
  const st = u => [u.ward && `Ward ${u.ward}`, u.str && `Strength ${u.str}`, u.burn && `Burn ${u.burn}`, u.mark && `Exposed ${u.mark}`, u.weak && `Weak ${u.weak}`].filter(Boolean).map(t => `<span>${t}</span>`).join('');
  const bar = u => `<div class="bar"><i style="width:${Math.max(0, u.hp / u.max * 100)}%"></i><b>${Math.max(0, u.hp)} / ${u.max}</b></div>`;
  const bt = $('.bt'); if (!bt) return; const sc = $('.hand')?.scrollLeft || 0, F = FIGHTS[B.id], mc = B.heroes.find(h => h.id === S.hero), full = B.years >= 100 && mc.hp > 0;
  const html = { head: `<h3>${F.n}</h3><div class="row"><span>Turn ${B.turn}</span><button class="plain" id="how">How to play</button><button class="plain" id="quit">Menu</button></div>`,
    heroes: B.heroes.map((h, i) => `<div class="unit hero ${h.hp > 0 ? '' : 'down'}" data-hero="${i}"><div class="pic">${artChar(h.id, FACE)}</div><div class="nm">${esc(nameOf(h.id).split(' ')[0])}</div>${bar(h)}</div>`).join(''),
    foes: B.foes.map((f, i) => `<button class="unit foe ${f.hp > 0 ? '' : 'down'}" data-foe="${i}" aria-label="${CHARS[f.id].n}"><div class="intent">${f.hp > 0 ? intent(f) : ''}</div><div class="pic ${FLIP.includes(f.id) ? 'flip' : ''}">${artChar(f.id, BEAST[f.id] ? undefined : '0 30 400 480', 'xMidYMax meet')}</div><div class="nm">${CHARS[f.id].n}</div>${bar(f)}<div class="st">${st(f)}</div></button>`).join('') };
  if (!$('.field')) bt.innerHTML = `<div class="head">${html.head}</div><div class="field"><div class="side heroes">${html.heroes}</div><div class="side foes">${html.foes}</div></div><div class="ctl"></div><div class="hand" aria-label="Your skills"></div>`;
  else { // update in place so portraits and animations persist
    $('.head').innerHTML = html.head; B.heroes.forEach((h, i) => { const e = hEl(i); e.classList.toggle('down', h.hp <= 0); $('.bar', e).outerHTML = bar(h); });
    B.foes.forEach((f, i) => { const e = app.querySelector(`[data-foe="${i}"]`); e.classList.toggle('down', f.hp <= 0); $('.bar', e).outerHTML = bar(f); $('.st', e).innerHTML = st(f); $('.intent', e).innerHTML = f.hp > 0 ? intent(f) : ''; });
  }
  $('.field').classList.toggle('aim', B.sel != null);
  $('.ctl').innerHTML = `<div class="pips" title="Resolve: what skills cost"><svg viewBox="0 0 100 100"><path d="${star(50, 50, 48)}" fill="#dcb76e"/></svg><span>${B.en} resolve</span>${B.ward ? `<span style="color:var(--sky)">${B.ward} ward</span>` : ''}${B.might ? `<span style="color:var(--gilt)">${B.might} might</span>` : ''}</div><button class="years ${full ? 'full' : ''}" id="ult" ${full && !B.busy ? '' : 'disabled'}><i style="width:${Math.min(100, B.years)}%"></i><b>${full ? 'Spend the lost century' : `${Math.min(100, B.years)} of 100 years`}</b></button><div class="end row"><div class="pile" title="Cards left to draw" aria-label="${B.draw.length} cards left to draw"><b>${B.draw.length}</b></div><div class="items">${Object.keys(ITEMS).map(k => `<button data-item="${k}" aria-label="${ITEMS[k].n}: ${ITEMS[k].t}" title="${ITEMS[k].n}: ${ITEMS[k].t}" ${S.items[k] && !B.busy ? '' : 'disabled'}>${artIcon(k)}<b>${S.items[k]}</b></button>`).join('')}</div><button class="main" id="endt" ${B.busy ? 'disabled' : ''}>End turn</button></div>${B.turn === 1 && F.tip ? `<div class="tip" style="grid-column:1/-1">${F.tip}</div>` : ''}`;
  const hand = $('.hand'); hand.innerHTML = B.hand.map((c, i) => cardHtml(c, i, { sel: B.sel === i, deal: !c.dealt, off: B.busy || CARDS[c.id].c > B.en || B.heroes.find(h => h.id === c.h).hp <= 0 })).join(''); hand.scrollLeft = sc; B.hand.forEach(c => c.dealt = 1);
  hand.querySelectorAll('[data-c]').forEach(b => b.onclick = () => choosecard(+b.dataset.c));
  app.querySelectorAll('[data-foe]').forEach(b => b.onclick = () => { const f = B.foes[b.dataset.foe]; if (B.sel != null && !B.busy && f.hp > 0) play(B.sel, f); });
  app.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item));
  $('#endt').onclick = endTurn; $('#ult').onclick = ult; $('#quit').onclick = home; $('#how').onclick = () => modal(HOW);
}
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
  const f = B.foes[0]; if (f.id !== 'malrec' || B.phase > 1 || f.hp > f.max / 2 || f.hp <= 0) return; B.phase = 2; f.str += 2; f.ward += 15; f.burn = f.mark = f.weak = 0; f.at = 1; draw(); banner2('"I will have the rest"'); await fx('shadow', [fEl(0)]); await wait(700);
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
function playerTurn() { B.turn++; B.en = 3; B.ward = B.turn === 1 ? S.rooms.walls * 5 + S.party.reduce((a, h) => a + stat(h, 'ward'), 0) : 0; take(5); aimFoes(); B.busy = 0; draw(); }
async function endTurn() {
  if (B.busy) return; const m = B; B.busy = 1; B.sel = null; B.disc.push(...B.hand); B.hand = []; draw(); await wait(250);
  for (const f of alive(B.foes)) {
    const el = fEl(B.foes.indexOf(f)); f.ward = 0;
    if (f.burn) { await fx('fire', [el], el); if (B !== m) return; f.hp -= f.burn; num(el, String(f.burn), '#ff9a4d'); f.burn = Math.max(0, f.burn - 2); draw(); if (f.hp <= 0) continue; if (await changed()) return; if (B !== m) return; }
    const mv = foeMove(f);
    if (mv.k === 'atk' || mv.k === 'drain') for (let k = 0; k < (mv.h || 1); k++) {
      if (!alive(B.heroes).length) break; if (!(B.heroes[f.tgt]?.hp > 0)) f.tgt = B.heroes.indexOf(alive(B.heroes)[0]);
      const T = mv.all ? alive(B.heroes) : [B.heroes[f.tgt]], dark = ['mourner', 'malrec'].includes(f.id); await fx(dark ? 'shadow' : f.id === 'wren' ? 'fire' : 'claw', T.map(h => hEl(B.heroes.indexOf(h))), el); if (B !== m) return;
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
  S.items = B.bag;
  if (!SPEED) return GH.over = 'lose';
  const d = modal(`<h2>The house goes dark</h2><p>Rowan drags you clear. The story has not moved on, and nothing you own was lost.</p><div class="row"><button class="main" id="rt">Try again</button><button id="hs">Prepare at the house</button></div>`); $('#rt', d).onclick = () => battle(B.id); $('#hs', d).onclick = () => house('Gather yourselves', 'party', 1);
}
const HOW = `<h2>How to play</h2>${[['Resolve', 'You have 3 each turn. The number on a skill is its cost.'], ['Ward', 'Absorbs damage for the whole party until your next turn.'], ['Years', 'Every skill adds 5. At 100, tap the blue bar to unleash the lost century.'], ['Burn', 'Damages the enemy before it acts, then fades by 2.'], ['Exposed', 'The enemy takes half again as much damage.'], ['Weak', 'The enemy deals 30% less damage.'], ['Might', 'Added to every attack for the rest of the battle.']].map(h => `<p><b>${h[0]}.</b> ${h[1]}</p>`).join('')}<button class="main" data-x>Back to the battle</button>`;
function win() {
  const F = FIGHTS[B.id]; S.gold += F.gold; S.might = 0; S.ren++;
  const pool = shuffle(S.party.flatMap(h => Object.keys(CARDS).filter(c => owns(c, h) && CARDS[c].x && !(S.learned[h] || []).includes(c) ).map(id => ({ id, h })))).slice(0, 3);
  S.i++; save(); if (!SPEED) { if (pool[0]) (S.learned[pool[0].h] ||= []).push(pool[0].id); return GH.over = 'win'; }
  setTimeout(() => { snd('heal'); const was = B; B = null; const d = modal(`<h2>Victory</h2><p>${F.gold} crowns and 1 renown for House Ermandor.${pool.length ? ' Choose one new skill to add to the deck.' : ''}</p><div class="cards">${pool.map((c, i) => cardHtml(c, i, { deal: 1 })).join('')}</div><div class="row"><button class="${pool.length ? 'plain' : 'main'}" id="no">${pool.length ? 'Take none' : 'Continue'}</button></div>`);
    d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = pool[b.dataset.c]; (S.learned[c.h] ||= []).push(c.id); save(); step(); }); $('#no', d).onclick = step; }, 900);
}

/* the house */
const sText = s => Object.entries(s).map(([k, v]) => ({ dmg: `+${v} attack damage`, yr: `Start with ${v} more years`, ward: `Start with ${v} more ward`, heal: `+${v} healing`, burn: `+${v} burn` })[k]).join('. ');
function house(title, tab, retry) {
  B = null; const lv = Object.values(S.rooms).reduce((a, b) => a + b, 0), again = t => house(title, t, retry);
  const T = {
    restore: () => `<div class="grid two">${Object.entries(ROOMS).map(([k, r]) => { const l = S.rooms[k]; return `<div class="box"><div class="ic">${icon(k)}</div><div><h3>${r.n}</h3><p class="dim">${r.t[l]}</p></div><div class="row">${l < 2 ? `<button data-room="${k}" ${S.gold >= r.g[l] ? '' : 'disabled'}>${l ? 'Finish' : 'Repair'} for ${r.g[l]}</button><span>${r.t[l + 1]}</span>` : '<b>Fully restored</b>'}</div></div>`; }).join('')}</div>`,
    armoury: () => `<div class="grid">${Object.entries(WEAPONS).filter(([k, w]) => S.weapons.includes(k) || (w.g && S.roster.some(h => wOwner(k, h)))).map(([k, w]) => { const h = S.roster.find(x => wOwner(k, x)), has = S.weapons.includes(k); return `<div class="box"><div class="ic">${artIcon(k)}</div><div><h3>${w.n}</h3><p class="dim">${esc(h ? nameOf(h).split(' ')[0] : CHARS[w.o].n)}. ${sText(w.s)}.</p></div><div class="row">${!has ? `<button data-buy="${k}" ${S.gold >= w.g ? '' : 'disabled'}>Buy for ${w.g}</button>` : !h ? '' : S.equip[h] === k ? '<b>Equipped</b>' : `<button data-eq="${k}" data-h="${h}">Equip</button>`}</div></div>`; }).join('')}${Object.entries(ITEMS).map(([k, t]) => `<div class="box"><div class="ic">${artIcon(k)}</div><div><h3>${t.n}</h3><p class="dim">${t.t} You have ${S.items[k]}.</p></div><div class="row"><button data-it="${k}" ${S.gold >= t.g ? '' : 'disabled'}>Buy for ${t.g}</button></div></div>`).join('')}</div>`,
    party: () => `<p style="margin-bottom:12px">${esc(S.name)} always fights. Choose up to two companions.</p><div class="grid">${S.roster.map(h => `<div class="box ws"><div class="ic">${artChar(h, FACE)}</div><div><h3>${esc(nameOf(h))}</h3><p class="dim">${CHARS[h].role}. ${maxHp(h)} health.</p><p>${[...new Set([...DECKS[h], ...(S.learned[h] || [])])].map(c => CARDS[c].n).join(', ')}</p></div><div class="row">${h === S.hero ? '<b>Leads the party</b>' : `<button data-p="${h}" ${S.party.includes(h) || S.party.length < 3 ? '' : 'disabled'}>${S.party.includes(h) ? 'Leave at home' : 'Bring along'}</button>`}</div></div>`).join('')}</div>`
  };
  app.innerHTML = `<section class="screen scrolls">${menuBg()}<div class="wrap"><div class="row" style="justify-content:space-between;margin-bottom:14px"><div class="row htitle">${crest}<h2>${title}</h2></div><div class="row"><button class="plain" id="menu">Menu</button><button class="main" id="on">${retry ? 'Return to the battle' : 'Continue the story'}</button></div></div><div class="hv"><svg viewBox="-600 20 1840 510" preserveAspectRatio="xMidYMax slice"><circle cx="700" cy="330" r="80" fill="#ffd9a0"/><path d="M-700 530V470C-100 400 100 440 320 440C600 440 900 400 1400 480V530Z" fill="#3a1120"/>${manor(lv)}</svg><div class="purse">${S.gold} crowns, ${S.ren} renown</div></div><div class="tabs" role="tablist">${[['restore', 'Restore the house'], ['armoury', 'Weapons and items'], ['party', 'Party']].map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${T[tab]()}</div></section>`;
  const on = (s, f) => app.querySelectorAll(`[${s}]`).forEach(b => b.onclick = () => { const y = $('.scrolls').scrollTop; f(b); save(); again($('[aria-selected=true]').dataset.t); $('.scrolls').scrollTop = y; });
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => again(b.dataset.t)); $('#menu').onclick = home; $('#on').onclick = () => { if (!retry) S.i++; save(); step(); };
  on('data-room', b => { const k = b.dataset.room; S.gold -= ROOMS[k].g[S.rooms[k]++]; S.ren++; snd('steel'); toast(`${ROOMS[k].n} restored. +1 renown`); });
  on('data-buy', b => { const k = b.dataset.buy; S.gold -= WEAPONS[k].g; learn(k); S.equip[S.roster.find(h => wOwner(k, h))] = k; toast(`${WEAPONS[k].n} bought and equipped`); });
  on('data-eq', b => { S.equip[b.dataset.h] = b.dataset.eq; }); on('data-it', b => { S.gold -= ITEMS[b.dataset.it].g; S.items[b.dataset.it]++; });
  on('data-p', b => { const h = b.dataset.p; S.party = S.party.includes(h) ? S.party.filter(x => x !== h) : [...S.party, h]; });
}

/* art workshop */
const SLOTS = {
  chars: Object.entries(CHARS).map(([id, c]) => ({ id, n: c.n, d: `${c.role}. ${c.bio}`, p: `${c.p} ${STYLE} ${CUT}`, a: () => charSvg(id, BEAST[id] ? undefined : FACE) })),
  places: Object.entries(PLACES).map(([id, c]) => ({ id: 'bg_' + id, n: c.n, d: 'Story and battle background.', p: `${c.p} No people. Open space in the lower third for text. ${STYLE} Wide establishing shot, landscape 16:9, 1920x1080, no text.`, a: () => bgSvg(id) })),
  skills: Object.entries(CARDS).map(([id, c]) => ({ id: 'card_' + id, n: c.n, sq: 1, d: `${c.o === 'mc' ? 'Either heir' : CHARS[c.o].n}. Costs ${c.c}.`, p: `Skill card illustration: ${c.a}. Dramatic close-up, strong silhouette readable at small size. ${STYLE} Landscape 4:3, no text, no frame.`, a: () => glyph(c.fx) })),
  gear: [...Object.entries(WEAPONS).map(([id, w]) => [id, w, sText(w.s)]), ...Object.entries(ITEMS).map(([id, t]) => [id, t, t.t])].map(([id, w, d]) => ({ id: 'item_' + id, n: w.n, sq: 1, d, p: `Game item icon: ${w.p}. Single object, centred, slight three-quarter tilt. ${STYLE} Square 1:1, plain transparent background, no text.`, a: () => icon(id) })),
  ui: Object.entries(UIPROMPTS).map(([id, u]) => ({ id, n: u.n, d: 'Part of the website design.', p: u.p, none: 1 }))
};
function workshop(tab) {
  const names = { chars: 'Characters', places: 'Places', skills: 'Skill cards', gear: 'Weapons and items', ui: 'Website design', plot: 'Chapter plot' }, L = SLOTS[tab];
  app.innerHTML = `<section class="screen scrolls">${menuBg()}<div class="wrap"><div class="row" style="justify-content:space-between"><h2>Art workshop</h2><div class="row">${sendBtn()}<button id="bk">Back to title</button></div></div><p style="max-width:68ch;margin-top:10px">Copy a prompt into your image generator, then place the result here to see it in the game straight away. Placed images stay in this browser only.</p><div class="tabs" role="tablist">${Object.entries(names).map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>${L ? `<div class="row" style="margin-bottom:14px"><button id="all">Copy all ${L.length} prompts</button></div><div class="grid">${L.map((s, i) => `<div class="box ws"><div class="ic ${s.sq ? 'sq' : ''}">${own(s.id) ? im(own(s.id), s.n) : s.a ? s.a() : `<svg viewBox="0 0 100 130"><path d="${star(50, 65, 34)}" fill="#dcb76e"/></svg>`}</div><div><h3>${s.n}</h3><p class="dim">${s.d}</p></div><p class="pr" tabindex="0">${esc(s.p)}</p><div class="row"><button data-cp="${i}">Copy prompt</button>${s.none ? '' : `<button class="plain" data-up="${i}">${own(s.id) ? 'Replace image' : 'Place image'}</button>${MINE[s.id] ? `<button class="plain" data-rm="${i}">Remove</button>` : ''}`}</div></div>`).join('')}</div><input type="file" id="file" accept="image/png,image/jpeg,image/webp" hidden>` : `<div class="road">${ROADMAP.map(r => `<div><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join('')}</div>`}</div></section>`;
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch { const m = modal(`<h3>Select and copy</h3><textarea rows="10" style="width:100%;font:16px Alegreya,serif;background:#1b0710;color:inherit">${esc(t)}</textarea><button class="main" data-x>Close</button>`); $('textarea', m).select(); } };
  const keep = () => { const y = $('.scrolls').scrollTop; workshop(tab); $('.scrolls').scrollTop = y; };
  $('#bk').onclick = home; app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => workshop(b.dataset.t)); if (!L) return; let cur;
  $('#all').onclick = () => copy(L.map(s => `${s.n}\n${s.p}`).join('\n\n')); app.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copy(L[b.dataset.cp].p));
  app.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { cur = L[b.dataset.up].id; $('#file').value = ''; $('#file').click(); });
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { await dropArt(L[b.dataset.rm].id); keep(); });
  $('#file').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { await putArt(cur, f); keep(); } catch { toast('That file could not be read as an image'); } };
}
const GH = window.GH = { over: null, get S() { return S; }, set S(v) { S = v; }, get B() { return B; }, set speed(v) { SPEED = v; }, fresh, battle, play, endTurn, ult, useItem, house, workshop, step, act };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ i: $('.home') ? null : S && S.i }));
Object.entries(ART).forEach(([k, u]) => { if (CHARS[k] || /^(bg|card)_/.test(k)) addEventListener('load', () => { new Image().src = u; }); });
const boot = d => { const sv = d?.i != null && load(); if (sv && !sv.done) { S = sv; step(); } else home(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
loadArt().then(() => { if (Object.keys(MINE).length && $('.home')) home(); });
