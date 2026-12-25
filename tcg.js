// The card duel, in the style of Genshin's card game: three character cards a side, elemental dice, skills, a burst, and a hand of action cards.
// Only the front (active) character on each side fights. Rules are explained in HOW below. Loaded before game.js, which calls battle().
const ELS = { flame: ['Flame', '#ff9a4d'], leaf: ['Leaf', '#8fe39a'], star: ['Star', '#ffe7a8'], stone: ['Stone', '#cfae7c'], omni: ['Omni', '#f4f1ff'] };
const DFACE = ['flame', 'leaf', 'star', 'stone', 'omni'];
// a: normal attack, s: elemental skill, q: burst. d damage, h hits, el: deals the hero's element
const KIT = {
  ardan: { el: 'star', hp: 10, en: 3, a: { n: 'Thousand-Year Edge', d: 2, fx: 'slash' }, s: { n: 'Silver Leaf Aegis', d: 1, el: 1, sh: 2, fx: 'shield' }, q: { n: 'Falling Heaven', d: 5, el: 1, fx: 'stars' } },
  lioren: { el: 'leaf', hp: 10, en: 2, a: { n: 'First Lesson', d: 2, fx: 'slash' }, s: { n: 'Answering Blade', d: 3, el: 1, ans: 1, fx: 'slash' }, q: { n: 'The Third Strike', d: 2, h: 3, el: 1, fx: 'slash' } },
  seravine: { el: 'star', hp: 10, en: 2, a: { n: 'True Light', d: 1, el: 1, fx: 'stars' }, s: { n: 'A Second Look', d: 2, el: 1, mark: 1, fx: 'needle' }, q: { n: 'Show Me Your Face', d: 4, el: 1, strip: 1, fx: 'stars' } },
  vessa: { el: 'flame', hp: 10, en: 2, a: { n: 'Molten Edge', d: 2, fx: 'steel' }, s: { n: 'Queen\'s Challenge', d: 3, el: 1, fx: 'fire' }, q: { n: 'Kharos Wakes', d: 3, el: 1, pierce: 1, fx: 'fire' } },
  wren: { el: 'flame', hp: 9, en: 2, a: { n: 'Small Flame', d: 1, el: 1, fx: 'fire' }, s: { n: 'Leave a Light On', d: 0, heal: 1, all: 1, lamp: 2, fx: 'heal' }, q: { n: 'Three Hundred Lamps', d: 2, el: 1, all: 1, fx: 'stars' } },
  corin: { el: 'stone', hp: 11, en: 3, a: { n: 'Iron Spade', d: 2, fx: 'steel' }, s: { n: 'Stone Marker', d: 2, el: 1, sh: 2, fx: 'steel' }, q: { n: 'Rest Now', d: 4, el: 1, self: 2, fx: 'steel' } }
};
// enemies: d damage, h hits, all: every hero, sh shield, shAll shield to every enemy, str: +1 damage for good, en: the hero loses energy, heal, hush: no skills next round
const FOE = {
  hound: { hp: 6, m: [{ n: 'Bite', d: 2 }, { n: 'Rake', d: 1, h: 2 }, { n: 'Stone Hide', sh: 2 }] },
  bailiff: { hp: 8, m: [{ n: 'Raise the Halberd', sh: 2 }, { n: 'Halberd', d: 3 }] },
  captain: { hp: 10, m: [{ n: 'Heavy Halberd', d: 3 }, { n: 'Hold the Line', shAll: 2 }, { n: 'Wide Sweep', d: 1, all: 1 }, { n: 'Hollow Drum', str: 1 }] },
  mourner: { hp: 18, m: [{ n: 'Wail', d: 1, all: 1 }, { n: 'Forgetting', d: 1, en: 1 }, { n: 'Cold Embrace', d: 3, heal: 2 }, { n: 'Hush', hush: 1 }, { n: 'Deepening Grief', str: 1 }, { n: 'Grasping Veil', d: 4 }] }
};
const REACT = { 'flame+leaf': ['Blaze', 2], 'flame+star': ['Radiance', 2], 'leaf+star': ['Bloom', 1] };

/* action cards: a hero's old skill cards, read in the card game's numbers */
const cost1 = id => CARDS[id].c ? CARDS[id].c + 1 : 0;
function tcgOf(id) {
  const C = CARDS[id], o = {};
  for (const e of C.e) {
    if (e.k === 'dmg') { o.d = Math.max(1, Math.round(e.v / (e.all ? 7 : 5))); o.h = e.h; o.all = e.all; if (e.a) o.ans = 1; }
    if (e.k === 'ward') o.sh = Math.max(1, Math.round(e.v / 4)); if (e.k === 'heal') { o.heal = Math.max(1, Math.round(e.v / 3)); o.hall = e.all; }
    if (e.k === 'burn') o.burn = e.v >= 5 ? 2 : 1; if (e.k === 'mark') o.mark = 1; if (e.k === 'weak') o.weak = 1; if (e.k === 'draw') o.draw = e.v;
    if (e.k === 'yr') o.en = 1; if (e.k === 'might') o.might = 1; if (e.k === 'en') o.omni = e.v;
  }
  return o;
}
const tcgText = (id, h) => { const o = tcgOf(id), el = ELS[KIT[h].el][0]; return [o.d && `${o.d} ${el} damage${o.h ? ` ${o.h} times` : ''}${o.all ? ' to every enemy' : ''}${o.ans ? ', +1 if it attacked last turn' : ''}`, o.sh && `${o.sh} shield`, o.heal && `Heal ${o.hall ? 'every hero' : 'the front hero'} ${o.heal}`, o.burn && `Burn ${o.burn} for 2 rounds`, o.mark && 'The enemy takes +1 from the next hit', o.weak && 'The enemy deals 1 less on its next hit', o.might && '+1 damage on the next attack', o.en && '+1 energy', o.draw && `Draw ${o.draw}`, o.omni && `Gain ${o.omni} Omni ${o.omni > 1 ? 'dice' : 'die'}`].filter(Boolean).join('. ') + '.'; };
const skillText = (h, k) => { const s = KIT[h][k], el = s.el ? ELS[KIT[h].el][0] + ' ' : ''; return [s.d && `${s.d} ${el}damage${s.h ? ` ${s.h} times` : ''}${s.all ? ' to every enemy' : ''}${s.pierce ? ', 1 to each enemy behind it' : ''}${s.ans ? ', +1 if the enemy attacked last turn' : ''}`, s.sh && `${s.sh} shield`, s.heal && `heal every hero ${s.heal}`, s.lamp && `a Lamp deals 1 Flame at round end for ${s.lamp} rounds`, s.mark && 'the enemy takes +1 from the next hit', s.strip && 'removes its shields', s.self && `heals ${first(h)} ${s.self}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) + '.'; };
const COST = { a: h => ({ el: KIT[h].el, n: 1, any: 2 }), s: h => ({ el: KIT[h].el, n: 3, any: 0 }), q: h => ({ el: KIT[h].el, n: 3, any: 0 }) };

/* dice */
const roll = n => Array.from({ length: n }, () => pick(DFACE));
function payPlan(cost) { // which dice to spend: matching first, Omni last, and the least useful dice for "any"
  const d = B.dice.map((f, i) => ({ f, i })), use = [], els = alive(B.heroes).map(h => KIT[h.id].el), act = KIT[B.heroes[B.act].id].el;
  const worth = f => f === 'omni' ? 9 : f === act ? 3 : els.includes(f) ? 2 : 0;
  for (const want of [cost.el, 'omni']) for (const x of d) if (use.length < cost.n && x.f === want && !use.includes(x)) use.push(x);
  if (use.length < cost.n) return null;
  const rest = d.filter(x => !use.includes(x)).sort((a, b) => worth(a.f) - worth(b.f));
  if (rest.length < cost.any) return null; return [...use, ...rest.slice(0, cost.any)].map(x => x.i);
}
const canPay = cost => !!payPlan(cost);
const spend = cost => { const p = payPlan(cost); if (!p) return false; B.dice = B.dice.filter((_, i) => !p.includes(i)); return true; };

/* setting up */
const lvHp = h => Math.min(4, Math.floor(stat(h, 'hp') / 8)), lvDmg = h => Math.min(2, Math.floor(stat(h, 'dmg') / 4));
function battle(id, back, lost) {
  const F = FIGHTS[id], T = team(id), k = F.k || 1, size = [.6, .8, 1][T.length - 1]; music.battle(id);
  B = { id, back, lost, tcg: 1, turn: 0, act: 0, fa: 0, dice: [], keep: [], hand: [], disc: [], busy: 1, phase: 'roll', ended: 0, fend: 0, acts: 0, lamp: 0, seed: 0, might: 0, bag: { ...S.items }, log: [],
    draw: shuffle(T.flatMap(h => deckOf(h).map(id => ({ id, h })))),
    heroes: T.map(h => { const hp = KIT[h].hp + lvHp(h); return { id: h, hp, max: hp, e: Math.min(KIT[h].en, Math.floor(total('yr') / 25)), sh: 0, hush: 0 }; }),
    foes: F.f.map((f, i) => { const hp = Math.max(3, Math.round(FOE[f].hp * (.75 + .12 * k) * size)); return { id: f, hp, max: hp, plus: Math.floor((k - 1) / 2.5), sh: 0, str: 0, burn: 0, br: 0, mark: 0, weak: 0, aura: null, gloam: 1, at: i, hit: 0 }; }) };
  B.heroes[0].sh = Math.min(3, Math.floor(total('ward') / 6)); take(5 + (total('first') ? 1 : 0));
  app.innerHTML = `<section class="screen">${artBg(F.bg)}<div class="bt tcgb"></div></section>`; return round();
}
const alive = a => a.filter(u => u.hp > 0);
const hEl = i => app.querySelector(`[data-hero="${i}"] .pic`), fEl = i => app.querySelector(`[data-foe="${i}"] .pic`);
const front = () => B.heroes[B.act], foeFront = () => B.foes[B.fa];
const foeMove = f => { const m = FOE[f.id].m; return m[f.at % m.length]; };
const foeDmg = (f, m) => m.d ? Math.max(0, m.d + f.plus + f.str - (f.weak ? 1 : 0)) : 0;
function take(n) { while (n-- > 0 && B.hand.length < 10) { if (!B.draw.length) { B.draw = shuffle(B.disc); B.disc = []; } if (!B.draw.length) return; const c = B.draw.pop(); c.dealt = 0; B.hand.push(c); } }

/* drawing the board */
const pip = f => `<i class="die" style="--c:${ELS[f][1]}" title="${ELS[f][0]}"></i>`;
const costHtml = c => `<span class="cost">${Array.from({ length: c.n }, () => pip(c.el)).join('')}${Array.from({ length: c.any }, () => '<i class="die any" title="Any"></i>').join('')}</span>`;
function unitHtml(u, i, foe) {
  const on = foe ? i === B.fa : i === B.act, st = [u.sh && `<span class="sh">Shield ${u.sh}</span>`, u.str && `<span>Strength +${u.str}</span>`, u.burn && `<span class="bu">Burn ${u.burn}</span>`, u.mark && '<span>Exposed</span>', u.weak && '<span>Weak</span>', u.hush && '<span>Hushed</span>', foe && u.gloam && '<span class="gl">Gloam</span>', u.aura && `<span style="color:${ELS[u.aura][1]}">${ELS[u.aura][0]}</span>`].filter(Boolean).join('');
  const nm = foe ? foeName(u) : first(u.id), m = foe && u.hp > 0 && on ? foeMove(u) : null;
  return `<div class="tc ${foe ? 'tcf' : 'tch'} ${on ? 'on' : ''} ${u.hp > 0 ? '' : 'down'}" data-${foe ? 'foe' : 'hero'}="${i}">${m ? `<div class="intent"><b>${m.n}</b>${foeDmg(u, m) ? ` ${foeDmg(u, m)}${m.h ? ` × ${m.h}` : ''}${m.all ? ' to all' : ''}` : ''}</div>` : ''}
    <div class="pic ${foe && FLIP.includes(meta(u)) ? 'flip' : ''}">${foe ? artChar(meta(u)) : artChar(u.id, FACE)}</div><b class="hp">${Math.max(0, u.hp)}</b>${foe ? '' : `<span class="el" style="--c:${ELS[KIT[u.id].el][1]}" title="${ELS[KIT[u.id].el][0]}"></span><span class="en">${Array.from({ length: KIT[u.id].en }, (_, k) => `<i class="${k < u.e ? 'f' : ''}"></i>`).join('')}</span>`}
    <div class="nm">${esc(nm)}</div><div class="st">${st}</div>${!foe && !on && u.hp > 0 && B.phase === 'act' ? `<button class="sw" data-sw="${i}" ${B.busy || !canPay({ el: 'omni', n: 0, any: 1 }) ? 'disabled' : ''}>Switch ${pip('omni').replace('--c:#f4f1ff', '--c:#9aa6c8')}</button>` : ''}</div>`;
}
function draw() {
  const bt = $('.bt'); if (!bt || !B) return; const F = FIGHTS[B.id], h = front(), sc = $('.hand')?.scrollLeft || 0, rolling = B.phase === 'roll';
  const summons = [B.lamp && `<span class="sum">Lamp: 1 Flame at round end, ${B.lamp} left</span>`, B.seed && `<span class="sum">Seed: heals 1 at round end, ${B.seed} left</span>`, B.might && '<span class="sum">Might: +1 on the next attack</span>'].filter(Boolean).join('');
  bt.innerHTML = `<div class="head"><h3>${F.n}</h3><div class="row"><span>Round ${B.turn}</span><span class="acts" title="How many more times the enemy acts this round">Enemy moves ${B.acts}</span>${music.btn()}<button class="plain" id="how">How to play</button><button class="plain" id="quit">Menu</button></div></div>
  <div class="board"><div class="row3 foes">${B.foes.map((f, i) => unitHtml(f, i, 1)).join('')}</div><div class="mid">${summons}</div><div class="row3 heroes">${B.heroes.map((u, i) => unitHtml(u, i, 0)).join('')}</div></div>
  <div class="tray"><div class="dice">${B.dice.map((f, i) => `<button class="die big ${B.keep.includes(i) ? 'pick' : ''}" data-die="${i}" style="--c:${ELS[f][1]}" aria-label="${ELS[f][0]} die" ${rolling ? '' : 'tabindex="-1"'}><span>${ELS[f][0][0]}</span></button>`).join('')}</div>
  ${rolling ? `<div class="row rr"><span>Tap dice to roll them again, once.</span><button id="rer" ${B.keep.length ? '' : 'disabled'}>Roll again</button><button class="main" id="keep">Keep these</button></div>`
    : `<div class="skills">${['a', 's', 'q'].map(k => { const s = KIT[h.id][k], c = COST[k](h.id), ok = !B.busy && h.hp > 0 && canPay(c) && !(k !== 'a' && h.hush) && (k !== 'q' || h.e >= KIT[h.id].en); return `<button class="sk ${k}" data-sk="${k}" ${ok ? '' : 'disabled'}><small>${({ a: 'Attack', s: 'Skill', q: `Burst ${h.e}/${KIT[h.id].en}` })[k]}</small><b>${s.n}</b>${costHtml(c)}<span class="tx">${skillText(h.id, k)}</span></button>`; }).join('')}
    <div class="end"><div class="items">${Object.keys(ITEMS).map(k => `<button data-item="${k}" title="${ITEMS[k].n}: ${itemText[k]}" aria-label="${ITEMS[k].n}: ${itemText[k]}" ${S.items[k] && !B.busy ? '' : 'disabled'}>${artIcon(k)}<b>${S.items[k]}</b></button>`).join('')}</div><div class="pile" title="Cards left to draw"><b>${B.draw.length}</b></div><button class="main" id="endt" ${B.busy ? 'disabled' : ''}>End round</button></div></div>`}</div>
  ${B.turn === 1 && F.tip ? `<div class="tip">${F.tip}</div>` : ''}<div class="hand" aria-label="Your cards">${B.hand.map((c, i) => tcard(c, i)).join('')}</div>`;
  const hand = $('.hand'); hand.scrollLeft = sc; B.hand.forEach(c => c.dealt = 1);
  hand.querySelectorAll('[data-c]').forEach(b => b.onclick = () => playCard(+b.dataset.c));
  bt.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => useSkill(b.dataset.sk));
  bt.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => switchTo(+b.dataset.sw));
  bt.querySelectorAll('[data-item]').forEach(b => b.onclick = () => useItem(b.dataset.item));
  bt.querySelectorAll('[data-die]').forEach(b => b.onclick = () => { if (B.phase !== 'roll') return; const i = +b.dataset.die; B.keep = B.keep.includes(i) ? B.keep.filter(x => x !== i) : [...B.keep, i]; snd('click'); draw(); });
  $('#rer') && ($('#rer').onclick = () => reroll()); $('#keep') && ($('#keep').onclick = () => keepDice());
  $('#endt') && ($('#endt').onclick = endRound); $('#quit').onclick = B.back; $('#how').onclick = () => modal(HOW);
}
const itemText = { elixir: 'Heal every hero 2.', starwater: 'Gain 2 Omni dice.', phial: '1 Flame damage to every enemy.' };
function tcard(c, i) {
  const C = CARDS[c.id], h = B.heroes.find(x => x.id === c.h), n = cost1(c.id), cost = { el: KIT[c.h].el, n, any: 0 }, ok = !B.busy && B.phase === 'act' && h?.hp > 0 && canPay(cost);
  return `<button class="card tcard ${c.dealt ? '' : 'deal'}" data-c="${i}" style="--c:${CHARS[c.h].col};--d:${i * 60}ms" ${ok ? '' : 'disabled'}><div class="ar">${artCard(c.id)}</div><span class="co">${costHtml(cost)}</span><span class="fr"></span><div class="cx"><div class="cn">${C.n}</div><div class="ct">${tcgText(c.id, c.h)}</div><div class="cw">${esc(first(c.h))}</div></div></button>`;
}

/* damage and reactions */
function hitFoe(f, d, el, from) {
  if (f.hp <= 0) return; let v = d, tag = '';
  if (el === 'star' && f.gloam) { v += 2; f.sh = 0; f.gloam = 0; tag = 'Dispel'; }
  else if (el && f.aura && (el === 'stone' || f.aura !== el)) {
    if (el === 'stone') { v += 1; tag = 'Crystal'; const a = front(); if (a.hp > 0) a.sh = Math.min(3, a.sh + 1); }
    else { const [n, p] = REACT[[f.aura, el].sort().join('+')] || ['', 0]; v += p; tag = n; if (n === 'Blaze') { f.burn = Math.max(f.burn, 1); f.br = 2; } if (n === 'Bloom') B.seed = 2; }
    f.aura = null;
  } else if (el && el !== 'stone') f.aura = el;
  if (f.mark && v > 0) { v += 1; f.mark = 0; }
  const w = Math.min(f.sh, v); f.sh -= w; f.hp -= v - w; const e = fEl(B.foes.indexOf(f));
  if (SPEED) { num(e, (tag ? tag + ' ' : '') + (v - w ? String(v - w) : 'Blocked'), tag ? '#ffd98a' : '#fff'); shake(e); }
}
function hitHero(h, d) { if (h.hp <= 0 || d <= 0) return; const w = Math.min(h.sh, d); h.sh -= w; h.hp -= d - w; const e = hEl(B.heroes.indexOf(h)); if (SPEED) { num(e, d - w ? '-' + (d - w) : 'Blocked', d - w ? '#ff8f8f' : '#dcb76e'); shake(e); } }
const mend = (h, v) => { if (h.hp <= 0) return; h.hp = Math.min(h.max, h.hp + v); if (SPEED) num(hEl(B.heroes.indexOf(h)), '+' + v, '#9df0bd'); };

/* the player's actions */
async function useSkill(k) {
  const h = front(), s = KIT[h.id][k], me = B; if (B.busy || B.phase !== 'act' || h.hp <= 0) return;
  if (k !== 'a' && h.hush) return; if (k === 'q' && h.e < KIT[h.id].en) return; if (!spend(COST[k](h.id))) return;
  B.busy = 1; if (k === 'q') { h.e = 0; banner2(s.n); } else h.e = Math.min(KIT[h.id].en, h.e + 1); draw();
  const T = s.all ? alive(B.foes) : [foeFront()], el = s.el ? KIT[h.id].el : null, bonus = lvDmg(h.id) + (B.might ? 1 : 0); B.might = 0;
  await fx(s.fx, s.d ? T.map(f => fEl(B.foes.indexOf(f))) : alive(B.heroes).map(x => hEl(B.heroes.indexOf(x))), hEl(B.act)); if (B !== me) return;
  for (let n = 0; n < (s.h || 1); n++) { for (const f of T) if (s.d) hitFoe(f, s.d + (n === 0 ? bonus : 0) + (s.ans && f.hit ? 1 + (stat(h.id, 'ans') ? 1 : 0) : 0), el, h); if (s.h && n < s.h - 1) { draw(); await fx(s.fx, T.map(f => fEl(B.foes.indexOf(f))), hEl(B.act)); if (B !== me) return; } }
  if (s.pierce) B.foes.forEach((f, i) => { if (i !== B.fa && f.hp > 0) { f.hp -= 1; if (SPEED) num(fEl(i), '1', '#fff'); } });
  if (s.mark) T.forEach(f => f.mark = 1); if (s.strip) T.forEach(f => f.sh = 0);
  if (s.sh) h.sh = Math.min(4, h.sh + s.sh + Math.floor(stat(h.id, 'wp') / 6)); if (s.heal) alive(B.heroes).forEach(x => mend(x, s.heal + (stat(h.id, 'heal') >= 3 ? 1 : 0))); if (s.self) mend(h, s.self); if (s.lamp) B.lamp = Math.max(B.lamp, s.lamp + (stat(h.id, 'burn') ? 1 : 0));
  return combat();
}
async function playCard(i) {
  const c = B.hand[i], me = B, o = tcgOf(c.id), h = B.heroes.find(x => x.id === c.h); if (B.busy || B.phase !== 'act' || !(h?.hp > 0)) return;
  if (!spend({ el: KIT[c.h].el, n: cost1(c.id), any: 0 })) return; B.busy = 1; B.hand.splice(i, 1); draw();
  const T = o.all ? alive(B.foes) : [foeFront()], fxk = CARDS[c.id].fx;
  await fx(fxk, o.d || o.burn || o.mark || o.weak ? T.map(f => fEl(B.foes.indexOf(f))) : [hEl(B.act)], hEl(B.heroes.indexOf(h))); if (B !== me) return;
  for (let n = 0; n < (o.h || 1); n++) for (const f of T) if (o.d) hitFoe(f, o.d + (o.ans && f.hit ? 1 : 0), KIT[c.h].el, h);
  if (o.burn) T.forEach(f => { f.burn = Math.max(f.burn, o.burn); f.br = 2; }); if (o.mark) T.forEach(f => f.mark = 1); if (o.weak) T.forEach(f => f.weak = 1);
  if (o.sh) front().sh = Math.min(4, front().sh + o.sh); if (o.heal) (o.hall ? alive(B.heroes) : [front()]).forEach(x => mend(x, o.heal));
  if (o.en) front().e = Math.min(KIT[front().id].en, front().e + 1); if (o.might) B.might = 1; if (o.draw) take(o.draw); if (o.omni) B.dice.push(...Array(o.omni).fill('omni'));
  B.disc.push(c); return afterFast(); // a card is a fast action: the enemy does not answer it
}
async function switchTo(i) { if (B.busy || B.phase !== 'act' || i === B.act || !(B.heroes[i].hp > 0) || !spend({ el: 'omni', n: 0, any: 1 })) return; B.act = i; snd('click'); B.busy = 1; draw(); await wait(200); return combat(); }
async function useItem(k) {
  if (B.busy || B.phase !== 'act' || !S.items[k]) return; const m = B; B.busy = 1; S.items[k]--; draw(); await fx(ITEMS[k].fx, k === 'phial' ? alive(B.foes).map(f => fEl(B.foes.indexOf(f))) : alive(B.heroes).map(h => hEl(B.heroes.indexOf(h))), $('.items')); if (B !== m) return;
  if (k === 'elixir') alive(B.heroes).forEach(h => mend(h, 2)); if (k === 'starwater') B.dice.push('omni', 'omni'); if (k === 'phial') alive(B.foes).forEach(f => hitFoe(f, 1, 'flame')); return afterFast();
}
const ult = () => { }; // the old Waypoint's Light is not part of the card game
function banner2(t) { if (!SPEED) return; const d = document.createElement('div'); d.className = 'turn t'; d.textContent = t; app.append(d); setTimeout(() => d.remove(), 1000); }

/* after every action: who has fallen, who comes forward, and whether the battle is over */
function fallen() {
  if (!(foeFront()?.hp > 0)) { const n = B.foes.findIndex(f => f.hp > 0); if (n >= 0) { B.fa = n; } }
  if (!(front().hp > 0)) { const n = B.heroes.findIndex(h => h.hp > 0); if (n >= 0) { B.act = n; if (SPEED) toast(`${first(B.heroes[n].id)} steps forward`); } }
}
async function afterFast() { if (!B) return; fallen(); if (!alive(B.foes).length) return win(); if (!alive(B.heroes).length) return lose(); B.busy = 0; draw(); }
async function combat() { // a combat action: the enemy answers with one action of its own
  if (!B) return; fallen(); if (!alive(B.foes).length) return win();
  if (!B.fend && B.acts > 0) { const r = await foeAct(); if (r === 'gone') return; }
  return afterFast();
}
async function foeAct() {
  const m = B, f = foeFront(); if (!f || f.hp <= 0) return; const mv = foeMove(f), el = fEl(B.fa); B.acts--; draw(); await wait(320); if (B !== m) return 'gone';
  const T = mv.all ? alive(B.heroes) : [front()], dmg = foeDmg(f, mv); f.hit = dmg > 0 ? 1 : 0;
  if (dmg) for (let k = 0; k < (mv.h || 1); k++) { await fx(f.id === 'mourner' ? 'shadow' : 'claw', T.map(h => hEl(B.heroes.indexOf(h))), el); if (B !== m) return 'gone'; T.forEach(h => hitHero(h, dmg)); if (mv.d) f.weak = 0; draw(); }
  if (mv.sh) { f.sh = Math.min(4, f.sh + mv.sh); await fx('shield', [el]); } if (mv.shAll) { alive(B.foes).forEach(x => x.sh = Math.min(4, x.sh + mv.shAll)); await fx('shield', alive(B.foes).map(x => fEl(B.foes.indexOf(x)))); }
  if (mv.str) { f.str += mv.str; await fx('shadow', [el]); } if (mv.en) front().e = Math.max(0, front().e - mv.en); if (mv.heal) { f.hp = Math.min(f.max, f.hp + mv.heal); if (SPEED) num(el, '+' + mv.heal, '#c99bff'); }
  if (mv.hush && alive(B.heroes).length) { front().hush = 1; await fx('shadow', [hEl(B.act)], el); }
  if (B !== m) return 'gone'; f.at++; fallen(); draw(); await wait(260); if (B !== m) return 'gone'; if (!alive(B.heroes).length) { lose(); return 'gone'; }
}
async function endRound() {
  if (B.busy || B.phase !== 'act') return; const m = B; B.busy = 1; B.ended = 1; draw();
  while (B.acts > 0 && alive(B.heroes).length && alive(B.foes).length) { const r = await foeAct(); if (r === 'gone' || B !== m) return; }
  if (!alive(B.foes).length) return win(); return endPhase();
}
async function endPhase() {
  const m = B;
  if (B.lamp && foeFront()?.hp > 0) { await fx('fire', [fEl(B.fa)], hEl(B.act)); if (B !== m) return; hitFoe(foeFront(), 1, 'flame'); B.lamp--; }
  for (const f of alive(B.foes)) if (f.burn && f.br > 0) { f.hp -= f.burn; if (SPEED) num(fEl(B.foes.indexOf(f)), String(f.burn), '#ff9a4d'); if (--f.br <= 0) f.burn = 0; }
  if (B.seed && front().hp > 0) { mend(front(), 1); B.seed--; }
  fallen(); if (!alive(B.foes).length) return win(); draw(); await wait(300); if (B !== m) return;
  B.heroes.forEach(h => h.hush = 0); take(2); return round();
}
function round() {
  B.turn++; B.phase = 'roll'; B.dice = roll(8); B.keep = []; B.ended = 0; B.fend = 0; B.busy = 0;
  const big = alive(B.foes).some(f => f.id === 'mourner' || f.id === 'captain'); B.acts = big ? 3 : 2; B.foes.forEach(f => { if (f.hp > 0) f.gloam = 1; });
  if (!SPEED) { B.phase = 'act'; return; } draw();
}
function reroll() { if (B.phase !== 'roll') return; B.keep.forEach(i => B.dice[i] = pick(DFACE)); snd('click'); keepDice(); }
function keepDice() { if (B.phase !== 'roll') return; B.keep = []; B.phase = 'act'; B.dice.sort((a, b) => DFACE.indexOf(a) - DFACE.indexOf(b)); draw(); }

const HOW = `<h2>How to play</h2>${[['Your heroes', 'Only the hero at the front fights. Switching to another hero costs 1 die and uses your action.'], ['Dice', 'You roll 8 dice each round and may roll some of them again once. An attack costs 1 die of the hero\'s element and 2 of any kind. A skill costs 3 of the hero\'s element. Omni dice count as any element.'], ['Burst', 'Attacks and skills give energy. When the energy is full, the burst costs 3 dice and is the hero\'s strongest move.'], ['Taking turns', 'After each attack, skill or switch, the enemy at the front acts once. Cards and items are quick and do not give the enemy a turn. When you end the round, the enemy uses the actions it has left.'], ['Reactions', 'A new element on an enemy that already carries a different one reacts. Flame and Leaf: Blaze, +2 and burning. Flame and Star: Radiance, +2. Leaf and Star: Bloom, +1 and a healing Seed. Stone with anything: Crystal, +1 and a shield.'], ['The Gloam', 'Every enemy carries the Gloam at the start of each round. The first Star hit breaks it for +2 damage and removes its shield.'], ['End of the round', 'Lamps and burning deal their damage, Seeds heal, and you draw 2 cards.']].map(h => `<p><b>${h[0]}.</b> ${h[1]}</p>`).join('')}<button class="main" data-x>Back to the battle</button>`;
