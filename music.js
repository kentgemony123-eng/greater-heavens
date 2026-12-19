// The score. Every piece is an arrangement of one melody, the theme of House Ermandor.
// Recorded instruments: VSCO 2 Community Edition and VCSL by Versilian Studios (CC0, public domain).
const music = (() => {
  const LEN = { theme: 126.3158, manor: 64.2857, crypt: 91.0345, sorrow: 101.8182, road: 91.9149, court: 90.8108, battle: 65.7534, boss: 66.8354, dawn: 108, win: 0, fall: 0 };
  // Where the mood turns in the story, in order: node type, what it starts with, piece
  const CUES = [['act', 1, 'theme'], ['cut', 'cup', 'crypt'], ['cut', 'blade', 'theme'], ['bg', 'crypt', 'crypt', -1], ['say', 'A Heavenly Pillar. It is our gift', 'theme'], ['bg', 'hall', 'manor'], ['say', 'Nothing moves.', 'crypt'], ['say', 'the tea falls into the cup', 'manor'], ['say', 'So you tell them.', 'crypt'], ['say', 'you are standing there again', 'sorrow'], ['bg', 'gate', 'court'], ['say', 'Voss runs away.', 'road'], ['say', '{N}, look at this book', 'sorrow'],
    ['act', 2, 'theme'], ['bg', 'lowmere', 'road'], ['say', 'Rowan admires the hoop', 'sorrow'], ['bg', 'chapel', 'crypt'], ['say', 'a statue of a god with no face', 'sorrow'], ['say', 'I\'m sorry to interrupt', 'court'], ['say', 'All right, all right!', 'sorrow'], ['say', 'But we are going to open it', 'theme'], ['bg', 'hall', 'court'], ['say', 'You can break my nose', 'sorrow'], ['bg', 'starwell', 'crypt'], ['cut', 'mother', 'sorrow'], ['give', 'dawnfall', 'theme'],
    ['act', 3, 'theme'], ['bg', 'hall', 'crypt'], ['cut', 'coffin', 'sorrow'], ['bg', 'court', 'court'], ['cut', 'fall', 'sorrow'], ['say', 'Is that you, making all that noise', 'theme'], ['cut', 'pay', 'dawn'], ['cut', 'sky', 'crypt'], ['say', 'It worked! {T}, it worked', 'sorrow'], ['bg', 'hall', 'manor']].filter(c => c[3] !== -1);
  let MOOD = null, left = CUES.length;
  const moods = () => { if (MOOD) return MOOD; let k = 0, m = 'theme'; MOOD = STORY.map(n => { const c = CUES[k]; if (c && n[0] === c[0] && (n[0] === 'say' ? n[2].includes(c[1]) : n[1] === c[1])) { m = c[2]; k++; } return m; }); left = CUES.length - k; return MOOD; };
  const BOSS = ['mourner', 'malrec', 'malrec2'], PAD = .2, bytes = {}, buf = new Map(), pos = {};
  let want = null, now = null, bus = null, timer = 0, plain = null;
  const level = () => SET.mon && SET.music ? (SET.music / 100) ** 1.5 * .8 : 0;
  const get = n => bytes[n] ||= fetch(new URL(`music/${n}.mp3`, document.baseURI)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete bytes[n]; throw e; });
  async function load(n) {
    if (buf.has(n)) { const b = buf.get(n); buf.delete(n); buf.set(n, b); return b; }
    const b = await AC.decodeAudioData((await get(n)).slice(0)); buf.set(n, b);
    for (const k of buf.keys()) if (buf.size > 3 && k !== n && k !== now?.n) buf.delete(k); return b; // long pieces are large once unpacked
  }
  function stop(t) {
    if (!now) return; const o = now; now = null; const c = AC.currentTime; if (LEN[o.n]) pos[o.n] = [(o.at + c - o.t0) % LEN[o.n], Date.now()];
    o.g.gain.cancelScheduledValues(c); o.g.gain.setTargetAtTime(0, c, t / 3); o.s.stop(c + t * 1.8);
  }
  async function begin(n) {
    if (!bus) { bus = AC.createGain(); bus.connect(AC.destination); } bus.gain.value = level();
    let b; try { b = await load(n); } catch (e) { return fallback(n); } if (want !== n || now?.n === n) return;
    const L = LEN[n], hard = n === 'battle' || n === 'boss' || !L; stop(hard ? .45 : 1.8); const s = AC.createBufferSource(), g = AC.createGain(), c = AC.currentTime; s.buffer = b; s.connect(g).connect(bus);
    const p = pos[n], at = L && !hard && p && Date.now() - p[1] < 12e4 ? p[0] : 0; if (L) { s.loop = true; s.loopStart = PAD / 2; s.loopEnd = PAD / 2 + L; }
    g.gain.setValueAtTime(hard ? 1 : 0, c); if (!hard) g.gain.linearRampToValueAtTime(1, c + (at ? 2 : .9)); s.start(c, L ? PAD * .9 + at : 0); now = { n, s, g, t0: c, at };
  }
  function fallback(n) { // if the page may not read the file directly, let the browser play it
    if (want !== n) return; if (plain) plain.pause(); plain = new Audio(new URL(`music/${n}.mp3`, document.baseURI)); plain.loop = !!LEN[n]; plain.volume = Math.min(1, level()); plain.play().catch(() => { });
  }
  const ready = () => AC && AC.state === 'running';
  function play(n) { if (!SPEED) return; clearTimeout(timer); if (want === n && (now?.n === n || !ready())) return; want = n; if (ready() && level()) begin(n); }
  function wake() { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } const on = () => { if (ready() && want && level() && now?.n !== want) begin(want); }; AC.state === 'running' ? on() : AC.resume().then(on, () => { }); }
  for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, () => { if (!ready() || !now) wake(); }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); if (plain) document.hidden ? plain.pause() : plain.play().catch(() => { }); });
  const paint = () => document.querySelectorAll('[data-mus]').forEach(b => { b.setAttribute('aria-pressed', !!level()); b.title = level() ? 'Turn music off' : 'Turn music on'; });
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-mus]'); if (!b) return; e.stopPropagation(); if (level()) SET.mon = 0; else { SET.mon = 1; SET.music ||= 60; } set(); }, true);
  function set() { keepSet(); const v = level(); if (bus) bus.gain.setTargetAtTime(v, AC.currentTime, .12); if (plain) { plain.volume = Math.min(1, v); v ? plain.play().catch(() => { }) : plain.pause(); } if (v && want && now?.n !== want) wake(); paint(); }
  return {
    play, set, wake, moods, get unused() { moods(); return left; }, get state() { return { want, now: now?.n, level: level(), ac: AC?.state, held: [...buf.keys()], plain: !!plain }; },
    scene(i) { if (!SPEED) return; const M = moods(); play(M[i] || 'theme'); for (let k = i; k < Math.min(i + 14, STORY.length); k++) { const n = STORY[k], x = n[0] === 'battle' ? (BOSS.includes(n[1]) ? 'boss' : 'battle') : M[k]; if (x !== want && ready() && level()) { get(x).catch(() => { }); break; } } }, // fetch the next piece early
    battle: id => play(BOSS.includes(id) ? 'boss' : 'battle'),
    sting(n, then, ms) { if (!SPEED) return; play(n); timer = setTimeout(() => { if (want === n) play(then); }, ms); },
    btn: () => `<button class="mus" data-mus aria-label="Music" aria-pressed="${!!level()}" title="${level() ? 'Turn music off' : 'Turn music on'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.700" fill="currentColor"/><circle cx="17.500" cy="16" r="2.700" fill="currentColor"/><path class="x" d="M3 3l18 18" stroke-width="2.400"/></svg></button>`
  };
})();
