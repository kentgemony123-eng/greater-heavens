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
  ui_logo: 'art/logo.webp',
  ui_crest: 'art/crest.webp',
  ui_frame: 'art/frame.webp',
  ui_back: 'art/cardback.webp'
};

Object.assign(ART, Object.fromEntries(['starcut', 'aegis', 'stilled', 'falling', 'century', 'oath', 'dawn', 'vow', 'unbroken', 'breaker', 'edge', 'shade', 'leaves', 'firstoath', 'lights', 'ages'].map(k => ['card_' + k, `art/card/${k}.webp`])));
Object.assign(ART, Object.fromEntries(['rust', 'signet', 'dawnfall', 'oathshield', 'halberd', 'grimoire', 'moonstaff', 'cinders', 'ashmaker', 'elixir', 'starwater', 'phial', 'cur_gold', 'cur_light', 'cur_iron'].map(k => ['item_' + k, `art/item/${k}.webp`])));
ART.item_cur_writ = 'art/item/writ_faded.webp';
const FACES = { ardan: 'art/char/ardan_face.webp' }; // close-ups for battle portraits
const FLIP = ['hound', 'ardan']; // painted facing right, so mirrored when standing on the right


const CHARS = { // star: how rare the character is in the draw
  ardan: { n: 'Ardan Veyr', role: 'Memory of the First Hero', play: 1, star: 5, hp: 54, col: '#e9c983', bio: 'The first hero of Aurevia is gone, but Ysmera remembers him. This is the memory she kept, with his sword in its hand.' },
  mourner: { n: 'The Hollow Mourner', role: 'Enemy, a soul lost to the Gloam', foe: 1, beast: 1, col: '#a9c4d8' },
  hound: { n: 'Gloam Hound', role: 'Enemy, stone moved by dark matter', foe: 1, beast: 1, col: '#9fb0a6' },
  bailiff: { n: 'Hollow Guard', role: 'Enemy, armour with no one inside', foe: 1, col: '#8b8f9c' }
};

const PLACES = { chamber: 1, sky: 1, sylvarenne: 1, palace: 1, gloam: 1, chapel: 1, starwell: 1 };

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
  ages: { n: 'Rest of Ages', o: 'ardan', c: 1, fx: 'heal', x: 1, e: [{ k: 'heal', v: 7, all: 1 }] }
};
const DECKS = {
  ardan: ['edge', 'edge', 'starcut', 'shade', 'aegis', 'leaves', 'stilled']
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
  ardan: [[['Steady Hand', { dmg: 2 }], ['Root and Branch', { wp: 2 }]], [['Old Friend of the Tree', { heal: 3 }], ['Long Watch', { ward: 14 }]], [['A Thousand Years', { hp: 24 }], ['Equal to a God', { dmg: 5 }]]],
};

// The character draw
const DRAW = { hero: .075, first: .03, gear: .27, pity: 10, peak: 30, echo: 5 }; // chance of a 4-star, of the First Hero, of equipment; a character is certain by `pity`, the First Hero by `peak`

// System mail, newest first. Give every letter its own id and never reuse one. gift is optional: gold, light, iron or writ.
const SYSMAIL = [
  { id: 'one-account', date: '2026-12-20', title: 'One account, your own name', text: `Every player now has one account with a name of their own. You can change yours at any time on the Profile page.\n\nThe old characters have left the game. Ardan Veyr, the memory of the First Hero, now fights for every player. New heroes will join the draw when their paintings are ready.\n\nIf you had old characters, all the Hourlight spent on their levels is back in your purse, and you received 10 Faded Writs for each one you had drawn.`, gift: { writ: 5, light: 100 } },
  { id: 'aurevia', date: '2026-12-20', title: 'A new story begins', text: `Greater Heavens has a new world and a new story. Everyone starts Chapter I again.\n\nWatch a cutscene, then play as you like: fight in Battle, spend your crowns in the Shop, or use Faded Writs in the Draw.`, gift: { writ: 10, gold: 100 } },
  { id: 'friends-open', date: '2026-12-18', title: 'Friends and letters', text: `You have an Account ID. Share it with people you know, or enter theirs on the Friends page. Once you are friends, you can see each other's account level and write to each other.` }
];
