// Sunsplitter — scenes-77.js
// SUN-BRANCHES-LATER-01 (L-066): the tug and Dawnbreak come back later, according to what was done there.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: later_back, tug_row, tug_radio, tug_trunks, tug_tape, dawn_slips, dawn_marks, dawn_hum, dawn_leave
// SPINE: laterHandoff(id) runs in showScene after livesHandoff. When a branch owes the run a scene, that scene
//   plays first and later_back sends the run on to the one it stood in front of. The scenes of src/scenes-78.js
//   use the same hand-off. A run owes at most one scene for each branch it took.
// WHY: the branches of L-066 paid out on the spot and then only in the last pages.
// PRECONDITIONS: LATER_SCENES[id].due(next) and eventOrderDrawn("act1"), so an older save plays as it was written.
// STATE WRITES: flags later_next (where the run was going; cleared by later_back), tug_end ("planted" | "kept" |
//   "sent" | "confirmed" | "pulled" | "owned" | "opened" | "shelved" | "given" | "shown" | "wiped" | "named"),
//   dawn_late ("signed" | "upheld" | "nine" | "standing" | "dead" | "first" | "watch" | "vault" | "out" | "leave" |
//   "together" | "refused"); declared supplies, integrity and cohesion; trust and affinity. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive; the Dawnbreak scenes need Vess. The two
//   from the tug are never named on screen and never speak: their sender and their luggage do.
// IMAGE: REUSE of people-free plates, and vess.jpg. Wanted: a cabin trunk on a freight sled; a door with pencil marks.
// CHRONOLOGY: the tug's scenes at the vault face (after day nineteen); Dawnbreak's after the crisis (VC-10).
// ═════════════════════════════════════════════════════════════════

const TUG_LATER = { berthed: "tug_row", stripped: "tug_radio", answered: "tug_trunks", shut: "tug_tape" };

// What is owed for Dawnbreak: the box if it came along, then the door, then the parts, then her leave.
function dawnLater() {
  const f = state.flags;
  return f.dawn_box === "kept" ? "dawn_slips" : f.dawn_door === "carried" ? "dawn_marks" : f.dawn_end === "stripped" ? "dawn_hum" : "dawn_leave";
}
const quietAfterCrisis = id => ["aftermath_seal", "offshift_open"].includes(id)
  || id === "faction_split" && state.crisisPath != null && !!state.flags.junctionChoice && !fileDue();

// The two disasters that something brought home from a branch can answer. Offered in act3_lethal_elias_order and
// act3_lethal_mira_board, where every other way out costs the stores, the hull or the person.
function wireAboard() { return state.flags.dawn_end === "stripped" && isAlive("vess") && isAlive("elias"); }
function dawnWireOrder() {
  return {
    text: "Send Vess for the wire off Dawnbreak. Turn the handle from out here.", next: "act3_lethal_mira_board", effects: { integrity: -2, supplies: -2 },
    requires: { integrity: { min: 12 }, supplies: { min: 2 } }, aliveAll: ["elias", "vess"], affinity: { vess: 3 }, trust: { elias: 4, vess: 3 },
    reply: [
      { who: "vess", text: `"Forty meters," says Vess, out of breath, with the coil over her shoulder. "You need thirty-one. I measured it on the way."` },
      `Elias goes in, ties it on, and comes out again, inside the time. Then everybody who can reach the wire pulls. It cuts through two pairs of gloves. The dog goes home, and the gauge goes flat.`,
      { who: "elias", text: `Elias looks along the row of people sitting on the deck. "That was going to be me," he says. He coils up what's left of the wire, very neatly, and gives it back to Vess with both hands.` }
    ]
  };
}
function tugTanksAboard() { return state.flags.tug === "stripped" && isAlive("mira"); }
function tugTanksOrder(next) {
  return {
    text: "Use the tanks off the tug. Bleed them into the bay by hand.", next, effects: { integrity: -2, supplies: -3 },
    requires: { integrity: { min: 12 }, supplies: { min: 3 } }, alive: "mira", trust: { mira: 4 },
    reply: [
      { who: "mira", text: `"They are rated for four hours," says Mira. "Two people got a week out of them. I would like to know how." She finds out. It's written on the side of the second tank, in pencil, in tenths of a turn.` },
      `You do it the way it says there, in shifts, a tenth of a turn at a time. The heat climbs more slowly, and then it doesn't climb. The contactor lets go with a crack that everybody hears.`,
      { who: "mira", text: `Mira copies the numbers off the tank into the ship's log. Where it asks for the engineer she writes "Two", and leaves it at that.` }
    ]
  };
}

const LATER_SCENES = {};
for (const [tug, scene] of Object.entries(TUG_LATER)) {
  LATER_SCENES[scene] = { due: id => ["act3_vault_face", "hold_bolts"].includes(id) && state.flags.tug === tug && !state.flags.tug_end };
}
for (const scene of ["dawn_slips", "dawn_marks", "dawn_hum", "dawn_leave"]) {
  LATER_SCENES[scene] = { due: id => quietAfterCrisis(id) && !!state.flags.dawn_end && !state.flags.dawn_late && isAlive("vess") && dawnLater() === scene };
}

// Where a hand-off really goes. Called by showScene for every scene that is walked into, never on a resume.
function laterHandoff(id) {
  if (!eventOrderDrawn("act1") || !scenes[id] || LATER_SCENES[id] || LIVES_BEATS[id]) return id;
  const owed = Object.keys(LATER_SCENES).find(key => LATER_SCENES[key].due(id));
  if (!owed) return id;
  state.flags.later_next = id;
  return owed;
}

// The endings. Text only; tugEndingLine and dawnEndingLine in src/scenes-70.js and 72 put these in.
function tugLaterLine(title) {
  const f = state.flags, tree = !!f.tug_tree;
  if (f.tug_end === "planted") return !tree ? `There is a bed in hydroponics with two names on it. Things do well there.`
    : title === "Landfall" ? `The lemon tree stands inside the open hatch, in a cubic meter of its own soil. What is in the soil has come all the way too. It has fourteen leaves, and since Tuesday there is a fifteenth.`
    : `The lemon tree is out of its boot. It has the bed at the end of hydroponics, with two names on it, and it has put out a fifteenth leaf.`;
  return {
    kept: `Berths thirty-one and thirty-two still have a curtain across them. People lower their voices in row C, and then say good night.`,
    sent: `Two people from hydroponics are a little way ahead of you, side by side, facing the way you were going.`,
    confirmed: `The lights over berths thirty-one and thirty-two are on. Nobody has worked out how to switch them off, and nobody is trying.`,
    pulled: `There is a sender in the stores with its battery out. The battery is in something else now.`,
    owned: `Everybody aboard knows what you found on the tug, and what you took. You told them yourself, over every speaker on the ship.`,
    opened: `There are two pans in the galley, exactly the same. They are the good ones.`,
    shelved: `The inventory system still has two passengers marked as arrived, with luggage.`,
    given: isAlive("amara") ? `Two pans hang in hydroponics, exactly the same. Amara cooks in one of them and keeps the other one clean.` : `Two pans hang in hydroponics, exactly the same. Nobody has moved them.`,
    shown: `Nobody on this ship wastes fuel. You showed them where some of it came from.`,
    wiped: `There are eleven minutes missing from the loading arm's log. Somebody knows, and it isn't only you.`,
    named: `There are two cards on the pillows of berths thirty-one and thirty-two, and the beds are aired once a week.`
  }[f.tug_end] || "";
}
function dawnLaterLine() {
  const vess = isAlive("vess");
  return {
    signed: `People still knock at 0340. It is still mostly about the soup.`,
    upheld: `One slip is pinned to the outside of the complaints box. It says "What if the Commander is wrong?", and under that, in your writing, "Upheld."`,
    nine: `You have sat down for every meal since Vess gave you your envelope.`,
    standing: `Your mark is on that door too, between two of theirs. It says that you were mostly standing up straight.`,
    dead: `The dead are on that door with everyone else, each at their own height.`,
    first: `Near the bottom of that door, about level with your knee, there is a line with no name on it yet.`,
    watch: vess ? `You relieve Vess at 0600 every morning. It takes nine words. Neither of you has missed one.` : `At 0600 every morning you still say the nine words that you used to say to Vess.`,
    vault: `The vault hums. It is the sound that Vess grew up with, and there are a good many people in there who will grow up with it too.`,
    out: vess ? `Vess sleeps through the night now, in a ship that sounds like nothing she knows.` : `Dawnbreak's filters are still in their crate, wrapped in a blanket.`,
    leave: vess ? `Vess has five days of leave owing. She is saving them up. She tells people what for, and it is different each time.` : `There is a leave form on your console with five days still owing.`,
    together: `There is a page in Dawnbreak's log for the day that you and Vess did nothing. It is very detailed.`,
    refused: vess ? `Vess puts in for leave once a year. She has started to enjoy the handwriting.` : `There is a leave form in the files, refused, in your handwriting.`
  }[state.flags.dawn_late] || "";
}

registerScenes({

  // Where every one of these scenes ends: on to the one it stood in front of.
  // PRE: later_next set by laterHandoff | WRITES: clears later_next | DEATH: none | IMAGE: never rendered
  later_back: {
    onEnter: () => {
      const next = state.flags.later_next;
      delete state.flags.later_next;
      return next && scenes[next] && next !== "later_back" ? next : "act3_spine_next";
    },
    text: `The watch goes on.`,
    choices: [{ text: "Go on.", next: "act3_spine_next" }]
  },

  // PRE: tug "berthed", at the vault face | WRITES: tug_end by choice; tug_tree stays as it was | DEATH: none
  // IMAGE: REUSE images/art_r2_empty_berths.jpg (people-free)
  tug_row: {
    image: "images/art_r2_empty_berths.jpg",
    text: () => {
      let t = `Berths thirty-one and thirty-two are the coldest beds on the ship. They have to be. Twice a day somebody goes in to see that they still are.

It means that nobody else can sleep in row C. There are eleven other bunks in it, on what used to be the warm side, and they have been empty since you brought the two of them home from the tug.

Except for thirty-three.`;
      if (isAlive("tomas")) t += ` Tomas has been sleeping in thirty-three, in his coat and two hats. "They'd come all that way with only each other," he says. "I thought there should be somebody next door."`;
      else if (isAlive("jiro")) t += ` Jiro has been sleeping in thirty-three, in his coat and two hats. "I had nineteen days behind a wall with nobody on the other side," he says. "This is the better arrangement. It is also four degrees."`;
      else t += ` Somebody has been sleeping in thirty-three, in a coat. The blanket is still warm. Nobody will say who it was.`;
      if (isAlive("amara")) t += `\n\nAmara is standing in the hatch with soil to her elbows. "I want to plant them," she says.

She lets you look at her for as long as you need to.

"They were growers. They'd have a right laugh at this, the pair of them, laid out like fish. I've a bed at the end lying empty. It's the best soil I have. I've been saving it, and I never knew for what."`;
      else t += `\n\nOn the pillow of thirty-one there is a page out of the growing manual. The heading is SOIL, IMPROVEMENT OF. Somebody has underlined four words in pencil: anything once alive will.`;
      if (isAlive("sela")) t += `\n\n"They asked for a berth," says Sela. "I have been thinking about the word. It is also what one gives a ship, when it has finished."`;
      return t;
    },
    get choices() {
      const amara = isAlive("amara"), tree = !!state.flags.tug_tree;
      return [
        { text: tree ? "Plant them. The lemon tree goes in with them." : "Plant them.", next: "later_back", effects: { supplies: 3, cohesion: 3 }, flag: { tug_end: "planted" }, lean: { living: 1 }, affinity: { amara: 5 }, trust: { tomas: 4 },
          reply: [`It takes a whole rest day, because everyone turns up, and there is only one spade. The rest of them bring spoons.${tree ? ` The tree goes in last. Without the boot it looks very small, and quite certain.` : ``}`,
            ...(amara ? [{ who: "amara", text: `"Give it till spring," says Amara. There isn't a spring. She goes and puts one on the rota.` }] : [])] },
        { text: "Leave them where they are. Those are the berths they asked for.", next: "later_back", effects: { cohesion: 2 }, flag: { tug_end: "kept" }, trust: { elias: 5, sela: 3 },
          reply: [`You hang a curtain across the two of them, so that people can use the rest of the row.`, { who: "elias", text: `"Thirty-three's taken," says Elias, "and thirty-four." He has brought his own blanket. He says that it's for the draft.` }] },
        { text: "Let them go. Side by side, facing the way we're going.", next: "later_back", effects: { integrity: 2 }, flag: { tug_end: "sent" }, trust: { mira: 3, jiro: 3 },
          reply: [`They leave from the aft lock with the thermal blanket round them both. You give them a push, a small one, in the right direction. They'll keep that speed for ever, and you will not, so in the end they will get there first.`, `By evening the heat is back on in row C.`] }
      ];
    }
  },

  // PRE: tug "stripped", at the vault face | WRITES: tug_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (empty corridor)
  tug_radio: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      let t = `At ten past three in the morning every speaker on the ship clicks, and a flat recorded voice reads out a crew number. Then it says: deck two. Row C. Berths thirty-one and thirty-two.

It says it again. Then it stops, and leaves a gap for an answer.

You took the sender off the tug because it had a good battery.`;
      t += isAlive("mira") ? ` Mira fitted it to the address system as the spare. "The main unit failed at 0309," she says. She is in the corridor in her socks. "The spare came on. That is what a spare is for." She looks at the speaker. "I did not think to ask what it was going to say."`
        : ` Somebody fitted it to the address system as the spare. Tonight the main unit failed, and the spare came on, as a spare should. Nobody had thought to ask what it was going to say.`;
      t += `

The ship believes it. The ship thinks that somebody is outside, asking to come in, and it is holding the channel open for them until they get a reply.

Hatches are opening all down the row. ${isAlive("lena") && state.flags.tug_with !== "lena" ? `"Who is that?" says Lena.` : `"Who is that?" somebody says.`} Only two people went across to that tug, and you are one of them. What you told the others about was the tanks.${isAlive("elias") && state.flags.tug_with !== "elias" ? `

Elias is standing in his own hatch with his boots on. He heard it over the radio at the time. He struck those two off the list himself, and he has known their names for longer than you have. He doesn't answer the question. He looks along the row at you, to see if you're going to.` : ``}

The speakers click. It asks again.`;
      return t;
    },
    choices: [
      { text: "Answer it. \"Confirmed. Come aboard.\"", next: "later_back", effects: { cohesion: 3, integrity: -1 }, flag: { tug_end: "confirmed" }, lean: { living: 1 },
        reply: [`The ship opens the outer door on deck two. It waits there for the regulation ninety seconds, with the light on, and then it closes the door again, gently. In row C the lamps come on over two empty bunks.`, `"Welcome aboard," says the ship. It hasn't said that to anybody since the first day.`] },
      { text: "Pull the battery.", next: "later_back", effects: { integrity: 1, cohesion: -2 }, flag: { tug_end: "pulled" }, trust: { sela: -3 },
        reply: `It stops in the middle of a number. People stand there for a while longer. Then they go back to bed, one after another, and each of them closes the hatch as if there were somebody asleep on the other side of it.` },
      { text: "Get on the speakers yourself. Tell them what you found there, and what you took.", next: "later_back", effects: { cohesion: 2 }, flag: { tug_end: "owned" }, trust: { lena: 4, amara: 5, tomas: 3 },
        reply: [`You have four minutes before it comes round again. You leave out only their names. You say the blanket, and the tanks, and the webbing.`, `When it asks the next time, somebody at the far end of the row says, "Confirmed." Then somebody else does. It takes the ship a moment to count them all.`] }
    ]
  },

  // PRE: tug "answered", at the vault face | WRITES: tug_end by choice | DEATH: none
  // IMAGE: REUSE images/debris_field_2.jpg (people-free)
  tug_trunks: {
    image: "images/debris_field_2.jpg",
    text: () => {
      let t = `Something has been following the ship for nine days. It has a lamp on the front, and it is about the size of a door.`;
      if (isAlive("elias")) t += ` Elias has been following it back, through a gunsight, in shifts.`;
      t += `

It is a freight sled. They used to send them up from the pad with the bags on, the night before, so that your things would be in your cabin when you got there. This one was sent up and never told where to go. It has been waiting out here all this time for somebody to say so.

Then you set a dead tug to say "Confirmed. Come aboard", over and over, on the pad channel. The sled heard it. The sled thought that it was meant.

It comes into the lock by itself and settles, and puts out its lamp. There are two cabin trunks on it, held down with yellow webbing. There's a label on each one. Deck two. Row C. Thirty-one. Thirty-two.`;
      t += isAlive("sela") ? `\n\n"Their luggage arrived," says Sela. She sounds as if she would like someone to tell her what the feeling is called.` : `\n\nNobody says anything. Somebody bends down and wipes the frost off one of the labels.`;
      return t;
    },
    get choices() {
      const opts = [
        { text: "Open them. They won't mind, and we're short of everything.", next: "later_back", effects: { supplies: 7 }, flag: { tug_end: "opened" }, lean: { future: 1 },
          reply: [`There are eleven jars of seed wrapped up in socks. There's good wool, and a swimsuit, and a tin of tea. Everything is useful, and has been packed by somebody who knew what it weighed.`,
            `At the bottom of the first trunk there is a frying pan. At the bottom of the second trunk there is the same frying pan. Neither of them had told the other.`] },
        { text: "Put them at the ends of thirty-one and thirty-two. Leave them shut.", next: "later_back", effects: { cohesion: 4 }, flag: { tug_end: "shelved" }, trust: { sela: 5, tomas: 3 },
          reply: [`You read the labels to the inventory system. It thinks about it. TWO PASSENGERS ARRIVED, it says. LUGGAGE COMPLETE. HAVE A PLEASANT VOYAGE.`] }
      ];
      if (isAlive("amara")) opts.push({ text: "Send for Amara. They were hers.", next: "later_back", effects: { supplies: 3 }, flag: { tug_end: "given" }, alive: "amara", affinity: { amara: 8 }, trust: { amara: 4 },
        reply: [{ who: "amara", text: `She takes the trunks into hydroponics and shuts the door. In the morning there are eleven kinds of seed in water, and two frying pans hanging on the wall. They're the same frying pan. "They'd each packed it for a surprise," says Amara. "Forty kilos allowed, and the two eejits." She is laughing. Then she sits down on the edge of a bed, and you sit down next to her.` }] });
      return opts;
    }
  },

  // PRE: tug "shut", at the vault face | WRITES: tug_end by choice | DEATH: none
  // IMAGE: REUSE images/observation_bridge_alt_2.jpg (people-free)
  tug_tape: {
    image: "images/observation_bridge_alt_2.jpg",
    text: () => {
      const who = ["mira", "lena", "amara", "elias", "sela"].find(isAlive);
      let t = who === "mira" ? `"There is a camera on the loading arm," Mira says. "It is for insurance claims. I was looking at the elbow bearing." She has put a tablet down in front of you, with the picture stopped. "I have watched it once. I would prefer not to do that again, so please hold it yourself."`
        : `There is a camera on the loading arm. It's there for insurance claims, and nobody has looked at it since launch. ${who ? `${crewFirstName(who)} was looking for something else.` : `You were looking for something else.`} The tablet is on the console in front of you, with the picture stopped.`;
      t += `

It runs for eleven minutes. You see the arm go out to the tug, and take hold of the first tank. Behind it there's the side window of the cabin, about as big as a tray.

There are two people in there, in their seats, with a blanket tucked round them both. They were dead before you ever turned the ship. That isn't what you are being shown.

On the deck between the seats is a work boot, with a suit helmet upside down on top of it like a glass dome. There's an air line taped in at the collar. Inside, under the glass, there's something green. You can count the leaves. It has nine.

In the sixth minute, the arm takes away the tank that the line runs to.

Nothing happens to it. It's a tree. It would have taken a day or so.`;
      if (who === "amara") t += `\n\n"It was a lemon," says Amara. She isn't angry. You wait for it, and she only goes on not being angry.`;
      else if (who) t += `\n\nThe picture stops on the lamp.`;
      return t;
    },
    get choices() {
      return [
        { text: "Show everyone. At supper, all eleven minutes.", next: "later_back", effects: { cohesion: 1 }, flag: { tug_end: "shown" }, trust: { lena: 4, mira: 4, amara: 5, elias: 3 },
          reply: `They watch it to the end. Nobody says anything about the fuel. You can hear the fans going round, and everybody at the table knows what is turning them.` },
        { text: "Wipe it. It can't help anybody now.", next: "later_back", effects: { integrity: 1 }, flag: { tug_end: "wiped" }, trust: { mira: -6, lena: -4, amara: -4 },
          reply: `It asks whether you are sure. It asks twice, because it's an insurance record. Whoever left the tablet there doesn't come back for it.` },
        { text: "Find out which berths they were asking for. Make up the beds.", next: "later_back", effects: { cohesion: 2 }, flag: { tug_end: "named" }, trust: { sela: 5, amara: 4 },
          reply: [`It isn't difficult. The numbers in the signal were never a star. They were deck two, row C, thirty-one and thirty-two, and it takes you a minute and a half to work it out.`, `You put clean sheets on, and a card on each pillow. You write the names on the cards. You sit there for a while afterward, on thirty-three.`] }
      ];
    }
  },

  // PRE: dawn_box "kept", Vess living, after the crisis | WRITES: dawn_late by choice | DEATH: none
  // IMAGE: REUSE images/vess.jpg
  dawn_slips: {
    image: "images/vess.jpg",
    onEnter: () => { if (!isAlive("vess")) return "later_back"; },
    text: () => {
      let t = `The complaints box from Dawnbreak is on the wall by the galley. Vess empties it twice a day. Today she has brought it to you, and she's standing up very straight.

"Status," she says. "Soup, fourteen. Noted. The step on the aft ladder, three. Upheld. Somebody hums on deck two, one. Somebody has stopped humming on deck two, one." She turns over a slip. "One says 'I miss my sister.' I didn't know what to do with that, so I put 'See me.' Nobody's come. I've left the light on."

She takes out an envelope. "These are the ones about you. There are nine. You can have them, or I can file them."

Then she puts down three more slips, one beside another, and doesn't let go of the last.

"I can't answer these. It's policy that they all get an answer."

They all say the same thing. What happens to us if the Commander is wrong?

They're in three different hands.`;
      return t;
    },
    choices: [
      { text: "Write: \"Come and tell me. Any hour.\" Sign it.", next: "later_back", effects: { cohesion: 4 }, flag: { dawn_late: "signed" }, trust: { vess: 4 },
        reply: [`The first knock comes at 0340. It's about the soup. You sit up for an hour and a half over the soup.`, `At the hatch, on the way out, they say: "The other thing's fine, too." You didn't know until then that there was another thing.`] },
      { text: "Write: \"Upheld.\"", next: "later_back", effects: { cohesion: 2 }, flag: { dawn_late: "upheld" }, affinity: { vess: 4 }, trust: { vess: 4 },
        reply: [{ who: "vess", text: `"You can't uphold that," says Vess. "It's a question." She reads it again. You can see it arrive. "Oh," she says. Then she pins it to the outside of the box, where people will see it, and stands in front of it for a bit.` }] },
      { text: "Ask for your nine.", next: "later_back", effects: { cohesion: 2 }, flag: { dawn_late: "nine" }, affinity: { vess: 6 },
        reply: [`You never sit down. You walk heavily past row D. You say "we" when you mean "you". You never sit down. You check the galley clock as if it were lying. You never, ever sit down.`,
          { who: "vess", text: `The ninth one says thank you. "That's in the wrong box," says Vess. "We haven't got another box." She waits, a bit longer than she needs to. "It's not one of mine. I'd have signed it."` }] }
    ]
  },

  // PRE: dawn_door "carried", Vess living, after the crisis | WRITES: dawn_late by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  dawn_marks: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!isAlive("vess")) return "later_back"; },
    text: () => {
      let t = `The door from Dawnbreak is leaning on the wall by berth fourteen. It doesn't open on anything. For a while people only walked round it. Then somebody asked Vess what the pencil marks were, and she told them, and now there are more.`;
      const marks = {
        elias: `Elias measured himself, alone, with a level. He has signed it as the witness.`,
        mira: `Mira has done hers twice, at the start of a shift and at the end. "You are all shorter in the evening," she has written. "It is the discs. It is not a fault."`,
        amara: `Amara's is an inch too high. She has written "with the hair" next to it.`,
        lena: `Lena let Vess do hers. It's lower than the number on her file. Vess wrote down what it was, and said nothing, and Lena patted her on the arm.`,
        sela: `Sela's has a small yellow sun on the end of it, where the top of a head would be.`,
        tomas: `Tomas says that he has shrunk. He had been looking forward to it. His father did.`,
        jiro: `Jiro's line has an error bar.`
      };
      const lines = Object.keys(marks).filter(isAlive).map(who => marks[who]);
      if (lines.length) t += `\n\n${lines.join("\n\n")}`;
      t += `

Vess is sitting on the floor with her back against the wall, and the pencil behind her ear.

"There's one missing," she says. She doesn't say whose. She gets up, and holds the pencil out flat, at about the right height, and waits.`;
      return t;
    },
    choices: [
      { text: "Put your heels against the door.", next: "later_back", effects: { cohesion: 3 }, flag: { dawn_late: "standing" }, affinity: { vess: 6 },
        reply: [{ who: "vess", text: `"Stand up straight," says Vess, and then nothing for a moment, because of who used to say it. She rests the pencil on the top of your head. You hear it go across. "Commander," she says, writing. "Standing up straight." She takes a step back and looks. "Mostly."` }] },
      { text: "\"There's more than one missing. The medbay has everybody's heights.\"", next: "later_back", effects: { cohesion: 2 }, flag: { dawn_late: "dead" }, trust: { sela: 4, lena: 4, vess: 3 },
        reply: [`It takes an evening. She reads the numbers off the file, and measures up from the deck, and draws each line. There's nobody standing under them.`, { who: "vess", text: `Vess keeps stepping back to look at how tall they were. "I didn't know that about them," she says. "That's a good thing to know."` }] },
      { text: "Kneel down. Draw one near the bottom, and leave the name off.", next: "later_back", effects: { cohesion: 1 }, flag: { dawn_late: "first" }, lean: { future: 1 }, trust: { vess: 5 },
        reply: [{ who: "vess", text: `Vess gets down there with you to see. It's at the height of your knee. She knows that height. She takes the pencil and writes "assisted" next to it, in small letters, and then she looks along the corridor toward the vault. "They'll be a nightmare," she says. She sounds as if she can't wait.` }] }
    ]
  },

  // PRE: dawn_end "stripped", neither box nor door, Vess living, after the crisis | WRITES: dawn_late | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  dawn_hum: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { if (!isAlive("vess")) return "later_back"; },
    text: () => {
      let t = `You find Vess on deck two at four in the morning. She is walking up and down.

She goes twenty-six steps, and turns, and comes twenty-six steps back. It's the length of Dawnbreak's corridor. She walks heel and toe, along a line that isn't there.

"All quiet, Commander," she says. Then she hears herself, and stops.

"It's the filters," says Vess. "They're ours. Hers. You put them in the walls, and the cells, and the wire. I said to. They're good filters." She puts her hand on the bulkhead. "She hums, this ship, she always has, but she used to hum in the wrong place. Now it's right. I wake up and I can hear that I'm the only one aboard, so I get up and stand the watch." She looks at her feet. "I know I'm not. I know it by the time I've got my boots on."`;
      if (isAlive("lena")) t += `\n\nLena has a note about it. It says "Eleven nights. Has not mentioned it. Would like to be asked."`;
      return t;
    },
    choices: [
      { text: "\"Then I'll relieve you at 0600. Every morning. Properly.\"", next: "later_back", effects: { cohesion: 2 }, flag: { dawn_late: "watch" }, affinity: { vess: 6 }, trust: { vess: 6 },
        reply: [`At 0600 you come down in your boots and say the words. She says hers. It's nine words altogether.`, { who: "vess", text: `She goes back to bed, and sleeps until ten. "Nobody's ever turned up before," Vess says, at breakfast. She says it to the porridge.` }] },
      { text: "Move them down to the vault. Something ought to hum to them.", next: "later_back", effects: { integrity: -1, cohesion: 3 }, flag: { dawn_late: "vault" }, lean: { future: 1 }, trust: { vess: 5 },
        reply: [{ who: "vess", text: `It takes the two of you a day. When the last filter goes in, the frost on the nearest rack shivers, and the whole vault takes up the note. Vess stands in the middle of it with her eyes shut. "That's what I heard first," she says. "Before anything. It's not a bad one to start with."` }] },
      { text: "Take them out. All of them. We'll manage on what we had.", next: "later_back", effects: { supplies: -4 }, flag: { dawn_late: "out" }, trust: { vess: 7 },
        reply: [{ who: "vess", text: `She holds the torch while you do it, and she tells you which are the good ones. The ship drops half a tone. Vess listens to it, with her head on one side, until she is quite sure. "That's nobody I know," she says, and yawns so hard that she has to hold on to you.` }] }
    ]
  },

  // PRE: any other end aboard Dawnbreak, Vess living, after the crisis | WRITES: dawn_late by choice | DEATH: none
  // IMAGE: REUSE images/vess.jpg
  dawn_leave: {
    image: "images/vess.jpg",
    onEnter: () => { if (!isAlive("vess")) return "later_back"; },
    text: () => `There is a form on your console at 0900. It is one of the old ones, on paper.

LEAVE, ANNUAL. Applicant: Vess. Length of service: six years. Leave owing: six days. Leave taken: none.

Reason for request: Would like to see if it's any good.

You've seen the others. They were at the bottom of the duty roster on Dawnbreak, one for every year, and she had turned down each of them herself, as captain. There were good reasons given. They were short of crew.

This one has a space left at the bottom for somebody else's signature.

Vess is outside in the corridor. You can see her elbow. She's standing at attention, and she's pretending to read a notice about rinsing your cup.`,
    choices: [
      { text: "\"Granted.\"", next: "later_back", effects: { cohesion: 2 }, flag: { dawn_late: "leave" }, trust: { vess: 7 },
        reply: [{ who: "vess", text: `She salutes, and goes. Twenty minutes later she's back. "What do people do?" says Vess. You tell her that some of them lie in. She thinks about that as though it were a course correction. By noon she's asleep under the table in the common area, with her boots on, and people are stepping over her very carefully and shushing each other.` }] },
      { text: "\"Granted. I've got one owing too.\" Take it with her.", next: "later_back", effects: { integrity: -1, cohesion: 1 }, flag: { dawn_late: "together" }, affinity: { vess: 8 },
        reply: [`You do nothing from 0900 until 2100. It's harder than it looks. She keeps a log of it.`, { who: "vess", text: `"1114, nothing," Vess reads out. "1115, nothing. 1130, the Commander asked if we should check on anything. Refused. 1131, nothing." She is lying on her back on the observation deck with her head beside yours, upside down. "1132," she says, more slowly. "Still nothing. It's getting quite good."` }] },
      { text: "\"Refused. We're short of crew.\"", next: "later_back", effects: { integrity: 3 }, flag: { dawn_late: "refused" }, trust: { vess: -6 },
        reply: [{ who: "vess", text: `Vess takes the form back and reads it. She nods. "That's consistent," she says. She files it with the others, in order, and she's early for her shift.` }] }
    ]
  }
});
