// Chapter pages, battle stages, the Gloam Rift and the character draw.

/* account level */
const TIER = { 1: 4, 2: 8, 3: 99 }, tier = s => { const l = acc(s).l; return l >= 8 ? 3 : l >= 4 ? 2 : 1; }; // opens higher levels and better equipment
const needFor = l => 80 + 20 * l, accAt = xp => { let l = 1; while (l < 99 && xp >= needFor(l)) xp -= needFor(l++); return { l, have: xp, need: needFor(l) }; };
const acc = s => accAt(s?.xp || 0);
function grow(s) { // called on every save: pays out for new account levels
  const l = acc(s).l, n = l - (s.al || 1), t = s.act, open = Object.keys(ACTS).filter(k => ACTS[k].need > (s.al || 1) && ACTS[k].need <= l && !seenCut(s, k) && seenCut(s, k - 1)); s.act = tier(s); if (n <= 0) return; s.al = l; s.gold += 40 * n; s.light += 40 * n; s.writ += n; if (!SPEED) return;
  document.querySelector('.lvup')?.remove(); const d = document.createElement('div'); d.className = 'lvup'; d.setAttribute('role', 'status'); d.innerHTML = `<b>Account level ${l}</b><span>+${40 * n} Gilt Crowns, +${40 * n} Hourlight, +${n} Faded ${n > 1 ? 'Writs' : 'Writ'}</span>${s.act > t ? '<span>New equipment is in the Shop, and characters can reach a higher level</span>' : ''}${open.map(k => `<span><b>Act ${k} is now open</b></span>`).join('')}`; document.body.append(d); setTimeout(() => d.remove(), 4200);
}
const accBar = s => { const a = acc(s), p = a.have / a.need * 100; return `<div class="accb"><b>Account level ${a.l}</b><span>${a.have} of ${a.need} XP</span><div class="track" role="img" aria-label="${a.have} of ${a.need} account XP"><i style="left:${Math.max(2, Math.min(98, p))}%"></i><u style="width:${p}%"></u></div></div>`; };

/* what comes next */
const STAGES = Object.keys(FIGHTS).filter(k => FIGHTS[k].st), seenCut = (s, n) => !!s?.cs.includes(String(n));
const actOf = k => FIGHTS[k].act || 1, inAct = n => STAGES.filter(k => actOf(k) === n), LIVE = Object.keys(ACTS).map(Number).filter(n => !ACTS[n].soon);
const stageOpen = (s, k) => { const L = inAct(actOf(k)), i = L.indexOf(k); return seenCut(s, actOf(k)) && (!i || s.st.includes(L[i - 1]) || s.st.includes(k)); };
const nextStage = s => STAGES.find(k => !s.st.includes(k) && stageOpen(s, k)), riftOpen = s => s.st.includes('s3');
const actOpen = (s, n) => LIVE.includes(n) && (seenCut(s, n) || (n === 1 || seenCut(s, n - 1)) && acc(s).l >= ACTS[n].need);
const newAct = s => LIVE.find(n => !seenCut(s, n) && actOpen(s, n)), lockedAct = s => LIVE.find(n => !seenCut(s, n) && !actOpen(s, n)), actNow = s => newAct(s) || Math.max(1, ...LIVE.filter(n => seenCut(s, n)));
function goalOf(s) {
  const n = s ? newAct(s) : 1; if (n === 1) return 'The first hero has died, and the Creator is waiting for him.'; if (n) return `Act ${n} is open.`;
  const k = nextStage(s), q = lockedAct(s); if (k) return `Next battle: stage ${FIGHTS[k].st}, ${FIGHTS[k].n}.`;
  return q ? `Act ${q} opens at account level ${ACTS[q].need}. Battles give XP.` : s.rift < RIFT ? `Next battle: floor ${s.rift + 1} of the Gloam Rift.` : 'You have cleared every battle. A secret battle is coming next.';
}
const GICON = { story: '<path d="M12 6c-2-2-5-2.500-9-2.500v15c4 0 7 .5 9 2.500 2-2 5-2.500 9-2.500v-15c-4 0-7 .5-9 2.500zM12 6v15"/>', battle: '<path d="M4 3l11 11M20 3L9 14M3 17l4 4M21 17l-4 4M6 15l3 3M18 15l-3 3"/>', draw: '<path d="M12 2l2.600 6.400L21 11l-6.400 2.600L12 20l-2.600-6.400L3 11l6.400-2.600z"/><path d="M19 17v4M17 19h4"/>', shop: '<path d="M4 9h16v12H4zM3 9l2-6h14l2 6M10 21v-6h4v6"/>' };
const gicon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${GICON[k]}</svg>`;
function homeGrid(s) {
  const n = s ? newAct(s) : 1, q = s && lockedAct(s), k = s && nextStage(s), c = seenCut(s, 1), lead = n ? 'story' : 'battle', b = (k, t, d, n) => `<button class="qb ${k === lead ? 'lead1' : ''}" data-nav="${k}">${gicon(k)}<span><b>${t}</b><small>${d}</small></span>${n ? `<span class="bdg">${n}</span>` : ''}</button>`;
  return `<div class="qgrid">${b('story', 'Story', n ? `Begin Act ${n}` : q ? `Act ${q} at level ${ACTS[q].need}` : `Act ${actNow(s)} complete`)}${b('battle', 'Battle', !c ? 'Opens after Act 1' : k ? `Stage ${FIGHTS[k].st}` : `Rift floor ${Math.min(RIFT, s.rift + 1)}`)}${b('draw', 'Draw', s ? `${s.writ} Faded ${s.writ === 1 ? 'Writ' : 'Writs'}` : 'New characters', s?.writ >= 10 ? Math.floor(s.writ / 10) * 10 : 0)}${b('shop', 'Shop', 'Weapons and items')}</div>`;
}

/* story */
function playCut(n) {
  S = heir(); if (!actOpen(S, n)) return; document.querySelector('.lvup')?.remove(); const firstTime = !seenCut(S, n);
  CUT.play(n, () => { if (firstTime) { S.cs.push(String(n)); S.writ += 10; S.xp += 40; save(); cloud(1); } afterCut(n, firstTime); });
}
function afterCut(n, fresh1) {
  hub('home'); snd('heal');
  const d = modal(`<h2>Act ${n} complete</h2>${fresh1 ? `<p class="gain big5"><span>${coin('writ')}10</span><span class="xpt">40 XP</span></p><p>${ACTS[n].after} You also received 10 Faded Writs.</p>` : '<p>What would you like to do next?</p>'}<div class="row after">${[['battle', 'Battle'], ['draw', 'Draw'], ['shop', 'Shop']].map(([k, t], i) => `<button class="${i ? '' : 'main'}" data-to="${k}">${t}</button>`).join('')}</div>`);
  d.querySelectorAll('[data-to]').forEach(b => b.onclick = () => hub(b.dataset.to));
}
function storyPage(s) {
  const row = n => {
    const A = ACTS[n], c = seenCut(s, n), o = n === 1 || !!s && actOpen(s, n), before = seenCut(s, n - 1);
    return `<div class="ctc ${o ? '' : 'far'} ${A.soon ? 'soon' : ''}"><div class="pic">${artBg(A.bg)}${A.who ? `<img class="who2" src="${A.who[0]}" alt=""><img class="who1 ${A.flip ? 'fl' : ''}" src="${A.who[1]}" alt="">` : ''}${o || A.soon ? '' : '<span class="lck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2.500"/></svg></span>'}</div><div class="tx"><p class="goldt">${A.label || `Act ${n}`}${c ? ', complete' : ''}</p><h3>${A.t}</h3><p>${A.d}</p>${A.soon ? '' : o ? `<div class="row"><button class="${c ? '' : 'main'}" data-cut="${n}">${c ? 'Play again' : `Begin Act ${n}`}</button>${!c ? `<span class="gain"><span>${coin('writ')}10</span><span class="xpt">40 XP</span></span>` : n === actNow(s) ? '<button class="main" data-nav="battle">Go to battle</button>' : ''}</div>` : `<p class="need">${before ? '' : `Complete Act ${n - 1} first. `}Opens at account level ${A.need}.</p>${before ? `${accBar(s)}<div class="row"><button data-nav="battle">Earn XP in battle</button></div>` : ''}`}</div></div>`;
  };
  return `<div class="topline"><h2 class="ttl">Story</h2></div><p class="lead">Chapter I: The Errant Among Us</p><div class="cuts">${Object.keys(ACTS).map(n => row(+n)).join('')}</div>`;
}

/* battles */
function battlePage(s) {
  const pay = (F, first1) => `<p class="gain">${[['light', F.light], ['iron', F.iron], ['gold', F.gold]].map(([k, v]) => `<span title="${CUR[k]}">${coin(k)}${first1 ? v : Math.max(1, Math.round(v * .6))}</span>`).join('')}${first1 ? `<span title="Faded Writs, first clear only">${coin('writ')}${F.writ}</span>` : ''}</p>`;
  const foe = F => { const f = F.f[F.f.length - 1], id = FOES[f].c || f; return `<span class="foeart f-${id} ${FLIP.includes(id) ? 'flip' : ''}">${artChar(id)}</span>`; };
  const f = Math.min(RIFT, s.rift + 1), R = FIGHTS['r' + f], top = s.rift >= RIFT;
  return `<div class="topline"><h2 class="ttl">Battle</h2>${purse()}</div><div class="row pty"><span class="goldt">Your party</span>${s.party.map(h => `<button class="pt" data-nav="characters" aria-label="${esc(first(h))}, level ${level(h)}">${dia(artChar(h, FACE))}<span>${esc(first(h))}<small>Level ${level(h)}</small></span></button>`).join('')}${s.party.length < 3 && POOL4.some(h => !s.own.includes(h)) ? `<button data-nav="draw">Draw a companion</button>` : ''}</div>
${LIVE.slice().sort((a, b) => seenCut(s, b) - seenCut(s, a) || (seenCut(s, a) ? b - a : a - b)).map(n => `${head(`Act ${n} stages`)}<div class="wares pat">${inAct(n).map((k, i, L) => { const F = FIGHTS[k], o = stageOpen(s, k), done = s.st.includes(k); return `<div class="ware stg ${o ? '' : 'far'}"><div class="stbg">${artBg(F.bg)}${foe(F)}</div><p class="goldt">Stage ${F.st}${done ? ', cleared' : ''}</p><h3>${F.n}</h3><p>${o ? F.d : seenCut(s, n) ? `Clear stage ${FIGHTS[L[i - 1]].st} first.` : `Complete Act ${n} first.`}</p>${o ? pay(F, !done) + `<button class="${done ? '' : 'main'}" data-fight="${k}">${done ? 'Fight again' : 'Fight'}</button>` : ''}</div>`; }).join('')}</div>`).join('')}
${head('The Gloam Rift')}<div class="rift ${riftOpen(s) ? '' : 'far'}"><div class="stbg">${artBg('gloam')}${foe(R)}</div><div class="tx"><h3>${top ? 'Every floor is cleared' : `Floor ${f} of ${RIFT}`}</h3><p>A wound in the air below Sylvarenne. The enemies are stronger on every floor, and every fifth floor has a boss.</p>${riftOpen(s) ? pay(R, !top) + `<div class="row"><button class="main" data-fight="r${f}">${top ? 'Fight floor 20 again' : `Enter floor ${f}`}</button>${s.rift ? `<button data-fight="r${s.rift}">Repeat floor ${s.rift}</button>` : ''}</div>` : '<p class="goldt">Opens after stage 1-3</p>'}</div></div>`;
}

/* the character draw */
const POOL4 = Object.keys(CHARS).filter(h => CHARS[h].star === 4), PEAK = 'ardan', POOL5 = s => Object.keys(CHARS).filter(h => CHARS[h].star === 5 && (!CHARS[h].after || s.st.includes(CHARS[h].after) || s.own.includes(h))), SOON5 = s => Object.keys(CHARS).filter(h => CHARS[h].star === 5 && !POOL5(s).includes(h)), HERO = POOL4.length ? DRAW.hero : 0; // the 4-star tier opens as soon as a character with star: 4 exists
const GOODS = [[['light', 60], 'Hourlight'], [['light', 90], 'Hourlight'], [['iron', 2], 'Star Iron'], [['iron', 3], 'Star Iron'], [['gold', 50], 'Gilt Crowns'], [['item', 'elixir'], ''], [['item', 'starwater'], ''], [['item', 'phial'], '']];
function pull1(s) { // one draw. Changes the save and says what came out
  s.pity++; s.peak++; const x = Math.random(); let h = null;
  if (s.peak >= DRAW.peak || x < DRAW.first) h = pick(POOL5(s).some(k => !s.own.includes(k)) ? POOL5(s).filter(k => !s.own.includes(k)) : POOL5(s)); else if (POOL4.length && (s.pity >= DRAW.pity || x < DRAW.first + HERO)) { const fresh1 = POOL4.filter(k => !s.own.includes(k)); h = fresh1.length && s.own.length < 3 ? pick(fresh1) : pick(POOL4); } // the first two companions are never repeats
  if (h) {
    s.pity = 0; const star = CHARS[h].star; if (star === 5) s.peak = 0;
    if (!s.own.includes(h)) { s.own.push(h); s.lv[h] ||= 1; if (s.party.length < 3) s.party.push(h); return { k: 'char', id: h, star, n: CHARS[h].n, t: 'New character' }; }
    if ((s.echo[h] || 0) < DRAW.echo) { s.echo[h] = (s.echo[h] || 0) + 1; return { k: 'char', id: h, star, n: CHARS[h].n, t: `Echo ${s.echo[h]}: stronger` }; }
    s.iron += 15; return { k: 'char', id: h, star, n: CHARS[h].n, t: '+15 Star Iron' };
  }
  if (x < DRAW.first + HERO + DRAW.gear) {
    const L = Object.keys(EQ).filter(k => k !== 'rust' && s.own.some(h => canUse(k, h))), id = pick(L), had = s.weapons.includes(id) || s.gear.includes(id); if (had) s.gold += 60; else (GEAR[id] ? s.gear : s.weapons).push(id);
    return { k: 'item', id, star: 3, n: EQ[id].n, t: had ? 'Owned: +60 Gilt Crowns' : GEAR[id] ? WEAR[GEAR[id].t] : `${CLASSES[WEAPONS[id].c].n} weapon` };
  }
  const [[k, v], n] = pick(GOODS); if (k === 'item') { s.items[v]++; return { k: 'item', id: v, star: 2, n: ITEMS[v].n, t: 'Item' }; } s[k] += v; return { k: 'item', id: 'cur_' + k, star: 2, n, t: `+${v}` };
}
const WRIT = 120, writCard = () => `<div class="ware"><span class="glow">${artIcon('cur_writ')}</span><h3>Faded Writ</h3><p>Use it once in the Draw.<br><b>${S.writ} held</b></p><button data-writ ${S.gold >= WRIT ? '' : 'disabled'} aria-label="Buy a Faded Writ for ${WRIT} Gilt Crowns">${coin('gold')}${WRIT}</button></div>`;
function drawPage(s) {
  const pc = v => `${+(v * 100).toFixed(1)}%`;
  return `<div class="topline"><h2 class="ttl">Draw</h2>${purse()}</div><div class="bnr"><div class="fig">${RING()}<img src="${ART.ardan}" alt="Ardan Veyr"></div><div class="tx"><p class="goldt"><span class="stars">★★★★★</span> Knight</p><h2>Ardan Veyr</h2><p class="lead">Memory of the First Hero</p><p>${CHARS.ardan.bio}</p>${POOL4.length ? `<div class="duo">${[...POOL5(s).filter(h => h !== PEAK), ...POOL4].map(h => `<div>${dia(artChar(h, FACE))}<span><b>${first(h)}</b>${CHARS[h].star} stars, ${CLASSES[CLASS[h]].n}</span></div>`).join('')}${SOON5(s).map(h => `<div class="wait">${dia(artChar(h, FACE))}<span><b>${first(h)}</b>Joins after the secret battle</span></div>`).join('')}</div>` : `<p><b>Echo ${s.echo[PEAK] || 0} of ${DRAW.echo}.</b> Each Echo gives him 1 more damage and 4 more health.</p>`}
<div class="row big2"><button data-pull="1" ${s.writ >= 1 ? '' : 'disabled'}>Draw 1<small>${coin('writ')}1</small></button><button class="main" data-pull="10" ${s.writ >= 10 ? '' : 'disabled'}>Draw 10<small>${coin('writ')}10</small></button></div>
<p>${POOL4.length ? `A character is certain within <b>${DRAW.pity - s.pity}</b>. ` : ''}${POOL5(s).length > 1 ? 'A 5-star character' : 'An Echo of Ardan'} is certain within <b>${DRAW.peak - s.peak}</b> ${DRAW.peak - s.peak === 1 ? 'draw' : 'draws'}.</p>${POOL4.length ? '' : '<p class="dim">New heroes will join the draw when their paintings are ready.</p>'}${s.writ < 10 ? `<p class="dim">Get Faded Writs from first clears, account levels, the Rift and the Shop.</p>` : ''}<button class="plain" data-odds>Chances</button></div></div>`;
}
function odds() {
  const p = v => `${+(v * 100).toFixed(1)}%`, names = POOL4.map(first).join(', '); modal(`<h2>Chances</h2><p><b>Ardan Veyr, 5 stars:</b> ${p(DRAW.first)} for each draw, and certain by draw ${DRAW.peak}. Every account already has him, so drawing him gives an Echo, which makes him stronger, up to ${DRAW.echo} times. After that you get 15 Star Iron.</p>${POOL5(S).length > 1 ? `<p><b>${POOL5(S).filter(h => h !== PEAK).map(first).join(', ')}, 5 stars:</b> shares the 5-star chance with Ardan. Your first 5-star draw is always one you do not have yet.</p>` : ''}${names ? `<p><b>${names}, 4 stars:</b> ${p(HERO)} for each draw, shared equally. If ${DRAW.pity - 1} draws in a row give no character, the next one does.</p>` : ''}<p><b>Weapons and equipment:</b> ${p(DRAW.gear)}. Pieces you already own become 60 Gilt Crowns.</p><p><b>Items and materials:</b> ${p(1 - DRAW.first - HERO - DRAW.gear)}.</p><p>Faded Writs are earned in the game. Nothing here costs real money.</p><button class="main" data-x>Close</button>`);
}
async function draws(n) {
  if (S.writ < n) return; S.writ -= n; const out = Array.from({ length: n }, () => pull1(S)).sort((a, b) => b.star - a.star), top = out[0].star; save(); cloud(1);
  const col = { 5: '#ffcf6a', 4: '#b98cff', 3: '#7fc4ff', 2: '#cfe0ff' }[top], sc = document.createElement('div'); sc.className = 'pull'; sc.innerHTML = `${artBg('sky')}<button class="plain" id="psk">Skip</button>`; app.append(sc); let skip = 0; $('#psk', sc).onclick = () => { skip = 1; show(); };
  const show = () => { if (!sc.isConnected || sc.dataset.on) return; sc.dataset.on = 1; sc.innerHTML = `${artBg('sky')}<div class="res n${n}">${out.map((o, i) => `<div class="rc s${o.star} ${o.k}" style="--i:${i}"><div class="ph2 ${o.k === 'char' && FLIP.includes(o.id) && o.id !== 'ardan' ? 'flip' : ''}">${o.k === 'char' ? artChar(o.id) : artIcon(o.id)}</div><span class="stars">${'★'.repeat(o.star)}</span><b>${o.n}</b><small>${o.t}</small></div>`).join('')}</div><div class="row"><button class="main" id="pok">Continue</button>${S.writ >= n ? `<button id="pag">Draw ${n} again</button>` : ''}</div>`; snd(top >= 4 ? 'ult' : 'heal'); $('#pok', sc).onclick = () => hub('draw'); if ($('#pag', sc)) $('#pag', sc).onclick = () => { sc.remove(); draws(n); }; $('#pok', sc).focus({ preventScroll: true }); };
  if (calm) return show(); snd('stars'); const X = innerWidth, Y = innerHeight;
  shape(1.5, (t, g) => { const e = t ** 1.6, x = X * (1.1 - .6 * e), y = Y * (-.1 + .58 * e), w = 5 + 10 * e, q = g.createLinearGradient(x, y, x + X * .34, y - Y * .34); q.addColorStop(0, '#fff'); q.addColorStop(.12, col); q.addColorStop(1, col + '00'); g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + X * .34, y - Y * .34); g.stroke(); const r = 40 + 130 * e, h = g.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, '#fff'); h.addColorStop(.25, col); h.addColorStop(1, col + '00'); g.fillStyle = h; g.fillRect(x - r, y - r, r * 2, r * 2); if (Math.random() < .8) part(x, y, 3, { c: ['#fff', col], s: 130, k: 'star', m: 1, r: 3 }); }); go();
  await wait(1480); if (skip || !sc.isConnected) return; snd('pillar'); const cx1 = X / 2, cy1 = Y * .48; shape(.8, (t, g) => { g.globalAlpha = (1 - t) ** 1.5; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, X, Y); }); for (let i = 0; i < 3; i++) ring(cx1, cy1, 260 + i * 190, col); part(cx1, cy1, 90, { c: ['#fff', col], s: 900, k: 'star', r: 6, m: 1.3 }); go(); await wait(160); show();
}

function wireGod(page) {
  const on = (a, f) => app.querySelectorAll(`[data-${a}]`).forEach(b => b.onclick = () => f(b.dataset[a], b));
  on('cut', n => { snd('click'); playCut(+n); }); on('fight', k => { if (!S || (FIGHTS[k].rift ? !riftOpen(S) || FIGHTS[k].rift > S.rift + 1 : !stageOpen(S, k))) return; snd('shield'); battle(k, () => hub('battle')); });
  on('pull', n => draws(+n)); on('odds', odds);
}
