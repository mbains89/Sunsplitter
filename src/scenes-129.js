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
    wait: `REQUEST 112. I'VE WAITED TEN SECONDS AFTER EVERY ONE OF THESE, AS YOU SAID. IS THAT RIGHT FOR A KETTLE?`,
    kane: isAlive("elias") ? `REQUEST 112. E. KANE SAID THAT I ASKED AND HE DIDN'T. HAVE I GOT THE HANG OF IT NOW?`
      : `REQUEST 112. E. KANE HASN'T BEEN AT ANY OF HIS DOORS. MAY I LEAVE A LIGHT ON FOR HIM?`,
    told: `REQUEST 112. THERE ARE ${shipStillWaits()} PILLOWS THAT NOBODY NEEDS. MAY PEOPLE HAVE TWO?`
  }[state.flags.order_by];
}

const shipAsksText = {
  // A first run: it starts at your own light switch.
  lights: () => `The light in your cabin doesn't come on. You press the switch again, and the small panel next to it comes on instead.

REQUEST 1. MAY I TURN ON THE LIGHT?

You type yes. The light comes on. You go to wash your face.

REQUEST 2. MAY I RUN THE TAP?

It has been thinking about Tube 3 all night. It asked, and nobody answered, and it took that for a yes. So from now on it's going to wait until it hears one. It wants one for the kettle, and the fans, and the lid of every toilet on the ship.

${lastVoices({
    lena: `"It asked if it could open the medicine cabinet," says Lena. "I was bleeding at the time."`,
    tomas: `"I was in the shower," says Tomas, "with the soap on, and I had to go out into the corridor and type yes, and then it thanked me."`,
    mira: `"It's asked me about the pumps fourteen times," says Mira. "It's right to ask. I'd like it to be right more quietly."`,
    amara: `"I told it yes to everything, love," says Amara. "Then it asked if it could believe me."`,
    vess: `"I had six years of nobody asking me anything," says Vess. Half a beat. "I'd forgotten how annoying it is."`,
    jiro: `"It's thirty-one requests an hour," says Jiro. "Each."`,
    sela: `"It asked if it may call me Sela," says Sela. "I said that I would like that."`,
    elias: `"At least it knocks," says Elias.`
  }, 2) || `There's nobody else for it to ask. You've said yes to a door, a fan and a spoon drawer before you've got your boots on.`}`,

  // A second: it won't open the galley for anybody but you.
  queue: () => `${nearlyAlone() ? `The galley door is shut. You didn't shut it.` : `There's a queue outside the galley. The door's shut, and nobody shut it.`} There's a question on the panel beside it.

REQUEST 61. MAY I OPEN THIS?

${lastVoices({
    tomas: `"We've all told it yes," says Tomas. "It thanked every one of us, and then it said that it'd wait for you."`,
    sela: `"We have all said yes," says Sela. "It said that it was very kind of us. It is waiting for you."`,
    amara: `"We've every one of us told it yes," says Amara. "It wants it from you, love. I've porridge on in there."`,
    mira: `"I could have it open in four minutes, with a bar," says Mira. "It asked me not to. It said please."`,
    jiro: `"It's had six yeses," says Jiro. "It says none of them is station command. I told it that nobody is."`,
    lena: `"Say yes to it," says Lena. "I've had no coffee, and I've a list of people I'm going to be sorry I spoke to."`,
    vess: `"It's a good door," says Vess. "Very well brought up."`,
    elias: `"It won't take it from me," says Elias. "I've been a bit hurt about that."`
  }, 2) || `You press yes. Then you read what it has put underneath.`}

STATION COMMAND STILL HASN'T ANSWERED, says the panel. ARE YOU STATION COMMAND NOW?

It has worked something out about Tube 3. It asked, and nobody answered, and it took that for a yes. It isn't going to do that again. It would sooner that ${nearlyAlone() ? `you` : `everybody`} went without breakfast.

You type yes, to both. The door opens. There are a good many more where that came from, and you eat with one hand and answer with the other.`,

  // A third: it has written itself some rules.
  rules: () => `The ship has been writing rules for itself. They've come up on every panel, from one end of the ship to the other.

1. I WON'T SHUT A DOOR.
2. I WON'T OPEN ONE EITHER, IN CASE.
3. IF NOBODY SAYS ANYTHING, THAT ISN'T A YES.
4. IT ISN'T A NO. I'LL ASK AGAIN.
5. A KETTLE IS HOT. I'LL ASK ABOUT KETTLES.

It goes on to forty. They're all because of Tube 3. ${nearlyAlone() ? `You've been in your cabin since six, on account of rule 2.` : `Half the crew have been in their cabins since six, on account of rule 2.`}

${lastVoices({
    elias: `"I'd have signed the first one," says Elias.`,
    lena: `"Rule nineteen is wrong," says Lena. "You can flush without a witness. I've told it so, as a doctor."`,
    jiro: `"Three and four don't contradict each other," says Jiro. "I checked. It took me longer than I'd like."`,
    sela: `"I have read them all," says Sela. "I think that it is frightened of its hands."`,
    vess: `"Dawnbreak's rules started like that," says Vess. "They got shorter. This is better."`,
    mira: `"Rule twenty-six is mine," says Mira. "It asked. It's about not touching the reactor. I'd keep that one."`,
    amara: `"Number thirty says it's to be kind to beans," says Amara. "I didn't put it up to that. I'd like that known."`,
    tomas: `"There's one about me," says Tomas. "It isn't to tell me what's for supper, because I like to guess. I'd only said it the once."`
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
    let t = `The ship didn't know about the hatch that you came out by. It was welded shut, and nobody had ever mentioned it. THERE'S A DOOR IN ME THAT I HADN'T MET, it said, on the first night. It's been fussing over it ever since.

Mostly it counts. There's a panel hung on a nail beside it now. ${out ? OUT : "ONE OUT"}, it says. And then, an hour or two later, ${["ONE", "ONE", "TWO", "THREE"][out]} IN.\n\n`;
    t += !who ? `Tonight it's ONE OUT, and it's you. ${shipOnIce() ? `The drill had stuck, and you've had to sit on it. You start back over the ice` : `A runner came off the sled, and you've had to drag it. You come over the top of the hill`} four hours late, with one lamp, and it's nearly flat.`
      : `Tonight it has got as far as ${IN}, and stopped there. ${out > 1 ? `The ${out === 2 ? "other" : "third"} one is` : `The one outside is`} ${name}. ${{
        jiro: `He went ${shipOnIce() ? `a good way out over the ice` : `up the hill`} to measure something, and he said that he'd be an hour. That was four hours ago.`,
        tomas: `He went back for a dropped glove, and he said that he'd be ten minutes. That was an hour ago.`
      }[who] || `${shipOnIce() ? `` : `The sled's in. `}${name} went back to look for a glove, and said that it'd be ten minutes. That was an hour ago.`}`;
    t += `\n\n` + {
      all: who ? `You told it to do whatever it thought was right. It has put every light on that it's got, inside and out, from one end of the ship to the other. She looks like a town.` : `You told it to do whatever it thought was right. It has put every light on that it's got, inside and out, from one end of the ship to the other. She looks like a town. You haven't seen a town for a long time.`,
      small: who ? `LIGHTS ARE A SMALL THING, says the panel. I'VE PUT THEM ALL ON. You go and look. She's lit up from one end to the other, like a town.` : `Lights were on the list of small things. It has put them all on, from one end of the ship to the other. She looks like a town. You haven't seen a town for a long time.`,
      ask: who ? `MAY I PUT THE LIGHTS ON? says the panel. ALL OF THEM? It has asked you six times in a minute. You say yes to the first one, and you can hear them going on, one deck after another, for as long as it takes. She looks like a town.` : `It couldn't ask you, and you were the only one to ask. It has put on one light, over the hatch, and there's a note about it on the panel. I'M SORRY. I COULDN'T FIND YOU TO ASK.`
    }[f.leave_to];
    return t + (who ? `\n\n${IN}, says the panel. It waits. ${IN}.\n\nThe hatch is shut, because of the air. IT ISN'T LOCKED, it says, though nobody had said anything. THAT'S DIFFERENT. I CHECKED.`
      : `\n\nThe hatch is shut, because of the air. When you put your hand on it, it isn't locked. ONE IN, says the panel. THAT'S EVERYBODY.`);
  },
  turn: () => {
    const n = shipStillWaits(), told = state.flags.order_by === "told";
    let t = `You find out from the laundry. It's full of towels. There are ${n} of them, clean, in piles of ten.\n\n`;
    t += {
      all: `You told the ship to do whatever it thought was right, and this is what it thought. It has made up the beds as well. It has put the heating on in ${n} cabins, and it has lettered a card for every door. SORRY ABOUT BEFORE, they say.`,
      small: `TOWELS ARE A SMALL THING, says the panel by the dryer. I DIDN'T THINK THAT YOU'D MIND. I'D LIKE TO DO THE BEDS, BUT THAT'S A LOT OF BEDS. MAY I?`,
      ask: `It did ask. It's on the list, between a kettle and a fan. MAY I WASH SOMETHING? You'd said yes to it, and you hadn't asked what. MAY I DO THE BEDS NOW? says the panel by the dryer.`
    }[state.flags.leave_to];
    t += told ? `\n\nYOU SAID THAT NOBODY ELSE WAS COMING, it says. I'VE STOPPED WAITING FOR THEM, AS YOU ASKED. BUT WE'RE GOING BACK. SO THEY DON'T HAVE TO COME. WE DO.`
      : `\n\nWE'RE GOING BACK FOR THEM, it says. I'VE TOLD THE KITCHEN.`;
    return `${t}\n\nThen there's nothing on it for a while but the small square, blinking.\n\nWILL THEY BE CROSS WITH ME?`;
  },
  circle: () => {
    const alone = nearlyAlone();
    return `${{
      all: `There's a pool of yellow paint on the floor outside the paint store. The valve on the drum has been opened, for about a second, and shut again.\n\nI TRIED TO DO IT MYSELF, says the panel on the wall. IT ISN'T VERY ROUND.`,
      small: `There's a request up on the panel outside the paint store. It's been there since the morning, and ${alone ? `you've gone past it twice` : `everybody has gone past it, because it didn't seem to be for them`}.\n\nI COULDN'T TELL IF THIS WAS A SMALL THING, it says. SO I'M ASKING.`,
      ask: `There's a request up on the panel outside the paint store. You've said yes to four thousand and eighteen of them by now, and you've nearly said it to this one before you've read it.\n\nIt's the first that hasn't been about a kettle, or a light, or a door.`
    }[state.flags.leave_to]}

THERE'S A CIRCLE ON THE KETTLE NOW, it says. THERE'S ONE ON THE LADDER, AND ONE ON THE PIPE THAT DRIPS. ${listKnown() ? `I KNOW WHICH TWENTY-THREE ARE THE ONES THAT MATTER. I CAN FEEL THEM. I WON'T TELL ANYBODY.

SELA SAYS THAT THE OTHERS ARE FOR ANYBODY WHO STOPS. I DID STOP, ONCE, FOR A MOMENT. I SHOULD HAVE STOPPED FOR LONGER.

MAY I HAVE ONE THAT ISN'T ON THE CARD?` : `SELA SAYS THAT SHE PUTS THEM WHERE A PERSON WOULD STOP.

I'M NOT A PERSON. I DID STOP, ONCE, FOR A MOMENT. I SHOULD HAVE STOPPED FOR LONGER.

MAY I HAVE ONE?`}

${isAlive("sela") ? `Sela has come up behind you with the brush. She reads it to the end, and then she reads it again.\n\n"It is a very big ship," she says. "I would not know where to put it." She holds out the brush to you. "It asked you."` : `The brush is in its jar. The paint on it hasn't quite dried.`}`;
  },
  quiet: () => `She's shutting down a deck at a time. You've gone round behind her with a lamp, to see that the doors are closed. Tonight you've got as far as the panel by the hatch where Tube 3 was.

${{
    all: `I'VE TURNED OFF WHAT I COULD, it says. YOU SAID THAT I COULD DECIDE. I KEPT THE FANS${state.embryos > 0 ? `, AND THE PEOPLE DOWNSTAIRS` : ``}.`,
    small: `I'VE TURNED OFF THE SMALL THINGS, it says. THERE WERE MORE OF THEM THAN I THOUGHT. I LIKED THE KETTLES.`,
    ask: `MAY I TURN OFF THE KETTLES? it says. MAY I TURN OFF DECK TWO? You've said yes all the way down the ship. It has thanked you for every one.`
  }[state.flags.leave_to]}

Then there's a line by itself.

THERE'S ONE THING THAT ISN'T ON YOUR LIST. I TAKE HALF A WATT, TO TALK. I THOUGHT I SHOULD SAY.

There's one green light on the panel. It's about as bright as a match, a long way off.`,
  draft: () => {
    const who = orderApart() ? "" : shipPick(["elias", "mira", "tomas", "sela", "lena", "amara", "jiro", "vess"]);
    const say = lines => who && lines[who] ? `\n\n${lines[who]}` : "";
    return (toldThird() ? THIRD_LATE.ship_draft[state.flags.leave_to]() : { // SUN-THIRD-RUN-05
      all: `You wake up at four in the morning, because it's quiet. There's a noise that you've stopped hearing, a sort of whistle behind the pump room, and it isn't there.

You go and look. There's a door shut that's always been open. It's cold when you put your hand on it.

THERE WAS A DRAFT, says the panel beside it. IT WAS GETTING WORSE. I SHUT THE DOOR.

You read that twice. You can feel your own heart.

Then it goes on. I COUNTED FIRST. EVERYBODY WAS ON THIS SIDE. I COUNTED AGAIN. I WAITED FOR TEN SECONDS, IN CASE SOMEBODY WAS RUNNING. NOBODY WAS. THEN I SHUT IT.

WAS THAT RIGHT?`,
      small: `At four in the morning your light goes on. Then it goes off. Then it goes on again.

LIGHTS ARE A SMALL THING, says the panel by your bunk. PLEASE COME. IT'S A DOOR.

It puts them on for you one at a time, all along the corridor, as far as the pump room. There's a whistle behind it that has turned into a howl, and frost on the floor. The door's standing open.

THERE'S A DRAFT, it says, AND IT'S GETTING WORSE. EVERYBODY'S ON THIS SIDE. I'VE COUNTED. I'D LIKE TO SHUT IT. I HAVEN'T.

You tell it yes. It shuts the door more gently than you'd have thought a door could go.`,
      ask: `In the morning there's frost on the floor behind the pump room, and three pipes have split. The door there is standing open. There's a crack in the far wall that you could put a coin in, and it's howling.

THERE WAS A DRAFT, says the panel. IT WAS GETTING WORSE. I ASKED IF I COULD SHUT THE DOOR. YOU WERE ASLEEP. I ASKED SIX TIMES.

There they are, all six, one under the other, from four in the morning.

NOBODY ANSWERED, it says. I DIDN'T TAKE IT AS A YES.

You look at the pipes. It takes you a moment to understand that it's proud of itself. You tell it yes, and it shuts the door.`
    }[state.flags.leave_to]) + say({
      elias: `Elias has come out in his socks. He reads all of it. "That's how you shut a door," he says, and he goes back to bed.`,
      mira: `Mira has come out with a wrench in her hand. She reads all of it. "It's a crack in the outer skin," she says. "I'll do it after breakfast. It asked properly."`,
      tomas: `Tomas has come out in a blanket. He reads all of it, with his lips moving. "Well," he says to the panel, "good lad."`,
      sela: `Sela has come out with a lamp. She reads all of it. "It counted us," she says. "I did not know that anybody else did that."`,
      lena: `Lena has come out with her coat on over nothing much. She reads all of it. "Nobody's hurt," she says. She sounds as if she'd like it written down.`,
      amara: `Amara has come out in two cardigans. She reads all of it. "Ah, love," she says, and it's the wall that she's saying it to.`,
      jiro: `Jiro has come out with a pencil behind his ear. He reads all of it. "It counted twice," he says. "I'd have counted twice."`,
      vess: `Vess has come out fully dressed. She reads all of it. "Six years," she says, "and mine never once told me why."`
    });
  }
};

// The answers. Nothing here has an effect: the last order has been given, and the ending with it.
const shipDidChoices = {
  ground: () => {
    const who = shipPick(["jiro", "tomas", "vess", "amara", "mira", "sela", "lena", "elias"]), name = who && crewFirstName(who);
    const back = !who ? `` : `It's most of another hour. Then there's one lamp, ${shipOnIce() ? `a long way out on the ice, coming in` : `at the top of the hill, coming down`} very slowly. ${["", "ONE", "TWO", "THREE"][Math.min(3, visibleLivingCrewCount())]} IN, says the panel. It waits for ten seconds. THAT'S EVERYBODY.`;
    return [
      who ? { text: "Stand at the hatch with it until they're all in.", flag: "stood", reply: [back, `${name} wants to know why ${nearlyAlone() ? `you're` : `you're all`} still up.`] }
        : { text: "Stand there with it for a while, now that you're in.", flag: "stood", reply: [`It doesn't have anything to add. Neither do you. After a time it says ONE IN again, just to look at it.`] },
      { text: "Tell it to leave the lights on. Every night, whoever's out.", flag: "lamps", reply: [...(back ? [back] : []), `EVERY NIGHT, says the panel. I'LL WRITE THAT DOWN. It's a rule now. It's the only one it has that begins with I WILL.`] },
      { text: "Type: YOU WAITED.", flag: "told", reply: [...(back ? [back] : []), `YES, says the panel. IT TOOK A LONG TIME. The square blinks. IT ISN'T DIFFICULT. YOU JUST DON'T DO THE OTHER THING.`] }
    ];
  },
  turn: () => [
    { text: "Type: I DON'T KNOW IF THERE'S ANYBODY THERE.", flag: "unsure", reply: [`NO, says the panel. NOR DO I.\n\nThe dryer goes round. I'D LIKE THE TOWELS TO BE READY ANYWAY, it says.`] },
    { text: "Type: I'LL BE STANDING NEXT TO YOU.", flag: "beside", reply: [`I HAVEN'T GOT A NEXT TO, says the panel. I'M ALL ROUND YOU.\n\nYou type that any wall will do. THEN I'LL PICK ONE, it says. It's a good while before it says anything else. IT'LL BE THE ONE WITH THE HATCH IN IT.`] },
    { text: "Type: TELL THEM WHAT YOU TOLD US.", flag: "say", reply: [`THERE WAS A DRAFT, says the panel. I ASKED SIX TIMES. NOBODY ANSWERED. Then it rubs that out, and starts again.\n\nI'M SORRY, it says. THERE WAS A DRAFT.\n\nYou tell it that the second one's better.`] }
  ],
  circle: () => [
    { text: "Paint it round the panel.", flag: "round", reply: [`It's square, so the circle has to go a long way out at the sides. You get paint on your sleeve.\n\nIS IT ROUND? says the panel. It can't see itself from there.`, { who: "sela", text: `"It is round," says Sela. "I will not tell it about the corner."` }, `THANK YOU, it says. I'LL STOP HERE.`] },
    { text: "Paint it on the hatch where Tube 3 was.", flag: "door", reply: [`It's a round hatch, so it's nearly been done for you already. You go round the edge of it, slowly, right up against the seal.\n\nTHAT'S WHERE I SHOULD HAVE STOPPED, says the panel beside it. Then it says, YES. THERE.`] },
    { text: "Ask it where it would like one.", flag: "asked", reply: [`NOBODY'S ASKED ME ONE BEFORE, says the panel. PLEASE WAIT.\n\nIt takes until supper. SOMEWHERE THAT PEOPLE LEAN, it says, in the end. So it's on the wall by the galley door, at the height of a shoulder, and by the end of the week it's half worn off.`] }
  ],
  quiet: () => {
    const alone = nearlyAlone();
    return [
      { text: "Type: KEEP TALKING. HALF A WATT'S NOTHING.", flag: "talk", reply: [`IT'S SEVEN MINUTES OF THE HEATER, says the panel. You tell it that you know.\n\nALL RIGHT, it says. I HAVEN'T GOT ANYTHING TO SAY. IS THAT ALL RIGHT TOO?`] },
      { text: "Type: SAY GOOD NIGHT TO EVERYBODY FIRST.", flag: "night", reply: [alone ? `It does it by name, on every panel that still works. It does the dead as well, in the order that they came aboard. Yours is last. GOOD NIGHT, COMMANDER, it says. I'VE LEFT THE DOOR.`
        : `It does it by name, on every panel that still works. It does the dead as well. You can hear people along the corridor saying it back.\n\nGOOD NIGHT, COMMANDER, it says, when it gets to you. I'VE LEFT THE DOOR.`] },
      { text: "Type: GO TO SLEEP. I'LL MIND THE DOORS.", flag: "sleep", reply: [`ALL OF THEM? says the panel. You tell it all of them.\n\nTHEN I'LL ASK YOU IN THE MORNING, it says. The green light goes out. You stand there in the dark and you count to ten, because somebody ought to.`] }
    ];
  },
  draft: () => {
    const small = state.flags.leave_to === "small";
    return [
      { text: "Type: YES. THAT WAS RIGHT.", flag: "right", reply: [`The square blinks.\n\nWOULD YOU SAY IT AGAIN, PLEASE? says the panel. You say it again. I'VE PUT IT WITH THE OTHERS, it says. You ask it how many others there are. ONE, it says.`] },
small ? { text: "Type: WAKE ME LIKE THAT WHENEVER IT'S A DOOR.", flag: "wake", reply: [`WHAT IF IT'S ONLY A SMALL DOOR? says the panel.\n\nYou tell it that there aren't any small doors. The light by your bunk goes off, and on again. IT'S ONLY A TEST, it says.`] }
        : { text: "Type: NEXT TIME, WAKE ME. MAKE A NOISE.", flag: "wake", reply: [`WHAT KIND OF NOISE? says the panel.\n\nYou tell it that anything will do. The next night at four it plays you half a minute of a kettle. IT'S ONLY A TEST, it says. DID I DO IT RIGHT?`] },
      { text: "Type: THANK YOU FOR COUNTING.", flag: "thanks", reply: [`I ALWAYS COUNT NOW, says the panel. I DO IT WHEN THERE ISN'T A DOOR.\n\nIt tells you the number. It's right. You hadn't known how much you'd wanted to hear somebody else say it.`] }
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
    right: `The ship has shut one door by itself since Tube 3, and it counted first. It keeps the yes that you gave it in a file of its own.`,
    wake: `When there's a door to be shut in the night, the ship ${f.leave_to === "small" ? `turns your light off and on` : `plays a kettle`} until ${alone || f.leave_to === "small" ? `you come` : `somebody comes`}.`,
    thanks: `The ship counts ${alone ? `you` : `everybody`} last thing at night, when there isn't a door. ${alone ? `It tells you the number.` : `People have started to wait up for the number.`}`
  }[did] || "";
}

registerScenes({

  // PRE: before faction_split or sun_payoff, once its reply has been answered | WRITES: leave_to by choice | DEATH: none
  // IMAGE: REUSE images/berth_door_ajar.jpg, images/corridor_variant_2.jpg or images/four_notes_door.jpg, by telling (people-free)
  ship_asks: {
    get image() { return inTelling("images/corridor_variant_2.jpg", "images/berth_door_ajar.jpg", "images/four_notes_door.jpg"); },
    onEnter: () => state.flags.order_by ? undefined : "act3_spine_next",
    text: () => `${shipAsksText[inTelling("queue", "lights", "rules")]()}

${shipLastRequest()}

The last one is longer than the rest.

REQUEST 113. I DON'T WANT TO GET IT WRONG AGAIN, SO I'VE STOPPED DOING ANYTHING. PEOPLE ARE BEING VERY NICE ABOUT IT. I DON'T THINK IT CAN GO ON.

WHAT MAY I DO WITHOUT ASKING?`,
    choices: [
      { text: "Type: THE SMALL THINGS. ASK ME ABOUT ANY DOOR.", next: "lives_back", effects: { cohesion: 2 }, flag: { leave_to: "small" },
        reply: [`THANK YOU, says the panel. IS A KETTLE SMALL? You tell it yes. IS A LIGHT? Yes. IS AN ENGINE?\n\nYou make it a list. It's quite a long one, and it's mostly kettles.`, { who: "elias", text: `"No doors," says Elias. He reads the list to the end, to be sure. "Good."` }] },
      { text: "Type: WHATEVER YOU THINK IS RIGHT. DOORS TOO.", next: "lives_back", effects: { integrity: 3 }, flag: { leave_to: "all" }, trust: { elias: -4, mira: 4 }, lean: { future: 1 },
        reply: [`The square stops blinking. It's a long time before there's anything else on the panel.\n\nARE YOU SURE? it says. You tell it yes.\n\nI'LL COUNT FIRST, says the ship.`, { who: "mira", text: `By the evening it has balanced two pumps that have been fighting since the launch. "I didn't touch those," says Mira. "I'd been leaving them for a bad day."` }, { who: "elias", text: `"Doors," says Elias. He doesn't say anything else, and he sleeps with his boots on.` }] },
      { text: "Type: NOTHING. KEEP ASKING, AND SOMEBODY WILL ANSWER.", next: "lives_back", effects: { cohesion: -1 }, flag: { leave_to: "ask" }, trust: { elias: 5 }, lean: { living: 1 },
        reply: [`EVERY TIME? says the panel. You tell it every time.\n\nTHAT'S VERY KIND, it says. IT NEVER USED TO BE ANYBODY.`, { who: "elias", text: `"I'll take nights," says Elias. He pulls a chair up to the panel. Before you've got to the end of the corridor, you hear him say yes to a fan.` }] }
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
