// Classes, equipment, owned characters and allies. A player owns their heir, plus every character they draw later.
// Anyone else who helps in a quest battle is an ally: they bring their own set equipment, and it cannot be changed.
const CLASS = { caelum: 'fighter', sera: 'mage', rowan: 'knight', lyra: 'mage', wren: 'fighter' };
const CLASSES = {
  fighter: { n: 'Fighter', w: 'Blades', t: 'Strong attacks against one enemy.', i: 'damage' },
  mage: { n: 'Mage', w: 'Staves and books', t: 'Attacks every enemy, or heals the party.', i: 'light' },
  knight: { n: 'Knight', w: 'Shields and polearms', t: 'Protects the party. Enemies attack Knights more often.', i: 'ward' }
};
const WEAR = { armor: 'Armor', braces: 'Braces', charm: 'Charm', shoes: 'Shoes' };
Object.assign(WEAPONS, { rapier: { n: 'Wintermere Rapier', c: 'fighter', s: { dmg: 2, ward: 4 }, g: 85, p: 'a slender silver rapier with a swept gilt guard and a pale blue ribbon' } });
for (const [k, c] of Object.entries({ oathshield: 'knight', halberd: 'knight', grimoire: 'mage', moonstaff: 'mage', cinders: 'fighter', ashmaker: 'fighter' })) WEAPONS[k].c = c;
WEAPONS.cinders.g = 60; for (const k of ['rust', 'dawnfall']) WEAPONS[k].heir = 1; // family swords that answer to either twin, whatever their class
const { signet: SIGNET } = WEAPONS; delete WEAPONS.signet; // the ring is a charm now
const GEAR = { // t: slot, act: when the shop sells it, q: the side quest that gives it
  quilt: { t: 'armor', n: 'Quilted Riding Coat', s: { hp: 6 }, g: 50, act: 1, p: 'a quilted oxblood riding coat with gilt buttons' },
  cuirass: { t: 'armor', n: 'Thornguard Cuirass', s: { hp: 12 }, g: 130, act: 2, p: 'a polished steel breastplate engraved with thorn vines' },
  plate: { t: 'armor', n: 'Captain\'s Breastplate', s: { hp: 10, ward: 5 }, q: 'wall', p: 'a black steel breastplate with the raven crest scratched off' },
  starmail: { t: 'armor', n: 'Starwoven Mail', s: { hp: 18, wp: 1 }, g: 220, act: 3, p: 'fine silver chain mail with tiny pale blue stars woven into it' },
  falcon: { t: 'braces', n: 'Falconer\'s Braces', s: { dmg: 1 }, g: 50, act: 1, p: 'a pair of brown leather arm braces with brass buckles' },
  thornbrace: { t: 'braces', n: 'Iron Thorn Braces', s: { dmg: 1, ward: 6 }, g: 120, act: 2, p: 'a pair of dark iron arm braces shaped like thorn vines' },
  tollbrace: { t: 'braces', n: 'Gatekeeper\'s Braces', s: { dmg: 2 }, q: 'toll', p: 'a pair of heavy gilt arm braces engraved with a city gate' },
  starbrace: { t: 'braces', n: 'Dawnlit Braces', s: { dmg: 2, wp: 2 }, g: 210, act: 3, p: 'a pair of pearl-white arm braces glowing with sunrise light' },
  hourglass: { t: 'charm', n: 'Little Hourglass', s: { yr: 15 }, g: 45, act: 1, p: 'a tiny gilt hourglass on a chain, filled with pale blue sand' },
  signet: { t: 'charm', n: SIGNET.n, s: SIGNET.s, g: 110, act: 2, p: SIGNET.p },
  nightbook: { t: 'charm', n: 'Page of Good Nights', s: { heal: 2, yr: 15 }, q: 'nights', p: 'a folded old page of neat handwriting, tied with a blue ribbon and a star charm' },
  fallstar: { t: 'charm', n: 'Fallen Star Charm', s: { might: 1, yr: 10 }, g: 200, act: 3, p: 'a small glowing star fragment in a gilt cage on a chain' },
  road: { t: 'shoes', n: 'Soft Road Shoes', s: { ward: 4 }, g: 45, act: 1, p: 'a pair of soft brown leather walking shoes' },
  wool: { t: 'shoes', n: 'Marta\'s Wool Boots', s: { ward: 5, hp: 4 }, q: 'seeds', p: 'a pair of warm hand-knitted wool boots with red laces' },
  courier: { t: 'shoes', n: 'Courier\'s Boots', s: { first: 1 }, g: 130, act: 2, p: 'a pair of tall black riding boots with small gilt wings' },
  starstep: { t: 'shoes', n: 'Star-Step Boots', s: { first: 1, ward: 8 }, g: 210, act: 3, p: 'a pair of elegant white boots leaving a trail of pale blue stars' }
};
const EQ = { ...WEAPONS, ...GEAR };
const vest = (a, b, c) => `<path d="M30 10L42 20H58L70 10L90 26L80 46L74 42V90H26V42L20 46L10 26Z" fill="${a}"/><path d="M58 20L70 10L90 26L80 46L74 42V90H50V28Z" fill="${b}"/><path d="${star(50, 52, 13)}" fill="${c}"/>`;
const cuffs = (a, b, c) => `<path d="M12 20L42 12L48 78L24 86Z" fill="${a}"/><path d="M28 16L42 12L48 78L36 82Z" fill="${b}"/><path d="M88 20L58 12L52 78L76 86Z" fill="${b}"/><path d="M72 16L58 12L52 78L64 82Z" fill="${a}"/><path d="M14 32L44 24L45 31L15 40ZM20 66L47 58L47.600 65L21.500 73ZM86 32L56 24L55 31L85 40ZM80 66L53 58L52.400 65L78.500 73Z" fill="${c}"/>`;
const boots = (a, b, c) => `<path d="M14 12H40V58L52 74V86H12Z" fill="${a}"/><path d="M28 12H40V58L52 74V86H28Z" fill="${b}"/><path d="M52 18H76V60L92 76V88H60V74L52 64Z" fill="${b}"/><path d="M12 12H42V22H12ZM50 18H78V27H50ZM12 82H52V90H12ZM60 84H92V92H60Z" fill="${c}"/>`;
const chain = `<path d="M22 6Q24 40 50 42Q76 40 78 6" fill="none" stroke="#dcb76e" stroke-width="4"/>`;
Object.assign(ICON, {
  rapier: `<g transform="rotate(40 50 50)"><path d="M47 64V6L50 0L53 6V64Z" fill="#e9f2f8"/><path d="M50 0L53 6V64H50Z" fill="#a9bccb"/><path d="M30 66Q50 50 70 66Q50 80 30 66Z" fill="none" stroke="#dcb76e" stroke-width="5"/><path d="M46 66H54V94H46Z" fill="#33506b"/></g>`,
  quilt: vest('#8c2a42', '#6f1629', '#dcb76e'), cuirass: vest('#cfd8e0', '#8f9dab', '#dcb76e'), plate: vest('#4b4752', '#2c2932', '#b06cff'), starmail: vest('#dfeaf4', '#a6bdd2', '#8fd8ee'),
  falcon: cuffs('#9a6239', '#70431f', '#dcb76e'), thornbrace: cuffs('#6d7681', '#474f59', '#aeb9c4'), tollbrace: cuffs('#dcb76e', '#a8742c', '#6f1629'), starbrace: cuffs('#fbf0e2', '#d9c3b4', '#ffcf7a'),
  hourglass: chain + '<path d="M30 46H70V52H30ZM30 90H70V96H30Z" fill="#dcb76e"/><path d="M34 52H66L52 71L66 90H34L48 71Z" fill="#cfefff"/><path d="M42 62H58L50 71ZM50 74L62 90H38Z" fill="#4fb2d4"/>',
  nightbook: '<path d="M22 10H66L80 24V90H22Z" fill="#f3e8d4"/><path d="M66 10V24H80Z" fill="#cdb894"/><path d="M32 34H68M32 44H70M32 54H64" stroke="#8a6f52" stroke-width="3"/><path d="M14 66H88V76H14Z" fill="#4f8fb4"/>' + `<path d="${star(50, 71, 14)}" fill="#dcb76e"/>`,
  fallstar: chain + `<circle cx="50" cy="68" r="25" fill="#1d3a55" stroke="#dcb76e" stroke-width="5"/><path d="${star(50, 68, 19)}" fill="#c9f2ff"/>`,
  road: boots('#a5714a', '#7b4d2c', '#5a3419'), wool: boots('#e8dcc8', '#c4b295', '#b5384c'), courier: boots('#3c3540', '#241f28', '#dcb76e'), starstep: boots('#f5f2f7', '#cdd6e6', '#8fd8ee')
});

/* who can use what, and the numbers behind it */
const owned = h => S.own.includes(h);
const canUse = (x, h) => GEAR[x] ? true : WEAPONS[x].heir ? h === S.hero : WEAPONS[x].c === CLASS[h];
const slotOf = x => GEAR[x] ? GEAR[x].t : 'weapon', slotName = k => k === 'weapon' ? 'Weapon' : WEAR[k];
const ALLY = { // what allies always carry: [early, later]
  rowan: { weapon: 'oathshield', tal: 0 }, lyra: { weapon: 'grimoire', tal: 0 }, wren: { weapon: 'cinders', tal: 0 },
  set: [{ armor: 'quilt', braces: 'falcon', charm: 'hourglass', shoes: 'road' }, { armor: 'cuirass', braces: 'thornbrace', charm: 'hourglass', shoes: 'wool' }]
};
const allyLv = () => FIGHTS[B?.id]?.al || [1, 4, 7, 11][S.act];
function kit(h) { // the five things a character has equipped, with the strength of each
  if (owned(h)) return Object.fromEntries([['weapon', S.equip[h]], ...Object.keys(WEAR).map(k => [k, S.worn[h]?.[k]])].map(([k, x]) => [k, x ? [x, S.wlv[x] || 0] : null]));
  const l = level(h), p = Math.min(5, Math.floor(l / 3)); return Object.fromEntries(['weapon', ...Object.keys(WEAR)].map(k => [k, [k === 'weapon' ? ALLY[h]?.weapon : ALLY.set[l >= 7 ? 1 : 0][k], k === 'weapon' ? p : 0]]));
}
const level = h => owned(h) ? S.lv[h] || 1 : allyLv();
const grown = (x, k, l) => { const b = EQ[x]?.s[k] || 0, slow = k === 'first' || (k === 'might' && GEAR[x]); return !b ? 0 : slow ? b : b + (k === 'dmg' ? (GEAR[x] ? Math.floor(l / 2) : l) : Math.ceil(b * .25) * l); };
const talent = (h, i) => owned(h) ? S.tal[h]?.[TAL[i]] : ALLY[h]?.tal;
const stat = (h, k) => { const l = level(h); let v = Object.values(kit(h)).reduce((a, e) => a + (e ? grown(e[0], k, e[1]) : 0), 0) + (k === 'hp' ? (l - 1) * 3 : ['dmg', 'wp', 'heal'].includes(k) ? Math.floor((l - 1) / 3) : 0); TAL.forEach((t, i) => { const c = talent(h, i); if (l >= t && c != null) v += TALENTS[h][i][c][1][k] || 0; }); return v; };
const maxHp = h => CHARS[h].hp + stat(h, 'hp') + S.rooms.infirmary * 6;
function team(id) { // who stands in this battle: the player's own party, then allies if it is a quest
  const F = FIGHTS[id]; return [...S.party, ...(F.help || []).filter(h => !owned(h) && S.roster.includes(h))].slice(0, 3);
}
const squad = () => B ? B.heroes.map(h => h.id) : S.party, total = k => squad().reduce((a, h) => a + stat(h, k), 0);
function wear(x, h) { // puts something on a character, taking it off whoever had it
  for (const r of S.own) { if (S.equip[r] === x) S.equip[r] = null; for (const k in S.worn[r] || {}) if (S.worn[r][k] === x) S.worn[r][k] = null; }
  if (GEAR[x]) (S.worn[h] ||= {})[GEAR[x].t] = x; else S.equip[h] = x;
}
const find = x => { const L = GEAR[x] ? S.gear : S.weapons; if (!L.includes(x)) L.push(x); };
const wearer = x => S.own.find(h => S.equip[h] === x || Object.values(S.worn[h] || {}).includes(x));
function recruit(h) { // the character draw will call this
  if (!CHARS[h]?.play || HEIRS.includes(h) || owned(h)) return false; S.own.push(h); S.lv[h] ||= 1; if (S.party.length < 3) S.party.push(h); save(); return true;
}
function settle(f, o) { // brings saves from before classes and equipment up to date
  const isHero = h => f.own.includes(h), tidyWorn = w => Object.fromEntries(Object.keys(WEAR).map(k => [k, Object.hasOwn(GEAR, w?.[k] || '') && GEAR[w[k]].t === k && f.gear.includes(w[k]) ? w[k] : null]));
  if (Array.isArray(o.weapons) && o.weapons.includes('signet') && !f.gear.includes('signet')) f.gear.push('signet');
  for (const k in GEAR) if (GEAR[k].q && f.side.includes(GEAR[k].q) && !f.gear.includes(k)) f.gear.push(k);
  if (!f.weapons.includes('rust')) f.weapons.unshift('rust');
  if (!Array.isArray(o.own)) { for (const h of f.roster) if (h !== f.hero) for (let l = 1; l < (f.lv[h] || 1); l++) f.light += 20 + 12 * l; } // Hourlight spent on companions comes back
  for (const m of ['lv', 'tal', 'learned', 'equip']) f[m] = Object.fromEntries(Object.entries(f[m]).filter(([h]) => isHero(h)));
  f.worn = Object.fromEntries(f.own.map(h => [h, tidyWorn(o.worn?.[h])])); if (o.equip?.[f.hero] === 'signet') f.worn[f.hero].charm = 'signet';
  if (!f.equip[f.hero]) f.equip[f.hero] = f.weapons.includes('dawnfall') ? 'dawnfall' : 'rust'; return f;
}

/* characters, shop and inventory */
const STATN = { dmg: v => `+${v} damage`, yr: v => `Start with ${v} more years`, ward: v => `Start with ${v} more ward`, heal: v => `+${v} healing`, burn: v => `+${v} burn`, wp: v => `+${v} to ward skills`, hp: v => `+${v} health`, might: v => `Start with ${v} might`, first: v => `Draw ${v} more on the first turn` };
const sText = s => Object.entries(s).map(([k, v]) => STATN[k](v)).join('. ');
const wText = (x, l = S.wlv[x] || 0) => Object.keys(EQ[x].s).map(k => STATN[k](grown(x, k, l))).join('. ');
const grows = x => Object.keys(EQ[x].s).some(k => grown(x, k, 5) > grown(x, k, 0));
const kindOf = x => GEAR[x] ? `${WEAR[GEAR[x].t]}, for any class` : WEAPONS[x].heir ? 'Family sword, for the heir' : `${CLASSES[WEAPONS[x].c].n} weapon`;
const forgeBtn = x => { const l = S.wlv[x] || 0, c = forgeCost(l); return !grows(x) ? '' : l < 5 ? `<button data-forge="${x}" ${S.gold >= c.gold && S.iron >= c.iron ? '' : 'disabled'}>Strengthen<small>${c.gold} Gilt Crowns, ${c.iron} Star Iron</small></button>` : '<b>Fully strengthened</b>'; };
let picked = null, slot5 = 'weapon', seen = null; // who and what the pages are showing
const badge = h => { const c = CLASSES[CLASS[h]]; return `<span class="cls">${gi(c.i)}${c.n}</span>`; };
function buildTab() {
  const known = [...S.own, ...S.roster.filter(h => !owned(h))], h = known.includes(picked) ? picked : S.hero, mine = owned(h), l = level(h), cap = CAP[S.act], cost = levelCost(l), inP = S.party.includes(h), K = kit(h), C = CLASSES[CLASS[h]], cur = K[slot5];
  const who = r => `<button data-who="${r}" aria-pressed="${r === h}" class="${owned(r) ? '' : 'ally'}">${dia(artChar(r, FACE))}<span><b>${esc(first(r))}</b>${owned(r) ? `Level ${level(r)}${S.party.includes(r) ? '<br>In party' : ''}` : 'Ally'}</span></button>`;
  const name = e => `${EQ[e[0]].n}${e[1] ? ` +${e[1]}` : ''}`, row = (x, btn, lv) => `<div class="wp"><span class="slot">${artIcon(x)}</span><div><b>${EQ[x].n}${lv ?? S.wlv[x] ? ` +${lv ?? S.wlv[x]}` : ''}</b><p class="dim">${wText(x, lv)}</p></div>${btn}</div>`;
  const others = mine ? (slot5 === 'weapon' ? S.weapons.filter(x => canUse(x, h)) : S.gear.filter(x => GEAR[x].t === slot5)).filter(x => x !== cur?.[0]) : [];
  return `<div class="tri chars"><div class="l" data-keep><p class="lh">Your characters</p>${S.own.map(who).join('')}${known.length > S.own.length ? `<p class="lh">Allies</p>${known.slice(S.own.length).map(who).join('')}` : ''}</div>
<div class="c">${RING()}${artChar(h)}<div class="plate">${big(h === S.hero ? S.name : first(h))}<p class="goldt">${{ caelum: 'Heir of Ermandor, swordsman', sera: 'Heir of Ermandor, lance-caller' }[h] || CHARS[h].role}</p></div></div>
<div class="r" data-keep>${mine ? purse() : ''}<div class="lvl"><div><b class="lv">Level ${l}</b><span class="dim">${mine ? `Highest in Act ${S.act}: ${cap}` : 'Grows with the story'}</span></div>${!mine ? '' : l < cap ? `<button class="main" data-lv="${h}" ${S.light >= cost ? '' : 'disabled'}>Level up<small>${cost} Hourlight</small></button>` : '<span class="goldt">At the limit for this act</span>'}</div>
<p class="clsl">${badge(h)} ${C.t}</p>${mine ? '' : `<p class="note">${esc(first(h))} is an ally, not one of your own characters. Allies help you in quest battles and always bring their own equipment.</p>`}
<div class="quad four">${[['health', maxHp(h), 'Health'], ['damage', '+' + (stat(h, 'dmg') + S.rooms.forge), 'Damage'], ['ward', '+' + stat(h, 'wp'), 'Ward'], ['heal', '+' + stat(h, 'heal'), 'Healing']].map(x => `<div>${gi(x[0])}<b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>${!mine || h === S.hero ? '' : `<button data-p="${h}" ${inP || S.party.length < 3 ? '' : 'disabled'}>${inP ? 'Leave at home' : S.party.length < 3 ? 'Bring into the party' : 'The party is full'}</button>`}
${head('Equipment')}<div class="five">${['weapon', ...Object.keys(WEAR)].map(k => `<button class="cell ${K[k] ? '' : 'bare'}" data-slot5="${k}" aria-pressed="${k === slot5}" aria-label="${slotName(k)}: ${K[k] ? name(K[k]) : 'empty'}">${K[k] ? artIcon(K[k][0]) : '<i>+</i>'}${K[k]?.[1] ? `<b>+${K[k][1]}</b>` : ''}<small>${slotName(k)}</small></button>`).join('')}</div>
${cur ? row(cur[0], mine ? `<div class="two">${forgeBtn(cur[0])}${slot5 === 'weapon' ? '' : `<button data-off5="${h}">Take off</button>`}</div>` : '', cur[1]) : `<p class="dim e5">No ${slotName(slot5).toLowerCase()} equipped.</p>`}${others.map(x => { const o = wearer(x); return row(x, `<button data-eq="${x}" data-h="${h}">Equip${o ? `<small>From ${esc(first(o))}</small>` : ''}</button>`); }).join('')}${mine && !others.length ? `<p class="dim e5">${slot5 === 'weapon' ? `${C.n}s use ${C.w.toLowerCase()}. Find` : 'Find'} more in the shop and in side quests.</p>` : ''}
${head('Talents')}${TALENTS[h].map((p, i) => `<div class="tal"><span>Level ${TAL[i]}</span>${p.map((t, j) => `<button data-tal="${TAL[i]}" data-j="${j}" aria-pressed="${l >= TAL[i] && talent(h, i) === j}" ${mine && l >= TAL[i] ? '' : 'disabled'}><b>${t[0]}</b>${sText(t[1])}</button>`).join('')}</div>`).join('')}
${head('Skills')}<div class="skl">${[...new Set(deckOf(h))].map(c => `<div><span class="slot">${artCard(c)}</span><span><b>${CARDS[c].n}</b>${describe(c, h)}</span></div>`).join('')}</div></div></div>`;
}
const shopTab = () => {
  const card = (k, n, d, c, btn) => `<div class="ware ${c}"><span class="glow">${artIcon(k)}</span><h3>${n}</h3><p>${d}</p>${btn}</div>`, buy = (k, g, ok) => `<button data-buy="${k}" ${ok && S.gold >= g ? '' : 'disabled'} aria-label="Buy ${EQ[k].n} for ${g} Gilt Crowns">${coin('gold')}${g}</button>`;
  const guns = Object.entries(WEAPONS).filter(([k, w]) => w.g && !S.weapons.includes(k)).sort((a, b) => S.own.some(h => canUse(b[0], h)) - S.own.some(h => canUse(a[0], h))), gear = Object.entries(GEAR).filter(([k, g]) => g.g && !S.gear.includes(k));
  return `${head('Weapons')}<div class="wares">${guns.map(([k, w]) => { const ok = S.own.some(h => canUse(k, h)); return card(k, w.n, `<b>${kindOf(k)}</b><br>${ok ? sText(w.s) : `You do not have a ${CLASSES[w.c].n} yet`}`, ok ? '' : 'far', buy(k, w.g, ok)); }).join('') || '<p>You own every weapon here.</p>'}</div>${head('Equipment')}<div class="wares">${gear.filter(([, g]) => g.act <= S.act).map(([k, g]) => card(k, g.n, `<b>${WEAR[g.t]}</b><br>${sText(g.s)}`, '', buy(k, g.g, 1))).join('') || '<p>You own every piece here.</p>'}</div>${gear.some(([, g]) => g.act > S.act) ? `<p class="dim e5">New equipment arrives in Act ${S.act + 1}.</p>` : ''}${head('Items')}<div class="wares">${Object.entries(ITEMS).map(([k, t]) => card(k, t.n, `${t.t}<br><b>${S.items[k]} held</b>`, '', `<button data-it="${k}" ${S.gold >= t.g ? '' : 'disabled'} aria-label="Buy ${t.n} for ${t.g} Gilt Crowns">${coin('gold')}${t.g}</button>`)).join('')}</div>`;
};
const bagTab = () => {
  const has = k => S.weapons.includes(k) || S.gear.includes(k) || Object.hasOwn(ITEMS, k); if (!has(seen)) seen = S.equip[S.hero] || S.weapons[0]; const k = seen, W = EQ[k], T = ITEMS[k], on = W && wearer(k), can = W ? S.own.filter(h => canUse(k, h) && h !== on) : [];
  const cell = (x, n, off) => `<button class="cell ${off ? 'none' : ''}" data-see="${x}" aria-pressed="${x === k}" aria-label="${(EQ[x] || ITEMS[x]).n}">${artIcon(x)}${n ? `<b>${n}</b>` : ''}${EQ[x] && wearer(x) ? '<i class="worn" title="Equipped"></i>' : ''}</button>`, cells = L => `<div class="cells">${L.map(x => cell(x, S.wlv[x] ? '+' + S.wlv[x] : '')).join('')}</div>`;
  return `<div class="topline"><h2 class="ttl">Inventory</h2>${purse()}</div><div class="bag"><div>${head('Weapons')}${cells(S.weapons)}${head('Equipment')}${S.gear.length ? cells(Object.keys(GEAR).filter(x => S.gear.includes(x))) : '<p class="dim">Armor, braces, charms and shoes are sold in the shop. Some side quests give them too.</p>'}${head('Items')}<div class="cells">${Object.keys(ITEMS).map(x => cell(x, S.items[x], !S.items[x])).join('')}</div></div><div class="show"><div class="stand">${RING()}${artIcon(k)}</div><div><h2>${(W || T).n}${S.wlv[k] ? ` +${S.wlv[k]}` : ''}</h2><p class="goldt">${W ? `${kindOf(k)}${on ? `<br>Equipped by ${esc(first(on))}` : ''}` : `${S.items[k]} held`}</p>${rule()}<p>${W ? wText(k) : T.t + ' Used in battle.'}</p><div class="row">${W ? forgeBtn(k) + can.map(h => `<button data-eq="${k}" data-h="${h}">Equip on ${esc(first(h))}</button>`).join('') : ''}</div></div></div></div>`;
};
