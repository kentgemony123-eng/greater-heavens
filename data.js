// THE GREATER HEAVENS: all content lives here (characters, skills, items, enemies, story).
// To make generated art permanent, publish the image beside this file and add its id here,
// e.g. const ART = { caelum: 'art/caelum.png', bg_crypt: 'art/crypt.jpg' };
const ART = {
  bailiff: 'art/char/bailiff.webp',
  caelum: 'art/char/caelum.webp',
  hound: 'art/char/hound.webp',
  lyra: 'art/char/lyra.webp',
  maelis: 'art/char/maelis.webp',
  malrec: 'art/char/malrec.webp',
  mourner: 'art/char/mourner.webp',
  osric: 'art/char/osric.webp',
  rowan: 'art/char/rowan.webp',
  sera: 'art/char/sera.webp',
  voss: 'art/char/voss.webp',
  wren: 'art/char/wren.webp',
  bg_heavens: 'art/heavens.webp',
  bg_crypt: 'art/crypt.webp',
  bg_hall: 'art/hall.webp',
  bg_gate: 'art/gate.webp',
  bg_lowmere: 'art/gate.webp', // until Lowmere has its own painting
  bg_chapel: 'art/chapel.webp',
  bg_starwell: 'art/starwell.webp',
  bg_court: 'art/court.webp',
  ui_menu: 'art/menu.webp',
  ui_logo: 'art/logo.webp',
  ui_crest: 'art/crest.webp',
  ui_frame: 'art/frame.webp',
  ui_back: 'art/cardback.webp'
};

Object.assign(ART, Object.fromEntries(['starcut', 'aegis', 'stilled', 'falling', 'century', 'oath', 'choir', 'dawn', 'thread', 'wall', 'thorn', 'vow', 'unbroken', 'breaker', 'mend', 'needle', 'hymn', 'breath', 'sanctuary', 'dart', 'dance', 'wildfire', 'kindle', 'phoenix'].map(k => ['card_' + k, `art/card/${k}.webp`])));
Object.assign(ART, Object.fromEntries(['rust', 'signet', 'dawnfall', 'oathshield', 'halberd', 'grimoire', 'moonstaff', 'cinders', 'ashmaker', 'elixir', 'starwater', 'phial', 'cur_gold', 'cur_light', 'cur_iron', 'cur_ren', 'writ', 'writ_faded'].map(k => ['item_' + k, `art/item/${k}.webp`])));
const FACES = { caelum: 'art/char/caelum_face.webp', sera: 'art/char/sera_face.webp', rowan: 'art/char/rowan_face.webp', lyra: 'art/char/lyra_face.webp', wren: 'art/char/wren_face.webp' }; // close-ups for battle portraits
const FLIP = ['maelis', 'osric', 'voss', 'lyra', 'wren', 'hound']; // painted facing right, so mirrored when standing on the right
const BAKED = {"bailiff": 456164, "caelum": 372628, "hound": 525384, "lyra": 509090, "maelis": 497852, "malrec": 468204, "mourner": 470970, "osric": 338906, "rowan": 537954, "sera": 455066, "voss": 658762, "wren": 378682}; // sizes of placed images that are now built in

const STYLE = 'Painterly semi-realistic anime fantasy illustration, high detail, elegant noble-house drama, rich velvet and engraved gilt metal, soft rim light from upper left, palette of deep oxblood red, pearl white, antique gold and pale celestial blue.';
const CUT = 'Single character, three-quarter body from the knees up, facing slightly toward the viewer, centred, full head and hair in frame, isolated on a plain transparent background, no text, no watermark. Portrait 2:3, 1024x1536.';

const CHARS = {
  caelum: { n: 'Caelum Ermandor', role: 'Main character (male)', play: 1, hp: 40, col: '#8fd8ee',
    bio: 'He slept for a hundred years while his soul searched the stars for the lost gods. Calm, dry and old-fashioned in his manners. Like his twin, he can raise Heavenly Pillars from nothing.',
    p: 'A noble young man aged 24, tall and lean, silver-white swept hair to the jaw, pale sky-blue eyes with a faint clock-ring in the iris, calm aristocratic expression. He wears an antique oxblood military coat a century out of fashion, high collar, gilt embroidery of a seven-pointed star, pearl cravat, half cape on one shoulder. He holds a slender longsword whose blade glows with pale blue starlight.' },
  sera: { n: 'Seraphine Ermandor', role: 'Main character (female)', play: 1, hp: 36, col: '#8fd8ee',
    bio: 'Caelum\'s twin. Quick, warm, and used to being the cleverest person in the room. She can raise Heavenly Pillars from nothing, and calls down lances of starlight. The twin you do not choose stays in the other realms, holding the door.',
    p: 'A noble young woman aged 24, graceful and upright, very long silver-white hair with a centre parting and a thin gilt circlet, pale sky-blue eyes with a faint clock-ring in the iris, confident half smile. She wears a formal oxblood velvet riding gown with a fitted bodice, high neckline, gilt embroidery of a seven-pointed star and pearl-white sleeves. Small lances of pale blue starlight float around her raised hand.' },
  rowan: { n: 'Rowan Thorne', role: 'The last knight, shield', play: 1, hp: 50, col: '#c9d3dc',
    bio: 'Four generations of Thornes guarded the sleeping heir. Rowan is the last, unpaid for three years, and still polishes the armour every night.',
    p: 'A loyal knight aged 32, broad-shouldered, short dark brown hair, warm brown skin, steady hazel eyes, a scar across one eyebrow. He wears dented but carefully polished steel plate over a faded oxblood tabard bearing a seven-pointed star, and carries a tall tower shield engraved with thorn vines.' },
  lyra: { n: 'Lyra Vale', role: 'Physician and archivist, healer', play: 1, hp: 34, col: '#b9e6c9',
    bio: 'She spent six years in a ruined chapel studying the two sleepers, and proved that the vein of vitality was never dead. She talks to patients gently and to nobles less so.',
    p: 'A scholar physician aged 27, light brown hair in a loose bun with a straight fringe, round gilt spectacles, soft green eyes, freckles, kind but tired expression. She wears a pearl-white physician robe with sage green trim, a leather satchel of vials and a silver stethoscope-like charm, and holds an open grimoire with glowing silver leaves rising from the pages.' },
  wren: { n: 'Wren Ashlock', role: 'Ember duelist, burn damage', play: 1, hp: 36, col: '#ff9a5c',
    bio: 'A duelist for hire with a burning debt of her own to House Draven. First an enemy, then the loudest ally in the house.',
    p: 'A daring duelist aged 26, choppy chin-length copper red hair, amber eyes, tan skin, a confident smirk. She wears a short charcoal leather coat with ember-orange lining, fingerless gloves and belts of small knives, and holds twin curved daggers with glowing ember edges, sparks drifting around her.' },
  maelis: { n: 'Lady Maelis Ermandor', role: 'Current head of the house, ally', col: '#e6b9c4',
    bio: 'Descended from the twins\' cousins, 29, and the last person holding the roof up. She has sold everything except the name.',
    p: 'A proud noblewoman aged 29, dark auburn hair in an elegant braided updo, grey-blue eyes with tired shadows, composed expression. She wears a once-fine wine-coloured gown mended at the cuffs, a fur-trimmed shawl and an iron ring of house keys at her belt.' },
  osric: { n: 'Osric Penhallow', role: 'The old steward, ally', col: '#d8cdbd',
    bio: 'Steward for fifty-one years. His grandfather poured the twins\' last cup.',
    p: 'A dignified elderly steward aged 78, thin white hair at the sides, neat white beard, kind grey eyes, straight posture. He wears a worn black tailcoat with gilt buttons and white gloves, and holds a brass candelabra with three lit candles.' },
  voss: { n: 'Baron Hadrik Voss', role: 'Villain, the debt collector', foe: 1, col: '#c9a24a',
    bio: 'House Draven\'s collector. Every ruined family in the valley has his signature on the last page.',
    p: 'A smug baron aged 45, heavyset, slicked black hair, thin waxed moustache, narrow eyes. He wears an overdecorated mustard-gold brocade coat with a black fur collar and too many rings, and carries a ledger on a chain and an iron-headed cane.' },
  malrec: { n: 'Duke Malrec Draven', role: 'Main villain of Chapter I', foe: 1, col: '#b06cff',
    bio: 'The twins\' closest friend a hundred years ago. He should be 126 years old. He looks thirty, because he has been living on stolen vitality. He is filling a black cup for something that speaks to him in the dark.',
    p: 'A beautiful and sinister duke who looks 30, long straight black hair, very pale skin, violet eyes, cold courteous smile. He wears a black and deep violet ducal coat with raven feather mantle and a thin spiked black crown. Threads of stolen golden time, like broken clock hands, coil around his open hand.' },
  mourner: { n: 'The Hollow Mourner', role: 'Villain, spirit of the star-well', foe: 1, beast: 1, col: '#a9c4d8',
    bio: 'Grief that forgot who it was grieving for. Once she was Lady Isaure, the twins\' mother.',
    p: 'A tall ghostly mourning lady, face hidden behind a long torn pearl-grey veil with only two pale blue lights for eyes, floating ragged court gown dissolving into mist, long thin hands held to her chest, a cracked seven-pointed star brooch glowing faintly, tragic rather than gory.' },
  hound: { n: 'Crypt Hound', role: 'Enemy, tomb guardian gone wrong', foe: 1, beast: 1, col: '#9fb0a6',
    bio: 'Stone guard dogs of the crypt, set moving by someone who wanted the sleepers to stay asleep.',
    p: 'A large stone guardian hound come to life, cracked grey marble body, violet light glowing through the cracks and eyes, broken gilt collar with a star crest, snarling low stance.' },
  bailiff: { n: 'Draven Bailiff', role: 'Enemy, hired guard', foe: 1, col: '#8b8f9c',
    bio: 'Paid by the door. Paid double if the door was locked.',
    p: 'An anonymous armoured guard in a closed black steel helmet with a narrow visor, violet tabard with a raven crest, heavy halberd, imposing stance.' }
};

const PLACES = {
  heavens: { n: 'Title: the Greater Heavens', p: 'A vast twilight sky in oxblood and rose, enormous gilt astrolabe rings turning among seven pale blue stars, one star dark, a ruined noble castle on a hill in silhouette below, sea of clouds.' },
  crypt: { n: 'The crypt of the sleepers', p: 'An underground noble crypt with rows of pointed arches, two ornate stone sarcophagi side by side, one open and glowing pale blue, dust in a single shaft of light.' },
  hall: { n: 'The great hall of Ermandor', p: 'A faded great hall, tall arched windows at dusk, torn oxblood banners with a seven-pointed star, pale rectangles on the walls where paintings were sold, one long table, a few candles.' },
  gate: { n: 'The manor gates', p: 'A crumbling noble manor on a hill at sunset seen through open wrought-iron gates, missing roof tiles, a single lit window, black carriages waiting on the road.' },
  lowmere: { n: 'Lowmere village', p: 'A small medieval valley village at dusk: stone cottages with thatched roofs around a quiet square, a small shrine whose wooden door has contracts nailed to it, a cold blacksmith forge, a river with a ferry and a tall wooden pole covered in carved lines, unharvested golden fields, a ruined noble manor on the hill above.' },
  chapel: { n: 'The ruined chapel', p: 'A roofless gothic chapel with a broken rose window, moonlight, ivy, piles of books and medicine jars on the altar.' },
  starwell: { n: 'The star-well', p: 'A circular underground well filled with liquid starlight, stone steps leading down, cracked celestial carvings, pale blue light on the ceiling, mist.' },
  court: { n: 'The Court of Peers', p: 'A grand pearl marble throne court at night, tall columns, oxblood carpet, seven high seats with one empty and draped in black, violet torchlight.' }
};

// k: dmg ward heal burn mark weak draw en yr might | v value | h hits | all: every target
const CARDS = {
  starcut: { n: 'Star-Cut', o: 'mc', c: 1, fx: 'slash', e: [{ k: 'dmg', v: 7 }], a: 'a single arc of pale blue starlight cutting through darkness' },
  aegis: { n: 'Ermandor Aegis', o: 'mc', c: 1, fx: 'shield', e: [{ k: 'ward', v: 7 }], a: 'a glowing seven-pointed star shield of gilt and blue light' },
  stilled: { n: 'Stilled Hour', o: 'mc', c: 1, fx: 'clock', e: [{ k: 'weak', v: 2 }, { k: 'draw', v: 1 }, { k: 'yr', v: 8 }], a: 'a frozen clock face with shattered glass hanging still in the air' },
  falling: { n: 'Falling Heaven', o: 'caelum', c: 2, fx: 'stars', e: [{ k: 'dmg', v: 17 }], a: 'a swordsman bringing down a comet with his blade' },
  century: { n: 'Blade of the Lost Century', o: 'caelum', c: 2, fx: 'slash', x: 1, e: [{ k: 'dmg', v: 7, h: 3 }], a: 'three overlapping sword strokes made of old clock hands' },
  oath: { n: 'Oath of the Heir', o: 'caelum', c: 1, fx: 'clock', x: 1, e: [{ k: 'might', v: 2 }, { k: 'draw', v: 1 }], a: 'a hand on a sword hilt, a star burning above it' },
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
  phoenix: { n: 'Phoenix Cut', o: 'wren', c: 2, fx: 'fire', x: 1, e: [{ k: 'dmg', v: 13 }, { k: 'burn', v: 5 }], a: 'twin daggers opening into burning wings' }
};
const DECKS = {
  caelum: ['starcut', 'starcut', 'aegis', 'stilled', 'falling'],
  sera: ['starcut', 'starcut', 'aegis', 'stilled', 'choir'],
  rowan: ['wall', 'wall', 'thorn', 'vow'],
  lyra: ['mend', 'needle', 'needle', 'hymn'],
  wren: ['dart', 'dart', 'dance', 'wildfire']
};

const WEAPONS = {
  rust: { n: 'Crypt-Rusted Blade', o: 'mc', s: { dmg: 1 }, p: 'an old noble longsword, rusted blade, faint blue glow in the fuller, gilt star pommel' },
  signet: { n: 'Signet of the First House', o: 'mc', s: { yr: 25 }, g: 90, p: 'a heavy gilt signet ring with a seven-pointed star and a pale blue gem' },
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
const ROOMS = {
  forge: { n: 'The Forge', t: ['Cold for a hundred years.', 'Attacks deal 1 more damage.', 'Attacks deal 2 more damage.'], g: [60, 110] },
  infirmary: { n: 'The Infirmary', t: ['Two beds and a leak.', 'Everyone gains 6 max health.', 'Everyone gains 12 max health.'], g: [50, 100] },
  walls: { n: 'The Curtain Wall', t: ['Mostly ivy.', 'Start battles with 5 ward.', 'Start battles with 10 ward.'], g: [50, 100] },
  observatory: { n: 'The Observatory', t: ['The dome will not turn.', 'Your pillar starts battles at 15%.', 'Your pillar starts battles at 30%.'], g: [60, 110] }
};

// moves: atk(v,h,all) ward str drain steal
const FOES = { // c: whose portrait to use
  hound: { hp: 28, m: [{ k: 'atk', v: 7, n: 'Bite' }, { k: 'atk', v: 3, h: 2, n: 'Rake' }, { k: 'ward', v: 5, n: 'Stone hide' }] },
  voss: { hp: 90, m: [{ k: 'atk', v: 12, n: 'Iron cane' }, { k: 'bind', v: 1, n: 'Sign here' }, { k: 'atk', v: 6, all: 1, n: 'Foreclosure' }, { k: 'str', v: 2, n: 'Compound interest' }, { k: 'ward', v: 10, n: 'Fine print' }] },
  bailiff: { hp: 36, m: [{ k: 'ward', v: 6, n: 'Bar the door' }, { k: 'atk', v: 9, n: 'Halberd' }, { k: 'atk', v: 8, n: 'Halberd' }] },
  wren: { hp: 216, m: [{ k: 'atk', v: 7, h: 3, n: 'Ashen Dance' }, { k: 'ward', v: 14, n: 'Smoke step' }, { k: 'atk', v: 28, n: 'Phoenix Cut' }, { k: 'atk', v: 13, all: 1, n: 'Wildfire' }] },
  voss2: { c: 'voss', n: 'Baron Voss, cornered', hp: 214, m: [{ k: 'bind', v: 1, n: 'Sign here' }, { k: 'atk', v: 12, all: 1, n: 'Seize the collateral' }, { k: 'atk', v: 24, n: 'Iron cane' }, { k: 'drain', v: 19, n: 'A living document' }, { k: 'str', v: 3, n: 'Compound interest' }] },
  captain: { c: 'bailiff', n: 'Draven Captain', hp: 112, m: [{ k: 'atk', v: 16, n: 'Heavy halberd' }, { k: 'ward', v: 12, n: 'Hold the line' }, { k: 'atk', v: 9, all: 1, n: 'Wide sweep' }, { k: 'str', v: 2, n: 'Bark orders' }] },
  mourner: { hp: 310, m: [{ k: 'atk', v: 14, all: 1, n: 'Wail' }, { k: 'steal', v: 25, n: 'Forgetting' }, { k: 'drain', v: 28, n: 'Cold embrace' }, { k: 'bind', v: 1, n: 'Hush' }, { k: 'str', v: 3, n: 'Deepening grief' }, { k: 'atk', v: 34, n: 'Grasping veil' }] },
  guard: { c: 'bailiff', n: 'Court Guard', hp: 204, m: [{ k: 'atk', v: 22, n: 'Halberd' }, { k: 'ward', v: 16, n: 'Hold the line' }, { k: 'atk', v: 13, all: 1, n: 'Wide sweep' }, { k: 'str', v: 3, n: 'Bark orders' }] },
  malrec: { hp: 468, m: [{ k: 'atk', v: 33, n: 'Raven edge' }, { k: 'atk', v: 18, all: 1, n: 'Hundred winters' }, { k: 'steal', v: 35, n: 'Stolen hour' }, { k: 'bind', v: 1, n: 'Small print' }, { k: 'drain', v: 30, n: 'Borrowed youth' }, { k: 'atk', v: 10, h: 4, n: 'Broken clock hands' }] },
  malrec2: { c: 'malrec', n: 'Malrec, who drank the valley', hp: 532, m: [{ k: 'atk', v: 22, all: 1, n: 'Every stolen year' }, { k: 'bind', v: 1, n: 'Small print' }, { k: 'drain', v: 38, n: 'Borrowed youth' }, { k: 'atk', v: 12, h: 4, n: 'Broken clock hands' }, { k: 'str', v: 4, n: 'Thirst' }, { k: 'atk', v: 46, n: 'The midnight bell' }] }
};
const FIGHTS = { // light: starlight for levels, iron: for weapons
  hounds: { n: 'The Stone Guardians', al: 1, help: ['rowan'], bg: 'crypt', f: ['hound', 'hound'], gold: 50, light: 70, iron: 1, tip: 'Tap a card to play it. The banner over each enemy shows what it will do next. Ward absorbs damage until your next turn.' },
  voss: { n: 'The Collector at the Gate', al: 3, help: ['rowan'], bg: 'gate', f: ['voss', 'bailiff'], gold: 110, light: 130, iron: 2, tip: 'Every skill fills the blue bar. At 100%, you can raise a Heavenly Pillar.' },
  wren: { n: 'The Ember Duelist', al: 5, help: ['rowan', 'lyra'], bg: 'chapel', f: ['wren'], gold: 90, light: 170, iron: 2 },
  seizure: { n: 'Seize the Collateral', al: 6, help: ['wren', 'lyra'], bg: 'hall', f: ['voss2', 'captain'], gold: 130, light: 230, iron: 3 },
  mourner: { n: 'The Hollow Mourner', al: 7, help: ['rowan', 'lyra'], bg: 'starwell', f: ['mourner'], gold: 120, light: 300, iron: 3 },
  doors: { n: 'The Doors of the Court', al: 9, help: ['rowan', 'wren'], bg: 'court', f: ['guard', 'guard'], gold: 110, light: 260, iron: 3 },
  malrec: { n: 'The Duke Who Did Not Age', al: 10, help: ['lyra', 'wren'], bg: 'court', f: ['malrec'], gold: 120, light: 300, iron: 3 },
  malrec2: { n: 'A Hundred Years Thirsty', al: 11, help: ['rowan', 'lyra'], bg: 'court', f: ['malrec2'], gold: 250, light: 500, iron: 5, tip: 'He grows stronger the longer this lasts. Save your ward for the midnight bell.' },
  patrol1: { n: 'Patrol: the lower crypt', d: 'Two stone hounds still prowl the stairs.', act: 1, bg: 'crypt', f: ['hound', 'hound'], gold: 25, light: 50, iron: 1, patrol: 1, xp: 25 },
  patrol2: { n: 'Patrol: the Lowmere road', d: 'Draven men are watching the village.', act: 2, bg: 'lowmere', f: ['captain', 'bailiff'], gold: 45, light: 120, iron: 2, patrol: 1, xp: 35 },
  patrol3: { n: 'Patrol: the city gate', d: 'Two captains, well paid and well rested.', act: 3, bg: 'gate', f: ['guard', 'captain'], gold: 70, light: 220, iron: 3, patrol: 1, xp: 45 },
  sq_hound: { n: 'The Dog That Stayed', al: 2, help: ['rowan'], bg: 'crypt', f: ['hound', 'hound', 'hound'], gold: 20, light: 40, iron: 1, patrol: 2 },
  sq_forge: { n: 'Cold Iron', al: 3, help: ['rowan'], bg: 'hall', f: ['bailiff', 'bailiff'], gold: 25, light: 50, iron: 1, patrol: 2 },
  sq_road: { n: 'Seeds for Marta', al: 4, help: ['rowan'], bg: 'lowmere', f: ['bailiff', 'captain'], gold: 30, light: 60, iron: 1, patrol: 2 },
  sq_wall: { n: 'The Man on the Wall', al: 7, help: ['wren', 'rowan'], bg: 'gate', f: ['captain', 'captain'], gold: 40, light: 100, iron: 2, patrol: 2 },
  sq_gate: { n: 'Paid by the Door', al: 10, help: ['rowan', 'lyra'], bg: 'gate', f: ['guard', 'captain'], gold: 60, light: 160, iron: 2, patrol: 2 }
};

// Building a character
const CAP = [5, 5, 9, 15]; // highest level in each act
const levelCost = l => 36 + 24 * l;
const forgeCost = w => ({ gold: 30 * (w + 1), iron: w + 1 });
const TAL = [4, 8, 12];
const TALENTS = { // two choices at each level in TAL
  caelum: [[['Duelist', { dmg: 2 }], ['Patient Blade', { yr: 25 }]], [['First Stroke', { first: 2 }], ['Grandfather\'s Guard', { ward: 14 }]], [['Wrath of the Heir', { might: 3 }], ['Deathless', { hp: 25 }]]],
  sera: [[['Bright Lance', { dmg: 2 }], ['Star-Reader', { first: 1, yr: 10 }]], [['Dawn\'s Grace', { heal: 3 }], ['Gathering Light', { yr: 30 }]], [['Seventh Choir', { dmg: 3 }], ['Morning Veil', { ward: 18, hp: 10 }]]],
  rowan: [[['Bulwark', { wp: 3 }], ['Thorned', { dmg: 3 }]], [['Standing Guard', { ward: 12 }], ['Iron Constitution', { hp: 22 }]], [['Last of the Thornes', { wp: 4, hp: 10 }], ['Oathbreaker\'s Bane', { dmg: 5 }]]],
  lyra: [[['Steady Hands', { heal: 3 }], ['Sharp Tongue', { dmg: 3 }]], [['Well Prepared', { first: 2 }], ['House Calls', { wp: 3 }]], [['Nobody Dies Today', { heal: 5 }], ['Field Surgeon', { hp: 18, wp: 3 }]]],
  wren: [[['Hot Blood', { burn: 2 }], ['Quick Hands', { dmg: 2 }]], [['Reckless', { might: 2 }], ['Smoke and Mirrors', { ward: 12 }]], [['Ashes to Ashes', { burn: 4 }], ['For Tobin', { dmg: 4 }]]]
};

const UIPROMPTS = {
  ui_menu: { n: 'Menu background', p: 'Dark oxblood velvet wall panel with faint damask pattern of seven-pointed stars, thin engraved antique gold border along the edges, small astrolabe ornaments in the four corners, soft candlelight glow at the top, very dark and low contrast in the centre so white text stays readable. No people, no text. Landscape 16:9, 1920x1080.' },
  ui_logo: { n: 'Game logo', p: 'Ornate fantasy title lettering reading "Greater Heavens", engraved antique gilt on transparent background, a seven-pointed star and thin astrolabe ring behind the letters, noble and elegant. Landscape 3:1.' },
  ui_crest: { n: 'House Ermandor crest', p: 'Heraldic crest of a noble house, seven-pointed pale blue star above an open gate with two crossed keys, oxblood shield, antique gilt frame, transparent background. Square 1:1.' },
  ui_frame: { n: 'Skill card frame', p: 'Ornate empty playing-card frame, oxblood enamel with engraved antique gilt border and small star corners, pointed-arch window at the top, blank panel below for text, centre transparent. Portrait 5:7.' },
  ui_back: { n: 'Skill card back', p: 'Ornate card back, symmetrical astrolabe and seven-pointed star in antique gilt on oxblood velvet. Portrait 5:7.' }
};

// System mail, newest first. Give every letter its own id and never reuse one. gift is optional: gold, light, iron or ren.
const SYSMAIL = [
  { id: 'retold', date: '2026-12-19', title: 'Chapter I has been rewritten', text: `Chapter I has a new story, and new side quests to go with it.\n\nIf you had already started, your story begins again from the first night. You keep your levels, account level, weapons, equipment and everything in your inventory.\n\nThe twins\' power has a name now. When the blue bar is full in battle, you can bring down a Heavenly Pillar on every enemy.`, gift: { light: 120 } },
  { id: 'allies', date: '2026-12-19', title: 'Classes, equipment and allies', text: `Every character now has a class: Fighter, Mage or Knight. Each class uses its own kind of weapon.\n\nA character can wear five things: a weapon, armor, braces, a charm and shoes. You can buy them in the shop, and some side quests give them too.\n\nYour heir is your own character. Rowan, Lyra and Wren are allies. They still fight beside you in quest battles, and they bring their own equipment. If you used Hourlight to raise their levels, it is back in your purse.`, gift: { gold: 100 } },
  { id: 'friends-open', date: '2026-12-18', title: 'Friends and letters', text: `The post road to Ermandor is open again.\n\nYou now have an Account ID. Share it with people you know, or enter theirs on the Friends page. Once you are friends, you can see each other's heir and write to each other.` },
  { id: 'welcome', date: '2026-12-17', title: 'Welcome, heir of Ermandor', text: `A hundred years is a long time to keep a house without you in it.\n\nWe have put something aside for your first days: a little coin, a little light, and one piece of Star Iron. Spend it well.`, gift: { gold: 100, light: 60, iron: 1 } }
];
