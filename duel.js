// The secret battle: a silent film of painted shots, cut to its own score (music/duel.mp3).
// Everything on screen is worked out from the time alone, so picture and sound can never drift apart.
const DUEL = (() => {
  const TAU = Math.PI * 2, IW = 1672, IH = 941, END = 96, B0 = 27, BAR = 17 / 11, HIT = 78.56, IMG = {};
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - cl(k)) ** 3;
  let cv, c, root, run = 0, W = 1, H = 1, K = 1, F = { x: 0, y: 0, w: 1, h: 1 }, M = { s: 1, x: 0, y: 0 };
  const tall = () => W < H * .9, load = n => IMG['_' + n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => { delete IMG['_' + n]; no(n); }; i.src = `art/god/${n}.webp`; });
  const NAMES2 = [...Array.from({ length: 12 }, (_, i) => `duel${String(i + 1).padStart(2, '0')}`), 'glassgarden'];
  const blots = {}, blot = col => blots[col] ||= (() => { const e = document.createElement('canvas'); e.width = e.height = 128; const x = e.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.14, .68], [.36, .25], [.66, .06], [1, 0]]) g.addColorStop(k, `rgba(${col},${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return e; })();
  const GOLD = '255,210,110', WHITE = '235,242,255', VIO = '168,80,255';
  const add = () => c.globalCompositeOperation = 'lighter', over = () => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; };
  const glow = (x, y, r, a, col, ry = r) => { if (a > .004) { c.globalAlpha = cl(a); c.drawImage(blot(col), x - r, y - ry, r * 2, ry * 2); } };
  function size() { if (!cv) return; W = innerWidth; H = innerHeight; K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (W * H))); cv.width = W * K; cv.height = H * K; const h = tall() ? Math.min(H * .74, W * 1.12) : Math.min(H * .9, W / 1.85); const px = v => Math.round(v * K) / K; F = { x: 0, y: px((H - h) / 2), w: W, h: px(h) }; }
  addEventListener('resize', size);
  // the camera: x, y is the point of the painting in the middle, z how close
  function view(x, y, z, roll = 0) { const s = Math.max(F.w / IW, F.h / IH) * z, hw = F.w / 2 / s, hh = F.h / 2 / s; x = cl(x, hw, IW - hw); y = cl(y, hh, IH - hh); c.translate(F.x + F.w / 2, F.y + F.h / 2); if (roll) c.rotate(roll); c.scale(s, s); c.translate(-x, -y); M = { s, x, y }; }
  const pic = (n, a = 1) => { c.globalAlpha = a; c.drawImage(IMG[n], 0, 0, IW, IH); c.globalAlpha = 1; };
  const tint = (mode, col, a) => { c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = col; c.fillRect(-200, -200, IW + 400, IH + 400); over(); };
  const full = (col, a) => { if (a > .004) { c.globalAlpha = cl(a); c.fillStyle = col; c.fillRect(F.x, F.y, F.w, F.h); c.globalAlpha = 1; } };

  /* effects: kept few and clean. One slash, one flash, a small shake, and the light in the creature's crack */
  function slash(x, y, u, len, ang, col, d = .4, w = 13) { const k = u / d; if (k < 0 || k > 1) return; const p = out(k * 2.6), q = ss(.3, 1, k); c.save(); c.translate(x, y); c.rotate(ang); add(); for (const [m, a, cc] of [[2.4, .28, col], [1, 1, WHITE]]) { c.globalAlpha = a * (1 - q); c.fillStyle = `rgb(${cc})`; const A = -len / 2 + len * q * .8, E = -len / 2 + len * p, h = w * m * (1 - q * .6); c.beginPath(); c.moveTo(A, 0); c.quadraticCurveTo((A + E) / 2, -h - len * .09, E, 0); c.quadraticCurveTo((A + E) / 2, h * .25 - len * .07, A, 0); c.fill(); } c.restore(); over(); }
  const crack = (x, y, t, a, r = 60) => { add(); glow(x, y, r * 1.7, a * (.34 + .14 * Math.sin(t * 2.6)), VIO); over(); };
  const light = (x, y, r, a, col, ry = r) => { add(); glow(x, y, r, a, col, ry); over(); };
  const edge = (a, col = '4,3,16') => { const g = c.createRadialGradient(F.x + F.w / 2, F.y + F.h / 2, F.h * .3, F.x + F.w / 2, F.y + F.h / 2, Math.hypot(F.w, F.h) * .56); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(F.x, F.y, F.w, F.h); };
  const hit = (a = .9, k = 4) => u => a * Math.exp(-u * k), DARK = '#03020c';

  /* the cut list. at: seconds. img, from and to are the camera at the start and end of the shot (p: on a phone). d draws on the painting, o on the screen. u runs from 0 in each shot */
  const bar = n => B0 + n * BAR;
  const S = [
    { at: 0, img: 'duel01', from: [836, 470, 1], to: [740, 520, 1.45], p: [[760, 480, 1], [690, 540, 1.3]], e: 'io', d: (u, t) => light(836, 500, 360, .14 + .05 * Math.sin(t * 1.4), GOLD, 170), o: u => { edge(.45); full(DARK, 1 - ss(.2, 3, u)); } },
    { at: 8.6, img: 'glassgarden', from: [300, 540, 1.75], to: [330, 530, 1.55], d: u => { const k = ss(.6, 3.5, u), R = 260 + 1150 * k; if (k > 0) for (const [m, col, a] of [['saturation', '119,119,119', 1], ['source-over', '22,20,40', .4]]) { const g = c.createRadialGradient(90, 800, R * .35, 90, 800, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.globalCompositeOperation = m; c.fillStyle = g; c.fillRect(-200, -200, IW + 400, IH + 400); over(); } }, o: u => { edge(.45 + .25 * ss(1, 4, u)); full(DARK, ss(3.9, 4.4, u)); } },
    { at: 13.1, img: 'duel02', from: [400, 720, 1.9], to: [836, 560, 1.6], p: [[360, 740, 1.5], [800, 520, 1.2]], e: 'io', sh: u => .15 + .2 * ss(1, 3.4, u), d: u => tint('multiply', '#23204a', 1 - ss(.3, 3, u)), o: u => { edge(.65); full(DARK, 1 - ss(0, 1, u)); } },
    { at: 16.5, img: 'duel02', from: [836, 250, 2], to: [836, 420, 1.02], p: [[836, 200, 1.7], [836, 420, 1]], e: 'out', sh: u => .5 * Math.exp(-u * .9), d: (u, t) => { light(836, 193, 70, .8 * Math.exp(-u * 1.4) + .25, VIO); crack(1012, 294, t, ss(.4, 1.2, u)); }, o: () => edge(.5) },
    { at: 20, img: 'duel03', from: [420, 390, 1.95], to: [440, 370, 1.8], o: () => edge(.45) },
    { at: 22.1, img: 'duel03', from: [1230, 330, 1.8], to: [1235, 300, 2], d: (u, t) => crack(1306, 302, t, 1), o: () => edge(.5) },
    { at: 24.2, img: 'duel03', from: [836, 470, 1], to: [836, 470, 1.12], p: [[480, 470, 1], [1230, 450, 1]], d: (u, t) => crack(1306, 302, t, 1), o: () => edge(.4) },
    { at: bar(0), img: 'duel04', from: [859, 420, 1.45], to: [836, 470, 1.03], p: [[859, 440, 1.25], [859, 470, 1]], e: 'out', sh: hit(1.4, 2.4), fl: [.75, WHITE], d: (u, t) => light(859, 392, 150, .5 + .08 * Math.sin(t * 9), WHITE), o: () => edge(.35) },
    { at: bar(1.5), img: 'duel04', from: [580, 400, 1.8], to: [610, 400, 1.95], sh: () => .16, o: () => edge(.45) },
    { at: bar(2), img: 'duel04', from: [1150, 330, 1.8], to: [1125, 320, 1.98], sh: () => .16, d: () => light(1135, 285, 60, .4, VIO), o: () => edge(.45) },
    { at: bar(2.5), img: 'duel03', from: [520, 480, 1.6], to: [700, 440, 1.85], e: 'out', sh: hit(), d: u => slash(800, 400, u - .02, 900, -.35, WHITE), o: () => edge(.35) },
    { at: bar(3), img: 'duel02', from: [836, 500, 1.15], to: [836, 330, 1.75], e: 'out', sh: hit(1.1), d: (u, t) => { crack(1012, 294, t, 1); slash(836, 470, u - .12, 1200, -2.7, VIO); }, o: () => edge(.45) },
    { at: bar(3.5), img: 'duel04', from: [859, 400, 1.75], to: [859, 440, 1.3], e: 'out', fl: [.4, WHITE], sh: hit(1.3), d: () => light(859, 392, 170, .55, WHITE), o: () => edge(.35) },
    { at: bar(4), img: 'duel03', from: [1180, 400, 1.6], to: [1020, 420, 1.85], e: 'out', sh: hit(), d: (u, t) => { crack(1306, 302, t, 1); slash(930, 420, u - .02, 1000, 2.75, VIO); }, o: () => edge(.4) },
    { at: bar(4.5), img: 'duel04', from: [700, 560, 1.95], to: [730, 530, 1.75], sh: hit(.8), d: () => light(859, 392, 150, .5, WHITE), o: () => edge(.4) },
    { at: bar(5), img: 'duel02', from: [980, 330, 1.9], to: [930, 400, 1.35], e: 'out', sh: hit(1.1), d: (u, t) => { crack(1012, 294, t, 1); slash(900, 430, u - .08, 1200, -.5, VIO); }, o: () => edge(.45) },
    { at: bar(5.5), img: 'duel03', from: [836, 440, 1.35], to: [836, 470, 1.04], e: 'out', fl: [.35, WHITE], sh: hit(1.2), d: u => { slash(790, 400, u, 1100, -.5, WHITE, .45); slash(850, 400, u - .2, 1100, -2.6, VIO, .45); }, o: () => edge(.35) },
    { at: bar(6), img: 'duel04', from: [604, 390, 2.1], to: [604, 385, 2.3], sh: () => .18, o: () => edge(.5) },
    { at: bar(6.5), img: 'duel04', from: [1127, 300, 2], to: [1127, 290, 2.5], e: 'in', sh: u => .15 + .5 * u, d: u => light(1135, 285, 70 + 60 * u, .6, VIO), o: u => { edge(.55); full('#eef0ff', ss(.56, .77, u) * .7); } },
    { at: bar(7), img: 'duel05', from: [400, 420, 1.5], to: [836, 470, 1], p: [[330, 400, 1.2], [480, 470, 1]], e: 'out', sh: hit(1.8, 1.9), fl: [.9, WHITE], d: (u, t) => { slash(760, 330, u - .03, 1300, 2.95, VIO, .4); crack(1500, 395, t, .9); }, o: () => edge(.35) },
    { at: bar(9), img: 'duel05', from: [400, 330, 1.75], to: [370, 340, 1.6], o: u => { edge(.45); full(DARK, ss(2.3, 3.05, u)); } },
    { at: 44, img: 'duel06', from: [640, 740, 1.9], to: [620, 690, 1.7], e: 'io', o: u => { edge(.55); full(DARK, 1 - ss(0, 1, u)); } },
    { at: 47.2, img: 'duel06', from: [620, 540, 1.6], to: [900, 440, 1.05], p: [[600, 560, 1.3], [1100, 420, 1.05]], e: 'io', d: (u, t) => crack(1190, 235, t, 1), o: u => { edge(.5); full('#fff8e6', ss(4, 4.85, u)); } },
    { at: 52.1, img: 'duel07', from: [700, 500, 1.2], to: [836, 470, 1.04], p: [[620, 470, 1.05], [960, 420, 1]], e: 'io', o: u => { edge(.4, '255,244,214'); full('#fff8e6', 1 - ss(0, 1.5, u)); } },
    { at: 56.3, img: 'duel07', from: [1100, 330, 1.45], to: [1230, 370, 1.95], e: 'io', d: u => light(1266, 392, 170, .2 * ss(1, 2.4, u), GOLD), o: u => { edge(.45, '255,244,214'); full('#fff8e6', ss(2.9, 3.85, u)); } },
    { at: 60.2, img: 'duel08', from: [640, 560, 1.75], to: [800, 470, 1.4], p: [[660, 560, 1.4], [860, 440, 1.2]], e: 'io', fl: [.8, GOLD], o: () => edge(.3) },
    { at: 63.2, img: 'duel08', from: [941, 384, 2], to: [870, 450, 1.02], p: [[941, 384, 1.7], [880, 440, 1]], e: 'out', sh: u => .25 * ss(1.2, 2.6, u), d: u => light(941, 384, 260 + 420 * ss(.6, 2.6, u), .2 + .45 * ss(.6, 2.6, u), GOLD), o: u => full('#fff3cc', ss(2.1, 2.85, u)) },
    { at: 66.1, img: 'duel09', from: [836, 560, 1.18], to: [836, 560, 1.1], p: [[480, 600, 1.18], [530, 600, 1.15]], o: u => { edge(.35); full('#fff3cc', 1 - ss(0, .7, u)); } },
    { at: 67.5, img: 'duel06', from: [1186, 235, 2.2], to: [1186, 235, 2.6], d: () => light(1186, 235, 130, .55, VIO), o: () => edge(.65) },
    { at: 68.05, img: 'duel09', from: [1260, 400, 1.6], to: [1285, 380, 2.7], e: 'in', o: () => edge(.45) },
    { at: 69.5, img: 'duel10', from: [841, 260, 1.55], to: [836, 470, 1.02], p: [[841, 260, 1.3], [820, 450, 1]], e: 'out', sh: hit(1.7, 1.6), fl: [1, WHITE], d: (u, t) => { light(841, 260, 420, .22 + .6 * Math.exp(-u * 1.6), GOLD); crack(1156, 125, t, .8); }, o: () => edge(.25) },
    { at: 73.125, img: 'duel10', from: [640, 340, 1.8], to: [670, 335, 1.65], fl: [.35, GOLD], sh: hit(.8, 3), o: () => edge(.35) },
    { at: 74.03, img: 'duel10', from: [1090, 220, 1.75], to: [1140, 230, 1.9], sh: () => .25, d: (u, t) => crack(1156, 125, t, 1, 80), o: () => edge(.4) },
    { at: 74.94, img: 'duel11', from: [480, 440, 1.85], to: [660, 400, 1.7], e: 'io', fl: [.3, WHITE], o: () => edge(.4) },
    { at: 76.75, img: null, o: u => { full('#02010a', 1); const k = out((u - .35) / .5); c.save(); c.translate(F.x + F.w / 2, F.y + F.h / 2); c.rotate(-.22); add(); const L = Math.hypot(F.w, F.h) * .62 * k, a = u < .35 ? 0 : 1; for (const [w, o, col] of [[16, .22, GOLD], [3.2, 1, WHITE]]) { c.globalAlpha = o * a; c.fillStyle = `rgb(${col})`; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, -w, L, 0); c.quadraticCurveTo(0, w, -L, 0); c.fill(); } c.restore(); over(); } },
    { at: HIT, img: 'duel11', from: [1250, 330, 1.6], to: [836, 470, 1], p: [[1300, 320, 1.25], [1150, 420, 1]], e: 'out', sh: hit(2, 1.5), fl: [1, WHITE], d: u => { light(1453, 290, 150 + 330 * ss(1.4, 5, u), .35 + .5 * ss(1.4, 5, u), VIO); light(1453, 290, 60 + 260 * ss(2.4, 5.4, u), ss(1.8, 5, u), WHITE); }, o: u => { edge(.3); full('#f4f1ff', ss(3.6, 5.5, u)); } },
    { at: 84.4, img: 'duel12', from: [700, 440, 1.25], to: [836, 470, 1], p: [[600, 440, 1], [760, 470, 1]], e: 'io', o: u => { edge(.4); full('#f4f1ff', 1 - ss(0, 1.9, u)); } },
    { at: 88.7, img: 'duel12', from: [1270, 480, 1.6], to: [1370, 490, 1.95], e: 'io', o: () => edge(.45) },
    { at: 91.6, img: 'duel12', from: [480, 730, 1.55], to: [400, 780, 1.8], e: 'io', o: u => { edge(.5); full(DARK, ss(1.9, 3.7, u)); } }
  ];
  function draw(t) { // the whole film at one moment
    t = cl(t, 0, END); let n = 0; while (n < S.length - 1 && S[n + 1].at <= t) n++; const s = S[n], u = t - s.at, D = (S[n + 1]?.at ?? END) - s.at;
    c.setTransform(K, 0, 0, K, 0, 0); over(); c.fillStyle = '#02010a'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(F.x, F.y, F.w, F.h); c.clip(); c.save();
    const q = calm ? 0 : (s.sh?.(u) || 0) * F.h * .012; if (q) c.translate(q * Math.sin(t * 61) + q * .5 * Math.sin(t * 97), q * Math.cos(t * 53) + q * .5 * Math.sin(t * 83));
    if (s.img) { const k0 = cl(u / D), k = { io: k0 * k0 * (3 - 2 * k0), out: out(k0), in: k0 ** 3 }[s.e] ?? k0, [a, b] = tall() && s.p ? s.p : [s.from, s.to]; view(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), calm ? 0 : q * .0012 * Math.sin(t * 31)); pic(s.img); s.d?.(u, t); }
    c.restore(); c.setTransform(K, 0, 0, K, 0, 0); over(); s.o?.(u, t); if (s.fl) { const a = s.fl[0] * Math.exp(-u * 6.5) * (calm ? .25 : 1); full(`rgb(${s.fl[1]})`, a); } c.restore(); over();
  }

  function play(cb) {
    const me = ++run; music.quiet(); app.innerHTML = `<section class="screen duel" tabindex="0" aria-label="The secret battle: a film without words"><p id="ld">Loading the battle 0%</p><div id="dbar">${music.btn()}<button id="dskip">Skip</button></div></section>`; root = app.firstElementChild; cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); size();
    const $d = id => root.querySelector('#' + id); let src = null, gain = null, over1 = false; const finish = () => { if (over1) return; over1 = true; run++; try { src?.stop(); } catch { } cb(); }; $d('dskip').onclick = finish;
    let idle = setTimeout(() => root.classList.add('still'), 3500); root.onpointermove = root.onpointerdown = root.onkeydown = () => { root.classList.remove('still'); clearTimeout(idle); idle = setTimeout(() => root.classList.add('still'), 2600); };
    let got = 0; const tape = fetch(new URL('music/duel.mp3', document.baseURI)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => (AC ||= new (window.AudioContext || window.webkitAudioContext)()).decodeAudioData(b)).catch(() => null);
    Promise.all(NAMES2.map(n => load(n).then(() => { if (me === run && $d('ld')) $d('ld').textContent = `Loading the battle ${Math.round(++got / NAMES2.length * 100)}%`; }))).then(() => tape).then(b => {
      if (me !== run || !root.isConnected) return; $d('ld').remove(); root.prepend(cv); root.focus({ preventScroll: true });
      let T = 0, last = performance.now(), t0 = 0; if (b && AC.state === 'suspended') AC.resume().catch(() => { });
      const frame = now => {
        if (me !== run || !root.isConnected) { try { src?.stop(); } catch { } return; } const dt = Math.min(.1, (now - last) / 1000); last = now;
        if (b && !src && AC.state === 'running') { src = AC.createBufferSource(); gain = AC.createGain(); src.buffer = b; src.connect(gain).connect(AC.destination); gain.gain.value = 0; src.start(0, T); t0 = AC.currentTime - T; }
        if (src) { if (AC.state === 'running') T = AC.currentTime - t0; gain.gain.setTargetAtTime(Math.min(1, music.state.level * 1.5), AC.currentTime, .06); } else if (!document.hidden) T += dt;
        draw(T); if (T >= END) return finish(); requestAnimationFrame(frame);
      }; requestAnimationFrame(frame);
    }, () => { if (me !== run || !$d('ld')) return; $d('ld').innerHTML = 'A picture did not load. Check your connection. <button id="dr">Try again</button>'; $d('dr').onclick = () => play(cb); });
  }
  return { play, draw, size, END, cuts: S.map(s => s.at), async test(el) { await Promise.all(NAMES2.map(load)); cv = el; c = cv.getContext('2d'); size(); } };
})();
