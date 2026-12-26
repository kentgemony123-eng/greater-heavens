// GREATER HEAVENS: all content lives here (characters, skills, items, enemies, story).
const ART = {
  bailiff: 'art/char/bailiff.webp',
  hound: 'art/char/hound.webp',
  mourner: 'art/char/mourner.webp',
  ardan: 'art/god/ardan.webp',
  bg_chamber: 'art/god/chamber.webp',
  bg_sky: 'art/god/sky.webp',
  bg_sylvarenne: 'art/god/sylvarenne_full.webp',
  bg_palace: 'art/god/palace.webp',
  bg_gloam: 'art/god/gloam.webp',
  bg_chapel: 'art/chapel.webp',
  bg_starwell: 'art/starwell.webp',
  vessa: 'art/god/vessa.webp',
  lioren: 'art/god/lioren.webp',
  bg_study: 'art/god/study.webp',
  bg_heart: 'art/god/heart.webp',
  bg_duel: 'art/god/duel03.webp',
  bg_hall: 'art/god/hall.webp',
  bg_tower: 'art/god/belltower.webp',
  bg_lamp: 'art/god/lamp.webp',
  wren: 'art/god/wren.webp',
  seravine: 'art/god/seravine.webp',
  corin: 'art/god/corin.webp',
  bg_stairs: 'art/god/stairs.webp',
  bg_eastroad: 'art/god/eastroad.webp',
  bg_goldgate: 'art/god/goldgate.webp',
  bg_stables: 'art/god/stables.webp',
  bg_suncourt: 'art/god/goldgate.webp', // a6_court.webp once the Act 6 pictures are in
  bg_throne: 'art/god/stables.webp', // a6_gloam.webp once the Act 6 pictures are in
  bg_archive: 'art/god/archive.webp',
  bg_gardendawn: 'art/god/gardendawn.webp',
  ui_logo: 'art/logo.webp',
  ui_crest: 'art/crest.webp',
  ui_frame: 'art/frame.webp',
  ui_back: 'art/cardback.webp'
};

Object.assign(ART, Object.fromEntries(['starcut', 'aegis', 'stilled', 'falling', 'century', 'oath', 'dawn', 'vow', 'unbroken', 'breaker', 'edge', 'shade', 'leaves', 'firstoath', 'lights', 'ages', 'magma', 'erupt', 'crust', 'challenge', 'wildfire', 'kindle', 'lesson', 'whiteleaf', 'stance', 'answer', 'patience', 'third', 'letter', 'lies', 'crown', 'truelight', 'glance', 'stillglass', 'courtesy', 'unmask', 'remembers', 'trueface', 'fifth'].map(k => ['card_' + k, `art/card/${k}.webp`])));
Object.assign(ART, Object.fromEntries(['rust', 'signet', 'dawnfall', 'oathshield', 'halberd', 'grimoire', 'moonstaff', 'cinders', 'ashmaker', 'elixir', 'starwater', 'phial', 'cur_gold', 'cur_light', 'cur_iron'].map(k => ['item_' + k, `art/item/${k}.webp`])));
for (const k of ['rapier', 'heirleaf', 'quilt', 'cuirass', 'plate', 'starmail', 'falcon', 'thornbrace', 'tollbrace', 'starbrace', 'hourglass', 'nightbook', 'fallstar', 'road', 'wool', 'courier', 'starstep']) ART['item_' + k] = `art/item/${k}.webp`;
ART.item_kharos = 'art/item/kharos.webp'; ART.item_cur_writ = 'art/item/writ_faded.webp';
const ANIM = { lioren: 'art/anim/lioren.mp4', seravine: 'art/anim/seravine.mp4' }; // moving portraits for the character page: the top half of each video is the picture, the bottom half is its mask. Players who turn motion off see the still picture
const LINES = { // voice lines on the character page. at: where each line sits in the file, filled in once the recording is split
  lioren: { src: 'voice/char_lioren.mp3', l: [['Hello', 'You came. Good. Sylvarenne is quieter when there are more of us awake.'], ['About Lioren', 'Ardan taught me to wait before I strike. Most days, I still think he was right.'], ['About Ysmera', 'Ysmera has kept this nation for a thousand years. I only have to keep it for one lifetime. That should be easier.'], ['About Ardan', 'I visit his memory under the Tree. He never tells me what to do. He only asks me what I think.'], ['About Seravine', 'Seravine sees what the rest of us walk past. I am glad she is on our side.'], ['Joining the party', 'Stay close to me. I will take the first blow.']], at: [[0.00, 5.14], [5.61, 11.29], [11.61, 19.52], [19.91, 26.33], [26.73, 31.79], [32.12, 35.11]] },
  seravine: { src: 'voice/char_seravine.mp3', l: [['Hello', 'Good morning. Please, sit. You look like someone who has been counting the lamps.'], ['About Seravine', 'I am the fifth of the thirteen Keepers. The others guard roots and rivers. I guard faces.'], ['About the Glass', 'The Glass remembers everyone who stands in front of it. That is why I never ask people to smile.'], ['About Lioren', 'Lioren trusts slowly, and then completely. It is a rare way to be a king.'], ['About Wren', 'Wren counts everything. I have stopped asking her how many cups I have broken.'], ['Joining the party', 'Walk ahead of me. I will watch what you cannot see.']], at: [[0.00, 5.67], [5.99, 13.79], [14.17, 20.92], [21.36, 27.69], [28.08, 33.33], [33.71, 37.41]] } };
const FACES = { ardan: 'art/char/ardan_face.webp', vessa: 'art/char/vessa_face.webp', lioren: 'art/char/lioren_face.webp', wren: 'art/char/wren_face.webp', corin: 'art/char/corin_face.webp', seravine: 'art/char/seravine_face.webp' }; // close-ups for battle portraits
const FLIP = ['hound', 'ardan']; // painted facing right, so mirrored when standing on the right


const CHARS = { // star: how rare the character is in the draw
  ardan: { n: 'Ardan Veyr', role: 'Memory of the First Hero', play: 1, star: 5, hp: 54, col: '#e9c983', bio: 'The first hero of Aurevia is gone, but Ysmera remembers him. This is the memory she kept, with his sword in its hand.' },
  vessa: { n: 'Vessa Korr', role: 'Ruler of Pyrrhane', play: 1, star: 4, hp: 46, col: '#ff9a5c', bio: 'She rules the land of the burning mountain, and she carries a piece of it as a sword. She says what she thinks, and she is usually right.' },
  lioren: { n: 'Lioren Ashgrove', role: 'Ruler of Sylvarenne', play: 1, star: 5, event: 1, hp: 50, col: '#bfe8c8', bio: 'Ardan\'s last student, and the newest of the thirteen rulers. He guards, he watches, and he strikes hardest after he has been attacked.' },
  wren: { n: 'Wren Hollis', role: 'The Lamplighter', play: 1, star: 4, after: 4, hp: 40, col: '#ffd27a', bio: 'She lights the 312 lamps of the palace, and she counts everything. People forget that she is in the room, and that is their mistake.' }, // after: joins the draw when this act is finished
  seravine: { n: 'Seravine Aldermoor', role: 'The Fifth Keeper of Sylvarenne', play: 1, star: 5, event: 1, hp: 44, col: '#d8ccff', bio: 'The fifth of the thirteen Keepers. She carries the Glass that Remembers, and a face can lie to her eyes but not to the glass. She speaks softly, and she is very hard to fool.' },
  corin: { n: 'Corin Thale', role: 'The Gravekeeper', play: 1, star: 4, after: 4, hp: 48, col: '#9fb79a', bio: 'He looks after the Quiet Field, where Sylvarenne buries its dead. He is gentle and very strong, and he never forgets a name.' },
  mourner: { n: 'The Hollow Mourner', role: 'Enemy, a soul lost to the Gloam', foe: 1, beast: 1, col: '#a9c4d8' },
  hound: { n: 'Gloam Hound', role: 'Enemy, stone moved by dark matter', foe: 1, beast: 1, col: '#9fb0a6' },
  bailiff: { n: 'Hollow Guard', role: 'Enemy, armour with no one inside', foe: 1, col: '#8b8f9c' }
};

const PLACES = { chamber: 1, sky: 1, sylvarenne: 1, palace: 1, gloam: 1, study: 1, heart: 1, duel: 1, hall: 1, tower: 1, lamp: 1, stairs: 1, archive: 1, gardendawn: 1, eastroad: 1, goldgate: 1, stables: 1, chapel: 1, starwell: 1, suncourt: 1, throne: 1 };

// k: dmg ward heal burn mark weak draw en yr might | v value | h hits | all: every target
const CARDS = {
  starcut: { n: 'Star-Cut', o: 'ardan', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 7 }] },
  aegis: { n: 'Silver Leaf Aegis', o: 'ardan', c: 1, fx: 'shield', e: [{ k: 'ward', v: 7 }] },
  stilled: { n: 'Stilled Hour', o: 'ardan', c: 1, fx: 'clock', e: [{ k: 'weak', v: 2 }, { k: 'draw', v: 1 }, { k: 'yr', v: 8 }] },
  falling: { n: 'Falling Heaven', o: 'ardan', c: 2, fx: 'stars', x: 1, e: [{ k: 'dmg', v: 17 }] },
  century: { n: 'Threefold Blade', o: 'ardan', c: 2, fx: 'slash', x: 1, e: [{ k: 'dmg', v: 7, h: 3 }] },
  oath: { n: 'Silver Leaf Oath', o: 'ardan', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 2 }, { k: 'draw', v: 1 }] },
  dawn: { n: 'Dawn Unsealed', o: 'ardan', c: 2, fx: 'stars', x: 1, e: [{ k: 'dmg', v: 9, all: 1 }, { k: 'heal', v: 4, all: 1 }] },
  vow: { n: 'Last Vow', o: 'ardan', c: 2, fx: 'shield', x: 1, e: [{ k: 'ward', v: 14 }, { k: 'weak', v: 2 }] },
  unbroken: { n: 'Unbroken', o: 'ardan', c: 1, fx: 'shield', x: 1, e: [{ k: 'ward', v: 8 }, { k: 'draw', v: 1 }] },
  breaker: { n: 'Gatebreaker', o: 'ardan', c: 2, fx: 'steel', x: 1, e: [{ k: 'dmg', v: 14 }, { k: 'mark', v: 2 }] },
  edge: { n: 'Thousand-Year Edge', o: 'ardan', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 9 }] },
  shade: { n: 'Shade of Ysmera', o: 'ardan', c: 1, fx: 'shield', e: [{ k: 'ward', v: 10 }] },
  leaves: { n: 'Golden Leaves', o: 'ardan', c: 2, fx: 'stars', e: [{ k: 'dmg', v: 9, all: 1 }, { k: 'heal', v: 4, all: 1 }] },
  firstoath: { n: 'The First Oath', o: 'ardan', c: 0, fx: 'clock', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 1 }] },
  lights: { n: 'Thirteen Lights', o: 'ardan', c: 2, fx: 'lances', x: 1, e: [{ k: 'dmg', v: 14, all: 1 }] },
  ages: { n: 'Rest of Ages', o: 'ardan', c: 1, fx: 'heal', x: 1, e: [{ k: 'heal', v: 7, all: 1 }] },
  magma: { n: 'Molten Edge', o: 'vessa', c: 1, fx: 'fire', e: [{ k: 'dmg', v: 6 }, { k: 'burn', v: 3 }] },
  challenge: { n: 'Queen\'s Challenge', o: 'vessa', c: 1, fx: 'steel', e: [{ k: 'dmg', v: 5 }, { k: 'mark', v: 2 }] },
  crust: { n: 'Cooling Stone', o: 'vessa', c: 1, fx: 'shield', e: [{ k: 'ward', v: 8 }] },
  wildfire: { n: 'Kharos Wakes', o: 'vessa', c: 2, fx: 'fire', e: [{ k: 'dmg', v: 5, all: 1 }, { k: 'burn', v: 5, all: 1 }] },
  kindle: { n: 'Kindle', o: 'vessa', c: 1, fx: 'fire', x: 1, e: [{ k: 'might', v: 2 }, { k: 'draw', v: 1 }] },
  erupt: { n: 'Eruption', o: 'vessa', c: 2, fx: 'fire', x: 1, e: [{ k: 'dmg', v: 15 }, { k: 'burn', v: 6 }] },
  lesson: { n: 'First Lesson', o: 'lioren', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 7 }] },
  whiteleaf: { n: 'White Leaf Guard', o: 'lioren', c: 1, fx: 'shield', e: [{ k: 'ward', v: 9 }] },
  stance: { n: 'Read the Stance', o: 'lioren', c: 1, fx: 'needle', e: [{ k: 'mark', v: 2 }, { k: 'draw', v: 1 }] },
  answer: { n: 'Answering Blade', o: 'lioren', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 6, a: 12 }] }, // a: the damage against an enemy that attacked in its last turn
  patience: { n: 'Ruler\'s Patience', o: 'lioren', c: 0, fx: 'shield', e: [{ k: 'ward', v: 4 }, { k: 'yr', v: 6 }] },
  third: { n: 'The Third Strike', o: 'lioren', c: 2, fx: 'slash', x: 1, e: [{ k: 'dmg', v: 6, h: 3 }] },
  letter: { n: 'The Unfinished Letter', o: 'lioren', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 2 }] },
  lies: { n: 'Twelve Lies', o: 'lioren', c: 2, fx: 'stars', x: 1, e: [{ k: 'weak', v: 2, all: 1 }, { k: 'mark', v: 2, all: 1 }] },
  crown: { n: 'Crown of Sylvarenne', o: 'lioren', c: 2, fx: 'shield', x: 1, e: [{ k: 'ward', v: 12 }, { k: 'heal', v: 5, all: 1 }] },
  truelight: { n: 'True Light', o: 'seravine', c: 1, fx: 'stars', e: [{ k: 'dmg', v: 7 }] },
  glance: { n: 'A Second Look', o: 'seravine', c: 1, fx: 'needle', e: [{ k: 'mark', v: 2 }, { k: 'draw', v: 1 }] },
  stillglass: { n: 'Still Glass', o: 'seravine', c: 1, fx: 'shield', e: [{ k: 'ward', v: 8 }] },
  courtesy: { n: 'An Envoy\'s Courtesy', o: 'seravine', c: 0, fx: 'clock', e: [{ k: 'yr', v: 6 }, { k: 'draw', v: 1 }] },
  unmask: { n: 'Unmask', o: 'seravine', c: 2, fx: 'stars', e: [{ k: 'mark', v: 2, all: 1 }, { k: 'dmg', v: 6, all: 1 }] },
  remembers: { n: 'The Glass Remembers', o: 'seravine', c: 1, fx: 'clock', x: 1, e: [{ k: 'weak', v: 2, all: 1 }, { k: 'draw', v: 1 }] },
  trueface: { n: 'Show Me Your Face', o: 'seravine', c: 2, fx: 'stars', x: 1, e: [{ k: 'mark', v: 2 }, { k: 'dmg', v: 14 }] },
  fifth: { n: 'The Fifth Keeper', o: 'seravine', c: 2, fx: 'shield', x: 1, e: [{ k: 'ward', v: 10 }, { k: 'heal', v: 5, all: 1 }] },
  flame: { n: 'Small Flame', o: 'wren', c: 1, fx: 'fire', e: [{ k: 'dmg', v: 5 }, { k: 'burn', v: 3 }] },
  lighton: { n: 'Leave a Light On', o: 'wren', c: 1, fx: 'heal', e: [{ k: 'heal', v: 4, all: 1 }] },
  warmhall: { n: 'Warm Hall', o: 'wren', c: 1, fx: 'shield', e: [{ k: 'ward', v: 6 }, { k: 'heal', v: 3 }] },
  count: { n: 'Count the Lamps', o: 'wren', c: 1, fx: 'needle', e: [{ k: 'mark', v: 1 }, { k: 'draw', v: 2 }] },
  lamps: { n: 'Three Hundred Lamps', o: 'wren', c: 2, fx: 'stars', e: [{ k: 'dmg', v: 8, all: 1 }, { k: 'burn', v: 2, all: 1 }] },
  unseen: { n: 'No One Noticed', o: 'wren', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 2 }] },
  spade: { n: 'Iron Spade', o: 'corin', c: 1, fx: 'steel', e: [{ k: 'dmg', v: 8 }] },
  earth: { n: 'Turned Earth', o: 'corin', c: 1, fx: 'steel', e: [{ k: 'dmg', v: 5 }, { k: 'weak', v: 1 }] },
  marker: { n: 'Stone Marker', o: 'corin', c: 1, fx: 'shield', e: [{ k: 'ward', v: 9 }] },
  restnow: { n: 'Rest Now', o: 'corin', c: 2, fx: 'slash', e: [{ k: 'dmg', v: 13 }, { k: 'heal', v: 5 }] },
  ledger: { n: 'A Name in the Book', o: 'corin', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 1 }] },
  field: { n: 'The Quiet Field', o: 'corin', c: 2, fx: 'steel', x: 1, e: [{ k: 'dmg', v: 9, all: 1 }, { k: 'weak', v: 2, all: 1 }] }
};
const DECKS = {
  ardan: ['edge', 'edge', 'starcut', 'shade', 'aegis', 'leaves', 'stilled'],
  vessa: ['magma', 'magma', 'challenge', 'crust', 'wildfire'],
  lioren: ['lesson', 'lesson', 'whiteleaf', 'stance', 'answer', 'patience'],
  wren: ['flame', 'flame', 'lighton', 'warmhall', 'count', 'lamps'],
  seravine: ['truelight', 'truelight', 'glance', 'stillglass', 'courtesy', 'unmask'],
  corin: ['spade', 'spade', 'earth', 'marker', 'restnow']
};

const WEAPONS = {
  rust: { n: 'Old Soldier\'s Blade', s: { dmg: 1 }, p: 'an old noble longsword, rusted blade, faint blue glow in the fuller, gilt star pommel' },
  signet: { n: 'Signet of the First Star', s: { yr: 25 }, g: 90, p: 'a heavy gilt signet ring with a seven-pointed star and a pale blue gem' },
  dawnfall: { n: 'Dawnfall', s: { dmg: 3, yr: 10 }, p: 'a legendary slender longsword, blade of pale blue starlight, gilt wing-shaped guard' },
  oathshield: { n: 'Oathkeeper Shield', s: { ward: 7 }, g: 70, p: 'a tall steel tower shield engraved with thorn vines and a gilt star' },
  halberd: { n: 'Thornguard Halberd', s: { dmg: 3 }, g: 80, p: 'a steel halberd with a thorn-shaped blade and oxblood ribbon' },
  grimoire: { n: 'Silverleaf Grimoire', s: { heal: 3 }, g: 70, p: 'an ornate pearl-bound book with silver leaves growing from its spine' },
  moonstaff: { n: 'Moonbone Staff', s: { dmg: 2, yr: 10 }, g: 85, p: 'a pale carved staff topped by a crescent moon holding a small star' },
  cinders: { n: 'Cinder Twins', s: { dmg: 1 }, p: 'a pair of curved daggers with ember-orange edges' },
  kharos: { n: 'Kharos Greatsword', s: { dmg: 2, burn: 1 }, g: 95, p: 'a huge greatsword of dark volcanic stone with a glowing crack' },
  heirleaf: { n: 'Heirleaf', event: 1, s: { dmg: 4, ward: 6, ans: 3 }, p: 'a slender silver sword with a golden leaf guard and a green gem' }, // event: only from a banner
  ashmaker: { n: 'Ashmaker', s: { dmg: 1, burn: 2 }, g: 85, p: 'a wavy black dagger burning along one edge, ash drifting off it' }
};
const ITEMS = {
  elixir: { n: 'Rosewater Elixir', g: 25, t: 'Heal every standing ally by 10.', fx: 'heal', p: 'a cut-glass bottle of glowing rose-red elixir with a gilt stopper' },
  starwater: { n: 'Starwater Flask', g: 30, t: 'Gain 2 resolve this turn.', fx: 'clock', p: 'a round flask of liquid pale blue starlight' },
  phial: { n: 'Ember Phial', g: 25, t: 'Deal 14 damage to every enemy.', fx: 'fire', p: 'a small iron-caged vial with fire swirling inside' }
};

// moves: atk(v,h,all) ward str drain steal
const FOES = { // c: whose portrait to use
  hound: { hp: 26, m: [{ k: 'atk', v: 6, n: 'Bite' }, { k: 'atk', v: 3, h: 2, n: 'Rake' }, { k: 'ward', v: 5, n: 'Stone hide' }] },
  bailiff: { hp: 40, m: [{ k: 'ward', v: 6, n: 'Raise the halberd' }, { k: 'atk', v: 9, n: 'Halberd' }, { k: 'atk', v: 8, n: 'Halberd' }] },
  captain: { c: 'bailiff', n: 'Hollow Captain', hp: 70, m: [{ k: 'atk', v: 11, n: 'Heavy halberd' }, { k: 'ward', v: 10, n: 'Hold the line' }, { k: 'atk', v: 6, all: 1, n: 'Wide sweep' }, { k: 'str', v: 1, n: 'Hollow drum' }] },
  mourner: { hp: 128, m: [{ k: 'atk', v: 6, all: 1, n: 'Wail' }, { k: 'steal', v: 20, n: 'Forgetting' }, { k: 'drain', v: 12, n: 'Cold embrace' }, { k: 'bind', v: 1, n: 'Hush' }, { k: 'str', v: 1, n: 'Deepening grief' }, { k: 'atk', v: 15, n: 'Grasping veil' }] }
};
// light: levels, iron: weapons, writ: first clear only
const FIGHTS = {
  s1: { n: 'The Root Gate', st: '1-1', d: 'Stone guardians have come to life below the Tree. Something dark is moving inside them.', bg: 'palace', f: ['hound', 'hound'], gold: 40, light: 60, iron: 1, xp: 70, writ: 3, tip: 'Each round you roll 8 dice. Your active hero spends them on an attack, a skill or a burst. Only the front enemy can be hit.' },
  s2: { n: 'The Old Chapel Road', st: '1-2', d: 'Empty armour is walking the road at night. Find out where it comes from.', bg: 'chapel', k: 1.12, f: ['hound', 'bailiff'], gold: 50, light: 80, iron: 2, xp: 90, writ: 3, tip: 'Different elements react. Star breaks the Gloam on an enemy for 2 more damage, and Flame on Leaf makes a Blaze.' },
  s3: { n: 'The Well Beneath the Roots', st: '1-3', d: 'Someone is crying beside the well. The Gloam has been here for a long time.', bg: 'starwell', k: 1.25, f: ['mourner'], gold: 90, light: 130, iron: 3, xp: 120, writ: 4, boss: 1 },
  t1: { n: 'The Shaking Roots', st: '2-1', act: 2, d: 'The hollow guards are back, and this time they walk together. Hold the roots with Ardan.', bg: 'starwell', k: 2.15, f: ['bailiff', 'bailiff'], gold: 80, light: 130, iron: 3, xp: 120, writ: 3 },
  t2: { n: 'The Master\'s Study', st: '2-2', act: 2, d: 'The Gloam has climbed all the way to Ardan\'s desk. Why would it want an old map?', bg: 'study', k: 2.3, f: ['captain', 'hound'], gold: 95, light: 150, iron: 4, xp: 140, writ: 3 },
  t3: { n: 'The Heart of the Tree', st: '2-3', act: 2, d: 'She followed the light to the Heart. Stop her before the last gold turns gray.', bg: 'heart', k: 2.6, f: ['mourner'], gold: 150, light: 220, iron: 5, xp: 180, writ: 5, boss: 1 },
  u1: { n: 'The Empty Hall', st: '3-1', act: 3, d: 'The rulers have gone to bed, and the stone beasts of the hall have woken up.', bg: 'hall', k: 3.1, f: ['hound', 'hound', 'hound'], gold: 110, light: 170, iron: 4, xp: 160, writ: 3 },
  u2: { n: 'The Tower Stairs', st: '3-2', act: 3, d: 'Two empty suits of armor guard the stairs. Someone does not want you to reach the bell.', bg: 'lamp', k: 3.3, f: ['captain', 'bailiff'], gold: 130, light: 200, iron: 5, xp: 180, writ: 3 },
  u3: { n: 'The Cracked Bell', st: '3-3', act: 3, d: 'The bell has called her back. She is stronger now, and she is not weeping anymore.', bg: 'tower', k: 3.8, f: ['mourner'], gold: 200, light: 280, iron: 6, xp: 230, writ: 5, boss: 1 },
  v1: { n: 'The Servants\' Stairs', st: '4-1', act: 4, d: 'Eleven lamps have gone out, and the stairs are dark. Something is walking between the steps.', bg: 'stairs', k: 4, f: ['bailiff', 'hound', 'hound'], gold: 140, light: 220, iron: 5, xp: 190, writ: 3 },
  v2: { n: 'The Room Without Windows', st: '4-2', act: 4, d: 'The archive is empty now, but the guards he left behind are still at their posts.', bg: 'archive', k: 4, f: ['captain', 'bailiff'], gold: 160, light: 250, iron: 6, xp: 210, writ: 3 },
  v3: { n: 'The Quiet Field', st: '4-3', act: 4, d: 'Someone is weeping over a grave that has no name. Corin asks you to be quick, and to be gentle.', bg: 'chapel', k: 4.3, f: ['hound', 'mourner'], gold: 250, light: 340, iron: 7, xp: 270, writ: 5, boss: 1 },
  w1: { n: 'The Border Road', st: '5-1', act: 5, d: 'The road to Aurumkar crosses the old border. Something has been following the carriages at night.', bg: 'eastroad', k: 4.6, f: ['hound', 'hound', 'hound'], gold: 170, light: 260, iron: 6, xp: 230, writ: 3 },
  w2: { n: 'The Gold Dust Road', st: '5-2', act: 5, d: 'Empty armour stands across the road, as if someone told it to wait for a Keeper.', bg: 'goldgate', k: 4.8, f: ['bailiff', 'bailiff', 'hound'], gold: 190, light: 290, iron: 7, xp: 250, writ: 3 },
  w3: { n: 'The Stables at Night', st: '5-3', act: 5, d: 'The room above the stables is empty, but something is still waiting in the dark below it.', bg: 'stables', k: 5, f: ['hound', 'mourner'], gold: 290, light: 390, iron: 8, xp: 310, writ: 5, boss: 1 },
  x1: { n: 'The Sun Court', st: '6-1', act: 6, d: 'The Gloam that rose from the floor has not all gone back into it. Something is still moving between the pillars.', bg: 'suncourt', k: 5.2, f: ['hound', 'hound', 'hound'], gold: 200, light: 310, iron: 7, xp: 260, writ: 3 },
  x2: { n: 'The Festival Streets', st: '6-2', act: 6, d: 'The lanterns are lit again, but empty armour is walking through the crowd, and no one else can see it.', bg: 'goldgate', k: 5.4, f: ['bailiff', 'bailiff', 'hound'], gold: 220, light: 340, iron: 8, xp: 280, writ: 3 },
  x3: { n: 'Under the Throne', st: '6-3', act: 6, d: 'Beneath the Sun Court, where the Gloam went down, someone is weeping. She has been waiting for him, and he did not come back.', bg: 'throne', k: 5.7, f: ['hound', 'mourner'], gold: 320, light: 430, iron: 9, xp: 340, writ: 5, boss: 1 }
};
const SEC = { key: '31', after: 3, t: 'The Glass Garden', d: 'Lioren goes alone, and tells no one. A battle without a single word.', bg: 'duel' }; // the secret battle: a film (duel.js)
const ACTW = 12, SECRET = 10; // Faded Writs for finishing an act, and for the secret battle
const ACTS = { // need: the account level that opens an act
  1: { t: 'The Creator and the First Hero', d: 'Ardan Veyr has died after a thousand years. The Creator tells him what has been hiding in his world.', bg: 'chamber', who: ['art/god/orivane.webp', 'art/god/ardan.webp'], flip: 1, need: 1, after: 'The Ancient Tree has given you her memory of Ardan Veyr. He will fight for you.' }
};
const ACTS_LATER = { // acts 2 to 6, taken out of the game for now; move them back into ACTS to bring them back
  2: { t: 'The Memory of the Tree', d: 'A letter with one sentence, and a map with three hundred years of stains. Lioren sees what his teacher could not.', bg: 'study', who: ['art/god/vessa.webp', 'art/god/lioren.webp'], need: 5, after: 'Lioren has gone back to the feast to watch his guests. The roots are still shaking, and three new battles are open.' },
  3: { t: 'The Thirteen Thrones', d: 'Thirteen rulers, twelve lies, and one bell that no one touched. Lioren sets a trap, and someone walks around it.', bg: 'hall', who: ['art/god/ezren.webp', 'art/god/nadira.webp'], need: 8, after: 'Someone in the palace has read Lioren\'s list. The bell is still ringing, and three new battles are open.' },
  4: { t: 'The Lamplighter', d: 'Everyone believes that the danger is over. A woman who counts the lamps and a man who keeps the graves know better.', bg: 'archive', who: ['art/god/wren.webp', 'art/god/corin.webp'], need: 11, after: 'Wren Hollis and Corin Thale have joined the Draw, and three new battles are open.' },
  5: { t: 'The Envoy\'s Glass', d: 'Lioren sends the Fifth Keeper to the Festival of the Sun. She smiles, carries gifts, and watches the driver.', bg: 'goldgate', who: ['art/god/seravine.webp', 'art/god/wren.webp'], need: 14, after: 'Seravine and Wren are in Aurumkar, and the driver is somewhere in the festival crowd. Three new battles are open.' },
  6: { t: 'The Sun\'s Silence', d: 'One servant too many, and one minute when no one may move. Seravine holds up the Glass in front of twelve nations.', bg: 'suncourt', who: ['art/god/nadira.webp', 'art/god/seravine.webp'], need: 17, soon: 1, after: 'The Errant is gone again, but twelve nations saw him go, and Aurumkar stands with Lioren. Three new battles are open.' } // soon: until its pictures and voices are in
};
const RIFT = 20, RIFTF = [['hound', 'hound'], ['bailiff', 'hound'], ['bailiff', 'bailiff'], ['captain', 'hound'], ['mourner']];
for (let i = 1; i <= RIFT; i++) { // the Gloam Rift: the same enemies, stronger on every floor
  const t = (i - 1) % 5, boss = t === 4; FIGHTS['r' + i] = { n: `Gloam Rift, floor ${i}`, rift: i, bg: 'gloam', f: i > 10 && t === 0 ? ['hound', 'hound', 'hound'] : i > 10 && t === 2 ? ['captain', 'hound'] : RIFTF[t], k: 1.3 + (i - 1) * .2 + Math.max(0, i - 8) * .07, gold: 30 + i * 7, light: 45 + i * 13, iron: 1 + Math.floor(i / 3), xp: 25 + i * 5, writ: boss ? 3 : 1, boss };
}

// Building a character
const CAP = [6, 6, 10, 15]; // highest level in each tier of account level
const levelCost = l => 36 + 24 * l;
const forgeCost = w => ({ gold: 30 * (w + 1), iron: w + 1 });
const TAL = [4, 8, 12];
const TALENTS = { // two choices at each level in TAL
  lioren: [[['Good Student', { dmg: 2 }], ['Careful Heart', { wp: 2 }]], [['Sharp Eyes', { might: 1 }], ['Night Watch', { ward: 12 }]], [['Better Than My Teacher', { dmg: 4 }], ['The New Ruler', { hp: 20 }]]],
  vessa: [[['Hot Temper', { dmg: 2 }], ['Slow Burn', { burn: 2 }]], [['First to Strike', { first: 1, dmg: 1 }], ['Cooled Armor', { ward: 12 }]], [['Heart of Kharos', { burn: 3, dmg: 2 }], ['Queen of Pyrrhane', { hp: 18, might: 1 }]]],
  ardan: [[['Steady Hand', { dmg: 2 }], ['Root and Branch', { wp: 2 }]], [['Old Friend of the Tree', { heal: 3 }], ['Long Watch', { ward: 14 }]], [['A Thousand Years', { hp: 24 }], ['Equal to a God', { dmg: 5 }]]],
  wren: [[['Steady Flame', { burn: 2 }], ['Warm Hands', { heal: 2 }]], [['Good Memory', { first: 1, yr: 10 }], ['Quiet Steps', { ward: 12 }]], [['Every Lamp in the Palace', { dmg: 4 }], ['A Light in the Window', { heal: 4, hp: 12 }]]],
  seravine: [[['Clear Eyes', { dmg: 2 }], ['Calm Voice', { wp: 2 }]], [['Read the Room', { first: 1, yr: 10 }], ['Patient Envoy', { ward: 12 }]], [['Nothing Stays Hidden', { dmg: 4 }], ['Keeper of Sylvarenne', { hp: 20 }]]],
  corin: [[['Strong Back', { dmg: 2 }], ['Good Boots', { hp: 8 }]], [['Patient Work', { wp: 2, ward: 6 }], ['Cold Morning', { might: 1 }]], [['Deep Roots', { hp: 22 }], ['The Last Kindness', { dmg: 4 }]]],
};

// The character draw
const DRAW = { hero: .075, first: .03, gear: .27, pity: 10, peak: 30, echo: 5 }; // chance of a 4-star, of the First Hero, of equipment; a character is certain by `pity`, the First Hero by `peak`

// System mail, newest first. Give every letter its own id and never reuse one. gift is optional: gold, light, iron or writ.
const SYSMAIL = [
  { id: 'cards', date: '2026-12-25', title: 'Greater Heavens is now a card game', text: `Battles are now card duels. Three of your heroes stand on your side and up to three enemies on the other. Only the one at the front fights.\n\nEach round you roll 8 elemental dice. Spend them on an attack, a skill or a burst, switch heroes, or play your action cards. Different elements react: Star breaks the Gloam, and Flame on Leaf makes a Blaze.\n\nYour heroes, levels, weapons and the Draw are all unchanged. Tap How to play in any battle for the full rules.`, gift: { writ: 3 } },
  { id: 'act5', date: '2026-12-21', title: 'Act 5: The Envoy\'s Glass', text: `Act 5 is here, with full voices and three new battles. It opens when your account reaches level 14.\n\nLioren sends Seravine Aldermoor, the Fifth Keeper, to the Festival of the Sun in Aurumkar. Wren Hollis goes with her as her servant. Their task is to watch Lady Nadira's driver.`, gift: { writ: 5 } },
  { id: 'seravine', date: '2026-12-21', title: 'Seravine Aldermoor joins Lioren\'s banner', text: `Seravine Aldermoor, the Fifth Keeper of Sylvarenne, is now in Lioren's banner.\n\nWhen a 5-star character comes, it is Lioren or Seravine, half and half. You keep the one you get first: this banner will not give you the other. If you already have Lioren, your character 5-stars here stay Lioren.\n\nHeirleaf is still in the banner, and a 5-star is still certain within 40 draws.` },
  { id: 'act4', date: '2026-12-21', title: 'Act 4: The Lamplighter', text: `Act 4 is here, with full voices and three new battles. It opens when your account reaches level 11.\n\nFinish it, and two new 4-star characters join the Draw. Wren Hollis is the first Mage. She burns enemies and heals the party. Corin Thale is a Fighter who hits hard and weakens his enemies.`, gift: { writ: 5 } },
  { id: 'secret-battle', date: '2026-12-21', title: 'The secret battle', text: `Something happened in the glass garden, and Lioren has told no one.\n\nThe secret battle is in the Story, after Act 3. It has no words, so turn the sound on. Watching it gives 10 Faded Writs.` },
  { id: 'banner-lioren', date: '2026-12-21', title: 'The first banner: Lioren Ashgrove', text: `Lioren Ashgrove and his sword, Heirleaf, are in the Draw. The banner appears when Act 2 opens for you.\n\nA 5-star is certain within 40 draws, and the counter always shows how close you are. If your first one is the sword, the next one is Lioren.\n\nEvery Act now gives 2 more Faded Writs. If you have already finished an Act, we have added them for you.` },
  { id: 'act3', date: '2026-12-20', title: 'Act 3: The Thirteen Thrones', text: `Act 3 is here, with full voices and three new battles. It opens when your account reaches level 8.\n\nMeet Nadira Sol, Brannoch Kell and Ezren Nocturne, and watch the people around them closely.`, gift: { writ: 5 } },
  { id: 'act2', date: '2026-12-20', title: 'Act 2: The Memory of the Tree', text: `Act 2 is here, with full voices and three new battles. It opens when your account reaches level 5.\n\nVessa Korr, the ruler of Pyrrhane, has joined the Draw. She is a Fighter, and her sword sets enemies on fire.`, gift: { writ: 5 } },
  { id: 'one-account', date: '2026-12-20', title: 'One account, your own name', text: `Every player now has one account with a name of their own. You can change yours at any time on the Profile page.\n\nThe old characters have left the game. Ardan Veyr, the memory of the First Hero, now fights for every player. New heroes will join the draw when their paintings are ready.\n\nIf you had old characters, all the Hourlight spent on their levels is back in your purse, and you received 10 Faded Writs for each one you had drawn.`, gift: { writ: 5, light: 100 } },
  { id: 'aurevia', date: '2026-12-20', title: 'A new story begins', text: `Greater Heavens has a new world and a new story. Everyone starts Chapter I again.\n\nPlay an Act, then do as you like: fight in Battle, spend your crowns in the Shop, or use Faded Writs in the Draw.`, gift: { writ: 10, gold: 100 } },
  { id: 'friends-open', date: '2026-12-18', title: 'Friends and letters', text: `You have an Account ID. Share it with people you know, or enter theirs on the Friends page. Once you are friends, you can see each other's account level and write to each other.` }
];
