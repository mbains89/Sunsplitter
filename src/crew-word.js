// Sunsplitter — crew-word.js
// SUN-A-WORD-WITH-01: things that you can ask anybody aboard, on their sheet on the crew board. The answers go by how the
// run stands: what you ordered, who is left, what they think of you, and how the ship is doing. Asking costs nothing.
//
// The sheet can be opened over any screen, so it doesn't happen there and then: it is "the last time you asked".
// CREW_WORDS[who][question] is a list of [when, words]. The first row whose `when` is true is what they said. The last row
//   has none, so there is always an answer. `when` gets wordNow(who).
// STATE WRITES: none. Nothing is remembered, no number moves, and no save changes.
// DEAD SPEECH: wordsOpen(who). Nobody answers who is dead or not aboard, and a row that names somebody else asks alive().
//   Nobody is asked before the first order (flags.priority), when you've only just met, or for a few screens after coming aboard.
// KNOWLEDGE: Lena's months only from aftermath on (state.dying.lena); the planet only once a course has been talked over
//   (flags.planet). Nothing in docs/STORY_BIBLE.md §8 is answered here. Sela never shortens a word.
// SUN-LAST-DAY-01: `last`, the last night on Earth, as each of them had it. Nobody says what caused it, and nobody agrees on
//   what it looked like. Ask later in the run and they say more.
// SUN-TEMPERS-01: `nerves` and `want`. What they think of each other, and the one thing that each of them is after.

const CREW_QUESTIONS = { how: "How are you?", nerves: "Who gets on your nerves?", worry: "What worries you?", want: "What do you want?", me: "What do you make of me?", last: "Where were you on the last night?" };

// What has only just happened isn't in an answer yet: the last few screens, as the Backlog keeps them. A run whose screens
// weren't kept has nothing recent.
function wordJust(scene, screens) {
  return (runBacklog.entries || []).slice(-screens).some(entry => scene.test(entry.s));
}
const WORD_BOARDED = { tomas: /^act2_tether_dock$/, jiro: /^act3_reckoning_cut$/, vess: /^vess_boarding$/ };
const WORD_PRIVATE = /^(romance|pursuit|close|offshift|afterglow)_|_(hour|private|rear|sex|intimate|bunk_night)$/;
const WORD_DEATHS = /^(act3_lethal|vent|crisis|cut_out|self_risk|left|prom|clock|refuse|breath|custody)_?/;

function wordNow(who) {
  const f = state.flags, trust = state.trust[who], start = freshState().trust[who], settled = !!(f.signal || f.vault_sacrifice);
  return {
    f, alive: isAlive, gone: name => state.dead.includes(name) && !wordJust(WORD_DEATHS, 4),
    love: !!state.romance[who] && !closeCold(who) && !wordJust(WORD_PRIVATE, 3), broken: state.promises[who] === "broken", kept: state.promises[who] === "kept",
    close: trust >= start + 20, wary: trust <= start - 12,
    // The lower ring, from the radio signal on: by then everybody has had some days with it.
    vented: f.crisis === "vent" && settled,
    lamp: !!f.lamp && f.lamp !== "apart" && !livesTaken(), // Lena and Elias, together
    self: f.crisis === "self" && settled, ring: !!f.crisis && settled,
    late: state.crisisPath != null, over: !!(f.breath_answer || f.custody_answer) && !wordJust(/^(breath|custody)_/, 2),
    told: !!(state.dying && state.dying.lena) && !wordJust(/^aftermath$/, 1),
    treated: settled && !!f.vault_sacrifice && !(state.dying && state.dying.lena), // her clock has been stopped, for some months
    hungry: state.supplies <= 15, torn: state.integrity <= 25, sour: state.cohesion <= 25 && visibleLivingCrewCount() > 3, warm: state.cohesion >= 70,
    few: visibleLivingCrewCount() <= 3 // too few for "everybody"
  };
}
function wordsOpen(who) { return !!CREW_WORDS[who] && !!state.flags.priority && isAlive(who) && !(WORD_BOARDED[who] && wordJust(WORD_BOARDED[who], 6)); }
function crewWord(who, question) {
  if (question === "nico") return wordsOpen(who) ? nicoWord(who) : ""; // SUN-NICO-TRIAL-02
  if (!wordsOpen(who) || !CREW_QUESTIONS[question]) return "";
  const now = wordNow(who);
  return CREW_WORDS[who][question].find(([when]) => !when || when(now))[1];
}

// SUN-TEMPERS-01: how somebody is with you today, in a line on their sheet. Everybody shows it in a different way, so this
// is also where you learn what it means when Amara stops saying "love." Rows as in CREW_WORDS; same rule for who has one.
function crewMood(who) {
  if (!wordsOpen(who)) return "";
  const now = wordNow(who);
  if (!now.broken && !now.love && ownMood(who)) return ownMood(who); // SUN-OWN-STORY-01, src/scenes-145.js
  return CREW_MOODS[who].find(([when]) => !when || when(now))[1];
}
const CREW_MOODS = {
  lena: [
    [c => c.broken, `Reads her notes while you're talking to her.`],
    [c => c.love, `Keeps taking your pulse. There's nothing wrong with your pulse.`],
    [c => c.close, `Rude to you in front of people. It's a compliment.`],
    [c => c.wary, `Polite. She isn't polite to people she likes.`],
    [c => c.late && !c.few, `Shouting at everybody to drink some water.`],
    [null, `Telling somebody to sit down.`]
  ],
  elias: [
    [c => c.broken, `Says "Commander," and nothing after it.`],
    [c => c.love, `Goes past your hatch twice on every round. It used to be once.`],
    [c => c.close, `Tells you when you're wrong. He doesn't bother, with most people.`],
    [c => c.wary, `Does exactly what you said. Exactly.`],
    [c => c.late, `Down to about four words at a time.`],
    [null, `Standing where he can see both doors.`]
  ],
  mira: [
    [c => c.broken, `Checks everything that you tell her, with a gauge, in front of you.`],
    [c => c.love, `Asked how you slept, and wrote it down.`],
    [c => c.close, `Corrects you before you've finished. She's enjoying herself.`],
    [c => c.wary, `Takes the wrench out of your hand.`],
    [c => c.late, `Talking too fast for anybody to get a word in.`],
    [null, `Cross with a pump.`]
  ],
  tomas: [
    [c => c.broken, `Very polite. He holds the door for you, and says "Commander."`],
    [c => c.love, `Happy, and knocking things over.`],
    [c => c.close, `Asks you what's wrong until you tell him.`],
    [c => c.wary, `Watches you being fair to people.`],
    [c => c.late, `Going round with a pot of something. He won't be told to sit down.`],
    [null, `Looking for somebody who looks unhappy.`]
  ],
  amara: [
    [c => c.broken && c.few, `Calls you "Commander." It used to be "love."`],
    [c => c.broken, `Calls you "Commander." She calls everybody else "love."`],
    [c => c.love && !c.few, `Flicks soil at you when nobody's looking. Everybody's looking.`],
    [c => c.close, `Makes fun of you to your face. That's where she does it to her friends.`],
    [c => c.wary, `Says that she's grand.`],
    [c => c.hungry, `Says that she ate earlier.`],
    [null, `Telling somebody else's business, and doing the voices.`]
  ],
  jiro: [
    [c => c.broken, `Has taken the second chair away again.`],
    [c => c.love, `Loses his place in the sums when you come in.`],
    [c => c.close, `Has put another cup next to his. He says that it's for pencils.`],
    [c => c.wary, `Gives you the number, and how sure he is, and then the number again.`],
    [c => c.late, `The calmest person aboard. It's alarming.`],
    [null, `On page one of something.`]
  ],
  sela: [
    [c => c.broken, `Answers what you ask her, and not a word more.`],
    [c => c.love, `Looks straight at you, for as long as she likes.`],
    [c => c.close, `Tells you that you're wrong, and then stays, in case you'd like to talk about it.`],
    [c => c.wary, `Says "Very well." It isn't very well.`],
    [c => c.late, `Has said "No" to somebody, and is waiting for them to finish.`],
    [null, `Winning an argument by not saying anything.`]
  ],
  vess: [
    [c => c.broken, `Says "Copied," and that's all she says.`],
    [c => c.love, `Knew that you were coming. She's pretending that she didn't.`],
    [c => c.close, `Starts in the middle. She forgets that you can't hear through walls.`],
    [c => c.wary, `Gives you the time before she says anything.`],
    [c => c.few, `Has moved her chair so that she can see the corridor.`],
    [c => c.late, `Giving orders, and then going pink.`],
    [null, `Wants to know what everybody's laughing at.`]
  ]
};

const CREW_WORDS = {
  lena: {
    how: [
      [c => c.gone("elias") && c.lamp, `"There's a pair of boots under the second cot," said Lena. "I keep going to move them. I've got as far as bending down."`],
      [c => c.love && c.told, `"Dying," said Lena. "Also, I slept for six hours, and somebody had put a second blanket on me. So it's a mixed picture. Come here."`],
      [c => c.love && c.treated, `"I've got some months back," said Lena. "I've been spending them on you. It's very bad practice. Move over."`],
      [c => c.over && !c.few, `"Everybody's pulse has come down," said Lena. "I went round twice, to be sure. Then I sat on a step and ate something, and it was nearly gone before I tasted it."`],
      [c => c.treated && c.late, `She took her own pulse before she answered you. "Seventy," said Lena. "It was ninety-four, before. I've got more months than I had, and I'm using this one up standing in corridors."`],
      [c => c.treated, `"I've started a long book," said Lena. "I wasn't going to. I'd been reading the short ones. It's months, and it isn't years, so don't clap. But it's a long book."`],
      [c => c.told, `"You've seen the chart," said Lena. "It hasn't got any better since you read it. My hands are steady. That's the only part that I need."`],
      [c => c.ring, `"I've washed my hands so often that they've split," said Lena. "I'm putting cream on them. It's the most that anybody has done for me all week."`],
      [null, `"I've had four hours, in a chair," said Lena. "I'd tell a patient off for that. I used to have a whole staff, and one of them would always have told me off back."`]
    ],
    worry: [
      [c => c.hungry && !c.few, `"Their belts," said Lena. "Everybody has made a new hole. People heal badly when they're hungry, and they decide things badly. I can't stitch either of those."`],
      [c => c.sour, `"That nobody is coming in with small things," said Lena. "No headaches. No splinters. When people stop bringing me splinters, it means that they've stopped wanting to be looked at."`],
      [c => c.over && !c.few, `"That they'll all relax at once," said Lena. "That's when I get the broken ankles."`],
      [c => c.late && !c.few, `"That I'll be needed in two places," said Lena. "It's always two places. I've started leaving a bag at each end of the ship."`],
      [c => c.few, `"How quiet the waiting room is," said Lena. "I used to pray for that."`],
      [c => c.ring && !c.vented && !c.treated, `"Whatever we breathed in, down there," said Lena. "It'll be weeks before it shows. I'm not telling the others that. I'm telling you."`],
      [null, `"We've got one surgical kit," said Lena. "I know what I'd use it for. Then I lie down, and I think of a second thing."`]
    ],
    nerves: [
      [c => c.few, `"Nobody," said Lena. "I'd pay good money to be annoyed by somebody."`],
      [c => c.alive("elias") && c.late, `"Elias," said Lena. "He pulled out one of my stitches, and he put it back in himself, and it was neater than mine. I could have hit him."`],
      [c => c.alive("vess"), `"Vess asked me whether I was cross with her," said Lena. "I said no. She said that my voice had gone down four notes. So then I was cross with her."`],
      [c => c.alive("tomas"), `"Tomas," said Lena. "He asks how I am, I say that I'm fine, and he just stands there. I've got work to do. He can stand there for ten minutes."`],
      [null, `"The ones who tell me they're fine," said Lena. "All of them. If people are going to lie to me, they could put some work into it."`]
    ],
    want: [
      [c => c.love, `"You, in a chair, eating something, with me watching," said Lena. "It isn't romantic. I've been thinking about it all day."`],
      [c => ["signed", "sat"].includes(c.f.had_lena), `"Another one of those days off," said Lena. "I went to bed, and nobody died. I've been furious about it all week."`],
      [c => c.f.had_lena === "kept", `"My day off," said Lena. "I asked for it, and I'm still here. I'm not cross. I've got it written down."`],
      [c => c.late && !c.over && !c.few, `"Eight hours when nobody needs me," said Lena. "That's a lie. I'd last about two."`],
      [c => c.told, `"Time," said Lena. "You'd think I'd have something cleverer." Then she told you that you were standing badly, and pushed your shoulders back herself.`],
      [c => c.treated, `"A boring patient," said Lena. "Somebody who comes in every week for a year, to complain about a knee. I might be here for some of that now."`],
      [null, `"For one person on this ship to sit down when I tell them to," said Lena. "You can start."`]
    ],
    me: [
      [c => c.broken, `"You told me something, and then you did something else," said Lena. "I see a lot of that. I still treat them. I just stop asking them how it happened."`],
      [c => c.love, `"You talk in your sleep," said Lena. "You give very clear orders. I've carried out one or two of them."`],
      [c => c.vented, `"I think that you turned a valve, and that you'd like me to say something about it," said Lena. "I wrote down the time. That's all I've got for you."`],
      [c => c.self, `"I think you're an idiot, and I've got your scans to prove it," said Lena. "You went in there yourself. Next time send me. No. Don't send me either."`],
      [c => c.close, `"You ask how people are, and then you wait for the answer," said Lena. "Do you know how rare that is? I've worked under four chiefs of surgery."`],
      [c => c.wary, `"I think that you've got good reasons for everything," said Lena. "They're very well kept, your reasons. I'd like to see one with a bit of blood on it."`],
      [c => c.late, `"You've done better than I expected," said Lena. "I promised you a prognosis. It's 'guarded.' That's what we write for people we'd like to keep."`],
      [null, `"Too early to say," said Lena. "You're awake, and you know who's in charge. I'll have a prognosis for you in a week or two."`]
    ],
    last: [
      [c => c.late, `"Number forty-one was a boy with a cut foot," said Lena. "That was all he had, a cut foot, and he'd waited his turn. I put four stitches in it and told him to keep it dry. Then the lights went."`],
      [c => c.love || c.close, `"I sent my staff to the tube ahead of me," said Lena. "All of them, in the lift. The doctor goes last, that's the rule. I took the stairs, because the lift was full." She looked at her hands. "I've never got further into it than that."`],
      [null, `"Working," said Lena. "There was a queue out of the door. People kept telling me to come and look at the sky, and I kept telling them to sit down."`]
    ]
  },
  elias: {
    how: [
      [c => c.gone("mira"), `"Working," said Elias. He had one of Mira's gloves in his belt, with his own. He saw you see it, and he didn't move it.`],
      [c => c.gone("lena") && c.lamp, `"I've got the doors," said Elias. "All of them. I do medbay last. There's a lamp in there. I turn it on, and I turn it off."`],
      [c => c.love, `"I slept," said Elias. He sounded as if he were reporting a fault. "Five hours. I didn't hear one door."`],
      [c => c.over, `"I sat down last night," said Elias. "For a minute. Then it was four hours later, and somebody had put a coat over me. I've asked whose it is. Nobody will say."`],
      [c => c.late, `"Tired," said Elias. He'd never said it before. "Don't write that down."`],
      [c => c.ring, `"On my feet," said Elias. "I've walked it every night since the ring. Bow to stern is six hundred and forty steps, if nothing's in the way."`],
      [null, `"Fine," said Elias. He ate the rest of his supper while you were standing there. He did it standing up as well.`]
    ],
    worry: [
      [c => c.torn, `"The hull," said Elias. "I put my hand on it when I do my rounds. It used to be just cold. Now it's cold, and it moves."`],
      [c => c.sour, `"Two of them stopped talking when I came in," said Elias. "That's normal. Then I went out, and they didn't start again."`],
      [c => c.hungry && !c.few, `"Somebody's going to take a tin," said Elias. "Then I'll have to find out who. I'd sooner not find out who."`],
      [c => c.over, `"Nothing has happened for two days," said Elias. "I don't trust it. I don't mind it, either. I'm not used to having both of those."`],
      [c => c.late, `"The doors that I can't be at," said Elias. "There are nine between the berths and the bow. I can hold one."`],
      [c => c.f.vault_sacrifice === "living", `"The vault," said Elias. "It's warmer than it was, on one side. If something goes wrong in there, they can't knock. So I go and look."`],
      [c => c.ring, `"The next accident," said Elias. "There's always a next one. I want to be closer when it happens."`],
      [null, `"You do," said Elias. "You came in here, and you sat down, and you never looked for a way out. There are two. I'll show you."`]
    ],
    nerves: [
      [c => c.few, `"Nobody," said Elias. "There's hardly anybody left. I miss the noise."`],
      [c => c.alive("mira") && c.close, `"All of them but Mira," said Elias. He'd said it before he thought. "She does it more than any of them. It's different."`],
      [c => c.alive("vess"), `"Vess," said Elias. "She says 'Good morning' before I'm round the corner. Nobody could ever hear me coming."`],
      [c => c.alive("amara"), `"Amara moves my chair," said Elias. "Two inches, every day. She thinks that I don't know who it is." He was very nearly smiling.`],
      [null, `"Somebody leaves the galley hatch open," said Elias. "I know who. I'm giving them a chance to stop."`]
    ],
    want: [
      [c => c.broken, `"Somebody who does what they say," said Elias. "It needn't be you."`],
      [c => c.love, `"You," said Elias. He thought about whether to say any more. "And a lock on the door."`],
      [c => ["round", "both"].includes(c.f.had_elias), `"Nothing," said Elias. He seemed to be checking. "I had it. I was asleep."`],
      [c => c.f.had_elias === "watch", `"To hear you snoring when I go by," said Elias. "Then I know that it's working."`],
      [c => c.over, `"To leave a door open and go to bed," said Elias. "I tried it last night. I got up."`],
      [c => c.ring, `"For somebody to tell me I'm off duty," said Elias. "You never have. I wouldn't know what to do. I'd like to hear it, though."`],
      [null, `"Nobody running," said Elias. "That's all. People don't run with good news."`]
    ],
    me: [
      [c => c.broken, `"You gave your word, and you didn't keep it," said Elias. "I'll still do what you say. I won't count on what you promise."`],
      [c => c.love, `He thought about it for some time. "I don't count the exits when you're in here," said Elias.`],
      [c => c.self, `"You went in yourself, and you left me the ship," said Elias. "It was the wrong call. I'd have done it. Don't do it again."`],
      [c => c.f.leadership === "hard", `"You give an order once," said Elias. "People know where they are. They don't have to like where that is."`],
      [c => c.close && c.ring, `"I'd open a door for you without asking what was behind it," said Elias. "That's not nothing. I ask about most doors."`],
      [c => c.wary, `"You ask for my advice, and then you don't listen to it," said Elias. "It's your ship. I'll go on giving it."`],
      [c => c.f.leadership === "together", `"You ask them what they think," said Elias. "It takes longer. Then they do it as if they'd thought of it. I'm still deciding."`],
      [null, `"I don't know yet," said Elias. "I've read what there is about you, and there isn't much. I'd sooner watch what you do."`]
    ],
    last: [
      [c => c.late, `"On the gate," said Elias. "People think that it was loud. It wasn't. I could hear the man next to me unwrap a sandwich. He offered me half." He looked at the wall for a bit. "I said that I was on duty."`],
      [c => c.ring, `"On the gate," said Elias. "The sky went orange. The hydraulic pipes by the berths were nearly the same color. I've painted those pipes."`],
      [null, `"On the gate," said Elias. "I had the list. It got light at two in the morning, and people took photographs of it. I told them to keep the line straight."`]
    ]
  },
  mira: {
    how: [
      [c => c.gone("elias"), `"Sixty percent," said Mira. "I keep working out where he'd be standing. I'm usually right to within a meter. Then I look, and there's a meter of nothing."`],
      [c => c.love, `"My resting pulse is down by six," said Mira. "It has been since the first time you stayed. I checked it against the calendar. It isn't the calendar."`],
      [c => c.over, `"Nothing is making a noise that it shouldn't," said Mira. "I've lain awake for two nights listening for it. I think that I might have to stop."`],
      [c => c.late, `"I've been awake for twenty-two hours, and I've made two mistakes," said Mira. "Both of them were sums. I'm going to lie down before I make one with a wrench."`],
      [c => c.ring, `"I've got a burn on this hand, and I can hear a bearing," said Mira. "The bearing's worse." She thought about it. "Did you mean me?"`],
      [null, `"Eighty percent," said Mira. You asked her eighty percent of what. "I don't know," she said. "Nobody has asked me before. I'd need a baseline."`]
    ],
    worry: [
      [c => c.torn, `"There are thirty places where the hull is thinner than my thumb," said Mira. She held up her thumb. "I've got quite small thumbs."`],
      [c => c.hungry, `"We're running people at half load," said Mira. "You can do that with a pump. A pump doesn't get sad about it."`],
      [c => c.over, `"What comes next," said Mira. "I've mended everything that was going to kill us this week. Nobody has ever let me get to the end of a list before."`],
      [c => c.late, `"That everything I've mended was mended by me," said Mira. "If I've got one bad habit, it's in every weld on this ship."`],
      [c => c.f.power === "burn", `"That we've got no spare capacitors," said Mira. "We burned them to keep the lights on. If something else goes, I've got nothing to put in. I keep going to look at the gap."`],
      [c => c.ring, `"There's a knock in the hull, every forty seconds," said Mira. "I can't find it. I've stopped being able to sleep when it stops."`],
      [null, `"The drawings are wrong," said Mira. "They don't match the ship. It's only little things. There's a cupboard that ought to be a pipe."`]
    ],
    nerves: [
      [c => c.few, `"Nobody, now," said Mira. "I used to have a list. I'd give a lot to have them all back annoying me."`],
      [c => c.alive("jiro"), `"Jiro says that I rounded," said Mira. "I did not round! I'd run out of page. It's a completely different thing, and I've told him that twice, and he wrote it down as 'rounded.'"`],
      [c => c.alive("elias") && c.ring, `"Elias stands behind me," said Mira. "He says he isn't in the way. He's ninety kilos, and he breathes. I've put tape on the deck where he's allowed to be. He's got his toes over it."`],
      [null, `"Somebody has used my ten-millimeter wrench," said Mira. "It was back in the right slot, and it was the wrong way up. I'm going to ask everybody, one at a time."`]
    ],
    want: [
      [c => ["listen", "signed"].includes(c.f.had_mira), `"I've had it," said Mira. "The heater. It's still mended. I'd like a second one, to be sure that it wasn't luck."`],
      [c => ["note", "again", "right", "shout"].includes(c.f.had_mira), `"For people to be told when I'm wrong, and when I'm right," said Mira. "Both. With the date."`],
      [c => c.torn, `"Plate steel," said Mira. "I know that other people say something nice. I want forty square meters of it, eight millimeters thick."`],
      [c => c.wary, `"I'd like you to say, 'Mira was right,' with other people in the room," said Mira. "Once. I'd make a note of the time, and I'd never bring it up again."`],
      [c => c.love, `"To be sure," said Mira. "I'm at ninety-one percent. I've never been at ninety-one about a person. Don't say anything. You'll move it."`],
      [c => c.over, `"To mend something that isn't urgent," said Mira. "There's a drawer in the galley that sticks. I've been saving it."`],
      [null, `"One thing that stays mended," said Mira. "I don't care which. I went back to look at a pump that I'd done, and it was still going, and I had to sit down."`]
    ],
    me: [
      [c => c.broken, `"You said a thing would hold, and it didn't," said Mira. "I'm not angry. I've put you down to be inspected more often."`],
      [c => c.love, `"I've got a graph," said Mira. She wouldn't show it to you. "It goes up," she said.`],
      [c => c.close, `"You're within tolerance," said Mira. You waited. "That's very good," she said. "Hardly anything is."`],
      [c => c.wary, `"You make decisions about machines as if they were people, and the other way round," said Mira. "It evens out. I'd still like to see your working."`],
      [c => c.f.priority === "repairs", `"The first order you gave was to mend the ship," said Mira. "I went and told it. I know that it can't hear. I wanted to say it to somebody."`],
      [null, `"I haven't got enough data," said Mira. "You tap the frame twice before you go through a hatch. I've written that down, and I've left a space next to it."`]
    ],
    last: [
      [c => c.late, `"Inside the drive housing," said Mira. "I had nine bolts left, and I said that I'd come out and look when I'd done them. By then we'd gone." She thought about it. "They were good bolts."`],
      [c => c.close || c.love, `"Inside the drive housing, so I didn't see it," said Mira. "I've asked three people what color the sky was, and I've got three colors. I felt the floor move four millimeters. That's all I know."`],
      [null, `"Inside the drive housing," said Mira. "There aren't any windows. I was told about it by the floor. It moved four millimeters to the left, and it didn't move back."`]
    ]
  },
  tomas: {
    how: [
      [c => c.few, `"I go round in the evening and say good night," said Brother Tomas. "It used to take me an hour. I've been walking more slowly, so that it still does."`],
      [c => c.love, `"I'm happy," said Brother Tomas. He looked quite worried about it. "I'd forgotten that it takes up so much room. I keep putting things down and leaving them there."`],
      [c => c.over, `"I slept until I woke up," said Brother Tomas. "I can't tell you when I last did that. I lay there feeling like somebody who'd got away with something."`],
      [c => c.late, `"I've started talking to myself in the galley again, the way I did in the annex," said Brother Tomas. "The difference is that somebody answers now. It gives me a fright every time."`],
      [null, `"Better than I was," said Brother Tomas. "I had supper with other people last night. I'd got into the way of eating with my back to the door, and somebody had to ask me to turn round."`]
    ],
    worry: [
      [c => c.hungry && !c.few, `"How politely they pass the bread," said Brother Tomas. "When there's enough, people grab. I've been listening to everyone be so careful with each other, and I'd give a lot for somebody to be rude."`],
      [c => c.sour, `"Nobody has quarreled in front of me for days," said Brother Tomas. "They stop when I come in. A quarrel that waits until I've gone is a different sort of quarrel."`],
      [c => c.vented && !c.few, `"I've never heard anybody say the names of the people who were in the lower ring," said Brother Tomas. "They say 'the ring.' I say the names. I do it at supper, and people look at their plates."`],
      [c => c.over, `"What we'll all do with ourselves," said Brother Tomas. "People are very good at a fire. It's in the week after it that they want somebody to look in on them."`],
      [c => c.f.vault_sacrifice === "future", `"That we've got a hundred and forty thousand people down there who'll need somebody to tell them what bread is," said Brother Tomas, "and I don't think we've been counting that as work."`],
      [c => c.f.manifest_exposed || c.f.manifest_lie, `"I ate the seed," said Brother Tomas. "You know that. What worries me is that I've begun to be able to go a whole afternoon without thinking about it."`],
      [null, `"That I've got into the habit of deciding things by myself," said Brother Tomas. "There was only me, and I got used to winning every argument. I'd be glad if somebody would tell me when I do it."`]
    ],
    nerves: [
      [c => c.few, `"I'd be ashamed to say, now," said Brother Tomas. "There were one or two. I'd give them my chair."`],
      [c => c.alive("elias") && c.late, `"I sat down beside Elias, to be friendly," said Brother Tomas, "and he moved along to make room, and he went on moving along until he'd got to the door. I've tried it three times. I shall try it again on Sunday."`],
      [c => c.alive("amara"), `"I gave Amara a potato, as a present, and she wrote it down," said Brother Tomas. "I said that I didn't want anything for it. She said that was exactly what was worrying her."`],
      [null, `"Anybody who tells me that it couldn't be helped," said Brother Tomas. "I used to say it to families. I'd like to go round and take every one of them back."`]
    ],
    want: [
      [c => c.broken, `"I'd like you to come to supper, Commander," said Brother Tomas, very politely. "You needn't say anything about it."`],
      [c => c.love, `"You," said Brother Tomas. "I've got you, and I go on wanting you. It's very inconvenient."`],
      [c => c.f.had_tomas === "sela" && c.alive("sela"), `"To be forgiven," said Tomas. "I asked, and she said 'not yet.' I was very glad of the 'yet.'"`],
      [c => ["too", "no", "vault"].includes(c.f.had_tomas), `"I asked for it already," said Tomas. "You were there. I didn't get what I'd wanted, and I've slept ever since. How are you sleeping?"`],
      [c => c.f.manifest_exposed || c.f.manifest_lie, `"To give somebody a handful of seed, and for that to put it right," said Brother Tomas. He looked at his hands. "I expect that you meant something more like socks."`],
      [c => c.over, `"A row of beans, and somebody to complain to about the slugs," said Brother Tomas. "We haven't got any slugs. I find that I miss them."`],
      [null, `"To be shouted at, I think," said Brother Tomas. "Everybody has been so careful with me since I was found. I was hoping that by now somebody would have told me I was in the way."`]
    ],
    me: [
      [c => c.broken, `"You said that you would, Commander, and then you didn't," said Brother Tomas. "I'll still save you a place at supper. I'll just not keep looking at the door."`],
      [c => c.love, `"I think that you came and got me," said Brother Tomas. "I know that there was fuel in it, and that people argued. I was on the other side of the wall, and I heard you coming."`],
      [c => c.vented, `"I think that you're carrying something very heavy, and that you're carrying it as if it were a box of papers," said Brother Tomas. "You can put it down here. I shan't tell you that it's light."`],
      [c => c.close, `"You remember what people tell you," said Brother Tomas. "I sat with a good many important men at the hospital, at the end, and I could count the ones who did on this hand."`],
      [c => c.wary, `"I don't know yet, Commander," said Brother Tomas. "You're always very fair. I've known people hide behind that for years."`],
      [null, `"You came for me," said Brother Tomas. "I don't know what sort of person you are apart from that. I'm quite content to start from there."`]
    ],
    last: [
      [c => c.late && c.f.vault_sacrifice !== "future", `"Loading crates," said Brother Tomas. "They'd given me a sheet, with everything in order. I looked down it for the people, and they were on the back." He folded his hands. "I went on loading. I knew some of them, at that fence. One of them wished me a good night."`],
      [c => c.close || c.love || c.late, `"They let the crates through," said Brother Tomas. "I'd like you to know that. There were thousands of them at that fence, and they could see what was happening, and they lifted the rope up for me, because I had my hands full."`],
      [null, `"I was carrying a crate," said Brother Tomas. "You can't look up with a crate in your arms. You watch your feet. I could see my own shadow, very sharp, and it was the middle of the night."`]
    ]
  },
  amara: {
    how: [
      [c => c.gone("sela"), `"I made two cups this morning," said Amara. "I drank the both of them, so. I wasn't going to pour it away."`],
      [c => c.love, `"I'm grand," said Amara. "I've soil in my hair, and I don't know which of us put it there. Don't look so pleased with yourself."`],
      [c => c.f.trays_dead, `"I've the trays from the annex to clear away, and a brush," said Amara. "I'll be all right when I've finished sweeping. Don't help me. I mean that kindly."`],
      [c => c.over, `"I'd a good cry, and then I'd a good sleep, and now I could eat the table," said Amara. "That's the three things, love. There's no more to it than that."`],
      [c => c.late, `"Tired, love," said Amara. "It's the good sort, mostly. I've been keeping things alive all day, and some of them have been people."`],
      [c => c.ring, `"I dream about the ring," said Amara. "Not the bad part. I dream that I've left a tray in there, and somebody ought to water it."`],
      [null, `"My feet are wet, and something's come up in row six," said Amara. "So I'm better than I was yesterday. Yesterday it was only the feet."`]
    ],
    worry: [
      [c => c.hungry, `"I count what's left when nobody's looking, and then I count it again in case I've missed a tin," said Amara. "I've never once missed a tin."`],
      [c => c.sour, `"They've stopped owing each other things," said Amara. "Everybody pays back the same day. You'd think that'd be healthy. It's what you do when you don't expect to see somebody again."`],
      [c => c.over, `"That you'll go and spoil it with a big decision," said Amara. "You've the look of somebody with a big decision."`],
      [c => c.f.vault_sacrifice === "future", `"That we'll have fed the ones who aren't born, and there'll be nobody left who remembers how to be fed," said Amara. "Ah, don't mind me. I'm hungry."`],
      [c => c.f.stores === "ignore", `"There's food in people's bunks, and you know it, and I know it," said Amara. "You said nothing. I'm not saying that was wrong, love. I'm saying it's getting to be a lot of biscuits."`],
      [c => c.ring && c.alive("sela"), `"Sela," said Amara. "She thanks people for her supper as if she'd be sending it back. I'd like to see that girl take the last potato."`],
      [null, `"That there's no sun," said Amara. "You can fool a seedling with a lamp for about three weeks, and then it starts to droop. I've seen a couple of people drooping, love."`]
    ],
    nerves: [
      [c => c.few, `"Not a one of them, love," said Amara. "That's how you know that it's bad."`],
      [c => c.alive("jiro") && c.late, `"Jiro lost at cards on Tuesday, and he's still explaining it to me," said Amara. "He'd a diagram, love. I put a pot down on it."`],
      [c => c.alive("sela") && c.ring, `"Sela told me that my soup wanted salt," said Amara. "In front of everyone. It did want salt. That's not the point, and don't you dare laugh."`],
      [c => c.alive("elias"), `"Elias, and I do it back to him," said Amara. "I told him that he'd a button loose. He hadn't. He was at it the whole evening. He's very proud of his buttons. It'd be a sin not to."`],
      [null, `"I've a short list, with dates," said Amara. "You're not on it, love. You were. I'd a word with myself."`]
    ],
    want: [
      [c => c.broken, `"Nothing from you, Commander," said Amara. She calls everybody "love."`],
      [c => c.love, `"For you to ask me that again with your boots off," said Amara.`],
      [c => ["told", "flat"].includes(c.f.had_amara), `"Do you know, somebody asked me that on Tuesday," said Amara, "and I told them. I was at it for an hour. You'll have to come back when I've thought of more."`],
      [c => c.f.had_amara === "badly", `"To hear you do me again, love," said Amara. "In front of people. I've been telling them about it."`],
      [c => c.hungry, `"Butter," said Amara. "A pound of it, and a spoon, and nobody looking."`],
      [c => c.over, `"To go home," said Amara. "I know, love. I know that it's not there. You asked me what I want. You didn't ask me what I'd settle for."`],
      [null, `"Do you know, you're the first who's asked?" said Amara. "They ask me what's for supper." She thought about it for so long that something burned. "I'd like somebody to cook for me, so."`]
    ],
    me: [
      [c => c.broken, `"I think you broke your word to me," said Amara. "I've a page for you in the book. I'd written 'settled' on it, and I'd to go back and cross it out."`],
      [c => c.love, `"I think you're a fine thing, and you've cold hands," said Amara. "I'd have said so before. I was waiting to be asked."`],
      [c => c.self, `"You came through that wall yourself," said Amara. "With the one mask, you eejit. I think about that when you're being annoying. It gets you about a week."`],
      [c => c.f.priority === "ration" && !c.ring, `"I think that you looked at five frightened people, and you took away their dinner," said Amara. "You might be right. I'd have said please."`],
      [c => c.close, `"You owe nobody aboard this ship anything, except sleep," said Amara. "I looked it up. I'd to go back to the start of the book."`],
      [c => c.wary, `"I think you're at your nicest when you've done something," said Amara. "You come in here feeling guilty, and you water my peppers. They're doing very well."`],
      [null, `"I'd a goat like you once," said Amara. "It stood on the highest thing that it could find, and looked worried. It was a very good goat."`]
    ],
    last: [
      [c => c.late, `"Up on the station, calling the list," said Amara. "I'd call a name, and somebody would shout, 'She's not here, she's gone back for her brother,' and they'd ask me to keep the place for her. I said that I would, love. I've every one of them kept."`],
      [c => c.ring, `"Up on the station," said Amara. "I looked for Lagos. You could always find it from there of a night, it's a great messy thing, all lights. I found the coast, and I counted along it, and then I went back and counted again." She got on with what she was doing.`],
      [null, `"Up on the station, with the list in my hands, calling out names," said Amara. "You could see the whole night side of the world from there. I'd my back to it, love. I'd names to call."`]
    ]
  },
  jiro: {
    how: [
      [c => c.love, `"There were nineteen days when I didn't hear another person," said Jiro. "I can hear you from two doors away. I've stopped looking up. I just know."`],
      [c => c.over && !c.few, `"Better," said Jiro. "I only got up twice last night to check where we were. It's usually four times."`],
      [c => c.late && !c.few, `"All right," said Jiro. "I've been back for longer now than I was out there. I worked it out this morning. I thought that somebody ought to be told."`],
      [c => c.few, `"Lonely," said Jiro. "It's nearly as quiet as the blister was. I leave my door open. It helps by about a third."`],
      [null, `"Warm," said Jiro. "I've got a room with a hatch that opens. I've opened it four times since breakfast. There wasn't anything out there. I only like it to open."`]
    ],
    worry: [
      [c => c.over, `"Your next order," said Jiro. "If it's wrong, I can't correct it afterward. I've got the chart here, if you'd like to see it again."`],
      [c => c.f.planet === "committed", `"One pass," said Jiro. "It's days one hundred eighty-one to one hundred eighty-four. I check it every four hours. It hasn't moved. It's a planet. I still check."`],
      [c => c.torn, `"The hull," said Jiro. "I can hear it every time we turn. You shouldn't be able to hear it."`],
      [c => c.hungry, `"The food," said Jiro. "It's eleven months to anybody who'd hear us, and we haven't got eleven months in the stores. I've stopped writing the two numbers on the same page."`],
      [c => c.f.burn_unverified, `"We burned on numbers that were eleven days old," said Jiro. "They were mine, and I'd been breathing my own exhaust. I've been over them again since then. I'd sooner not say how many times."`],
      [null, `"Drift," said Jiro. "It's a hundredth of a degree a day. You don't notice that. Then one morning you're somewhere else. I'm talking about the ship. I'm mostly talking about the ship."`]
    ],
    nerves: [
      [c => c.few, `"Nobody," said Jiro. "I had some people down as loud. I've taken the note out."`],
      [c => c.alive("vess") && c.late, `"Vess beats me at cards," said Jiro. "She can hear me sorting my hand. I've explained to her that it isn't playing. She says that it's winning."`],
      [c => c.alive("mira"), `"Mira stops at two decimal places," said Jiro. "I asked her what the third one had done to her. She threw a cloth at me. It missed by about thirty centimeters. I told her that, too."`],
      [null, `"Somebody has had a thumb on my chart," said Jiro. "There's a whole star gone. I'm not going to say who it was. I've measured the thumb."`]
    ],
    want: [
      [c => c.love, `"For you to stay until I've finished the page," said Jiro. "I could finish it faster. I'm not going to."`],
      [c => !!c.f.had_jiro, `"More chairs," said Jiro. He heard how that sounded. "One more chair," he said. "To be accurate."`],
      [c => c.over, `"To stand on something," said Jiro. "I've only ever drawn the line that goes there. I'd like to be at the end of one, and find out that I was four meters out."`],
      [c => c.wary, `"For you to read a page down to the bottom," said Jiro. "The part that matters is always at the bottom. I know that it's a fault. That's still where it is."`],
      [null, `"Some company," said Jiro. "I've put a second chair in observation. I told everybody that it's for the charts." He thought about it. "Charts don't need a chair."`]
    ],
    me: [
      [c => c.broken, `"I used to take your word for things," said Jiro. "Now I check them. It's all right. It's only slower."`],
      [c => c.love, `"Insufficient data," said Jiro. He'd gone slightly pink. "I'm collecting it."`],
      [c => c.close, `"When I give you a bad number, you say thank you," said Jiro. "Most people ask me whether I'm sure."`],
      [c => c.wary, `"You'd like the numbers to be on your side," said Jiro. "They aren't on a side. I used to think that everybody knew that."`],
      [null, `"You had fuel for something else, and you used it to come and get me," said Jiro. "I've seen the tables. I've got no figure for that. I've left the box empty."`]
    ],
    last: [
      [c => c.over, `"Taking a fix on Earth, once we were clear," said Jiro. "You have to, to know how fast you're leaving. It was brighter than it should have been. I corrected for that."`],
      [c => c.close || c.love || c.late, `"At the star tracker," said Jiro. "I can tell you where the ship was, to the meter, for every second of that night. I can't tell you what it was like. I've tried."`],
      [null, `"Lining up the star tracker," said Jiro. "It uses nine stars. At ten past two I had nine. At a quarter past I had six. I cleaned the lens."`]
    ]
  },
  sela: {
    how: [
      [c => c.gone("amara"), `"I have watered the things that Amara would have watered," said Sela. "I do not know the names of all of them. I have been saying good morning to them in general."`],
      [c => c.love, `"I am well," said Sela. "I painted a circle this morning, and it was not for anyone who has died. I had not done that before. I put it where you would see it."`],
      [c => c.f.crisis === "cut" && c.alive("amara") && c.ring && !c.f.vault_sacrifice, `"I do not sleep very well," said Sela. "I still know how long fifty-one seconds is. I do not have to count. I would be glad to forget it."`],
      [c => c.over, `"I whistled this morning, and nobody asked me to stop," said Sela. "I think that they have got used to it. I am not any better at it."`],
      [c => c.late, `"I am twenty," said Sela. "I have been asked today about air, and about water, and about whether it hurts. I should like somebody to ask me about music."`],
      [null, `"I am quite well, thank you," said Sela. She thought about it for a little longer. "That is not true," she said. "But it is what I would like to be asked again tomorrow."`]
    ],
    worry: [
      [c => c.f.vault_sacrifice === "living", `"I read one of them aloud every day," said Sela. "I have begun to choose from the shelves that are still cold. I do not think that is fair to the others."`],
      [c => c.f.list_told && c.f.list_told !== "kept" && !c.over && !c.f.sun_doctrine, `"Somebody asked me this morning which one is the easiest to get at," said Sela. "I told them. Then I went and stood in front of it until supper."`], // SUN-SELA-ARC-01
      [c => c.sour, `"People have begun to walk round my circles," said Sela. "They used to walk over them, and talk. I did not make them to be careful of."`],
      [c => c.hungry && !c.few, `"I have heard somebody chewing when there was nothing to chew," said Sela. "I did not say that I had heard. I am telling you so that I have told someone."`],
      [c => c.over, `"That we have begun to make plans again," said Sela. "I like it very much. I am afraid to like it too much."`],
      [c => c.f.planet === "committed", `"I am told that there is no sun there," said Sela. "I have painted one for each of us. I do not know whether that is enough. I have never had to find out."`],
      [c => c.ring, `"That I will be told to wait again," said Sela. "People thank me for being patient. They only say it when they mean to be a long time."`],
      [null, `"I was only given the one thing to do, and one day it will be done," said Sela. "Everyone is very kind about it. I would like somebody to be cross with me for not having done something."`]
    ],
    nerves: [
      [c => c.few, `"No one," said Sela. "I was cross with several people. I would like to have been cross with them for longer."`],
      [c => c.alive("vess") && c.late, `"Vess asked me whether I like her," said Sela. "I said that I had not decided. She was very upset. I do not see why. I was taking it seriously."`],
      [c => c.alive("amara"), `"Amara cuts up my bread," said Sela. "I told her that I am twenty. She said, 'I know you are, love,' and she took the crusts off."`],
      [null, `"People who tell me that we shall see," said Sela. "We shall not see. They have decided, and they would like me to find it out by myself."`]
    ],
    want: [
      [c => c.love, `"I would like to dance with you, and to be bad at it," said Sela. "And I would like you not to tell me that I was good."`],
      [c => !!c.f.had_sela, `"I do not know yet," said Sela. "I am making a list. I wrote down a ladle, and then I changed my mind. I did not know that I was allowed to."`],
      [c => c.over, `"A door with a key," said Sela. "I would leave it open. But it would be me who had left it open."`],
      [c => c.alive("elias") && c.ring, `"I want to beat Elias at cards," said Sela. "He lets me win. I have told him that if he does it again, I will not speak to him for a week. He could see that I meant it."`],
      [null, `"Something that was not given to me," said Sela. "I have a bunk, and a blanket, and a cup, and I have said thank you for each of them. I am tired of saying thank you."`]
    ],
    me: [
      [c => c.broken, `"You told me one thing, and I believed all of it," said Sela. "I will believe you again, I think. It will be about half."`],
      [c => c.love, `"I am careful with words, because I had few people to spend them on," said Sela. "I find that I have been talking to you all day, in my head. You are very quiet there."`],
      [c => c.f.stores === "seize", `"You took the sweets that I had put by," said Sela. "They were for children. I am not angry. I have the tin, and it is a good tin."`],
      [c => c.close, `"You look at the circles before you step over them," said Sela. "You are the only one who looks every time."`],
      [c => c.wary, `"When you do not want to answer me, you call me Sela," said Sela. "When you do, you do not call me anything. I thought that you might not have noticed."`],
      [null, `"I think that you are frightened," said Sela, "and that you have been too polite to say so."`]
    ],
    last: [
      [c => c.late && !c.few, `"In the corridor, with my box," said Sela. "I have asked the others what the sky looked like. They tell me what they were carrying. I think that hardly any of us looked."`],
      [c => c.ring, `"In the line for the ship," said Sela. "A woman kept my place for me. I had told her that I would only be a minute, with the box. She put her bag down where I had been standing, so that nobody else would take it."`],
      [null, `"I was carrying a box, and I had been told not to drop it," said Sela. "Everyone in the corridor was looking out of the windows. I looked at the box. I have not told the others that I did not see it."`]
    ]
  },
  vess: {
    how: [
      [c => c.love, `"All stations nominal," said Vess. Then, a bit late: "One station better than nominal. I'm not saying which. It's in the log."`],
      [c => c.few, `"It's gone quiet," said Vess. "I know this quiet. I've got six years of it written down." She'd moved her chair so that she could see the corridor.`],
      [c => c.over, `"I'd like to report a problem," said Vess. "I've got nothing to report." She waited. "That was a joke," she said. "I've been working on it."`],
      [c => c.warm, `"Loud," said Vess. "It's loud here. There's somebody laughing in the galley right now. I logged it. I put 'unscheduled.'"`],
      [null, `"I woke up, and I knew what day it was, because somebody told me," said Vess. "Nobody asked them to. They just said it, in the corridor. Thursday."`]
    ],
    worry: [
      [c => c.torn, `"The hull," said Vess. "I've heard one make that noise before. I learned to sleep through it. I don't think that I should have."`],
      [c => c.hungry, `"I know nine ways to make a ration feel like two," said Vess. "I'm hoping that nobody asks me. I'd have to say how I know."`],
      [c => c.sour, `"You've all got each other, and you're eating in your rooms," said Vess. It came out louder than she'd meant. "Sorry. That's a relay-room voice. I'm used to it having to go a long way."`],
      [c => c.over, `"It's gone calm, and I keep checking whether it's the other sort of quiet," said Vess. "It isn't. I've got both of them written down, and I've compared them."`],
      [c => c.late && !c.few, `"Losing you all," said Vess. "I've started to know people's footsteps. I knew everybody's on Dawnbreak, too."`],
      [null, `"That I'll do it wrong," said Vess. "Living with people. I held a door for somebody yesterday, and I didn't know when to stop."`]
    ],
    nerves: [
      [c => c.few, `"Nobody," said Vess. "I logged somebody for humming, once. I'd like to take it back. You can't take back an entry."`],
      [c => c.alive("sela") && c.late, `"Sela," said Vess. "No. I like Sela. She said good night to everybody in the room except me, and I logged it, and it was two days ago, and I'm over it. It was at twenty past nine."`],
      [c => c.alive("mira"), `"Mira said, 'Not now,'" said Vess. "So I went back later, and she said, 'Not now.' I've been by seven times. One of them has to be now."`],
      [null, `"People stop in the middle," said Vess. "They say, 'I'll tell you later,' and then it's later, and they don't! I've got twenty-six of those. I've numbered them."`]
    ],
    want: [
      [c => c.love, `"I'd like you to look for me first, when you come into a room," said Vess, very fast. "Cancel that. No. Don't cancel it. Message ends."`],
      [c => !!c.f.had_vess, `"For somebody else to do Thursdays," said Vess. "It's always me on Thursdays. It isn't FAIR." She looked delighted.`],
      [c => c.over, `"For nothing to happen, and for me not to notice," said Vess. "I nearly did it yesterday. Then I noticed."`],
      [c => c.late && !c.few, `"For somebody to shout my name," said Vess. "When it goes wrong, you all shout for each other, and you all know which way to run. I'd like to be one of the ones you shout for."`],
      [null, `"To be ordinary," said Vess. "I came in, and somebody said, 'Oh, it's only Vess.' I went out and came in again, to see if they'd say it twice."`]
    ],
    me: [
      [c => c.broken, `"I wrote down what you said, with the time," said Vess. "And then I wrote down what you did. They're on facing pages. I don't look at that page."`],
      [c => c.love, `"I've got a word for it, and I'm not transmitting it yet," said Vess. "I want to be sure that it's a clear channel."`],
      [c => c.close, `"You answer," said Vess. "I say something, and you answer. You've no idea how long I'd have to go on telling you about that before I got tired of it."`],
      [c => c.wary, `"You're very correct with me," said Vess. "My mother was like that on the radio, with people she hadn't made up her mind about."`],
      [null, `"I had your hull number for eleven months before I had you," said Vess. "I'd made up a voice for you. It was lower. You're better. The other one never said anything that I didn't expect."`]
    ],
    last: [
      [c => c.over, `"On Dawnbreak, at the radio," said Vess. "The last thing that I heard from Earth was a man reading out the times of some trains. He read them right to the end. Then he said thank you. I don't know who to." It took her a moment. "I said, 'You're welcome.'"`],
      [c => c.close || c.love || c.late, `"On Dawnbreak, at the radio," said Vess. "Earth went quiet, and I thought that it was my set. I took it to pieces twice. It's in the log as 'receiver fault, mine.' I haven't gone back and changed it."`],
      [null, `"On Dawnbreak," said Vess. "I've never been to Earth. For me it was a noise on the dial, and it was always the loudest. Then one night I couldn't find it."`]
    ]
  }
};
