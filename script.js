// The story, act by act. Each line: speaker, text, place, what the picture does. '' is narration.
const NAMES = { O: ['Orivane', 'the Creator'], A: ['Ardan Veyr', 'the First Hero'], L: ['Lioren Ashgrove', 'Ruler of Sylvarenne'], S: ['Seravine Aldermoor', 'the Fifth Keeper'] };
const SCENES = {}; // one list of lines for each act
// The recorded voices: one file for each act, and where each line starts and ends in it, in seconds. Narration has no voice.
const VOICE = { 1: { src: 'voice/act1b.mp3', at: {2:[0.0, 9.64], 3:[9.79, 18.96], 4:[19.11, 33.75], 5:[33.9, 35.18], 6:[35.33, 47.84], 7:[47.99, 48.98], 8:[49.13, 63.21], 9:[63.36, 64.34], 10:[64.49, 79.96], 11:[80.11, 81.54], 12:[81.69, 96.62], 13:[96.77, 97.6], 14:[97.75, 113.09], 16:[113.24, 118.0], 17:[118.15, 127.97], 18:[128.12, 131.74], 19:[131.89, 144.02], 20:[144.17, 154.56], 21:[154.71, 164.87], 22:[165.02, 172.3], 23:[172.45, 176.56], 24:[176.71, 190.32], 25:[190.47, 204.14], 26:[204.29, 207.6], 27:[207.75, 213.34], 28:[213.49, 225.16], 29:[225.31, 236.83], 30:[236.98, 242.08]} } };
SCENES[1] = [
  ['', 'The Creator\'s Chamber, beyond the last of the stars.', 'chamber', 'empty'],
  ['', 'Ardan Veyr, the first hero of Aurevia, has died after a life of nearly a thousand years. The Creator has been expecting him.', 'chamber', 'ardan'],
  ['O', 'Welcome, Ardan Veyr. You were the first hero of my world. It is right that you are the first I should speak to.', 'chamber'],
  ['A', 'Then you are Orivane, the Creator. I have a question that our mages could never answer. Why does the night sky tremble?', 'chamber', 'tremble'],
  ['O', 'When I created Aurevia, its birth bent the fabric of reality. The waves travelled through every universe nearby, and they have never fully settled. What you see at night is the last of them.', 'world', 'birth'],
  ['A', 'Then it is harmless.', 'world', 'waves'],
  ['O', 'The trembling is. But it was heard. It told every universe that a new world had been born, and that it was rich. Something came to look for it.', 'world', 'arrive'],
  ['A', 'Another god?', 'chamber'],
  ['O', 'No. The Divine Law forbids any god to enter a world, even his own. I speak of the Errants. They are travelers who belong to no world, so no law binds them.', 'chamber', 'dark'],
  ['A', 'What do they want?', 'chamber', 'dark'],
  ['O', 'Vitality. An Errant enters a world quietly and lives there as one of its people. He absorbs its vitality, little by little, until the world rots from within. Then he moves on to the next.', 'world', 'rot'],
  ['A', 'And no one stops them?', 'chamber'],
  ['O', 'The Great Heavens tried. The gods formed the Vigil, an order with one purpose: to hunt the Errants. It has hunted them for longer than your world has existed, and it has never stopped one in time.', 'world', 'vigil'],
  ['A', 'Why not?', 'world', 'vigil'],
  ['O', 'Because the Vigil can only follow ruins. By the time a world looks sick from the outside, it is already dying. An Errant can only be caught from within, by people who notice his plan before it is finished.', 'chamber'],
  ['', 'Ardan is quiet for a moment.', 'chamber'],
  ['A', 'You would not tell a dead man this without a reason. There is one in Aurevia.', 'chamber', 'dark'],
  ['O', 'Yes. One. The Vigil followed his trail to your world, and there it ended. No one has ever found him.', 'chamber', 'dark'],
  ['A', 'But you are our Creator. Surely you can see him.', 'chamber', 'dark'],
  ['O', 'I can see everything that I made. I did not make him. When I look at Aurevia, I see only my own people, and nothing tells me that one of them is false.', 'chamber', 'dark'],
  ['A', 'Three hundred years ago, the Gloam appeared. It is a dark matter that carries the energy of death. We searched for its source, and we never found one.', 'world', 'gloam'],
  ['O', 'When vitality is taken from a world, something is left behind, as ash is left behind by fire. The Gloam is that ash.', 'world', 'gloam'],
  ['A', 'Then he has been among us for three hundred years. We have been fighting the smoke, and no one was looking for the fire.', 'chamber', 'dark'],
  ['O', 'Now you understand why I waited for you.', 'chamber'],
  ['A', 'The world is not defenseless. I was raised by Ysmera, the Ancient Tree, and there are twelve more Waypoints like her. Each one gives its nation vitality, and each nation has its hero.', 'world', 'thirteen'],
  ['O', 'That is why I made thirteen. Vitality comes from intelligent life, and it needs a place to gather. With thirteen Waypoints, no single loss could leave the world without heroes.', 'world', 'thirteen'],
  ['A', 'It also means that he has thirteen wells to drink from.', 'world', 'drink'],
  ['O', 'Yes. What I built to protect you also feeds him.', 'world', 'drink'],
  ['A', 'Thirteen heroes rule today, and beside them stand more warriors and mages than I could count. If even one of them climbs as high as I did, the Errant will have to face an equal.', 'chamber'],
  ['O', 'He will not face anyone, unless he is found. He may be a farmer. He may be a scholar. He may sit closer to a throne than anyone suspects.', 'chamber', 'dark'],
  ['A', 'Then strength will not be enough. Someone down there must learn to look.', 'chamber'],
  ['', 'Far below, the bells of Sylvarenne are ringing for its new ruler.', 'city', 'bells'],
  ['', 'Somewhere in the crowd, the Errant is listening to them too.', 'city', 'errant'],
];
// Each act as pages to read, once its slideshow has been seen: [picture, first line, last line, where its subject stands, in percent]
const PAGES = { 1: [['a1_01', 0, 3, 58], ['a1_05', 4, 6, 50], ['a1_07', 7, 10, 55], ['a1_08', 11, 14, 22], ['a1_04', 15, 19, 66], ['a1_10', 20, 23, 42], ['a1_11', 24, 27, 46], ['a1_13', 28, 30, 14], ['a1_15', 31, 32, 50]] };
