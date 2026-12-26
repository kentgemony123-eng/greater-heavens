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
  let rang = -99;
  const Z = { seravine: 0, liorenP: 0, nadiraL: 0, spS: 0, wren: 0, corin: 0, osric: 0, vessaR: 0, liorenL: 0, spW: 0, spC: 0, spP: 0, lit: 0, brannoch: 0, nadira: 0, ezren: 0, ezrenR: 0, spB: 0, spN: 0, spE: 0, vessa: 0, lioren: 0, mem: 0, spV: 0, spL: 0, spM: 0, ardan: 0, ori: 0, fly: 0, spA: 0, spO: 0, dark: 0, shake: 0 }, G = { ...Z };
  let place = 'title', was = null, pT = 0, wT = 0, fx = '', fT = 0, T = 0, started = false;
  const view = (x, y, z) => { const s = Math.max(W / IW, H / IH) * z, hw = W / 2 / s, hh = H / 2 / s; x = cl(x, hw, IW - hw); y = cl(y, hh, IH - hh); c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-x, -y); return s; };
  const tall = () => W / H < .95;

  function person(im, dim, x, top, s, a, speak, flip, t) {
    const b = calm ? 0 : Math.sin(t * 1.15 + x) * .0035; c.save(); c.translate(x, top + im.height * s); c.scale(flip ? -1 : 1, 1 + b); c.globalAlpha = a; c.drawImage(im, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); c.globalAlpha = a * (1 - speak); if (speak < .99) c.drawImage(dim, -im.width * s / 2, -im.height * s, im.width * s, im.height * s); c.restore(); c.globalAlpha = 1;
  }
  const shade = (a, edge = 0, px = .5) => { c.setTransform(K, 0, 0, K, 0, 0); if (a > .01) { c.fillStyle = `rgba(8,6,30,${a})`; c.fillRect(0, 0, W, H); } if (edge > .01) { const g = c.createRadialGradient(W * px, H * .45, H * .14, W * px, H * .45, Math.max(W, H) * .68); g.addColorStop(0, 'rgba(8,4,28,0)'); g.addColorStop(1, `rgba(8,4,28,${edge * .92})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } };
  const dust = () => { if (Z.shake > .05) for (let i = 0; i < 26; i++) { const k = (T * (.5 + rnd(i) * .5) + rnd(i + 2)) % 1; glow(rnd(i + 30) * IW, k * 720, 5 + 7 * rnd(i + 6), Z.shake * Math.sin(k * Math.PI) * .7, '214,200,180'); } over(); };
  const rumble = () => { c.setTransform(K, 0, 0, K, 0, 0); add(); glow(W / 2, H * 1.02, W * .6, .22 + .12 * Math.sin(T * 5), VIOLET, H * .22); over(); };
  const WHO = { vessa: ['vessa', 'spV', '255,120,50'], lioren: ['lioren', 'spL', '200,240,190'], mem: ['ardan', 'spM', '255,206,110'], brannoch: ['brannoch', 'spB', '226,206,160'], nadira: ['nadira', 'spN', '255,214,120'], ezren: ['ezren', 'spE', '150,150,220'], ezrenR: ['ezren', 'spE', '150,150,220', true], vessaR: ['vessa', 'spV', '255,120,50', true], liorenL: ['lioren', 'spL', '200,240,190', true], wren: ['wren', 'spW', '255,200,110'], corin: ['corin', 'spC', '170,200,170'], osric: ['osric', 'spP', '190,170,140'], seravine: ['seravine', 'spS', '216,204,255'], liorenP: ['lioren2', 'spL', '200,240,190'], nadiraL: ['nadira', 'spN', '255,214,120', true] };
  function cast(list, t) { // painted people side by side. On a phone, only the one who speaks
    const one = tall(), s = one ? Math.min(H * 1.1 / 1536, W * 1.7 / 1024) : Math.max(H * 1.24 / 1536, Math.min(.5, W / 2300)), top = one ? H * .1 : H * .045, gap = Math.min(W * .25, 1024 * s * .62), quiet = !(G.spV || G.spL || G.spM || G.spB || G.spN || G.spE || G.spW || G.spC || G.spP || G.spS), many = act === 2 && list.length > 2;
    for (const [id, at] of list) {
      const [im, sp, col, turn = false] = WHO[id], mem = id === 'mem', on = Z[sp], a = cl(Z[id] * (one ? quiet ? (act >= 4 ? +(id === lead4) : act === 3 ? +(id === (G.ezren ? 'ezren' : G.ezrenR ? 'ezrenR' : 'lioren')) : +(id === (many ? 'mem' : 'lioren'))) : on : 1)); if (a < .01) continue;
      const x = one ? W / 2 : W / 2 + at * gap, k = mem && !one ? .94 : 1, y = top + (mem && !one ? H * .015 : 0) + (1 - Z[id]) * 20;
      add(); glow(x, y + 520 * s, 560 * s, (mem ? .34 + .08 * Math.sin(t * 1.6) : .13 * on + .05) * a, col, 800 * s); if (mem && Z.mem < 1) { glow(x, y + 600 * s, 420 * s, Math.sin(Z.mem * Math.PI) * 1.1, '255,236,180', 1100 * s); for (let i = 0; i < 70; i++) { const q = cl(Z.mem * 1.5 - rnd(i) * .5), an = i * 2.4; glow(x + Math.cos(an) * (1 - q) * 620 * s, y + (200 + rnd(i + 5) * 900) * s + Math.sin(an) * (1 - q) * 300 * s, 13 * s + 5, Math.sin(q * Math.PI), GOLD); } } over();
      person(IMG[im], IMG[im + 'D'], x, y, s * k, a * (mem ? .95 : 1), one ? 1 : quiet ? .62 : on, turn, t + at); add();
      if (id === 'nadira') { const q = .5 + .5 * Math.sin(t * 2.2); glow(x - 358 * s, y + 322 * s, 150 * s, (.4 + .25 * q) * a, '255,200,90'); spark(x - 358 * s, y + 322 * s, (58 + 22 * q) * s, .4 * a); }
      if (im === 'ezren') { over(); for (let i = 0; i < 10; i++) { const q = (t * .07 + i / 10) % 1; glow(x + (turn ? 1 : -1) * (190 + 230 * q) * s, y + (1080 - 330 * q + 40 * Math.sin(t + i * 2)) * s, (70 + 90 * q) * s, Math.sin(q * Math.PI) * .5 * a, '24,20,52'); } add(); }
      if (mem) { c.globalAlpha = a * (.07 + .05 * Math.sin(t * 2)); c.drawImage(IMG.ardan, x - 512 * s * k, y, 1024 * s * k, 1536 * s * k); for (let i = 0; i < 24; i++) { const q = (t * (.06 + rnd(i) * .06) + rnd(i + 7)) % 1; glow(x + (rnd(i + 2) - .5) * 720 * s + Math.sin(t + i) * 10, y + (1200 - q * 1150) * s, 5 + 6 * rnd(i + 4), Math.sin(q * Math.PI) * .85 * a, GOLD); } }
      if (id === 'wren') { const q = .86 + .1 * Math.sin(t * 9) + .05 * Math.sin(t * 14.3); glow(x - 222 * s, y + 74 * s, 150 * s, .5 * q * a, '255,190,90'); glow(x - 222 * s, y + 70 * s, 46 * s, .6 * q * a, '255,236,180'); }
      if (id === 'vessa') for (let i = 0; i < 14; i++) { const q = (t * (.1 + rnd(i) * .1) + rnd(i + 7)) % 1; glow(x + (330 + (rnd(i + 2) - .5) * 150) * s + Math.sin(t * 2 + i) * 8, y + (1150 - q * 620) * s, 3.5 + 3 * rnd(i), Math.sin(q * Math.PI) * .9 * a, '255,130,50'); } over();
    }
  }
  const cast5 = t => cast(place === 'keepers' ? (G.wren ? [['wren', -1.45], ['liorenP', -.3], ['seravine', 1.15]] : [['liorenP', -.85], ['seravine', 1]]) : place === 'goldgate' ? [['nadiraL', -1.3], ['seravine', .1], ['wren', 1.35]] : [['wren', -1], ['seravine', 1]], t);
  const cast3 = t => cast([['ezren', -1], ['brannoch', -1], ['vessa', -1], ['nadira', 1], ['lioren', 1], ['ezrenR', 1], ...(act === 4 ? [['wren', -1], ['liorenL', -1], ['vessaR', 1], ['corin', 1], ['osric', 1]] : [])], t);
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
    study(t, e) {
      const sh = Z.shake * Math.sin(T * 41) * 6, fl = Z.shake > .05 ? .55 + .45 * Math.sin(T * 23) * Math.sin(T * 9) : 1; c.save(); tall() ? view(lerp(620, 900, ss(0, 14, e)), 440 + sh, 1.02) : view(IW / 2 + Math.sin(t * .1) * 16, 430 + sh, lerp(1.1, 1.04, ss(0, 12, e))); c.drawImage(IMG.study, 0, 0); add();
      for (const [x, y, r, o] of [[281, 188, 210, .6], [585, 408, 250, .75], [1215, 382, 170, .6]]) glow(x, y, r, (o + .1 * Math.sin(t * 8 + x) + .07 * Math.sin(t * 13 + x * 2)) * fl * (1 - Z.dark * .25), GOLD);
      glow(1385, 120, 230, .26 + .07 * Math.sin(t * .8), GOLD); for (let i = 0; i < 26; i++) glow(1000 + rnd(i) * 570, 20 + rnd(i + 40) * 190, 2.5 + 3 * rnd(i + 8), Math.max(0, Math.sin(t * (.7 + rnd(i + 3)) + i)) ** 2, PALE);
      for (let i = 0; i < 34; i++) { const k = (t * (.016 + .02 * rnd(i)) + rnd(i + 5)) % 1; glow(250 + rnd(i + 12) * 900 + Math.sin(t * .5 + i) * 26, 620 - k * 480, 3 + 4 * rnd(i + 7), Math.sin(k * Math.PI) * .42, GOLD); } over();
      dust(); if (fx === 'out') [[281, 188, 330, 1.2], [1215, 382, 300, 2.6], [585, 408, 520, 4]].forEach(([x, y, q, at]) => { const k = ss(at, at + .5, fT); c.restore(); c.save(); tall() ? view(900, 440, 1.02) : view(IW / 2 + Math.sin(t * .1) * 16, 430, 1.04); glow(x, y, q * 1.5, k, '6,6,24'); glow(x, y, q, k * .9, '6,6,24'); c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = k * .3; c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); over(); }); c.restore(); shade(.16 + .34 * Z.dark); act === 3 ? cast3(t) : cast([['vessa', -1], ['lioren', 1]], t); if (fx === 'shake') rumble();
    },

    map(t, e) {
      const S13 = [[850, 105], [562, 188], [1037, 235], [1233, 290], [420, 316], [563, 407], [835, 400], [362, 480], [1275, 480], [453, 620], [1170, 610], [797, 677], [1017, 741]], MK = [[717, 131], [645, 169], [859, 228], [921, 167], [982, 202], [507, 242], [459, 279], [506, 341], [633, 365], [725, 390], [410, 438], [512, 472], [455, 523], [492, 580], [558, 603], [688, 597], [490, 670], [780, 341], [1021, 384], [1080, 357], [1119, 290], [1008, 440], [943, 488], [878, 542], [957, 549], [782, 582], [1174, 257], [1192, 404], [1238, 434], [1197, 489], [850, 722], [957, 765], [668, 752], [811, 784], [1095, 731], [991, 821], [1200, 689]];
      const D = [[3.5, S13[10]], [6.2, S13[2]], [9, S13[9]]]; let X = 836, Y = 400, z = tall() ? 1 : 1.04; // the three dates: a wedding, a treaty, a funeral
      if (fx === 'dates') { const q = D.map(d => ss(d[0] - .7, d[0] + .5, fT)); let x = 836, y = 400; D.forEach((d, i) => { x = lerp(x, d[1][0], q[i]); y = lerp(y, d[1][1] + 70, q[i]); }); X = x; Y = y; z = lerp(z, tall() ? 1.25 : 1.7, q[0]); } else { X += Math.sin(t * .13) * (tall() ? 190 : 30); z += .05 * ss(0, 10, e); }
      view(X, Y, z); c.drawImage(IMG.map, 0, 0); add(); glow(78, 60, 330, .62 + .1 * Math.sin(t * 8) + .06 * Math.sin(t * 13.7), '255,178,90'); S13.forEach(([x, y], i) => { const a = Math.max(0, Math.sin(t * .9 + i * 1.7)) ** 4; glow(x, y, 46, .16 + a * .5, GOLD); spark(x, y - 2, 30, a * .8); }); over();
      const stain = (x, y, a, r = 30) => { glow(x, y, r, a, BLACK); add(); glow(x, y, r * .8, a * .9, VIOLET); over(); };
      if (fx === 'marks') MK.forEach(([x, y], i) => { const k = fT - .1 - i * .07; if (k > 0) stain(x, y, .35 + .5 * Math.exp(-k * 1.4) + .12 * Math.sin(t * 2 + i), 30 + 46 * Math.exp(-k * 3)); });
      if (fx === 'wander') { MK.forEach(([x, y]) => stain(x, y, .22)); for (const [at, L] of [[2.3, MK.filter(m => m[1] < 260)], [3.9, MK.filter(m => m[1] > 660)]]) { const k = fT - at; if (k > 0) L.forEach(([x, y]) => stain(x, y, .95 * Math.exp(-Math.max(0, k - 1) * 1.3), 58)); } }
      if (fx === 'dates') D.forEach(([at, [x, y]]) => { const k = fT - at; if (k < 0) return; add(); for (const o of [0, .5]) { const q = cl((k - o) / 1.2); if (q > 0 && q < 1) { c.globalAlpha = 1 - q; c.strokeStyle = '#ffe3a0'; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 16 + 90 * q, 0, TAU); c.stroke(); } } glow(x, y, 90, .7, GOLD); over(); stain(x + 34, y + 26, cl((k - 1) * .9) * .95, 46); });
      if (fx === 'gather') { const C = [S13[6], S13[10], S13[3]], n = Math.min(2, Math.floor(fT / 2.7)), [X1, Y1] = C[n], k = fT - n * 2.7; add(); S13.forEach(([x, y], i) => { if (x === X1 && y === Y1) return; for (let j = 0; j < 5; j++) { const q = cl(k * .8 - j * .035); if (q > 0 && q < 1) glow(lerp(x, X1, q), lerp(y, Y1, q) - Math.sin(q * Math.PI) * 40, 20 - j * 3, .9 - j * .15, GOLD); } }); glow(X1, Y1, 120, ss(.8, 1.3, k) * .7, GOLD); over(); const q = ss(1.4, 2.2, k); stain(X1, Y1, q, 60 + 130 * q); }
      shade(0, .5);
    },

    heart(t, e) {
      const sh = Z.shake * Math.sin(T * 41) * 6, p = t * .75 % 1, b = Math.exp(-p * 4) + .6 * Math.exp(-((p + .72) % 1) * 5), lit = 1 - Z.dark * .35 + (fx === 'glow' ? .25 : 0); c.save(); view(IW / 2 + Math.sin(t * .1) * 14, 400 + sh, lerp(1.14, 1.05, ss(0, 9, e))); c.drawImage(IMG.heart, 0, 0); add();
      glow(800, 250, 420, (.28 + .22 * b) * lit, '255,190,90'); glow(860, 560, 420, (.2 + .16 * b) * lit, GOLD, 80);
      for (let i = 0; i < 44; i++) { const k = (t * (.03 + .04 * rnd(i)) + rnd(i + 3)) % 1; glow(560 + rnd(i + 9) * 620 + Math.sin(t * .7 + i * 2) * 34, 640 - k * 560, 4 + 6 * rnd(i + 6), Math.sin(k * Math.PI) * .75 * lit, GOLD); } over();
      for (const [x0, y0, x1, y1, o] of [[40, 170, 440, 360, 0], [1620, 330, 1150, 265, .5], [1640, 480, 1240, 510, .25]]) for (let i = 0; i < 13; i++) { const k = (t * .045 + i / 13 + o) % 1, w = Math.sin(k * Math.PI), x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(t * .8 + k * 9) * 22; glow(x, y, 60 + 50 * w, w * (.3 + .25 * Z.dark), BLACK); if (i % 3 === 0) { add(); glow(x, y - 8, 42, w * (.2 + .3 * Z.dark), VIOLET); over(); } }
      dust(); c.restore(); shade(.12 + .36 * Z.dark); cast(i < 19 ? [['vessa', -1], ['lioren', 1]] : [['mem', 0], ['vessa', -1.28], ['lioren', 1.28]], t); if (fx === 'shake') rumble();
    },

    feast(t, e) {
      const k = fx === 'errant' ? ss(0, 6, fT) : 0, sh = Z.shake * Math.sin(T * 41) * 4, p = ss(0, 7, e); tall() ? view(lerp(lerp(420, 1100, p), 1522, k), lerp(430, 455, k), lerp(1.02, 1.5, k)) : view(lerp(836 + Math.sin(t * .1) * 14, 1500, k), lerp(lerp(330, 440, p), 440, k) + sh, lerp(lerp(1.12, 1.05, p), 2.2, k)); c.drawImage(IMG.feast, 0, 0); add();
      for (const [x, y, r] of [[793, 205, 100], [867, 150, 170], [1200, 215, 110], [1342, 260, 100], [1475, 298, 80], [1612, 292, 60]]) glow(x, y, r * 1.35, (.5 + .08 * Math.sin(t * 3 + x)) * (1 - k * .5), GOLD); for (const [x, y] of [[267, 480], [493, 478], [972, 452], [1108, 440], [1287, 432], [1425, 428]]) glow(x, y, 44, .5 + .2 * Math.sin(t * 8 + x) + .1 * Math.sin(t * 15 + x), GOLD);
      for (let i = 0; i < 24; i++) { const q = (t * (.03 + .03 * rnd(i)) + rnd(i + 5)) % 1; glow(170 + rnd(i + 4) * 500 + t * 6 % 60, 60 + q * 380, 4 + 4 * rnd(i + 8), Math.sin(q * Math.PI) * .6, GOLD); } over();
      if (k) { const b = .5 + .5 * Math.sin(t * 2.2); glow(1520, 470, 70 + 8 * b, .42 * k, BLACK); add(); glow(1521, 452, 22, .8 * k * b, VIOLET); over(); } shade(.1 * k, .9 * k, tall() ? .5 : .8);
    },
    hall(t, e) {
      c.save(); const open = fx === 'open'; tall() ? view(lerp(lerp(330, 1330, ss(0, 12, e)), 836, open ? 0 : 1), 400, 1.02) : view(IW / 2 + Math.sin(t * .1) * 14, lerp(open ? 360 : 430, 430, ss(0, 10, e)), lerp(1.16, 1.05, ss(0, 12, e))); c.drawImage(IMG.hall, 0, 0); add();
      for (let i = 0; i < 5; i++) { const x = 250 + i * 120, a = (.1 + .07 * Math.sin(t * (.3 + i * .07) + i * 2)) * (1 - Z.dark * .8), g = c.createLinearGradient(x, 40, x + 330, 640); g.addColorStop(0, `rgba(255,232,170,${a * 1.1})`); g.addColorStop(1, 'rgba(255,232,170,0)'); c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.moveTo(x - 30, 0); c.lineTo(x + 50, 0); c.lineTo(x + 420, 640); c.lineTo(x + 250, 640); c.fill(); }
      glow(250, 90, 360, (.12 + .05 * Math.sin(t * .7)) * (1 - Z.dark * .7), GOLD); for (const [x, y, col, o] of [[118, 470, '255,110,40', 2.1], [494, 470, '190,120,255', 1.3], [992, 462, '255,220,130', 1.1], [1562, 470, '150,215,255', 1.6], [840, 375, '170,240,255', .9]]) glow(x, y, 90, .2 + .12 * Math.sin(t * o + x), col);
      for (let i = 0; i < 46; i++) { const k = (t * (.012 + .02 * rnd(i)) + rnd(i + 5)) % 1; glow(200 + rnd(i + 12) * 1000 + Math.sin(t * .4 + i) * 30, 60 + k * 560, 2.5 + 3.5 * rnd(i + 7), Math.sin(k * Math.PI) * .55, PALE); } over();
      for (let i = 0; i < 16; i++) { const k = (t * (.035 + .03 * rnd(i)) + rnd(i + 9)) % 1, x = (i % 2 ? 1180 : 60) + rnd(i + 3) * 430 + Math.sin(t * .9 + i) * 40, y = 90 + k * 640, r = 5 + 5 * rnd(i + 4); c.save(); c.globalAlpha = Math.sin(k * Math.PI) * .9; c.translate(x, y); c.rotate(t * (.6 + rnd(i)) + i); c.scale(1, .45 + .4 * Math.sin(t * 2 + i)); c.fillStyle = i % 3 ? '#f7c948' : '#ffe391'; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r, r, 0); c.quadraticCurveTo(0, r, -r, 0); c.fill(); c.restore(); } over();
      c.restore(); shade((open ? 0 : .14) + .34 * Z.dark, .55 * Z.dark); cast3(t);
    },

    tower(t, e) {
      const first = fx === 'ring', age = t - rang, sw = Math.sin(age * 2.3) * Math.exp(-age * .16) * .1, sh = Z.shake * Math.sin(T * 41) * 5; c.save(); tall() ? view(837 + Math.sin(t * .13) * 30, 420 + sh, first ? lerp(1.2, 1.02, ss(0, 6, e)) : 1.02) : view(837 + Math.sin(t * .1) * 12, lerp(340, 400, ss(0, 8, e)) + sh, first ? lerp(1.5, 1.08, ss(0, 8, e)) : 1.08); c.drawImage(IMG.tower, 0, 0); add();
      glow(1505, 166, 150, .34 + .05 * Math.sin(t * .8), PALE); glow(1480, 330, 230, .3 + .08 * Math.sin(t * .9), GOLD); for (let i = 0; i < 26; i++) glow(90 + rnd(i) * 1500, 20 + rnd(i + 40) * 300, 2 + 3 * rnd(i + 8), Math.max(0, Math.sin(t * (.7 + rnd(i + 3)) + i)) ** 2, PALE); over();
      const smoke = (n, o, w) => { for (let i = 0; i < n; i++) { const k = (t * .05 + i / n + o) % 1, an = k * TAU * 1.4 + o * TAU, r = 170 + 110 * k, x = 837 + Math.cos(an) * r * 1.15, y = 600 - k * 520 + Math.sin(an) * 40, a = Math.sin(k * Math.PI) * w; glow(x, y, 46 + 34 * rnd(i), a, BLACK); if (i % 3 === 0) { add(); glow(x, y - 6, 40, a * .5, VIOLET); over(); } } };
      smoke(26, 0, .5); over(); c.save(); c.translate(837, 128); c.rotate(calm ? 0 : sw); c.translate(-837, -128); c.drawImage(IMG.bell3, 580, 100); const p = .5 + .5 * Math.sin(t * 2.1) + Math.exp(-age * .8); add(); for (const [x, y] of [[862, 205], [872, 260], [862, 320], [840, 370], [832, 425], [812, 470]]) glow(x, y, 52, .2 + .26 * p, '180,90,255'); over(); c.restore(); smoke(14, .5, .42);
      if (age < 4) { add(); for (let i = 0; i < 4; i++) { const q = cl((age - i * .45) / 2.2); if (q > 0 && q < 1) { c.globalAlpha = (1 - q) * .55; c.strokeStyle = '#d9b8ff'; c.lineWidth = 4; c.beginPath(); c.ellipse(837, 380, 240 + 620 * q, 190 + 420 * q, 0, 0, TAU); c.stroke(); } } over(); }
      add(); glow(837, 840, 330, .2 + .1 * p, VIOLET, 90); over(); c.restore(); shade((first ? 0 : .14) + .3 * Z.dark); cast3(t);
    },

    lamp(t, e) {
      const off = ss(5.6, 6.5, fT), f = (1 - off) * (.86 + .1 * Math.sin(t * 9) + .06 * Math.sin(t * 15.3)) * (fT > 4.8 ? .55 + .45 * Math.sin(t * 26) ** 2 : 1), k = ss(0, 6, fT); c.save(); tall() ? view(1215, 430, lerp(1.1, 1.5, k)) : view(lerp(1000, 1230, k), lerp(450, 415, k), lerp(1.06, 1.85, k)); c.drawImage(IMG.lamp, 0, 0); add();
      glow(1212, 412, 30, .9 * f, '255,236,180'); glow(1212, 420, 170, .5 * f, '255,180,80'); glow(1180, 500, 230, .26 * f, '255,170,70', 80); over();
      if (off > 0) { for (let i = 0; i < 12; i++) { const q = (fT - 5.9) * .35 - i * .05; if (q > 0 && q < 1) { glow(1212 + Math.sin(q * 9 + i) * 12 * q, 330 - q * 190, 9 + 26 * q, (1 - q) * .22, '200,205,230'); } } } c.restore(); shade(.62 * off + .38 * ss(7, 8.6, fT), .5);
    },

    /* Act 4. These places are kept calm: light and a slow camera, and nothing floating in the air */
    gardendawn(t, e) {
      const open = fx === 'open'; c.save(); tall() ? view(open ? lerp(420, 836, ss(0, 8, e)) : 836 + Math.sin(t * .12) * 24, 440, 1.02) : view(IW / 2 + Math.sin(t * .1) * 12, lerp(open ? 400 : 440, 445, ss(0, 8, e)), open ? lerp(1.16, 1.04, ss(0, 8, e)) : 1.05); c.drawImage(IMG.gardendawn, 0, 0); add();
      glow(836, 545, 300, .12 + .04 * Math.sin(t * 1.1), GOLD, 130); glow(440, 360, 520, .1 + .03 * Math.sin(t * .5), '255,190,200'); over(); c.restore(); shade((open ? 0 : .12) + .3 * Z.dark, .3 * Z.dark); cast3(t);
    },
    stairs(t, e) {
      const open = fx === 'open'; c.save(); tall() ? view(open ? lerp(420, 900, ss(0, 9, e)) : 760 + Math.sin(t * .12) * 24, 450, 1.02) : view(open ? lerp(700, 860, ss(0, 9, e)) : IW / 2 + Math.sin(t * .1) * 12, 460, open ? lerp(1.2, 1.05, ss(0, 9, e)) : 1.05); c.drawImage(IMG.stairs, 0, 0); add();
      [[167, 81], [427, 163], [645, 257], [870, 376]].forEach(([x, y], n) => { const f = (.8 + .1 * Math.sin(t * 8 + n * 2) + .06 * Math.sin(t * 13.4 + n * 5)) * (1 - Z.dark * .35); glow(x, y, 190, .3 * f, '255,180,80'); glow(x, y - 4, 34, .6 * f, '255,236,180'); }); over(); c.restore(); shade((open ? 0 : .14) + .34 * Z.dark, .4 * Z.dark); cast3(t);
    },
    archive(t, e) { // dark until Wren makes a light
      const L = Z.lit, q = .92 + .05 * Math.sin(t * 8) + .03 * Math.sin(t * 13); c.save(); const k = fx === 'flame' ? ss(0, 8, fT) : 0; view(IW / 2 + Math.sin(t * .1) * 10, lerp(455, 470, k), tall() ? 1.02 : lerp(1.05, 1.28, k)); c.drawImage(IMG.archive, 0, 0); add(); glow(836, 600, 620, .12 * L * q, '255,190,100', 320); over(); c.restore();
      c.setTransform(K, 0, 0, K, 0, 0); if (L < .99) { c.globalAlpha = .9 * (1 - L); c.fillStyle = '#04051a'; c.fillRect(0, 0, W, H); over(); } shade(.1 * L + .3 * Z.dark, .5); cast3(t);
    },
    cell(t, e) {
      const open = fx === 'open', k = open ? ss(0, 8, fT) : 0; c.save(); tall() ? view(open ? lerp(1200, 880, k) : 880 + Math.sin(t * .12) * 20, 470, open ? lerp(1.35, 1.1, k) : 1.04) : view(open ? lerp(1010, 900, k) : IW / 2 + Math.sin(t * .1) * 10, open ? lerp(520, 480, k) : 455, open ? lerp(1.7, 1.2, k) : 1.05); c.drawImage(IMG.cell, 0, 0); add(); glow(836, 420, 520, .12 + .04 * Math.sin(t * .6), '170,205,255'); over(); c.restore(); shade((open ? 0 : .16) + .32 * Z.dark, .45 * Z.dark); cast3(t);
    },
    eastroad(t, e) {
      const ride = fx === 'ride', last = fx === 'last', k = ss(0, 9, fT), one = tall(); c.save(); // from the city to the carriage, and then to the lamp that is not lit
      const A = one ? [330, 400, 1.15] : [470, 400, 1.32], B = one ? [1230, 500, 1.15] : [1130, 500, 1.35], C = one ? [1262, 505, 2.1] : [1262, 500, 2.5], [a, b, q] = last ? [B, C, k] : ride ? [B, B, 0] : [A, B, k]; view(lerp(a[0], b[0], q), lerp(a[1], b[1], q), lerp(a[2], b[2], q)); c.drawImage(IMG.eastroad, 0, 0); add(); glow(300, 300, 360, .12 + .03 * Math.sin(t * .7), '255,170,90'); over(); c.restore();
      shade(last ? .5 * ss(0, 8, fT) + .5 * ss(7.6, 9.6, fT) : 0, last ? .4 + .5 * k : .3, one ? .5 : .55);
    },

    /* Act 5. Calm like Act 4: lamplight and a slow camera */
    keepers(t, e) {
      const open = fx === 'open', g = fx === 'glass' ? ss(0, 2.5, fT) * (1 - ss(7, 9, fT)) : 0; c.save(); tall() ? view(open ? lerp(500, 836, ss(0, 9, e)) : 836 + Math.sin(t * .12) * 24, 470, 1.02) : view(IW / 2 + Math.sin(t * .1) * 12, lerp(open ? 420 : 470, 470, ss(0, 9, e)), open ? lerp(1.2, 1.05, ss(0, 9, e)) : 1.05); c.drawImage(IMG.keepers, 0, 0); add();
      [[183, 59], [457, 118], [649, 196], [1182, 183], [1554, 196]].forEach(([x, y], n) => { const f = .85 + .08 * Math.sin(t * 2.1 + n * 1.7); glow(x, y + 40, 150, .26 * f, '255,214,150'); }); glow(836, 640, 420, .08 + .03 * Math.sin(t * .6), '170,240,190'); over(); c.restore(); shade((open ? 0 : .12) + .3 * Z.dark, .3); cast5(t);
      if (g > 0) { c.setTransform(K, 0, 0, K, 0, 0); add(); glow(W * (tall() ? .5 : .75), H * .32, Math.min(W, H) * .5, .32 * g, '220,210,255'); over(); }
    },
    goldgate(t, e) {
      const open = fx === 'open'; c.save(); tall() ? view(open ? lerp(400, 1160, ss(0, 10, e)) : 1160 + Math.sin(t * .12) * 24, 470, 1.02) : view(open ? lerp(700, 980, ss(0, 10, e)) : 980 + Math.sin(t * .1) * 14, lerp(open ? 520 : 470, 470, ss(0, 10, e)), open ? lerp(1.25, 1.05, ss(0, 10, e)) : 1.05); c.drawImage(IMG.goldgate, 0, 0); add();
      glow(1170, 400, 330, .14 + .04 * Math.sin(t * .8), '255,220,140'); glow(150, 560, 260, .08 + .04 * Math.sin(t * 1.3), '160,220,255'); over(); c.restore(); shade(open ? 0 : .1, .25); cast5(t);
    },
    guestroom(t, e) {
      const open = fx === 'open'; c.save(); tall() ? view(open ? lerp(1200, 900, ss(0, 10, e)) : 900 + Math.sin(t * .12) * 24, 470, 1.02) : view(open ? lerp(1200, 900, ss(0, 10, e)) : IW / 2 + Math.sin(t * .1) * 12, 470, open ? lerp(1.25, 1.05, ss(0, 10, e)) : 1.05); c.drawImage(IMG.guestroom, 0, 0); add();
      [[441, 444, 1], [628, 612, 1.4], [1502, 457, .8]].forEach(([x, y, o]) => { const f = .86 + .08 * Math.sin(t * 7 * o + x) + .04 * Math.sin(t * 12.3 + x); glow(x, y, 170, .3 * f, '255,190,100'); glow(x, y, 40, .45 * f, '255,236,180'); }); glow(1270, 430, 380, .1 + .03 * Math.sin(t * .5), '255,200,120'); over(); c.restore(); shade((open ? 0 : .12) + .3 * Z.dark, .35); cast5(t);
    },
    stables(t, e) {
      const open = fx === 'open', last = fx === 'last', k = ss(0, 9, fT), one = tall(); c.save(); // at the end, the camera climbs to the open door and the night closes in
      const A = one ? [560, 520, 1.1] : [760, 520, 1.12], B = one ? [1180, 470, 1.04] : [IW / 2, 470, 1.05], C = one ? [1500, 260, 1.9] : [1480, 280, 2.1], [a, b, q] = last ? [B, C, k] : open ? [A, B, k] : [B, B, 0]; view(lerp(a[0], b[0], q) + (last || open ? 0 : Math.sin(t * .1) * 12), lerp(a[1], b[1], q), lerp(a[2], b[2], q)); c.drawImage(IMG.stables, 0, 0); add();
      const f = .84 + .1 * Math.sin(t * 8) + .05 * Math.sin(t * 13.7); glow(1557, 150, 190, .34 * f, '255,180,80'); glow(1557, 140, 40, .55 * f, '255,236,180'); glow(938, 50, 120, .2, '200,215,255'); over(); c.restore();
      shade(last ? .45 * ss(0, 8, fT) + .5 * ss(7.6, 9.6, fT) : (open ? 0 : .1) + .3 * Z.dark, last ? .4 + .5 * k : .35); if (!last) cast5(t);
    },

    title(t) { PL.chamber(t, t); }
  };

  /* Act 6: a slideshow. Every line has its own picture and a slow camera move; the player cannot skip or click ahead */
  const SH = { // picture.variant: [x, y, zoom] at the start and at the end of the move, in parts of the picture
    room: [.5, .5, 1.02, .46, .5, 1.12], 'room.2': [.6, .45, 1.2, .64, .4, 1.38], 'room.3': [.3, .45, 1.2, .26, .4, 1.36],
    wren: [.46, .45, 1.04, .45, .42, 1.16], 'wren.2': [.5, .42, 1.16, .47, .38, 1.32],
    sera: [.44, .4, 1.04, .42, .34, 1.16], 'sera.2': [.52, .4, 1.1, .44, .36, 1.24],
    study: [.5, .5, 1.02, .5, .48, 1.1], 'study.2': [.6, .45, 1.24, .58, .4, 1.4], 'study.3': [.82, .45, 1.24, .86, .42, 1.38],
    nadira: [.48, .38, 1.04, .48, .32, 1.16], 'nadira.2': [.44, .34, 1.14, .48, .3, 1.3],
    vow: [.5, .38, 1.04, .52, .32, 1.16], 'vow.2': [.56, .34, 1.14, .54, .3, 1.3],
    court: [.5, .7, 1.1, .5, .5, 1.02], 'court.2': [.5, .5, 1.12, .5, .4, 1.42], 'court.3': [.5, .4, 1.4, .5, .5, 1.06],
    wine: [.4, .5, 1.04, .44, .5, 1.16], 'wine.2': [.64, .32, 1.2, .66, .3, 1.4],
    faces: [.45, .45, 1.04, .45, .43, 1.42],
    crack: [.46, .44, 1.3, .46, .44, 1.12], 'crack.2': [.46, .44, 1.1, .46, .42, 1.3],
    tamis: [.46, .38, 1.04, .46, .34, 1.18], 'tamis.2': [.5, .34, 1.18, .46, .3, 1.38],
    gloam: [.5, .5, 1.25, .5, .55, 1.02],
    coat: [.42, .58, 1.3, .42, .55, 1.06],
    gates: [.5, .5, 1.02, .6, .45, 1.14], 'gates.2': [.68, .42, 1.6, .68, .4, 1.85], 'gates.3': [.7, .42, 1.85, .7, .4, 2.05], 'gates.4': [.4, .4, 1.25, .3, .42, 1.38],
    lioren: [.5, .45, 1.02, .5, .4, 1.12], 'lioren.2': [.5, .34, 1.2, .52, .3, 1.38], 'lioren.3': [.52, .3, 1.38, .52, .28, 1.52],
    letter: [.46, .5, 1.04, .44, .48, 1.18], 'letter.2': [.7, .45, 1.2, .78, .4, 1.36], 'letter.3': [.5, .5, 1.2, .5, .5, 1.02]
  };
  const SHOTS = ['room', 'wren', 'sera', 'study', 'nadira', 'vow', 'court', 'wine', 'faces', 'crack', 'tamis', 'gloam', 'coat', 'gates', 'lioren', 'letter'];

  // Acts told as a slideshow. For an act that kept its old lines, a list gives each line its picture and camera move.
  const SLIDE = { 6: 1, 1: ['a1_01', 'a1_02', 'a1_03', 'a1_04', 'a1_05', 'a1_04.2', 'a1_06', 'a1_04', 'a1_03.2', 'a1_04.2', 'a1_07', 'a1_04', 'a1_08', 'a1_08.2', 'a1_03', 'a1_09', 'a1_04.2', 'a1_03.2', 'a1_09.2', 'a1_03', 'a1_10', 'a1_10.2', 'a1_04', 'a1_09.3', 'a1_11', 'a1_11.2', 'a1_12', 'a1_12.2', 'a1_13', 'a1_07.2', 'a1_13.2', 'a1_14', 'a1_15'] };
  const shotAt = n => Array.isArray(SLIDE[act]) ? SLIDE[act][n] : LINES[n][2];
  Object.assign(SH, {
    a1_01: [.5, .5, 1.02, .52, .42, 1.14], a1_02: [.5, .5, 1.02, .46, .55, 1.2], a1_03: [.5, .4, 1.04, .5, .32, 1.16], 'a1_03.2': [.42, .4, 1.15, .45, .3, 1.3],
    a1_04: [.55, .4, 1.04, .56, .32, 1.16], 'a1_04.2': [.5, .35, 1.15, .56, .3, 1.3], a1_05: [.5, .45, 1.25, .5, .45, 1.02], a1_06: [.3, .4, 1.05, .7, .4, 1.2],
    a1_07: [.5, .5, 1.02, .52, .45, 1.2], 'a1_07.2': [.52, .4, 1.5, .52, .38, 1.7], a1_08: [.6, .5, 1.05, .4, .5, 1.15], 'a1_08.2': [.3, .45, 1.4, .32, .42, 1.6],
    a1_09: [.5, .5, 1.02, .5, .48, 1.1], 'a1_09.2': [.3, .4, 1.35, .32, .35, 1.5], 'a1_09.3': [.72, .4, 1.35, .7, .35, 1.5], a1_10: [.5, .5, 1.02, .45, .55, 1.2], 'a1_10.2': [.3, .5, 1.3, .5, .5, 1.2],
    a1_11: [.5, .5, 1.02, .5, .45, 1.15], 'a1_11.2': [.5, .45, 1.3, .49, .42, 1.7], a1_12: [.5, .6, 1.05, .5, .35, 1.2], 'a1_12.2': [.5, .3, 1.3, .5, .4, 1.1],
    a1_13: [.4, .5, 1.02, .5, .5, 1.12], 'a1_13.2': [.65, .5, 1.2, .6, .5, 1.35], a1_14: [.5, .5, 1.02, .6, .4, 1.15], a1_15: [.5, .5, 1.02, .48, .55, 1.3]
  });
  // moving light drawn over a picture, in the picture's own coordinates so it travels with the camera: [kind, x, y] in parts of the picture
  const VFX = {
    a1_01: [['stars'], ['glow', .55, .27, .2]], a1_02: [['stars'], ['glow', .45, .35, .25]], a1_03: [['stars']], a1_04: [['stars']], a1_05: [['rings', .5, .45], ['stars']], a1_06: [['rings', .03, .1], ['stars']],
    a1_07: [['lamps']], a1_08: [['mist']], a1_09: [['stars']], a1_10: [['gloam']], a1_11: [['wells']], a1_12: [['glow', .5, .12, .35], ['gloam']], a1_13: [['stars'], ['glow', .72, .55, .45]], a1_14: [['sun']], a1_15: [['sun']],
    court: [['sun']], wine: [['sun']], faces: [['glow', .45, .45, .2]], crack: [['gloam']], gloam: [['gloam']], coat: [['glow', .42, .5, .3]], gates: [['lamps']], lioren: [['flame', .1, .55]], letter: [['flame', .8, .35]], room: [['sun']], study: [['sun']]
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
    const base = p.split('.')[0], im = IMG[/^a\d_/.test(base) ? base : 'a6_' + base]; if (!im || a <= .003) return; const m = SH[p] || SH[base], q = 1 - Math.exp(-e / 9), k = q * q * (3 - 2 * q);
    const z = lerp(m[2], m[5], k), s = Math.max(W / im.width, H / im.height) * z, hw = W / 2 / s, hh = H / 2 / s, x = cl(lerp(m[0], m[3], k) * im.width, hw, im.width - hw), y = cl(lerp(m[1], m[4], k) * im.height, hh, im.height - hh), sh = Z.shake * Math.sin(T * 47) * 6;
    c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = a; c.translate(W / 2 + sh, H / 2); c.scale(s, s); c.translate(-x, -y); c.drawImage(im, 0, 0); vfx(base, im.width, im.height); c.setTransform(K, 0, 0, K, 0, 0); over();
  }
  function slides() {
    c.setTransform(K, 0, 0, K, 0, 0); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H);
    const fade = was ? ss(0, 1.3, pT) : 1; if (was && fade < 1) shot(was, wT, 1); shot(place, pT, fade); if (fade >= 1) was = null;
    if (fx === 'open') { c.globalAlpha = 1 - ss(0, 2.2, fT); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); over(); }
    if (fx === 'crack') { c.globalAlpha = .75 * (1 - ss(0, .9, fT)); c.fillStyle = '#f4efff'; c.fillRect(0, 0, W, H); over(); }
    if (fx === 'last') { c.globalAlpha = ss(1.5, 7.5, fT); c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); over(); }
    shade(.28 * Z.dark, .32);
  }
  function scene1s(f, p0) { G.dark = 0; G.shake = 0; if (f === 'tremble') { Z.shake = 1; low(); } if (f === 'birth' || f === 'arrive' || f === 'dark' && fT === 0 && i === 16) low(); if (f === 'bells' && heard()) bell(523, .08 * SET.vol / 70); music.play(p0 === 'city' ? 'dawn' : i >= 6 && i < 23 || f === 'drink' ? 'crypt' : 'theme'); }
  function scene6(s, p, f) {
    G.dark = f === 'gloam' ? 1 : 0; G.shake = 0; if (f === 'crack') { Z.shake = 1; low(); if (heard()) bell(784, .07 * SET.vol / 70); } if (f === 'bell') { rang = T; low(); if (heard()) bell(131, .16 * SET.vol / 70); } if (f === 'gloam') low();
    const b = p.split('.')[0]; music.play(['court', 'wine'].includes(b) && i < 33 ? 'court' : i >= 31 && i <= 40 ? 'crypt' : ['gates', 'lioren', 'letter'].includes(b) ? 'sorrow' : 'manor');
  }

  let last = 0, tick = 0;
  function frame(now, me = run) {
    if (me !== run || !cv?.isConnected) return;
    const dt = cl((now - last) / 1000 || 0, 0, .05); last = now; T += dt; fT += dt; pT += dt; wT += dt;
    for (const k in Z) { const sp = k === 'fly' ? .55 : act >= 3 && (Object.values(PAIR).includes(k) || k in P5) ? 2.8 : ['ardan', 'ori', 'vessa', 'lioren'].includes(k) ? .9 : k === 'mem' ? .4 : k === 'lit' ? .7 : k === 'shake' ? .8 : 2.6; Z[k] += cl(G[k] - Z[k], -sp * dt, sp * dt); }
    if (tick++ % 2 === 0) (place === 'chamber' || place === 'title') && IMG.ball && ball.turn(T * .16); // the sphere is redrawn every second frame
    const show = (p, e, a) => { c.setTransform(K, 0, 0, K, 0, 0); c.save(); c.globalAlpha = 1; PL[p](T, e); c.restore(); c.setTransform(K, 0, 0, K, 0, 0); over(); };
    if (SLIDE[act] && place !== 'title') slides(); else { show(was && pT < .45 ? was : place, was && pT < .45 ? wT : pT); } if (SLIDE[act]) { } else if (was && pT < 1.1) { c.globalAlpha = pT < .45 ? ss(0, .45, pT) : 1 - ss(.45, 1.1, pT); c.fillStyle = place === 'city' ? '#fff8e0' : '#070b2a'; c.fillRect(0, 0, W, H); over(); } else if (pT >= 1.1) was = null;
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
  let i = -1, typed = 0, timer = 0, wait = 0, act = 1, auto = false, text = '', LINES = [], done = () => { };
  const DARK = ['rot', 'gloam', 'drink', 'dark'];
  function scene() { const [s, , p0, f = '', who] = LINES[i], p = shotAt(i); if (p !== place) { if (place === 'title' && p === 'chamber' || i === 0) place = p; else { was = place; wT = pT; place = p; pT = 0; } } if (f !== fx || !['vigil', 'gloam', 'thirteen', 'drink', 'dark', 'marks'].includes(f)) fT = 0; fx = f; if (act === 2) return scene2(s, p, f); if (act === 3) return scene3(s, p, f, who); if (act === 4) return scene4(s, p, f, who); if (act === 5) return scene5(s, p, f, who); if (act === 6) return scene6(s, p, f); if (SLIDE[act]) return scene1s(f, p0); G.ardan = i >= 1 ? 1 : 0; G.ori = G.fly = i >= 2 ? 1 : 0; if (s) { G.spA = s === 'A' ? 1 : 0; G.spO = s === 'O' ? 1 : 0; } else G.spO = 0, G.spA = i === 15 || i === 1 ? 1 : 0; G.dark = DARK.includes(f) ? 1 : 0; G.shake = 0; if (f === 'tremble') { Z.shake = 1; low(); } if (f === 'birth' || f === 'arrive') low(); music.play(p === 'city' ? 'dawn' : i >= 6 && i < 23 || f === 'drink' ? 'crypt' : 'theme'); }
  const PAIR = { V: 'vessa', L: 'lioren', B: 'brannoch', N: 'nadira', E: 'ezren', e: 'ezrenR', W: 'wren', C: 'corin', P: 'osric', v: 'vessaR', l: 'liorenL' }, SPK = { V: 'spV', L: 'spL', B: 'spB', N: 'spN', E: 'spE', W: 'spW', C: 'spC', P: 'spP' }; let lead4 = '';
  function scene4(s, p, f, who = '') {
    for (const k in PAIR) G[PAIR[k]] = +who.includes(k); for (const k in SPK) G[SPK[k]] = +(s === k && !!who); lead4 = PAIR[who[0]]; G.dark = f === 'dark' ? 1 : 0; G.shake = 0; G.lit = p === 'archive' && f !== 'black' ? 1 : 0; if (p === 'cell' && f === 'open' || f === 'last') low();
    music.play(p === 'gardendawn' ? 'sorrow' : p === 'stairs' ? 'manor' : p === 'hall' ? (i < 34 ? 'court' : i < 43 ? 'crypt' : 'sorrow') : p === 'eastroad' && f !== 'last' ? 'sorrow' : 'crypt');
  }
  const P5 = { seravine: 1, liorenP: 1, nadiraL: 1 }; // Act 5: L is Lioren in his new pose; Nadira stands on the left, facing Seravine
  function scene5(s, p, f, who = '') {
    const pair = { L: 'liorenP', S: 'seravine', W: 'wren', N: 'nadiraL' }, spk = { L: 'spL', S: 'spS', W: 'spW', N: 'spN' };
    for (const k in PAIR) G[PAIR[k]] = 0; for (const k in pair) G[pair[k]] = +who.includes(k); for (const k in SPK) G[SPK[k]] = 0; G.spS = 0; for (const k in spk) G[spk[k]] = +(s === k && !!who); lead4 = pair[who[0]]; G.dark = f === 'dark' ? 1 : 0; G.shake = 0; G.lit = 0; if (f === 'last') low();
    music.play(p === 'keepers' ? 'manor' : p === 'goldgate' ? (i < 28 ? 'road' : 'court') : p === 'guestroom' ? 'sorrow' : 'crypt');
  }
  function scene3(s, p, f, who = '') { // Act 3: the fifth part of a line says who is standing there
    for (const k in PAIR) G[PAIR[k]] = +who.includes(k); G.spV = +(s === 'V'); G.spL = +(s === 'L'); G.spB = +(s === 'B'); G.spN = +(s === 'N'); G.spE = +(s === 'E'); G.dark = f === 'dark' ? 1 : f === 'out' ? .9 : 0; G.shake = 0;
    if (f === 'bell' || f === 'ring') { rang = T; Z.shake = f === 'bell' ? .9 : .6; low(); if (heard()) bell(131, .16 * SET.vol / 70); }
    music.play(p === 'hall' ? (f === 'dark' ? 'manor' : 'court') : p === 'study' && i < 27 ? 'manor' : 'crypt');
  }
  function scene2(s, p, f) { // who stands where in Act 2, and the music
    G.lioren = 1; G.vessa = i >= 1 ? 1 : 0; G.mem = i >= 19 ? 1 : 0; G.spV = +(s === 'V'); G.spL = +(s === 'L'); G.spM = +(s === 'M'); G.dark = f === 'dark' ? 1 : f === 'shake' ? .6 : 0; G.shake = 0; if (f === 'shake') { Z.shake = 1; G.shake = .28; low(); } if (f === 'rise') low(); if (f === 'alarm') { Z.shake = .8; low(); }
    music.play(p === 'feast' ? (f === 'errant' ? 'crypt' : 'court') : p === 'heart' ? (i < 19 || i > 25 ? 'crypt' : 'sorrow') : i >= 13 ? 'crypt' : 'manor');
  }
  function full() { clearInterval(timer); typed = text.length; $('line').textContent = text; $('talk').classList.add('done'); rest(); }
  function rest() { clearTimeout(wait); if (!auto || i < 0 || now || typed < text.length || !$('list').hidden) return; const spoken = span(i); wait = setTimeout(next, spoken ? 450 : i === LINES.length - 1 ? 6900 : 1300 + text.length * 38); } // Auto waits for the voice to finish
  function say(n) { i = n; const [s, x] = LINES[n]; text = x; typed = 0; clearInterval(timer); clearTimeout(wait); $('talk').classList.remove('done'); $('talk').classList.toggle('tell', !s); $('who').hidden = !s; $('who').replaceChildren(); if (s) { const m = document.createElement('small'); m.textContent = NAMES[s][1]; $('who').append(NAMES[s][0], ...(NAMES[s][1] ? [m] : [])); } scene(); const len = speak(n); if (calm || SET.speed > 99) return full(); const pace = len ? Math.min(SET.speed, text.length / (len * .93) * .024) : SET.speed; const t0 = performance.now(); $('line').textContent = ''; timer = setInterval(() => { typed = Math.min(text.length, Math.floor((performance.now() - t0) / 24 * pace)); $('line').textContent = text.slice(0, typed); if (typed >= text.length) full(); }, 24); }
  function next() { if (i < 0) return; if (typed < text.length) return full(); i + 1 < LINES.length ? say(i + 1) : end(); }
  function end() { if (i < 0) return; clearInterval(timer); clearTimeout(wait); hush(); i = -1; run++; done(); }
  function log(on) { $('list').hidden = !on; if (on) { clearTimeout(wait); $('past').replaceChildren(...LINES.slice(0, i + 1).map(([s, x]) => { const p = document.createElement('p'); if (s) { const b = document.createElement('b'); b.textContent = NAMES[s][0]; p.append(b); } else p.style.fontStyle = 'italic'; p.append(x); return p; })); $('list').scrollTop = 1e6; $('shut').focus(); } else { $('talk').focus(); rest(); } }
  addEventListener('keydown', e => { if (i < 0 || !root?.isConnected || SLIDE[act]) return; if (e.key === 'Escape' && !$('list').hidden) log(false); if (e.key === 'ArrowRight' && $('list').hidden) next(); });
  document.addEventListener('visibilitychange', () => { if (i < 0) return; document.hidden ? clearTimeout(wait) : rest(); }); // the browser pauses the sound itself

  const load = (n, ext = 'webp') => IMG['_' + n] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => { IMG[n] = im; ok(); }; im.onerror = () => { delete IMG['_' + n]; no(n); }; im.src = `art/god/${n}.${ext}`; });
  const globe = () => load('globe', 'jpg').then(() => { if (!IMG.ball) { ball.make(IMG.globe); IMG.ball = 1; } });
  const names = { 1: SLIDE[1].map(n => n.split('.')[0]).filter((n, k, a) => a.indexOf(n) === k), 2: ['study', 'map', 'heart', 'feast', 'ardan', 'vessa', 'lioren'], 3: ['hall', 'study', 'tower', 'bell3', 'lamp', 'vessa', 'lioren', 'brannoch', 'nadira', 'ezren'], 4: ['gardendawn', 'stairs', 'archive', 'hall', 'cell', 'eastroad', 'vessa', 'lioren', 'brannoch', 'nadira', 'ezren', 'wren', 'corin', 'osric'], 5: ['keepers', 'goldgate', 'guestroom', 'stables', 'lioren2', 'seravine', 'wren', 'nadira'], 6: SHOTS.map(n => 'a6_' + n) };
  const all = (no, step) => { let got = 0; const L = [...names[no].map(n => load(n)), ...(no === 1 ? [globe()] : [])]; return Promise.all(L.map(p => p.then(() => step?.(++got / L.length)))).then(() => { for (const n of ['ardan', 'orivane', 'vessa', 'lioren', 'brannoch', 'nadira', 'ezren', 'wren', 'corin', 'osric', 'lioren2', 'seravine']) if (IMG[n]) IMG[n + 'D'] ||= tiny(IMG[n].width, IMG[n].height, (x, e) => { x.drawImage(IMG[n], 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(14,16,62,.5)'; x.fillRect(0, 0, e.width, e.height); }); }); };
  function mount(el, p) { root = el; cv = document.createElement('canvas'); cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true'); c = cv.getContext('2d'); size(); place = p; was = null; pT = 0; fx = ''; for (const k in Z) Z[k] = 0; Object.assign(G, Z); last = performance.now(); return ++run; }
  return {
    title(el) { act = 1; LINES = SCENES[1]; i = -1; const me = mount(el, 'a1_01'); Promise.all([load('a1_01')]).then(() => { if (me !== run || !el.isConnected) return; el.querySelector('.bg').after(cv); frame(performance.now(), me); all(1).catch(() => { }); }).catch(() => { }); },
    play(no, cb) {
      app.innerHTML = `<section class="screen csx"><p id="ld" role="status">Loading the scene</p><div id="bar" hidden><button id="log">Log</button><button id="auto" aria-pressed="true">Auto</button><button id="skip">Skip</button>${music.btn()}</div><button id="talk" hidden><span class="cwho" id="who"></span><span id="line" aria-live="polite"></span><i id="more"></i></button><div id="list" role="dialog" aria-label="Dialogue so far" hidden><button id="shut">Close</button><div id="past"></div></div></section>`;
      act = no; LINES = SCENES[no]; done = cb; const V = VOICE[no]; tape = null; at = V?.at; auto = true; const me = mount(app.firstElementChild, Array.isArray(SLIDE[no]) ? SLIDE[no][0] : no === 1 ? 'title' : LINES[0][2]);
      const show6 = !!SLIDE[no]; if (show6) { $('log').remove(); $('auto').remove(); $('skip').remove(); $('talk').disabled = true; $('talk').classList.add('slide'); } else { $('talk').onclick = next; cv.onclick = next; $('skip').onclick = end; } if (!show6) $('log').onclick = () => log(true); $('shut').onclick = () => log(false);
      if (!show6) $('auto').onclick = () => { auto = !auto; $('auto').setAttribute('aria-pressed', auto); rest(); };
      const sound = V ? Promise.race([loadVoice(V), new Promise(r => setTimeout(r, 15000, null))]).then(b => { tape = b; }) : 0;
      all(no, k => { if (me === run && $('ld')) $('ld').textContent = `Loading the scene ${Math.round(k * 100)}%`; }).then(() => { if (me === run && $('ld') && V) $('ld').textContent = 'Loading the voices'; return sound; }).then(() => { if (me !== run || !root.isConnected) return; $('ld').remove(); root.prepend(cv); $('talk').hidden = $('bar').hidden = false; ring2(me); frame(performance.now(), me); say(0); $('talk').focus({ preventScroll: true }); }, () => { if (me !== run) return; $('ld').innerHTML = 'A picture did not load. Check your connection. <button id="rl">Try again</button> <button id="lv">Main menu</button>'; $('rl').onclick = () => this.play(no, cb); $('lv').onclick = home; });
    },
    next, end, jump: n => { say(n); full(); Object.assign(Z, G); }, frame, get at() { return i; }
  };
})();
