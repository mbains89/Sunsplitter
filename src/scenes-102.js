// Sunsplitter — scenes-102.js
// SUN-WAKE-UP-CALL-01 (L-067): the ship's wake-up call has worn out, and the Commander has to record a new one.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: wakeup_box, wakeup_more, wakeup_last, wakeup_play, wakeup_morning
// SPINE: asideHandoff(id), called by showScene in front of eventHandoff, puts this after the first of the run's early
//   events. Every way out goes to asideExit(), and eventHandoff sends the run on to its next event.
// PRECONDITIONS: none. Everybody named is gated by isAlive.
// THE TOY: a message in three parts, and three ways to say each one: kind, brisk or odd. The box adds something of its own
//   (WAKEUP_FIXES, drawn at a new run). What the message is mostly made of decides what it does and what is said about it.
//   It is heard again in time_pass and quoted by the ending.
// STATE WRITES: flags wakeup_fix (drawn at a new run), wakeup ("in", then WAKEUP_ENDS), wakeup_say (the parts, joined with
//   "-"); declared integrity, supplies and cohesion.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated.
// IMAGE: REUSE of a people-free plate only. Wanted: an old intercom box on a corridor wall, with one red button and a grille.
// CHRONOLOGY: VC-02, between the first two events after the first orders.
// ═════════════════════════════════════════════════════════════════

const WAKEUP_ENDS = ["kept", "plain", "knock", "quiet", "old"];
const WAKEUP_FIXES = ["sponsor", "cheer", "clapping"];
const WAKEUP_WAYS = ["kind", "brisk", "odd"];
const WAKEUP_PARTS = [
  { kind: `Good morning. It's half past six, and you're all still here.`, brisk: `Half past six. Feet on the deck.`, odd: `Good morning. I've been standing here with my hand on a button for twenty minutes.` },
  { kind: `There's something hot in the galley, and nobody's counting.`, brisk: `The duty list's on the wall, and your name's on it.`, odd: `The weather today is dark, with some more dark later on.` },
  { kind: `Look in on whoever's next to you.`, brisk: `That's all. Go.`, odd: `If you find a left boot, it's mine.` }
];

function wakeupSaid() { return String(state.flags.wakeup_say || "").split("-").filter(way => WAKEUP_WAYS.includes(way)); }
function wakeupWords() { return wakeupSaid().slice(0, 3).map((way, n) => WAKEUP_PARTS[n][way]); }
// What the message is mostly made of, or "mixed" when it's one of each.
function wakeupTone() {
  const said = wakeupSaid();
  return WAKEUP_WAYS.find(way => said.filter(w => w === way).length > 1) || "mixed";
}
// The message as the box plays it.
function wakeupPlayed() {
  const words = wakeupWords(), fix = state.flags.wakeup_fix;
  if (fix === "sponsor") words.splice(1, 0, `THIS MORNING IS BROUGHT TO YOU BY YOUR EMPLOYER.`);
  else if (fix === "cheer") words.push(`HAVE A PRODUCTIVE DAY, PIONEERS!`);
  return words.join(" ");
}
function wakeupPick(next) {
  const said = wakeupSaid();
  return WAKEUP_WAYS.map(way => ({ text: `"${WAKEUP_PARTS[said.length < 3 ? said.length : 2][way]}"`, next, flag: { wakeup_say: [...said, way].slice(0, 3).join("-") } }));
}
const WAKEUP_PAYS = { kind: { cohesion: 6 }, brisk: { integrity: 6 }, odd: { cohesion: 4, supplies: 2 }, mixed: { cohesion: 2, integrity: 4 } };

// Drawn at a new run that has the box (drawAside).
function drawWakeup() { state.flags.wakeup_fix = WAKEUP_FIXES[Math.floor(chance() * WAKEUP_FIXES.length)]; }

// time_pass, while your own voice is on the wall. Text only.
function wakeupDaysLine() {
  if (!["kept", "plain"].includes(state.flags.wakeup) || wakeupSaid().length < 3) return "";
  return `\n\nAt half past six every morning your own voice comes out of the wall. "${wakeupWords()[1]}" By the third day, somebody down the corridor is saying it along with you.`;
}

// One line in the ending. Text only.
function wakeupEndingLine() {
  const words = wakeupWords(), since = namedDead().some(who => !/Rourke/.test(who)) ? ` Nobody has asked you to change it.` : ``;
  return {
    kept: `At half past six every morning, the speakers on the habitation deck still say it, and whatever the box thought of adding. "${words[0]}"${since}`,
    plain: `At half past six every morning, the speakers on the habitation deck still say it. "${words[0]} ${words[2]}"${since}`,
    knock: `The wake-up box on the habitation deck has a sock over it. Somebody goes along the row in the mornings and knocks.`,
    quiet: `The speakers on the habitation deck don't say anything at half past six. People have started waking up to listen to them not doing it.`,
    old: `At half past six every morning, a man on a worn-out tape wishes the pioneers good morning. He's just as pleased about it every time.`
  }[state.flags.wakeup] || "";
}

registerScenes({

  // PRE: asideHandoff | WRITES: wakeup_say, or wakeup = "old", by choice | DEATH: none | IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  wakeup_box: {
    image: "images/corridor_pressure_3.jpg",
    text: () => `Every morning at half past six, a man says GOOD MORNING, PIONEERS out of the wall on the habitation deck. He was recorded on Earth, and he was having a wonderful day. The tape's been wearing out. This morning he said it for eleven minutes, very slowly, in the voice of a dying cow.

There's a box on the wall under the speaker, with a red button on it, and a label.

TO MAKE YOUR OWN, HOLD DOWN THE BUTTON AND SPEAK. ONLY THE COMMANDER'S VOICE IS PERMITTED. MESSAGES WILL BE IMPROVED.

You look both ways along the corridor. You hold down the button. The box says, READY! It isn't clear who it's saying it to.`,
    get choices() {
      return [...wakeupPick("wakeup_more"), { text: "Let go of the button. The man can stay.", next: asideExit(), effects: { cohesion: 1 }, flag: { wakeup: "old" },
        reply: [`You turn the tape over, and clean it with your sleeve. He's a little faster now than he was, and higher. He sounds thrilled.`] }];
    }
  },

  // PRE: one part said | WRITES: wakeup_say, by choice | DEATH: none | IMAGE: as above
  wakeup_more: {
    image: "images/corridor_pressure_3.jpg",
    text: () => `"${wakeupWords()[0] || WAKEUP_PARTS[0].brisk}"

LOVELY, says the box. AND WHAT DO WE HAVE TO LOOK FORWARD TO?

You hadn't thought about that. You've still got your thumb on the button, and it's recording you not having thought about it.`,
    get choices() { return wakeupPick("wakeup_last"); }
  },

  // PRE: two parts said | WRITES: wakeup_say, by choice | DEATH: none | IMAGE: as above
  wakeup_last: {
    image: "images/corridor_pressure_3.jpg",
    text: () => `"${wakeupWords()[1] || WAKEUP_PARTS[1].brisk}"

SUPER, says the box. AND HOW WOULD YOU LIKE TO SAY GOODBYE?

A little red light comes on. You've got about four seconds.`,
    get choices() { return wakeupPick("wakeup_play"); }
  },

  // PRE: three parts said | WRITES: wakeup, by choice; declared integrity, supplies and cohesion | DEATH: none | IMAGE: as above
  wakeup_play: {
    image: "images/corridor_pressure_3.jpg",
    text: () => `The box thinks about it. Something goes round inside, and clicks, and then it plays you back.

${state.flags.wakeup_fix === "clapping" ? `First there's a gong. Then about four hundred people start clapping. Then it's you, and you sound as if you're at the bottom of a bucket.` : `It's you, and you sound as if you're at the bottom of a bucket.`}

"${wakeupPlayed()}"

${{ sponsor: `You didn't say all of that.`, cheer: `You didn't say the end of that.`, clapping: `They go on clapping for some time.` }[state.flags.wakeup_fix] || ``}

IMPROVED! says the box.`,
    get choices() {
      const pays = WAKEUP_PAYS[wakeupTone()];
      return [
        { text: "Keep it, with everything the box has added.", next: "wakeup_morning", effects: pays, flag: { wakeup: "kept" } },
        { text: "Take the back off the box, and find the part that does the improving.", next: "wakeup_morning", effects: { ...pays, cohesion: (pays.cohesion || 0) + 2, supplies: (pays.supplies || 0) - 2 }, flag: { wakeup: "plain" },
          reply: [`It's a small green board, about as big as a stamp. It takes four screws and an hour. When you pull it out, the box says THANK YOU, in a completely different voice.`] },
        { text: "Wipe it. Let them wake up by themselves.", next: asideExit(), effects: { cohesion: 2 }, flag: { wakeup: "quiet" },
          reply: [`ARE YOU SURE? says the box. You are. At half past six the next morning there isn't a sound. A minute later, all along the row, people begin to ask each other what's wrong.`] }
      ];
    }
  },

  // PRE: wakeup = "kept" | "plain" | WRITES: wakeup = "knock", by choice; declared cohesion and supplies | DEATH: none | IMAGE: as above
  wakeup_morning: {
    image: "images/corridor_pressure_3.jpg",
    text: () => {
      const tone = wakeupTone(), says = {
        kind: [["amara", `"Was that you?" says Amara. "I thought I'd died, and somebody was being nice about it."`], ["lena", `Lena has written down the time. "Four people got up the first time," she says. "I'd like to keep it on prescription."`],
          ["elias", `"It doesn't say what happens if they don't get up," says Elias. He's up.`]],
        brisk: [["elias", `Elias had his boots laced before it got to the end. He's very nearly smiling.`], ["mira", `"It's clear," says Mira. "There's hardly anything in it that could break."`],
          ["amara", `"I'll get up when I'm asked nicely," says Amara, from under a blanket. She's got her shoes on. She only wants it known.`]],
        odd: [["mira", `Somebody's laughing in the engine room, and it goes on for a good while. It turns out to be Mira.`], ["sela", `"I like it," says Sela. "It does not sound as if it has been approved."`],
          ["elias", `"They'll think we aren't serious," says Elias. Behind him, somebody's already doing your voice.`]],
        mixed: [["lena", `"I couldn't tell if I was being looked after or told off," says Lena. "It's like having my mother on the wall."`], ["sela", `"There were three of you in it," says Sela. "I liked the second one."`],
          ["mira", `Mira wants to know which part was the message.`]]
      }[tone].filter(([who]) => isAlive(who)).map(([, line]) => line);
      return `At half past six it goes off for the first time. You lie there and listen to yourself come out of the wall, all the way along the deck.\n\n${says.join("\n\n") || `Nobody says anything about it. But you can hear feet.`}`;
    },
    get choices() {
      return [
        { text: "Leave it on. It'll do for tomorrow, too.", next: asideExit(),
          reply: [`It does for tomorrow. After a while, you stop hearing it. Somebody tells you that you say it in your sleep.`] },
        { text: "Put a sock over the speaker, and go round and knock on the doors yourself.", next: asideExit(), effects: { cohesion: 3, supplies: -1 }, flag: { wakeup: "knock" },
          reply: [`It takes you twenty minutes. By the end of the week you know how everybody sounds before they've had time to think about it. You'd never have found that out from a wall.`] }
      ];
    }
  }
});
