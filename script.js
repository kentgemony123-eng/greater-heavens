// The story, act by act. Each line: speaker, text, music, what the picture does. '' is narration.
const NAMES = { A: ['Ardan Veyr', 'Emperor of Valtheris'], S: ['Seravine Lorante', 'Lady of House Lorante'] };
const SCENES = {}; // one list of lines for each act
// The recorded voices: one file for each act, and where each line starts and ends in it, in seconds. A line without a time has no voice.
const VOICE = { 1: { src: 'voice/act1p.mp3', at: {2: [0, 2.35], 3: [2.6, 8.83], 4: [9.08, 18.22], 5: [18.47, 22.48], 6: [22.73, 37.18], 7: [37.43, 40.22], 8: [40.47, 53.27], 10: [53.52, 58.43], 11: [58.68, 70.11], 12: [70.36, 75.47], 13: [75.72, 89.02], 14: [89.27, 91.47], 15: [91.72, 97.52]} },
  2: { src: 'voice/act2n.mp3', at: [[0, 10.18], [10.43, 25.04], [25.29, 32.47], [32.72, 39.54], [39.79, 49.74], [49.99, 59.94], [60.19, 67.86], [68.11, 77.66], [77.91, 80.89], [81.14, 88.14], [88.39, 94.23], [94.48, 103.32], [103.57, 115.26], [115.51, 123.18], [123.43, 124.58], [124.83, 130.71]] } };
SCENES[1] = [
  ['', 'Night in the Empire of Valtheris. The palace is asleep, except for one lamp in the Emperor\'s room.', 'manor', 'open'],
  ['', 'On his desk lies a petition from the Empress. It needs only his seal.', 'manor'],
  ['S', 'How have you been, Your Majesty?', 'manor'],
  ['A', 'I am fine, as always. But you did not cross the palace at midnight to ask me that.', 'manor'],
  ['S', 'No. I heard that the Empress has petitioned to strip House Elmour of its title. For betrayal, and for raising its sword against her.', 'manor'],
  ['A', 'She has. She made her case, and she brought evidence for it.', 'manor'],
  ['S', 'I do not question the evidence. I question what comes after it. If one house can fall at her word, every noble on the council will wonder who is next. They will stop looking to you, and they will start looking to her.', 'crypt'],
  ['A', 'You think she wants the council to fear her.', 'crypt'],
  ['S', 'I think they already do. Let her break them one by one, and no one will be left to stand beside you. Hold her back while you still can, Your Majesty, or one day the knife will come from behind.', 'crypt'],
  ['', 'The lamp flickers. Ardan puts down his pen.', 'crypt', 'flick'],
  ['A', 'Careful, Lady Seravine. I could take that as a threat to the throne.', 'crypt', 'low'],
  ['S', 'Take it as you please. I am the Lady of House Lorante. My duty is to keep this throne from anyone who reaches for it with ill intent. Anyone, Your Majesty.', 'crypt'],
  ['A', 'She is my wife, and I am the Emperor. I will deal with this myself.', 'sorrow'],
  ['S', 'I hope so. But you know what the Empire asks of my house. If the day comes when the Emperor can no longer rule, House Lorante must secure the throne, and keep it safe from every hand that means it harm.', 'sorrow'],
  ['A', 'You speak as if that day were near.', 'sorrow'],
  ['S', 'I pray that it never comes. But I would be a poor guardian if I waited until it did.', 'sorrow'],
  ['', 'She bows and leaves. Ardan lifts his seal over the petition. For a long time, he does not bring it down.', 'sorrow'],
];
// Each act as pages to read, once its slideshow has been seen: [picture, first line, last line, where its subject stands, in percent]
const PAGES = { 1: [['p1_01', 0, 1, 52], ['p1_04', 2, 3, 30], ['p1_05', 4, 5, 56], ['p1_07', 6, 7, 20], ['p1_09', 8, 9, 46], ['p1_11', 10, 11, 50], ['p1_13', 12, 13, 50], ['p1_16', 14, 16, 30]] };
SCENES[2] = [
  ['', 'The Empire of Valtheris was founded by two families. House Veyr won the war, and it took the crown. House Lorante was given something else.', 'theme', 'open'],
  ['', 'The first Emperor had seen what a crown can do to a family, so he made a law that his own children could not undo. If the Emperor can no longer rule, House Lorante must hold the throne, until a rightful ruler can sit on it again.', 'theme'],
  ['', 'In three hundred years, House Lorante has held that throne three times. Each time, it gave it back.', 'theme'],
  ['', 'This made it the closest house to the royal family. It also made it the only house that an Emperor has to fear.', 'theme'],
  ['', 'Every Emperor has smiled at House Lorante, and every Emperor has wished that it were smaller. Ardan Veyr is no different. He is only better at hiding it.', 'manor'],
  ['', 'He is a patient man, and a greedy one. Other rulers counted their soldiers. Ardan counts land, and gold, and the favors that people owe him.', 'manor'],
  ['', 'He could not strike House Lorante himself. The nobles would have turned on him within a week. So he married someone who would do it for him.', 'manor'],
  ['', 'Maelis of House Corvane has been Empress for eight years. At every feast she takes his arm, and she laughs at the right moment. The court calls it love.', 'manor'],
  ['', 'When the doors close, she lets go of his arm.', 'crypt', 'low'],
  ['', 'She does not want to stand beside the throne. She wants to sit on it, and only one thing is in her way.', 'crypt'],
  ['', 'If Ardan dies, the law does not give the throne to his wife. It gives it to House Lorante.', 'crypt'],
  ['', 'So she began with their friends. House Elmour has stood beside House Lorante for two hundred years, and its name is the first on her list.', 'crypt'],
  ['', 'Ardan knows. He has always known. While his wife and House Lorante wear each other down, he only has to wait, and the lands of every fallen house return to the crown.', 'crypt'],
  ['', 'On the night of the petition, he held his seal in the air for a long time. Anyone who saw him would have said that he was hesitating.', 'sorrow'],
  ['', 'He was counting.', 'sorrow', 'low'],
  ['', 'Three people now stand around one throne. Only one of them has sworn to give it back.', 'sorrow'],
];
PAGES[2] = [['p2_01', 0, 0, 42], ['p2_02', 1, 1, 34], ['p2_03', 2, 2, 58], ['p2_04', 3, 3, 56], ['p2_05', 4, 4, 34], ['p2_06', 5, 5, 54], ['p2_07', 6, 6, 74], ['p2_08', 7, 7, 46], ['p2_09', 8, 8, 86], ['p2_10', 9, 9, 62], ['p2_11', 10, 11, 52], ['p2_12', 12, 12, 51], ['p2_13', 13, 14, 55], ['p2_14', 15, 15, 88]];
