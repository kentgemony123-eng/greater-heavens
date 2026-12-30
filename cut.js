// The story slideshow: painted pictures with a slow camera and moving light, the recorded voices and the lines. The lines are in script.js.
// CUT.play(act, done) runs an act. It plays by itself and cannot be skipped. CUT.title(screen) puts the first picture, moving, behind the title.
const CUT = (() => {
  let cv, c, root, run = 0; const $ = id => root.querySelector('#' + id);
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const IMG = {}, over = () => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; };
  let W = 1, H = 1, K = 1;
  const size = () => { if (!cv) return; W = innerWidth; H = innerHeight; K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (W * H))); cv.width = W * K; cv.height = H * K; }; addEventListener('resize', size);
  let place = '', was = null, pT = 0, wT = 0, fx = '', fT = 0, T = 0;
  const shade = (a, edge = 0, px = .5) => { c.setTransform(K, 0, 0, K, 0, 0); if (a > .01) { c.fillStyle = `rgba(8,6,30,${a})`; c.fillRect(0, 0, W, H); } if (edge > .01) { const g = c.createRadialGradient(W * px, H * .45, H * .14, W * px, H * .45, Math.max(W, H) * .68); g.addColorStop(0, 'rgba(8,4,28,0)'); g.addColorStop(1, `rgba(8,4,28,${edge * .92})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } };

  // each line has a picture and a camera move, written picture.variant
  const SLIDE = { 1: ['p1_01', 'p1_02', 'p1_03', 'p1_04', 'p1_05', 'p1_06', 'p1_07', 'p1_08', 'p1_09', 'p1_04.2', 'p1_10', 'p1_11', 'p1_12', 'p1_13', 'p1_14', 'p1_15', 'p1_16'],
    2: ['p2_01', 'p2_02', 'p2_03', 'p2_04', 'p2_05', 'p2_06', 'p2_07', 'p2_08', 'p2_09', 'p2_10', 'p2_11', 'p1_06.2', 'p2_12', 'p1_16.2', 'p2_13', 'p2_14'] };
  const SH = { // [x, y, zoom] at the start and at the end of the move, in parts of the picture. Then, if needed: how quick the move is (9 is slow), and where to look on a tall screen
    p1_01: [.5, .55, 1.02, .52, .28, 1.4], p1_02: [.26, .7, 1.7, .8, .4, 1.06, 3.6], p1_03: [.56, .42, 1.03, .56, .34, 1.16], p1_04: [.4, .5, 1.02, .34, .34, 1.22], 'p1_04.2': [.1, .5, 1.5, .3, .3, 1.18, 4],
    p1_05: [.5, .5, 1.03, .54, .32, 1.2], p1_06: [.46, .45, 1.08, .74, .5, 1.42, 3], p1_07: [.3, .42, 1.22, .5, .55, 1.32], p1_08: [.42, .5, 1.03, .48, .4, 1.18], p1_09: [.48, .5, 1.03, .47, .3, 1.32],
    p1_10: [.5, .45, 1.03, .5, .35, 1.2, 9, .37], p1_11: [.5, .25, 1.55, .5, .5, 1.04], p1_12: [.52, .5, 1.03, .52, .3, 1.2], p1_13: [.48, .48, 1.03, .5, .34, 1.18], p1_14: [.56, .5, 1.03, .58, .32, 1.18],
    p1_15: [.32, .5, 1.03, .3, .32, 1.16], p1_16: [.4, .56, 1.5, .44, .5, 1.03],
    p2_01: [.34, .35, 1.35, .5, .5, 1.03, 5], p2_02: [.36, .75, 1.55, .8, .4, 1.05, 6], p2_03: [.5, .45, 1.45, .56, .5, 1.04, 6, .6], p2_04: [.56, .55, 1.04, .58, .34, 1.4], p2_05: [.48, .5, 1.03, .37, .28, 1.45, 7, .36],
    p2_06: [.48, .75, 1.5, .57, .35, 1.12, 7], p2_07: [.38, .45, 1.03, .7, .36, 1.14, 5], p2_08: [.47, .28, 1.4, .48, .5, 1.03, 6], p2_09: [.3, .45, 1.03, .8, .36, 1.14, 1.8], p2_10: [.83, .4, 1.3, .52, .34, 1.05, 3], p2_11: [.53, .75, 1.5, .52, .32, 1.15, 6],
    'p1_06.2': [.74, .5, 1.55, .48, .45, 1.08, 6], p2_12: [.5, .7, 1.35, .51, .4, 1.05, 7], 'p1_16.2': [.36, .42, 1.95, .4, .56, 1.5, 7], p2_13: [.54, .5, 1.05, .55, .3, 1.45, 4], p2_14: [.26, .4, 1.3, .77, .42, 1.03, 3.5]
  };
  // moving light drawn over a picture, in the picture's own coordinates so it travels with the camera: [kind, x, y, size] in parts of the picture
  const VFX = {
    p1_01: [['glow', .524, .21, .05], ['glow', .809, .107, .14]], p1_02: [['flame', .53, .6, .2]], p1_03: [['flame', .737, .07, .07]], p1_04: [['flame', .044, .53, .2]], p1_05: [['flame', .026, .72, .18]], p1_06: [['flame', .945, .06, .3]],
    p1_07: [['sun']], p1_09: [['flame', .035, .3, .22]], p1_12: [['flame', .912, .68, .18]], p1_15: [['flame', .01, .44, .16]], p1_16: [['flame', .67, .63, .2]],
    p2_01: [['glow', .155, .12, .18]], p2_02: [['flame', .04, .42, .16], ['flame', .97, .13, .08]], p2_03: [['sun']], p2_04: [['sun']], p2_05: [['flame', .04, .24, .12]], p2_07: [['sun']], p2_08: [['flame', .76, .14, .16], ['flame', .17, .3, .14]], p2_09: [['glow', .53, .4, .1]], p2_06: [['flame', .928, .63, .2]]
  };
  const dip = () => fx === 'flick' && fT > 1.3 ? Math.max(0, Math.sin((fT - 1.3) * 5.2)) * Math.exp(-(fT - 1.3) * .6) : 0; // the lamp sinks twice and steadies
  function vfx(base, w, h) {
    const list = VFX[base]; if (!list) return; c.save();
    for (const [k, x = .5, y = .5, r = .3] of list) {
      if (k === 'glow' || k === 'flame') { c.globalCompositeOperation = 'lighter'; const a = k === 'flame' ? (.17 + .035 * Math.sin(T * 7.3) * Math.sin(T * 4.1) + .02 * Math.sin(T * 1.7)) * (1 - .85 * dip()) : .1 + .05 * Math.sin(T * 1.1), R = w * r; const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, R); g.addColorStop(0, `rgba(255,206,130,${a})`); g.addColorStop(1, 'rgba(255,206,130,0)'); c.fillStyle = g; c.fillRect(x * w - R, y * h - R, R * 2, R * 2); }
      if (k === 'sun') { c.globalCompositeOperation = 'lighter'; const q = (T * .03) % 1, bx = (q * 1.6 - .3) * w; const g = c.createLinearGradient(bx - w * .2, 0, bx + w * .2, h * .6); g.addColorStop(0, 'rgba(255,240,205,0)'); g.addColorStop(.5, 'rgba(255,240,205,.07)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    }
    c.restore();
  }
  function shot(p, e, a) { // one picture, cover-fitted, with the camera easing from its start to its end
    const base = p.split('.')[0], im = IMG[base]; if (!im || a <= .003) return; const m = SH[p] || SH[base], q = 1 - Math.exp(-e / (m[6] || 9)), k = q * q * (3 - 2 * q);
    const z = lerp(m[2], m[5], k), s = Math.max(W / im.width, H / im.height) * z, hw = W / 2 / s, hh = H / 2 / s, x = cl((W < H && m[7] || lerp(m[0], m[3], k)) * im.width, hw, im.width - hw), y = cl(lerp(m[1], m[4], k) * im.height, hh, im.height - hh);
    c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = a; c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-x, -y); c.drawImage(im, 0, 0); vfx(base, im.width, im.height); c.setTransform(K, 0, 0, K, 0, 0); over();
  }
  function slides() {
    c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H);
    const fade = was ? ss(0, 1.3, pT) : 1; if (was && fade < 1) shot(was, wT, 1); shot(place, pT, fade); if (fade >= 1) was = null;
    if (fx === 'open') { c.globalAlpha = 1 - ss(0, 2.2, fT); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); over(); }
    shade(.5 * dip(), .32);
  }
  function light(f, tune) { if (f === 'low') low(); music.play(tune); }

  let last = 0;
  function frame(now, me = run) {
    if (me !== run || !cv?.isConnected) return;
    const dt = cl((now - last) / 1000 || 0, 0, .05); last = now; T += dt; fT += dt; pT += dt; wT += dt;
    slides(); if (!window.STILL) requestAnimationFrame(n => frame(n, me));
  }

  /* sound: the book's own score, and one low note made on the spot */
  const heard = () => !muted && SET.vol && SPEED && AC?.state === 'running';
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
  function scene() { const [, , p0, f = ''] = LINES[i], p = SLIDE[act][i]; if (p !== place) { if (i === 0) place = p; else { was = place; wT = pT; place = p; pT = 0; } } fT = 0; fx = f; light(f, p0); }
  function full() { clearInterval(timer); typed = text.length; $('line').textContent = text; $('talk').classList.add('done'); rest(); }
  function rest() { clearTimeout(wait); if (i < 0 || now || typed < text.length) return; const spoken = span(i); wait = setTimeout(next, spoken ? i === LINES.length - 1 ? 3500 : !LINES[i][0] && text.length < 40 ? 1600 : 700 : i === LINES.length - 1 ? 6900 : (LINES[i][0] ? 1300 : 2300) + text.length * 38); } // waits for the voice to finish
  function say(n) { i = n; const [s, x] = LINES[n]; text = x; typed = 0; clearInterval(timer); clearTimeout(wait); $('talk').classList.remove('done'); $('talk').classList.toggle('tell', !s); $('who').hidden = !s; $('who').replaceChildren(); if (s) { const m = document.createElement('small'); m.textContent = NAMES[s][1]; $('who').append(NAMES[s][0], ...(NAMES[s][1] ? [m] : [])); } scene(); const len = speak(n); if (calm || SET.speed > 99) return full(); const pace = len ? Math.min(SET.speed, text.length / (len * .93) * .024) : SET.speed; const t0 = performance.now(); $('line').textContent = ''; timer = setInterval(() => { typed = Math.min(text.length, Math.floor((performance.now() - t0) / 24 * pace)); $('line').textContent = text.slice(0, typed); if (typed >= text.length) full(); }, 24); }
  function next() { if (i < 0) return; if (typed < text.length) return full(); i + 1 < LINES.length ? say(i + 1) : end(); }
  function end() { if (i < 0) return; clearInterval(timer); clearTimeout(wait); hush(); i = -1; run++; done(); }
  document.addEventListener('visibilitychange', () => { if (i < 0) return; document.hidden ? clearTimeout(wait) : rest(); }); // the browser pauses the sound itself

  const load = n => IMG['_' + n] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => { delete IMG['_' + n]; no(n); }; im.src = `art/god/${n}.webp`; });
  const names = no => [...new Set(SLIDE[no].map(n => n.split('.')[0]))];
  const all = (no, step) => { let got = 0; const L = names(no).map(load); return Promise.all(L.map(p => p.then(() => step?.(++got / L.length)))); };
  function mount(el, p) { root = el; cv = document.createElement('canvas'); cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); size(); place = p; was = null; pT = 0; fx = ''; last = performance.now(); return ++run; }
  return {
    title(el) { act = 1; i = -1; const me = mount(el, 'p1_01'); load('p1_01').then(() => { if (me !== run || !el.isConnected) return; el.querySelector('.bg').after(cv); frame(performance.now(), me); all(1).catch(() => { }); }).catch(() => { }); },
    play(no, cb) {
      app.innerHTML = `<section class="screen csx"><p id="ld" role="status">Opening the page</p><div id="bar" hidden>${music.btn()}</div><button id="talk" class="slide" disabled hidden><span class="cwho" id="who"></span><span id="line" aria-live="polite"></span><i id="more"></i></button></section>`;
      act = no; LINES = SCENES[no]; done = cb; const V = VOICE[no]; tape = null; at = V?.at; const me = mount(app.firstElementChild, SLIDE[no][0]);
      const sound = V ? Promise.race([loadVoice(V), new Promise(r => setTimeout(r, 15000, null))]).then(b => { tape = b; }) : 0;
      all(no, k => { if (me === run && $('ld')) $('ld').textContent = `Opening the page ${Math.round(k * 100)}%`; }).then(() => { if (me === run && $('ld') && V) $('ld').textContent = 'Loading the voices'; return sound; }).then(() => { if (me !== run || !root.isConnected) return; $('ld').remove(); root.prepend(cv); $('talk').hidden = $('bar').hidden = false; frame(performance.now(), me); say(0); }, () => { if (me !== run) return; $('ld').innerHTML = 'A picture did not load. Check your connection. <button id="rl">Try again</button> <button id="lv">Back to the book</button>'; $('rl').onclick = () => this.play(no, cb); $('lv').onclick = home; });
    },
    next, end, jump: n => { say(n); full(); }, frame, get at() { return i; }
  };
})();
