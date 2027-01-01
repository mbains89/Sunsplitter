// Sunsplitter — early-alarms.js
// SUN-EARLY-DANGERS-01: three more emergencies for the first days, beside the power, the lockers, the coolant, the plants and the cold. A run still has
// one of them (every second run two), so none of this makes a run longer: it takes longer before one comes back.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: event_knock_out (Elias), event_spin (Mira), event_water (Lena)
// SPINE: entries of EVENT_GROUPS.act1 (src/state.js), drawn by drawBigOrders (EARLY_ALARMS, src/shorter-run.js). Every way out is asideExit().
// A WAY ON: the one answer of each that has no price here is what is left to a ship that can't pay for any of them (L-021, src/big-orders.js).
// PRECONDITIONS: a run with big orders. The five who are aboard from the start are alive: nobody can die before these days are over.
// STATE WRITES: live_charge, too_fast and bad_water ("a" | "b" | "c"), by choice; numbers from BIG_NUMBERS; small affinity and trust.
// READ BY: time_pass and What Remains (src/scenes-90.js, through earlyAlarmLines), and whoever you don't go to on a free evening (LEFT_LINES, src/last-hour.js).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: the later lines that name somebody are gated (who).
// CANON ADDED, true only in runs that draw it: twelve old crowd-control charges; the spin motor and its one fuse; one bad gasket in the drinking water.
// IMAGE: REUSE of people-free plates only. Wanted: eleven charges in a row on the galley table; a red switch a yard above you; a chained water valve.
// CHRONOLOGY: VC-02, between the first orders and the alarm.
// ═════════════════════════════════════════════════════════════════

// What is said of each answer afterwards: soon (time_pass), late (a free evening), ending (What Remains).
const EARLY_ALARM_LATER = {
  live_charge: {
    soon: {
      a: `The trash chute whistles now. There's a dent in the aft wall the size of a bathtub. Somebody has stacked the forty tins in front of it, labels out.`,
      b: `Eleven empty charges have been hammered flat, and they're patches on the hull now. By the speaker there's a list, headed HANDS. Somebody has written on it: NOT BEFORE SIX.`,
      c: `There are still beans in the lamps. Every evening somebody finds another one, and puts it in the cup by the stove. The cup has a label: COUNTED.`
    },
    late: {
      a: `Elias's top button is undone. "Fingers are bad, Commander," he says, and he waits. They were bad for two days after the chute. That was months ago.`,
      b: `"I need hands," says Elias. There's nothing in his. "It took me three tries, that night on the speaker," he says. "That was one."`,
      c: `Elias puts a bean on the table. "From my boot," he says. "You had your arms in that sack before I'd said yes." He pockets it again.`
    },
    ending: {
      a: `Elias calls down the corridor now when he wants a door opened. Both of his hands are free. He stands there, and listens to you coming.`,
      b: `About once a week Elias says "I need hands" on the speaker. It's mostly for the lid of a jar. You still run.`,
      c: `Elias has the number of beans written on the wall by the stove. He's one short. He has asked you to help him look.`
    }
  },
  too_fast: {
    soon: {
      a: `There's a long clean stripe down the middle of the spin passage, where somebody went along it on their front. People walk around it.`,
      b: `The taps give one cup in the morning and one at night. People carry theirs back to their berths with both hands.`,
      c: `The ship turns with a limp now. At supper the soup goes to one side of the bowl. Everybody waits for it to come back.`
    },
    late: {
      a: `Mira has crawled the spin passage with a sack of bolts on her back, to see. "I asked for the wobble out," she says. "It should've been my knees."`,
      b: `Mira pours two cups of water, to the same line. "Four tons went out for my mistake," she says. "I've logged it, and initialed it." She gives you yours.`,
      c: `Mira takes you to see her wrench. It's still in the gears. "The teeth have bent round it, so it's a part now," she says. She wipes the handle.`
    },
    ending: {
      a: `Mira put in a second switch for the spin motor, at floor height. Nobody ever needed it. She tested it every night, lying on her stomach.`,
      b: `After the day of the drains, nobody ever left a tap running. You'd turn one off, and then stand there for a while, to be sure.`,
      c: `The ship never lost its limp. You stopped noticing it. Then you'd stand on something that didn't limp, and have to hold on.`
    }
  },
  bad_water: {
    soon: {
      a: `The water tastes of nothing again. Somebody has scratched SIX HOURS into the bottom of a cup. It's always the last one left on the hook.`,
      b: `Somebody has painted a line on the deck by the tap. You stand on it, and drink, and wait ten minutes. Then everybody else lines up.`,
      c: `Supper has been peaches for four days. THERE ARE ALSO TOMATOES, says the ship. Nobody has answered it.`
    },
    late: {
      a: `"I was right, and they still hold out their cups as if I'd bite," says Lena. She fills yours to the brim, and drinks the top off it herself.`,
      b: `Lena holds your glass up to the lamp, and sniffs it, before she'll let you have it. "You'd drink anything," she says. "I've put it in your notes."`,
      c: `Lena opens a tin of peaches. She gives you the fruit, and drinks the juice. "I gave mine away, that day," she says. "Don't write it down."`
    },
    ending: {
      a: `There's still a lock on the drinking water. Nobody has turned it since. The key hangs next to it on a nail, where anybody can reach.`,
      b: `You still drink first from anything that comes out of a pipe, and wait to see. You do it even when there's nobody behind you.`,
      c: `There are eleven tins of peaches at the back of the stores. They're down on the list as water.`
    }
  }
};
// Whose each of them is, and who has to be there for a line that names them.
const EARLY_ALARM_OF = { live_charge: "elias", too_fast: "mira", bad_water: "lena" };
function earlyAlarmLines(when) {
  return Object.entries(EARLY_ALARM_LATER).map(([flag, said]) => ({ who: EARLY_ALARM_OF[flag], text: (said[when] || {})[state.flags[flag]] }))
    .filter(({ who, text }) => text && (isAlive(who) || !text.includes(crew[who].first))).map(({ text }) => text);
}
const earlyAlarmLate = (flag, f) => EARLY_ALARM_LATER[flag].late[f[flag]];

registerScenes({
  event_knock_out: {
    image: "images/galley.jpg",
    get text() {
      return `Elias is standing at the galley table, with both hands round one of the old crowd-control charges.

"Took them apart to count them," he says. "This one armed itself. If I let go of the lever, it takes my hands."

The other eleven are in a neat row.

"How long have you been here?" you ask.

"Twenty minutes. Nobody came in. Didn't like to shout." He looks at his fingers. "Ten more, Commander. Then they open."`;
    },
    get choices() { return [
      { text: "Get it down the trash chute. I'll go ahead, and do the doors.", next: asideExit(), effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, flag: { live_charge: "a" }, affinity: { elias: 4 }, trust: { elias: 2 }, remember: "A charge armed itself in Elias's hands, and he hadn't liked to shout. You opened the doors for him, and it went down the trash chute.",
        reply: [{ who: "elias", text: `There are six doors. He thanks you at each one. The bang bends the aft wall, and forty lost tins roll back out. THANK YOU FOR RECYCLING, says the ship. "Can't do my buttons, Commander," says Elias.` }] },
      { text: "Call for help, Elias. Everybody risks their hands, in turns.", next: asideExit(), flag: { live_charge: "b" }, affinity: { elias: -1 }, trust: { elias: 5 }, remember: "A charge armed itself in Elias's hands, and he hadn't liked to shout. You made him call for help, and you all held the lever in turns until morning.",
        reply: [{ who: "elias", text: `"I need hands," says Elias. It takes him three tries. You all hold the lever in turns until six, and by then nobody's being polite. Mira saws a pin out of a chair leg. "That's my chair," says Elias.` }] },
      { text: "Pack beans round the lever. My hands go in too.", next: asideExit(), effects: { supplies: -3 }, requires: { supplies: { min: 3 } }, flag: { live_charge: "c" }, affinity: { elias: 3 }, trust: { elias: 3 }, remember: "A charge armed itself in Elias's hands, and he hadn't liked to shout. You buried it in the beans with him, and everybody picked them up.",
        reply: [{ who: "elias", text: `You pack beans round his hands until the sack holds the lever. You're both outside when it slips. People come running, and pick up beans on their knees until morning. "They heard that in the berths," says Elias.` }] }
    ]; }
  },

  event_spin: {
    image: "images/power_stress_2.jpg",
    get text() {
      return `The ship's turning is what gives you weight, and it won't stop speeding up. Since breakfast, everything has got three times as heavy. Everybody's on the floor.

Mira is flat on her back beside you, under the spin motor's hatch. The switch is a yard above her. She can't lift her arm.

"I told it to take out a wobble," says Mira. "It's still taking it out. Fourteen minutes, and the frames go."

NEARLY SMOOTH, says the ship.`;
    },
    get choices() { return [
      { text: "Sela crawls to the fuse, down the passage. She weighs the least, and it'll hurt her.", next: asideExit(), flag: { too_fast: "a" }, trust: { mira: 4 }, affinity: { sela: -2 }, remember: "The ship was turning faster and faster, and nobody could stand up. You sent Sela to crawl to the fuse.",
        reply: [{ who: "sela", text: `It takes Sela twelve minutes. She stops twice, and both times you tell her to go on. The fuse comes out, and the brake comes on. Her knees are raw. "You did not ask me," says Sela. "You weighed me."` }] },
      { text: "Everybody, kick open a drain. The water jets out against the turn, and slows us.", next: asideExit(), effects: { supplies: -3 }, requires: { supplies: { min: 3 } }, flag: { too_fast: "b" }, trust: { mira: 2 }, affinity: { mira: 3 }, remember: "The ship was turning faster and faster, and nobody could stand up. You all kicked the drains open, and the water slowed it down.",
        reply: [{ who: "mira", text: `Everybody has a drain within reach of a foot. They shout when theirs goes. Your arms come back to you, and then your stomach. Mira tries a tap. It coughs. "That was the shower water," she says. "And the soup."` }] },
      { text: "Jam it with Mira's wrench. It'll stop hard, and something will tear.", next: asideExit(), effects: { integrity: -3 }, requires: { integrity: { min: 13 } }, flag: { too_fast: "c" }, trust: { mira: 3 }, affinity: { mira: -2 }, remember: "The ship was turning faster and faster, and nobody could stand up. You had Mira jam the motor with her own wrench.",
        reply: [{ who: "mira", text: `She kicks it over the floor into the gears. The motor screams. A yard of wall comes off. Then you can stand. There's copper all over the deck. "That was my three-quarter-inch," says Mira. She picks up the copper.` }] }
    ]; }
  },

  event_water: {
    image: "images/medbay_dim_empty.jpg",
    get text() { return `Lena has locked up the drinking water without asking you. Nobody has drunk for a day and a half, and it's hot back here.

"Something turned my test paper black," she says. Her lips have split. She hasn't had any either. "It's six hours until I know what, or that I'm wrong. Hold the door."

Mira, Amara, Elias and Sela are outside, hitting the door with cups. In two hours somebody will drink from a pipe.`; },
    get choices() { return [
      { text: "Keep it locked. I'll guard the pipes.", next: asideExit(), effects: { integrity: 2 }, flag: { bad_water: "a" }, affinity: { lena: 3, amara: -2 }, trust: { lena: 4 }, remember: "Lena locked up the drinking water, and you kept it locked until she knew what was in it.",
        reply: [{ who: "lena", text: `Amara faints in the fifth hour. In the sixth, Lena finds something growing on a gasket. Mira cuts it out. "It wouldn't have killed you," says Lena. "You'd have asked it to." They hold out their cups.` }] },
      { text: "Open it. I drink first.", next: asideExit(), effects: { integrity: -2, cohesion: 2 }, requires: { integrity: { min: 2 } }, flag: { bad_water: "b" }, affinity: { lena: 2, amara: 2 }, trust: { lena: -3 }, remember: "Lena locked up the drinking water. You opened it before she knew what was in it, and you drank first.",
        reply: [{ who: "lena", text: `It's the best cup of your life. By midnight there are six of you and two toilets, and nobody is minding the ship. "The test's finished," says Lena, through the wall. "Don't drink it."` }] },
      { text: "Open all the tins for juice.", next: asideExit(), effects: { supplies: -3, cohesion: 1 }, requires: { supplies: { min: 3 } }, flag: { bad_water: "c" }, affinity: { lena: 2, sela: 2 }, trust: { lena: 2 }, remember: "Lena locked up the drinking water. While she tested it, you all drank the juice out of forty tins.",
        reply: [{ who: "lena", text: `Forty tins go round: peach, then tomato, then whatever beans sit in. Six hours later, it turns out that it was only one bad gasket. Lena looks at forty open tins. "Supper," she says, "is all of it."` }] }
    ]; }
  }
});
