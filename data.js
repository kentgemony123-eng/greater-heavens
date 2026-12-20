// GREATER HEAVENS: all content lives here (characters, skills, items, enemies, story).
// To make generated art permanent, publish the image beside this file and add its id here,
// e.g. const ART = { caelum: 'art/caelum.png', bg_crypt: 'art/crypt.jpg' };
const ART = {
  bailiff: 'art/char/bailiff.webp',
  caelum: 'art/char/caelum.webp',
  hound: 'art/char/hound.webp',
  lyra: 'art/char/lyra.webp',
  mourner: 'art/char/mourner.webp',
  rowan: 'art/char/rowan.webp',
  sera: 'art/char/sera.webp',
  wren: 'art/char/wren.webp',
  ardan: 'art/god/ardan.webp',
  bg_chamber: 'art/god/chamber.webp',
  bg_sky: 'art/god/sky.webp',
  bg_sylvarenne: 'art/god/sylvarenne_full.webp',
  bg_palace: 'art/god/palace.webp',
  bg_gloam: 'art/god/gloam.webp',
  bg_chapel: 'art/chapel.webp',
  bg_starwell: 'art/starwell.webp',
  ui_logo: 'art/logo.webp',
  ui_crest: 'art/crest.webp',
  ui_frame: 'art/frame.webp',
  ui_back: 'art/cardback.webp'
};

Object.assign(ART, Object.fromEntries(['starcut', 'aegis', 'stilled', 'falling', 'century', 'oath', 'choir', 'dawn', 'thread', 'wall', 'thorn', 'vow', 'unbroken', 'breaker', 'mend', 'needle', 'hymn', 'breath', 'sanctuary', 'dart', 'dance', 'wildfire', 'kindle', 'phoenix', 'edge', 'shade', 'leaves', 'firstoath', 'lights', 'ages'].map(k => ['card_' + k, `art/card/${k}.webp`])));
Object.assign(ART, Object.fromEntries(['rust', 'signet', 'dawnfall', 'oathshield', 'halberd', 'grimoire', 'moonstaff', 'cinders', 'ashmaker', 'elixir', 'starwater', 'phial', 'cur_gold', 'cur_light', 'cur_iron'].map(k => ['item_' + k, `art/item/${k}.webp`])));
ART.item_cur_writ = 'art/item/writ_faded.webp';
const FACES = { caelum: 'art/char/caelum_face.webp', sera: 'art/char/sera_face.webp', rowan: 'art/char/rowan_face.webp', lyra: 'art/char/lyra_face.webp', wren: 'art/char/wren_face.webp', ardan: 'art/char/ardan_face.webp' }; // close-ups for battle portraits
const FLIP = ['lyra', 'wren', 'hound', 'ardan']; // painted facing right, so mirrored when standing on the right


const CHARS = { // star: how rare the character is in the draw
  caelum: { n: 'Caelum', role: 'Young warrior of Sylvarenne', play: 1, hp: 40, col: '#8fd8ee', bio: 'A young warrior without a title, raised under the branches of Ysmera.' },
  sera: { n: 'Seraphine', role: 'Young mage of Sylvarenne', play: 1, hp: 36, col: '#8fd8ee', bio: 'A young mage without a title, who calls down lances of light.' },
  ardan: { n: 'Ardan Veyr', role: 'Memory of the First Hero', play: 1, star: 5, hp: 54, col: '#e9c983', bio: 'The first hero of Aurevia is gone, but Ysmera remembers him. This is the memory she kept, with his sword in its hand.' },
  rowan: { n: 'Rowan Thorne', role: 'Shield of Gravenholt', play: 1, star: 4, hp: 50, col: '#c9d3dc', bio: 'A knight who guarded the mountain roads of Gravenholt for ten years and never once asked to be thanked.' },
  lyra: { n: 'Lyra Vale', role: 'Healer of Florenza', play: 1, star: 4, hp: 34, col: '#b9e6c9', bio: 'A healer who studies the Gloam. She is gentle with the sick, and less gentle with people who ignore her advice.' },
  wren: { n: 'Wren Ashlock', role: 'Ember duelist of Pyrrhane', play: 1, star: 4, hp: 36, col: '#ff9a5c', bio: 'She learned to fight on the slopes of the burning mountain, and she has an old score to settle with the Gloam.' },
  mourner: { n: 'The Hollow Mourner', role: 'Enemy, a soul lost to the Gloam', foe: 1, beast: 1, col: '#a9c4d8' },
  hound: { n: 'Gloam Hound', role: 'Enemy, stone moved by dark matter', foe: 1, beast: 1, col: '#9fb0a6' },
  bailiff: { n: 'Hollow Guard', role: 'Enemy, armour with no one inside', foe: 1, col: '#8b8f9c' }
};

const PLACES = { chamber: 1, sky: 1, sylvarenne: 1, palace: 1, gloam: 1, chapel: 1, starwell: 1 };

// k: dmg ward heal burn mark weak draw en yr might | v value | h hits | all: every target
const CARDS = {
  starcut: { n: 'Star-Cut', o: 'mc', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 7 }], a: 'a single arc of pale blue starlight cutting through darkness' },
  aegis: { n: 'Silver Leaf Aegis', o: 'mc', c: 1, fx: 'shield', e: [{ k: 'ward', v: 7 }], a: 'a glowing seven-pointed star shield of gilt and blue light' },
  stilled: { n: 'Stilled Hour', o: 'mc', c: 1, fx: 'clock', e: [{ k: 'weak', v: 2 }, { k: 'draw', v: 1 }, { k: 'yr', v: 8 }], a: 'a frozen clock face with shattered glass hanging still in the air' },
  falling: { n: 'Falling Heaven', o: 'caelum', c: 2, fx: 'stars', e: [{ k: 'dmg', v: 17 }], a: 'a swordsman bringing down a comet with his blade' },
  century: { n: 'Threefold Blade', o: 'caelum', c: 2, fx: 'slash', x: 1, e: [{ k: 'dmg', v: 7, h: 3 }], a: 'three overlapping sword strokes made of old clock hands' },
  oath: { n: 'Silver Leaf Oath', o: 'caelum', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 2 }, { k: 'draw', v: 1 }], a: 'a hand on a sword hilt, a star burning above it' },
  choir: { n: 'Choir of Lances', o: 'sera', c: 2, fx: 'lances', e: [{ k: 'dmg', v: 10, all: 1 }], a: 'a ring of starlight lances raining downward' },
  dawn: { n: 'Dawn Unsealed', o: 'sera', c: 2, fx: 'stars', x: 1, e: [{ k: 'dmg', v: 9, all: 1 }, { k: 'heal', v: 4, all: 1 }], a: 'a sealed door opening onto blinding sunrise' },
  thread: { n: 'Astral Thread', o: 'sera', c: 0, fx: 'clock', x: 1, e: [{ k: 'draw', v: 2 }, { k: 'yr', v: 6 }], a: 'a woman\'s hand weaving glowing constellations like thread' },
  wall: { n: 'Shield Wall', o: 'rowan', c: 1, fx: 'shield', e: [{ k: 'ward', v: 9 }], a: 'a thorn-engraved tower shield planted in the ground, sparks flying off it' },
  thorn: { n: 'Thorn Strike', o: 'rowan', c: 1, fx: 'steel', e: [{ k: 'dmg', v: 6 }, { k: 'mark', v: 2 }], a: 'a steel blade wrapped in iron thorns striking armour' },
  vow: { n: 'Last Vow', o: 'rowan', c: 2, fx: 'shield', e: [{ k: 'ward', v: 14 }, { k: 'weak', v: 2 }], a: 'a kneeling knight surrounded by a dome of light' },
  unbroken: { n: 'Unbroken', o: 'rowan', c: 1, fx: 'shield', x: 1, e: [{ k: 'ward', v: 8 }, { k: 'draw', v: 1 }], a: 'a cracked shield held together by golden light' },
  breaker: { n: 'Gatebreaker', o: 'rowan', c: 2, fx: 'steel', x: 1, e: [{ k: 'dmg', v: 14 }, { k: 'mark', v: 2 }], a: 'a knight charging shield-first through a wooden gate' },
  mend: { n: 'Mending Verse', o: 'lyra', c: 1, fx: 'heal', e: [{ k: 'heal', v: 9 }], a: 'silver leaves closing a wound of light' },
  needle: { n: 'Silver Needle', o: 'lyra', c: 1, fx: 'needle', e: [{ k: 'dmg', v: 6 }, { k: 'weak', v: 1 }], a: 'three long silver needles in flight' },
  hymn: { n: 'Vesper Hymn', o: 'lyra', c: 2, fx: 'heal', e: [{ k: 'heal', v: 6, all: 1 }, { k: 'ward', v: 6 }], a: 'evening bells ringing out rings of green-silver light' },
  breath: { n: 'Second Breath', o: 'lyra', c: 0, fx: 'heal', x: 1, e: [{ k: 'en', v: 1 }, { k: 'draw', v: 1 }], a: 'a vial of glowing air being uncorked' },
  sanctuary: { n: 'Sanctuary', o: 'lyra', c: 2, fx: 'shield', x: 1, e: [{ k: 'ward', v: 10 }, { k: 'heal', v: 5, all: 1 }], a: 'a chapel made entirely of silver light' },
  dart: { n: 'Ember Dart', o: 'wren', c: 1, fx: 'fire', e: [{ k: 'dmg', v: 5 }, { k: 'burn', v: 3 }], a: 'a thrown dagger trailing fire' },
  dance: { n: 'Ashen Dance', o: 'wren', c: 1, fx: 'fire', e: [{ k: 'dmg', v: 3, h: 3 }], a: 'a spinning duelist leaving three arcs of ash' },
  wildfire: { n: 'Wildfire', o: 'wren', c: 2, fx: 'fire', e: [{ k: 'dmg', v: 4, all: 1 }, { k: 'burn', v: 5, all: 1 }], a: 'a wave of orange fire crossing a stone floor' },
  kindle: { n: 'Kindle', o: 'wren', c: 1, fx: 'fire', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 2 }], a: 'a spark caught between two cupped hands' },
  phoenix: { n: 'Phoenix Cut', o: 'wren', c: 2, fx: 'fire', x: 1, e: [{ k: 'dmg', v: 13 }, { k: 'burn', v: 5 }], a: 'twin daggers opening into burning wings' },
  edge: { n: 'Thousand-Year Edge', o: 'ardan', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 9 }] },
  shade: { n: 'Shade of Ysmera', o: 'ardan', c: 1, fx: 'shield', e: [{ k: 'ward', v: 10 }] },
  leaves: { n: 'Golden Leaves', o: 'ardan', c: 2, fx: 'stars', e: [{ k: 'dmg', v: 9, all: 1 }, { k: 'heal', v: 4, all: 1 }] },
  firstoath: { n: 'The First Oath', o: 'ardan', c: 0, fx: 'clock', x: 1, e: [{ k: 'might', v: 1 }, { k: 'draw', v: 1 }] },
  lights: { n: 'Thirteen Lights', o: 'ardan', c: 2, fx: 'lances', x: 1, e: [{ k: 'dmg', v: 14, all: 1 }] },
  ages: { n: 'Rest of Ages', o: 'ardan', c: 1, fx: 'heal', x: 1, e: [{ k: 'heal', v: 7, all: 1 }] }
};
const DECKS = {
  caelum: ['starcut', 'starcut', 'aegis', 'stilled', 'falling'],
  sera: ['starcut', 'starcut', 'aegis', 'stilled', 'choir'],
  ardan: ['edge', 'edge', 'shade', 'leaves'],
  rowan: ['wall', 'wall', 'thorn', 'vow'],
  lyra: ['mend', 'needle', 'needle', 'hymn'],
  wren: ['dart', 'dart', 'dance', 'wildfire']
};

const WEAPONS = {
  rust: { n: 'Old Soldier\'s Blade', o: 'mc', s: { dmg: 1 }, p: 'an old noble longsword, rusted blade, faint blue glow in the fuller, gilt star pommel' },
  signet: { n: 'Signet of the First Star', o: 'mc', s: { yr: 25 }, g: 90, p: 'a heavy gilt signet ring with a seven-pointed star and a pale blue gem' },
  dawnfall: { n: 'Dawnfall', o: 'mc', s: { dmg: 3, yr: 10 }, p: 'a legendary slender longsword, blade of pale blue starlight, gilt wing-shaped guard' },
  oathshield: { n: 'Oathkeeper Shield', o: 'rowan', s: { ward: 7 }, g: 70, p: 'a tall steel tower shield engraved with thorn vines and a gilt star' },
  halberd: { n: 'Thornguard Halberd', o: 'rowan', s: { dmg: 3 }, g: 80, p: 'a steel halberd with a thorn-shaped blade and oxblood ribbon' },
  grimoire: { n: 'Silverleaf Grimoire', o: 'lyra', s: { heal: 3 }, g: 70, p: 'an ornate pearl-bound book with silver leaves growing from its spine' },
  moonstaff: { n: 'Moonbone Staff', o: 'lyra', s: { dmg: 2, yr: 10 }, g: 85, p: 'a pale carved staff topped by a crescent moon holding a small star' },
  cinders: { n: 'Cinder Twins', o: 'wren', s: { dmg: 1 }, p: 'a pair of curved daggers with ember-orange edges' },
  ashmaker: { n: 'Ashmaker', o: 'wren', s: { dmg: 1, burn: 2 }, g: 85, p: 'a wavy black dagger burning along one edge, ash drifting off it' }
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
  s1: { n: 'The Root Gate', st: '1-1', d: 'Stone guardians have come to life below the Tree. Something dark is moving inside them.', bg: 'palace', f: ['hound', 'hound'], gold: 40, light: 60, iron: 1, xp: 70, writ: 3, tip: 'Tap a card to play it. The banner over each enemy shows what it will do next. Ward absorbs damage until your next turn.' },
  s2: { n: 'The Old Chapel Road', st: '1-2', d: 'Empty armour is walking the road at night. Find out where it comes from.', bg: 'chapel', k: 1.12, f: ['hound', 'bailiff'], gold: 50, light: 80, iron: 2, xp: 90, writ: 3, tip: 'Every skill fills the blue bar. At 100%, you can call the Waypoint\'s Light.' },
  s3: { n: 'The Well Beneath the Roots', st: '1-3', d: 'Someone is crying beside the well. The Gloam has been here for a long time.', bg: 'starwell', k: 1.25, f: ['mourner'], gold: 90, light: 130, iron: 3, xp: 120, writ: 4, boss: 1 }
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
  caelum: [[['Duelist', { dmg: 2 }], ['Patient Blade', { yr: 25 }]], [['First Stroke', { first: 2 }], ['Guard of the Roots', { ward: 14 }]], [['Wrath of the Leaf', { might: 3 }], ['Deathless', { hp: 25 }]]],
  sera: [[['Bright Lance', { dmg: 2 }], ['Star-Reader', { first: 1, yr: 10 }]], [['Dawn\'s Grace', { heal: 3 }], ['Gathering Light', { yr: 30 }]], [['Seventh Choir', { dmg: 3 }], ['Morning Veil', { ward: 18, hp: 10 }]]],
  ardan: [[['Steady Hand', { dmg: 2 }], ['Root and Branch', { wp: 2 }]], [['Old Friend of the Tree', { heal: 3 }], ['Long Watch', { ward: 14 }]], [['A Thousand Years', { hp: 24 }], ['Equal to a God', { dmg: 5 }]]],
  rowan: [[['Bulwark', { wp: 3 }], ['Thorned', { dmg: 3 }]], [['Standing Guard', { ward: 12 }], ['Iron Constitution', { hp: 22 }]], [['Last One Standing', { wp: 4, hp: 10 }], ['Oathbreaker\'s Bane', { dmg: 5 }]]],
  lyra: [[['Steady Hands', { heal: 3 }], ['Sharp Tongue', { dmg: 3 }]], [['Well Prepared', { first: 2 }], ['Open Door', { wp: 3 }]], [['Nobody Dies Today', { heal: 5 }], ['Field Surgeon', { hp: 18, wp: 3 }]]],
  wren: [[['Hot Blood', { burn: 2 }], ['Quick Hands', { dmg: 2 }]], [['Reckless', { might: 2 }], ['Smoke and Mirrors', { ward: 12 }]], [['Ashes to Ashes', { burn: 4 }], ['Old Debts', { dmg: 4 }]]]
};

// The character draw
const DRAW = { hero: .075, first: .015, gear: .25, pity: 10, peak: 50, echo: 5 }; // chance of a 4-star, of the First Hero, of equipment; a character is certain by `pity`, the First Hero by `peak`

// System mail, newest first. Give every letter its own id and never reuse one. gift is optional: gold, light, iron or writ.
const SYSMAIL = [
  { id: 'aurevia', date: '2026-12-20', title: 'A new story begins', text: `Greater Heavens has a new world, a new story and new heroes. Everyone starts Chapter I again.\n\nWatch a cutscene, then play as you like: fight in Battle, spend your crowns in the Shop, or draw new characters with Faded Writs.\n\nIf you played before, you keep your levels, weapons, equipment and items. What you spent on house repairs has been returned to your purse.`, gift: { writ: 10, gold: 100 } },
  { id: 'friends-open', date: '2026-12-18', title: 'Friends and letters', text: `You have an Account ID. Share it with people you know, or enter theirs on the Friends page. Once you are friends, you can see each other's character and write to each other.` }
];
