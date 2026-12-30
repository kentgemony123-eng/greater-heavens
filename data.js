// GREATER HEAVENS, the story book: characters, keepsakes, acts and the draw. The lines of each act are in script.js.
const ART = { ui_logo: 'art/logo.webp', ui_crest: 'art/crest.webp', writ: 'art/item/writ_faded.webp', bg_chamber: 'art/god/chamber.webp', bg_book: 'art/god/keepers.webp' };
for (const k of ['ardan', 'vessa', 'lioren', 'wren', 'seravine', 'corin']) ART[k] = `art/god/${k}.webp`;
const FLIP = ['ardan']; // painted facing right, so mirrored in the draw
const ANIM = { lioren: 'art/anim/lioren.mp4', seravine: 'art/anim/seravine.mp4' }; // moving portraits: the top half of each video is the picture, the bottom half is its mask

const CHARS = { // star: how rare the character is. mark: the sign on their card. story: their pages in the book
  ardan: { n: 'Ardan Veyr', role: 'Memory of the First Hero', star: 5, mark: 'star', from: 'normal', land: 'Sylvarenne', bio: 'The first hero of Aurevia is gone, but Ysmera remembers him. This is the memory she kept, with his sword in its hand.', story: [
    'Ysmera, the Ancient Tree, raised him before the nations had names. She taught him the only two things she knew: how to stand still, and how to keep what is worth keeping.',
    'He lived for almost a thousand years. In the last three hundred of them he asked one question about the Gloam, and he asked it of everyone he met. He was never ashamed that he had no answer. He was only sorry to leave the work to someone younger.',
    'What walks under the Tree now is not Ardan. It is the way he held a sword, the way he listened, and the long silence he left before he spoke. Ysmera remembered those things best.'] },
  lioren: { n: 'Lioren Ashgrove', role: 'Ruler of Sylvarenne', star: 5, mark: 'leaf', from: 'banner', land: 'Sylvarenne', bio: 'Ardan\'s last student, and the newest of the thirteen rulers.', story: [
    'Ardan had many students. Lioren was the last, and the only one who asked for the same lesson twice.',
    'He learned to wait before he strikes, and he has carried that into everything else. He reads a letter to the end before he answers it. He lets a room finish speaking. People who mistake this for doubt do not make the mistake again.',
    'He became the ruler of Sylvarenne in the same week that he buried his teacher. The crown is light. It is the quiet beside him that he has not grown used to.'] },
  seravine: { n: 'Seravine Aldermoor', role: 'The Fifth Keeper of Sylvarenne', star: 5, mark: 'star', from: 'banner', land: 'Sylvarenne', bio: 'The fifth of the thirteen Keepers. She carries the Glass that Remembers.', story: [
    'Thirteen Keepers guard Sylvarenne, and each has a mandate of their own. The others keep the roots, the rivers and the gates. Seravine keeps faces.',
    'The Glass that Remembers shows the past of whatever stands before it. A stone shows its mountain. A child shows her mother. She has looked into it since she was a girl, and it has made her gentle, because she knows how much people carry when they say that they are well.',
    'She speaks softly and breaks a great many cups. It is hard to lie to her, and most people find, after a while, that they would rather not.'] },
  vessa: { n: 'Vessa Korr', role: 'Ruler of Pyrrhane', star: 4, mark: 'flame', from: 'normal', land: 'Pyrrhane', bio: 'She rules the land of the burning mountain, and she carries a piece of it as a sword.', story: [
    'In Pyrrhane, the ground is warm in winter, and no one builds a house that they could not bear to lose. Its people say what they mean, because the mountain may not give them a second evening to say it.',
    'Their ruler is the same. Vessa Korr says what she thinks, and she is usually right, which her friends forgive her for.',
    'Her sword, Kharos, was cut from the heart of the mountain, and it has never fully cooled. She keeps it close on cold nights, and she says that this is the only reason.'] },
  wren: { n: 'Wren Hollis', role: 'The Lamplighter', star: 4, mark: 'flame', from: 'normal', land: 'Sylvarenne', bio: 'She lights the 312 lamps of the palace, and she counts everything.', story: [
    'There are three hundred and twelve lamps in the palace of Sylvarenne. Wren lights them at dusk and puts them out at dawn, and she has not missed one in six years.',
    'She counts the lamps, and then the doors, the guards, the horses and the cups. It keeps her hands still. She writes the numbers on a slate, and in the morning she wipes it clean, because by then she knows them.',
    'People forget that she is in the room. She has never minded. A great deal is said beside a lamp that would not be said in front of a person.'] },
  corin: { n: 'Corin Thale', role: 'The Gravekeeper', star: 4, mark: 'stone', from: 'normal', land: 'Sylvarenne', bio: 'He looks after the Quiet Field, where Sylvarenne buries its dead.', story: [
    'The Quiet Field lies outside the walls of Sylvarenne, where the noise of the city turns into wind. Corin has kept it since he was a boy.',
    'He knows every name in the field and says a few of them aloud each morning, a different row each day. When the river brings him someone whom no one knows, he digs with the same care, and he leaves room on the stone.',
    'He is strong, and he is gentle, and he has never seen why a person should have to choose. "Someone should remember them," he says. "It may as well be me."'] }
};
const LINES = { // voice lines on a character's page. at: where each line sits in the recording
  lioren: { src: 'voice/char_lioren.mp3', l: [['Hello', 'You came. Good. Sylvarenne is quieter when there are more of us awake.'], ['About Lioren', 'Ardan taught me to wait before I strike. Most days, I still think he was right.'], ['About Ysmera', 'Ysmera has kept this nation for a thousand years. I only have to keep it for one lifetime. That should be easier.'], ['About Ardan', 'I visit his memory under the Tree. He never tells me what to do. He only asks me what I think.'], ['About Seravine', 'Seravine sees what the rest of us walk past. I am glad she is on our side.']], at: [[0.00, 5.14], [5.61, 11.29], [11.61, 19.52], [19.91, 26.33], [26.73, 31.79]] },
  seravine: { src: 'voice/char_seravine.mp3', l: [['Hello', 'Good morning. Please, sit. You look like someone who has been counting the lamps.'], ['About Seravine', 'I am the fifth of the thirteen Keepers. The others guard roots and rivers. I guard faces.'], ['About the Glass', 'The Glass remembers everyone who stands in front of it. That is why I never ask people to smile.'], ['About Lioren', 'Lioren trusts slowly, and then completely. It is a rare way to be a king.'], ['About Wren', 'Wren counts everything. I have stopped asking her how many cups I have broken.']], at: [[0.00, 5.67], [5.99, 13.79], [14.17, 20.92], [21.36, 27.69], [28.08, 33.33]] } };

const KEEP = { // keepsakes: things found in the draw, each with a few lines. Pictures are in art/item
  heirleaf: ['Heirleaf', 'Ardan had it made for a student he had not met yet. It waited forty years on a wall before Lioren was tall enough to lift it.', 5],
  dawnfall: ['Dawnfall', 'The smith worked only in the hour before sunrise, so it took him eleven years. The blade still holds a little of that light.'],
  rust: ['Old Soldier\'s Blade', 'The rust came after the war was over. Its owner took that as good news.'],
  oathshield: ['Oathkeeper Shield', 'Three generations of one family stood behind it. Each of them scratched a single leaf into the steel.'],
  halberd: ['Thornguard Halberd', 'Carried at the palace gates on feast days. The ribbon is changed every year, and the blade has never needed to be.'],
  rapier: ['Wintermere Rapier', 'Made for a duel that both sides were late for. They ate breakfast together instead.'],
  kharos: ['Shard of Kharos', 'A splinter of the burning mountain, in the shape of the sword it was cut beside. It is warm on every side.'],
  cinders: ['Cinder Twins', 'Two knives from one ember. Put them in separate rooms, and both grow cold.'],
  ashmaker: ['Ashmaker', 'The cooks of Pyrrhane lit their ovens with it for a hundred years before anyone thought of it as a weapon.'],
  grimoire: ['Silverleaf Grimoire', 'The silver leaves on its spine open in spring. No one has found the page that asks them to.'],
  moonstaff: ['Moonbone Staff', 'It is brightest on the nights when there is no moon. The sailors of the coast used to rent it by the hour.'],
  signet: ['Signet of the First Star', 'It has sealed two treaties and one love letter. The letter lasted longer.'],
  hourglass: ['Little Hourglass', 'The sand takes one hour to fall, but only if someone is watching.'],
  fallstar: ['Fallen Star Charm', 'A child found it in a field and asked whether it should be put back.'],
  nightbook: ['Page of Good Nights', 'A mother wrote one line in it every evening, for a son who worked far from home. He kept every page.'],
  quilt: ['Quilted Riding Coat', 'There is a dried flower in the left pocket. Every owner has left it there.'],
  cuirass: ['Thornguard Cuirass', 'The vines are engraved on the inside too, where only the wearer would know.'],
  plate: ['Captain\'s Breastplate', 'The captain wore the sash so that her soldiers could find her in the smoke.'],
  starmail: ['Starwoven Mail', 'Each small star marks a ring that broke and was mended. There are forty-one of them.'],
  falcon: ['Falconer\'s Braces', 'The feathers were a gift. The bird is said to have been very particular about it.'],
  thornbrace: ['Iron Thorn Braces', 'They look cruel, and they fit perfectly. The smith said the same about his brother.'],
  tollbrace: ['Gatekeeper\'s Braces', 'The gate on them stands open. The man who wore them never turned a traveler away in the rain.'],
  starbrace: ['Dawnlit Braces', 'The gold catches the sun a moment before it rises. Bakers have offered good money for them.'],
  road: ['Soft Road Shoes', 'Their owner walked through nine of the thirteen nations and complained only about the hills.'],
  wool: ['Warm Wool Boots', 'Knitted by a grandmother in Gravenholt, who sends them to people she has decided are cold.'],
  courier: ['Courier\'s Boots', 'The wings are only for show. The courier was fast because she knew every shortcut.'],
  starstep: ['Star-Step Boots', 'Made for one dance. The music went on until morning, and the boots were never quite the same.'],
  elixir: ['Rosewater Elixir', 'It smells of a garden after rain. The healers say that this is half of the cure.'],
  starwater: ['Starwater Flask', 'Drawn from a well on the longest night of the year. If you shake it, the stars settle in a new order.'],
  phial: ['Ember Phial', 'A flame that someone carried home from Pyrrhane, to prove that they had been there.']
};

const ACTS = { // an act opens when the one before it has been seen
  1: { t: 'The Creator and the First Hero', d: 'Ardan Veyr has died after a thousand years. Beyond the last of the stars, the Creator is waiting to tell him what has been hiding in his world.', pic: 'a1_02', x: 36 }
};

// The draw, paid with Faded Writs. Nothing costs real money
const DRAW = { four: .075, five: .03, pity: 10, peak: 30, back: { 4: 2, 5: 5 } }; // the chance of a 4-star and of Ardan; certain by `pity` and `peak`. back: Writs returned for someone already in the book
const BAN = { act: 1, heroes: ['lioren', 'seravine'], gun: 'heirleaf', base: .02, soft: 30, step: .08, hard: 40 }; // the banner opens once this act has been seen
const ACTW = 12, GIFT = 5; // Faded Writs for finishing an act, and for opening the book each day
