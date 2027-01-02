// Sunsplitter — two-men.js
// SUN-TWO-MEN-TRIAL-01: a run that has both of the guests, Nico (src/nico.js) and Gabriel (src/gabriel.js). A TRIAL, NOT APPROVED, like the two of them.
// Strict scene shape only: text | choices | onEnter | image
//
// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: two_door, two_fire, two_last, two_gone
// SPINE: a long side story of its own (SIDE_LONG.two_men, src/shorter-run.js), and only after a run that had one of the two. It has as many scenes as a run with one
//   of them: nico_found and nico_table as they are, then two_door, two_fire, and two_last or two_gone. So the eight have as much of the run as they always do.
// PRECONDITIONS: flags.side_long is "two_men". Nobody of the crew has to be alive. Never in an older save.
// STATE WRITES: two_one ("out" | "nico" | "in"), two_two ("turn" | "go" | "wait"), two_end ("chairs" | "told" | "share" | "order" | "hand" | "read" | "sealed"), and, so that
//   every other line about them is right, nico_end and gabriel_end. gabriel_truth is drawn with the run. The ship's numbers move at the fire only (GUEST_NUMBERS).
// DEATH EXPOSURE: none of the crew. If Gabriel is still locked up, "Turn it now" kills Nico, and "Go in after him" kills Gabriel. Both buttons say so.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive. Whoever of the two is dead says nothing in two_gone or after it.
// CANON ADDED, true only in such a run: Nico has known about the man in the lockup since the launch, and fed him through the vent. He slept in the shed himself, the week before it
//   burned, and knew the cough of one of the three. He doesn't know his name either.
// IMAGE: REUSE of people-free plates only.
// CHRONOLOGY: VC-04, VC-07, and before the late crisis.
// ═════════════════════════════════════════════════════════════════

const TWO_ANSWERS = { two_one: ["out", "nico", "in"], two_two: ["turn", "go", "wait"], two_end: ["chairs", "told", "share", "order", "hand", "read", "sealed"] };
const bothMen = () => state.flags.side_long === "two_men";
LATER_SCENES.two_door = { due: id => bothMen() && GUEST_PLACES.second.includes(id) && !!state.flags.nico_seat && !state.flags.two_one };
LATER_SCENES.two_fire = { due: id => bothMen() && GUEST_PLACES.third.includes(id) && !!state.flags.two_one && !state.flags.two_two };
Object.assign(GUEST_NUMBERS, {
  two_fire: { by: c => c.next === "two_gone" && (c.flag || {}).two_two === "go" ? "dead" : (c.flag || {}).two_two, turn: [5, -12, 0], go: [3, 3, -6], dead: [4, -10, -2], wait: [-10, 5, -3] }
});

// One line from one of them at each of the big decisions. At the supper it's one line for both.
function menLine(id) {
  const nico = nicoLine(id), gabriel = gabrielLine(id);
  return id === "faction_split" && nico && gabriel && !nicoLost() && !gabrielDead() ? `Nico has a hand up too. Gabriel reaches over, and puts it down for him. Nobody has told either of them whether he gets a vote.` : gabriel || nico;
}

// What the endings say about them. Text only. In a run with both, one line for the two of them.
function menEndingLine() {
  if (!bothMen() || !state.flags.two_end) return gabrielEndingLine() || nicoEndingLine();
  const knew = gabrielKnew();
  return {
    chairs: `Nico has the chair by the door, and Gabriel has the one next to it. Gabriel still hasn't told him that ${knew ? "he heard somebody cough" : "he never stopped to listen"}.`,
    told: knew ? `Nico went back into the wall when he heard about the cough. Every night Gabriel leaves a tin of peaches by the vent. In the morning it's still full.`
      : `Nico still sits at the table, one chair away from Gabriel. Sometimes he coughs on purpose. Gabriel looks up every time.`,
    share: knew ? `Nico and Gabriel share the lockup, with the door open. One night Gabriel told him about the cough. Nico didn't say anything, and he didn't leave.`
      : `Nico and Gabriel share the lockup, with the door open. One night Gabriel told him that he'd never stopped to listen. Nico said that he'd guessed.`,
    order: `Nico is dead. You told everybody that it was your order. Gabriel knocks on the main duct every morning, and waits a full minute.`,
    hand: `Nico is dead, and everybody thinks that it was Gabriel's doing. He has never told them who gave the order. He's waiting for you to.`,
    read: knew ? `Gabriel heard a cough in the shed, and he lit it. Nico has the letter. He keeps it under the peaches, and he hasn't decided.`
      : `Gabriel never stopped to listen at the shed. Nico has the letter. He has read it out to the vent, in case anybody in there wanted to know.`,
    sealed: `Nico has Gabriel's letter, and it's still shut. He says that he'll open it when he's stopped liking him.`
  }[state.flags.two_end];
}

Object.assign(GUEST_ANSWERS, TWO_ANSWERS);
GUEST_LINES.push(menLine);
GUEST_ENDINGS.push(menEndingLine);

registerScenes({

  // PRE: side_long "two_men", nico_seat | WRITES: two_one | DEATH: none | IMAGE: REUSE images/spine_late_night.jpg
  two_door: {
    image: "images/spine_late_night.jpg",
    onEnter: () => { if (!state.flags.gabriel_truth) gabrielDraw(); },
    text: () => [
      `Nico is at your door at night. He has a tin of peaches, and for once it's full.`,
      isAlive("elias") ? `Nico: It isn't for me. There's a man in the lockup. Elias gives him half his supper, and I do the pudding. I thought you ought to know how many you're feeding.`
        : `Nico: It isn't for me. There's a man in the lockup. Elias used to feed him. Now there's only me, and I've only got peaches.`,
      `He takes you down. There's a slot at the bottom of the door, and a sheet on it in Elias's square letters. GABRIEL STROUD, WELDER. PAID TO BURN A SHED AT THE YARD. THREE DEAD.`,
      `Gabriel: Two of you tonight! For a week I thought that he was God, you know. A voice in the ceiling. Then he asked me whether I'd any cigarettes.`,
      `Gabriel: They told me that the shed was empty. I knocked, and nobody answered.`,
      `Nico: I slept in that shed, the week before. There was a lad in there with a cough. You could hear it from across the yard, if you stopped to listen.`,
      `Gabriel doesn't say anything to that. Nico never told you that part, either. What do you do with Gabriel?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", elias = isAlive("elias");
      return [
        { text: "Let him out. The ship needs welders.", next, ...(elias ? { trust: { elias: -3 } } : {}), flag: { two_one: "out" },
          reply: [isAlive("mira") ? { who: "mira", text: `Mira: Show me a weld. Then I'll say hello.` } : `He comes out sideways, and stretches until both hands touch the ceiling. They're burned, and somebody has bandaged them very neatly.`,
            `Gabriel: You're smaller than you sounded.`, `Nico laughs at that. But he walks behind him all the way back, and he goes on doing it for a week.`] },
        { text: "Let Nico decide. He slept there.", next, ...(elias ? { trust: { elias: -5 } } : {}), flag: { two_one: "nico" },
          reply: [`Nico: Me? Nobody's ever asked me to decide anything.`, `He goes in, and sits on the floor across from him, and they share the tin. In the morning the door's open, and they're both asleep.`,
            elias ? { who: "elias", text: `Elias: You gave my prisoner to my stowaway.` } : `Nobody else aboard was asked, and all of them have noticed.`] },
        { text: "Keep him in. Feed him properly.", next, ...(elias ? { trust: { elias: 4 } } : {}), flag: { two_one: "in" },
          reply: [`Gabriel: A bowl of my own! Is it somebody's birthday?`, `Nico: I've been in a wall for months, and I could get out. I'm only saying.`, `He still takes him the pudding. You can hear the two of them through the vent at night, and they stop when they hear you.`] }
      ];
    }
  },

  // PRE: two_one | WRITES: two_two, and nico_end "lost" or gabriel_end "dead" by one answer each | DEATH: Nico or Gabriel, by the orders that say so | IMAGE: REUSE images/corridor_half_dark.jpg
  two_fire: {
    image: "images/corridor_half_dark.jpg",
    text: () => [
      `At two in the morning the low store is on fire. The only way to put it out is to turn a wheel in the passage, and let all the air out of the room.`,
      state.flags.two_one === "in" ? `The heat has stuck the wheel fast. You've let Gabriel out to cut it free, and now it's ready.` : `The heat had stuck the wheel fast. Gabriel has cut it free, and now it's ready.`,
      `Nico went up into the vent over the store, to shut it. Nobody else fits. That was six minutes ago.`,
      ...(isAlive("mira") ? [`Mira: The hull behind that store is going soft. Every minute costs us.`] : []),
      `Gabriel: I've knocked on the vent, and he hasn't knocked back. He's out, or he isn't. If he's in there when I turn this, he's dead.`,
      state.flags.two_one === "in" ? `Gabriel: I've never set foot in that store, and the smoke's down to my knees. But it's your order. What do I do?` : `Gabriel: I put up the shelves in there. I could find him with my eyes shut. What do I do?`
    ].join("\n\n"),
    get choices() {
      const knew = gabrielKnew(), free = state.flags.two_one !== "in";
      return [
        free ? { text: "\"Turn it now.\" It may kill Nico.", next: "two_last", flag: { two_two: "turn" },
            reply: [`The wheel doesn't move.`, `Gabriel: No. Not again. You can lock me up after.`, `He knocks, and he counts to sixty, out loud. On fifty-one somebody knocks back. Everybody on the line has heard what you ordered, and so has Nico.`] }
          : { text: "\"Turn it now.\" It may kill Nico.", next: "two_gone", flag: { two_two: "turn", nico_end: "lost" },
            reply: [`He looks at you through the smoke. You're the one with the key. He turns the wheel.`, `The fire goes out in ten seconds. Nobody comes out of the vent.`, knew ? `Gabriel: He coughed. Just before. I heard him, and I turned it, because you'd said to. That's twice.` : `Gabriel: I ought to have waited. I ought to have given it one minute. That's twice.`] },
        free ? { text: "\"Go in after him.\" He knows the room.", next: "two_last", flag: { two_two: "go" },
            reply: [`He's gone for two minutes. He comes out on his knees, with Nico rolled up under one arm like a carpet, and then he turns the wheel.`, `Nico: My hero. You smell like breakfast.`, `It takes most of the burn dressings. They cough for a week, in turns, and Gabriel gets up and leaves the room whenever Nico starts.`] }
          : { text: "\"Go in after him.\" It may kill Gabriel.", next: "two_gone", flag: { two_two: "go", gabriel_end: "dead" },
            reply: [`He wraps his shirt round his face, and he goes in. It's five minutes before he finds the door again. He pushes Nico out in front of him, and Nico is wearing the shirt.`, `Then he turns the wheel, and the fire goes out. He sits down against the wall. He has breathed too much of it.`,
              `He's dead before anybody can get down the ladder. Nico is still holding on to his sleeve.`] },
        { text: "\"Wait for Nico.\" The hull will burn.", next: "two_last", flag: { two_two: "wait" },
          reply: [`It's nine minutes before Nico climbs out of a vent in the galley, with no eyebrows.`, `Nico: It was stuck. What did I miss?`, `Gabriel has turned the wheel before he gets to the end of that. By then the fire has eaten a hole in the hull as big as a table.`] }
      ];
    }
  },

  // PRE: two_two, and both of them alive | WRITES: two_end, nico_end, gabriel_end | DEATH: none | IMAGE: REUSE images/galley.jpg
  two_last: {
    image: "images/galley.jpg",
    text: () => [
      `That evening there's a message on the screen in the galley.`,
      `Ship: THERE ARE TWO MORE ABOARD THAN I WAS TOLD. I DIDN'T LIKE TO SAY. WHAT SHALL I PUT THEM DOWN AS?`,
      ...(isAlive("elias") ? [`Elias: I locked one of them in, and I carried the other one aboard. Neither of them's on my list.`] : []),
      ...(isAlive("sela") ? [`Sela: Nico asked me to write down the boy with the cough. I asked him for the name. He did not know it.`] : isAlive("amara") ? [`Amara: They've finished the peaches between them. I'm not even cross, love.`] : []),
      { turn: `Nico: You'd have turned it. It's all right. I'd only like to sit nearer the door.`, go: `Nico: He carried me out. And he still won't tell me about the shed. I've asked him four times.`, wait: `Nico: You let your own ship burn, and waited for me. Nobody has ever waited for me. And he won't tell me about the shed.` }[state.flags.two_two] || `Nico is by the door, with his blanket under his arm.`,
      `Gabriel: He coughs in his sleep, that one. I have to get up and walk about.`,
      `What do you put them down as?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", knew = gabrielKnew(), elias = isAlive("elias");
      return [
        { text: "\"Crew. Both of them.\" Nobody asks about the shed.", next, ...(elias ? { trust: { elias: -3 } } : {}), flag: { two_end: "chairs", nico_end: "chair", gabriel_end: "stays" }, remember: "Gave Nico and Gabriel a chair each, and never asked about the shed.",
          reply: [`Ship: WELCOME ABOARD. YOU ARE BOTH LATE.`, `They take the two chairs by the door. Gabriel mends Nico's before he sits on his own.`, `Nico waits until you've gone, and then he asks him again. You can hear that he doesn't get an answer.`] },
        { text: "\"Gabriel, tell him about the shed.\"", next, ...(elias ? { trust: { elias: knew ? 3 : -4 } } : {}), flag: { two_end: "told", nico_end: knew ? "wall" : "chair", gabriel_end: "told" }, remember: "Made Gabriel tell Nico about the shed.",
          reply: knew ? [`Gabriel: I knocked, and somebody coughed. I told myself that it was a dog. Then I lit it.`, `Nico: It wasn't a dog.`, `Nico picks up his blanket. Nobody stops him. That night the panel goes back on his wall, from the inside.`]
            : [`Gabriel: I kicked the door, and I didn't wait. It was raining. I never heard him. I'd have liked to tell you that I listened.`, `Nico: You'd have heard him, if you'd stopped. You could hear him from the gate.`, `Nico doesn't leave. He moves up, so that there's an empty chair between them. Nobody else sits in it.`] },
        { text: "\"Passengers. They can share the lockup.\"", next, ...(elias ? { trust: { elias: 2 } } : {}), flag: { two_end: "share", nico_end: "works", gabriel_end: "lockup" }, remember: "Put Nico and Gabriel in the lockup, with the door open, and gave them a list of jobs.",
          reply: [`Nico: I get out of a wall, and I go to prison.`, `Gabriel: I'll have the bunk. You're used to less.`, `They get a broom, a torch and one list. The others are easier with the two of them down there, and neither of them can hear the supper bell.`] }
      ];
    }
  },

  // PRE: two_two, and one of them dead | WRITES: two_end, and the other one's ending | DEATH: none; he died in the scene before | IMAGE: REUSE images/sealed_door.jpg
  two_gone: {
    image: "images/sealed_door.jpg",
    text: () => nicoLost() ? [
      `Nico is dead. The fire is out.`,
      `He's in the vent over the store, just past the bend. He'd got it shut. His spoon was in his top pocket.`,
      `Gabriel has gone back to the lockup, and pulled the door to behind him. He can't lock it from in there, so he's holding it.`,
      ...(isAlive("amara") ? [`Amara: They're saying that he did it on purpose, Commander. That he can't help himself. Is that what happened?`] : isAlive("tomas") ? [`Tomas: People are saying that he did it on purpose. I said that I'd ask you. I'm asking you.`] : [`People are saying that he did it on purpose, and that he can't help himself.`]),
      `They all heard the fire go out. Nobody else heard the order. What do you tell them?`
    ].join("\n\n") : [
      `Gabriel is dead. The fire is out. The wheel turns with one finger now.`,
      `You go down to clear out the lockup, and Nico is in there already. He's sitting on the floor with the clean bowl in his lap, in a shirt that's much too big for him.`,
      `Nico: I knew him for months before I ever saw his face. He did all the voices, when he told a joke. I did the laughing, so he'd know I was there.`,
      `There's a letter under the blanket. ${isAlive("elias") ? "It says ELIAS, and that's crossed out, and it says THE LAD IN THE VENT." : "It says THE LAD IN THE VENT."}`,
      `Nico: I don't want to know what's in it. I do, though. What do I do with it?`
    ].join("\n\n"),
    get choices() {
      const next = "later_back", knew = gabrielKnew();
      return nicoLost() ? [
        { text: "\"It was my order.\" Tell all of them.", next, flag: { two_end: "order", gabriel_end: "stays" }, remember: "Had the wheel turned with Nico in the vent, and said whose order it was.",
          reply: [`Nobody says anything. Some of them don't say anything to you for a month.`, knew ? `Gabriel: You didn't have to say that. I'd heard him cough, and I could have said so.` : `Gabriel: You didn't have to say that. I could have waited a minute, and I didn't.`, `He comes out of the lockup that night. He puts a tin of peaches in the vent, just past the bend.`] },
        { text: "Say nothing. Let them think it.", next, flag: { two_end: "hand", gabriel_end: "lockup" }, remember: "Had the wheel turned with Nico in the vent, and let Gabriel take the blame.",
          reply: [`They think it. It's easier for everybody, and nobody looks at you.`, `Gabriel doesn't tell them. He slides his bowl out through the slot that night, and it's still full.`] }
      ] : [
        { text: "\"Open it. I'll stay with you.\"", next, flag: { two_end: "read", gabriel_letter: "read", nico_end: knew ? "wall" : "chair" }, remember: "Sent Gabriel in after Nico, and read his letter with him.",
          reply: [knew ? `It's four lines. He knocked, and he heard a cough, and he lit it. He says that he knew Nico's cough the first night, through the vent, and he didn't sleep.` : `It's four lines. He kicked the door, and he didn't wait to listen. He says that since then he has listened to Nico breathing every night, to be sure.`,
            knew ? `Nico: He heard him. He heard him, and then he came in for me.` : `Nico: He never stopped to listen. And then he came in for me.`, knew ? `He puts the panel back on his wall that night. He's wearing the shirt.` : `He's at the table the next morning, in the shirt. Nobody tells him that it's too big.`] },
        { text: "\"Keep it shut. Remember him today.\"", next, flag: { two_end: "sealed", gabriel_letter: "sealed", nico_end: "chair" }, remember: "Sent Gabriel in after Nico, and left his letter shut.",
          reply: [`Nico: Today he carried me out.`, `He puts the letter in the shirt pocket, and buttons it. After that he touches the pocket whenever somebody mentions the shed, and he never says why.`] }
      ];
    }
  }
});
