// Sunsplitter — scenes-106.js
// SUN-TEN-MINUTES-01 (L-067): the other thing that can happen in a long calm. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: ten_minutes, ten_zero
// SPINE: an owed scene of laterHandoff (src/scenes-77.js), in front of offshift_open after a long calm, where still_green
//   (src/scenes-105.js) stands in the other telling. So a run has one of the two, and never the one that the last run had.
//   ten_minutes leads to ten_zero, which leaves by later_back.
// PRECONDITIONS: as still_green, but nothing need be left in the vault or the stores. Never in an older save.
// STATE WRITES: flags ten ("dark" | "table" | "source" | "leave"), ten_end ("cut" | "kept"); declared integrity, cohesion and
//   supplies; trust. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line is gated by isAlive, and nobody else is named. The voice is a
//   recording, and names nobody.
// IMAGE: REUSE of people-free plates. Wanted: a galley ceiling with one small speaker in it, and a lit lamp.
// ═════════════════════════════════════════════════════════════════

LATER_SCENES.ten_minutes = { due: id => id === "offshift_open" && (toldAgain() || !greenHasThree()) && !state.flags.green_end && longCalm() && !state.flags.ten };

// What they do with the ten minutes. The first four who are alive, in this order.
const TEN_MINUTES = {
  mira: `Mira's on the floor already, with a panel off. "It isn't the drive," she says. "It isn't the air. It isn't anything that I've got a wire to."`,
  sela: () => state.embryos > 0 ? `Sela looks up from her tablet. "I have said good night to the vault already," she says. "I am glad that I did." She sits down.`
    : `"I am going to sit down," says Sela. "I would like to be sitting next to somebody."`,
  tomas: `Tomas starts to lay the table. He's getting out the good cups.`,
  lena: `Lena sits down. "I've been given a number before," she says. "It takes about four minutes to get used to."`,
  elias: `Elias goes round and does up everybody's collar, one after another. He hasn't done his own.`,
  amara: `"Well, I'm not dying with wet feet," says Amara, and she pulls her other boots out from under the bench.`,
  jiro: `Jiro has started a list of what it could be. He has got as far as nine.`,
  vess: `"For the log," says Vess, "I've done this once on my own." There's a gap. "This is better."`
};

// What Remains, under "About the ship".
function tenEndingLine() {
  return {
    cut: `There's a red wire hanging out of the galley ceiling, with a knot tied in it.`,
    kept: `There's a chart on the galley wall of where everybody was, the night of the ten minutes. None of the arrows go to a door.`
  }[state.flags.ten_end] || "";
}

registerScenes({

  // PRE: after the crisis and a long calm, in a run told the second way, four people or more | WRITES: ten by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  ten_minutes: {
    image: "images/corridor_variant_3.jpg",
    text: () => {
      const seen = Object.keys(TEN_MINUTES).filter(isAlive).slice(0, 4).map(who => typeof TEN_MINUTES[who] === "function" ? TEN_MINUTES[who]() : TEN_MINUTES[who]);
      return `The speaker in the galley ceiling says, "Ten minutes."

It's a nice voice. Nobody has heard it before. It's coming out of every speaker on the ship, and that includes the ones that don't work.

Everybody waits for the rest of it.

"Nine minutes," says the voice.

${seen.slice(0, 2).join("\n\n")}

"Eight minutes," says the voice.

${seen.slice(2).join("\n\n")}

They've all looked at you, by now, at least once.`;
    },
    get choices() {
      return [
        { text: "Pull every breaker on the ship.", next: "ten_zero", effects: { integrity: -3 }, flag: { ten: "dark" }, lean: { living: 1 },
          reply: `It takes you four minutes, and then everything goes quiet, and black. You can hear people breathing. You can hear yourself being pleased about it.

"Three minutes," says the voice. It must have a battery of its own.` },
        { text: "Everybody in here. Shut the door, and put the kettle on.", next: "ten_zero", effects: { cohesion: 4, supplies: -2 }, flag: { ten: "table" }, lean: { living: 1 },
          reply: `${state.supplies > 0 ? "Somebody opens the last of the jam. It gets passed round with one spoon." : "It's hot water, in one mug. It gets passed round."} Nobody makes a speech. Somebody says that they've always hated this table. It turns out that everybody has.

"Three minutes," says the voice.` },
        { text: "Find where it's coming from.", next: "ten_zero", effects: { integrity: 3, cohesion: -2 }, flag: { ten: "source" }, lean: { future: 1 },
          reply: `You follow the wire with your hands, out of the galley and along behind the wall. You find a loose clamp, and a cracked pipe, and you do up the one and tape the other, because you're there. You don't find what the wire goes to.

"Three minutes," says the voice, right next to your ear.` },
        { text: "If there's somebody that you'd rather be with, go now.", next: "ten_zero", effects: { cohesion: 2 }, flag: { ten: "leave" },
          reply: `You'd thought that they'd go off in different directions. They look at the door, and they look round at each other. Two of them do get up. They're only going to sit closer.

"Three minutes," says the voice.` }
      ];
    }
  },

  // PRE: from ten_minutes | WRITES: ten_end by choice | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  ten_zero: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { if (!state.flags.ten) return "later_back"; },
    text: () => {
      const with_ = landfallPartners()[0], hand = with_ && with_ !== "amara_tomas" ? `${crewFirstName(with_)} has got hold of your sleeve.` : `Somebody has got hold of your sleeve.`;
      let t = `It counts the last ten one at a time. Nobody had expected that. It doesn't hurry.

"One," says the voice. "Zero."

Nothing happens.

It goes on not happening. ${state.flags.ten === "source" ? `You're behind a wall, with your cheek against a pipe and a roll of tape in your hand.` : hand}

"Thank you," says the voice. "This has been a drill. Everybody was exactly where they ought to be."`;
      t += {
        dark: `\n\nIt's a while before anybody thinks of putting the lights back on.`,
        table: `\n\nNobody says anything. ${state.supplies > 0 ? "Somebody looks into the jar, and there's some left." : "Somebody looks into the mug, and there's some left."}`,
        source: `\n\nIt's a long way back along the wall. They've kept you a cup of something hot.`,
        leave: `\n\nNobody lets go straightaway.`
      }[state.flags.ten] || "";
      return t;
    },
    get choices() {
      return [
        { text: "Cut the wire. Once was enough.", next: "later_back", effects: { cohesion: 2 }, flag: { ten_end: "cut" },
          reply: `There are thirty wires up there. One of them's red, and it has a label on it. DRILL, it says. It has been there the whole time.` },
        { text: "Leave it in. Next time it might not be a drill.", next: "later_back", effects: { integrity: 2 }, flag: { ten_end: "kept" }, trust: { elias: 3 },
          reply: isAlive("elias") ? `Elias draws up a chart of where everybody had been. He looks at it for a long time. "They stayed together," he says. "Nobody went to a door." He pins it up all the same.`
            : `Somebody draws up a chart of where everybody had been, for next time. They'd stayed together. Nobody had gone to a door.` }
      ];
    }
  }
});
