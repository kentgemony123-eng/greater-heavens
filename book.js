// The book: saves, pages, page turns, the collection and the draw.
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pick = a => a[Math.random() * a.length | 0];
const SPEED = 1, wait = ms => new Promise(r => setTimeout(r, ms));
const still = matchMedia('(prefers-reduced-motion:reduce)').matches; let calm = still;
const KEY = 'greater-heavens-2';
const SET = { voice: 100, vol: 70, speed: 2, fx: 1, music: 60, mon: 1 }; try { const o = JSON.parse(localStorage.getItem('greater-heavens-settings')); for (const k in SET) if (Number.isFinite(o?.[k])) SET[k] = o[k]; } catch { }
const applySet = () => { calm = still || !SET.fx; document.documentElement.classList.toggle('nofx', !SET.fx); }, keepSet = () => { applySet(); try { localStorage.setItem('greater-heavens-settings', JSON.stringify(SET)); } catch { } };
let S = null, muted = false, P = { v: 4, save: null, user: null }, dirty = 0, lastCloud = 0;

/* saves. A save from the card game keeps its characters, Writs and finds, and the whole of it is kept in `old` */
const WHO = Object.keys(CHARS), KEEPS = Object.keys(KEEP);
const fresh = name => ({ v: 4, sv: 6, name, named: 0, writ: 0, pity: 0, peak: 0, bp: 0, own: [], echo: {}, keep: [], cs: [], ban: 0, day: '', at: 0, old: null });
const cleanName = n => String(n ?? '').normalize('NFC').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
function tidy(o) { // saves come from storage, so check every field before use
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const f = fresh(cleanName(o.name)), int = (x, m) => Number.isFinite(x) ? Math.max(0, Math.min(m, Math.floor(x))) : 0, arr = x => Array.isArray(x) ? x : [], list = (a, ok) => [...new Set(arr(a).filter(x => typeof x === 'string' && ok(x)))], who = h => WHO.includes(h), obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : null;
  f.named = o.named && f.name ? 1 : 0; f.at = int(o.at, 9e15); f.writ = int(o.writ, 99999); f.pity = int(o.pity, DRAW.pity); f.peak = int(o.peak, DRAW.peak); f.bp = int(o.bp, BAN.hard - 1); f.own = list(o.own, who); f.cs = list(o.cs, k => /^\d{1,2}$/.test(k)); f.day = /^\d{4}-\d\d-\d\d$/.test(o.day) ? o.day : '';
  f.echo = Object.fromEntries(Object.entries(obj(o.echo) || {}).filter(([h]) => who(h)).map(([h, x]) => [h, int(x, 999)]));
  if (!(o.sv >= 6)) { f.ban = o.sv >= 3 && f.cs.includes('1') ? 1 : 0; f.cs = []; } else f.ban = o.ban ? 1 : 0; // the story was rewritten: every act is new again, and an open banner stays open
  if (o.sv >= 5) { f.keep = list(o.keep, k => KEEPS.includes(k)); f.old = obj(o.old); return f; }
  const { old, ...was } = o, gone = ['caelum', 'sera', 'rowan', 'lyra']; f.old = was; // the card game
  if (!(o.sv >= 4)) { for (const h of new Set(arr(o.own))) if (gone.includes(h) && h !== o.hero) f.writ += 10 * (1 + int(o.echo?.[h], 5)); f.own = f.own.filter(h => h !== 'wren'); f.pity = f.peak = f.bp = 0; if (!(o.sv >= 3)) f.echo = {}; }
  if (!f.own.includes('ardan')) f.own.unshift('ardan'); // everyone had him
  f.keep = list([...arr(o.weapons), ...arr(o.gear), ...Object.keys(obj(o.items) || {}).filter(k => o.items[k] > 0)], k => KEEPS.includes(k)); return f;
}
const tidyAll = p => { const L = p?.saves && typeof p.saves === 'object' ? Object.values(p.saves).sort((a, b) => (b?.at || 0) - (a?.at || 0)) : []; return { v: 4, save: tidy(p?.save || p?.saves?.[p?.hero] || L[0]), user: typeof p?.user === 'string' ? p.user : null }; };
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } };
const save = () => { S.at = Date.now(); P.save = S; dirty = 1; persist(); if (Date.now() - lastCloud > 24e4) cloud(); };
function loadLocal() { try { P = tidyAll(JSON.parse(localStorage.getItem(KEY))); } catch { } }
const first = h => CHARS[h].n.split(' ')[0], own = h => S.own.includes(h);
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); };
const FREE_WRITS = ['236169846']; // accounts with unlimited Faded Writs
const topUp = () => { if (S && U?.id && FREE_WRITS.includes(String(U.id))) S.writ = Math.max(S.writ || 0, 9999); };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* sound */
let AC;
function snd(k) {
  if (muted || !SET.vol) return;
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, g0 = SET.vol / 70, tone = (f, d, type = 'sine', g = .09, to = f, at = 0) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + d); a.gain.setValueAtTime(g * g0, t + at); a.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(a).connect(AC.destination); o.start(t + at); o.stop(t + at + d); };
    const paper = () => { const n = AC.sampleRate * .5 | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const q = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(q * Math.PI) ** 2 * (.55 + .45 * Math.sin(q * 34)); } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(4200, t + .5); a.gain.value = .16 * g0; s.connect(f).connect(a).connect(AC.destination); s.start(t); };
    ({ page: paper, click: () => tone(600, .05, 'sine', .03), heal: () => [523, 659, 784].forEach((f, i) => tone(f, .5, 'sine', .07, f, i * .1)), pillar: () => { tone(62, .9, 'triangle', .22, 30); tone(150, .3, 'square', .05, 40); tone(1046, 1.1, 'sine', .04, 1040, .05); }, stars: () => { [880, 1174, 1568].forEach((f, i) => tone(f, .4, 'sine', .06, f / 2, i * .08)); tone(110, .5, 'triangle', .14, 40, .25); }, ult: () => { [262, 392, 523, 784, 1046].forEach((f, i) => tone(f, 1.4, 'triangle', .07, f, i * .12)); tone(60, 1.6, 'sawtooth', .08, 30, .6); } })[k]?.();
  } catch { }
}

/* small drawn things */
const svg = (d, c = '') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const ICON = { home: '<path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3zM4 17a3 3 0 0 1 3-3h12M9 8h6"/>', stories: '<path d="M12 6c-2-2-5-2.500-9-2.500v15c4 0 7 .5 9 2.500 2-2 5-2.500 9-2.500v-15c-4 0-7 .5-9 2.500zM12 6v15"/>', people: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', keep: '<path d="M12 21l-9-11 4-6h10l4 6zM3 10h18M9 10l3 11 3-11-3-6z"/>', draw: '<path d="M12 2l2.600 6.400L21 11l-6.400 2.600L12 20l-2.600-6.400L3 11l6.400-2.600z"/><path d="M19 17v4M17 19h4"/>', settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>' };
const ELS = { flame: ['Flame', '#ff9a4d'], leaf: ['Leaf', '#8fe39a'], star: ['Star', '#ffe7a8'], stone: ['Stone', '#cfae7c'] };
const GLY = { flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-10z"/>', leaf: '<path d="M20 3C10 3 4 8 4 15c0 2 .6 3.500 1.500 4.500C8 14 12 10 16 8c-4 3-7 7-8.500 12.300 6 1.500 13-3 12.500-17.300z"/>', star: '<path d="M12 1l2.800 7.400L22 11l-7.200 2.700L12 22l-2.800-8.300L2 11l7.200-2.600z"/>', stone: '<path d="M8 3l8 1 5 7-3 9-10 1-6-8z"/>' };
const gly = f => `<svg class="gly" viewBox="0 0 24 24" style="color:${ELS[f][1]}" fill="currentColor" aria-hidden="true">${GLY[f]}</svg>`;
const stars = n => `<span class="stars s${n}" aria-label="${n} stars">${'★'.repeat(n)}</span>`;
const writ = n => `<span class="wr1"><img src="${ART.writ}" alt="">${n}</span>`;
const orn = '<svg class="orn" viewBox="0 0 220 20" aria-hidden="true"><g fill="currentColor"><path d="M110 1l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/><path d="M94 10L6 9.200v1.600zM126 10l88-.8v1.600z"/><circle cx="96" cy="10" r="1.800"/><circle cx="124" cy="10" r="1.800"/></g></svg>';
const artChar = h => `<img src="${ART[h]}" alt="${esc(CHARS[h].n)}">`;
const artKeep = k => `<img src="art/item/${k}.webp" alt="">`;
const artBg = k => `<div class="bg"><img src="${ART['bg_' + k]}" alt=""></div>`;

/* the way in */
const heir = () => P.save, home = () => { if (S) persist(); U.name ? hub('home') : title(); };
const sumUp = s => { const n = s.own.length, a = s.cs.filter(k => ACTS[k]).length; return `${n} ${n === 1 ? 'character' : 'characters'}, ${a ? `Act ${a} finished` : 'story not started'}`; };
function title(busy) {
  S = null; music.play('theme');
  app.innerHTML = `<section class="screen">${artBg('chamber')}<div class="home"><h1><img src="${ART.ui_logo}" alt="Greater Heavens"></h1><p class="sub t">Chapter I: ${CHAPTER}</p><p class="sub">A story book. Read the acts, and draw the people who live in them.</p><div class="row">${busy ? '<button class="main" disabled>Opening your book</button>' : API ? '<button class="main" id="in">Sign in to read</button><button id="up">Create an account</button>' : '<button class="main" id="pv">Open the book</button>'}</div>${API ? '' : '<p class="dim">Sign-in is on the live site. This copy keeps your book in this browser.</p>'}</div>${music.btn()}</section>`;
  CUT.title($('.screen'));
  if ($('#in')) { $('#in').onclick = () => signin('signin'); $('#up').onclick = () => signin('signup'); } if ($('#pv')) $('#pv').onclick = () => { U.name = 'Preview'; hub('home'); };
}
function modal(html, cls = '') { const d = document.createElement('div'); d.className = 'over ' + cls; d.setAttribute('role', 'dialog'); d.innerHTML = `<div>${html}</div>`; app.append(d); d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => d.remove()); return d; }
function nameIt(again) { // every account has a name that its reader chooses
  if ($('#nm')) return; const d = modal(`<h2>${again ? 'Change your name' : 'Whose book is this?'}</h2><p>${again ? 'This is the name on the first page.' : 'We will write your name on the first page. You can change it at any time in Settings.'}</p><form id="nf" novalidate><label for="nm">Your name</label><input type="text" id="nm" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(S.name)}"><p id="ne" role="alert"></p><div class="row"><button class="main">${again ? 'Save' : 'Write it down'}</button>${again ? '<button type="button" data-x>Cancel</button>' : ''}</div></form>`), i = $('#nm', d); i.focus(); i.select();
  $('#nf', d).onsubmit = e => { e.preventDefault(); const n = cleanName(i.value); if ([...n].length < 2) return $('#ne', d).textContent = 'Use at least 2 letters or numbers.'; if (n !== i.value.replace(/\s+/g, ' ').trim()) { i.value = n; return $('#ne', d).textContent = 'Some signs cannot be used, so we took them out. Is this name right?'; } S.name = n; S.named = 1; save(); cloud(1); snd('heal'); d.remove(); hub(at.p); };
}

/* the pages. Each one returns [left page, right page] */
const LIVE = Object.keys(ACTS).map(Number), seen = n => S.cs.includes(String(n)), actOpen = n => LIVE.includes(n) && (n === 1 || seen(n - 1));
const TABS = [['home', 'Contents'], ['stories', 'Stories'], ['people', 'Characters'], ['keep', 'Keepsakes'], ['draw', 'Draw'], ['settings', 'Settings']], ORDER = ['home', 'stories', 'read', 'people', 'person', 'keep', 'draw', 'settings'];
let at = { p: 'home', i: 0 }, tab2 = 'ban', kept = null;
const banOpen = () => !!S.ban || seen(BAN.act);
const foot = (a, mid, b) => !a && !b && !mid ? '' : `<div class="foot">${a ? `<button class="turn" data-go="${a[0]}" data-i="${a[1]}">${svg(ICON.prev)}<span>${a[2]}</span></button>` : '<i></i>'}<span class="mid">${mid || ''}</span>${b ? `<button class="turn" data-go="${b[0]}" data-i="${b[1]}"><span>${b[2]}</span>${svg(ICON.next)}</button>` : '<i></i>'}</div>`;
const plate = (src, alt = '', cls = '', x = 50) => `<figure class="plate ${cls}"><img src="${src}" alt="${esc(alt)}" style="object-position:${x}% 50%"></figure>`; // x: which part shows on a tall page
const PAGE = {
  home() {
    const n = LIVE.find(k => !seen(k)), row = (go, t, d, x = '') => `<li><button ${go} class="${x}"><b>${t}</b><i></i><span>${d}</span></button></li>`, gift = S.day !== today();
    return [`<div class="cover"><img class="logo" src="${ART.ui_logo}" alt="Greater Heavens">${plate('art/god/p1_01.webp', 'The palace of Valtheris at night, with one window lit', 'slow', 52)}<p class="chap">Chapter I</p><h2>${CHAPTER}</h2>${orn}<p class="mine">This book belongs to <b>${esc(S.name || 'a new reader')}</b></p></div>`,
      `<h2 class="ttl">Contents</h2>${orn}<h3 class="sec">The story</h3><ol class="toc">${LIVE.map(k => row(`data-go="stories" data-i="${LIVE.indexOf(k)}"`, `<small>Act ${k}</small>${ACTS[k].t}`, seen(k) ? 'Read' : actOpen(k) ? 'Begin' : `After Act ${k - 1}`, k === n ? 'lead' : '')).join('')}<li class="soon"><b><small>Act ${LIVE.length + 1}</small>The next pages are still blank</b></li></ol>
<h3 class="sec">The collection</h3><ol class="toc">${row('data-go="people"', 'Characters', `${S.own.length} of ${WHO.length}`)}${row('data-go="keep"', 'Keepsakes', `${S.keep.length} of ${KEEPS.length}`)}${row('data-go="draw"', 'Draw', writ(S.writ), !n && S.writ >= 10 ? 'lead' : '')}</ol>
<div class="gift ${gift ? '' : 'got'}"><img src="${ART.writ}" alt=""><p>${gift ? `<b>A gift for opening the book today</b><br>${GIFT} Faded Writs for the Draw.` : '<b>Today\'s gift is yours.</b><br>There is a new one every day.'}</p>${gift ? '<button class="main" data-gift>Take it</button>' : ''}</div>`];
  },
  stories(i) {
    const n = LIVE[i] ?? LIVE[0], A = ACTS[n], c = seen(n), o = actOpen(n), p = i > 0 ? ['stories', i - 1, `Act ${LIVE[i - 1]}`] : null, q = i + 1 < LIVE.length ? ['stories', i + 1, `Act ${LIVE[i + 1]}`] : null;
    return [`${plate(`art/god/${A.pic}.webp`, '', 'full slow', A.x)}`, `<p class="kick">Act ${n}${c ? ', finished' : ''}</p><h2 class="ttl big">${A.t}</h2>${orn}<p class="body drop">${A.d}</p>${o ? `<div class="row acts"><button class="main" data-cut="${n}">${c ? 'Watch it again' : `Begin Act ${n}`}</button>${c ? `<button data-go="read" data-i="0" data-n="${n}">Read the pages</button>` : ''}</div>${c ? '' : `<p class="note">The story plays by itself, with voices, for about two minutes. When it ends you receive ${writ(ACTW)} Faded Writs for the Draw, and its pages stay in your book to read.</p>`}` : `<p class="note">Finish Act ${n - 1} first.</p>`}${q ? '' : `<p class="note">Act ${n + 1} is coming next.</p>`}${foot(p, '', q)}`];
  },
  read(i) {
    const n = at.n || 1, L = PAGES[n]; i = Math.max(0, Math.min(L.length - 1, i)); const [pic, a, b, x] = L[i];
    return [plate(`art/god/${pic}.webp`, '', 'full slow', x), `<p class="kick">Act ${n}: ${ACTS[n].t}</p><div class="lines">${SCENES[n].slice(a, b + 1).map(([s, t], k) => s ? `<p><b>${NAMES[s][0]}</b>${esc(t)}</p>` : `<p class="nar ${!i && !k ? 'drop' : ''}">${esc(t)}</p>`).join('')}</div>${foot(i ? ['read', i - 1, 'Back'] : ['stories', LIVE.indexOf(n), 'The act'], `${i + 1} of ${L.length}`, i + 1 < L.length ? ['read', i + 1, 'Next'] : ['people', 0, 'Characters'])}`];
  },
  people() {
    const card = h => { const C = CHARS[h], o = own(h); return `<button class="chc t${C.star} ${o ? '' : 'no'}" data-go="person" data-i="${WHO.indexOf(h)}" aria-label="${esc(C.n)}, ${C.star} stars${o ? '' : ', not found yet'}"><span class="rcf"><span class="rca">${artChar(h)}</span><span class="rcs"></span><span class="rce">${gly(C.mark)}</span><span class="rcn"><span class="rst">${'★'.repeat(C.star)}</span><b>${esc(first(h))}</b><small>${o ? esc(C.role) : 'Not found yet'}</small></span></span></button>`; }, side = s => WHO.filter(h => CHARS[h].star === s);
    return [`<h2 class="ttl">Characters</h2>${orn}<h3 class="tier">${stars(5)}<span>${side(5).filter(own).length} of ${side(5).length}</span></h3><div class="crds">${side(5).map(card).join('')}</div>`, `<p class="ttl cnt"><b>${S.own.length}</b> of ${WHO.length} are in your book</p>${orn}<h3 class="tier">${stars(4)}<span>${side(4).filter(own).length} of ${side(4).length}</span></h3><div class="crds">${side(4).map(card).join('')}</div><div class="row mid2"><button class="main" data-go="draw">Draw characters</button></div>`];
  },
  person(i) {
    const h = WHO[i] || WHO[0], C = CHARS[h], o = own(h), e = S.echo[h] || 0, L = LINES[h], step = k => ['person', (i + k + WHO.length) % WHO.length, first(WHO[(i + k + WHO.length) % WHO.length])];
    return [`<div class="who1 ${o ? '' : 'no'}"><div class="halo"></div>${o && ANIM[h] ? `<canvas class="port" width="666" height="1000" data-anim="${ANIM[h]}" data-h="${h}" role="img" aria-label="${esc(C.n)}"></canvas>` : artChar(h)}</div>`,
      `<button class="back" data-go="people">${svg(ICON.prev)}All characters</button><h2 class="ttl big">${C.n}</h2><p class="role">${stars(C.star)} ${C.role}</p><p class="land">${gly(C.mark)}${C.land}</p>${orn}${o ? `<div class="body">${C.story.map((t, k) => `<p class="${k ? '' : 'drop'}">${esc(t)}</p>`).join('')}</div>${L ? `<h3 class="sec">In their own voice</h3><div class="vlines">${L.l.map((x, k) => `<button data-vl="${h}" data-i="${k}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')}</div>` : ''}${e ? `<p class="note">You have met ${first(h)} ${e + 1} times.</p>` : ''}` : `<p class="body">These pages are still blank. ${first(h)} has not come into your book yet.</p><p class="note">${C.from === 'banner' ? `You can meet ${first(h)} in ${first(BAN.heroes[0])}'s banner${banOpen() ? '' : `, which opens when you finish Act ${BAN.act}`}.` : `You can meet ${first(h)} in the normal draw.`}</p><div class="row"><button class="main" data-go="draw" data-t="${C.from === 'banner' ? 'ban' : 'std'}">Go to the Draw</button></div>`}${foot(step(-1), '', step(1))}`];
  },
  keep() {
    const L = KEEPS, k = kept && L.includes(kept) ? kept : S.keep[0] || L[0], o = S.keep.includes(k), [n, t, st = 3] = KEEP[k];
    return [`<h2 class="ttl">Keepsakes</h2>${orn}<div class="cells">${L.map(x => `<button class="cell ${S.keep.includes(x) ? '' : 'no'}" data-kept="${x}" aria-pressed="${x === k}" aria-label="${S.keep.includes(x) ? esc(KEEP[x][0]) : 'Not found yet'}">${artKeep(x)}</button>`).join('')}</div>`,
      `<div class="kshow ${o ? '' : 'no'}"><div class="kart">${artKeep(k)}</div><h2 class="ttl">${o ? n : 'Not found yet'}</h2><p class="role">${stars(st)}</p>${orn}<p class="body">${o ? t : k === BAN.gun ? `It waits in ${first(BAN.heroes[0])}'s banner.` : 'It will turn up in the Draw.'}</p></div>${foot(null, `${S.keep.length} of ${L.length} found`, null)}`];
  },
  draw() {
    loadWish(); const open = banOpen(), b = open && tab2 === 'ban', ten = b ? 'data-ban' : '', tabs = `<div class="seg" role="group" aria-label="Which draw"><button data-tab2="ban" aria-pressed="${b}" ${open ? '' : 'disabled'}>${first(BAN.heroes[0])}'s banner</button><button data-tab2="std" aria-pressed="${!b}">Normal draw</button></div>`;
    const buy = `<div class="row pulls"><button data-pull="1" ${ten} ${S.writ >= 1 ? '' : 'disabled'}>Draw 1${writ(1)}</button><button class="main" data-pull="10" ${ten} ${S.writ >= 10 ? '' : 'disabled'}>Draw 10${writ(10)}</button></div><p class="have">You have ${writ(S.writ)} Faded Writs.</p>${S.writ < 10 ? `<p class="note">Finishing a new act gives ${ACTW}, and opening the book gives ${GIFT} every day.</p>` : ''}<button class="lnk" data-odds="${b ? 'ban' : 'std'}">See the chances</button>`;
    const pity = (n, of, t) => `<div class="pity"><p>${t}</p><div class="track" role="img" aria-label="${n} of ${of} draws made"><u style="width:${n / of * 100}%"></u></div></div>`, dr = n => `${n} ${n === 1 ? 'draw' : 'draws'}`;
    if (b) {
      const has = banHero(), miss = banMiss();
      return [`<div class="banr"><img class="bb" src="art/god/banner_bg.webp" alt=""><img class="b2" src="${ART.seravine}" alt="${CHARS.seravine.n}"><img class="b1" src="art/god/banner_lioren.webp" alt="Lioren Ashgrove"><div class="bn">${[...BAN.heroes].reverse().map(h => `<span>${stars(5)}<b>${CHARS[h].n}</b></span>`).join('')}</div></div>`,
        `${tabs}<p class="kick">Character event</p><h2 class="ttl big">The Student's Answer</h2>${orn}<p class="body">Meet <b>${has ? first(has) : BAN.heroes.map(first).join('</b> or <b>')}</b>, and find <b>${KEEP[BAN.gun][0]}</b>, the sword that Ardan left for his last student.${has ? '' : ' Only one of the two will ever come from this banner.'}</p>${miss.length === 1 ? `<p class="note">Your next 5-star is certain to be ${miss[0] === 'hero' ? (has ? first(has) : BAN.heroes.map(first).join(' or ')) : KEEP[BAN.gun][0]}.</p>` : ''}${pity(S.bp, BAN.hard, `A 5-star is certain within <b>${dr(BAN.hard - S.bp)}</b>`)}${buy}`];
    }
    return [`<div class="banr std"><img class="bb" src="art/god/palace.webp" alt=""><img class="s2" src="${ART.vessa}" alt="Vessa Korr"><img class="s3" src="${ART.corin}" alt="Corin Thale"><img class="s4" src="${ART.wren}" alt="Wren Hollis"><img class="s1" src="${ART.ardan}" alt="Ardan Veyr"><div class="bn"><span>${stars(5)}<b>Ardan Veyr</b></span><span>${stars(4)}<b>Vessa, Wren, Corin</b></span></div></div>`,
      `${tabs}<h2 class="ttl big">The People of Aurevia</h2>${orn}<p class="body">Meet Ardan, Vessa, Wren and Corin, and find the small things they left behind.${open ? '' : ` ${first(BAN.heroes[0])}'s banner opens when you finish Act ${BAN.act}.`}</p>${pity(S.pity, DRAW.pity, `A character is certain within <b>${dr(DRAW.pity - S.pity)}</b>`)}${pity(S.peak, DRAW.peak, `Ardan is certain within <b>${dr(DRAW.peak - S.peak)}</b>`)}${buy}`];
  },
  settings() {
    const seg = (id, a, v) => `<div class="seg" id="${id}">${a.map(x => `<button data-v="${x[0]}" aria-pressed="${v === x[0]}">${x[1]}</button>`).join('')}</div>`, vol = (id, t, v) => `<div class="vol"><label for="${id}">${t}</label><input type="range" id="${id}" min="0" max="100" step="5" value="${v}"></div>`;
    return [`<h2 class="ttl">Settings</h2>${orn}<h3 class="sec">Sound</h3>${vol('mvol', 'Music', SET.mon ? SET.music : 0)}${vol('voc', 'Voices', SET.voice)}${vol('vol', 'Effects', SET.vol)}<h3 class="sec">Reading</h3><span class="lab">Text speed</span>${seg('spd', [[1, 'Slow'], [2, 'Normal'], [5, 'Fast'], [999, 'Instant']], SET.speed)}<span class="lab">Page turns and movement</span>${seg('mot', [[1, 'On'], [0, 'Reduced']], SET.fx)}`,
      `<h2 class="ttl">Your account</h2>${orn}<p class="body">The name in this book is <b>${esc(S.name)}</b>.${API ? ` You sign in as <b>${esc(U.name)}</b>.` : ''}</p>${API ? `<p class="aid">Account ID <b>${showId(U.id)}</b></p>` : ''}<div class="row"><button data-do="name">Change name</button>${API ? '<button data-do="save">Save now</button><button data-do="out">Sign out</button>' : '<button data-do="leave">Back to the title</button>'}</div>${API ? `<form id="cp" novalidate><h3 class="sec">Change password</h3><input type="text" name="username" autocomplete="username" value="${esc(U.name)}" hidden><label for="p0">Current password</label><input type="password" id="p0" autocomplete="current-password" maxlength="100"><label for="p1">New password, at least 8 characters</label><input type="password" id="p1" autocomplete="new-password" maxlength="100"><p id="ce" role="alert"></p><div class="row"><button>Change password</button></div></form><h3 class="sec">Delete account</h3><p class="note">Removes your account and everything in your book for good.</p><div class="row"><button data-do="del">Delete account</button></div>` : '<p class="note">Saving to an account, passwords and sign-out are on the live site.</p>'}`];
  }
};
const showId = i => i ? String(i).replace(/(\d{3})(?=\d)/g, '$1 ') : 'Loading';

/* turning the pages */
let turning = null;
const two = () => innerWidth > 900 && innerWidth > innerHeight * .95;
const leafCopy = el => { const c = el.cloneNode(true); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.querySelectorAll('canvas').forEach(x => { const im = new Image(); im.src = ART[x.dataset.h]; im.className = 'port'; x.replaceWith(im); }); return c; };
const pageEl = (side, html, p) => { const d = document.createElement('div'); d.className = `pg ${side} p-${p}`; d.innerHTML = html; const f = $('.foot', d); if (f) { const s = document.createElement('div'); s.className = 'scr'; s.append(...[...d.childNodes].filter(x => x !== f)); d.prepend(s); } return d; }, scr = e => e && ($('.scr', e) || e); // the text scrolls, and the page links under it stay in place
function hub(p, i = 0, o = {}) {
  S = heir(); if (!S) { S = P.save = fresh(''); persist(); } topUp(); if (p === 'read' && !seen(at.n || o.n || 1)) p = 'stories'; const was = { ...at }, same = was.p === p && was.i === i && !o.turn && $('.book'); at = { p, i, n: o.n || at.n };
  music.play(p === 'draw' ? 'theme' : p === 'people' || p === 'person' || p === 'keep' ? 'manor' : p === 'read' ? 'sorrow' : 'theme'); hushLine();
  const [l, r] = PAGE[p](i), tab = { read: 'stories', person: 'people' }[p] || p; let B = $('.book');
  if (!B) {
    app.innerHTML = `<section class="screen shelf">${artBg('book')}<div class="velvet"></div><header><button class="brand" data-go="home" aria-label="Contents"><img src="${ART.ui_logo}" alt="Greater Heavens"></button><span class="purse" title="Faded Writs"></span>${music.btn()}</header><nav aria-label="Pages of the book">${TABS.map(([k, n]) => `<button data-go="${k}">${svg(ICON[k])}<span>${n}</span></button>`).join('')}</nav><div class="book"><div class="pgs"></div></div></section>`; B = $('.book');
  }
  app.querySelectorAll('nav [data-go]').forEach(b => b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); $('.purse').innerHTML = writ(S.writ);
  turning?.(); const box = $('.pgs', B), oL = $('.pg.L', box), oR = $('.pg.R', box), L = pageEl('L', l, p), R = pageEl('R', r, p), put = () => box.replaceChildren(L, R);
  if (!oL || same || o.quiet || !SET.fx) { const y = same || o.quiet ? [scr(oL), scr(oR), box].map(e => e?.scrollTop || 0) : [0, 0, 0]; put(); if (oL && (same || o.quiet)) { scr(L).scrollTop = y[0]; scr(R).scrollTop = y[1]; box.scrollTop = y[2]; } else box.scrollTop = 0; }
  else {
    const dir = o.dir || (was.p === p ? (p === 'person' ? ((i - was.i + WHO.length) % WHO.length <= WHO.length / 2 ? 1 : -1) : i > was.i ? 1 : -1) : ORDER.indexOf(p) > ORDER.indexOf(was.p) ? 1 : -1); snd('page');
    if (two()) {
      const f = document.createElement('div'), y = scr(dir > 0 ? oR : oL).scrollTop, A = leafCopy(dir > 0 ? oR : oL), Z = leafCopy(dir > 0 ? L : R); f.className = `leaf ${dir > 0 ? 'fw' : 'bw'}`; f.setAttribute('aria-hidden', 'true'); f.inert = true; A.classList.add('fa'); Z.classList.add('fb'); const s1 = document.createElement('i'), s2 = document.createElement('i'); A.append(s1); Z.append(s2); f.append(A, Z);
      dir > 0 ? box.replaceChildren(oL, R, f) : box.replaceChildren(L, oR, f); scr(A).scrollTop = y; const e = { duration: 900, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' };
      const an = f.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${dir > 0 ? -180 : 180}deg)` }], e); s1.animate([{ opacity: 0 }, { opacity: .55, offset: .5 }, { opacity: .55 }], e); s2.animate([{ opacity: .55 }, { opacity: .55, offset: .5 }, { opacity: 0 }], e);
      const end = () => { if (turning !== end) return; turning = null; an.onfinish = null; const a = scr(L).scrollTop, b = scr(R).scrollTop; put(); scr(L).scrollTop = a; scr(R).scrollTop = b; }; turning = end; an.onfinish = end;
    } else { put(); box.scrollTop = 0; for (const e of [L, R]) e.animate([{ transform: `translateX(${dir * 34}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' }); }
  }
  if (!S.named) nameIt();
}

/* everything that can be pressed in the book */
app.addEventListener('click', async e => {
  const b = e.target.closest?.('button'); if (!b || !$('.shelf') || b.disabled) return; const D = b.dataset;
  if ('go' in D) { if (D.t) tab2 = D.t; $('.over')?.remove(); return hub(D.go, +D.i || 0, D.n ? { n: +D.n } : {}); }
  if (D.cut) return playCut(+D.cut);
  if ('gift' in D) { if (S.day === today()) return hub(at.p, at.i); S.day = today(); S.writ += GIFT; save(); cloud(1); snd('heal'); toast(`You received ${GIFT} Faded Writs`); return hub(at.p, at.i); }
  if (D.kept) { kept = D.kept; snd('click'); hub('keep', 0, { quiet: 1 }); if (!two()) $('.pg.R').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'end' }); $(`[data-kept="${kept}"]`)?.focus({ preventScroll: true }); return; }
  if (D.tab2) { if (tab2 === D.tab2 && b.getAttribute('aria-pressed') === 'true') return; tab2 = D.tab2; return hub('draw', 0, { dir: tab2 === 'std' ? 1 : -1, turn: 1 }); }
  if (D.pull) return draws(+D.pull, 'ban' in D);
  if (D.odds) return odds(D.odds);
  if (D.vl) return lineSay(D.vl, +D.i, b);
  if (D.do) return account(D.do);
  if (D.v && b.parentElement.id === 'spd') { SET.speed = +D.v; keepSet(); return hub('settings', 0, { quiet: 1 }); }
  if (D.v && b.parentElement.id === 'mot') { SET.fx = +D.v; keepSet(); return hub('settings', 0, { quiet: 1 }); }
});
app.addEventListener('input', e => { const v = +e.target.value; ({ mvol: () => { SET.music = v; SET.mon = v ? 1 : 0; music.set(); }, voc: () => { SET.voice = v; keepSet(); }, vol: () => { SET.vol = v; keepSet(); } })[e.target.id]?.(); });
app.addEventListener('change', e => { if (e.target.id === 'vol') snd('heal'); });
app.addEventListener('submit', async e => { if (e.target.id !== 'cp') return; e.preventDefault(); const b = $('#cp button'); $('#ce').textContent = ''; b.disabled = true; try { await call('password', { old: $('#p0').value, password: $('#p1').value }); $('#p0').value = $('#p1').value = ''; toast('Password changed. Other devices are signed out'); } catch (x) { $('#ce').textContent = x.message; } b.disabled = false; });
document.addEventListener('keydown', e => { if (!$('.book') || $('.over') || $('.pull') || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 0 : -1; if (k < 0) return; const t = document.querySelectorAll('.pgs>.pg .foot .turn'); (k ? [...t].find(x => x === x.parentElement.lastElementChild) : [...t].find(x => x === x.parentElement.firstElementChild))?.click(); });
async function account(k) {
  if (k === 'name') return nameIt(1); if (k === 'leave') { U.name = null; return title(); }
  if (k === 'save') { dirty = 1; return toast(await cloud(1) ? 'Saved to your account' : 'Could not save. Try again in a moment'); }
  if (k === 'out') { if (dirty && !await cloud(1)) return toast('Your last changes have not been saved yet. Try again'); try { await call('signout'); } catch (e) { return toast(e.message); } return leave(); }
  if (k === 'del') { const d = modal('<h2>Delete your account?</h2><p>Your account and everything in your book are removed for good.</p><label for="dp">Password</label><input type="password" id="dp" autocomplete="current-password"><p id="de" role="alert"></p><div class="row"><button class="main" id="dy">Delete for good</button><button data-x>Keep it</button></div>'); $('#dy', d).onclick = async () => { try { await call('delete', { password: $('#dp', d).value }); leave(); toast('Account deleted'); } catch (e) { $('#de', d).textContent = e.message; } }; }
}

/* the story */
function playCut(n) {
  if (!actOpen(n)) return; const new1 = !seen(n); snd('click'); hushLine();
  CUT.play(n, () => {
    if (new1) { S.cs.push(String(n)); S.writ += ACTW; save(); cloud(1); } at = { p: 'stories', i: LIVE.indexOf(n), n }; if (new1 && n === BAN.act) tab2 = 'ban'; hub('stories', LIVE.indexOf(n), { n }); snd('heal');
    modal(`<p class="kick">Act ${n}</p><h2>${ACTS[n].t}</h2>${orn}${new1 ? `<p>The act is finished, and its pages are now in your book. You received ${writ(ACTW)} Faded Writs.${n === BAN.act && !S.ban ? ` ${first(BAN.heroes[0])}'s banner is open in the Draw.` : ''}</p>` : '<p>What would you like to do next?</p>'}<div class="row"><button class="main" data-go="draw">Draw characters</button><button data-go="read" data-i="0" data-n="${n}">Read the pages</button><button data-x>Close</button></div>`);
  });
}

/* the draw */
const banHero = () => BAN.heroes.find(own); // the one character a reader can get from the banner. Once they have one, the other never comes
const banMiss = () => [!banHero() && 'hero', !S.keep.includes(BAN.gun) && BAN.gun].filter(Boolean), banRate = n => n >= BAN.hard ? 1 : n > BAN.soft ? BAN.base + BAN.step * (n - BAN.soft) : BAN.base; // n: which draw this is since the last 5-star
const POOL4 = WHO.filter(h => CHARS[h].star === 4);
function meet(h) { const o = { k: 'char', id: h, star: CHARS[h].star, n: CHARS[h].n }; if (!own(h)) { S.own.push(h); return { ...o, t: 'New character', new: 1 }; } const w = DRAW.back[o.star]; S.echo[h] = (S.echo[h] || 0) + 1; S.writ += w; return { ...o, t: `Met again: ${w} Faded Writs returned` }; }
function findK(k) { const o = { k: 'item', id: k, star: KEEP[k][2] || 3, n: KEEP[k][0] }; if (!S.keep.includes(k)) { S.keep.push(k); return { ...o, t: 'New keepsake', new: 1 }; } const w = o.star === 5 ? DRAW.back[5] : 0; S.writ += w; return { ...o, t: w ? `Found again: ${w} Faded Writs returned` : 'Already in your book' }; }
function keepsake() { const all = KEEPS.filter(k => k !== BAN.gun), miss = all.filter(k => !S.keep.includes(k)); return findK(pick(miss.length && Math.random() < .75 ? miss : all)); }
function pull1() {
  S.pity++; S.peak++; const x = Math.random(); let h = null;
  if (S.peak >= DRAW.peak || x < DRAW.five) { h = 'ardan'; S.peak = 0; } else if (S.pity >= DRAW.pity || x < DRAW.five + DRAW.four) { const miss = POOL4.filter(k => !own(k)); h = pick(miss.length > 1 ? miss : POOL4); } // the first two are never repeats
  if (h) { S.pity = 0; return meet(h); } return keepsake();
}
function pullB() {
  S.bp++; const miss = banMiss(); if (Math.random() >= banRate(S.bp)) return keepsake();
  S.bp = 0; const id = pick(miss.length === 1 ? miss : ['hero', BAN.gun]); return id === 'hero' ? meet(banHero() || pick(BAN.heroes)) : findK(BAN.gun);
}
function odds(w) {
  const p = v => `${+(v * 100).toFixed(1)}%`, G = KEEP[BAN.gun][0], b = DRAW.back;
  modal(w === 'ban' ? `<h2>Chances</h2><p><b>A 5-star:</b> ${p(BAN.base)} for each draw. Half of them are a character and half are ${G}. From draw ${BAN.soft + 1} the chance rises by ${p(BAN.step)} each time, and draw ${BAN.hard} is certain. Then the count starts again.</p><p><b>The character:</b> your first one is ${BAN.heroes.map(first).join(' or ')}, half and half. You keep that one: this banner never gives you the other.${banHero() ? ` You have ${first(banHero())}, so every character here is ${first(banHero())}.` : ''}</p><p><b>Your second 5-star:</b> if you have the character but not the sword, or the sword but not the character, it is always the one you are missing. After that, a repeat returns ${b[5]} Faded Writs.</p><p><b>Everything else</b> is a keepsake.</p><p>Faded Writs are given by the story and the daily gift. Nothing here costs real money.</p><div class="row"><button class="main" data-x>Close</button></div>`
    : `<h2>Chances</h2><p><b>Ardan Veyr, 5 stars:</b> ${p(DRAW.five)} for each draw, and certain by draw ${DRAW.peak}.</p><p><b>${POOL4.map(first).join(', ')}, 4 stars:</b> ${p(DRAW.four)} for each draw, shared equally. If ${DRAW.pity - 1} draws in a row give no character, the next one does.</p><p><b>Everything else</b> is a keepsake.</p><p>If you meet someone who is already in your book, you get Faded Writs back: ${b[4]} for a 4-star and ${b[5]} for a 5-star.</p><p>Faded Writs are given by the story and the daily gift. Nothing here costs real money.</p><div class="row"><button class="main" data-x>Close</button></div>`);
}
const WISH = {}; let wishReady = null; // the painted draw effects, loaded when the Draw page opens
const loadWish = () => { if (wishReady) return wishReady; const get = k => { const im = WISH[k] = new Image(); im.src = `art/wish/${k}.webp`; return im.decode().catch(() => { }); }; const first3 = Promise.all(['sky', 'comet5', 'bloom5'].map(get)); first3.then(() => ['bg5', 'bg4', 'bg3', 'glow5', 'glow4', 'card'].forEach(get)); return wishReady = first3; };
const WART = {}; const wishPic = o => { const k = o.k + o.id; if (!WART[k]) { const h = document.createElement('div'); h.innerHTML = wishArt(o); const u = $('img', h)?.getAttribute('src'), im = WART[k] = new Image(); if (u) im.src = u; im.ready = u ? im.decode().catch(() => { }) : Promise.resolve(); } return WART[k]; };
const RCOL = { 5: '#ffcf6a', 4: '#b98cff', 3: '#7fc4ff', 2: '#9fb8e8' };
const wishArt = o => o.k === 'char' ? artChar(o.id) : artKeep(o.id);
const WPATH = 'M0 36C0 24 8 20 15 18C26 15 36 12 42 5Q46 1 50 1Q54 1 58 5C64 12 74 15 85 18C92 20 100 24 100 36L100 294C100 306 92 310 85 312C74 315 64 318 58 325Q54 329 50 329Q46 329 42 325C36 318 26 315 15 312C8 310 0 306 0 294Z';
const wcard = (o, i) => { const el = wishEl(o); return `<div class="wc s${o.star} ${o.k}" style="--i:${i};--c:${RCOL[o.star]}" title="${esc(o.n)}: ${esc(o.t)}" aria-label="${o.star} stars, ${esc(o.n)}, ${esc(o.t)}">${o.star >= 4 ? `<canvas class="wglow" data-g="${o.star}" aria-hidden="true"></canvas>` : ''}<div class="wcg"><div class="wcm"><div class="wcp"></div><span class="wtop">✦<b>✦</b>✦</span><div class="wca ${o.k === 'char' && FLIP.includes(o.id) && o.id !== 'ardan' ? 'flip' : ''}">${wishArt(o)}</div><span class="wemb">${el ? gly(el) : '✧'}</span><span class="wst">${'★'.repeat(o.star)}</span></div><svg class="wcb" viewBox="0 0 100 330" preserveAspectRatio="none" aria-hidden="true"><path d="${WPATH}"/><path class="in" d="${WPATH}" transform="translate(5 9) scale(.9 .945)"/></svg></div>${o.new ? '<span class="wnew">New</span>' : ''}</div>`; };
const wishEl = o => o.k === 'char' ? CHARS[o.id].mark : null;
async function reveal(sc, o, i, n, live) { // one result: a shape of light that fills with colour, then the name and the stars
  const pic = wishPic(o); await Promise.race([Promise.all([pic.ready, WISH['bg' + Math.max(3, o.star)]?.decode?.().catch(() => { })]), wait(4000)]); if (sc.dataset.on || !sc.isConnected) return;
  return new Promise(ok => {
    const el = wishEl(o), d = document.createElement('div'), big = o.star >= 4; d.className = `wr s${o.star} ${o.k}`; d.style.setProperty('--c', RCOL[o.star]); d.style.setProperty('--e', el ? ELS[el][1] : RCOL[o.star]);
    if (live) live = WGL.show(o, pic, RCOL[Math.max(3, o.star)], el ? ELS[el][1] : RCOL[o.star]); if (live) d.classList.add('live');
    d.innerHTML = `${live ? '' : `<div class="wbg" style="background-image:url(art/wish/bg${Math.max(3, o.star)}.webp)"></div><div class="wart">${wishArt(o)}</div>`}<div class="wtx">${el ? `<span class="wel">${gly(el)}</span>` : ''}<div><b>${esc(o.n)}</b><span class="wst">${Array.from({ length: o.star }, (_, k) => `<i style="--d:${1.15 + k * .14}s">★</i>`).join('')}</span><small>${esc(o.t)}</small></div></div>${o.new ? '<span class="wnew">New</span>' : ''}<span class="wcnt">${i + 1} / ${n}</span><p class="wtap">Tap to continue</p>`;
    sc.append(d); snd(o.star >= 5 ? 'ult' : big ? 'pillar' : 'heal'); for (let k = 0; k < o.star; k++) setTimeout(() => d.isConnected && snd('click'), 1150 + k * 140);
    let can = 0; setTimeout(() => can = 1, big ? 1300 : 700);
    const next = () => { if (!can) return; d.removeEventListener('click', next); document.removeEventListener('keydown', key); d.classList.add('out'); setTimeout(() => { d.remove(); ok(); }, 140); };
    const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
    d.addEventListener('click', next); document.addEventListener('keydown', key); sc._next = () => { can = 1; next(); };
  });
}
async function draws(n, ban) {
  loadWish(); topUp(); if (S.writ < n) return; S.writ -= n; const out = Array.from({ length: n }, () => (ban ? pullB : pull1)()).sort((a, b) => (b.k === 'char') - (a.k === 'char') || b.star - a.star), top = Math.max(...out.map(o => o.star)); save(); cloud(1);
  const col = RCOL[top], sc = document.createElement('div'); sc.className = 'pull'; sc.innerHTML = `<div class="wsky"></div><button class="plain" id="psk">Skip</button>`; app.append(sc); let skip = 0;
  $('#psk', sc).onclick = () => { skip = 1; sc._next?.(); show(); };
  const met = out.find(o => o.k === 'char' && o.new), show = () => { if (!sc.isConnected || sc.dataset.on) return; sc.dataset.on = 1; sc.querySelectorAll('.wr').forEach(e => e.remove());
    sc.innerHTML = `<div class="wsky"></div><div class="wdim"></div><div class="wsum n${n}">${out.map((o, i) => wcard(o, i)).join('')}</div><div class="row"><button class="main" id="pok">Continue</button>${met ? `<button id="prd">Read ${first(met.id)}'s story</button>` : ''}${S.writ >= n ? `<button id="pag">Draw ${n} again</button>` : ''}</div>`;
    if (SET.fx) { WGL.idle(sc); burn(sc); } snd(top >= 4 ? 'ult' : 'heal'); const shut = (p, i) => { sc.remove(); hub(p, i); }; $('#pok', sc).onclick = () => shut('draw'); if (met) $('#prd', sc).onclick = () => shut('person', WHO.indexOf(met.id)); if ($('#pag', sc)) $('#pag', sc).onclick = () => { sc.remove(); draws(n, ban); }; $('#pok', sc).focus({ preventScroll: true }); };
  if (!SET.fx) return show(); // only the game's own Motion setting turns this off, and Skip is always there
  out.forEach((o, i) => i < 4 ? wishPic(o) : setTimeout(() => wishPic(o), 1500)); await Promise.race([loadWish(), wait(2500)]); if (skip || !sc.isConnected) return;
  const live = WGL.open(sc), gone = () => skip || !sc.isConnected, tone = o => RCOL[Math.max(3, o.star)];
  if (live) {
    WGL.fly(tone({ star: top }), out.slice(1).sort(() => Math.random() - .5).map(tone)); snd('stars');
    await wait(WGL.I * 1000); if (gone()) return; snd(top >= 4 ? 'ult' : 'heal'); await wait((WGL.M - WGL.I) * 1000); if (gone()) return; snd('pillar'); await wait((WGL.END - WGL.M) * 1000);
  } else { snd('stars'); await wait(900); }
  for (let i = 0; i < out.length; i++) { if (gone()) return; await reveal(sc, out[i], i, n, live); }
  show();
}


let hushLine = () => { };
/* moving portraits and voice lines on the character page */
function port(cv) { // plays a portrait video, using its lower half as the mask, so the page shows through around the character
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return portStill(cv);
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(u.x,u.y*.5)).rgb;float a=texture2D(t,vec2(u.x,u.y*.5+.5)).r;gl_FragColor=vec4(min(c,vec3(a)),a);}'));
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = new URL(cv.dataset.anim, document.baseURI);
  const draw = () => { if (v.readyState < 2) return; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cv.classList.add('on'); };
  const tick = () => { if (!cv.isConnected) return v.pause(), v.removeAttribute('src'), v.load(); draw(); v.requestVideoFrameCallback ? v.requestVideoFrameCallback(tick) : requestAnimationFrame(tick); };
  v.addEventListener('loadeddata', () => { draw(); tick(); }, { once: true }); v.play().catch(() => v.addEventListener('loadeddata', draw, { once: true })); v.addEventListener('error', () => portStill(cv), { once: true });
}
function portStill(cv) { const h = Object.keys(ANIM).find(k => ANIM[k] === cv.dataset.anim); if (h && cv.isConnected) cv.outerHTML = artChar(h); }
new MutationObserver(() => document.querySelectorAll('canvas[data-anim]:not([data-on])').forEach(c => { c.dataset.on = 1; port(c); })).observe(document.body, { childList: true, subtree: true });
const lineSay = (() => {
  let au = null, t = 0;
  const stop = () => { clearTimeout(t); if (au) au.pause(); au = null; document.querySelectorAll('[data-vl].on').forEach(b => b.classList.remove('on')); };
  hushLine = stop; return (h, i, btn) => {
    const L = LINES[h], at = L?.at[i]; stop(); if (!at) return; const a = au = new Audio(new URL(L.src, document.baseURI)); a.preload = 'auto'; a.volume = Math.min(1, (SET.voice ?? 100) / 100);
    const go = () => { if (au !== a) return; a.currentTime = at[0]; a.play().then(() => { btn?.classList.add('on'); t = setTimeout(stop, (at[1] - at[0]) * 1000 + 120); }, stop); };
    a.readyState >= 1 ? go() : a.addEventListener('loadedmetadata', go, { once: true });
  };
})();

window.GH = { get S() { return S; }, set S(v) { S = v; }, fresh, tidy, pull1, pullB, hub };
applySet();
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ u: U.name }));
const boot = d => { loadLocal(); if (API) { title(!!P.user); whoami(); } else if (d?.u) { U.name = d.u; hub('home'); } else title(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
