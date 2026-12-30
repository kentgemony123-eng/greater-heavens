// The story, act by act. Each line: speaker, text, music, what the picture does. '' is narration.
const NAMES = { A: ['Ardan Veyr', 'Emperor of Valtheris'], S: ['Seravine Lorante', 'Lady of House Lorante'] };
const SCENES = {}; // one list of lines for each act
// The recorded voices: one file for each act, and where each line starts and ends in it, in seconds. Narration has no voice.
const VOICE = { 1: { src: 'voice/act1p.mp3', at: {2: [0, 2.35], 3: [2.6, 8.83], 4: [9.08, 18.22], 5: [18.47, 22.48], 6: [22.73, 37.18], 7: [37.43, 40.22], 8: [40.47, 53.27], 10: [53.52, 58.43], 11: [58.68, 70.11], 12: [70.36, 75.47], 13: [75.72, 89.02], 14: [89.27, 91.47], 15: [91.72, 97.52]} } };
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
