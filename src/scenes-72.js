// Sunsplitter — scenes-72.js
// SUN-DAWNBREAK-01 (L-066): two hours aboard Vess's ship, before it is cut loose.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: dawn_hatch, dawn_box, dawn_door, dawn_room, dawn_loose
// SPINE: one more first word in vess_boarding comes here, and every way out goes on to vess_offer. The other three
//   answers reach vess_offer exactly as before.
// WHY: she spent six years alone on that ship, and nobody, the player included, ever saw it.
// PRECONDITIONS: Vess living and aboard; checked again on every entry.
// STATE WRITES: flags dawn_box ("filed" | "answered" | "kept"), dawn_door ("left" | "measured" | "carried" | "waited"),
//   dawn_end ("hand" | "stripped" | "relieved"); declared supplies, integrity and cohesion; trust and affinity.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: the Dawnbreak dead are read out by Vess, one fact each. They are never
//   named or counted on screen, never speak and are never seen.
// CANON: she is twenty-two and has been her own captain since sixteen (CHARACTER_BIBLE §8); mother and pilot are the
//   two of her dead that the bible gives. Nothing here says what happened to the ship.
// IMAGE: REUSE corridor_variant_2.jpg, abandoned_sealed.jpg, art_r2_empty_berths.jpg, debris_field_3.jpg (all
//   people-free) and vess.jpg. Wanted: Vess against the inside of a door with pencil marks on it.
// CHRONOLOGY: VC-08, between docking and her offer, inside the first full watch.
// ═════════════════════════════════════════════════════════════════

// The endings. Text only; one line for the door, one for the box.
function dawnEndingLine() {
  const f = state.flags, lines = [], vess = isAlive("vess"), more = ["standing", "dead", "first"].includes(f.dawn_late); // then the line after it says who was added
  const door = {
    measured: vess ? `Vess is four inches taller than the last time anybody checked. She has told everyone, one at a time, as a status report.`
      : `Somewhere behind you there is a door with a pencil line on it, and a date. You drew it. Vess was standing up very straight.`,
    carried: vess ? `There is a door leaning on the wall by berth fourteen that doesn't open on anything. It has pencil marks on it.${more ? "" : " There is one more than there used to be."}`
      : `There is a door in the stores that doesn't open on anything. It has pencil marks on it.${more ? "" : " Nobody has added one."}`,
    waited: vess ? `Vess has a gray jumper that is short in the arms. Mending has been offered. She likes it short in the arms.`
      : `There is a gray jumper, short in the arms, folded on a bunk that nobody else has asked for.`
  }[f.dawn_door];
  if (door) lines.push(door);
  if (dawnLaterLine()) lines.push(dawnLaterLine()); // SUN-BRANCHES-LATER-01
  else if (f.dawn_box === "kept") lines.push(`There is a complaints box on the wall by the galley. Every one gets an answer. The latest says that the soup is the same.`);
  return lines.join(" ");
}

registerScenes({

  // PRE: vess_boarding, the fourth answer | WRITES: none | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  dawn_hatch: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: () => {
      let t = isAlive("mira") ? `Vess's old ship is called Dawnbreak. It's clamped to the side of yours, and it can't stay there.

"The collar will hold it for two hours," Mira says. "Then it comes off, whatever is still in it. I wouldn't go to sleep in there."`
        : `Vess's old ship is called Dawnbreak. It's clamped to the side of yours. The collar will hold it for two hours. Then it has to come off, whatever is still in it.`;
      t += `

You've come aboard for the relay core. Vess goes first. She touches the frame on the way through, twice, and doesn't notice that she has done it.

There isn't much of Dawnbreak. There's one corridor with three rooms off it, and then a bulkhead with a great many welds in it. Past that there is nothing. Down the middle of the deck runs a line of bright metal, about as wide as a boot, where one person has walked up and down.

Vess: Corridor. Galley. Comms. Air's good. Mind the third plate, it's loose.

She says it very fast, like somebody reading a label before it's taken away.

Beside the hatch there's a duty roster, with the same name in every square. At the bottom, once a year, somebody has applied for leave. It has been turned down each time, in the same handwriting.

On the wall there's a box marked COMPLAINTS. After the box there's a door that she walked past without reading it out.`;
      return t;
    },
    choices: [
      { text: "Open the complaints box.", next: "dawn_box", flag: { said_dawn: "box" } },
      { text: "Ask about the door.", next: "dawn_door", flag: { said_dawn: "door" } },
      { text: "Leave both alone. Help Vess get the core out.", next: "dawn_loose", flag: { said_dawn: "left" }, trust: { vess: 2 },
        reply: [{ who: "vess", text: `"Confirmed," says Vess, at once. The relay core is the size of a kettle, and she won't let you carry it. She lets you carry the cable.` }] }
    ]
  },

  // PRE: dawn_hatch | WRITES: dawn_box by choice | DEATH: none
  // IMAGE: REUSE images/vess.jpg
  dawn_box: {
    image: "images/vess.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: `You open the box. All the complaints are in Vess's writing, and so are all the answers.

"Two hundred and six," says Vess. "All answered. It's policy."

You take out a handful. They're on the backs of ration labels.

Number fourteen says the soup is the same. The answer is "Noted."

Number sixty-one says there is nobody to play cards with. The answer is "See 14."

Number ninety says the captain is unfair about leave. The answer is "The captain has been spoken to."

Number one hundred and eighteen says: "I would like somebody to tell me off." There isn't an answer on that one.

"I was coming back to that," says Vess.`,
    choices: [
      { text: "Take the pen and answer it. \"You left the galley light on.\"", next: "dawn_door", flag: { dawn_box: "answered" }, affinity: { vess: 5 }, trust: { vess: 3 },
        reply: [{ who: "vess", text: `Vess reads it. She looks down the corridor. She did leave it on. She goes all the way back and switches it off, and stands there in the dark with her hand on the switch. "Thank you," she says.` }] },
      { text: "File number two hundred and seven. \"The captain never takes a day off.\"", next: "dawn_door", flag: { dawn_box: "filed" }, affinity: { vess: 4 }, trust: { vess: 4 },
        reply: [{ who: "vess", text: `She takes the pen off you and thinks about it, for about as long as the policy allows. Then she writes "Upheld," and the time.` }] },
      { text: "Take the box off the wall. \"We'll want this.\"", next: "dawn_door", effects: { cohesion: 1 }, flag: { dawn_box: "kept" }, affinity: { vess: 4 },
        reply: [{ who: "vess", text: `"You get complaints?" says Vess. You tell her she'll have to empty it twice a day. She holds it against her chest with both arms, all the way back down the corridor.` }] }
    ]
  },

  // PRE: dawn_hatch or dawn_box | WRITES: dawn_door "left" by choice | DEATH: none
  // IMAGE: REUSE images/abandoned_sealed.jpg (people-free)
  dawn_door: {
    image: "images/abandoned_sealed.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: `The label on the door says PRESSURE FAULT. DO NOT OPEN. There is a gauge beside it. The gauge is normal. There's a clean ring on the glass, where a thumb has been wiping it.

Vess sees you look at the gauge.

"It's a good gauge," she says. And then, much too quickly, "It was my mother's cabin. It isn't a pressure fault. I had to log it as something."

You ask her how long it has been shut.

"Six years," says Vess. "I say good night to it. That's not in the log."`,
    choices: [
      { text: "\"Open it. I'll be right behind you.\"", next: "dawn_room", trust: { vess: 3 } },
      { text: "\"It's a good label. Leave it shut.\"", next: "dawn_loose", flag: { dawn_door: "left" }, trust: { vess: 5 }, affinity: { vess: 3 },
        reply: [{ who: "vess", text: `Vess nods several times. Then she peels the label off, all in one piece, and folds it, and puts it in her pocket. "Fault cleared," she says. She puts her palm flat on the door for a second. It isn't to check anything.` }] }
    ]
  },

  // PRE: dawn_door | WRITES: dawn_door by choice | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  dawn_room: {
    image: "images/art_r2_empty_berths.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: `It's a small room. The bunk hasn't been made. There is a gray jumper over the back of the chair, and a cup.

Vess breathes in, and waits, and then breathes in again to be sure. "Nothing," she says. "I thought there'd be something." She doesn't seem to know where to stand.

You shut the door behind you, to give her a wall. That is how you find the marks. They go up the inside of it in pencil, each with a date. The lowest is about level with your knee, and says "assisted." The highest one says "Vess, 16. STAND UP STRAIGHT."

She looks at that for a long time.

Then she turns round, and puts her heels against the door, and stands up straight. She looks right in front of her. She doesn't ask.`,
    choices: [
      { text: "Find the pencil.", next: "dawn_loose", flag: { dawn_door: "measured" }, affinity: { vess: 8 }, trust: { vess: 4 },
        reply: [`You lay the pencil flat on the top of her head and draw the line. You write "Vess, 22" beside it, and the date. She turns round to look.`, { who: "vess", text: `"Negative," says Vess. "Say again." You measure it again. It's four inches. "Four," she says. "Nobody said." Her voice goes in the middle of it.` }] },
      { text: "Knock out the hinge pins. The door is coming with you.", next: "dawn_loose", effects: { cohesion: 1 }, flag: { dawn_door: "carried" }, affinity: { vess: 6 }, trust: { vess: 5 },
        reply: [{ who: "vess", text: `There are two pins, and she has them out before you've found the second one. She takes the bottom end. "Doors aren't on the salvage list," says Vess, walking backward. "I wrote the salvage list." She thinks about that as far as the hatch. "Amended."` }] },
      { text: "Give her the room. Wait in the corridor.", next: "dawn_loose", flag: { dawn_door: "waited" }, affinity: { vess: 4 }, trust: { vess: 8 },
        reply: [`She is in there for eleven minutes. You hear her say something, and leave a gap, and say something else.`, { who: "vess", text: `When she comes out, she is wearing the jumper. It's short in the arms. "Status," she says, and doesn't finish it, and walks ahead of you to the collar.` }] }
    ]
  },

  // PRE: any of the four above | WRITES: dawn_end by choice; declared supplies and integrity | DEATH: none
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  dawn_loose: {
    image: "images/debris_field_3.jpg",
    onEnter: () => { if (!isAlive("vess")) return "act3_spine_next"; },
    text: () => {
      const seen = ["measured", "carried", "waited"].includes(state.flags.dawn_door);
      return `It's one lever, on the ship's side of the collar. There's a plate over it that says RELEASE. MASTER'S ORDER ONLY.

Vess has her hand on it, and nothing is happening.

"I've drilled this," she says. "Every year. I'm fast." She looks through the hatch, at the line down the middle of the deck. "In the drill I'm on the other side."

She does the names first. She has them by heart, in order of loss, and she gives each one a single fact, because that is how it's done. One of them couldn't whistle. One of them took sugar. One owed her a pencil. The pilot cheated at dice, and was so bad at it that they let him.

"My mother," says Vess. ${seen ? `She waits, and it comes. "Stand up straight," she says.` : `She waits, and nothing comes. "I'll file that one later," she says.`}

It is quiet in the collar. Her hand is still on the lever.`;
    },
    choices: [
      { text: "Put your hand over hers.", next: "vess_offer", effects: { cohesion: 2 }, flag: { dawn_end: "hand" }, affinity: { vess: 6 }, trust: { vess: 3 },
        reply: [`It goes down easily. There's a bump, and then a gap, and then the gap is wider. It turns a little as it goes, so that you see all of it.`, { who: "vess", text: `"Dawnbreak is clear of the collar," says Vess, and gives the time. "Crew of—" She stops there. After a while she says, "Clear."` }] },
      { text: "\"I relieve you, Captain.\" Say it properly.", next: "vess_offer", flag: { dawn_end: "relieved" }, affinity: { vess: 3 }, trust: { vess: 9 },
        reply: [{ who: "vess", text: `"I stand relieved," says Vess. It comes out at once, the way everything does with her. Then it catches up with her, and she has to hold on to the plate. "Say again?" she says. You say it again. She gives you the lever.` }] },
      { text: "\"Not yet. What's on the salvage list?\" Strip it first.", next: "vess_offer", effects: { supplies: 7, integrity: 1 }, flag: { dawn_end: "stripped" }, trust: { vess: 4 },
        reply: [{ who: "vess", text: `"Filters. Cells. Forty meters of good wire," says Vess, without taking a breath, and she is through the hatch before you are. It takes the whole of the two hours. When the lever goes down there's nothing left in there but paint. "That's a clean handover," she says. She sounds almost pleased. "She'd have wanted to be used."` }] }
    ]
  }
});
