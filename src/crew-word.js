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

const CREW_QUESTIONS = { how: "How are you?", worry: "What worries you?", me: "What do you make of me?", last: "Where were you on the last night?" };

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
    love: !!state.romance[who] && !wordJust(WORD_PRIVATE, 3), broken: state.promises[who] === "broken", kept: state.promises[who] === "kept",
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
  if (!wordsOpen(who) || !CREW_QUESTIONS[question]) return "";
  const now = wordNow(who);
  return CREW_WORDS[who][question].find(([when]) => !when || when(now))[1];
}

const CREW_WORDS = {
  lena: {
    how: [
      [c => c.gone("elias") && c.lamp, `"There's a pair of boots under the second cot," said Lena. "I keep going to move them. I've got as far as bending down."`],
      [c => c.love && c.told, `"Dying," said Lena. "Also, I slept for six hours, and somebody had put a second blanket on me. So it's a mixed picture. Come here."`],
      [c => c.love && c.treated, `"I've got some months back," said Lena. "I've been spending them on you. It's very bad practice. Move over."`],
      [c => c.over, `"Everybody's pulse has come down," said Lena. "I went round twice, to be sure. Then I sat on a step and ate something, and it was nearly gone before I tasted it."`],
      [c => c.treated && c.late, `She took her own pulse before she answered you. "Seventy," said Lena. "It was ninety-four, before. I've got more months than I had, and I'm using this one up standing in corridors."`],
      [c => c.treated, `"I've started a long book," said Lena. "I wasn't going to. I'd been reading the short ones. It's months, and it isn't years, so don't clap. But it's a long book."`],
      [c => c.told, `"You've seen the chart," said Lena. "It hasn't got any better since you read it. My hands are steady. That's the only part that I need."`],
      [c => c.ring, `"I've washed my hands so often that they've split," said Lena. "I'm putting cream on them. It's the most that anybody has done for me all week."`],
      [null, `"I've had four hours, in a chair," said Lena. "I'd tell a patient off for that. I used to have a whole staff, and one of them would always have told me off back."`]
    ],
    worry: [
      [c => c.hungry && !c.few, `"Their belts," said Lena. "Everybody has made a new hole. People heal badly when they're hungry, and they decide things badly. I can't stitch either of those."`],
      [c => c.sour, `"That nobody is coming in with small things," said Lena. "No headaches. No splinters. When people stop bringing me splinters, it means that they've stopped wanting to be looked at."`],
      [c => c.over, `"That they'll all relax at once," said Lena. "That's when I get the broken ankles."`],
      [c => c.late, `"That I'll be needed in two places," said Lena. "It's always two places. I've started leaving a bag at each end of the ship."`],
      [c => c.few, `"How quiet the waiting room is," said Lena. "I used to pray for that."`],
      [c => c.ring && !c.vented && !c.treated, `"Whatever we breathed in, down there," said Lena. "It'll be weeks before it shows. I'm not telling the others that. I'm telling you."`],
      [null, `"We've got one surgical kit," said Lena. "I know what I'd use it for. Then I lie down, and I think of a second thing."`]
    ],
    me: [
      [c => c.broken, `"You told me something, and then you did something else," said Lena. "I see a lot of that. I still treat them. I just stop asking them how it happened."`],
      [c => c.love, `"You talk in your sleep," said Lena. "You give very clear orders. I've carried out one or two of them."`],
      [c => c.vented, `"I think that you turned a valve, and that you'd like me to say something about it," said Lena. "I wrote down the time. That's all I've got for you."`],
      [c => c.self, `"I think you're an idiot, and I've got your scans to prove it," said Lena. "You went in there yourself. Next time send me. No. Don't send me either."`],
      [c => c.close, `"You ask how people are, and then you wait for the answer," said Lena. "Do you know how rare that is? I've worked under four chiefs of surgery."`],
      [c => c.wary, `"I think that you've got good reasons for everything," said Lena. "They're very well kept, your reasons. I'd like to see one with a bit of blood on it."`],
      [c => c.late, `"I told you that I'd have a prognosis for you," said Lena. "It's 'guarded.' That's a real word. We use it for people we'd like to keep."`],
      [null, `"It's early," said Lena. "You're awake, you're oriented, and you know who's in charge. I'll have a prognosis for you in a week or two."`]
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
      [c => c.f.vault_sacrifice === "living", `"The vault's warmer than it was, on one side," said Elias. "They can't knock. I think about that. Somebody ought to."`],
      [c => c.ring, `"The next one," said Elias. "There's always a next one. I'd like to be standing nearer to it."`],
      [null, `"You haven't picked a way out of this room yet," said Elias. "You came in, and you sat down. There are two. I'll show you."`]
    ],
    me: [
      [c => c.broken, `"You gave your word," said Elias. "I had it down as given. I've ruled it out now. I used a ruler."`],
      [c => c.love, `He thought about it for some time. "I don't count the exits when you're in here," said Elias.`],
      [c => c.self, `"You went in yourself, and you left me the ship," said Elias. "It was the wrong call. I'd have done it. Don't do it again."`],
      [c => c.f.leadership === "hard", `"You give an order once," said Elias. "People know where they are. They don't have to like where that is."`],
      [c => c.close && c.ring, `"I'd open a door for you without asking what was behind it," said Elias. "That's not nothing. I ask about most doors."`],
      [c => c.wary, `"You ask for my advice, and then you look at the wall behind me," said Elias. "It's your ship. I only wanted to say that I've seen the wall."`],
      [c => c.f.leadership === "together", `"You ask them what they think," said Elias. "It takes longer. Then they do it as if they'd thought of it. I'm still deciding."`],
      [null, `"I've read what there is about you," said Elias. "It didn't take long." He didn't say whether that was good.`]
    ],
    last: [
      [c => c.late, `"You couldn't hear it," said Elias. "People think that it was loud. I could hear the man next to me unwrap a sandwich. He offered me half." He looked at the wall for a bit. "I said that I was on duty."`],
      [c => c.ring, `"It had a color," said Elias. "There was an orange on the hydraulic pipes by the berths that was close to it. I've painted those pipes."`],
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
      [c => c.f.power === "burn", `"The capacitors that we burned to keep the lights on," said Mira. "There's a gap in the rack where they were. I go and look at it. It's a very tidy gap."`],
      [c => c.ring, `"There's a knock in the hull, every forty seconds," said Mira. "I can't find it. I've stopped being able to sleep when it stops."`],
      [null, `"I've got the drawings, and I've got the ship," said Mira. "They aren't the same. It's little things. There's a cupboard that ought to be a pipe."`]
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
      [c => c.late, `"I had nine bolts left, and I said that I'd come out and look when I'd done them," said Mira. "I did them. By then we'd gone." She thought about it. "They were good bolts."`],
      [c => c.close || c.love, `"I've asked three people what color it was, and I've got three colors," said Mira. "I've got one number. Four millimeters. I've decided to trust the number."`],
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
      [c => c.vented, `"I've never heard anybody say the names of the people who were in the lower ring," said Brother Tomas. "They say 'the ring.' I say the names. I do it at supper, and people look at their plates."`],
      [c => c.over, `"What we'll all do with ourselves," said Brother Tomas. "People are very good at a fire. It's in the week after it that they want somebody to look in on them."`],
      [c => c.f.vault_sacrifice === "future", `"That we've got a hundred and forty thousand people down there who'll need somebody to tell them what bread is," said Brother Tomas, "and I don't think we've been counting that as work."`],
      [c => c.f.manifest === "read", `"I ate the seed," said Brother Tomas. "You know that. What worries me is that I've begun to be able to go a whole afternoon without thinking about it."`],
      [null, `"That I've got into the habit of deciding things by myself," said Brother Tomas. "There was only me, and I got used to winning every argument. I'd be glad if somebody would tell me when I do it."`]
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
      [c => c.late && c.f.vault_sacrifice !== "future", `"They'd given me a loading sheet, with everything in order," said Brother Tomas. "I read down it for the people. I had to turn it over." He folded his hands. "I went on carrying. I knew some of them, at that fence. One of them wished me a good night."`],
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
      [null, `"The light," said Amara. "You can fool a seedling with a lamp for about three weeks. After that it starts to lean, looking for the real thing. I've seen a couple of people leaning."`]
    ],
    me: [
      [c => c.broken, `"I've a page for you in the book," said Amara. "I'd it down as settled. I've had to go back and unsettle it. That's a terrible thing to do to a page."`],
      [c => c.love, `"I think you're a fine thing, and you've cold hands," said Amara. "I'd have said so before. I was waiting to be asked."`],
      [c => c.self, `"You came through that wall yourself," said Amara. "With the one mask, you eejit. I think about that when you're being annoying. It gets you about a week."`],
      [c => c.f.priority === "ration" && !c.ring, `"I think that you looked at five frightened people, and you took away their dinner," said Amara. "You might be right. I'd have said please."`],
      [c => c.close, `"You owe nobody aboard this ship anything, except sleep," said Amara. "I looked it up. I'd to go back to the start of the book."`],
      [c => c.wary, `"I think that you water things when you're guilty," said Amara. "My peppers are doing very well."`],
      [null, `"I'd a goat like you once," said Amara. "It stood on the highest thing that it could find, and looked worried. It was a very good goat."`]
    ],
    last: [
      [c => c.late, `"I'd call a name, and somebody would shout, 'She's not here, she's gone back for her brother,'" said Amara, "and they'd ask me to keep the place for her. I said that I would, love. I've every one of them kept."`],
      [c => c.ring, `"I looked for Lagos," said Amara. "You could always find it from up there of a night, it's a great messy thing, all lights. I found the coast, and I counted along it, and then I went back and counted again." She got on with what she was doing.`],
      [null, `"Up on the station, with the list in my hands, calling out names," said Amara. "You could see the whole night side of the world from there. I'd my back to it, love. I'd names to call."`]
    ]
  },
  jiro: {
    how: [
      [c => c.love, `"There were nineteen days when I didn't hear another person," said Jiro. "I can hear you from two doors away. I've stopped looking up. I just know."`],
      [c => c.over, `"The error bars have got smaller," said Jiro. "I mean mine." He thought about it. "The ship's are about the same."`],
      [c => c.late, `"I've slept in a bed for longer than I sat in the chair," said Jiro. "I worked it out this morning. I thought that somebody ought to be told."`],
      [c => c.few, `"It's getting to sound like the blister," said Jiro. "I leave my door open. It helps by about a third."`],
      [null, `"Position known," said Jiro. "I'm in a warm room with a hatch that opens. I've opened it four times since breakfast. There wasn't anything out there. I only like it to open."`]
    ],
    worry: [
      [c => c.over, `"The next order that you give is one that I can't correct afterward," said Jiro. "I haven't got an opinion. I've got the chart, if you'd like to see it again."`],
      [c => c.f.planet === "committed", `"One pass," said Jiro. "It's days one hundred eighty-one to one hundred eighty-four. I check it every four hours. It hasn't moved. It's a planet. I still check."`],
      [c => c.torn, `"I can hear which way we're turning," said Jiro. "You shouldn't be able to hear it. That's the hull. I've been correcting by ear."`],
      [c => c.hungry, `"It's eleven months to anybody who'd hear us," said Jiro. "I know what's in the stores. I've stopped putting the two numbers on the same page."`],
      [c => c.f.burn_unverified, `"We burned on numbers that were eleven days old," said Jiro. "They were mine, and I'd been breathing my own exhaust. I've been over them again since then. I'd sooner not say how many times."`],
      [null, `"Drift," said Jiro. "It's a hundredth of a degree a day. You don't notice that. Then one morning you're somewhere else. I'm talking about the ship. I'm mostly talking about the ship."`]
    ],
    me: [
      [c => c.broken, `"I had you as a fixed point," said Jiro. "I've had to take that off the chart. It's all right. You can navigate without one. It's slower."`],
      [c => c.love, `"Insufficient data," said Jiro. He'd gone slightly pink. "I'm collecting it."`],
      [c => c.close, `"When I give you a bad number, you say thank you," said Jiro. "Most people ask me whether I'm sure."`],
      [c => c.wary, `"You'd like the numbers to be on your side," said Jiro. "They aren't on a side. I used to think that everybody knew that."`],
      [null, `"You had fuel for something else, and you used it to come and get me," said Jiro. "I've seen the tables. I've got no figure for that. I've left the box empty."`]
    ],
    last: [
      [c => c.over, `"After we were clear I took a fix on Earth," said Jiro. "You have to, to know how fast you're leaving. It was brighter than it should have been. I corrected for that."`],
      [c => c.close || c.love || c.late, `"I can give you where I was to the meter, for every second of that night," said Jiro. "When people ask me what it was like, I give them that." He waited. "It's what I've got."`],
      [null, `"Lining up the star tracker," said Jiro. "It uses nine stars. At ten past two I had nine. At a quarter past I had six. I cleaned the lens."`]
    ]
  },
  sela: {
    how: [
      [c => c.gone("amara"), `"I have watered the things that Amara would have watered," said Sela. "I do not know the names of all of them. I have been saying good morning to them in general."`],
      [c => c.love, `"I am well," said Sela. "I painted a circle this morning, and it was not for anyone who has died. I had not done that before. I put it where you would see it."`],
      [c => c.f.crisis === "cut" && c.alive("amara") && c.ring && !c.f.vault_sacrifice, `"I still know how long fifty-one seconds is," said Sela. "I do not have to count. I would be glad to forget it, but I think that it is mine now."`],
      [c => c.over, `"I whistled this morning, and nobody asked me to stop," said Sela. "I think that they have got used to it. I am not any better at it."`],
      [c => c.late, `"I am twenty," said Sela. "I have been asked today about air, and about water, and about whether it hurts. I should like somebody to ask me about music."`],
      [null, `"I am quite well, thank you," said Sela. She thought about it for a little longer. "That is not true," she said. "But it is what I would like to be asked again tomorrow."`]
    ],
    worry: [
      [c => c.f.vault_sacrifice === "living", `"I read one of them aloud every day," said Sela. "I have begun to choose from the shelves that are still cold. I do not think that is fair to the others."`],
      [c => c.f.list_told && c.f.list_told !== "kept" && !c.over && !c.f.sun_doctrine, `"Somebody asked me this morning which one is the easiest to get at," said Sela. "I told them. Then I went and stood in front of it until supper."`], // SUN-SELA-ARC-01
      [c => c.sour, `"People have begun to walk round my circles," said Sela. "They used to walk over them, and talk. I did not make them to be careful of."`],
      [c => c.hungry && !c.few, `"I have heard somebody chewing when there was nothing to chew," said Sela. "I did not say that I had heard. I am telling you so that I have told someone."`],
      [c => c.over, `"That we have begun to say 'after' again," said Sela. "I like the word. I have been careful with it."`],
      [c => c.f.planet === "committed", `"I am told that there is no sun there," said Sela. "I have painted one for each of us. I do not know whether that is enough. I have never had to find out."`],
      [c => c.ring, `"That I will be thanked for being patient," said Sela. "It is what people say when they have decided to be a long time."`],
      [null, `"I was only given the one thing to do, and one day it will be done," said Sela. "Everyone is very kind about it. I would like somebody to be cross with me for not having done something."`]
    ],
    me: [
      [c => c.broken, `"You told me one thing, and I believed all of it," said Sela. "I will believe you again, I think. It will be about half."`],
      [c => c.love, `"I am careful with words, because I had few people to spend them on," said Sela. "I find that I have been talking to you all day, in my head. You are very quiet there."`],
      [c => c.f.stores === "seize", `"You took the sweets that I had put by," said Sela. "They were for children. I am not angry. I have the tin, and it is a good tin."`],
      [c => c.close, `"You look at the circles before you step over them," said Sela. "You are the only one who looks every time."`],
      [c => c.wary, `"When you do not want to answer me, you call me Sela," said Sela. "When you do, you do not call me anything. I thought that you might not have noticed."`],
      [null, `"I think that you woke up in the wrong story," said Sela, "and that you have been too polite to say so."`]
    ],
    last: [
      [c => c.late && !c.few, `"I have asked each of them about the sky," said Sela. "They tell me what they were doing with their hands. I used to think that they had not understood the question. I have begun to think that it is the answer."`],
      [c => c.ring, `"A woman kept my place in the line for me," said Sela. "I had told her that I would only be a minute, with the box. She put her bag down where I had been standing, so that nobody else would take it."`],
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
      [c => c.torn, `"I've heard a hull make that noise," said Vess. "I learned to sleep through it. I'm not saying that you should. I'm only saying that you can."`],
      [c => c.hungry, `"I know nine ways to make a ration feel like two," said Vess. "I'm hoping that nobody asks me. I'd have to say how I know."`],
      [c => c.sour, `"You've all got each other, and you're eating in your rooms," said Vess. It came out louder than she'd meant. "Sorry. That's a relay-room voice. I'm used to it having to go a long way."`],
      [c => c.over, `"It's gone calm, and I keep checking whether it's the other sort of quiet," said Vess. "It isn't. I've got both of them written down, and I've compared them."`],
      [c => c.late, `"I've started to know people's footsteps," said Vess. "That's fine. It's fine. Only, I knew everybody's footsteps before."`],
      [null, `"That I'll do it wrong," said Vess. "Living with people. I held a door for somebody yesterday, and I didn't know when to stop."`]
    ],
    me: [
      [c => c.broken, `"I wrote down what you said, with the time," said Vess. "And then I wrote down what you did. They're on facing pages. I don't look at that page."`],
      [c => c.love, `"I've got a word for it, and I'm not transmitting it yet," said Vess. "I want to be sure that it's a clear channel."`],
      [c => c.close, `"You answer," said Vess. "I say something, and you answer. You've no idea how long I'd have to go on telling you about that before I got tired of it."`],
      [c => c.wary, `"You're very correct with me," said Vess. "My mother was like that on the radio, with people she hadn't made up her mind about."`],
      [null, `"I had your hull number for eleven months before I had you," said Vess. "I'd made up a voice for you. It was lower. You're better. The other one never said anything that I didn't expect."`]
    ],
    last: [
      [c => c.over, `"The last thing that I've got written down is a man reading out the times of some trains," said Vess. "He read them right to the end. Then he said thank you. I don't know who to." It took her a moment. "I said, 'You're welcome.'"`],
      [c => c.close || c.love || c.late, `"I thought that it was my set," said Vess. "I took it to pieces twice. It's in the log as 'receiver fault, mine.' I know that it wasn't. I haven't gone back and changed it."`],
      [null, `"I wasn't there," said Vess. "I've never been there. It was a noise on the dial. It was always the loudest thing on it. Then one night I went past where it was, and I had to go back and look for it."`]
    ]
  }
};
