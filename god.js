// Chapter pages, battle stages, the Gloam Rift and the character draw.

/* account level */
const TIER = { 1: 4, 2: 8, 3: 99 }, tier = s => { const l = acc(s).l; return l >= 8 ? 3 : l >= 4 ? 2 : 1; }; // opens higher levels and better equipment
const needFor = l => 80 + 20 * l, accAt = xp => { let l = 1; while (l < 99 && xp >= needFor(l)) xp -= needFor(l++); return { l, have: xp, need: needFor(l) }; };
const acc = s => accAt(s?.xp || 0);
function grow(s) { // called on every save: pays out for new account levels
  const l = acc(s).l, n = l - (s.al || 1), t = s.act, open = Object.keys(ACTS).filter(k => ACTS[k].need > (s.al || 1) && ACTS[k].need <= l && !seenCut(s, k) && seenCut(s, k - 1)); s.act = tier(s); if (n <= 0) return; s.al = l; s.gold += 40 * n; s.light += 40 * n; s.writ += n; if (!SPEED) return;
  document.querySelector('.lvup')?.remove(); const d = document.createElement('div'); d.className = 'lvup'; d.setAttribute('role', 'status'); d.innerHTML = `<b>Account level ${l}</b><span>+${40 * n} Gilt Crowns, +${40 * n} Hourlight, +${n} Faded ${n > 1 ? 'Writs' : 'Writ'}</span>${s.act > t ? '<span>New equipment is in the Shop, and characters can reach a higher level</span>' : ''}${open.map(k => `<span><b>Act ${k} is now open</b></span>${+k === BAN.act ? `<span>${first(BAN.hero)}'s banner is in the Draw</span>` : ''}`).join('')}`; document.body.append(d); setTimeout(() => d.remove(), 4200);
}
const accBar = s => { const a = acc(s), p = a.have / a.need * 100; return `<div class="accb"><b>Account level ${a.l}</b><span>${a.have} of ${a.need} XP</span><div class="track" role="img" aria-label="${a.have} of ${a.need} account XP"><i style="left:${Math.max(2, Math.min(98, p))}%"></i><u style="width:${p}%"></u></div></div>`; };

/* what comes next */
const STAGES = Object.keys(FIGHTS).filter(k => FIGHTS[k].st), seenCut = (s, n) => !!s?.cs.includes(String(n));
const actOf = k => FIGHTS[k].act || 1, inAct = n => STAGES.filter(k => actOf(k) === n), LIVE = Object.keys(ACTS).map(Number).filter(n => !ACTS[n].soon);
const stageOpen = (s, k) => { const L = inAct(actOf(k)), i = L.indexOf(k); return seenCut(s, actOf(k)) && (!i || s.st.includes(L[i - 1]) || s.st.includes(k)); };
const nextStage = s => STAGES.find(k => !s.st.includes(k) && stageOpen(s, k)), riftOpen = s => s.st.includes('s3');
const actOpen = (s, n) => LIVE.includes(n) && (seenCut(s, n) || (n === 1 || seenCut(s, n - 1)) && acc(s).l >= ACTS[n].need);
const newAct = s => LIVE.find(n => !seenCut(s, n) && actOpen(s, n)), lockedAct = s => LIVE.find(n => !seenCut(s, n) && !actOpen(s, n)), actNow = s => newAct(s) || Math.max(1, ...LIVE.filter(n => seenCut(s, n)));
const secOpen = s => !!s && seenCut(s, SEC.after), secNew = s => secOpen(s) && !seenCut(s, SEC.key);
function goalOf(s) {
  const n = s ? newAct(s) : 1; if (n === 1) return 'The first hero has died, and the Creator is waiting for him.'; if (n) return `Act ${n} is open.`; if (secNew(s)) return 'A secret battle is waiting in the Story.';
  const k = nextStage(s), q = lockedAct(s); if (k) return `Next battle: stage ${FIGHTS[k].st}, ${FIGHTS[k].n}.`;
  return q ? `Act ${q} opens at account level ${ACTS[q].need}. Battles give XP.` : s.rift < RIFT ? `Next battle: floor ${s.rift + 1} of the Gloam Rift.` : `You have cleared every battle. Act ${Math.max(...LIVE) + 1} is coming next.`;
}
const GICON = { story: '<path d="M12 6c-2-2-5-2.500-9-2.500v15c4 0 7 .5 9 2.500 2-2 5-2.500 9-2.500v-15c-4 0-7 .5-9 2.500zM12 6v15"/>', battle: '<path d="M4 3l11 11M20 3L9 14M3 17l4 4M21 17l-4 4M6 15l3 3M18 15l-3 3"/>', draw: '<path d="M12 2l2.600 6.400L21 11l-6.400 2.600L12 20l-2.600-6.400L3 11l6.400-2.600z"/><path d="M19 17v4M17 19h4"/>', shop: '<path d="M4 9h16v12H4zM3 9l2-6h14l2 6M10 21v-6h4v6"/>' };
const gicon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${GICON[k]}</svg>`;
function homeGrid(s) {
  const n = s ? newAct(s) : 1, q = s && lockedAct(s), k = s && nextStage(s), c = seenCut(s, 1), lead = n || (s && secNew(s)) ? 'story' : 'battle', b = (k, t, d, n) => `<button class="qb ${k === lead ? 'lead1' : ''}" data-nav="${k}">${gicon(k)}<span><b>${t}</b><small>${d}</small></span>${n ? `<span class="bdg">${n}</span>` : ''}</button>`;
  return `<div class="qgrid">${b('story', 'Story', n ? `Begin Act ${n}` : s && secNew(s) ? 'Secret battle' : q ? `Act ${q} at level ${ACTS[q].need}` : `Act ${actNow(s)} complete`)}${b('battle', 'Battle', !c ? 'Opens after Act 1' : k ? `Stage ${FIGHTS[k].st}` : `Rift floor ${Math.min(RIFT, s.rift + 1)}`)}${b('draw', 'Draw', !s ? 'New characters' : banOpen(s) && !banHero(s) ? 'Lioren\'s banner is here' : `${s.writ} Faded ${s.writ === 1 ? 'Writ' : 'Writs'}`, s?.writ >= 10 ? Math.floor(s.writ / 10) * 10 : 0)}${b('shop', 'Shop', 'Weapons and items')}</div>`;
}

/* story */
function playCut(n) {
  S = heir(); if (!actOpen(S, n)) return; document.querySelector('.lvup')?.remove(); const firstTime = !seenCut(S, n);
  CUT.play(n, () => { if (firstTime) { S.cs.push(String(n)); S.writ += ACTW; S.aw = (S.aw || 0) + 1; S.xp += 40; save(); cloud(1); } afterCut(n, firstTime); });
}
function playSecret() {
  S = heir(); if (!secOpen(S)) return; document.querySelector('.lvup')?.remove(); const firstTime = secNew(S);
  DUEL.play(() => {
    if (firstTime) { S.cs.push(SEC.key); S.writ += SECRET; save(); cloud(1); } hub('home'); if (!firstTime) return; snd('heal');
    const d = modal(`<h2>${SEC.t}</h2><p class="gain big5"><span>${coin('writ')}${SECRET}</span></p><p>No one else knows what happened here. You received ${SECRET} Faded Writs.</p><div class="row after"><button class="main" data-to="draw">Draw</button><button data-to="battle">Battle</button><button data-x>Close</button></div>`); d.querySelectorAll('[data-to]').forEach(b => b.onclick = () => hub(b.dataset.to));
  });
}
function afterCut(n, fresh1) {
  hub('home'); snd('heal');
  const d = modal(`<h2>Act ${n} complete</h2>${fresh1 ? `<p class="gain big5"><span>${coin('writ')}${ACTW}</span><span class="xpt">40 XP</span></p><p>${ACTS[n].after} You also received ${ACTW} Faded Writs.</p>` : '<p>What would you like to do next?</p>'}<div class="row after">${[['battle', 'Battle'], ['draw', 'Draw'], ['shop', 'Shop']].map(([k, t], i) => `<button class="${i ? '' : 'main'}" data-to="${k}">${t}</button>`).join('')}</div>`);
  d.querySelectorAll('[data-to]').forEach(b => b.onclick = () => hub(b.dataset.to));
}
function storyPage(s) {
  const row = n => {
    const A = ACTS[n], c = seenCut(s, n), o = n === 1 || !!s && actOpen(s, n), before = seenCut(s, n - 1);
    return `<div class="ctc ${o ? '' : 'far'} ${A.soon ? 'soon' : ''}"><div class="pic">${artBg(A.bg)}${A.who ? `<img class="who2" src="${A.who[0]}" alt=""><img class="who1 ${A.flip ? 'fl' : ''}" src="${A.who[1]}" alt="">` : ''}${o || A.soon ? '' : '<span class="lck"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2.500"/></svg></span>'}</div><div class="tx"><p class="goldt">${A.label || `Act ${n}`}${c ? ', complete' : ''}</p><h3>${A.t}</h3><p>${A.d}</p>${A.soon ? '' : o ? `<div class="row"><button class="${c ? '' : 'main'}" data-cut="${n}">${c ? 'Play again' : `Begin Act ${n}`}</button>${!c ? `<span class="gain"><span>${coin('writ')}${ACTW}</span><span class="xpt">40 XP</span></span>` : n === actNow(s) ? '<button class="main" data-nav="battle">Go to battle</button>' : ''}</div>` : `<p class="need">${before ? '' : `Complete Act ${n - 1} first. `}Opens at account level ${A.need}.</p>${before ? `${accBar(s)}<div class="row"><button data-nav="battle">Earn XP in battle</button></div>` : ''}`}</div></div>`;
  };
  const so = secOpen(s), sn = so && secNew(s), secret = `<div class="ctc sec ${so ? '' : 'far'}"><div class="pic">${artBg(SEC.bg)}${so ? '' : '<span class="lck"><b>?</b></span>'}</div><div class="tx"><p class="goldt">Secret battle${so && !sn ? ', complete' : ''}</p><h3>${so ? SEC.t : '???'}</h3><p>${so ? SEC.d : 'Something is waiting in the dark.'}</p>${so ? `<div class="row"><button class="${sn ? 'main' : ''}" data-sec>${sn ? 'Watch the battle' : 'Watch again'}</button>${sn ? `<span class="gain"><span>${coin('writ')}${SECRET}</span></span>` : ''}</div>` : `<p class="need">Finish Act ${SEC.after} to open it. The reward is ${SECRET} Faded Writs.</p>`}</div></div>`;
  return `<div class="topline"><h2 class="ttl">Story</h2></div><p class="lead">Chapter I: The Errant Among Us</p><div class="cuts">${Object.keys(ACTS).map(n => row(+n) + (+n === SEC.after ? secret : '')).join('')}</div>`;
}

/* battles */
function battlePage(s) {
  const pay = (F, first1) => `<p class="gain">${[['light', F.light], ['iron', F.iron], ['gold', F.gold]].map(([k, v]) => `<span title="${CUR[k]}">${coin(k)}${first1 ? v : Math.max(1, Math.round(v * .6))}</span>`).join('')}${first1 ? `<span title="Faded Writs, first clear only">${coin('writ')}${F.writ}</span>` : ''}</p>`;
  const foe = F => { const f = F.f[F.f.length - 1], id = FOES[f].c || f; return `<span class="foeart f-${id} ${FLIP.includes(id) ? 'flip' : ''}">${artChar(id)}</span>`; };
  const f = Math.min(RIFT, s.rift + 1), R = FIGHTS['r' + f], top = s.rift >= RIFT;
  return `<div class="topline"><h2 class="ttl">Battle</h2>${purse()}</div><div class="row pty"><span class="goldt">Your party</span>${s.party.map(h => `<button class="pt" data-nav="characters" aria-label="${esc(first(h))}, level ${level(h)}">${dia(artChar(h, FACE))}<span>${esc(first(h))}<small>Level ${level(h)}</small></span></button>`).join('')}${s.party.length < 3 && pool4(s).some(h => !s.own.includes(h)) ? `<button data-nav="draw">Draw a companion</button>` : ''}</div>
${LIVE.slice().sort((a, b) => seenCut(s, b) - seenCut(s, a) || (seenCut(s, a) ? b - a : a - b)).map(n => `${head(`Act ${n} stages`)}<div class="wares pat">${inAct(n).map((k, i, L) => { const F = FIGHTS[k], o = stageOpen(s, k), done = s.st.includes(k); return `<div class="ware stg ${o ? '' : 'far'}"><div class="stbg">${artBg(F.bg)}${foe(F)}</div><p class="goldt">Stage ${F.st}${done ? ', cleared' : ''}</p><h3>${F.n}</h3><p>${o ? F.d : seenCut(s, n) ? `Clear stage ${FIGHTS[L[i - 1]].st} first.` : `Complete Act ${n} first.`}</p>${o ? pay(F, !done) + `<button class="${done ? '' : 'main'}" data-fight="${k}">${done ? 'Fight again' : 'Fight'}</button>` : ''}</div>`; }).join('')}</div>`).join('')}
${head('The Gloam Rift')}<div class="rift ${riftOpen(s) ? '' : 'far'}"><div class="stbg">${artBg('gloam')}${foe(R)}</div><div class="tx"><h3>${top ? 'Every floor is cleared' : `Floor ${f} of ${RIFT}`}</h3><p>A wound in the air below Sylvarenne. The enemies are stronger on every floor, and every fifth floor has a boss.</p>${riftOpen(s) ? pay(R, !top) + `<div class="row"><button class="main" data-fight="r${f}">${top ? 'Fight floor 20 again' : `Enter floor ${f}`}</button>${s.rift ? `<button data-fight="r${s.rift}">Repeat floor ${s.rift}</button>` : ''}</div>` : '<p class="goldt">Opens after stage 1-3</p>'}</div></div>`;
}

/* the character draw */
const POOL4 = Object.keys(CHARS).filter(h => CHARS[h].star === 4), pool4 = s => POOL4.filter(h => !CHARS[h].after || seenCut(s, CHARS[h].after)), PEAK = 'ardan', HERO = POOL4.length ? DRAW.hero : 0; // the 4-star tier opens as soon as a character with star: 4 exists
const GOODS = [[['light', 60], 'Hourlight'], [['light', 90], 'Hourlight'], [['iron', 2], 'Star Iron'], [['iron', 3], 'Star Iron'], [['gold', 50], 'Gilt Crowns'], [['item', 'elixir'], ''], [['item', 'starwater'], ''], [['item', 'phial'], '']];
function pull1(s) { // one draw. Changes the save and says what came out
  s.pity++; s.peak++; const x = Math.random(); let h = null;
  if (s.peak >= DRAW.peak || x < DRAW.first) h = PEAK; else if (POOL4.length && (s.pity >= DRAW.pity || x < DRAW.first + HERO)) { const P4 = pool4(s), fresh1 = P4.filter(k => !s.own.includes(k)); h = fresh1.length && s.own.length < 3 ? pick(fresh1) : pick(P4); } // the first two companions are never repeats
  if (h) { s.pity = 0; if (h === PEAK) s.peak = 0; return joinUp(s, h); }
  return x < DRAW.first + HERO + DRAW.gear ? gearPull(s) : goodPull(s);
}
function joinUp(s, h) { // a character: new, an Echo, or materials
  const o = { k: 'char', id: h, star: CHARS[h].star, n: CHARS[h].n };
  if (!s.own.includes(h)) { s.own.push(h); s.lv[h] ||= 1; if (s.party.length < 3) s.party.push(h); return { ...o, t: 'New character', new: 1 }; }
  if ((s.echo[h] || 0) < DRAW.echo) { s.echo[h] = (s.echo[h] || 0) + 1; return { ...o, t: `Echo ${s.echo[h]}: stronger` }; }
  s.iron += 15; return { ...o, t: '+15 Star Iron' };
}
function gearPull(s) {
  const id = pick(Object.keys(EQ).filter(k => k !== 'rust' && !EQ[k].event && s.own.some(h => canUse(k, h)))), had = s.weapons.includes(id) || s.gear.includes(id); if (had) s.gold += 60; else (GEAR[id] ? s.gear : s.weapons).push(id);
  return { k: 'item', id, star: 3, n: EQ[id].n, t: had ? 'Owned: +60 Gilt Crowns' : GEAR[id] ? WEAR[GEAR[id].t] : `${CLASSES[WEAPONS[id].c].n} weapon` };
}
function goodPull(s) { const [[k, v], n] = pick(GOODS); if (k === 'item') { s.items[v]++; return { k: 'item', id: v, star: 2, n: ITEMS[v].n, t: 'Item' }; } s[k] += v; return { k: 'item', id: 'cur_' + k, star: 2, n, t: `+${v}` }; }
const WRIT = 120, writCard = () => `<div class="ware"><span class="glow">${artIcon('cur_writ')}</span><h3>Faded Writ</h3><p>Use it once in the Draw.<br><b>${S.writ} held</b></p><button data-writ ${S.gold >= WRIT ? '' : 'disabled'} aria-label="Buy a Faded Writ for ${WRIT} Gilt Crowns">${coin('gold')}${WRIT}</button></div>`;
function drawPage(s) {
  const pc = v => `${+(v * 100).toFixed(1)}%`;
  const open = banOpen(s), bar = open ? `<div class="tabs2"><button data-tab2="ban" aria-pressed="${tab2 === 'ban'}">Lioren's banner</button><button data-tab2="std" aria-pressed="${tab2 !== 'ban'}">Normal draw</button></div>` : ''; if (open && tab2 === 'ban') return `<div class="topline"><h2 class="ttl">Draw</h2>${purse()}</div>${bar}${banPage(s)}`;
  return `<div class="topline"><h2 class="ttl">Draw</h2>${purse()}</div>${bar}<div class="bnr"><div class="fig">${RING()}<img src="${ART.ardan}" alt="Ardan Veyr"></div><div class="tx"><p class="goldt"><span class="stars">★★★★★</span> Knight</p><h2>Ardan Veyr</h2><p class="lead">Memory of the First Hero</p><p>${CHARS.ardan.bio}</p>${POOL4.length ? `<div class="duo">${pool4(s).map(h => `<div>${dia(artChar(h, FACE))}<span><b>${first(h)}</b>${CHARS[h].star} stars, ${CLASSES[CLASS[h]].n}</span></div>`).join('')}</div>` : `<p><b>Echo ${s.echo[PEAK] || 0} of ${DRAW.echo}.</b> Each Echo gives him 1 more damage and 4 more health.</p>`}
<div class="row big2"><button data-pull="1" ${s.writ >= 1 ? '' : 'disabled'}>Draw 1<small>${coin('writ')}1</small></button><button class="main" data-pull="10" ${s.writ >= 10 ? '' : 'disabled'}>Draw 10<small>${coin('writ')}10</small></button></div>
<p>${POOL4.length ? `A character is certain within <b>${DRAW.pity - s.pity}</b>. ` : ''}An Echo of Ardan is certain within <b>${DRAW.peak - s.peak}</b> ${DRAW.peak - s.peak === 1 ? 'draw' : 'draws'}.</p>${POOL4.length ? '' : '<p class="dim">New heroes will join the draw when their paintings are ready.</p>'}${s.writ < 10 ? `<p class="dim">Get Faded Writs from first clears, account levels, the Rift and the Shop.</p>` : ''}<button class="plain" data-odds>Chances</button></div></div>`;
}
function odds(w) {
  if (w === 'ban') { const p = v => `${+(v * 100).toFixed(1)}%`, W = EQ[BAN.gun]; return modal(`<h2>Chances</h2><p><b>A featured 5-star:</b> ${p(BAN.base)} for each draw. Half of them are a character and half are ${W.n}. From draw ${BAN.soft + 1} the chance rises by ${p(BAN.step)} each time, and draw ${BAN.hard} is certain. Then the count starts again.</p>${BAN.heroes.length > 1 ? `<p><b>The character:</b> your first one is ${BAN.heroes.map(first).join(' or ')}, half and half. You keep that one: this banner never gives you the other. ${banHero(S) ? `You have ${first(banHero(S))}, so every character here is ${first(banHero(S))}.` : ''}</p>` : ''}<p><b>Your second one:</b> if you have the character but not the sword, or the sword but not the character, your next 5-star is always the one you are missing.</p><p><b>After that:</b> the character gives an Echo, up to ${DRAW.echo} times, and then 15 Star Iron. ${W.n} gives 15 Star Iron.</p><p><b>Weapons and equipment, 3 stars:</b> ${p(BAN.gear)}, and at least one piece or a 5-star in every 10 draws. Pieces you already own become 60 Gilt Crowns.</p><p><b>Items and materials, 2 stars:</b> the rest.</p><p>${W.n} is only in this banner. Your count carries over to the next banner.</p><p>Faded Writs are earned in the game. Nothing here costs real money.</p><button class="main" data-x>Close</button>`); }
  const p = v => `${+(v * 100).toFixed(1)}%`, names = pool4(S).map(first).join(', '); modal(`<h2>Chances</h2><p><b>Ardan Veyr, 5 stars:</b> ${p(DRAW.first)} for each draw, and certain by draw ${DRAW.peak}. Every account already has him, so drawing him gives an Echo, which makes him stronger, up to ${DRAW.echo} times. After that you get 15 Star Iron.</p>${names ? `<p><b>${names}, 4 stars:</b> ${p(HERO)} for each draw, shared equally. If ${DRAW.pity - 1} draws in a row give no character, the next one does.</p>` : ''}<p><b>Weapons and equipment:</b> ${p(DRAW.gear)}. Pieces you already own become 60 Gilt Crowns.</p><p><b>Items and materials:</b> ${p(1 - DRAW.first - HERO - DRAW.gear)}.</p><p>Faded Writs are earned in the game. Nothing here costs real money.</p><button class="main" data-x>Close</button>`);
}
const RCOL = { 5: '#ffcf6a', 4: '#b98cff', 3: '#7fc4ff', 2: '#9fb8e8' };
const wishArt = o => o.k === 'char' ? artChar(o.id) : artIcon(o.id);
const WPATH = 'M0 36C0 24 8 20 15 18C26 15 36 12 42 5Q46 1 50 1Q54 1 58 5C64 12 74 15 85 18C92 20 100 24 100 36L100 294C100 306 92 310 85 312C74 315 64 318 58 325Q54 329 50 329Q46 329 42 325C36 318 26 315 15 312C8 310 0 306 0 294Z';
const wcard = (o, i) => { const el = wishEl(o); return `<div class="wc s${o.star} ${o.k}" style="--i:${i};--c:${RCOL[o.star]}" title="${esc(o.n)}: ${esc(o.t)}" aria-label="${o.star} stars, ${esc(o.n)}, ${esc(o.t)}"><div class="wcg"><div class="wcm"><div class="wcp"></div><span class="wtop">✦<b>✦</b>✦</span><div class="wca ${o.k === 'char' && FLIP.includes(o.id) && o.id !== 'ardan' ? 'flip' : ''}">${wishArt(o)}</div><span class="wemb">${el ? gly(el) : '✧'}</span><span class="wst">${'★'.repeat(o.star)}</span></div><svg class="wcb" viewBox="0 0 100 330" preserveAspectRatio="none" aria-hidden="true"><path d="${WPATH}"/><path class="in" d="${WPATH}" transform="translate(5 9) scale(.9 .945)"/></svg></div>${o.new ? '<span class="wnew">New</span>' : ''}${o.star >= 4 ? '<i class="wsp"></i><i class="wsp b"></i>' : ''}</div>`; };
const wishEl = o => o.k === 'char' && KIT[o.id] ? KIT[o.id].el : null;
function reveal(sc, o, i, n) { // one result, Genshin style: a burst of its colour, the art slides in, the stars land one by one
  return new Promise(ok => {
    const el = wishEl(o), d = document.createElement('div'); d.className = `wr s${o.star} ${o.k}`; d.style.setProperty('--c', RCOL[o.star]); d.style.setProperty('--e', el ? ELS[el][1] : RCOL[o.star]);
    d.innerHTML = `<div class="wbg"></div><div class="wcl"></div><div class="wmotes">${Array.from({ length: 18 }, (_, k) => `<i style="--x:${(k * 53 + 7) % 100}%;--y:${(k * 37 + 11) % 100}%;--t:${5 + k % 5}s;--w:-${k * .7}s"></i>`).join('')}</div><div class="wart">${wishArt(o)}</div><div class="wtx">${el ? `<span class="wel">${gly(el)}</span>` : ''}<div><b>${esc(o.n)}</b><span class="wst">${Array.from({ length: o.star }, (_, k) => `<i style="--d:${.55 + k * .14}s">★</i>`).join('')}</span><small>${esc(o.t)}</small></div></div>${o.new ? '<span class="wnew">New</span>' : ''}<span class="wcnt">${i + 1} / ${n}</span><p class="wtap">Tap to continue</p>`;
    sc.append(d); snd(o.star >= 5 ? 'ult' : o.star === 4 ? 'pillar' : 'heal'); for (let k = 0; k < o.star; k++) setTimeout(() => d.isConnected && snd('click'), 550 + k * 140);
    if (o.star >= 4) { const X = innerWidth, Y = innerHeight; part(X * .5, Y * .45, o.star === 5 ? 70 : 40, { c: ['#fff', RCOL[o.star]], s: 700, k: 'star', r: 5, m: 1.2 }); go(); }
    let can = 0; setTimeout(() => can = 1, o.star >= 4 ? 900 : 350);
    const next = () => { if (!can) return; d.removeEventListener('click', next); document.removeEventListener('keydown', key); d.classList.add('out'); setTimeout(() => { d.remove(); ok(); }, 220); };
    const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
    d.addEventListener('click', next); document.addEventListener('keydown', key); sc._next = () => { can = 1; next(); };
  });
}
async function draws(n, ban) {
  topUp(); if (S.writ < n) return; S.writ -= n; const out = Array.from({ length: n }, () => (ban ? pullB : pull1)(S)).sort((a, b) => (b.k === 'char') - (a.k === 'char') || b.star - a.star), top = Math.max(...out.map(o => o.star)); save(); cloud(1);
  const col = RCOL[top], sc = document.createElement('div'); sc.className = 'pull'; sc.innerHTML = `${artBg('sky')}<button class="plain" id="psk">Skip</button>`; app.append(sc); let skip = 0;
  $('#psk', sc).onclick = () => { skip = 1; sc._next?.(); show(); };
  const show = () => { if (!sc.isConnected || sc.dataset.on) return; sc.dataset.on = 1; sc.querySelectorAll('.wr').forEach(e => e.remove());
    sc.innerHTML = `${artBg('sky')}<div class="wdim"></div><div class="wsum n${n}">${out.map((o, i) => wcard(o, i)).join('')}</div><div class="row"><button class="main" id="pok">Continue</button>${S.writ >= n ? `<button id="pag">Draw ${n} again</button>` : ''}</div>`;
    snd(top >= 4 ? 'ult' : 'heal'); $('#pok', sc).onclick = () => hub('draw'); if ($('#pag', sc)) $('#pag', sc).onclick = () => { sc.remove(); draws(n, ban); }; $('#pok', sc).focus({ preventScroll: true }); };
  if (calm) return show(); snd('stars'); const X = innerWidth, Y = innerHeight;
  // the meteors: a long glowing tail that curves down toward the viewer; for ten draws, a few smaller ones beside it
  const streaks = [{ c: col, o: 0, s: 1, ex: .5, ey: .46, sx: 1.08, sy: -.1 }, ...(n > 1 ? [[.15, .62, .3, 1.12, -.02], [.3, .38, .22, .98, -.14], [.42, .7, .44, 1.16, .1], [.55, .3, .36, 1.04, -.2]].map(([o, ex, ey, sx, sy]) => ({ c: top >= 4 && Math.random() < .5 ? RCOL[4] : RCOL[3], o, s: .45, ex, ey, sx, sy, fade: 1 })) : [])];
  const pos = (m, e) => { const k = e * e * (3 - 2 * e), bx = (m.sx + m.ex) / 2 + .08, by = (m.sy + m.ey) / 2 - .12; return [X * ((1 - k) ** 2 * m.sx + 2 * (1 - k) * k * bx + k * k * m.ex), Y * ((1 - k) ** 2 * m.sy + 2 * (1 - k) * k * by + k * k * m.ey)]; };
  const DUR = top >= 5 ? 2.1 : 1.7;
  shape(DUR, (T, g) => { for (const m of streaks) { const t = Math.min(1, Math.max(0, (T * DUR - m.o) / (DUR - .3 - m.o * .6))); if (t <= 0 || (m.fade && t >= 1)) continue; const a = m.fade ? Math.min(1, (1 - t) * 4) : 1, grow = m.s * (.5 + 1.1 * t);
      for (let k = 22; k >= 0; k--) { const e1 = Math.max(0, t - k * .018), e0 = Math.max(0, t - (k + 1) * .018); if (e1 === e0) continue; const [x1, y1] = pos(m, e1), [x0, y0] = pos(m, e0), f = 1 - k / 23; g.globalAlpha = a * f * f; g.strokeStyle = m.c; g.lineCap = 'round'; g.lineWidth = (2 + 14 * f) * grow; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = (1 + 5 * f) * grow; g.stroke(); }
      const [x, y] = pos(m, t), r = 46 * grow, h = g.createRadialGradient(x, y, 0, x, y, r); g.globalAlpha = a; h.addColorStop(0, '#ffffff'); h.addColorStop(.18, '#ffffffcc'); h.addColorStop(.4, m.c + '88'); h.addColorStop(1, m.c + '00'); g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r * 1.3, y); g.lineTo(x + r * 1.3, y); g.moveTo(x, y - r * 1.3); g.lineTo(x, y + r * 1.3); g.stroke();
      if (Math.random() < .7) part(x, y, m.fade ? 1 : 2, { c: ['#fff', m.c], s: 60, k: 'star', m: .9, r: 2 * m.s + 1 }); } }); go();
  await wait(DUR * 1000 - 120); if (skip || !sc.isConnected) return; snd('pillar'); const cx1 = X * .5, cy1 = Y * .46, R = Math.hypot(X, Y);
  // the landing: a bloom of the colour, a thin ring, and soft rays, then the white fades out
  shape(1.1, (t, g) => { const e = 1 - (1 - t) ** 3, r = 60 + R * .9 * e, h = g.createRadialGradient(cx1, cy1, 0, cx1, cy1, r); g.globalAlpha = (1 - t) ** 1.2; h.addColorStop(0, '#ffffff'); h.addColorStop(.25, col); h.addColorStop(1, col + '00'); g.fillStyle = h; g.fillRect(0, 0, X, Y);
    g.globalAlpha = (1 - t) * .9; g.strokeStyle = '#fff'; g.lineWidth = 3 * (1 - t) + .5; g.beginPath(); g.ellipse(cx1, cy1, r * .55, r * .18, 0, 0, 7); g.stroke();
    for (let k = 0; k < 14; k++) { const ang = k / 14 * 6.283 + .2, L = R * (.25 + .5 * e), q = g.createLinearGradient(cx1, cy1, cx1 + Math.cos(ang) * L, cy1 + Math.sin(ang) * L); q.addColorStop(0, '#ffffffcc'); q.addColorStop(1, col + '00'); g.strokeStyle = q; g.lineWidth = 10 * (1 - t); g.globalAlpha = (1 - t) * .6; g.beginPath(); g.moveTo(cx1, cy1); g.lineTo(cx1 + Math.cos(ang) * L, cy1 + Math.sin(ang) * L); g.stroke(); } });
  shape(.9, (t, g) => { g.globalAlpha = t < .15 ? t / .15 * .9 : .9 * (1 - (t - .15) / .85) ** 2; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, X, Y); });
  part(cx1, cy1, 60, { c: ['#fff', col], s: 700, k: 'star', r: 4, m: 1.4 }); go(); await wait(420);
  for (let i = 0; i < out.length; i++) { if (skip || !sc.isConnected) return; await reveal(sc, out[i], i, n); }
  show();
}

/* the event banner: Lioren and his sword */
const BAN = { id: 'lioren', hero: 'lioren', heroes: ['lioren', 'seravine'].filter(k => CHARS[k]), gun: 'heirleaf', base: .02, soft: 30, step: .08, hard: 40, gear: .28, act: 2, show: ['starmail', 'starbrace', 'fallstar', 'starstep', 'rapier', 'plate'] };
const banOpen = s => !!s && actOpen(s, BAN.act), banRate = n => n >= BAN.hard ? 1 : n > BAN.soft ? BAN.base + BAN.step * (n - BAN.soft) : BAN.base; // n: which draw this is since the last 5-star
const banHero = s => BAN.heroes.find(k => s.own.includes(k)); // the one character a player can get here. Once they have one, the other never comes
const banMiss = s => [!banHero(s) && 'hero', !s.weapons.includes(BAN.gun) && BAN.gun].filter(Boolean);
const banWho = s => banHero(s) ? first(banHero(s)) : BAN.heroes.map(first).join(' or ');
function pullB(s) {
  s.bp++; s.be++; const x = Math.random(), r = banRate(s.bp), miss = banMiss(s);
  if (x < r) {
    s.bp = s.be = 0; const id = pick(miss.length === 1 ? miss : ['hero', BAN.gun]); if (id === 'hero') return joinUp(s, banHero(s) || pick(BAN.heroes));
    const had = s.weapons.includes(id); if (had) s.iron += 15; else s.weapons.push(id); return { k: 'item', id, star: 5, n: EQ[id].n, t: had ? 'Owned: +15 Star Iron' : 'New weapon', new: !had };
  }
  if (s.be >= 10 || x < r + BAN.gear) { s.be = 0; return gearPull(s); } return goodPull(s);
}
let tab2 = 'ban';
function banPage(s) {
  const left = BAN.hard - s.bp, rate = banRate(s.bp + 1), miss = banMiss(s), W = EQ[BAN.gun], n = first(BAN.hero), leaves = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--t:${9 + i * 5 % 8}s;--w:-${i * 2.3}s;--s:${.6 + (i * 7 % 10) / 12}"></i>`).join('');
  return `<div class="ban"><div class="bbg"></div><div class="rays"></div><div class="lvs" aria-hidden="true">${leaves}</div>${BAN.heroes.includes('seravine') ? '<img class="bman bman2" src="art/god/seravine.webp" alt="Seravine Aldermoor holding her staff">' : ''}<img class="bman" src="art/god/banner_lioren.webp" alt="Lioren Ashgrove holding his sword">
<div class="bside"><div class="bgun"><span>${artIcon(BAN.gun)}</span><div><span class="stars">★★★★★</span><b>${W.n}</b><small>Knight sword. Only in this banner</small></div></div></div>
<div class="bname ${BAN.heroes.length > 1 ? 'two' : ''}">${BAN.heroes.map(k => `<span><span class="stars">★★★★★</span><b>${CHARS[k].n}</b><small>${CHARS[k].role}</small></span>`).join('')}</div>
<div class="btx"><span class="bev">Character Event</span><h2>The Student's Answer</h2><p>${BAN.heroes.length > 1 && !banHero(s) ? `Draw <b>${BAN.heroes.map(first).join('</b> or <b>')}</b>, and <b>${W.n}</b>. You can only ever have one of the two from this banner.` : `Draw <b>${banWho(s)}</b> and <b>${W.n}</b>.`}${miss.length === 1 ? ` <b>Your next 5-star is certain to be ${miss[0] === 'hero' ? banWho(s) : W.n}.</b>` : ''}</p>
<div class="pity"><div><span>5-star certain within</span><b>${left} ${left === 1 ? 'draw' : 'draws'}</b></div><div class="track2" role="img" aria-label="${s.bp} of ${BAN.hard} draws made"><u style="width:${s.bp / BAN.hard * 100}%"></u><i style="left:${BAN.soft / BAN.hard * 100}%"></i></div><small>Chance on your next draw: ${+(rate * 100).toFixed(1)}%${rate > BAN.base ? ', and rising' : ''}</small></div>
<div class="row big2"><button data-pull="1" data-ban ${s.writ >= 1 ? '' : 'disabled'}>Draw 1<small>${coin('writ')}1</small></button><button class="main" data-pull="10" data-ban ${s.writ >= 10 ? '' : 'disabled'}>Draw 10<small>${coin('writ')}10</small></button></div>
<p class="getw">${coin('writ')}<span><b>You have ${s.writ}. Need more Faded Writs?</b> ${seenCut(s, SEC.key) ? '' : `Finish the secret battle after Act ${SEC.after} to get ${SECRET}. `}Every new Act gives ${ACTW}.</span></p><button class="plain" data-odds="ban">Chances</button></div></div>`;
}
const leaf14 = n => `<div class="lvs" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--t:${9 + i * 5 % 8}s;--w:-${i * 2.3}s;--s:${.6 + (i * 7 % 10) / 12}"></i>`).join('')}</div>`;
function homeBan(s) { // the banner on the main page. Before it opens, the city is shown alone
  if (!banOpen(s)) return ''; const left = BAN.hard - s.bp, n = BAN.heroes.map(k => CHARS[k].n).join(' and ');
  return `<button class="hban" data-hban aria-label="Open the banner: ${n}, and ${EQ[BAN.gun].n}"><span class="bbg"></span><span class="rays"></span>${leaf14(10)}${BAN.heroes.includes('seravine') ? '<img class="bman bman2" src="art/god/seravine.webp" alt="">' : ''}<img class="bman" src="art/god/banner_lioren.webp" alt=""><span class="hbt"><span class="bev">Character Event</span><b>The Student's Answer</b></span><span class="hbg">${artIcon(BAN.gun)}<b>${EQ[BAN.gun].n}</b><span class="stars">★★★★★</span></span><span class="hbn"><span><span class="stars">★★★★★</span><b>${BAN.heroes.map(first).join(' &amp; ')}</b><small>5-star certain within ${left} ${left === 1 ? 'draw' : 'draws'}</small></span><span class="hbgo">Draw now</span></span></button>`;
}
const splash = o => new Promise(ok => { // the first time a featured 5-star is drawn
  const man = o.k === 'char', d = document.createElement('div'); d.className = `spl ${man ? '' : 'gun'}`; d.innerHTML = `<div class="bbg"></div><div class="rays"></div><img src="${man ? (o.id === BAN.hero ? 'art/god/banner_lioren.webp' : ART[o.id]) : ART['item_' + o.id]}" alt=""><div class="sn"><span class="stars">★★★★★</span><h2>${o.n}</h2><p>${man ? CHARS[o.id].role : `${first(BAN.hero)}'s sword`}</p><small>${o.t}</small></div><button class="main">Continue</button>`;
  app.append(d); snd('ult'); const b = d.querySelector('button'); b.onclick = () => { d.remove(); ok(); }; b.focus({ preventScroll: true });
});

function wireGod(page) {
  const on = (a, f) => app.querySelectorAll(`[data-${a}]`).forEach(b => b.onclick = () => f(b.dataset[a], b));
  on('cut', n => { snd('click'); playCut(+n); }); on('fight', k => { if (!S || (FIGHTS[k].rift ? !riftOpen(S) || FIGHTS[k].rift > S.rift + 1 : !stageOpen(S, k))) return; snd('shield'); battle(k, () => hub('battle')); });
  on('pull', (n, b) => draws(+n, 'ban' in b.dataset)); on('odds', odds); on('sec', () => { snd('click'); playSecret(); }); on('hban', () => { snd('click'); tab2 = 'ban'; hub('draw'); }); on('tab2', t => { snd('click'); tab2 = t; hub('draw'); });
}
