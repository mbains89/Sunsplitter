// Sunsplitter — scenes-93.js
// SUN-SMALL-GAMES-01 (L-067): something is moving about in the air ducts. You go in after it, on your elbows, with one thing to go by.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: duct_noise, duct_fork, duct_found, duct_stuck
// SPINE: asideHandoff(id), called by showScene in front of eventHandoff, puts this after the first of the run's early
//   events. Every way out goes to asideExit(), and eventHandoff sends the run on to its next event.
// PRECONDITIONS: none on who is aboard; every crew line is gated by isAlive.
// THE GAME: three forks, three ways at each. One way is warm, one is clean and one is quiet. What the thing in the duct
//   goes toward is drawn per run (duct_rule) and said once, in the first scene. A second wrong turn ends the search.
// STATE WRITES: flags duct_rule (drawn at a new run), duct ("in", then how it ended), duct_step, duct_wrong; declared
//   supplies, integrity and cohesion.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every crew line is gated.
// CANON ADDED, true only in runs that draw it: a small cleaning machine. It isn't a person, it doesn't talk, and it isn't crew.
// IMAGE: REUSE of people-free plates only. Wanted: a cleaning machine the size of a loaf, with one light on, in a duct.
// CHRONOLOGY: VC-02, between the first two events after the first orders.
// ═════════════════════════════════════════════════════════════════

const DUCT_RULES = ["warm", "clean", "quiet"];
const DUCT_ENDS = ["free", "job", "parts", "stuck", "left"];
const DUCT_FORKS = [
  { text: `It's about as wide as your shoulders, and then it's a little less. After ten meters it divides.

On the left there's gray fluff on the floor as deep as your thumb, and the air that comes over it is like somebody's breath. In the middle a fan is going round with a screw loose in it. The metal under it is so clean that you can see your chin. The right is dusty and cold, and there isn't a sound in it anywhere.`,
    ways: [["warm", "Left."], ["clean", "The middle."], ["quiet", "Right."]] },
  { text: `Further in, it divides again. Your light has started to go yellow.

On the left it's cold and thick with dust, and it's so still that you can hear your own watch. In the middle there's a pipe that knocks, and dust on everything, and you have to take your hand off the wall because it's too hot. On the right something's rattling, and there's ice on the seams. Between the seams, though, the floor shines.`,
    ways: [["quiet", "Left."], ["warm", "The middle."], ["clean", "Right."]] },
  { text: `You're over the galley now. Somebody underneath you is telling somebody else that you've gone mad.

It divides one more time. On the left the air's freezing, and a loose panel is banging, and there isn't a crumb or a hair on the floor. In the middle there's nothing to hear at all, only cold, and old dust with no marks in it that you can see by this light. On the right it's filthy. There's a motor grinding away somewhere, and you've started to sweat.`,
    ways: [["clean", "Left."], ["quiet", "The middle."], ["warm", "Right."]] }
];
const DUCT_WRONG = [
  `It gets narrower, and it stops. There's a grille at the end, and a child's drawing of a rocket that somebody has pushed through it. You have to go back feet first.`,
  `It goes down to a box full of filters, and there's no way round. You go back. You leave some skin behind.`,
  `It ends in a grille over somebody's bunk. You look at the pillow for a moment. Then you go back, very quietly.`
];

function ductRule() { return state.flags.duct_rule || DUCT_RULES[0]; }
function ductStep() { return Math.min(DUCT_FORKS.length, Math.max(1, Number(state.flags.duct_step) || 1)); }

// One line in the ending. Text only.
function ductEndingLine() {
  return {
    free: `There's a stripe of clean floor that goes all the way round the ship. It's never quite where it was yesterday.`,
    job: `The filters have never been so clean. If you put your ear to the duct at night you can hear it going about, and bumping into things.`,
    parts: `There's a small motor in the number two pump. Whenever it starts, it turns to the left first, as if it were looking for something.`,
    stuck: `Something still moves about in the ducts at night. People have stopped being afraid of it, and have started leaving it crumbs.`,
    left: `Something still moves about in the ducts at night. Nobody has ever gone in to see.`
  }[state.flags.duct] || "";
}

registerScenes({

  // PRE: asideHandoff | WRITES: duct_step, duct_wrong, or duct = "left", by choice | DEATH: none | IMAGE: REUSE images/corridor_pressure_5.jpg (people-free)
  duct_noise: {
    image: "images/corridor_pressure_5.jpg",
    text: () => {
      let t = `There's something in the air ducts.

It goes over the galley after lights out. It scrapes along for a bit, and bumps, and stops. Then it goes back the other way. By the third night nobody's asleep, and nobody will say so.`;
      if (isAlive("elias")) t += `\n\nElias has pushed a table under the hatch and taken the cover off. "I don't fit," he says. He's gone red. "I've tried. I don't fit."`;
      else t += `\n\nYou've pushed a table under the hatch, and taken the cover off.`;
      if (isAlive("sela")) t += `\n\n"It is looking for something," says Sela.`;
      t += `\n\nThere's a label on the back of the cover, in very small print. DUCT CLEANER, it says. ONE. IF FOUND, PLEASE SWITCH OFF.`;
      const who = ["mira", "amara", "lena"].find(isAlive), says = {
        warm: [`It'll have been on one battery since the pad. It'll want to be somewhere warm`, `Under that it says LOW BATTERY? IT WILL LOOK FOR HEAT.`],
        clean: [`It only knows how to do one thing. It can't go anywhere without cleaning it`, `Under that it says IT CLEANS WHEREVER IT GOES. IT CANNOT HELP IT.`],
        quiet: [`We had one at school. They're scared of noise. They're made to be, so that they don't get into the fans`, `Under that it says AVOIDS NOISE, FOR ITS OWN SAFETY.`]
      }[ductRule()];
      t += who ? `\n\n"${says[0]}," says ${crewFirstName(who)}.` : ` ${says[1]}`;
      return t;
    },
    get choices() {
      const next = asideExit();
      return [
        { text: "Take your jacket off, and go in after it.", next: "duct_fork", flag: { duct_step: "1", duct_wrong: "0" } },
        { text: "Put the cover back. It's only a noise.", next, effects: { cohesion: -1 }, flag: { duct: "left" },
          reply: [`You put in all six screws. That night it stops right above the galley for a long time, and then it goes on.`] }
      ];
    }
  },

  // PRE: duct_noise, or itself | WRITES: duct_step, duct_wrong; duct = "stuck", by choice | DEATH: none | IMAGE: images/duct_fork.jpg (people-free)
  duct_fork: {
    image: "images/duct_fork.jpg",
    text: () => DUCT_FORKS[ductStep() - 1].text,
    get choices() {
      const step = ductStep(), was = state.flags.duct_wrong || "0", lost = was !== "0"; // "1" in an older save, and since then the fork and the way
      return DUCT_FORKS[step - 1].ways.filter(([kind]) => was !== step + kind).map(([kind, text]) => {
        if (kind === ductRule()) return step === DUCT_FORKS.length ? { text, next: "duct_found" }
          : { text, next: "duct_fork", flag: { duct_step: String(step + 1) }, reply: [`There's a small scrape, somewhere in front of you. It stops when you stop.`] };
        return lost ? { text, next: "duct_stuck", flag: { duct: "stuck" } } : { text, next: "duct_fork", flag: { duct_wrong: step + kind }, reply: [DUCT_WRONG[step - 1]] };
      });
    }
  },

  // PRE: three right turns | WRITES: duct = "free", "job" or "parts", by choice; declared supplies, integrity and cohesion | DEATH: none | IMAGE: as above
  duct_found: {
    image: "images/duct_found.jpg",
    text: () => {
      let t = `It's about the size of a loaf of bread. It has six wheels, and one of them doesn't touch the floor. It's got itself into a corner, and it's cleaning the corner. It must have been doing that for some time. You can see your face in it.

It turns round when your light falls on it. It has a light of its own, a green one. It backs up, and bumps into the wall, and stops.

You have to push it in front of you all the way home.`;
      if (isAlive("amara")) t += `\n\n"Oh, look at it," says Amara, when it comes out of the hatch. "Look at its little brushes."`;
      if (isAlive("mira")) t += `\n\n"The motor is good," says Mira. "So are the bearings. I'm just telling you. I'm not telling you that for any reason."`;
      if (isAlive("lena")) t += `\n\nIt has started to clean Lena's boot. She holds very still.`;
      return t;
    },
    get choices() {
      const next = asideExit();
      return [
        { text: "Mend its wheel, and let it go where it likes.", next, effects: { cohesion: 6, supplies: -2 }, flag: { duct: "free" }, lean: { living: 1 },
          reply: [`It goes off down the corridor in a straight line, for the first time in its life. It gets to the end, and it turns round, and it comes back.`] },
        { text: "Charge it, and give it the filters to do.", next, effects: { integrity: 5 }, flag: { duct: "job" },
          reply: [`It goes back up into the ceiling with a full battery. You wouldn't have said that a thing like that could hurry.`] },
        { text: "Mira's right. The ship needs the motor.", alive: "mira", next, effects: { integrity: 8, cohesion: -4 }, flag: { duct: "parts" }, lean: { future: 1 },
          reply: [`It lets you turn it over. There's a switch underneath, with a label, and the label says THANK YOU.`] }
      ];
    }
  },

  // PRE: a second wrong turn | WRITES: none | DEATH: none | IMAGE: as above
  duct_stuck: {
    image: "images/duct_stuck.jpg",
    text: () => `This one gets narrow quite suddenly, and then you aren't moving any more.

You try going forward, and you try going back. You try breathing out. Your light rolls away from you and goes round a corner.

After a while there's a scrape. It comes up from behind, and stops at your boots. Something begins to clean them. It does the left one, and then it does the right one, very thoroughly, and then it goes away.

${isAlive("elias") ? `It takes an hour. Elias does it in the end, with a rope, and a jar of something from the galley. "We won't tell people," he says. Everybody's standing behind him.` : `It takes an hour, and a rope, and a jar of something from the galley.`}`,
    get choices() {
      const next = asideExit();
      return [
        { text: "Go and wash.", next, effects: { cohesion: 2 } },
        { text: "Put a saucer of oil under the hatch, before you go to bed.", next, effects: { cohesion: 3, supplies: -1 },
          reply: [`In the morning the saucer's still full. It's also the cleanest saucer that you've ever seen.`] }
      ];
    }
  }
});
