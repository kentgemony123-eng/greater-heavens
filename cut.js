// The story slideshow: painted pictures with a slow camera and moving light, the recorded voices and the lines. The lines are in script.js.
// CUT.play(act, done) runs an act. It plays by itself and cannot be skipped. CUT.title(screen) puts the living chamber behind the title.
const CUT = (() => {
  let cv, c, root, run = 0; const $ = id => root.querySelector('#' + id);
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const IMG = {}, over = () => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; };
  let W = 1, H = 1, K = 1;
  const size = () => { if (!cv) return; W = innerWidth; H = innerHeight; K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (W * H))); cv.width = W * K; cv.height = H * K; }; addEventListener('resize', size);
  const Z = { dark: 0, shake: 0 }, G = { ...Z }; // every value eases toward its target
  let place = '', was = null, pT = 0, wT = 0, fx = '', fT = 0, T = 0;
  const shade = (a, edge = 0, px = .5) => { c.setTransform(K, 0, 0, K, 0, 0); if (a > .01) { c.fillStyle = `rgba(8,6,30,${a})`; c.fillRect(0, 0, W, H); } if (edge > .01) { const g = c.createRadialGradient(W * px, H * .45, H * .14, W * px, H * .45, Math.max(W, H) * .68); g.addColorStop(0, 'rgba(8,4,28,0)'); g.addColorStop(1, `rgba(8,4,28,${edge * .92})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } };

  // each line has a picture and a camera move, written picture.variant
  const SLIDE = { 1: ['a1_01', 'a1_02', 'a1_03', 'a1_04', 'a1_05', 'a1_04.2', 'a1_06', 'a1_04', 'a1_03.2', 'a1_04.2', 'a1_07', 'a1_04', 'a1_08', 'a1_08.2', 'a1_03', 'a1_09', 'a1_04.2', 'a1_03.2', 'a1_09.2', 'a1_03', 'a1_10', 'a1_10.2', 'a1_04', 'a1_09.3', 'a1_11', 'a1_11.2', 'a1_12', 'a1_12.2', 'a1_13', 'a1_07.2', 'a1_13.2', 'a1_14', 'a1_15'] };
  const SH = { // [x, y, zoom] at the start and at the end of the move, in parts of the picture
    a1_01: [.5, .5, 1.02, .52, .42, 1.14], a1_02: [.5, .5, 1.02, .46, .55, 1.2], a1_03: [.5, .4, 1.04, .5, .32, 1.16], 'a1_03.2': [.42, .4, 1.15, .45, .3, 1.3],
    a1_04: [.55, .4, 1.04, .56, .32, 1.16], 'a1_04.2': [.5, .35, 1.15, .56, .3, 1.3], a1_05: [.5, .45, 1.25, .5, .45, 1.02], a1_06: [.3, .4, 1.05, .7, .4, 1.2],
    a1_07: [.5, .5, 1.02, .52, .45, 1.2], 'a1_07.2': [.52, .4, 1.5, .52, .38, 1.7], a1_08: [.6, .5, 1.05, .4, .5, 1.15], 'a1_08.2': [.3, .45, 1.4, .32, .42, 1.6],
    a1_09: [.5, .5, 1.02, .5, .48, 1.1], 'a1_09.2': [.3, .4, 1.35, .32, .35, 1.5], 'a1_09.3': [.72, .4, 1.35, .7, .35, 1.5], a1_10: [.5, .5, 1.02, .45, .55, 1.2], 'a1_10.2': [.3, .5, 1.3, .5, .5, 1.2],
    a1_11: [.5, .5, 1.02, .5, .45, 1.15], 'a1_11.2': [.5, .45, 1.3, .49, .42, 1.7], a1_12: [.5, .6, 1.05, .5, .35, 1.2], 'a1_12.2': [.5, .3, 1.3, .5, .4, 1.1],
    a1_13: [.4, .5, 1.02, .5, .5, 1.12], 'a1_13.2': [.65, .5, 1.2, .6, .5, 1.35], a1_14: [.5, .5, 1.02, .6, .4, 1.15], a1_15: [.5, .5, 1.02, .48, .55, 1.3]
  };
  // moving light drawn over a picture, in the picture's own coordinates so it travels with the camera: [kind, x, y] in parts of the picture
  const VFX = {
    a1_01: [['stars'], ['glow', .55, .27, .2]], a1_02: [['stars'], ['glow', .45, .35, .25]], a1_03: [['stars']], a1_04: [['stars']], a1_05: [['rings', .5, .45], ['stars']], a1_06: [['rings', .03, .1], ['stars']],
    a1_07: [['lamps']], a1_08: [['mist']], a1_09: [['stars']], a1_10: [['gloam']], a1_11: [['wells']], a1_12: [['glow', .5, .12, .35], ['gloam']], a1_13: [['stars'], ['glow', .72, .55, .45]], a1_14: [['sun']], a1_15: [['sun']]
  };
  const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  function vfx(base, w, h) {
    const list = VFX[base]; if (!list) return; c.save();
    for (const [k, x = .5, y = .5, r = .3] of list) {
      if (k === 'stars') { c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 16; n++) { const a = Math.pow(.5 + .5 * Math.sin(T * (.6 + hash(n) * .7) + n * 2.1), 4) * .6; if (a < .03) continue; const px = hash(n + 1) * w, py = hash(n + 7) * h * .4, s = w * (.0008 + hash(n + 3) * .0008); const g = c.createRadialGradient(px, py, 0, px, py, s * 5); g.addColorStop(0, `rgba(255,248,225,${a})`); g.addColorStop(1, 'rgba(255,248,225,0)'); c.fillStyle = g; c.fillRect(px - s * 5, py - s * 5, s * 10, s * 10); } }
      if (k === 'glow' || k === 'flame') { c.globalCompositeOperation = 'lighter'; const a = k === 'flame' ? .16 + .06 * Math.sin(T * 9) * Math.sin(T * 5.3) : .1 + .06 * Math.sin(T * 1.3), R = w * (k === 'flame' ? .2 : r); const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, R); g.addColorStop(0, `rgba(255,214,140,${a})`); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(x * w - R, y * h - R, R * 2, R * 2); }
      if (k === 'rings') { c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) { const q = (T * .09 + j / 3) % 1; c.strokeStyle = `rgba(255,220,150,${.32 * (1 - q) * Math.min(1, q * 6)})`; c.lineWidth = w * .003; c.beginPath(); c.ellipse(x * w, y * h, q * w * .75, q * w * .26, 0, 0, Math.PI * 2); c.stroke(); } }
      if (k === 'gloam') { c.globalCompositeOperation = 'source-over'; for (let j = 0; j < 6; j++) { const q = (T * .025 + j / 6) % 1, px = (hash(j + 11) + .04 * Math.sin(T * .3 + j)) * w, py = h * (1.05 - q * .7), R = w * (.12 + hash(j + 5) * .1), a = .3 * Math.sin(q * Math.PI); const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(36,8,58,${a})`); g.addColorStop(1, 'rgba(36,8,58,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R * 2, R * 2); } }
      if (k === 'wells') { c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 13; n++) { const px = (.12 + hash(n + 21) * .76) * w, py = (.15 + hash(n + 31) * .7) * h, a = .12 + .1 * Math.sin(T * 1.6 + n), R = w * (n ? .03 : .07); const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(255,222,140,${a})`); g.addColorStop(1, 'rgba(255,222,140,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R * 2, R * 2); } }
      if (k === 'lamps') { c.globalCompositeOperation = 'lighter'; for (let n = 0; n < 7; n++) { const px = hash(n + 41) * w, py = (.15 + hash(n + 51) * .45) * h, a = .1 + .05 * Math.sin(T * (6 + n) + n) * Math.sin(T * 3.7 + n * 2), R = w * .05; const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, `rgba(255,190,110,${a})`); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(px - R, py - R, R * 2, R * 2); } }
      if (k === 'sun') { c.globalCompositeOperation = 'lighter'; const q = (T * .03) % 1, bx = (q * 1.6 - .3) * w; const g = c.createLinearGradient(bx - w * .2, 0, bx + w * .2, h * .6); g.addColorStop(0, 'rgba(255,240,205,0)'); g.addColorStop(.5, 'rgba(255,240,205,.07)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      if (k === 'mist') { c.globalCompositeOperation = 'source-over'; for (let j = 0; j < 4; j++) { const px = ((T * .012 * (j % 2 ? 1 : -1) + hash(j + 61)) % 1 + 1) % 1 * w, py = h * (.6 + j * .1), R = w * .35; const g = c.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, 'rgba(200,205,220,.1)'); g.addColorStop(1, 'rgba(200,205,220,0)'); c.fillStyle = g; c.fillRect(px - R, py - R * .4, R * 2, R * .8); } }
    }
    c.restore();
  }
  function shot(p, e, a) { // one picture, cover-fitted, with the camera easing from its start to its end
    const base = p.split('.')[0], im = IMG[base]; if (!im || a <= .003) return; const m = SH[p] || SH[base], q = 1 - Math.exp(-e / 9), k = q * q * (3 - 2 * q);
    const z = lerp(m[2], m[5], k), s = Math.max(W / im.width, H / im.height) * z, hw = W / 2 / s, hh = H / 2 / s, x = cl(lerp(m[0], m[3], k) * im.width, hw, im.width - hw), y = cl(lerp(m[1], m[4], k) * im.height, hh, im.height - hh), sh = Z.shake * Math.sin(T * 47) * 6;
    c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = a; c.translate(W / 2 + sh, H / 2); c.scale(s, s); c.translate(-x, -y); c.drawImage(im, 0, 0); vfx(base, im.width, im.height); c.setTransform(K, 0, 0, K, 0, 0); over();
  }
  function slides() {
    c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H);
    const fade = was ? ss(0, 1.3, pT) : 1; if (was && fade < 1) shot(was, wT, 1); shot(place, pT, fade); if (fade >= 1) was = null;
    if (fx === 'open') { c.globalAlpha = 1 - ss(0, 2.2, fT); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); over(); }
    shade(.28 * Z.dark, .32);
  }
  function light(f, p0) { G.dark = 0; G.shake = 0; if (f === 'tremble') { Z.shake = 1; low(); } if (f === 'birth' || f === 'arrive' || f === 'dark' && fT === 0 && i === 16) low(); if (f === 'bells' && heard()) bell(523, .08 * SET.vol / 70); music.play(p0 === 'city' ? 'dawn' : i >= 6 && i < 23 || f === 'drink' ? 'crypt' : 'theme'); }

  let last = 0;
  function frame(now, me = run) {
    if (me !== run || !cv?.isConnected) return;
    const dt = cl((now - last) / 1000 || 0, 0, .05); last = now; T += dt; fT += dt; pT += dt; wT += dt;
    for (const k in Z) { const sp = k === 'shake' ? .8 : 2.6; Z[k] += cl(G[k] - Z[k], -sp * dt, sp * dt); }
    slides(); if (!window.STILL) requestAnimationFrame(n => frame(n, me));
  }

  /* sound: the game's own score, and bells made on the spot */
  const heard = () => !muted && SET.vol && SPEED && AC?.state === 'running'; let bellAt = 0, rung = 0;
  const ring2 = me => { clearInterval(rung); rung = setInterval(() => { if (me !== run || !cv?.isConnected) return clearInterval(rung); if (place === 'city' && heard() && AC.currentTime > bellAt) { bellAt = AC.currentTime + 1.5; bell(Math.random() < .5 ? 262 : 311, .09 * SET.vol / 70); } }, 80); };
  function bell(f, v) { const t = AC.currentTime; for (const [m, a, d] of [[.5, .6, 4], [1, 1, 3], [1.19, .5, 2.2], [1.5, .35, 1.8], [2, .5, 1.5], [2.74, .25, .9], [4.1, .12, .5]]) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(1e-4, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); } }
  const low = () => { if (!heard()) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(32, t + 1.4); g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 1.6); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 1.6); };

  /* voices: one recording for the act, played line by line */
  const tapes = {}; let tape = null, at = null, now = null;
  const loadVoice = v => tapes[v.src] ||= fetch(new URL(v.src, document.baseURI)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => (AC ||= new (window.AudioContext || window.webkitAudioContext)()).decodeAudioData(b)).catch(() => { delete tapes[v.src]; return null; });
  const hush = () => { if (!now) return; const { s, g } = now; now = null; s.onended = null; g.gain.setTargetAtTime(0, AC.currentTime, .02); s.stop(AC.currentTime + .12); music.duck(1); };
  const span = n => tape && at?.[n] && SET.voice && heard2() ? at[n] : null, heard2 = () => !muted && SPEED && AC?.state === 'running';
  function speak(n) { // returns how long the line lasts, or 0 if there is no voice for it
    hush(); const p = span(n); if (!p) return 0; const s = AC.createBufferSource(), g = AC.createGain(), len = p[1] - p[0], t = AC.currentTime; s.buffer = tape; g.gain.value = SET.voice / 100; g.gain.setValueAtTime(SET.voice / 100, t + len - .03); g.gain.linearRampToValueAtTime(0, t + len); s.connect(g).connect(AC.destination); const me = now = { s, g };
    s.onended = () => { if (now !== me) return; now = null; music.duck(1); rest(); }; s.start(t, p[0], len); music.duck(.4); return len;
  }

  /* the lines */
  let i = -1, typed = 0, timer = 0, wait = 0, act = 1, text = '', LINES = [], done = () => { };
  function scene() { const [, , p0, f = ''] = LINES[i], p = SLIDE[act][i]; if (p !== place) { if (i === 0) place = p; else { was = place; wT = pT; place = p; pT = 0; } } if (f !== fx || !['vigil', 'gloam', 'thirteen', 'drink', 'dark'].includes(f)) fT = 0; fx = f; light(f, p0); }
  function full() { clearInterval(timer); typed = text.length; $('line').textContent = text; $('talk').classList.add('done'); rest(); }
  function rest() { clearTimeout(wait); if (i < 0 || now || typed < text.length) return; const spoken = span(i); wait = setTimeout(next, spoken ? 450 : i === LINES.length - 1 ? 6900 : 1300 + text.length * 38); } // waits for the voice to finish
  function say(n) { i = n; const [s, x] = LINES[n]; text = x; typed = 0; clearInterval(timer); clearTimeout(wait); $('talk').classList.remove('done'); $('talk').classList.toggle('tell', !s); $('who').hidden = !s; $('who').replaceChildren(); if (s) { const m = document.createElement('small'); m.textContent = NAMES[s][1]; $('who').append(NAMES[s][0], ...(NAMES[s][1] ? [m] : [])); } scene(); const len = speak(n); if (calm || SET.speed > 99) return full(); const pace = len ? Math.min(SET.speed, text.length / (len * .93) * .024) : SET.speed; const t0 = performance.now(); $('line').textContent = ''; timer = setInterval(() => { typed = Math.min(text.length, Math.floor((performance.now() - t0) / 24 * pace)); $('line').textContent = text.slice(0, typed); if (typed >= text.length) full(); }, 24); }
  function next() { if (i < 0) return; if (typed < text.length) return full(); i + 1 < LINES.length ? say(i + 1) : end(); }
  function end() { if (i < 0) return; clearInterval(timer); clearTimeout(wait); hush(); i = -1; run++; done(); }
  document.addEventListener('visibilitychange', () => { if (i < 0) return; document.hidden ? clearTimeout(wait) : rest(); }); // the browser pauses the sound itself

  const load = n => IMG['_' + n] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => { delete IMG['_' + n]; no(n); }; im.src = `art/god/${n}.webp`; });
  const names = no => [...new Set(SLIDE[no].map(n => n.split('.')[0]))];
  const all = (no, step) => { let got = 0; const L = names(no).map(load); return Promise.all(L.map(p => p.then(() => step?.(++got / L.length)))); };
  function mount(el, p) { root = el; cv = document.createElement('canvas'); cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); size(); place = p; was = null; pT = 0; fx = ''; for (const k in Z) Z[k] = 0; Object.assign(G, Z); last = performance.now(); return ++run; }
  return {
    title(el) { act = 1; i = -1; const me = mount(el, 'a1_01'); load('a1_01').then(() => { if (me !== run || !el.isConnected) return; el.querySelector('.bg').after(cv); frame(performance.now(), me); all(1).catch(() => { }); }).catch(() => { }); },
    play(no, cb) {
      app.innerHTML = `<section class="screen csx"><p id="ld" role="status">Opening the page</p><div id="bar" hidden>${music.btn()}</div><button id="talk" class="slide" disabled hidden><span class="cwho" id="who"></span><span id="line" aria-live="polite"></span><i id="more"></i></button></section>`;
      act = no; LINES = SCENES[no]; done = cb; const V = VOICE[no]; tape = null; at = V?.at; const me = mount(app.firstElementChild, SLIDE[no][0]);
      const sound = V ? Promise.race([loadVoice(V), new Promise(r => setTimeout(r, 15000, null))]).then(b => { tape = b; }) : 0;
      all(no, k => { if (me === run && $('ld')) $('ld').textContent = `Opening the page ${Math.round(k * 100)}%`; }).then(() => { if (me === run && $('ld') && V) $('ld').textContent = 'Loading the voices'; return sound; }).then(() => { if (me !== run || !root.isConnected) return; $('ld').remove(); root.prepend(cv); $('talk').hidden = $('bar').hidden = false; ring2(me); frame(performance.now(), me); say(0); }, () => { if (me !== run) return; $('ld').innerHTML = 'A picture did not load. Check your connection. <button id="rl">Try again</button> <button id="lv">Back to the book</button>'; $('rl').onclick = () => this.play(no, cb); $('lv').onclick = home; });
    },
    next, end, jump: n => { say(n); full(); Object.assign(Z, G); }, frame, get at() { return i; }
  };
})();
