// The story, act by act. Each line: speaker, text, place, what the picture does.
// Places: chamber, world, city. Speakers: O Orivane, A Ardan, '' narration.
const NAMES = { O: ['Orivane', 'the Creator'], A: ['Ardan Veyr', 'the First Hero'] };
const SCENES = {}; // one list of lines for each act
// The recorded voices: one file for each act, and where each line starts and ends in it, in seconds. Narration has no voice.
const VOICE = { 1: { src: 'voice/act1.mp3', at: {2:[0, 7.85], 3:[7.85, 16.02], 4:[16.02, 29.13], 5:[29.13, 30.77], 6:[30.77, 40.86], 7:[40.86, 42.04], 8:[42.04, 53.73], 9:[53.73, 55.0], 10:[55.0, 68.56], 11:[68.56, 70.29], 12:[70.29, 83.04], 13:[83.04, 84.04], 14:[84.04, 96.9], 16:[96.9, 101.64], 17:[101.64, 109.57], 18:[109.57, 112.93], 19:[112.93, 123.0], 20:[123.0, 132.05], 21:[132.05, 140.45], 22:[140.45, 147.4], 23:[147.4, 149.98], 24:[149.98, 161.79], 25:[161.79, 173.74], 26:[173.74, 177.25], 27:[177.25, 181.63], 28:[181.63, 192.62], 29:[192.62, 202.51], 30:[202.51, 207.1]} } };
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
