// Living main menu: the painted heir breathes and blinks, the room has light, dust and mist.
// Positions are fractions of each painting; eyes are in pixels of the 820 x 1230 character art.
const menuLife = (() => {
  const FIG = {
    sera: { head: [.18, .26, .64, .74], hair: [[.07, .62, .16, .4, 1], [.15, .36, .11, .16, .7], [.25, .22, .07, .12, .35], [.685, .24, .05, .09, .5], [.62, .14, .05, .07, .25]], cloth: [[.84, .94, .16, .2, .8], [.12, 1, .12, .1, .5], [.55, 1, .25, .12, .35]],
      stars: [[.811, .106, .075], [.749, .176, .06], [.884, .156, .05], [.931, .197, .04]], eyes: [[401, 144, 21, -.06, 5, 10], [470, 137, 18, -.16, 5, 9]], from: [.8, .12, .16, .12] },
    caelum: { head: [.3, .36, .7, .78], hair: [[.39, .13, .06, .08, .5], [.665, .13, .06, .09, .55], [.47, .03, .1, .03, .2]], cloth: [[.95, .72, .17, .34, 1], [.84, .9, .1, .16, .6], [.2, .97, .2, .14, .8]],
      stars: [], eyes: [[427, 124, 15.5, .22, 4, 6], [490, 135, 16, .2, 4, 6]], blade: [.02, .085, .275, .47], from: [.12, .25, .14, .3] }
  };
  const WARM = '255,176,92', SKYC = '120,214,255', LILAC = '196,120,255', SUN = '255,214,168', MOON = '190,214,255';
  const AIR = {
    crypt: { lamps: [[.36, .318], [.402, .288], [.412, .3], [.56, .318], [.6, .325]], lc: WARM, lr: .05, pool: [.655, .375, .14, .012], beams: [.13, -.08, .62, SUN], dust: SUN },
    hall: { lamps: [[.39, .525], [.407, .512], [.687, .535], [.703, .512], [.72, .495]], lc: WARM, lr: .045, beams: [.06, -.06, .72, '206,170,255'], dust: SUN },
    court: { lamps: [[.031, .262], [.206, .262], [.373, .262], [.631, .262], [.8, .262], [.973, .262]], lc: LILAC, lr: .07, beams: [.02, -.1, .5, LILAC], dust: LILAC },
    chapel: { lamps: [[.28, .046]], lc: MOON, lr: .1, slow: 1, beams: [.26, -.02, .5, MOON], dust: '170,255,214', sky: 1 },
    gate: { lamps: [[.636, .242]], lc: WARM, lr: .035, beams: [.1, -.06, .9, '255,170,110'], dust: '255,190,120', leaves: 1 },
    starwell: { lamps: [], lc: SKYC, lr: .05, pool: [.51, .47, .28, .05], beams: [.06, -.08, .6, SUN], dust: SKYC },
    heavens: { lamps: [], lc: WARM, lr: .05, beams: [.75, -.08, .5, SUN], dust: SUN, sky: 1 }
  };
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,M;uniform float t,blink;uniform vec4 H,E0,E1,B;uniform vec4 L;uniform vec3 S[4];
vec2 lid(vec2 px,vec4 e,vec2 h){float c=cos(e.w),s=sin(e.w);vec2 q=px-e.xy;q=vec2(c*q.x+s*q.y,c*q.y-s*q.x);float k=q.x/e.z;if(abs(k)>=1.)return px;float a=1.-k*k,u=-h.x*a+1.5*a,l=h.y*a,T=u-9.*a,m=mix(u,l,blink);if(q.y>T&&q.y<m){q.y=T+(q.y-T)*(u-T)/max(m-T,.001);return e.xy+vec2(c*q.x-s*q.y,c*q.y+s*q.x);}return px;}
void main(){vec2 u=v,d=vec2(0.);vec3 m=texture2D(M,u).rgb;float b=sin(t*1.25);
d.x+=m.r*(sin(t*1.25+u.y*9.)*.011+sin(t*.8+u.y*19.+1.)*.005);d.y+=m.r*sin(t*1.05+u.x*18.)*.003;
d.x+=m.g*(sin(t*.9+u.y*7.+u.x*8.)*.010);d.y+=m.g*sin(t*.75+u.x*10.)*.0045;
float w=smoothstep(.275,.19,u.y)*smoothstep(H.x,H.y,u.x)*smoothstep(H.w,H.z,u.x),an=sin(t*.43)*.011+sin(t*.27+1.)*.006;
d+=w*an*vec2(-(u.y-.25)*1.5,(u.x-.5)/1.5);
d.y+=smoothstep(.64,.28,u.y)*.0032*b;d.x-=(u.x-.5)*exp(-pow((u.y-.38)*7.,2.))*.008*b;
float g=0.;for(int i=0;i<4;i++){float f=float(i),o=S[i].z>0.?1.-smoothstep(.45,1.,length((u-S[i].xy)*vec2(1.,.75))/S[i].z):0.;d.y+=o*sin(t*1.15+f*1.7)*.007;g+=o*(.5+.5*sin(t*2.3+f*2.1))*(.6+.4*sin(t*5.1+f));}
u+=d;vec2 px=u*vec2(820.,1230.);if(blink>.001){px=lid(px,E0,L.xy);px=lid(px,E1,L.zw);u=px/vec2(820.,1230.);}
vec4 c=texture2D(A,u);if(c.a>.004){vec3 r=c.rgb/c.a;float gold=smoothstep(.4,.58,(r.r-r.b)/max(r.r,.01))*smoothstep(.5,.66,r.g/max(r.r,.01))*smoothstep(.2,.5,r.r);
float q=u.x*.7+u.y*1.4,sw=fract(t/6.5)*4.2-.7,bd=exp(-pow((q-sw)*6.,2.));
c.rgb+=c.a*(gold*bd*vec3(1.,.82,.46)*.95+gold*vec3(.12,.09,.03)*(.5+.5*sin(t*1.7+q*9.))+r*bd*.07);
if(B.z>0.){vec2 ab=B.zw-B.xy,ap=u-B.xy;float k=clamp(dot(ap,ab)/dot(ab,ab),0.,1.),ds=length((ap-ab*k)*vec2(1.,1.5)),bl=smoothstep(.04,.012,ds)*smoothstep(.0,.12,r.b-r.r+.06);float z=1.-fract(t/4.2)*1.9;c.rgb+=c.a*bl*(exp(-pow((k-z-.2)*7.,2.))*vec3(.65,.9,1.)*.9+vec3(.06,.13,.18)*(.5+.5*sin(t*2.)));}
c.rgb*=1.+.018*(sin(t*7.3)+sin(t*11.7+1.));c=min(c*(1.+g*.75),vec4(1.));c.rgb=min(c.rgb,vec3(c.a));}
gl_FragColor=c;}`;
  let gl, gc, pr, loc = {}, texs = {}, dead = 0;
  function glInit() {
    if (gl || dead) return gl; gc = document.createElement('canvas'); gl = gc.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl) { dead = 1; return null; }
    gc.addEventListener('webglcontextlost', () => { dead = 1; gl = null; texs = {}; });
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn('menu shader', gl.getShaderInfoLog(o)); dead = 1; } gl.attachShader(pr, o); };
    pr = gl.createProgram(); sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(pr); if (dead) return gl = null; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['A', 'M', 't', 'blink', 'H', 'E0', 'E1', 'B', 'L', 'S']) loc[n] = gl.getUniformLocation(pr, n); gl.uniform1i(loc.A, 0); gl.uniform1i(loc.M, 1); return gl;
  }
  const tex = (src, pre) => { const o = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]); return o; };
  function weights(F) { // soft map of what sways: red hair, green cloth
    const c = document.createElement('canvas'); c.width = 164; c.height = 246; const x = c.getContext('2d'); x.fillRect(0, 0, 164, 246); x.globalCompositeOperation = 'lighter';
    for (const [list, col] of [[F.hair, '255,0,0'], [F.cloth, '0,255,0']]) for (const [cx, cy, rx, ry, a] of list) { x.save(); x.translate(cx * 164, cy * 246); x.scale(rx * 164, ry * 246); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const k = i / 8; g.addColorStop(k, `rgba(${col},${a * (1 - k * k) ** 2})`); } x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }
    return c;
  }
  const blot = col => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.12, .72], [.35, .26], [.65, .06], [1, 0]].forEach(([k, a]) => g.addColorStop(k, `rgba(${col},${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; };
  const shaft = col => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64, 256), [r, g, b] = col.split(',').map(Number); for (let i = 0; i < 256; i++) for (let j = 0; j < 64; j++) { const w = .35 + .65 * i / 255, k = Math.abs(j / 31.5 - 1) / w, o = (i * 64 + j) * 4; im.data[o] = r; im.data[o + 1] = g; im.data[o + 2] = b; im.data[o + 3] = k < 1 ? 255 * (1 - k * k) ** 2 * (1 - i / 255) ** 1.3 * Math.min(1, i / 14) : 0; } x.putImageData(im, 0, 0); return c; };
  const glint = (x, px, py, r, a, col) => { x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.moveTo(px, py - r * 1.7); for (const [ax, ay] of [[r, 0], [0, r * 1.7], [-r, 0], [0, -r * 1.7]]) x.quadraticCurveTo(px, py, px + ax, py + ay); x.fill(); };
  const R = Math.random; let token = 0;

  function start(who, place) {
    const me = ++token, root = $('.p-home'); if (!root || calm) return; root.classList.add('live');
    AIR.lowmere = AIR.gate; const pg = $('.pg', root), hero = $('.hero-fig', root), bgi = $('.bg img', root), K = AIR[place] || AIR.crypt;
    const air = document.createElement('canvas'); air.className = 'air'; air.setAttribute('aria-hidden', 'true'); root.insertBefore(air, pg); const x = air.getContext('2d');
    const figs = []; let q = 1, W = 0, H = 0, mx = 0, my = 0, sx = 0, sy = 0, T0 = performance.now(), last = T0, acc = 0, cnt = 0;
    root.onpointermove = e => { if (e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; };
    const lamp = blot(K.lc), mote = blot(K.dust), mist = blot(SKYC), beam = shaft(K.beams[3]);
    const dust = Array.from({ length: innerWidth < 700 ? 34 : 70 }, () => ({ x: R(), y: R(), z: .25 + R() * R() * 1.2, p: R() * 7, s: .4 + R() }));
    const fog = K.pool ? Array.from({ length: 16 }, (_, i) => ({ l: i / 16, x: R() * 2 - 1, s: .7 + R() * .7 })) : [];
    const leaf = K.leaves ? Array.from({ length: 16 }, () => ({ x: R(), y: R(), r: R() * 7, s: .6 + R() * .8, p: R() * 7 })) : [];
    const twk = K.sky ? Array.from({ length: 22 }, () => ({ x: R(), y: R() * .2, p: R() * 7 })) : [];
    const size = () => { const r = root.getBoundingClientRect(); W = r.width; H = r.height; const k = Math.min(1, 1500 / W) * q; air.width = W * k; air.height = H * k; x.setTransform(k, 0, 0, k, 0, 0); for (const f of figs) fit(f); };
    const fit = f => { const h = Math.min(1230, f.box.clientHeight * Math.min(devicePixelRatio || 1, 1.5)) * q; f.cv.height = Math.max(2, h | 0); f.cv.width = Math.max(2, h * 2 / 3 | 0); };
    const ro = new ResizeObserver(size); ro.observe(root);
    hero.querySelectorAll('.ff').forEach((box, i) => { // swap each painting for its moving copy once it is ready
      const im = $('img', box), id = box.dataset.c, F = FIG[id]; if (!im || !F || MINE[id] || !glInit()) return;
      im.decode().then(() => { if (me !== token || !gl) return; try { texs[id] = texs[id] || [tex(im, true), tex(weights(F), false)]; } catch (e) { return; }
        const c = document.createElement('canvas'); c.className = 'lv'; c.setAttribute('aria-hidden', 'true'); const f = { cv: c, x: c.getContext('2d'), box, im, id, F, o: i * 2.3, nb: 1.5 + R() * 2, b: -1, sp: [] }; fit(f); box.append(c); drawFig(f, 0, 0); im.style.opacity = 0; figs.push(f); }).catch(() => { });
    });
    function drawFig(f, t, dt) {
      const w = f.cv.width, h = f.cv.height, F = f.F; if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; } gl.viewport(0, 0, w, h);
      if (t > f.nb && f.b < 0) f.b = 0; let bl = 0; if (f.b >= 0) { f.b += dt; const k = f.b / .24; bl = k < .35 ? k / .35 : k < .5 ? 1 : Math.max(0, 1 - (k - .5) / .5); if (k >= 1) { f.b = -1; f.nb = t + (R() < .18 ? .12 : 2.4 + R() * 4); bl = 0; } } if (f.shut != null) bl = f.shut;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texs[f.id][0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texs[f.id][1]); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(loc.t, t + f.o + 20); gl.uniform1f(loc.blink, bl); gl.uniform4fv(loc.H, F.head); const [a, b] = F.eyes; gl.uniform4f(loc.E0, a[0], a[1], a[2], a[3]); gl.uniform4f(loc.E1, b[0], b[1], b[2], b[3]); gl.uniform4f(loc.L, a[4], a[5], b[4], b[5]); gl.uniform4fv(loc.B, F.blade || [0, 0, 0, 0]);
      const s = new Float32Array(12); F.stars.forEach((v, i) => s.set(v, i * 3)); gl.uniform3fv(loc.S, s); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const c = f.x; c.globalCompositeOperation = 'copy'; c.globalAlpha = 1; c.drawImage(gc, 0, 0); c.globalCompositeOperation = 'lighter';
      if (f.sp.length < 14 && R() < dt * 4) { const [px, py, rx, ry] = F.from; let X = px + (R() * 2 - 1) * rx, Y = py + (R() * 2 - 1) * ry; if (F.blade) { const k = R(); X = F.blade[0] + (F.blade[2] - F.blade[0]) * k + .02; Y = F.blade[1] + (F.blade[3] - F.blade[1]) * k; } f.sp.push({ x: X, y: Y, l: 0, m: 1.6 + R() * 2, r: .004 + R() * .009, v: (R() - .5) * .02 }); }
      f.sp = f.sp.filter(p => (p.l += dt) < p.m); for (const p of f.sp) { p.y -= dt * .018; p.x += p.v * dt; const k = p.l / p.m; glint(c, p.x * w, p.y * h, p.r * w * (.7 + .3 * Math.sin(p.l * 9)), Math.sin(k * 3.14) * .9, k < .5 ? '#e9fbff' : '#8fd8ee'); }
    }
    function frame(now) {
      if (me !== token || !root.isConnected || calm) { ro.disconnect(); return; } requestAnimationFrame(frame);
      const raw = now - last; last = now; if (raw > 400) return; const dt = Math.min(.05, raw / 1000), t = (now - T0) / 1000;
      acc += raw; if (++cnt === 70) { if (acc / cnt > 48) { if (q > .5) { q -= .25; size(); } else if (figs.length) { for (const f of figs) { f.cv.remove(); f.im.style.opacity = ''; } figs.length = 0; } } acc = cnt = 0; }
      const ease = 1 - Math.exp(-dt * 3); sx += (mx + Math.sin(t * .23) * .35 - sx) * ease; sy += (my + Math.sin(t * .31) * .3 - sy) * ease;
      const bx = -sx * W * .008, by = -sy * H * .006; if (bgi) bgi.style.transform = `translate(${bx}px,${by}px) scale(1.04)`; hero.style.translate = `${(sx * 5).toFixed(2)}px ${(sy * 3).toFixed(2)}px`; for (const f of figs) f.box.style.translate = `${(sx * 9).toFixed(2)}px ${(sy * 4).toFixed(2)}px`;
      const s = Math.max(W / 1920, H / 1080) * 1.04, iw = 1920 * s, ih = 1080 * s, ox = (W - iw) / 2 + bx, oy = (H - ih) / 2 + by, X = u => ox + u * iw, Y = v => oy + v * ih;
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      const [ux, uy, an, ] = K.beams; for (let i = 0; i < 4; i++) { x.save(); x.translate(X(ux + i * .035), Y(uy)); x.rotate(-an + i * .05 + Math.sin(t * .13 + i * 2) * .035); x.globalAlpha = .13 + .09 * Math.sin(t * (.35 + i * .07) + i * 1.9); x.drawImage(beam, -iw * (.03 + i * .012), 0, iw * (.06 + i * .024), ih * 1.15); x.restore(); }
      K.lamps.forEach(([u, v], i) => { const n = K.slow ? .75 + .25 * Math.sin(t * .6) : .68 + .14 * Math.sin(t * 9.1 + i * 2.1) + .1 * Math.sin(t * 15.7 + i * 5) + .1 * Math.sin(t * 3.3 + i), r = K.lr * iw * (.85 + n * .3); x.globalAlpha = Math.max(0, n) * .62; x.drawImage(lamp, X(u) - r, Y(v) - r, r * 2, r * 2); });
      if (K.pool) { const [u, v, w, h] = K.pool, p = .5 + .5 * Math.sin(t * .9); x.globalAlpha = .22 + .2 * p; x.drawImage(mist, X(u - w * 1.35), Y(v) - ih * .13, iw * w * 2.7, ih * .26);
        for (const f of fog) { f.l += dt * .085 * f.s; if (f.l > 1) { f.l = 0; f.x = R() * 2 - 1; } const r = iw * (.03 + f.l * .05) * f.s; x.globalAlpha = Math.sin(f.l * 3.14) * .2; x.drawImage(mist, X(u + f.x * w) + Math.sin(t * .5 + f.x * 5) * 14 - r, Y(v) - f.l * ih * .2 - r * .8, r * 2, r * 1.6); }
        for (let i = 0; i < 7; i++) { const k = (t * .16 + i / 7) % 1, a = i * 2.4 + Math.floor(t * .16 + i / 7) * 1.7; glint(x, X(u + Math.sin(a) * w * .95), Y(v + Math.cos(a * 1.7) * h) - k * ih * .12, 2 + 3 * Math.sin(k * 3.14), Math.sin(k * 3.14) * .9, '#dff7ff'); } }
      for (const o of twk) glint(x, X(o.x), Y(o.y), 4, Math.max(0, Math.sin(t * 1.3 + o.p * 9)) ** 3 * .8, '#e6f2ff');
      for (const d of dust) { d.y -= dt * .012 * d.s * d.z; d.x += dt * .006 * Math.sin(t * .4 + d.p); if (d.y < -.03) { d.y = 1.03; d.x = R(); } const r = d.z * 5.5 + (d.z > 1 ? 12 : 0); x.globalAlpha = (.3 + .3 * Math.sin(t * 1.1 * d.s + d.p)) * (d.z > 1 ? .5 : 1); x.drawImage(mote, d.x * W - sx * 22 * d.z - r, d.y * H - sy * 12 * d.z - r, r * 2, r * 2); }
      if (leaf.length) { x.globalCompositeOperation = 'source-over'; for (const l of leaf) { l.y += dt * .05 * l.s; l.x += dt * (.02 + .03 * Math.sin(t * .8 + l.p)); l.r += dt * l.s; if (l.y > 1.05) { l.y = -.05; l.x = R() - .1; } x.save(); x.translate(l.x * W, l.y * H); x.rotate(l.r); x.scale(1, .35 + .6 * Math.abs(Math.sin(t * 1.4 + l.p))); x.globalAlpha = .85; x.fillStyle = l.s > 1 ? '#a3202c' : '#c4502a'; x.beginPath(); x.moveTo(-8, 0); x.quadraticCurveTo(0, -8, 9, 0); x.quadraticCurveTo(0, 8, -8, 0); x.fill(); x.restore(); } }
      if (gl) for (const f of figs) drawFig(f, t, dt); else if (figs.length) { for (const f of figs) { f.cv.remove(); f.im.style.opacity = ''; } figs.length = 0; }
    }
    size(); requestAnimationFrame(frame); start.figs = figs;
    const pb = $('.play', root); if (pb) pb.onpointerenter = () => { const [a, b, w, h] = mid(pb); part(a, b, 22, { c: GOLD, s: 60, g: -40, m: 1.3, r: 2.6, k: 'star', w, h }); go(); };
  }
  return Object.assign(start, {});
})();
