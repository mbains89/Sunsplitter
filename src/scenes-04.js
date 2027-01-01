// Sunsplitter — scenes-04.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: romance_lena_sex + past_leak + transmission
// Strict scene shape only: text | choices | onEnter | image
// SUN-OTHER-QUESTIONS-01 (L-067): in a run told the first way everybody has heard the signal before you have, and most of them have
// made up their minds. The three orders have the same prices, flags and exits. Never in an older save, and only with Mira living.
const SPOONS_GO = ["amara", "sela"], SPOONS_STAY = ["elias", "lena"];
function signalSpoons() { return state.flags.telling === "a" && isAlive("mira"); }
function signalSpoonsText() {
  const names = list => list.map(crewFirstName).join(" and "), go = SPOONS_GO.filter(isAlive), stay = SPOONS_STAY.filter(isAlive);
  if (state.past_known_by && state.past_known_by.elias) return `The signal is still repeating when you get back to the galley. The spoons are where they were, and so's yours.`;
  let t = `The speaker in the galley has been picking it up since breakfast. It's a voice, worn nearly through. It says a few letters, and then a position, and then it starts again.

Mira: It isn't the vault. I've checked the position, and there's nothing there. ${state.flags.planet === "committed" ? "You set us a course. Looking at this means leaving it, and that" : "Going to look"} costs fuel, and days.

Somebody has drawn a line down the middle of the table with a wet finger. People are putting their spoons down on one side or the other.`;
  t += go.length ? `\n\n${names(go)} ${go.length > 1 ? "have" : "has"} put ${go.length > 1 ? "theirs" : "one"} by the door, to go.\n\n${go[0] === "amara" ? `Amara: If it was us out there, love, I'd want somebody to come.` : `Sela: It is asking. I do not know what else it could be doing.`}`
    : `\n\nThere's nothing on the side by the door. You know whose would have been there.`;
  if (stay.length) t += `\n\n${names(stay)} ${stay.length > 1 ? "have" : "has"} put ${stay.length > 1 ? "theirs" : "one"} by the kettle, to stay.\n\n${stay[0] === "elias" ? `Elias: It gives a position, and nobody can make out the name. That's how I'd set a trap.${isAlive("amara") ? `\n\nAmara: You'd set one for your own granny.` : ``}` : `Lena: I've got enough people to keep alive.`}`;
  return `${t}

Mira: Mine's still in my cup. I'm the one who has to fly it. Where are you putting yours?`;
}
function signalSpoonsChoices(heardElias) {
  const amara = isAlive("amara");
  return [
    { text: "Put yours by the door. Go and look.", next: "tug_lamps", effects: { supplies: -5, cohesion: 3, integrity: -2 }, flag: { signal: "chase" }, requires: { supplies: { min: 12 }, integrity: { min: 30 } }, lean: { living: 2 },
      reply: [`Nobody argues. Somebody picks up all the spoons together and washes them. An hour later the ship starts to lean, and the hull complains about it until supper.`, { who: "mira", text: `"Drive's holding the load you asked for," Mira says. "The frame isn't, and nobody asked the frame. I'll watch the welds. You watch the fuel. Don't talk to me."` }] },
    ...(heardElias ? [] : [{ text: "Before you put it down, hear Elias out on the ground-side file.", next: "history_elias", alive: "elias" }]),
    { text: "Put yours by the kettle. Hold course.", next: "vault_voice", effects: { cohesion: -2, integrity: 2 }, flag: { signal: "ignore" }, lean: { future: 2 },
      reply: [`The voice gets as far as the position again, and Mira turns the speaker down. ${amara ? `Amara takes her spoon back and wipes it on her sleeve, and she doesn't say anything.` : `Nobody touches the spoons until morning.`}`, { who: "mira", text: `"Logged. Cause unknown," Mira says. "I'm putting that in the entry too, so nobody reads it later and thinks we checked."` }] },
    { text: "Keep your spoon. Ask Mira what else is in the voice.", next: "vault_voice", effects: { supplies: -3, cohesion: 1, integrity: -1 }, flag: { signal: "study" }, requires: { supplies: { min: 8 }, trust: { mira: 35 } }, alive: "mira",
      reply: [{ who: "mira", text: `Mira gives it three hours of spare power. "I can read forty percent of who it is," she says. "That isn't enough to put a name to it, and I won't guess." You find the spoon in your pocket when you go to bed.` }] }
  ];
}

registerScenes({

  // PRE: Lena living, accepted at romance_lena_1 or bond_lena.
  // WRITES: first entry sets romance.lena, affinity/trust, mark.lena=dying_held, and one memory
  // DEATH: none | DEAD SPEECH/APPEARANCE: dead Lena redirects before text/image/choices
  // IMAGE: images/romance_lena_1.jpg shows the bench by the stars, with the Commander seen from behind.
  romance_lena_sex: {
    get text() {
      // The late way in is bond_lena, in medical. The night itself is always up in the blister.
      return `${state.past_known ? `"Not in here," says Lena. "I work in here." She has you by the sleeve, and she doesn't let go of it until you're both in the observation blister with the hatch shut.\n\n` : ""}What happens next is not gentle and not slow. She kisses you like somebody who's been told to give it up. She has your shirt open in about four seconds. She's had the practice, she says, though the others were mostly unconscious.

You put your hand on her ribs, lightly, on the side where it hurts her, and she takes hold of your wrist. "No," says Lena. "Everybody on this ship touches me as if I'd come in a box. Don't you start."

So you don't. She kicks off the last of her clothes and puts her bare back against the window, and swears at the cold of it, and pulls you in hard after her. She wants your mouth on her throat, and then on her breasts, and she says so. She wants your hand between her legs, and she puts it there herself. Then she gets one leg up round your hip and has all of you, with nothing behind her but the glass, and nothing behind that. It's close and rough and it isn't at all polite. She gets her nails into your back. Each time that you slow down to see whether she's all right, she tells you what she'll do to you if you slow down again.

She comes with her head back against the stars and her mouth open, looking furious, as though somebody had got something past her. She holds on until you have as well. Then she puts her forehead on yours for three long breaths. You know that it's three, because she counts them.

"Turn round," says Lena. She has found a swab somewhere. She does the scratches on your back, one at a time, sitting on the bench behind you with nothing on, and she's a good deal gentler about it than she was about making them.

"That doesn't change the math," she says to your shoulder blade. "I'm glad, though. If anybody asks you, don't be noble about it. Say that it was very good, and that it's none of their business."`;
    },
    get choices() {
      // Context-aware exit: early path → past_leak; mid path (after past already known) → pursuit_window
      const next = state.past_known ? "pursuit_window" : "past_leak";
      const opts = [
        { text: "\"I'll find you some more time.\"", next, flag: { said_blister: "time" }, effects: { cohesion: 3 }, affinity: { lena: 6 }, reply: [{ who: "lena", text: `"Find it, then," Lena says. "Until you do, the prognosis stands as charted. I don't amend a chart on intent."` }] },
        { text: "Don't say anything. Stay where you are.", next, flag: { said_blister: "quiet" }, effects: { cohesion: 2 } }
      ];
      // 0.22.1 optional one-shot shower linger (only if not yet done)
      if (isAlive("lena") && !state.flags.lena_shower_done) {
        opts.push({ text: "Get under the shower with her before you go.", next: "lena_shower", flag: { said_blister: "shower" } });
      }
      return opts;
    },
    onEnter: () => {
      const next = state.past_known ? "pursuit_window" : "past_leak";
      if (!isAlive("lena")) return next;
      if (!state.romance.lena) {
        state.romance.lena = true;
        addAffinity("lena", 35);
        addTrust("lena", 12);
        mark("lena", "dying_held");
        remember("You and Lena had sex in the observation blister. The crew will notice who you keep close.");
      }
    },
    image: "images/romance_lena_1.jpg"
  },


  // PRE: early Elias confrontation on an Elias-live route | WRITES: onEnter past_known; paid choices affect cohesion/past flag; governed floor writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: Elias is guaranteed living by the route
  // IMAGE: images/elias_waiting_hatch.jpg, by the sceneImages map
  past_leak: {
    // SUN-SECOND-RUN-01: how he opens follows your rule (leadership), why he kept quiet follows the lower
    // ring (crisis), and how he ends follows the powers you gave him or kept (elias_power). Text only.
    get text() {
      if (before()) return before().leak.text(); // SUN-COMMANDER-PAST-01: src/scenes-111.js to 114
      const told = toldOtherwise("past_leak"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
      return `Elias is waiting when you leave the blister. ${{
      together: `He has waited until the corridor is empty, which takes longer now that people sit together.`,
      watch: `He gave you a list when you asked him for one. It turns out that there was a page he didn't mention.`
    }[state.flags.leadership] || `He doesn't raise his voice. When he's angry it gets shorter.`}

Elias: I know how you got your seat on this ship. It was somebody else's. You made a decision on the ground, and they aren't here. I have the records.${{
      vent: `\n\nElias: When the lower ring had to be vented, you gave the order yourself. You didn't look round for help. So I've kept them quiet.`,
      cut: `\n\nElias: I kept them quiet over the lower ring too. You spent the hull on two people. I counted it.`,
      lent: `\n\nElias: At the lower ring you spent our air on two people. I'd have done that sum the other way. I've still got the headache.`, // SUN-OTHER-SIDE-01
      self: `\n\nElias: You went into the lower ring yourself. I know what it cost. That goes on the other side of the page. It doesn't fill it.`
    }[state.flags.crisis] || ``}

Elias: ${{
      high: `You gave me this ship's security. You should know what I hold.`,
      limited: `You kept security in your own hands. You never had this part.`
    }[state.flags.elias_power] || `I'm not asking for a confession. I'm telling you.`} A ship with no commander is worse than a ship with you.

Elias: If this crew comes apart, I'll use them. Is there anything you want on the record?`;
    },
    get choices() { return before() ? before().leak.choices.map(c => ({ ...c, next: "transmission" })) : [
      { text: "Admit it. It's true.", next: "transmission", effects: { cohesion: -4 }, flag: { past: "owned" }, reply: [{ who: "elias", text: `You say it out loud: people were taken off the list, and you're here because of it. Elias hears it without interrupting, and then he nods once. "It's yours now," he says. "I've been carrying it about. I didn't like it." He doesn't offer you the records, and he does hold the hatch.` }] },
      { text: "Tell him that it's in the past.", next: "transmission", effects: { cohesion: -6 }, flag: { past: "denied" }, reply: [{ who: "elias", text: `"It isn't in the past for them," says Elias. He says it once. He only ever tells you a thing once. He takes the records away with him.` }] },
      { text: "Ask what he wants for keeping quiet.", next: "transmission", effects: { cohesion: -2 }, flag: { past: "deal" }, reply: [{ who: "elias", text: `"Nothing," says Elias. "Quiet corridors. People who shut a door after them." He squares up the pages. "If I want something, I'll ask. You'll know. I'm not subtle."` }] },
      { text: "Not tonight. End the conversation.", next: "transmission", reply: [{ who: "elias", text: `Elias steps aside to let you pass. "Tonight," he agrees.` }] }
    ]; },
    onEnter: () => { state.past_known = true; }
  },
  // SUN-SIGNAL-RETURN-01: hearing Elias out first is a detour, not a decision. history_elias ->
  // prom_make_elias -> prom_r_elias come back here while flags.signal is unset. A return is read
  // from past_known_by.elias, which only history_elias writes (and only this scene leads there):
  // it prints one short line instead of the briefing and offers the same signal choices, less the detour.
  transmission: {
    get text() {
      if (toldAgain()) return toldOtherwise("transmission"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (signalSpoons()) return signalSpoonsText(); // SUN-OTHER-QUESTIONS-01
      if (state.past_known_by && state.past_known_by.elias) {
        return `The signal is still repeating on the board when you get back: the same degraded string, the same coordinates that match nothing. No one has logged an order on it.`;
      }
      if (isAlive("jiro")) {
        return `Jiro intercepts you with a tablet.

"There's a signal. Faint. Repeating. It isn't natural and it isn't from the vault. It appears to be a human carrier wave, degraded, looping a short identification string and coordinates that don't match any known system."

He looks at you without expression.

"Investigating it will cost fuel and time we may not recover. Ignoring it means we accept that we're the only ones left. Or that we're being hunted."`;
      }
      if (isAlive("mira")) {
        return `${{
          burn: `Mira finds you with a tablet. She has been listening to the passive array, because you left her no drive to work on.`,
          risk: `Mira finds you with a tablet, on her way between two checks of the cross-tie.`
        }[state.flags.power] || `Mira finds you with a tablet and a face that has not slept.`}

"There's a signal. It's faint, and it repeats. It isn't natural, and it isn't the vault. It's a carrier wave with a short string on it, and a position. I've checked the position. There's nothing there."

She does not soften it.

"${state.flags.planet === "committed" ? "You set us a course. Looking at this means leaving it, and that" : "Investigating it"} will cost fuel and time. I can give you both figures. I can't give you one for leaving it alone."`;
      }
      return `A repeating carrier wave surfaces on the passive array. Faint. Degraded. Human-shaped identification string and coordinates that match no known system.

No one living claims the discovery as a conversation. The board simply reports the cost: fuel and time you may not recover if you chase it, or the acceptance that you are alone if you do not.`;
    },
    get choices() {
      const heardElias = !!(state.past_known_by && state.past_known_by.elias);
      if (signalSpoons()) return signalSpoonsChoices(heardElias);
      return [
        { text: "Go and look for whoever is calling.", next: "tug_lamps", effects: { supplies: -5, cohesion: 3, integrity: -2 }, flag: { signal: "chase" }, requires: { supplies: { min: 12 }, integrity: { min: 30 } }, lean: { living: 2 }, reply: [`The burn goes in as ordered. The ship leans toward the place where the voice is loudest, and the hull complains about it for an hour.`, { who: "mira", text: `"Drive's holding the load you asked for," Mira says. "The frame isn't, and nobody asked the frame. I'll watch the welds. You watch the fuel. Don't talk to me."` }] },
        ...(heardElias ? [] : [{ text: "Not yet. Ask Elias who the two were, and then decide.", next: "history_elias", alive: "elias" }]),
        { get text() { return state.flags.planet === "committed" ? "Don't go. Stay on course." : "Don't go. Keep the fuel."; }, next: "vault_voice", effects: { cohesion: -2, integrity: 2 }, flag: { signal: "ignore" }, lean: { future: 2 }, reply: [`You log the carrier, and you don't turn. The string keeps repeating under the entry.`, { who: "mira", text: `"Logged. Cause unknown," Mira says. "I'm putting that in the entry too, so nobody reads it later and thinks we checked."` }] },
        { get text() { return state.flags.planet === "committed" ? "Stay on course, and have Mira work out who it is." : "Don't go. Have Mira work out who it is."; }, next: "vault_voice", effects: { supplies: -3, cohesion: 1, integrity: -1 }, flag: { signal: "study" }, requires: { supplies: { min: 8 }, trust: { mira: 35 } }, alive: "mira", reply: [{ who: "mira", text: `Mira gives the string three hours of spare power. "Identification block is forty percent recoverable. That isn't enough to name it, and I won't guess."` }] }
      ];
    }
  },
});
