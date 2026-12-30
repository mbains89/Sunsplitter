// Sunsplitter — scenes-10.js
// 0.28.1c size hygiene. Pure mechanical. crises: tether sighting + vent + rush
// Strict scene shape only: text | choices | onEnter | image
let act2TetherAllusionsOnEntry = { elias: false, amara: false };

// Who can go out on the line: any of the three who know how, or the Commander when none of them is left.
function tetherRiders() {
  const riders = ["elias", "mira", "sela"].filter(isAlive);
  if (!riders.length) return [{ text: "You ride it yourself.", next: "act2_tether_dock" }];
  return riders.map(who => ({ text: `${crew[who].first} goes out on the line.`, next: "act2_tether_hand_" + who }));
}

registerScenes({

  // PRE: tether sighting, living speaker, made unalluded promise | WRITES: consumes Elias/Amara allusion flags on entry
  // DEATH: none | DEAD SPEECH/APPEARANCE: Elias/Amara prose is living-gated | IMAGE: existing debris-field plate
  // FLOOR (SUN-TETHER-FLOOR-01): when neither paid route is affordable, a free route to act2_tether_rush writes nothing
  act2_tether_sighting: {
    image: "images/act2_tether_sighting.jpg",
    onEnter: () => {
      act2TetherAllusionsOnEntry = {
        elias: isAlive("elias") && state.promises.elias === "made" && !state.flags.prom_elias_alluded,
        amara: isAlive("amara") && state.promises.amara === "made" && !state.flags.prom_amara_alluded
      };
      if (act2TetherAllusionsOnEntry.elias) state.flags.prom_elias_alluded = true;
      if (act2TetherAllusionsOnEntry.amara) state.flags.prom_amara_alluded = true;
    },
    text: () => {
      const told = toldOtherwise("act2_tether_sighting"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (told) return told;
      let t = `On the third pass of the scope there's something there. It's the agri-annex, in one piece, four kilometers back, with no engine of its own. The strip of window along its side is still green, so somebody is keeping the grow lamps fed. The roster for it has a single name, Brother Tomas, grower. Before the pads he was a hospital chaplain.

${{
        // SUN-SECOND-RUN-01: the rescue is weighed against the vault order just given. Text only.
        future: `You have ${rescueSettled("jiro") ? "" : "just "}turned the corridors dark for people who haven't been born. The man under that green light has been.`,
        living: `You have ${rescueSettled("jiro") ? "" : "just "}spent the vault to keep everyone aboard warm. All that time there was one more, back there, keeping his own lamps lit.`
      }[state.flags.vault_sacrifice] || `On the ground, four kilometers is an hour's walk. ${isAlive("jiro") ? `You went for somebody else first, and the green light has been dropping back ever since.` : `The green light has been dropping back all this time, and nobody had looked behind you.`}`}`;
      if (isAlive("mira")) {
        t += `\n\nMira reads the drift twice before she says it. "We're losing it at eleven meters a second, and that number's going up. In nine hours it starts to tumble, and I can't catch a thing that's tumbling. I can match it if I throw out reserve water. Eleven hundred liters. It won't get cheaper while we talk."`;
      } else {
        t += `\n\nThe board has worked it out: nine hours until the annex starts to tumble. To match it you would have to throw out eleven hundred liters of reserve water. It won't get cheaper while you think.`;
      }
      if (isAlive("elias")) {
        t += `\n\n"Nine hours," Elias says. "${{
          chase: { berthed: "You turned this ship for two people who were already dead. This one isn't. ", stripped: "You turned this ship for two people who were already dead. This one isn't. ",
            answered: "You turned this ship for two people who were already dead. This one isn't. ", shut: "You turned this ship for a tug and left the hatch shut. This one has a man behind it. " }[state.flags.tug]
            || "You turned this ship for a voice that never gave a name. This one is on the roster. ",
          ignore: "You held course past the first signal, and I agreed with you. This one is on the roster. "
        }[state.flags.signal] || ""}Suit prep takes one. Decide in eight."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.elias === "made" &&
            (act2TetherAllusionsOnEntry.elias || (renderingSavedScene && state.flags.prom_elias_alluded))) {
          t += `\n\n"Deck Four pushed back another fragment last night," says Elias, to you and nobody else. "It isn't a name yet. When it is, I'm first."`;
        }
      }
      if (isAlive("lena")) t += `\n\n"If he's alive, he's been living on sprouted seed and his own washing-up water," Lena says. "He'll be thin, and half blind from the lamps, and I can fix all of it. ${state.flags.crisis === "vent" ? "I couldn't fix the lower ring. Put that in your sums." : "I can't fix dead. Put that in your sums."}"`;
      if (isAlive("amara")) {
        t += `\n\nAmara doesn't look away from the green light. "${{
          full: "Whatever I've kept green in here, he has the rest of it out there with him, on one bad rope.",
          minimal: "You left me a single row, and there's a whole garden out there with a man in it, on one bad rope."
        }[state.flags.hydro] || "That's Tomas and every growing thing we own, on one bad rope."} Eleven hundred liters is cheap for that, love. You'll go thirsty for it, and I'll be the one telling you when you can drink."`;
        // 0.27.2 allusion carrier — one-shot, anti-gotcha only
        if (state.promises.amara === "made" &&
            (act2TetherAllusionsOnEntry.amara || (renderingSavedScene && state.flags.prom_amara_alluded))) {
          t += `\n\nThen she says it lower, to you. "The beds are holding," says Amara. "So is your line in my book. I read it over when the air's thin."`;
        }
      }
      // SUN-COURSE-MAP-01: the annex has kept up through the burn for Jiro only because somebody was flying it.
      if (isAlive("jiro")) t += `\n\nJiro has hardly sat down since you cut him out of the wall. "It should be ninety kilometers back," he says. "We burned, and it followed. Somebody has been venting his own water to keep up with us. He's just run out." He puts a finger on the plot. "Let me fly the match. I can do it on half of what you were quoted."`;
      if (isAlive("sela")) t += `\n\n"The annex was built to carry seeds through the death of a world," Sela says. "It may have carried a man instead. I would like to know which."`;
      return t;
    },
    get choices() {
      const routes = [
        { text: "Slow down with the reserve water, and fetch it gently.", next: "act2_tether_vent", effects: { supplies: -6 }, lean: { living: 1 } },
        { text: "Catch it fast. Keep the water, and risk the garden.", next: "act2_tether_rush", effects: { integrity: -2 }, lean: { future: 1 } }
      ];
      if (isAlive("jiro")) routes.push({ text: "Let Jiro fly the match. Vent half.", next: "act2_tether_vent", effects: { supplies: -3 }, flag: { tether_jiro: true }, trust: { jiro: 3 }, lean: { living: 1 } });
      // SUN-TETHER-FLOOR-01: both routes cost; with no reserve water and no hull margin the scene
      // would render zero enabled exits. Governed floor writes nothing, like arc_fork / custody.
      if (!routes.some(choice => canAffordEffects(choice.effects))) {
        routes.push({ text: "No water to vent and no hull to spare. Hard intercept on what is left.", next: "act2_tether_rush", lean: { future: 1 } });
      }
      // SUN-LEFT-BEHIND-01 (L-066): the rescue can be refused. Listed last, so the deterministic walkers keep their path.
      routes.push({ text: "Let it go. Tomas goes with it.", next: "left_tomas", effects: { cohesion: -4 }, lean: { future: 2 }, affinity: { amara: -8 }, trust: { amara: -10, lena: -4, sela: -4, elias: -2 } });
      return routes;
    }
  },

  act2_tether_vent: {
    image: "images/power_crisis.jpg",
    onEnter: () => {
      state.flags.water_vented = true;
      remember(`Vented ${state.flags.tether_jiro ? "550" : "1,100"} liters of reserve water to match the agri-annex drift.`);
    },
    text: () => {
      let t = state.flags.tether_jiro // SUN-COURSE-MAP-01
        ? `Jiro does it in four short vents, with his eyes shut, counting under his breath. The deck shudders each time. Half a year of drinking water goes out of the back as fog. The other half stays in the tanks, where he said it would.`
        : `It takes eleven minutes. The whole ship shudders, all the way along, and a year of drinking water goes out of the back as fog.`;
      if (isAlive("mira")) {
        t += `\n\n"Closing at two meters a second," Mira reports. "Match in forty minutes. Whoever rides the tether launches in twenty."`;
      } else {
        t += `\n\nMatch in forty minutes. Whoever rides the tether launches in twenty.`;
      }
      if (isAlive("amara")) {
        t += `\n\nAmara is rewriting the ration board already, out in the corridor, where everybody can watch her do it. "There's the new ceiling, now. Nobody's to look surprised at dinner."`;
      }
      // SUN-CALLBACKS-01: the vented ring, cited by the man who approved it. Text only.
      if (isAlive("elias") && state.flags.crisis === "vent") {
        t += `\n\nElias watches the fog go. "The last thing we vented had people in it. This is water." He looks round, to see who heard him.`;
      }
      t += `\n\nSomebody has to go out on the line and catch it.`;
      return t;
    },
    get choices() { return tetherRiders(); }
  },

  act2_tether_rush: {
    image: "images/tether_ride.jpg",
    onEnter: () => {
      state.flags.tether_rushed = true;
      remember("Ordered a hard intercept of the agri-annex to preserve the water reserve.");
    },
    text: () => {
      let t = `The water stays in the tanks, and you come in at eleven meters a second.`;
      if (isAlive("mira")) {
        t += `\n\n"At that speed it's fourteen millibars a second, across the collar," says Mira. "The seals will hold. There ought to be a number for anything soft on the other side of them. I've looked, and nobody wrote one down. I'd like it noted that I'm furious."`;
      }
      if (isAlive("amara")) {
        t += `\n\n"It's a greenhouse, Commander," says Amara. She calls everybody "love." She hasn't raised her voice. "You're going to catch a greenhouse by running into it. I want you to have heard somebody say so."`;
      }
      if (isAlive("elias")) {
        t += `\n\n"Quick is quick," says Elias. "The line goes in ten minutes."`;
      } else {
        t += `\n\nThe order stands. The line goes in ten minutes.`;
      }
      t += `\n\nSomebody still has to go out on the end of it.`;
      return t;
    },
    get choices() { return tetherRiders(); }
  },

});
