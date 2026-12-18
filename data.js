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
const FACES = { caelum: 'art/char/caelum_face.webp', sera: 'art/char/sera_face.webp', rowan: 'art/char/rowan_face.webp', lyra: 'art/char/lyra_face.webp', wren: 'art/char/wren_face.webp' }; // close-ups for battle portraits
const FLIP = ['maelis', 'osric', 'voss', 'lyra', 'wren', 'hound']; // painted facing right, so mirrored when standing on the right
const BAKED = {"bailiff": 456164, "caelum": 372628, "hound": 525384, "lyra": 509090, "maelis": 497852, "malrec": 468204, "mourner": 470970, "osric": 338906, "rowan": 537954, "sera": 455066, "voss": 658762, "wren": 378682}; // sizes of placed images that are now built in

const STYLE = 'Painterly semi-realistic anime fantasy illustration, high detail, elegant noble-house drama, rich velvet and engraved gilt metal, soft rim light from upper left, palette of deep oxblood red, pearl white, antique gold and pale celestial blue.';
const CUT = 'Single character, three-quarter body from the knees up, facing slightly toward the viewer, centred, full head and hair in frame, isolated on a plain transparent background, no text, no watermark. Portrait 2:3, 1024x1536.';

const CHARS = {
  caelum: { n: 'Caelum Ermandor', role: 'Main character (male)', play: 1, hp: 40, col: '#8fd8ee',
    bio: 'The heir who fell asleep at twenty-four and woke a century later. Calm, dry, old-fashioned in his manners, and furious underneath. Fights with a sword of stored time.',
    p: 'A noble young man aged 24, tall and lean, silver-white swept hair to the jaw, pale sky-blue eyes with a faint clock-ring in the iris, calm aristocratic expression. He wears an antique oxblood military coat a century out of fashion, high collar, gilt embroidery of a seven-pointed star, pearl cravat, half cape on one shoulder. He holds a slender longsword whose blade glows with pale blue starlight.' },
  sera: { n: 'Seraphine Ermandor', role: 'Main character (female)', play: 1, hp: 36, col: '#8fd8ee',
    bio: 'Caelum\'s twin. Quick, warm, and used to being the cleverest person in the room. Calls lances of starlight. Whichever twin you do not choose becomes the mystery of Chapter I.',
    p: 'A noble young woman aged 24, graceful and upright, very long silver-white hair with a centre parting and a thin gilt circlet, pale sky-blue eyes with a faint clock-ring in the iris, confident half smile. She wears a formal oxblood velvet riding gown with a fitted bodice, high neckline, gilt embroidery of a seven-pointed star and pearl-white sleeves. Small lances of pale blue starlight float around her raised hand.' },
  rowan: { n: 'Rowan Thorne', role: 'The last knight, shield', play: 1, hp: 50, col: '#c9d3dc',
    bio: 'Nine generations of Thornes swore to guard the sleeping heir. Rowan is the last, unpaid for three years, and still polishes the armour every night.',
    p: 'A loyal knight aged 32, broad-shouldered, short dark brown hair, warm brown skin, steady hazel eyes, a scar across one eyebrow. He wears dented but carefully polished steel plate over a faded oxblood tabard bearing a seven-pointed star, and carries a tall tower shield engraved with thorn vines.' },
  lyra: { n: 'Lyra Vale', role: 'Physician and archivist, healer', play: 1, hp: 34, col: '#b9e6c9',
    bio: 'She spent six years in a ruined chapel proving the heir\'s sleep was not an illness. She talks to patients gently and to nobles less so.',
    p: 'A scholar physician aged 27, light brown hair in a loose bun with a straight fringe, round gilt spectacles, soft green eyes, freckles, kind but tired expression. She wears a pearl-white physician robe with sage green trim, a leather satchel of vials and a silver stethoscope-like charm, and holds an open grimoire with glowing silver leaves rising from the pages.' },
  wren: { n: 'Wren Ashlock', role: 'Ember duelist, burn damage', play: 1, hp: 36, col: '#ff9a5c',
    bio: 'A duelist for hire with a burning debt of her own to House Draven. First an enemy, then the loudest ally in the house.',
    p: 'A daring duelist aged 26, choppy chin-length copper red hair, amber eyes, tan skin, a confident smirk. She wears a short charcoal leather coat with ember-orange lining, fingerless gloves and belts of small knives, and holds twin curved daggers with glowing ember edges, sparks drifting around her.' },
  maelis: { n: 'Lady Maelis Ermandor', role: 'Current head of the house, ally', col: '#e6b9c4',
    bio: 'Great-grandniece of the twins, 29, and the last person holding the roof up. She has sold everything except the name.',
    p: 'A proud noblewoman aged 29, dark auburn hair in an elegant braided updo, grey-blue eyes with tired shadows, composed expression. She wears a once-fine wine-coloured gown mended at the cuffs, a fur-trimmed shawl and an iron ring of house keys at her belt.' },
  osric: { n: 'Osric Penhallow', role: 'The old steward, ally', col: '#d8cdbd',
    bio: 'Steward for fifty-one years. His grandfather served the twins tea on the night they fell asleep.',
    p: 'A dignified elderly steward aged 78, thin white hair at the sides, neat white beard, kind grey eyes, straight posture. He wears a worn black tailcoat with gilt buttons and white gloves, and holds a brass candelabra with three lit candles.' },
  voss: { n: 'Baron Hadrik Voss', role: 'Villain, the debt collector', foe: 1, col: '#c9a24a',
    bio: 'House Draven\'s collector. Every ruined family in the valley has his signature on the last page.',
    p: 'A smug baron aged 45, heavyset, slicked black hair, thin waxed moustache, narrow eyes. He wears an overdecorated mustard-gold brocade coat with a black fur collar and too many rings, and carries a ledger on a chain and an iron-headed cane.' },
  malrec: { n: 'Duke Malrec Draven', role: 'Main villain of Chapter I', foe: 1, col: '#b06cff',
    bio: 'The twins\' closest friend a hundred years ago. He should be 126 years old. He looks thirty, because he has been living on the years he stole.',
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
  forge: { n: 'The Forge', t: ['Cold for thirty years.', 'Attacks deal 1 more damage.', 'Attacks deal 2 more damage.'], g: [60, 110] },
  infirmary: { n: 'The Infirmary', t: ['Two beds and a leak.', 'Everyone gains 6 max health.', 'Everyone gains 12 max health.'], g: [50, 100] },
  walls: { n: 'The Curtain Wall', t: ['Mostly ivy.', 'Start battles with 5 ward.', 'Start battles with 10 ward.'], g: [50, 100] },
  observatory: { n: 'The Observatory', t: ['The dome will not turn.', 'Start battles with 15 years.', 'Start battles with 30 years.'], g: [60, 110] }
};

// moves: atk(v,h,all) ward str drain steal
const FOES = {
  hound: { hp: 24, m: [{ k: 'atk', v: 6, n: 'Bite' }, { k: 'atk', v: 3, h: 2, n: 'Rake' }, { k: 'ward', v: 5, n: 'Stone hide' }] },
  voss: { hp: 64, m: [{ k: 'atk', v: 11, n: 'Iron cane' }, { k: 'str', v: 2, n: 'Compound interest' }, { k: 'atk', v: 6, all: 1, n: 'Foreclosure' }, { k: 'ward', v: 9, n: 'Fine print' }] },
  bailiff: { hp: 30, m: [{ k: 'ward', v: 6, n: 'Bar the door' }, { k: 'atk', v: 7, n: 'Halberd' }, { k: 'atk', v: 7, n: 'Halberd' }] },
  wren: { hp: 105, m: [{ k: 'atk', v: 5, h: 3, n: 'Ashen Dance' }, { k: 'ward', v: 10, n: 'Smoke step' }, { k: 'atk', v: 18, n: 'Phoenix Cut' }, { k: 'atk', v: 8, all: 1, n: 'Wildfire' }] },
  mourner: { hp: 175, m: [{ k: 'atk', v: 8, all: 1, n: 'Wail' }, { k: 'steal', v: 25, n: 'Forgetting' }, { k: 'drain', v: 17, n: 'Cold embrace' }, { k: 'str', v: 2, n: 'Deepening grief' }, { k: 'atk', v: 20, n: 'Grasping veil' }] },
  malrec: { hp: 250, m: [{ k: 'atk', v: 20, n: 'Raven edge' }, { k: 'atk', v: 11, all: 1, n: 'Hundred winters' }, { k: 'steal', v: 35, n: 'Stolen hour' }, { k: 'drain', v: 19, n: 'Borrowed youth' }, { k: 'str', v: 3, n: 'Ducal authority' }, { k: 'atk', v: 6, h: 4, n: 'Broken clock hands' }] }
};
const FIGHTS = {
  hounds: { n: 'The Stone Guardians', bg: 'crypt', f: ['hound', 'hound'], gold: 60, tip: 'Tap a card to play it. The banner over each enemy shows what it will do next. Ward absorbs damage until your next turn.' },
  voss: { n: 'The Collector at the Gate', bg: 'gate', f: ['voss', 'bailiff'], gold: 110, tip: 'Every skill gathers years. At 100, the heir can spend the lost century.' },
  wren: { n: 'The Ember Duelist', bg: 'chapel', f: ['wren'], gold: 90 },
  mourner: { n: 'The Hollow Mourner', bg: 'starwell', f: ['mourner'], gold: 140 },
  malrec: { n: 'The Duke Who Did Not Age', bg: 'court', f: ['malrec'], gold: 200 }
};

// {N} player name, {T} the other twin. 'mc' speaks as the player.
const STORY = [
  ['title', 'Chapter I', 'The Fallen House of Ermandor'],
  ['bg', 'heavens'],
  ['say', '', 'There are seven Greater Heavens, and each one lends its star to a single noble house.'],
  ['say', '', 'For nine hundred years the seventh star belonged to House Ermandor. Then, in one night, both of its heirs fell asleep and would not wake.'],
  ['say', '', 'The star went dark. The house went on without it, for a while.'],
  ['bg', 'crypt'],
  ['say', '', 'Dust. Cold stone. The sound of one slow heartbeat, and then, after a hundred years, another.'],
  ['say', 'mc', 'This is not my bedroom.'],
  ['say', 'rowan', 'Saints and stars. You sat up. You actually sat up.'],
  ['say', 'mc', 'You are standing in my light, sir. Who are you, and why am I in a coffin?'],
  ['say', 'rowan', 'Rowan Thorne. My family has guarded this door for nine generations. You have been asleep for one hundred years.'],
  ['choice', 'A hundred years.', [
    ['"Then you have been very patient. Thank you."', { ren: 1, trust: 1 }, ['rowan', 'Nobody has ever... You are welcome, my liege.']],
    ['"Where is {T}? Where is my twin?"', { twin: 1 }, ['rowan', 'In the other coffin, beside you. It has never been opened. I swear it.']],
    ['"Is there anything to eat?"', { item: 'elixir' }, ['rowan', 'I have half a cheese and a tonic. Take the tonic. Trust me about the cheese.']]]],
  ['say', '', 'Behind him, something heavy moves. The stone hounds at the foot of the stairs have turned their heads.'],
  ['say', 'rowan', 'Those are statues. Those have always been statues.'],
  ['say', 'mc', 'Someone left them here to make sure I stayed asleep. Give me that sword.'],
  ['say', 'rowan', 'It is rusted through!'],
  ['say', '', 'Your fingers close on the hilt. Every year you slept is still inside you, unspent, and now it answers.'],
  ['join', 'rowan'],
  ['battle', 'hounds'],
  ['say', 'rowan', 'The blade lit up. My grandmother used to say the seventh star would come back one day. I thought she was being kind.'],
  ['say', 'mc', 'I can feel it, Rowan. A whole century, folded up like a letter. I think I can spend it.'],
  ['bg', 'hall'],
  ['say', '', 'Upstairs, the great hall is smaller than you remember. Or only emptier. Pale squares mark the walls where the paintings hung.'],
  ['say', 'osric', 'Tea, my liege? My grandfather poured your last cup. I should like to do better than he did.'],
  ['say', 'maelis', 'Osric, please sit down. And you. If this is a trick, it is a cruel one. I am Maelis Ermandor, and I am the last of us.'],
  ['say', 'mc', 'You have my mother\'s frown. How bad is it, cousin?'],
  ['say', 'maelis', 'We owe forty thousand crowns to House Draven. In three nights the Court of Peers strikes our name from the rolls. After that there is no House Ermandor. Only a hill with a view.'],
  ['say', 'mc', 'Draven. Malrec Draven was my dearest friend.'],
  ['say', 'maelis', 'Then you will be glad to hear that he is well. He is the one who called in the debt.'],
  ['say', 'mc', 'Maelis. Malrec would be a hundred and twenty-six years old.'],
  ['say', '', 'Nobody in the hall says anything. Outside, carriage wheels stop on the gravel.'],
  ['bg', 'gate'],
  ['say', 'voss', 'Lady Maelis! I have come to count the furniture. Oh, you have a guest. How sweet. Is it for sale?'],
  ['choice', 'Baron Voss opens his ledger.', [
    ['"The name on that gate is mine. Take your hand off it."', { ren: 2, might: 1 }, ['voss', 'Bailiff! Remove this... this costume.']],
    ['Offer your mother\'s ring to buy one more day.', { gold: 60, ren: -1 }, ['voss', 'Pretty. Here is your change, I am not a thief. And now I shall take the house as well.']],
    ['"Read me the clause on seizure before the third night."', { ren: 1, item: 'starwater' }, ['voss', 'There is... no such clause. How inconvenient. Bailiff, be the clause.']]]],
  ['battle', 'voss'],
  ['say', 'voss', 'You cannot be real. He told us you would sleep forever! He promised!'],
  ['say', 'mc', 'He promised. Thank you, Baron. That is the most useful thing anyone has said to me in a century.'],
  ['say', 'maelis', 'He left his strongbox behind. It is mostly our own silver.'],
  ['say', 'mc', 'Then let us spend it on our own roof. Show me what is broken first.'],
  ['house', 'The first stones'],
  ['bg', 'chapel'],
  ['say', '', 'On the second morning Osric sends you to the old chapel, where a physician has been writing him letters about you for six years.'],
  ['say', 'lyra', 'Do not move. Pulse steady, eyes clear, complexion offensively good. Hello. I am Lyra Vale, and you are my entire thesis.'],
  ['say', 'mc', 'I hope I am a flattering one.'],
  ['say', 'lyra', 'You were never ill. Sleep leaves a body older. Yours did not age a day. Somebody took a hundred years out of you, and years have to go somewhere.'],
  ['say', 'mc', 'Into someone who should be a hundred and twenty-six.'],
  ['say', 'lyra', 'I need proof before the court will listen. And I am coming with you, because you are clearly going to get hurt.'],
  ['join', 'lyra'],
  ['say', 'wren', 'Lovely speech. Shame about the timing. I was paid to burn this chapel with the notes inside it.'],
  ['say', 'rowan', 'Wren Ashlock. Best blade for hire in the valley. I would like it noted that I am nervous.'],
  ['say', 'wren', 'Noted! Nothing personal, your antique highness.'],
  ['battle', 'wren'],
  ['say', 'wren', 'All right! All right. You hit like a cathedral falling over.'],
  ['choice', 'Wren is on one knee, still smiling.', [
    ['"What does Draven hold over you?"', { ren: 1, trustw: 1 }, ['wren', '...My brother\'s contract. Nobody has ever asked me that. Move over, Thorne, I am on your side now.']],
    ['"Whatever he pays, I will pay it honestly."', { gold: -30, weapon: 'ashmaker' }, ['wren', 'An honest noble. I really have seen everything. Here, I will even bring the good knife.']],
    ['"Go home. I do not fight people for owing money."', { ren: 2 }, ['wren', 'Home belongs to Draven too. So I suppose I will be staying with you.']]]],
  ['join', 'wren'],
  ['say', 'lyra', 'There is one place left that would remember that night. The star-well, under the manor. Nobody who goes down comes back with their name.'],
  ['house', 'Before the descent'],
  ['bg', 'starwell'],
  ['say', '', 'The stairs go down for a long time. At the bottom, a pool of starlight lies perfectly still, and someone is standing in it.'],
  ['say', 'mourner', 'Hush. They are sleeping. My children are sleeping. You must not wake them.'],
  ['say', 'mc', 'I know that voice.'],
  ['say', 'rowan', 'My liege, that thing is a hundred years of grief with hands. Please step back.'],
  ['say', 'mc', 'She waited for us. She waited until there was nothing left of her but the waiting.'],
  ['battle', 'mourner'],
  ['say', 'mourner', 'Oh. You are so tall. You were always going to be so tall.'],
  ['say', 'mc', 'Mother. I am awake. You can rest.'],
  ['say', 'mourner', 'He brought the cup himself. Malrec. He said it was only wine, he said it was only to help you sleep. Look in the water, {N}. It remembers.'],
  ['say', '', 'In the pool, a young duke pours two cups with a steady hand. Golden thread runs from your wrist to his, and the seventh star goes out.'],
  ['give', 'dawnfall'],
  ['say', '', 'When the water clears she is gone. A sword of pale light lies where she stood. Your mother kept it ready for you.'],
  ['say', 'lyra', 'The well kept the memory. I can bottle it. That is proof.'],
  ['say', 'wren', 'The court sits tonight. Please tell me we are going to ruin a party.'],
  ['house', 'The third night'],
  ['bg', 'court'],
  ['say', '', 'Seven high seats, and the seventh draped in black. The Peers turn as the doors open.'],
  ['say', 'maelis', 'House Ermandor answers the summons, and brings its heir.'],
  ['say', 'malrec', '{N}. You look exactly the same.'],
  ['say', 'mc', 'So do you, Malrec. That is rather the problem.'],
  ['choice', 'The whole court is listening.', [
    ['Pour the star-well\'s memory out on the marble.', { ren: 2, proof: 1 }, ['malrec', 'Ah. She kept it. I should have filled in that well.']],
    ['"You could have asked. I would have given you years."', { ren: 1, might: 2 }, ['malrec', 'Do not be kind to me. I have had a century to prepare for everything except that.']],
    ['Draw Dawnfall without a word.', { might: 3 }, ['malrec', 'No speech? You have changed after all.']]]],
  ['say', 'malrec', 'I was dying at twenty-six and you were going to live forever in songs. I only took what you were wasting. And I will have the rest.'],
  ['battle', 'malrec'],
  ['say', 'malrec', 'A hundred years... and you still win... by being liked.'],
  ['say', '', 'He ages as he smiles, ten years to a breath. But before the last thread snaps, he laughs.'],
  ['say', 'malrec', 'Did you never open the other coffin? Poor {N}. Ask yourself whose years I have been living on... since spring.'],
  ['bg', 'hall'],
  ['say', '', 'Over Ermandor, the seventh star burns for the first time in a century. The court has restored the name. The bells have not stopped.'],
  ['say', 'osric', 'Your tea, my liege. And, forgive me. Sir Rowan has opened the second coffin.'],
  ['say', 'rowan', 'It is empty. There is dust on the lid, but none inside. {T} walked out of there this spring.'],
  ['say', 'maelis', 'There was a note. The seal is Ermandor. The writing is fresh.'],
  ['say', '', '"Do not look for me, {N}. The other six heavens are lying to you too."'],
  ['end']
];

const ROADMAP = [
  ['Opening', 'Both Ermandor heirs fall into an unnatural sleep and the house\'s star goes dark. A hundred years later, one of them wakes in the crypt with a century of unspent time inside them.'],
  ['The debt', 'The house is three nights from being struck from the peerage. The creditor is Duke Malrec Draven, the heir\'s best friend, who has not aged.'],
  ['Rebuilding', 'The heir beats the collector Voss, takes back the family silver, and repairs the manor room by room. Each repair makes the party stronger.'],
  ['Allies', 'Lyra proves the sleep was theft. Wren comes to burn the proof and ends up joining.'],
  ['The truth', 'In the star-well the heir frees the Hollow Mourner, who was once their mother, and sees Malrec pour the cup.'],
  ['The court', 'Before the Peers, the heir confronts and defeats Malrec. The seventh star lights again and the name is restored.'],
  ['The hook', 'The other twin\'s coffin is empty, and has been since spring. Chapter II opens with the search.']
];
const UIPROMPTS = {
  ui_menu: { n: 'Menu background', p: 'Dark oxblood velvet wall panel with faint damask pattern of seven-pointed stars, thin engraved antique gold border along the edges, small astrolabe ornaments in the four corners, soft candlelight glow at the top, very dark and low contrast in the centre so white text stays readable. No people, no text. Landscape 16:9, 1920x1080.' },
  ui_logo: { n: 'Game logo', p: 'Ornate fantasy title lettering reading "Greater Heavens", engraved antique gilt on transparent background, a seven-pointed star and thin astrolabe ring behind the letters, noble and elegant. Landscape 3:1.' },
  ui_crest: { n: 'House Ermandor crest', p: 'Heraldic crest of a noble house, seven-pointed pale blue star above an open gate with two crossed keys, oxblood shield, antique gilt frame, transparent background. Square 1:1.' },
  ui_frame: { n: 'Skill card frame', p: 'Ornate empty playing-card frame, oxblood enamel with engraved antique gilt border and small star corners, pointed-arch window at the top, blank panel below for text, centre transparent. Portrait 5:7.' },
  ui_back: { n: 'Skill card back', p: 'Ornate card back, symmetrical astrolabe and seven-pointed star in antique gilt on oxblood velvet. Portrait 5:7.' }
};
