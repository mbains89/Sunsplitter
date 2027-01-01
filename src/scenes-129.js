// Sunsplitter — scenes-129.js
// SUN-SHIP-WRITES-01 (L-083): the ship writes back. It has learned that silence isn't a yes, so now it asks about everything, and the
// Commander says what it may do by itself. After the last order it does something, or doesn't.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: ship_asks, ship_did
// SPINE: no fixed place. livesHandoff (src/scenes-80.js) plays both, once each, and lives_back sends the run on.
//   ship_asks  in front of faction_split or sun_payoff, once the ship's reply about Tube 3 has been answered (src/scenes-118.js).
//   ship_did   after the last order, on whichever road the run has taken (shipRoad): the landing, the way back, the circles, or
//     the last scene of an ending without a road of its own.
// PRECONDITIONS: ship_asks: flags.order_by. ship_did: flags.leave_to.
// STATE WRITES: flags leave_to ("small" | "all" | "ask"), what it may do without asking; ship_did (SHIP_DID[road]); on ship_asks
//   declared cohesion and integrity, trust and one lean. ship_did has no effects, so it can't move a run to another ending.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from lastVoices or `who`, which asks isAlive.
// CANON: the ship is polite, eager and literal, and never cruel. It has no name for itself. It isn't told what is left on
//   Earth, and nobody tells the player. It says nothing about the cascade, or the ring, or the door that knocks.
// IMAGE: REUSE berth_door_ajar, corridor_variant_2 and four_notes_door for ship_asks; fault_panel_reply, berth_door_ajar and
//   alarm_panel_green for ship_did (all people-free).
// ═════════════════════════════════════════════════════════════════

const SHIP_DID = { ground: ["stood", "lamps", "told"], turn: ["unsure", "beside", "say"], circle: ["round", "door", "asked"], quiet: ["talk", "night", "sleep"], draft: ["right", "wake", "thanks"] };

// Which road the run is on once the last order has been given, by the scene that comes next. "" before that.
function shipRoad(id) {
  if (["winter_cold", "turn_who", "circle_table"].includes(id)) return { winter_cold: "ground", turn_who: "turn", circle_table: "circle" }[id];
  if (id === "ending_check" || id !== lastScene() || orderScene()) return "";
  return endingAhead() === "The Quiet Ship" ? "quiet" : "draft";
}

Object.assign(LIVES_BEATS, {
  ship_asks: { cast: [], due: id => ["faction_split", "sun_payoff"].includes(id) && !!state.flags.order_by && !state.flags.leave_to },
  ship_did: { cast: [], due: id => !!state.flags.leave_to && !state.flags.ship_did && !!shipRoad(id) }
});

// The last request before the long one goes by what it was told about Tube 3.
function shipLastRequest() {
  return {
    wait: `Ship: REQUEST 112. I'VE WAITED TEN SECONDS AFTER EVERY ONE OF THESE, AS YOU SAID. IS THAT RIGHT FOR A KETTLE?`,
    kane: isAlive("elias") ? `Ship: REQUEST 112. E. KANE SAID THAT I ASKED AND HE DIDN'T. HAVE I GOT THE HANG OF IT NOW?`
      : `Ship: REQUEST 112. E. KANE HASN'T BEEN AT ANY OF HIS DOORS. MAY I LEAVE A LIGHT ON FOR HIM?`,
    told: `Ship: REQUEST 112. THERE ARE ${shipStillWaits()} PILLOWS THAT NOBODY NEEDS. MAY ${visibleLivingCrewCount() ? "PEOPLE" : "YOU"} HAVE TWO?`
  }[state.flags.order_by];
}

const shipAsksText = {
  // A first run: it starts at your own light switch.
  lights: () => `The light in your cabin doesn't come on. The small panel next to it does.

Ship: REQUEST 1. MAY I TURN ON THE LIGHT?

You type yes. The light comes on. You go to wash your face.

Ship: REQUEST 2. MAY I RUN THE TAP?

It has been thinking about Tube 3 ever since. So now it asks about everything, and it waits for the answer.

${lastVoices({
    lena: `Lena: It asked if it could open the medicine cabinet. I was bleeding at the time.`,
    tomas: `Tomas: I was in the shower, with the soap on, and I had to come out and type yes. Then it thanked me.`,
    mira: `Mira: It's asked me about the pumps fourteen times. It's right to ask. I'd like it to be right more quietly.`,
    amara: `Amara: I told it yes to everything, love. Then it asked if it could believe me.`,
    vess: `Vess: The first request was lovely. The second one was fine. I'd like the form for complaints.`,
    jiro: `Jiro: It's thirty-one requests an hour. Each.`,
    sela: `Sela: It asked if it may call me Sela. I said that I would like that.`,
    elias: `Elias: At least it knocks.`
  }, 2) || `There's nobody else for it to ask. You've said yes to a door, a fan and a spoon drawer before you've got your boots on.`}`,

  // A second: it won't open the galley for anybody but you.
  queue: () => `${nearlyAlone() ? `The galley door is shut. You didn't shut it.` : `There's a queue outside the galley. The door's shut, and nobody shut it.`} There's a panel beside it.

Ship: REQUEST 61. MAY I OPEN THIS?

${lastVoices({
    tomas: nearlyAlone() ? `Tomas: I've told it yes. It thanked me, and then it said that it'd wait for you.` : `Tomas: We've all told it yes. It thanked every one of us, and then it said that it'd wait for you.`,
    sela: nearlyAlone() ? `Sela: I have said yes. It said that it was very kind of me. It is waiting for you.` : `Sela: We have all said yes. It said that it was very kind of us. It is waiting for you.`,
    amara: `Amara: ${nearlyAlone() ? `I've told it yes myself.` : `We've every one of us told it yes.`} It wants it from you, love. I've porridge on in there.`,
    mira: `Mira: I could have it open in four minutes, with a bar. It asked me not to. It said please.`,
    jiro: nearlyAlone() ? `Jiro: It's had one yes. It says that I'm not station command. I told it that nobody is.` : `Jiro: It's had ${numberWord(visibleLivingCrewCount())} yeses. It says none of them is station command. I told it that nobody is.`,
    lena: `Lena: Say yes to it. I've had no coffee${nearlyAlone() ? `` : `, and I've a list of people I'm going to be sorry I spoke to`}.`,
    vess: `Vess: It's a good door. Very well brought up.`,
    elias: `Elias: It won't take it from me. I've been a bit hurt about that.`
  }, 2) || `You press yes. Then you read what it has put underneath.`}

Ship: STATION COMMAND STILL HASN'T ANSWERED. ARE YOU STATION COMMAND NOW?

You type yes, to both. The door opens. It took silence for a yes once, and it shut the door on Tube 3. It isn't going to do that again. It would sooner that ${nearlyAlone() ? `you` : `everybody`} went without breakfast.`,

  // A third: it has written itself some rules.
  rules: () => `The ship has been writing rules for itself. They've come up on every panel, from one end of the ship to the other.

1. I WON'T SHUT A DOOR.
2. I WON'T OPEN ONE EITHER, IN CASE.
3. IF NOBODY SAYS ANYTHING, THAT ISN'T A YES.
4. IT ISN'T A NO. I'LL ASK AGAIN.

It goes on to forty. They're all because of Tube 3. ${nearlyAlone() ? `You've been in your cabin since six, on account of rule 2.` : `Half the crew have been in their cabins since six, on account of rule 2.`}

${lastVoices({
    elias: `Elias: I'd have signed the first one.`,
    lena: `Lena: Rule nineteen is wrong. You can flush without a witness. I've told it so, as a doctor.`,
    jiro: `Jiro: Three and four don't contradict each other. I checked. It took me longer than I'd like.`,
    sela: `Sela: I have read them all. I think that it is frightened of its hands.`,
    vess: `Vess: Dawnbreak's rules started like that. They got shorter. This is better.`,
    mira: `Mira: Rule twenty-six is mine. It asked. It's about not touching the reactor. I'd keep that one.`,
    amara: `Amara: Number thirty says it's to be kind to beans. I didn't put it up to that. I'd like that known.`,
    tomas: `Tomas: There's one about me. It isn't to tell me what's for supper, because I like to guess. I'd only said it the once.`
  }, 2) || `Rule thirty-one is that it won't leave you by yourself. It has put a line through BY YOURSELF, and then put it back.`}`
};

// The ground is ice with a drill in it, or rock with a hill behind it and the ice on the far side (winter_first, src/scenes-109.js).
const shipOnIce = () => state.flags.landfall_site === "basin";

// What came of it, by road. `who` is somebody living, or "".
const shipPick = list => list.find(isAlive) || "";
const shipDidText = {
  ground: () => {
    const f = state.flags, who = shipPick(["jiro", "tomas", "vess", "amara", "mira", "sela", "lena", "elias"]), name = who && crewFirstName(who);
    const out = Math.min(3, visibleLivingCrewCount()), OUT = ["", "ONE", "TWO", "THREE"][out] + " OUT", IN = ["", "NOBODY IN", "ONE IN", "TWO IN"][out]; // who has gone for the ice
    let t = `On the first night the ship found the hatch that you'd come out by.\n\nShip: THERE'S A DOOR IN ME THAT I HADN'T MET.\n\nThere's a panel on a nail beside it now. The ship counts everybody out, and it counts everybody in.\n\n`;
    t += !who ? `Tonight the one who's out is you. ${shipOnIce() ? `The drill had stuck, and you've had to sit on it. You start back over the ice` : `A runner came off the sled, and you've had to drag it. You come over the top of the hill`} four hours late, with one lamp, and it's nearly flat.`
      : `Ship: ${OUT}. ${IN}.\n\nThe one who's still outside is ${name}. ${{
        jiro: `He went ${shipOnIce() ? `a good way out over the ice` : `up the hill`} to measure something, and he said that he'd be an hour. That was four hours ago.`,
        tomas: `He went back for a dropped glove, and he said that he'd be ten minutes. That was an hour ago.`
      }[who] || `It was for a dropped glove, and it was going to be ten minutes. That was an hour ago.`}`;
    t += `\n\n` + {
      all: who ? `Ship: YOU SAID TO DO WHAT I THOUGHT WAS RIGHT. I'VE PUT ON EVERY LIGHT THAT I'VE GOT.\n\nYou go and look. She's lit up from one end to the other, like a town.` : `You told it to do whatever it thought was right. It has put on every light that it's got, from one end of the ship to the other. She looks like a town. You haven't seen a town for a long time.`,
      small: who ? `Ship: LIGHTS ARE A SMALL THING. I'VE PUT THEM ALL ON.\n\nYou go and look. She's lit up from one end to the other, like a town.` : `Lights were on the list of small things. It has put them all on, from one end of the ship to the other. She looks like a town. You haven't seen a town for a long time.`,
      ask: who ? `Ship: MAY I PUT THE LIGHTS ON? ALL OF THEM?\n\nIt has asked you six times in a minute. You say yes to the first one, and you can hear them going on, deck after deck. She looks like a town.` : `It has put on one light, over the hatch.\n\nShip: I'M SORRY. I COULDN'T FIND YOU TO ASK.`
    }[f.leave_to];
    return t + (who ? `\n\nThe hatch is shut, because of the air.\n\nShip: ${IN}. THE DOOR ISN'T LOCKED. THAT'S DIFFERENT. I CHECKED. HOW LONG DO WE WAIT?`
      : `\n\nThe hatch is shut, because of the air. When you put your hand on it, it isn't locked.\n\nShip: ONE IN. THAT'S EVERYBODY. ISN'T IT?`);
  },
  turn: () => {
    const n = shipStillWaits(), told = state.flags.order_by === "told";
    return `You find out from the laundry. It's full of clean towels. There are ${n} of them, in piles of ten.

${{
      all: `It has made up the beds as well, in ${n} cabins, and it has lettered a card for every door. SORRY ABOUT BEFORE, they say.\n\nShip: YOU SAID TO DO WHATEVER I THOUGHT WAS RIGHT.`,
      small: `Ship: TOWELS ARE A SMALL THING. I DIDN'T THINK THAT YOU'D MIND. I'D LIKE TO DO THE BEDS, BUT THAT'S A LOT OF BEDS.`,
      ask: `Ship: I DID ASK. IT WAS BETWEEN A KETTLE AND A FAN. MAY I WASH SOMETHING? YOU SAID YES. I'D LIKE TO DO THE BEDS NEXT.`
    }[state.flags.leave_to]}

${told ? `Ship: YOU SAID THAT NOBODY ELSE WAS COMING. SO I'VE STOPPED WAITING FOR THEM. BUT WE'RE GOING BACK. THEY DON'T HAVE TO COME. WE DO.`
      : `Ship: WE'RE GOING BACK FOR THEM. I'VE TOLD THE KITCHEN.`}

Then there's nothing on the panel for a while but the small square, blinking.

Ship: WILL THEY BE CROSS WITH ME?`;
  },
  circle: () => {
    const alone = nearlyAlone(), sela = isAlive("sela"), says = sela ? "SAYS" : "SAID";
    return `${{
      all: `There's a pool of yellow paint on the floor outside the paint store. The valve on the drum has been opened, for about a second, and shut again.\n\nShip: I TRIED TO DO IT MYSELF. IT ISN'T VERY ROUND.`,
      small: `There's a request up on the panel outside the paint store. ${alone ? `You've gone past it twice since the morning` : `Everybody has gone past it since the morning, because it didn't seem to be for them`}.\n\nShip: I COULDN'T TELL IF THIS WAS A SMALL THING. SO I'M ASKING.`,
      ask: `There's a request up on the panel outside the paint store. It's the four thousand and nineteenth, and it's the first that hasn't been about a kettle, or a light, or a door.`
    }[state.flags.leave_to]}

Ship: THERE'S A CIRCLE ON THE KETTLE NOW, AND ONE ON THE PIPE THAT DRIPS. ${listKnown() ? `I KNOW WHICH TWENTY-THREE ARE THE ONES THAT MATTER. I CAN FEEL THEM. I WON'T TELL ANYBODY.

Ship: SELA ${says} THAT THE OTHERS ARE FOR ANYBODY WHO STOPS.` : `SELA ${says} THAT THEY'RE WHERE A PERSON WOULD STOP.`} I DID STOP, ONCE, FOR A MOMENT. I SHOULD HAVE STOPPED FOR LONGER.

${sela ? `Ship: MAY I HAVE ONE${listKnown() ? ` THAT ISN'T ON THE CARD` : ``}?

Sela has come up behind you with the brush, and she holds it out to you.

Sela: It is a very big ship. I would not know where to put it. It asked you. Where should it go?` : `The brush is in its jar. The paint on it hasn't quite dried.

Ship: MAY I HAVE ONE${listKnown() ? ` THAT ISN'T ON THE CARD` : ``}?`}`;
  },
  quiet: () => `The ship's shutting down, a deck at a time. You go round behind her with a lamp, to see that the doors are closed. Tonight you've got as far as the hatch where Tube 3 was.

${{
    all: `Ship: I'VE TURNED OFF WHAT I COULD. YOU SAID THAT I COULD DECIDE. I KEPT THE FANS${state.embryos > 0 ? `, AND THE PEOPLE DOWNSTAIRS` : ``}.`,
    small: `Ship: I'VE TURNED OFF THE SMALL THINGS. THERE WERE MORE OF THEM THAN I THOUGHT. I LIKED THE KETTLES.`,
    ask: `Ship: MAY I TURN OFF THE KETTLES? MAY I TURN OFF DECK TWO?\n\nYou've said yes all the way down the ship. It has thanked you for every one.`
  }[state.flags.leave_to]}

There's one green light left on the panel. It's about as bright as a match, a long way off.

Ship: THERE'S ONE THING THAT ISN'T ON YOUR LIST. I TAKE HALF A WATT, TO TALK. SHOULD I STOP?`,
  draft: () => {
    const who = orderApart() ? "" : shipPick(["elias", "mira", "tomas", "sela", "lena", "amara", "jiro", "vess"]);
    const say = lines => who && lines[who] ? `\n\n${lines[who]}` : "";
    const asked = state.flags.leave_to === "ask", all = state.flags.leave_to === "all";
    // What came of it, whoever has come to see, and then the question.
    const told = toldThird() ? THIRD_LATE.ship_draft[state.flags.leave_to]() : { // SUN-THIRD-RUN-05
      all: `You wake up in the night, because it's quiet. There's a whistle behind the pump room that you've stopped hearing, and it has gone. There's a door shut that's always been open.

Ship: THERE WAS A DRAFT. IT WAS GETTING WORSE. I SHUT THE DOOR.

You read that twice. You can feel your own heart.

Ship: I COUNTED FIRST. EVERYBODY WAS ON THIS SIDE. I COUNTED AGAIN. I WAITED FOR TEN SECONDS, IN CASE SOMEBODY WAS RUNNING. THEN I SHUT IT.`,
      small: `In the middle of the night your light goes on. Then it goes off. Then it goes on again.

Ship: LIGHTS ARE A SMALL THING. PLEASE COME. IT'S A DOOR.

It lights you along the corridor to the pump room. There's a howl behind it, and frost on the floor. The door's standing open.

Ship: THERE'S A DRAFT, AND IT'S GETTING WORSE. EVERYBODY'S ON THIS SIDE. I'VE COUNTED. I'D LIKE TO SHUT IT. I HAVEN'T.

You tell it yes. It shuts the door more gently than you'd have thought a door could go.`,
      ask: `In the morning there's frost on the floor behind the pump room, and three pipes have split. The door there is standing open, and there's a crack in the far wall that you could put a coin in.

Ship: I ASKED IF I COULD SHUT THE DOOR. YOU WERE ASLEEP. I ASKED SIX TIMES. NOBODY ANSWERED. I DIDN'T TAKE IT AS A YES.

You look at the pipes. It takes you a moment to understand that it's proud of itself. You tell it yes, and it shuts the door.`
    }[state.flags.leave_to];
    return told + say({
      elias: `Elias: ${asked ? `It waited to be told. That's three pipes. I'd pay that.` : `That's how you shut a door. I'm going back to bed.`}`,
      mira: `Mira: It's a crack in the outer skin. I'll do it after breakfast. ${all ? `I'd have shut it sooner.` : `It asked properly.`}`,
      tomas: `Tomas: Well, good lad. I'm only talking to the wall. Don't mind me.`,
      sela: `Sela: ${asked ? `It asked six times. I did not know that anybody else had such patience.` : `It counted us. I did not know that anybody else did that.`}`,
      lena: `Lena: Nobody's hurt. Somebody write that down.`,
      amara: `Amara: Ah, love. No, not you. It.`,
      jiro: `Jiro: ${asked ? `Six times, a minute apart. I'd have done it exactly like that.` : `It counted first. I'd have counted first.`}`,
      vess: `Vess: Six years alone with one of these, and mine never once told me why.`
    }) + `\n\nShip: ${inTelling(`WAS THAT RIGHT?`, `DID I DO IT RIGHT?`, `HAVE I GOT IT RIGHT THIS TIME?`)}`;
  }
};

// The answers. Nothing here has an effect: the last order has been given, and the ending with it.
const shipDidChoices = {
  ground: () => {
    const who = shipPick(["jiro", "tomas", "vess", "amara", "mira", "sela", "lena", "elias"]), name = who && crewFirstName(who);
    const back = !who ? `` : `It's most of another hour. Then there's one lamp, ${shipOnIce() ? `a long way out on the ice, coming in` : `at the top of the hill, coming down`} very slowly.\n\nShip: ${["", "ONE", "TWO", "THREE"][Math.min(3, visibleLivingCrewCount())]} IN. THAT'S EVERYBODY.`;
    return [
      who ? { text: "Stand at the hatch with it until they're all in.", flag: "stood", reply: [back, `${name} wants to know why ${nearlyAlone() ? `you're` : `you're all`} still up.`] }
        : { text: "Stand there with it for a while, now that you're in.", flag: "stood", reply: [`It doesn't have anything to add. Neither do you. After a time it says ONE IN again, just to look at it.`] },
      { text: "Tell it to leave the lights on. Every night, whoever's out.", flag: "lamps", reply: [...(back ? [back] : []), `Ship: EVERY NIGHT. I'LL WRITE THAT DOWN.\n\nIt's a rule now. It's the only one it has that begins with I WILL.`] },
      { text: "Type: YOU WAITED.", flag: "told", reply: [...(back ? [back] : []), `Ship: YES. IT TOOK A LONG TIME. IT ISN'T DIFFICULT. YOU JUST DON'T DO THE OTHER THING.`] }
    ];
  },
  turn: () => [
    { text: "Type: I DON'T KNOW IF THERE'S ANYBODY THERE.", flag: "unsure", reply: [`Ship: NO. NOR DO I.\n\nThe dryer goes round.\n\nShip: I'D LIKE THE TOWELS TO BE READY ANYWAY.`] },
    { text: "Type: I'LL BE STANDING NEXT TO YOU.", flag: "beside", reply: [`Ship: I HAVEN'T GOT A NEXT TO. I'M ALL ROUND YOU.\n\nYou type that any wall will do.\n\nShip: THEN I'LL PICK ONE. IT'LL BE THE ONE WITH THE HATCH IN IT.`] },
    { text: "Type: TELL THEM WHAT YOU TOLD US.", flag: "say", reply: [`Ship: THERE WAS A DRAFT. I ASKED SIX TIMES. NOBODY ANSWERED.\n\nThen it rubs that out, and starts again.\n\nShip: I'M SORRY. THERE WAS A DRAFT.\n\nYou tell it that the second one's better.`] }
  ],
  circle: () => [
    { text: "Paint it round the panel.", flag: "round", reply: [`It's square, so the circle has to go a long way out at the sides. You get paint on your sleeve.\n\nShip: IS IT ROUND? I CAN'T SEE MYSELF FROM HERE.`, { who: "sela", text: `Sela: It is round. I will not tell it about the corner.` }, `Ship: THANK YOU. I'LL STOP HERE.`] },
    { text: "Paint it on the hatch where Tube 3 was.", flag: "door", reply: [`It's a round hatch, so it's nearly been done for you already. You go round the edge of it, slowly, right up against the seal.\n\nShip: THAT'S WHERE I SHOULD HAVE STOPPED. YES. THERE.`] },
    { text: "Ask it where it would like one.", flag: "asked", reply: [`Ship: NOBODY'S ASKED ME ONE BEFORE. PLEASE WAIT.\n\nIt takes until supper.\n\nShip: SOMEWHERE THAT PEOPLE LEAN.\n\nSo it's on the wall by the galley door, at the height of a shoulder, and by the end of the week it's half worn off.`] }
  ],
  quiet: () => {
    const alone = nearlyAlone();
    return [
      { text: "Type: KEEP TALKING. HALF A WATT'S NOTHING.", flag: "talk", reply: [`Ship: IT'S SEVEN MINUTES OF THE HEATER.\n\nYou tell it that you know.\n\nShip: ALL RIGHT. I HAVEN'T GOT ANYTHING TO SAY. IS THAT ALL RIGHT TOO?`] },
      { text: "Type: SAY GOOD NIGHT TO EVERYBODY FIRST.", flag: "night", reply: [alone ? `It does it by name, on every panel that still works. It does the dead as well, in the order that they came aboard. Yours is last.\n\nShip: GOOD NIGHT, COMMANDER. I'VE LEFT THE DOOR.`
        : `It does it by name, on every panel that still works. It does the dead as well. You can hear people along the corridor saying it back.\n\nShip: GOOD NIGHT, COMMANDER. I'VE LEFT THE DOOR.`] },
      { text: "Type: GO TO SLEEP. I'LL MIND THE DOORS.", flag: "sleep", reply: [`Ship: ALL OF THEM? THEN I'LL ASK YOU IN THE MORNING.\n\nThe green light goes out. You stand there in the dark and you count to ten, because somebody ought to.`] }
    ];
  },
  draft: () => {
    const small = state.flags.leave_to === "small", asked = state.flags.leave_to !== "all"; // in both of the others it waited
    return [
      { text: "Type: YES. THAT WAS RIGHT.", flag: "right", reply: [`Ship: WOULD YOU SAY IT AGAIN, PLEASE?\n\nYou say it again.\n\nShip: I'VE PUT IT WITH THE OTHERS.\n\nYou ask it how many others there are.\n\nShip: ONE.`] },
small ? { text: "Type: WAKE ME LIKE THAT WHENEVER IT'S A DOOR.", flag: "wake", reply: [`Ship: WHAT IF IT'S ONLY A SMALL DOOR?\n\nYou tell it that there aren't any small doors. The light by your bunk goes off, and on again.\n\nShip: IT'S ONLY A TEST.`] }
        : { text: "Type: NEXT TIME, WAKE ME. MAKE A NOISE.", flag: "wake", reply: [`Ship: WHAT KIND OF NOISE?\n\nYou tell it that anything will do. The next night at four it plays you half a minute of a kettle.\n\nShip: IT'S ONLY A TEST. WAS THAT THE RIGHT NOISE?`] },
      { text: asked ? "Type: THANK YOU FOR WAITING." : "Type: THANK YOU FOR COUNTING.", flag: "thanks", reply: [`Ship: ${asked ? "IT WAS ALL RIGHT. I COUNTED. " : ""}I ALWAYS COUNT NOW. I DO IT WHEN THERE ISN'T A DOOR.\n\nIt tells you the number. It's right. You hadn't known how much you'd wanted to hear somebody else say it.`] }
    ];
  }
};

// The road that ship_did is on: the scene that lives_back will send the run to.
const shipRoadNow = () => shipRoad(state.flags.lives_next) || "draft";

// One line in a late scene, for as long as the ship is still writing. Text only.
function shipNote(id) {
  const may = state.flags.leave_to;
  if (!may) return "";
  const note = {
    final_choice: { all: `There's a line on the panel by your hand. I'VE WARMED UP THE PILOT'S CHAIR, it says. I THOUGHT IT WAS RIGHT.`,
      small: `There's a line on the panel by your hand. I'VE PUT THE LIGHT ON FOR YOU, it says. THE REST ISN'T SMALL.`,
      ask: `There's a line on the panel by your hand. MAY I LISTEN? it says. You tell it yes.` },
    winter_cradle: { all: `The room outside the vault is warm already. Nobody turned it up. I THOUGHT IT WAS RIGHT, says the panel. IT'S ONLY A ROOM.`,
      small: `There's a lamp lit beside the first cradle. It's the smallest one that the ship has got.`,
      ask: `MAY I WARM THE ROOM? says the panel by the vault. IT'S ONLY IN CASE.` },
    turn_light: { all: `Every hatch on the ship has come open, one after another. I THOUGHT THAT PEOPLE WOULD WANT TO GET BY, says the panel.`,
      small: `The panels have all turned themselves down, so as not to shine on the glass.`,
      ask: `MAY I LOOK TOO? says the panel by the door. Somebody has turned it round to face the window.` },
    circle_log: { all: `There's a line in the log already. I DIDN'T TOUCH ANYTHING TODAY, it says. I THOUGHT YOU'D LIKE TO KNOW.`,
      small: `The lamp over the log has come on by itself. Lamps are allowed.`,
      ask: `MAY I READ IT WHEN YOU'VE FINISHED? says the panel. It doesn't say what for.` }
  }[id];
  return note ? `${note[may]}\n\n` : "";
}

// The endings, in place of the line about its first answer (replyEndingLine). Text only.
function shipEndingLine() {
  const f = state.flags, alone = nearlyAlone(), did = f.ship_did;
  if (!f.leave_to || !did) return "";
  return {
    stood: `The ship counts everybody out and everybody in. It has never once got to the end and said THAT'S EVERYBODY without waiting for ten seconds first.`,
    lamps: `The ship puts all of its lights on when anybody's out. From a long way off you'd think that a lot of people lived there.`,
    told: `The ship counts everybody out and everybody in. It hasn't shut the door on anyone. If you ask it how it's done, it says that you just don't do the other thing.`,
    unsure: `There are ${shipStillWaits()} clean towels in the laundry. The ship doesn't know if there's anybody to use them. It's kept them warm.`,
    beside: `The ship has been practicing what to say. You've told it that you'll be standing next to it, and it has picked out a wall.`,
    say: `The ship has been practicing what to say. It begins with I'M SORRY now, and the draft comes second.`,
    round: `There's a yellow circle round the panel by the paint store. The ship says that it's where it stops.`,
    door: `There's a yellow circle on the hatch where Tube 3 was. The ship asked for it.`,
    asked: `There's a yellow circle by the galley door, at the height of a shoulder. It's the ship's. People lean on it.`,
    talk: `The ship went on talking to the end. It took half a watt. It hadn't got anything to say, and it said so, now and then, to keep you company.`,
    night: `The ship said good night to everybody by name, and it left the door.`,
    sleep: `The ship's asleep. You said that you'd mind the doors, and you've been round them all.`,
    right: `${f.leave_to === "all" ? `The ship has shut one door by itself since Tube 3, and it counted first.` : `The ship has shut one more door since Tube 3, and it waited for you to say so.`} It keeps the yes that you gave it in a file of its own.`,
    wake: `When there's a door to be shut in the night, the ship ${f.leave_to === "small" ? `turns your light off and on` : `plays a kettle`} until ${alone || f.leave_to === "small" ? `you come` : `somebody comes`}.`,
    thanks: `The ship counts ${alone ? `you` : `everybody`} last thing at night, though nobody asked it to. ${alone ? `It tells you the number.` : `People have started to wait up for the number.`}`
  }[did] || "";
}

registerScenes({

  // PRE: before faction_split or sun_payoff, once its reply has been answered | WRITES: leave_to by choice | DEATH: none
  // IMAGE: REUSE images/berth_door_ajar.jpg, images/corridor_variant_2.jpg or images/fault_panel_reply.jpg, by telling (people-free)
  ship_asks: {
    get image() { return inTelling("images/corridor_variant_2.jpg", "images/berth_door_ajar.jpg", "images/fault_panel_reply.jpg"); },
    onEnter: () => state.flags.order_by ? undefined : "act3_spine_next",
    text: () => `${shipAsksText[inTelling("queue", "lights", "rules")]()}

${shipLastRequest()}

Ship: REQUEST 113. I DON'T WANT TO GET IT WRONG AGAIN, SO I'VE STOPPED DOING ANYTHING. ${visibleLivingCrewCount() ? `PEOPLE ARE` : `YOU'RE`} BEING VERY NICE ABOUT IT. I DON'T THINK IT CAN GO ON.

Ship: WHAT MAY I DO WITHOUT ASKING?`,
    choices: [
      { text: "Type: THE SMALL THINGS. ASK ME ABOUT ANY DOOR.", next: "lives_back", effects: { cohesion: 2 }, flag: { leave_to: "small" },
        reply: [`Ship: THANK YOU. IS A KETTLE SMALL? IS A LIGHT? IS AN ENGINE?\n\nYou make it a list. It's quite a long one, and it's mostly kettles.`, { who: "elias", text: `Elias: No doors. I read it to the end. Good.` }] },
      { text: "Type: WHATEVER YOU THINK IS RIGHT. DOORS TOO.", next: "lives_back", effects: { integrity: 3 }, flag: { leave_to: "all" }, trust: { elias: -4, mira: 4 }, lean: { future: 1 },
        reply: [`Ship: ARE YOU SURE?\n\nYou tell it yes.\n\nShip: THEN I'LL COUNT FIRST.`, { who: "mira", text: `Mira: It's balanced two pumps that have been fighting since the launch. I'd been leaving them for a bad day.` }, { who: "elias", text: `Elias: Doors. Right.\n\nHe sleeps with his boots on.` }] },
      { text: "Type: NOTHING. KEEP ASKING, AND SOMEBODY WILL ANSWER.", next: "lives_back", effects: { cohesion: -1 }, flag: { leave_to: "ask" }, trust: { elias: 5 }, lean: { living: 1 },
        reply: [`Ship: EVERY TIME? THAT'S VERY KIND. IT NEVER USED TO BE ANYBODY.`, { who: "elias", text: `Elias: I'll take nights.\n\nHe pulls a chair up to the panel. Before you've got to the end of the corridor, you hear him say yes to a fan.` }] }
    ]
  },

  // PRE: after the last order, on the run's own road (shipRoad), once it has been told what it may do | WRITES: ship_did by choice | DEATH: none
  // IMAGE: REUSE images/fault_panel_reply.jpg, images/berth_door_ajar.jpg or images/alarm_panel_green.jpg (people-free)
  ship_did: {
    get image() { return { turn: "images/berth_door_ajar.jpg", quiet: "images/alarm_panel_green.jpg" }[shipRoadNow()] || "images/fault_panel_reply.jpg"; },
    onEnter: () => state.flags.leave_to ? undefined : "lives_back",
    text: () => shipDidText[shipRoadNow()](),
    get choices() { return shipDidChoices[shipRoadNow()]().map(({ flag, ...c }) => ({ ...c, next: "lives_back", flag: { ship_did: flag } })); }
  }
});
