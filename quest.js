// Quests, places and the account level. The main quest is the story itself; side quests are short scenes of their own.
const AT = (k, v) => STORY.findIndex(n => n[0] === k && (k === 'say' ? n[2].includes(v) : n[1] === v)); // finds a moment in the story
const MANOR = [ // the seven places of Chapter I, in the order the story reaches them
  ['crypt', 'The Crypt of the Sleepers', 'Two stone coffins stand side by side over the root of the great vein. The other twin is still asleep in one of them.', ['rowan'], [[AT('say', 'Did you find them?'), 'You woke up and met Rowan.'], [AT('battle', 'hounds'), 'You raised your first Heavenly Pillar in a hundred years.'], [AT('cut', 'coffin'), 'You found your father\'s letter.']]],
  ['hall', 'The Great Hall of Ermandor', 'One long table, torn banners, and pale marks on the walls where the paintings used to hang.', ['maelis', 'osric', 'voss'], [[AT('say', 'So you tell them.'), 'You told Maelis and Osric what is in the sky.'], [AT('battle', 'seizure'), 'You took back your home from Baron Voss.'], [AT('cut', 'osric'), 'Osric gave his life for Tobin.'], [AT('goal', 'Go home'), 'You came home.']]],
  ['gate', 'The Manor Gates', 'The old iron gates on the hill. Everyone who wants something from your family comes through here.', ['voss', 'rowan'], [[AT('goal', 'Stop the debt collector at the gate'), 'Baron Voss came to collect Marta Harrow\'s debt.'], [AT('battle', 'voss'), 'You sent him away.']]],
  ['lowmere', 'Lowmere Village', 'The village below the manor. Its fields have failed, and its people have been growing old too fast.', ['rowan'], [[AT('say', 'Rowan admires the hoop'), 'You met the children, and the man who is only nine.'], [AT('quiz', 'What is House Draven really collecting?'), 'You learned what House Draven really collects.']]],
  ['chapel', 'The Ruined Chapel', 'It has no roof, a broken window, and a statue of a god with no face. Lyra keeps her medicine on the altar.', ['lyra', 'wren'], [[AT('say', 'Something was feeding you both'), 'Lyra told you that the vein is only shut.'], [AT('battle', 'wren'), 'You fought Wren, and then Wren joined you.']]],
  ['starwell', 'The Star-Well', 'A pool of starlight at the bottom of a very long stair, deep under the house.', ['mourner'], [[AT('battle', 'mourner'), 'You found someone holding the vein shut.'], [AT('give', 'dawnfall'), 'Your mother let go, and gave you Dawnfall.']]],
  ['court', 'The Court of Peers', 'Seven high seats, one for each noble house, built where the seven branches of the vein meet.', ['malrec'], [[AT('battle', 'doors'), 'You reached the Court before midnight.'], [AT('battle', 'malrec2'), 'You defeated Duke Malrec Draven.'], [AT('cut', 'pay'), 'You raised 1,106 Heavenly Pillars with your twin.']]]
];
const SPOTS = { // where side quests appear: patrol grounds, and the rooms you repair
  lowcrypt: { n: 'The Lower Crypt', bg: 'crypt', pat: 'patrol1', t: 'Old stairs go down below your own coffin. Stone hounds still walk there.' },
  forge: { n: 'The Forge', bg: 'hall', room: 1, t: 'The family\'s weapons were made here.' },
  road: { n: 'The Lowmere Road', bg: 'lowmere', pat: 'patrol2', t: 'The road between the manor and the village. Draven\'s men watch it.' },
  infirmary: { n: 'The Infirmary', bg: 'chapel', room: 1, t: 'A quiet room with clean light, for anyone who is hurt.' },
  walls: { n: 'The Curtain Wall', bg: 'gate', room: 1, t: 'The outer wall of the manor. At night, you can see the whole valley from it.' },
  observatory: { n: 'The Observatory', bg: 'heavens', room: 1, t: 'House Ermandor used to watch the seven stars from here.' },
  city: { n: 'The City Gate', bg: 'gate', pat: 'patrol3', t: 'The way into the capital. The captains here are paid well.' }
};
// when: story position that opens the quest. run: [speaker, line], { ask } for a puzzle or choice, { fight } for a battle
const SIDE = {
  hound: { n: "The Dog That Stayed", at: 'lowcrypt', when: AT('goal', 'Meet what is left of your family'), hint: "Leave the crypt first", by: 'rowan', t: "One of the stone hounds does not attack anyone. Rowan wants to know why.", m: 'crypt', xp: 80, g: {"gold":40,"light":60}, run: [
    ['rowan', `Thank you for coming, my liege. I have seen something strange down here. One of the stone hounds never attacks. It only lies in front of a small door.`],
    ['mc', `And the other hounds?`],
    ['rowan', `The other hounds attack me every time, my liege.`],
    ['', `Three stone hounds step out of the dark. Behind them, a fourth one lifts its head, looks at you, and lies down again.`],
    { fight: 'sq_hound' },
    ['', `The quiet hound does not move when you walk up to it. Someone has scratched words into its stone collar, one line under another.`],
    ['rowan', `These are the names of my family! "Edda Thorne. It bit me." "Halric Thorne. It bit me less." "Joan Thorne. It let me sit down." Joan was my mother.`],
    ['mc', `Someone put this hound here to keep me asleep. And your family made friends with it.`],
    ['rowan', `It took us one hundred years, my liege. We are a patient family.`],
    ['', `Under its paws, one last thread of gold is shining in the stone. It is no wider than a hair. The hound has been lying on it, to keep it warm.`],
    ['mc', `I don't know what this is, Rowan. But it feels like home. I think it has been guarding the wrong thing on purpose.`],
    { ask: `There is space for one more line on the collar.`, o: [[`Let Rowan write his name`, [['', `Rowan writes slowly and carefully: "Rowan Thorne. It let me bring a friend." He pretends that he has dust in his eye.`]]], [`Say "good dog"`, [['', `The stone tail moves once. It makes a terrible noise on the floor. The hound puts its head on your foot, and it is extremely heavy.`]]]] }] },
  forge: { n: "Cold Iron", at: 'forge', when: AT('goal', 'Stop the debt collector at the gate'), hint: "Speak with Maelis in the great hall first", by: 'maelis', t: "Someone is making noise in the forge at night. Its fire went out in the week the twins fell asleep.", m: 'manor', xp: 80, g: {"gold":60,"iron":2}, run: [
    ['maelis', `Listen. Do you hear that? It's coming from the forge, and that fire has been dead for a hundred years.`],
    ['mc', `Could it be the wind?`],
    ['maelis', `The wind doesn't count out loud.`],
    ['', `Inside the forge, two men in black helmets are writing numbers on a list. They have already put a label on the anvil.`],
    ['@Draven Bailiff', `One anvil, old. Two hammers, old. Hey! You can't come in here. We are counting this room for the Duke.`],
    ['maelis', `This is my house.`],
    ['@Draven Bailiff', `Not for much longer, my lady.`],
    { fight: 'sq_forge' },
    ['', `Under the cold ash, you find a metal plate covered with names. Every blacksmith who ascended in this room wrote his name here, next to the thing he made.`],
    ['maelis', `"Harl. A plow that never breaks." "Odessa. A bell that calls lost children home." There isn't a single sword on the list.`],
    ['mc', `That was what the vein was for. The god didn't give us a weapon. It gave people a little more of themselves.`],
    { ask: `The last line on the plate is empty. What do you do with it?`, o: [[`Leave it empty for the next blacksmith`, [['maelis', `Then there will have to be a next one. That is the first hopeful thing anyone has said in this room for years.`]]], [`Write Maelis's name there`, [['maelis', `I've never made anything in my life! I only fix things.`], ['mc', `"Maelis. A house that is still standing." I think that counts.`], ['maelis', `...Give me the chalk. You spelled it wrong.`]]]] }] },
  seeds: { n: "Seeds for Marta", at: 'road', when: AT('house', 'The first stones'), hint: "Help Marta Harrow at the manor gates first", by: 'rowan', t: "Marta Harrow is taking winter seeds home to her field. Draven's men have stopped her cart.", m: 'road', xp: 100, g: {"gear":"wool","gold":80,"light":90}, run: [
    ['rowan', `My liege, Marta Harrow left for the market this morning. She should be home by now.`],
    ['', `You find her cart on the road. Two of Draven's men are standing in front of it, and one of them is eating an apple.`],
    ['@Marta Harrow', `I have already paid for these seeds! Here is the paper!`],
    ['@Draven Captain', `The seeds are yours. The road belongs to the Duke. You will have to pay to use it.`],
    ['mc', `This road is on Ermandor land. My family built it.`],
    ['@Draven Captain', `Your family is four people and a cook.`],
    ['rowan', `We do not have a cook.`],
    { fight: 'sq_road' },
    ['rowan', `Forgive me, Marta, but nothing has grown in your field for three years. Why do you keep planting?`],
    ['@Marta Harrow', `Because the ground can't ask for help, can it? Somebody has to keep showing up, so it knows that we haven't left.`],
    ['', `You think of a thousand empty thrones. Then you think of one woman with a bag of seeds.`],
    { ask: `One of the wheels is broken, and it is getting dark.`, o: [[`Carry the seeds home with her`, [['', `Each of you takes a bag. At the edge of the field, you put your hand on the soil, and a little starlight goes out of you. Nothing happens. But the ground feels less cold.`]]], [`Fix the wheel`, [['rowan', `I can do this, my liege. I have read about wheels.`], ['', `It takes Rowan one hour, and then the wheel falls off again. You raise a small white pillar, as thin as a broom handle. It becomes the strongest axle in the realm.`]]]] },
    ['@Marta Harrow', `Come back in the spring. I will have something for you, and this time, no one will write it in a book.`]] },
  bottles: { n: "Three Bottles", at: 'infirmary', when: AT('say', 'On the way home, Rowan suddenly stops'), need: 'lyra', hint: "Finish your visit to the ruined chapel first", by: 'lyra', t: "A boy has a fever that Lyra has only read about. She has also mixed up her labels.", m: 'manor', xp: 100, g: {"light":110,"item":"elixir"}, run: [
    ['lyra', `Good, you're here! I have a small problem. A very small problem. Please don't touch anything.`],
    ['', `A boy from the village is asleep in the bed. Every time he breathes out, all the candles in the room lean toward him.`],
    ['lyra', `He is trying to ASCEND, {N}! A real one, born with the gift! But there is no vitality in the land to climb on, so his body is burning itself instead. I have medicine for it. It's in one of these three bottles.`],
    ['mc', `Which one?`],
    ['lyra', `I wrote the labels as a riddle, so that no one would steal it. It was very clever! I have now forgotten the answer. I only remember that ONE of the three labels is true.`],
    { quiz: `Red: "I am the medicine." Blue: "I am not the medicine." Green: "The red bottle is not the medicine." Only one label is true. Which bottle is the medicine?`, o: [[`The red bottle`, 0, [['lyra', `If it were red, then the red label would be true, and the blue label would be true too. That is two. Try again!`]]], [`The blue bottle`, 1, [['lyra', `Red is lying. Blue is lying. Only green tells the truth. Yes! It's blue! I am a genius! And so are you, a little.`]]], [`The green bottle`, 0, [['lyra', `Then the blue label and the green label would both be true. That is one too many. And please don't drink that one. It's for floors.`]]]] },
    ['', `By the evening, the boy is sitting up and asking for soup. The candles stand straight again.`],
    ['lyra', `He'll be all right, for now. But he isn't the only one. All over the realm, there must be children like him, trying to climb a ladder that isn't there.`],
    ['mc', `Then we had better build them one.`]] },
  wall: { n: "The Man on the Wall", at: 'walls', when: AT('say', 'On the way home, Rowan suddenly stops'), need: 'wren', hint: "Wait until Wren has joined you", by: 'wren', t: "Someone is climbing the curtain wall at night. He is very bad at it.", m: 'road', xp: 100, g: {"gear":"plate","gold":90,"iron":3}, run: [
    ['wren', `Keep your voice down. Do you see him? He's been climbing that wall for half an hour. He has fallen off it twice.`],
    ['mc', `Is he one of Draven's men?`],
    ['wren', `He has the helmet. He doesn't have the talent.`],
    ['@Young Guard', `Please don't shout! I'm not attacking you. I want to leave them. I carried the Duke's cup last night, and I can't do it again.`],
    ['mc', `You have seen the cup?`],
    ['@Young Guard', `It's black, and it's always warm. When you hold it close to your ear, you can hear people talking. I heard my mother in it. She's still alive. She only paid for a pair of shoes.`],
    ['', `Wren does not make a joke. She looks at you and nods. One after another, small white steps grow out of the wall under the boy's feet, until he is standing at the top.`],
    ['@Draven Captain', `There he is! Send the boy down, or we will come up and get him!`],
    ['wren', `I was hoping they would say that.`],
    { fight: 'sq_wall' },
    ['@Young Guard', `There was another voice in the cup too, underneath the others. It wasn't talking. It was counting.`],
    { ask: `The boy looks up at the sky, and then quickly looks down again.`, o: [[`"What did it count up to?"`, [['@Young Guard', `I don't know. But it was almost finished.`]]], [`"You are safe here."`, [['@Young Guard', `Are any of us?`], ['wren', `No. But the company is better on this side.`]]]] },
    ['@Young Guard', `What happens to me now?`],
    ['mc', `Can you cook?`],
    ['@Young Guard', `A little.`],
    ['wren', `Congratulations. You're the first good thing that has ever come over this wall.`]] },
  nights: { n: "Good Night, Children", at: 'observatory', when: AT('act', 3), need: 'lyra', hint: "Finish Act 2 first", by: 'lyra', t: "The dome of the observatory is stuck. Lyra is sure that there is something inside.", m: 'sorrow', xp: 120, g: {"gear":"nightbook","light":160,"iron":2}, run: [
    ['lyra', `The dome won't turn! There is a lock on it, and the lock is a sky map. I've been here since breakfast. What time is it?`],
    ['mc', `Midnight.`],
    ['lyra', `Oh. Then I have also missed lunch.`],
    ['', `There are words cut into the metal: "At nine o'clock, the travelers' star stands over the tower. Every hour, it moves one mark to the west. Show me where it is now."`],
    { quiz: `It is midnight. How many marks to the west do you turn the star?`, o: [[`Two marks`, 0, [['lyra', `Ten o'clock, eleven o'clock, twelve o'clock. You need one more!`]]], [`Three marks`, 1, [['', `Something heavy moves inside the wall. Slowly, the whole roof begins to turn.`]]], [`Nine marks`, 0, [['lyra', `That would be six o'clock in the morning. I know, because that is when I started crying.`]]]] },
    ['', `Starlight falls on a desk. There is a thick book on it, and every page is full of small, neat writing.`],
    ['lyra', `It's a list of nights. Someone came here every evening to look for the two of you. "Night one. I see two new lights in the sky, very small, moving away from us. Good night, children."`],
    ['mc', `"Night two. Still moving. It rained." This is Osric's family name at the front. His grandfather wrote this.`],
    ['lyra', `It goes on for forty years. "Night nine thousand. They are too far for my glass now. I will keep looking in the same direction. Good night, children."`],
    ['mc', `We thought that no one could see us out there. All that time, someone was saying good night.`],
    { ask: `There is one empty line at the bottom of the last page.`, o: [[`Write: "One of us is home. Thank you."`, [['', `Your hand is not steady, but the words are easy to read. Lyra does not make a single joke.`]]], [`Write: "Good night, Penhallow."`, [['', `You write it the way he did, small and neat. Then you close the book.`]]]] },
    ['lyra', `{N}, come and look through the glass. There is a light at the very edge of the sky, and it isn't on any map. It's blinking at us.`],
    ['mc', `That isn't a star. That's {T}, showing off.`],
    ['lyra', `Then I'll leave the dome open tonight.`]] },
  toll: { n: "Paid by the Door", at: 'city', when: AT('act', 3), hint: "Finish Act 2 first", by: 'maelis', t: "Two captains are selling something at the city gate. They say that it comes from the gods.", m: 'court', xp: 120, g: {"gear":"tollbrace","gold":160,"iron":3}, run: [
    ['', `A long line of people is waiting in front of the city gate. Everyone is holding a small glass bottle with a little gold dust inside.`],
    ['maelis', `What is everyone buying?`],
    ['@Old Man with a Goat', `A blessing, my lady! Ten crowns for each person, and five for each goat. They won't let you in without one. They say the gods are coming back soon, and they will only save the people with bottles.`],
    ['mc', `The gods are not coming back.`],
    ['@Old Man with a Goat', `Oh, I know that. But my wife doesn't, and she was so happy this morning.`],
    ['maelis', `I know every tax in this kingdom. I have paid most of them. There is no tax for goats. Guard! What is in these bottles?`],
    ['@Court Guard', `Holy dust, my lady.`],
    ['maelis', `This is brass. I have sold enough candlesticks to know.`],
    { ask: `The captains put their hands on their weapons.`, o: [[`"You are selling hope to frightened people, and it isn't even real."`, [['@Court Guard', `Of course it isn't real! Nobody ever came back to complain!`]]], [`Let Maelis speak`, [['maelis', `This is a bill for everyone you have cheated today. The total is at the bottom.`], ['@Court Guard', `That's more than I earn in a year!`], ['maelis', `Yes. Isn't it?`]]]] },
    { fight: 'sq_gate' },
    ['', `The gate opens, and the people walk in. Some of them leave their bottles on the wall. The old man keeps his.`],
    ['@Old Man with a Goat', `I'll tell her it worked. She smiled at me over breakfast. That is a blessing, isn't it?`],
    ['mc', `Yes. I think that's the only kind we ever had.`],
    ['', `The goat eats the corner of Maelis's bill.`],
    ['maelis', `...I have another copy.`]] }
};

/* account level: the story, side quests, repairs and patrols all raise it */
const NEED = [0, 1, 5, 9]; // account level that opens each act
const XP = { battle: 100, goal: 40, quiz: 25, choice: 20, ask: 25 }, ROOMXP = 30;
const UPTO = STORY.reduce((a, n) => { a.push(a[a.length - 1] + (XP[n[0]] || 0)); return a; }, [0]); // account XP earned by the story before each position
const farOf = s => Math.max(s.far || 0, s.done ? STORY.length - 1 : s.i), xpOf = s => UPTO[farOf(s)] + (s.xp || 0);
const needFor = l => 80 + 20 * l, accAt = xp => { let l = 1; while (l < 99 && xp >= needFor(l)) xp -= needFor(l++); return { l, have: xp, need: needFor(l) }; };
const acc = s => s ? accAt(xpOf(s)) : { l: 1, have: 0, need: needFor(1) };
const shut = s => { const n = STORY[s.i]; return n && n[0] === 'act' && acc(s).l < NEED[n[1]] ? n[1] : 0; }; // the act that is still closed, if any
function grow(s) { // called on every save: pays out for new account levels
  s.far = farOf(s); const l = acc(s).l, n = l - (s.al || 1); if (n <= 0) return; s.al = l; s.gold += 40 * n; s.light += 40 * n; if (!SPEED) return;
  document.querySelector('.lvup')?.remove(); const d = document.createElement('div'); d.className = 'lvup'; d.setAttribute('role', 'status'); d.innerHTML = `<b>Account level ${l}</b><span>+${40 * n} Gilt Crowns, +${40 * n} Hourlight</span>${[2, 3].filter(a => NEED[a] === l).map(a => `<span>Act ${a} can now be opened</span>`).join('')}`; document.body.append(d); setTimeout(() => d.remove(), 4200);
}
const accBar = s => { const a = acc(s); return `<div class="accb"><b>Account level ${a.l}</b><span>${a.have} of ${a.need} XP</span><div class="track" role="img" aria-label="${a.have} of ${a.need} account XP"><i style="left:${Math.max(2, Math.min(98, a.have / a.need * 100))}%"></i><u style="width:${a.have / a.need * 100}%"></u></div></div>`; };
const HOWXP = 'The main quest, side quests, house repairs and patrols all give account XP.';

/* side quests */
const sideOpen = (id, s) => farOf(s) >= SIDE[id].when && (!SIDE[id].need || s.roster.includes(SIDE[id].need)), sideDone = (id, s) => s.side.includes(id), sideNow = s => Object.keys(SIDE).filter(k => sideOpen(k, s) && !sideDone(k, s));
const prize = Q => `<p class="gain"><span class="xpt">${Q.xp} XP</span>${Object.entries(Q.g).map(([k, v]) => k === 'item' || k === 'gear' ? `<span>${(ITEMS[v] || GEAR[v]).n}</span>` : `<span>${coin(k)}${v}</span>`).join('')}</p>`;
let SCENE = null; // set while a side quest is being played, so the story's own place is left alone
function playSide(id) {
  S = heir(); const Q = SIDE[id]; if (!S || !sideOpen(id, S) || sideDone(id, S)) return hub('side'); const me = SCENE = { bg: SPOTS[Q.at].bg, goal: Q.n, right: null, skip: () => { while (Array.isArray(Q.run[at])) at++; show(); } }; let at = 0;
  const on = () => { if (SCENE !== me) return; at++; show(); }, leave = () => { SCENE = null; hub('side'); };
  const show = () => {
    const n = Q.run[at]; if (!n) return finish(); if (!n.fight) music.play(Q.m);
    if (Array.isArray(n)) { heard(n[0], n[1]); return say(n[0], n[1], on); }
    if (n.fight) return battle(n.fight, on, leave);
    const quiz = !!n.quiz; panel(n.quiz || n.ask, n.o.map(o => [o[0]])); onPick(i => { const o = n.o[i]; hist.push([S.name, fill(o[0])]); sayAll(quiz ? o[2] : o[1], () => { if (quiz && !o[1]) return show(); on(); }); });
  };
  const finish = () => { SCENE = null; S.side.push(id); S.xp += Q.xp; S.ren++; gain(Q.g); save(); cloud(1); if (!SPEED) return; hub('side'); snd('ult'); modal(`<h2>${Q.n}</h2><p>Side quest complete. +1 renown.</p>${prize(Q)}<div class="row"><button class="main" data-x>Continue</button></div>`); };
  show();
}

/* pages */
const QICON = { quest: '<path d="M12 2l2.600 6.400L21 11l-6.400 2.600L12 20l-2.600-6.400L3 11l6.400-2.600z"/>', side: '<path d="M6 3h12v18l-6-4-6 4z"/><path d="M9.500 8h5M9.500 11.500h5"/>', manor: '<path d="M3 21V9l3-2 3 2v3h6V9l3-2 3 2v12zM10 21v-5h4v5M6 7V3M18 7V3"/>', places: '<path d="M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0C19 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>' };
const QN = [['quest', 'Main Quest'], ['side', 'Side Quest'], ['manor', 'Manor'], ['places', 'Places']], qi = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${QICON[k]}</svg>`;
function homeQuests(s) {
  const n = s ? sideNow(s).length : 0, c = s && shut(s), sub = { quest: !s ? 'Begin the story' : s.done ? 'Chapter I complete' : c ? `Act ${c} needs level ${NEED[c]}` : `Act ${s.act}: ${ACTS[s.act]}`, side: !s ? 'Opens later' : n ? `${n} waiting` : 'None right now', manor: `${s ? MANOR.filter(m => reached(m, s)).length : 0} of 7 visited`, places: 'Patrols and repairs' };
  const b = ([k, t]) => `<button class="qb ${k === 'quest' ? 'lead1' : ''}" data-nav="${k}">${qi(k)}<span><b>${t}</b><small>${sub[k]}</small></span>${k === 'side' && n ? `<span class="bdg">${n}</span>` : ''}</button>`;
  return `<div class="qgrid">${b(QN[0])}${b(QN[1])}<span class="qrule" aria-hidden="true"></span>${b(QN[2])}${b(QN[3])}</div>`;
}
const qhead = (page, t) => `<div class="topline"><h2 class="ttl">${t}</h2><div class="row seg qtabs">${QN.map(([k, n]) => `<button data-nav="${k}" ${k === page ? 'aria-current="page"' : ''}>${n}</button>`).join('')}</div></div>`;
const bgAt = i => { for (let k = i; k >= 0; k--) if (STORY[k][0] === 'bg') return STORY[k][1]; return 'crypt'; }, mName = k => (MANOR.find(m => m[0] === k) || MANOR[0])[1];
const firstAt = k => STORY.findIndex(n => n[0] === 'bg' && n[1] === k), reached = (m, s) => farOf(s) >= firstAt(m[0]);
const STEPS = STORY.map((n, i) => n[0] === 'goal' ? { i, t: n[1], bg: bgAt(i) } : 0).filter(Boolean).map((g, k, a) => ({ ...g, end: Math.min(a[k + 1]?.i ?? STORY.length - 1, ...STORY.map((n, j) => n[0] === 'act' && j > g.i ? j : 999)) })), ACTAT = [0, ...[1, 2, 3].map(a => STORY.findIndex(n => n[0] === 'act' && n[1] === a)), STORY.length - 1];
function questPage(s) {
  const pos = s ? (s.done ? STORY.length - 1 : s.i) : -1, lv = acc(s).l, c = s && shut(s), cur = STEPS.find(g => pos < g.end) || STEPS[STEPS.length - 1], bg = s?.done ? 'hall' : c ? STEPS.find(g => g.i > s.i).bg : cur.bg;
  const acts = [1, 2, 3].map(a => { const from = ACTAT[a], to = ACTAT[a + 1], gs = STEPS.filter(g => g.i > from && g.i < to), past = pos >= to && (a < 3 || s.done), now = pos >= from && !past && c !== a, locked = !now && !past && lv < NEED[a];
    return `<div class="qact ${past ? 'past' : now ? 'now' : 'far'}"><h3><span>Act ${a}</span>${ACTS[a]}</h3><p class="dim">${past ? 'Complete' : locked ? `Opens at account level ${NEED[a]}` : now ? 'In progress' : a === c ? 'Ready to open' : `Follows Act ${a - 1}`}, ${UPTO[to] - UPTO[from]} XP</p>${past || now ? `<ol>${gs.map(g => { const d = pos >= g.end, n = pos < g.end && pos >= g.i; return d || n || g.i < pos ? `<li class="${d ? 'd' : 'n'}">${esc(g.t)}<small>${mName(g.bg)}</small></li>` : ''; }).join('')}${gs.some(g => g.i > pos) ? `<li class="u">${gs.filter(g => g.i > pos).length} more to come</li>` : ''}</ol>` : ''}</div>`; }).join('');
  return `${qhead('quest', 'Main Quest')}<div class="qmain"><div class="qnow"><div class="pic">${artBg(bg)}</div><div class="tx"><p class="goldt">Main Story Quest I</p><h2>The Fallen House of Ermandor</h2>${!s ? '<p>Two twins were sent to search the stars for the gods. Tonight, one of them comes home.</p>' : s.done ? '<p>You finished the first main quest. The story continues in Chapter II.</p>' : c ? `<p>Act ${c} opens at account level ${NEED[c]}. ${HOWXP}</p>` : `<p><b>${esc(s.goal || 'Open your eyes')}</b><br>${mName(bg)}</p>`}${s ? accBar(s) : ''}<div class="row">${c ? '<button class="main" data-nav="side">Find a side quest</button><button data-nav="places">Go on patrol</button>' : `<button class="main go" data-start>${!s ? 'Begin the quest' : s.done ? 'Read the ending' : 'Continue the quest'}</button>`}</div></div></div><div class="qacts">${acts}</div></div>`;
}
function sidePage(s) {
  const ids = Object.keys(SIDE), rank = k => sideDone(k, s) ? 2 : sideOpen(k, s) ? 0 : 1; ids.sort((a, b) => rank(a) - rank(b));
  return `${qhead('side', 'Side Quests')}${accBar(s)}<div class="qlist">${ids.map(k => { const Q = SIDE[k], r = rank(k), P = SPOTS[Q.at]; return `<div class="qrow r${r}"><div class="pic">${artBg(P.bg)}</div><div class="tx"><h3>${r === 1 ? 'A quest you have not found yet' : Q.n}</h3><p class="goldt">${P.n}</p><p>${r === 1 ? `${Q.hint}.` : Q.t}</p></div><div class="end2">${r === 1 ? '' : prize(Q)}${r === 2 ? '<span class="goldt">Complete</span>' : r ? '' : `<button class="main" data-side="${k}">Start</button>`}</div></div>`; }).join('')}</div>`;
}
let spot = null; // the place that is open on the Manor page
function manorPage(s) {
  const m = MANOR.find(x => x[0] === spot && reached(x, s)), here = !s.done && !shut(s) && bgAt(s.i);
  if (m) return `${qhead('manor', 'Manor')}<div class="spot"><div class="pic">${artBg(m[0])}</div><div class="tx"><h2>${m[1]}</h2><p class="lead">${m[2]}</p>${head('What happened here')}<ul>${m[4].filter(e => farOf(s) > e[0] || s.done).map(e => `<li>${e[1]}</li>`).join('') || '<li>Nothing yet.</li>'}</ul>${head('People you met here')}<div class="plist">${m[3].filter(r => r !== 'voss' || farOf(s) >= AT('battle', 'voss')).map(r => `<div>${dia(artChar(r, FACE))}<span><b>${esc(nameOf(r))}</b></span></div>`).join('')}</div><div class="row">${here === m[0] ? '<button class="main" data-start>Continue the quest here</button>' : ''}<button data-spot="">All places</button></div></div></div>`;
  return `${qhead('manor', 'Manor')}<p class="lead">The places of Chapter I. Each one opens when the main quest takes you there.</p><div class="pcs">${MANOR.map((x, i) => { const r = reached(x, s); return `<button class="pc ${r ? '' : 'far'}" data-spot="${x[0]}" ${r ? '' : 'disabled'}><span class="pic">${artBg(x[0])}</span><span class="tx"><b>${i + 1}. ${x[1]}</b><small>${here === x[0] ? 'Your quest is here' : r ? 'Visit' : 'Not visited yet'}</small></span></button>`; }).join('')}</div>`;
}
function placesPage(s) {
  return `<div>${qhead('places', 'Places')}</div><div class="topline"><p class="lead">Side quests appear in these places. Patrols can be repeated.</p>${purse()}</div><div class="pcs two">${Object.entries(SPOTS).map(([k, p]) => {
    const q = Object.keys(SIDE).find(x => SIDE[x].at === k && sideOpen(x, s) && !sideDone(x, s)), F = FIGHTS[p.pat], R = p.room && ROOMS[k], l = R && s.rooms[k], far = F && s.act < F.act;
    return `<div class="pc"><span class="pic">${artBg(p.bg)}${R ? `<span class="ico">${artIcon(k)}</span>` : ''}</span><div class="tx"><b>${p.n}</b><p>${p.t}</p>${q ? `<div class="sq"><span><small>Side quest</small>${SIDE[q].n}</span><button class="main" data-side="${q}">Start</button></div>` : ''}${F ? (far ? `<p class="goldt">Patrol opens in Act ${F.act}</p>` : `<div class="sq"><p class="gain"><span class="xpt">${F.xp} XP</span><span>${coin('light')}${F.light}</span><span>${coin('iron')}${F.iron}</span><span>${coin('gold')}${F.gold}</span></p><button data-pat="${p.pat}">Patrol</button></div>`) : `<div class="sq"><p class="dim">${l < 2 ? `<b>${l ? 'Next' : 'If repaired'}:</b> ${R.t[l + 1]} +${ROOMXP} XP` : R.t[2]}</p>${l < 2 ? `<button data-room="${k}" ${s.gold >= R.g[l] ? '' : 'disabled'} aria-label="${l ? 'Finish' : 'Repair'} ${p.n} for ${R.g[l]} Gilt Crowns">${l ? 'Finish' : 'Repair'} ${coin('gold')}${R.g[l]}</button>` : '<span class="goldt">Restored</span>'}</div>`}</div></div>`; }).join('')}</div>`;
}
function wireQuests(page) {
  app.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { snd('shield'); playSide(b.dataset.side); });
  app.querySelectorAll('[data-spot]').forEach(b => b.onclick = () => { spot = b.dataset.spot || null; snd('click'); hub('manor'); });
}
function gateScreen(a) { // shown when the story reaches an act that is still closed
  app.innerHTML = `<section class="screen hub p-gate">${artBg('heavens')}<div class="velvet"></div><div class="lockd">${crest}<p class="goldt">Act ${a}</p><h2>${ACTS[a]}</h2><p class="lead">This act opens at account level ${NEED[a]}.</p>${accBar(S)}<p>${HOWXP}</p><div class="row"><button class="main" data-go2="side">Side quests${sideNow(S).length ? ` (${sideNow(S).length})` : ''}</button><button data-go2="places">Places and patrols</button><button data-go2="home">Main menu</button></div></div></section>`;
  app.querySelectorAll('[data-go2]').forEach(b => b.onclick = () => hub(b.dataset.go2));
}
