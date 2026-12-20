// Painted cutscenes: one canvas with moving layers, and the dialogue box. The lines are in script.js.
// CUT.play(act, done) runs an act; CUT.title(screen) puts the living chamber behind the title.
const CUT = (() => {
  let cv, c, root, run = 0; const $ = id => root.querySelector('#' + id);
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const IW = 1672, IH = 941, IMG = {};
  const tiny = (w, h, f) => { const e = document.createElement('canvas'); e.width = w; e.height = h; f(e.getContext('2d'), e); return e; };
  const blots = {}, blot = col => blots[col] ||= tiny(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.14, .68], [.36, .25], [.66, .06], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(${col},${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const GOLD = '255,214,130', BLUE = '110,175,255', PALE = '226,240,255', BLACK = '6,2,16', VIOLET = '150,70,220';
  const add = () => c.globalCompositeOperation = 'lighter', over = () => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; };
  const glow = (x, y, r, a, col, ry = r) => { if (a <= .003) return; c.globalAlpha = cl(a); c.drawImage(blot(col), x - r, y - ry, r * 2, ry * 2); };
  const spark = (x, y, r, a, col = '#fff6d8') => { if (a <= .01) return; c.globalAlpha = cl(a); c.fillStyle = col; const q = r * .1; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + q, y - q, x + r * .7, y); c.quadraticCurveTo(x + q, y + q, x, y + r); c.quadraticCurveTo(x - q, y + q, x - r * .7, y); c.quadraticCurveTo(x - q, y - q, x, y - r); c.fill(); };
  let W = 1, H = 1, K = 1;
  const size = () => { if (!cv) return; W = innerWidth; H = innerHeight; K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (W * H))); cv.width = W * K; cv.height = H * K; }; addEventListener('resize', size);

  /* the world: a real turning sphere, wrapped in the painted map */
  const ball = (() => {
    const N = 280, TILT = .32; let tex, tw, th, U, V, S, out, pic, can;
    return {
      make(im) {
        tw = im.width; th = im.height; const t = tiny(tw, th, x => x.drawImage(im, 0, 0)); tex = new Uint32Array(t.getContext('2d').getImageData(0, 0, tw, th).data.buffer); can = tiny(N, N, () => { }); pic = can.getContext('2d').createImageData(N, N); out = new Uint8ClampedArray(pic.data.buffer); U = new Float32Array(N * N); V = new Int32Array(N * N); S = new Float32Array(N * N).fill(-1);
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / N * 2 - 1, y = 1 - (j + .5) / N * 2, d = x * x + y * y; if (d >= 1) continue; const z = Math.sqrt(1 - d), X = x * Math.cos(TILT) - y * Math.sin(TILT), Y = x * Math.sin(TILT) + y * Math.cos(TILT), k = j * N + i; U[k] = (Math.atan2(X, z) / TAU + .5) * tw; V[k] = Math.min(th - 1, (.5 - Math.asin(Y) / Math.PI) * th | 0) * tw; S[k] = cl(.5 + .62 * (z * .72 - x * .34 + y * .42)); out[k * 4 + 3] = 255 * cl((1 - Math.sqrt(d)) * N / 2.4); }
      },
      turn(a) { const o = ((a / TAU) % 1 + 1) % 1 * tw; for (let k = 0, q = 0; k < S.length; k++, q += 4) { const s = S[k]; if (s < 0) continue; let u = (U[k] + o) | 0; if (u >= tw) u -= tw; const p = tex[V[k] + u]; out[q] = (p & 255) * s; out[q + 1] = (p >> 8 & 255) * s + 6; out[q + 2] = (p >> 16 & 255) * s + 18; } can.getContext('2d').putImageData(pic, 0, 0); },
      draw(x, y, r, t, dark, a = 1) {
        const ring = (f, g) => { c.save(); c.translate(x, y); c.rotate(-.16); add(); c.strokeStyle = '#9fd0ff'; for (let n = 0; n < 2; n++) { c.save(); c.rotate(n * .5); for (const [w, o] of [[r * .07, .12], [r * .018, .85]]) { c.globalAlpha = o * a * (1 - dark * .6); c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, r * (1.5 + n * .12), r * (.36 + n * .06), 0, f, g); c.stroke(); } const p = t * (.7 - n * 1.15) + n * 2, s = Math.sin(p); if ((s > 0) === (f === 0)) { const X = Math.cos(p) * r * (1.5 + n * .12), Y = s * r * (.36 + n * .06); glow(X, Y, r * .3, .9 * a, PALE); spark(X, Y, r * .16, a, '#fff'); } c.restore(); } c.restore(); over(); };
        add(); glow(x, y, r * 2.5, (.6 + .08 * Math.sin(t * 1.3)) * a * (1 - dark * .45), BLUE); over(); ring(Math.PI, TAU); c.globalAlpha = a; c.drawImage(can, x - r, y - r, r * 2, r * 2);
        if (dark > .01) { const bx = x + r * .25, by = y + r * .12; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); glow(bx, by, r * (.5 + .9 * dark + .06 * Math.sin(t * 2)), .95 * dark * a, BLACK); add(); glow(bx, by, r * .34, .75 * dark * a * (.7 + .3 * Math.sin(t * 2.6)), VIOLET); c.restore(); over(); }
        c.globalAlpha = a; const g = c.createRadialGradient(x, y, r * .84, x, y, r * 1.06); g.addColorStop(0, 'rgba(120,190,255,0)'); g.addColorStop(.72, 'rgba(150,210,255,.62)'); g.addColorStop(1, 'rgba(120,180,255,0)'); add(); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.fill(); over(); ring(0, Math.PI);
      }
    };
  })();

  /* state: every value eases toward its target */
  const Z = { ardan: 0, ori: 0, fly: 0, spA: 0, spO: 0, dark: 0, shake: 0 }, G = { ...Z };
  let place = 'title', was = null, pT = 0, wT = 0, fx = '', fT = 0, T = 0, started = false;
  const view = (x, y, z) => { const s = Math.max(W / IW, H / IH) * z, hw = W / 2 / s, hh = H / 2 / s; x = cl(x, hw, IW - hw); y = cl(y, hh, IH - hh); c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-x, -y); return s; };
  const tall = () => W / H < .95;

  function person(im, dim, x, top, s, a, speak, flip, t) {
    const b = calm ? 0 : Math.sin(t * 1.15 + x) * .0035; c.save(); c.translate(x, top + im.height * s); c.scale(flip ? -1 : 1, 1 + b); c.globalAlpha = a; c.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); c.globalAlpha = a * (1 - speak); if (speak < .99) c.drawImage(dim, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); c.restore(); c.globalAlpha = 1;
  }
  const HAIR = [[245, 598], [235, 718], [277, 518], [375, 1122], [448, 1135], [298, 1358], [826, 755], [845, 805], [794, 742], [204, 1417], [549, 752], [497, 712]];
  const PL = {
    chamber(t, e) {
      const sh = Z.shake * Math.sin(T * 43) * 5; c.save(); const side = place === 'title' && !tall(); view(IW / 2 + Math.sin(t * .11) * 14 - (side ? 290 : 0), (side ? 400 : 440) + sh, (side ? 1.5 : 1.05) + .03 * Math.sin(t * .07 - 1.2));
      c.drawImage(IMG.chamber, 0, 0); add();
      for (let i = 0; i < 70; i++) glow(rnd(i) * IW, rnd(i + 200) * 420, 2.5 + rnd(i + 9) * 4, .7 * Math.max(0, Math.sin(t * (.6 + rnd(i + 3)) + i * 2.3)) ** 2, PALE);
      for (const [x, y] of [[30, 400], [293, 425], [363, 427], [500, 433], [566, 436], [988, 436], [1133, 435], [1186, 430], [1315, 427], [1446, 417], [1663, 405]]) glow(x, y, 42, .34 + .13 * Math.sin(t * 7 + x) + .08 * Math.sin(t * 13 + x * 2), GOLD);
      for (let i = 0; i < 3; i++) { const k = (t * .07 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI) * .34; c.strokeStyle = '#ffe2a0'; c.lineWidth = 2.2; c.beginPath(); c.ellipse(837, 590, 260 + k * 760, 46 + k * 130, 0, 0, TAU); c.stroke(); }
      const k = 1 - Z.fly; glow(837, 560, 420, .3 * k + .1, GOLD, 60); if (Z.shake > .02) for (let i = 0; i < 4; i++) { const q = (T * .5 + i / 4) % 1; c.globalAlpha = Z.shake * (1 - q) * .6; c.strokeStyle = '#bfe0ff'; c.lineWidth = 3; c.beginPath(); c.arc(834, 278, 90 + q * 900, 0, TAU); c.stroke(); } over();
      const m = c.getTransform(); c.restore(); const px = p => [(m.a * p[0] + m.e) / K, (m.d * p[1] + m.f) / K], [gx, gy] = px([834, 278 + Math.sin(t * .9) * 6]), gr = 84 * m.a / K;
      c.fillStyle = `rgba(8,6,30,${.42 * Z.dark})`; c.fillRect(0, 0, W, H);

      const one = tall(), s = one ? Math.min(H * 1.1 / 1536, W * 1.7 / 1024) : Math.max(H * 1.24 / 1536, Math.min(.5, W / 2300)), top = one ? H * .1 : H * .045, gap = one ? 0 : Math.min(W * .25, 1024 * s * .62);
      const aA = Z.ardan * (one ? Z.spA * (1 - Z.spO) + (Z.spO < .5 && Z.spA < .5 && fx === 'ardan' ? 1 - Z.spA : 0) : 1), aO = Z.ori * (one ? Math.max(Z.spO, 0) : 1);
      const hx = one ? W / 2 - 40 * s : W / 2 - gap, left = hx - 512 * s, hold = [left + 664 * s, top + 349 * s], f = ss(0, 1, Z.fly);
      const orb = () => { const arc = Math.sin(f * Math.PI), wx = lerp(gx, hold[0], f), wy = lerp(gy, hold[1] - 3 * s, f) - arc * H * .08, wr = lerp(gr, 60 * s, f), wa = one ? Math.max(1 - f, aO) : 1;
      if (wa > .01) { if (f > 0 && f < 1) { add(); for (let i = 1; i < 9; i++) { const q = cl(f - i * .035); glow(lerp(gx, hold[0], q), lerp(gy, hold[1], q) - Math.sin(q * Math.PI) * H * .08, wr * (1.1 - i * .09), .3 * arc, BLUE); } over(); } ball.draw(wx, wy, wr, t, Z.dark, wa); } }; if (f < .01) orb();
      if (aA > .01) { const x = one ? W / 2 + 10 * s : W / 2 + gap, r = 1 - Z.ardan; add(); glow(x, top + 600 * s, 620 * s, .2 * aA + r * .5 * Z.ardan * 2, GOLD, 820 * s); over(); person(IMG.ardan, IMG.ardanD, x, top + 24 * s + r * 22, s * .98, cl(aA), Math.max(Z.spA, one ? 1 : 0), true, t); add(); for (let i = 0; i < 22; i++) { const k = (t * (.05 + rnd(i) * .05) + rnd(i + 7)) % 1; glow(x + (rnd(i + 2) - .5) * 900 * s + Math.sin(t + i) * 10, top + (1250 - k * 1150) * s, (5 + 7 * rnd(i + 4)) * (1 + r), Math.sin(k * Math.PI) * .8 * aA, i % 3 ? GOLD : '190,235,130'); } over(); }
      if (aO > .01) {
        const cx = left + 511 * s, cy = top + 290 * s + Math.sin(t * .8) * 4 * s, hr = 230 * s / 400 * 600 * 1.12, stut = Z.dark > .3 && Math.sin(t * 9) * Math.sin(t * 5.3) > .72 ? .45 : 1, lit = (.82 + .18 * Z.spO) * stut;
        add(); glow(cx, cy, 560 * s, (.3 + .16 * Z.spO + .05 * Math.sin(t * 1.4)) * aO * stut, GOLD); over();
        for (const [im, sp, z] of [['shards', -.11, 1.04 + .025 * Math.sin(t * .9)], ['halo', .07, 1]]) { c.save(); c.translate(cx, cy); c.rotate(calm ? 0 : t * sp); c.globalAlpha = aO * lit; const q = hr * z; c.drawImage(IMG[im], -q, -q, q * 2, q * 2); add(); c.globalAlpha = aO * (.16 + .14 * Math.sin(t * 2)) * lit; c.drawImage(IMG[im], -q, -q, q * 2, q * 2); c.restore(); }
        add(); for (let i = 0; i < 2; i++) { const a = t * .6 + i * Math.PI; glow(cx + Math.cos(a) * 258 * s, cy + Math.sin(a) * 258 * s, 46 * s, .75 * aO * lit, '255,236,180'); } over();
        person(IMG.orivane, IMG.orivaneD, hx, top, s, aO, Math.max(Z.spO, one ? 1 : 0), false, 0); add(); HAIR.forEach(([x, y], i) => { const a = Math.max(0, Math.sin(t * (.9 + rnd(i)) + i * 1.7)) ** 3 * aO; glow(left + x * s, top + y * s, 34 * s, a * .8, '190,180,255'); spark(left + x * s, top + y * s, 20 * s, a, '#fff'); }); over();
      }
      if (f >= .01) orb();
    },

    world(t, e) {
      const P = [[843, 120], [612, 200], [989, 235], [1153, 290], [507, 325], [612, 405], [829, 386], [456, 465], [1190, 467], [533, 597], [1119, 582], [820, 650], [983, 692]], X = 823, Y = 463, R = 474, bad = [700, 520];
      const rot = fx === 'rot' ? ss(1, 9, fT) : fx === 'gloam' ? .5 : fx === 'drink' ? .28 + .2 * ss(0, 6, fT) : 0; const sh = fx === 'birth' ? Math.exp(-fT * 1.1) * 7 * Math.sin(T * 47) : 0;
      c.save(); view(IW / 2 + 12 * Math.sin(t * .1), IH / 2, 1.06); c.drawImage(IMG.sky, 0, 0); c.restore();
      const room = H - ($('talk')?.offsetHeight || 0) - 36, z = Math.min(room * .94 / 872, W * .92 / 956) * lerp(.95, 1, ss(0, 12, e)); c.translate(W / 2 + sh, (tall() ? 64 + (room - 64) / 2 : room / 2 + 6)); c.scale(z, z); c.translate(-X, -Y - 3 * Math.sin(t * .5));
      const orbit = (f, g) => { add(); c.strokeStyle = '#ffe3a6'; c.lineWidth = 2.4; for (const [a, b, o] of [[690, 190, -.2], [640, 150, .24]]) { c.globalAlpha = .6; c.beginPath(); c.ellipse(X, Y, a, b, o, f, g); c.stroke(); const p = t * .22 + a, v = Math.sin(p); if ((v > 0) === (f === 0)) { const x = Math.cos(p) * a, y = v * b, px = X + x * Math.cos(o) - y * Math.sin(o), py = Y + x * Math.sin(o) + y * Math.cos(o); glow(px, py, 30, .9, GOLD); spark(px, py, 17, 1); } } over(); };
      orbit(Math.PI, TAU); add(); glow(X, Y, 760, .75 * (1 - rot * .6), BLUE, 700); over(); c.drawImage(IMG.world, 338, 20); add();
      for (let i = 0; i < 60; i++) { const x = X + (rnd(i) - .5) * 2 * W / z * .55, y = Y + (rnd(i + 70) - .5) * 2 * H / z * .7; if (Math.hypot(x - X, y - Y) > R + 20) glow(x, y, 4 + rnd(i + 5) * 5, Math.max(0, Math.sin(t * (.7 + rnd(i + 2)) + i)) ** 2, PALE); }
      const w = { birth: 1, waves: .4, arrive: .5, thirteen: .15 }[fx] || 0, sp = fx === 'birth' ? .3 : .12; if (w) for (let i = 0; i < 6; i++) { const k = (fT * sp + i / 6) % 1, live = fT * sp > 1 - i / 6 || fx !== 'birth' ? 1 : cl((fT * sp + i / 6) < 1 ? 0 : 1); const a = (1 - k) ** 1.4 * w * (fx === 'birth' ? ss(0, .6, fT) : live); c.strokeStyle = '#cfe6ff'; for (const [lw, o] of [[26, .1], [9, .18], [2.5, .9]]) { c.globalAlpha = a * o; c.lineWidth = lw; c.beginPath(); c.ellipse(X, Y, R + k * 620, (R + k * 620) * .915, 0, 0, TAU); c.stroke(); } }
      if (fx === 'birth') glow(X, Y, 1100, Math.exp(-fT * .9), PALE); over();
      if (rot) { c.save(); c.beginPath(); c.ellipse(X, Y, 477, 435, 0, 0, TAU); c.clip(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = rot; c.fillStyle = '#667'; const q = 120 + 900 * rot; c.beginPath(); c.arc(...bad, q, 0, TAU); c.fill(); over(); for (let i = 0; i < 16; i++) { const an = i * 2.4, d = rnd(i) * 520 * rot; glow(bad[0] + Math.cos(an) * d, bad[1] + Math.sin(an) * d * .9, 130 + 240 * rot * rnd(i + 5), .5 * rot + .06 * Math.sin(t + i), BLACK); } c.restore(); over(); }
      P.forEach(([x, y], i) => { add(); const d = Math.hypot(x - bad[0], y - bad[1]); let a = .34 + .16 * Math.sin(t * 1.6 + i * 1.3), r = 70; if (fx === 'thirteen') { const at = .4 + i * .32, k = fT - at; a = k < 0 ? .1 : .5 + .9 * Math.exp(-k * 1.6); r = 80 + 90 * Math.exp(-Math.max(0, k) * 1.6); if (k > 0) { const o = cl(k / 1.4); c.globalAlpha = 1 - o; c.strokeStyle = '#fff3cf'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 30 + 90 * o, 10 + 32 * o, 0, 0, TAU); c.stroke(); } } if (rot && fx !== 'drink') a *= 1 - ss(d - 200, d + 60, 720 * rot); glow(x, y, r, a, i === 6 ? GOLD : PALE); spark(x, y, r * .55, a * .7);
        if (fx === 'drink') for (let j = 0; j < 7; j++) { const k = (fT * .22 + j / 7 + i * .07) % 1, b = (i % 2 ? 1 : -1) * Math.sin(k * Math.PI) * d * .16, nx = -(bad[1] - y) / d, ny = (bad[0] - x) / d; glow(lerp(x, bad[0], k) + nx * b, lerp(y, bad[1], k) + ny * b, 13, Math.sin(k * Math.PI) * 1.2, GOLD); } over(); });
      if (fx === 'arrive') { const k = ss(1.2, 5.2, fT), x = lerp(1620, bad[0], k), y = lerp(60, bad[1], k * k * .6 + k * .4); for (let i = 0; i < 14; i++) { const q = cl(k - i * .012); glow(lerp(1620, bad[0], q), lerp(60, bad[1], q * q * .6 + q * .4), 34 - i * 1.5, k < 1 ? .5 : 0, BLACK); } add(); glow(x, y, 46, .9 * (1 - ss(5.2, 7, fT)), VIOLET); spark(x, y, 24, 1 - ss(5.2, 6, fT), '#e8c8ff'); over(); }
      if (['rot', 'gloam', 'drink'].includes(fx)) { const b = .5 + .5 * Math.sin(t * 2.2); glow(...bad, 90 + 14 * b, 1, BLACK); add(); glow(...bad, 66, .5 + .4 * b, VIOLET); over(); if (fx === 'gloam') for (let i = 0; i < 18; i++) { const k = (t * .09 + rnd(i)) % 1; glow(bad[0] + (rnd(i + 8) - .5) * 520 + Math.sin(t * .6 + i) * 40, bad[1] + 160 * (rnd(i + 3) - .5) - k * 330, 50 + 80 * k, Math.sin(k * Math.PI) * .62, BLACK); } }
      orbit(0, Math.PI); if (fx === 'vigil') { add(); for (let i = 0; i < 7; i++) { const a = t * (.45 + .03 * i) + i * TAU / 7; for (let j = 0; j < 12; j++) { const q = a - j * .035, x = X + Math.cos(q) * (R + 90 + 14 * i), y = Y + Math.sin(q) * (R + 90 + 14 * i) * .5 - 20; if (Math.sin(q) < 0 && Math.hypot(x - X, y - Y) < R) continue; glow(x, y, 26 - j * 1.6, .85 - j * .07, GOLD); if (!j) spark(x, y, 26, 1); } } over(); }
    },

    city(t, e) {
      const z = fx === 'errant' ? ss(0, 7, fT) : 0, p = ss(0, 9, e); tall() ? view(lerp(lerp(190, 834, p), 834, z), lerp(400, 560, p), lerp(1.05, 1.5, z)) : view(834, lerp(lerp(330, 470, p), 590, z), lerp(1.14, 1.04, p) + z * .86);
      c.drawImage(IMG.sylvarenne, 0, 0); [[IMG.bell0, 110, 200, 162, 212, 1, 0], [IMG.bell1, 1476, 220, 1564, 236, -1, .6]].forEach(([im, x, y, ax, ay, d, o]) => { c.save(); c.translate(ax, ay); c.rotate(calm ? 0 : Math.sin(t * 2.1 + o) * .075 * d); c.drawImage(im, x - ax, y - ay); c.restore(); });
      add(); glow(308, 128, 330, .5 + .06 * Math.sin(t), '255,240,200'); c.save(); c.translate(308, 128); for (let i = 0; i < 7; i++) { const a = .25 + i * .2 + Math.sin(t * .15 + i) * .05; c.globalAlpha = .05 + .03 * Math.sin(t * .5 + i * 2); c.fillStyle = '#fff2c8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1500, Math.sin(a) * 1500); c.lineTo(Math.cos(a + .07) * 1500, Math.sin(a + .07) * 1500); c.fill(); } c.restore(); over();
      for (let i = 0; i < 46; i++) { const s = .5 + rnd(i), k = (t * .05 * s + rnd(i + 4)) % 1, x = ((rnd(i + 30) * 1900 + t * 22 * s) % 1900) - 100 + Math.sin(t * s + i) * 24, y = k * 1000 - 40; c.save(); c.translate(x, y); c.rotate(t * s + i); c.scale(1, .35 + .6 * Math.abs(Math.sin(t * 1.4 * s + i))); c.globalAlpha = .92; c.fillStyle = ['#f7c948', '#ffe08a', '#e9a92e'][i % 3]; c.beginPath(); c.ellipse(0, 0, 8 * s, 4.4 * s, 0, 0, TAU); c.fill(); c.restore(); }
      if (z) { const b = .5 + .5 * Math.sin(t * 2.2); glow(834, 600, 46 + 8 * b, .5 * z, BLACK); add(); glow(834, 584, 12, .9 * z * b, VIOLET); over(); c.setTransform(K, 0, 0, K, 0, 0); const g = c.createRadialGradient(W / 2, H * .47, H * .12, W / 2, H * .47, Math.max(W, H) * .62); g.addColorStop(0, 'rgba(8,4,28,0)'); g.addColorStop(1, `rgba(8,4,28,${.86 * z})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    },
    title(t) { PL.chamber(t, t); }
  };

  let last = 0, tick = 0;
  function frame(now, me = run) {
    if (me !== run || !cv?.isConnected) return;
    const dt = cl((now - last) / 1000 || 0, 0, .05); last = now; T += dt; fT += dt; pT += dt; wT += dt;
    for (const k in Z) { const sp = k === 'fly' ? .55 : k === 'ardan' || k === 'ori' ? .9 : k === 'shake' ? .8 : 2.6; Z[k] += cl(G[k] - Z[k], -sp * dt, sp * dt); }
    if (tick++ % 2 === 0) ball.turn(T * .16); // the sphere is redrawn every second frame
    const show = (p, e, a) => { c.setTransform(K, 0, 0, K, 0, 0); c.save(); c.globalAlpha = 1; PL[p](T, e); c.restore(); c.setTransform(K, 0, 0, K, 0, 0); over(); };
    show(was && pT < .45 ? was : place, was && pT < .45 ? wT : pT); if (was && pT < 1.1) { c.globalAlpha = pT < .45 ? ss(0, .45, pT) : 1 - ss(.45, 1.1, pT); c.fillStyle = place === 'city' ? '#fff8e0' : '#070b2a'; c.fillRect(0, 0, W, H); over(); } else if (pT >= 1.1) was = null;
    if (!window.STILL) requestAnimationFrame(n => frame(n, me));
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

  /* dialogue */
  let i = -1, typed = 0, timer = 0, wait = 0, auto = false, text = '', LINES = [], done = () => { };
  const DARK = ['rot', 'gloam', 'drink', 'dark'];
  function scene() { const [s, , p, f = ''] = LINES[i]; if (p !== place) { if (place === 'title' && p === 'chamber') place = p; else { was = place; wT = pT; place = p; pT = 0; } } if (f !== fx || !['vigil', 'gloam', 'thirteen', 'drink', 'dark'].includes(f)) fT = 0; fx = f; G.ardan = i >= 1 ? 1 : 0; G.ori = G.fly = i >= 2 ? 1 : 0; if (s) { G.spA = s === 'A' ? 1 : 0; G.spO = s === 'O' ? 1 : 0; } else G.spO = 0, G.spA = i === 15 || i === 1 ? 1 : 0; G.dark = DARK.includes(f) ? 1 : 0; G.shake = 0; if (f === 'tremble') { Z.shake = 1; low(); } if (f === 'birth' || f === 'arrive') low(); music.play(p === 'city' ? 'dawn' : i >= 6 && i < 23 || f === 'drink' ? 'crypt' : 'theme'); }
  function full() { clearInterval(timer); typed = text.length; $('line').textContent = text; $('talk').classList.add('done'); rest(); }
  function rest() { clearTimeout(wait); if (!auto || i < 0 || now || typed < text.length || !$('list').hidden) return; const spoken = span(i); wait = setTimeout(next, spoken ? 450 : 1300 + text.length * 38); } // Auto waits for the voice to finish
  function say(n) { i = n; const [s, x] = LINES[n]; text = x; typed = 0; clearInterval(timer); clearTimeout(wait); $('talk').classList.remove('done'); $('talk').classList.toggle('tell', !s); $('who').hidden = !s; $('who').replaceChildren(); if (s) { const m = document.createElement('small'); m.textContent = NAMES[s][1]; $('who').append(NAMES[s][0], m); } scene(); const len = speak(n); if (calm || SET.speed > 99) return full(); const pace = len ? Math.min(SET.speed, text.length / (len * .93) * .024) : SET.speed; const t0 = performance.now(); $('line').textContent = ''; timer = setInterval(() => { typed = Math.min(text.length, Math.floor((performance.now() - t0) / 24 * pace)); $('line').textContent = text.slice(0, typed); if (typed >= text.length) full(); }, 24); }
  function next() { if (i < 0) return; if (typed < text.length) return full(); i + 1 < LINES.length ? say(i + 1) : end(); }
  function end() { if (i < 0) return; clearInterval(timer); clearTimeout(wait); hush(); i = -1; run++; done(); }
  function log(on) { $('list').hidden = !on; if (on) { clearTimeout(wait); $('past').replaceChildren(...LINES.slice(0, i + 1).map(([s, x]) => { const p = document.createElement('p'); if (s) { const b = document.createElement('b'); b.textContent = NAMES[s][0]; p.append(b); } else p.style.fontStyle = 'italic'; p.append(x); return p; })); $('list').scrollTop = 1e6; $('shut').focus(); } else { $('talk').focus(); rest(); } }
  addEventListener('keydown', e => { if (i < 0 || !root?.isConnected) return; if (e.key === 'Escape' && !$('list').hidden) log(false); if (e.key === 'ArrowRight' && $('list').hidden) next(); });
  document.addEventListener('visibilitychange', () => { if (i < 0) return; document.hidden ? clearTimeout(wait) : rest(); }); // the browser pauses the sound itself

  const load = (n, ext = 'webp') => IMG['_' + n] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => { delete IMG['_' + n]; no(n); }; im.src = `art/god/${n}.${ext}`; });
  const globe = () => load('globe', 'jpg').then(() => { if (!IMG.ball) { ball.make(IMG.globe); IMG.ball = 1; } });
  const names = ['chamber', 'sky', 'world', 'sylvarenne', 'ardan', 'orivane', 'halo', 'shards', 'bell0', 'bell1'];
  const all = step => { let got = 0; return Promise.all([...names.map(n => load(n)), globe()].map(p => p.then(() => step?.(++got / 11)))).then(() => { for (const n of ['ardan', 'orivane']) IMG[n + 'D'] ||= tiny(IMG[n].width, IMG[n].height, (x, e) => { x.drawImage(IMG[n], 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(14,16,62,.5)'; x.fillRect(0, 0, e.width, e.height); }); }); };
  function mount(el, p) { root = el; cv = document.createElement('canvas'); cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); size(); place = p; was = null; pT = 0; fx = ''; Object.assign(Z, { ardan: 0, ori: 0, fly: 0, spA: 0, spO: 0, dark: 0, shake: 0 }); Object.assign(G, Z); last = performance.now(); return ++run; }
  return {
    title(el) { const me = mount(el, 'title'); Promise.all([load('chamber'), globe()]).then(() => { if (me !== run || !el.isConnected) return; el.querySelector('.bg').after(cv); frame(performance.now(), me); all().catch(() => { }); }).catch(() => { }); },
    play(act, cb) {
      app.innerHTML = `<section class="screen csx"><p id="ld" role="status">Loading the scene</p><div id="bar" hidden><button id="log">Log</button><button id="auto" aria-pressed="true">Auto</button><button id="skip">Skip</button>${music.btn()}</div><button id="talk" hidden><span class="cwho" id="who"></span><span id="line" aria-live="polite"></span><i id="more"></i></button><div id="list" role="dialog" aria-label="Dialogue so far" hidden><button id="shut">Close</button><div id="past"></div></div></section>`;
      LINES = SCENES[act]; done = cb; const V = VOICE[act]; tape = null; at = V?.at; auto = true; const me = mount(app.firstElementChild, 'title');
      $('talk').onclick = next; cv.onclick = next; $('skip').onclick = end; $('log').onclick = () => log(true); $('shut').onclick = () => log(false);
      $('auto').onclick = () => { auto = !auto; $('auto').setAttribute('aria-pressed', auto); rest(); };
      const sound = V ? Promise.race([loadVoice(V), new Promise(r => setTimeout(r, 15000, null))]).then(b => { tape = b; }) : 0;
      all(k => { if (me === run && $('ld')) $('ld').textContent = `Loading the scene ${Math.round(k * 100)}%`; }).then(() => { if (me === run && $('ld') && V) $('ld').textContent = 'Loading the voices'; return sound; }).then(() => { if (me !== run || !root.isConnected) return; $('ld').remove(); root.prepend(cv); $('talk').hidden = $('bar').hidden = false; ring2(me); frame(performance.now(), me); say(0); $('talk').focus({ preventScroll: true }); }, () => { if (me !== run) return; $('ld').innerHTML = 'A picture did not load. Check your connection. <button id="rl">Try again</button> <button id="lv">Main menu</button>'; $('rl').onclick = () => this.play(act, cb); $('lv').onclick = home; });
    },
    next, end, jump: n => { say(n); full(); Object.assign(Z, G); }, frame, get at() { return i; }
  };
})();
