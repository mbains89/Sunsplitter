// Sunsplitter — scenes-03.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: aftermath + lena_dying + romance_lena_1
// Strict scene shape only: text | choices | onEnter | image
// SUN-WEAK-SCENES-01: what was done about the lower ring, and who came out of it. SUN-AFTER-THE-RING-01: both tellings of
// the aftermath have these, because each belongs to one answer, and a player seldom meets the same one twice.
function ringVentedText() {
  let t = ``;
  // SUN-WEAK-SCENES-01: what was done about it afterward (flags.ring)
  t += {
    named: `There are four lines in the log, with your name under them.${isAlive("mira") ? ` Mira has read them. Then she went back, and read them again.` : ``}\n\n`,
    fault: `The log says PRESSURE FAILURE, LOWER RING. Nobody who was in the room has opened it since.\n\n`,
    carried: `You have put them in the cold section, next to Rourke. Somebody has been in there since, and found Sela's pigment stick, and put it in her pocket.\n\n`
  }[state.flags.ring] || ``;
  if (state.flags.stores === "ignore" && !isAlive("sela") && String(state.flags.stores_who || "").includes("sela")) t += `Sela's tin of sweets is still in her locker. There are fourteen left in it. Nobody has moved it, and everybody has counted.\n\n`;
  if (!isAlive("amara")) t += state.flags.ring === "carried"
    ? `Amara's house key from Lagos is on the deck by the lower hatch in the morning. It must have come off the cord when you carried her. No one picks it up for a long time.\n\n`
    : `Amara's house key from Lagos is found on the deck outside the sealed section. No one picks it up for a long time.\n\n`;
  return t;
}
function ringReturnText() {
  let t = ``;
  if (["sela", "amara", "both"].includes(state.flags.ring) && ringBothInside()) {
    // SUN-WEAK-SCENES-01: the cut, by who came through the hole first
    t += {
      sela: `Sela has got Amara by the wrist. She had it through the hole, and she had it on the ladder, and she has it now, while Lena tries to get a cuff on that arm. "She'll let go when she lets go," says Amara. "Do the other one."`,
      amara: `Amara won't sit down. She's standing behind Sela's chair, with both hands on the back of it. "You'd a girl of twenty in there," she says to you, "and you took me." She isn't thanking you.\n\n"It was fifty-one seconds," says Sela. "It is not a large number. I would like her to sit."`,
      both: `Sela and Amara are on one cot, because neither of them will be moved to the other. They have each got a burn across the shoulder, one on the left and one on the right, like two halves of something. Lena does them both with the same piece of gauze.`
    }[state.flags.ring].replaceAll("Lena", isAlive("lena") ? "Lena" : "somebody") + `\n\n`;
    if (storesKeepers().includes("sela")) t += {
      ignore: `The tin of sweets goes round. Sela says that it was for the children on the list. She says that she has decided to be flexible.\n\n`,
      vote: `Somebody has brought the tin of sweets from the galley shelf. It goes round, and it comes back to Sela last, with one in it. Nobody says anything about that.\n\n`
    }[state.flags.stores] || ``;
    t += state.flags.priority === "repairs"
      ? `Something else let go, twenty minutes afterward, the way Mira had said that it would. It was only small, because of the seals. She sounds almost disappointed.\n\n`
      : `Something else let go, twenty minutes afterward, the way Mira had said that it would. It was two decks up, and it was big, and there was nobody in it. You'll be walking round that part of the ship for the rest of the voyage.\n\n`;
  } else if (/^mask_/.test(state.flags.ring || "") && ringBothInside()) {
    // SUN-WEAK-SCENES-01: the Commander's day in medbay, by who had the mask
    if (isAlive("lena")) t += `You're in medbay for a day. Lena comes every hour to look at your oxygen. She doesn't scold you. "Don't make a habit of it," she says. "You're the only person they still listen to."\n\n`;
    t += {
      mask_sela: `Sela comes and sits by the cot. She has washed the mask. "There were three minutes in it," she says. "I used two. I was going to give it back, and then you fell down."`,
      mask_amara: `Amara has the next cot. She talks all night, mostly to you, about a woman she knew who kept goats on a roof. In the morning she says, "You'd the one mask, you eejit," and turns over, and sleeps for eleven hours.`,
      mask_kept: `You kept the mask on, and so you could lift, and so everybody is alive. They both know it. Sela has a cough that she didn't have before. Each time, she looks over to see whether you heard, and then she looks sorry.`
    }[state.flags.ring] + `\n\n`;
    if (isAlive("elias")) t += `Elias had the ship while you were in there. He gives it back four minutes early.\n\n`;
  }
  return t;
}

registerScenes({

  aftermath: {
    get text() {
      const told = toldOtherwise("aftermath"); // SUN-AFTER-THE-RING-01, SUN-THIRD-RUN-01
      if (told) return told;
      let t = `Afterward you count.\n\n`;
      const livingN = (typeof visibleLivingCrewCount === "function")
        ? visibleLivingCrewCount()
        : null;
      if (livingN == null) {
        t += `The living remain.\n\n`;
      } else {
        t += livingN ? `${numberWord(livingN).replace(/^./, c => c.toUpperCase())} of the crew ${livingN === 1 ? "is" : "are"} still alive.\n\n` : `None of the crew are still alive.\n\n`;
      }

      if (state.flags.crisis === "vent") {
        const ventedBunks = (state.dead || []).filter(who => {
          const cause = state.deathCause && state.deathCause[who];
          return typeof cause === "string" && /vented/i.test(cause);
        }).length;
        const bunkWord = ({ 1: "One", 2: "Two", 3: "Three", 4: "Four" })[ventedBunks] || String(ventedBunks);
        t += ventedBunks === 1 ? `${bunkWord} empty bunk.` : `${bunkWord} empty bunks.`;
        t += ` The air recyclers still carry a faint metallic taste`;
        if (isAlive("lena")) t += ` that Lena says is not chemical`;
        t += `.\n\n`;
        t += ringVentedText();
        if (isAlive("tomas")) t += `Tomas sits on the floor of the common area with his cross in both hands and does not move when people pass.\n`;
        if (isAlive("mira")) t += `Mira has disabled the intercom channel that still loops the last eleven seconds.\n`;
        if (isAlive("elias")) t += `Elias does not apologize.\n`;
        t += `\n`;
      } else if (ringReturnText()) {
        t += ringReturnText();
      } else if (state.flags.crisis === "cut") {
        if (isAlive("amara")) t += `Amara sits with her back to a bulkhead and will not speak for the first hour.\n`;
        if (isAlive("jiro") && isAlive("sela")) t += `Jiro holds Sela until she finally sleeps.\n`;
        else if (isAlive("jiro")) t += `Jiro stands near the sealed bulkhead and does not answer when spoken to.\n`;
        else if (isAlive("sela")) t += `Sela sits against the bulkhead with her pigment stick unopened.\n`;
        if (isAlive("mira")) t += `Mira has not left engineering. The ship still makes the same metallic knock.\n`;
        if (isAlive("amara")) t += `\nWhen Amara finally looks up she says your name once, as if testing whether it still works.\n`;
        t += `\n`;
      } else {
        // self_risk
        if (isAlive("amara")) t += `Amara sits with her back to a bulkhead and will not speak.\n`;
        if (isAlive("jiro") && isAlive("sela")) t += `Jiro holds Sela until she finally sleeps.\n`;
        else if (isAlive("sela")) t += `Sela is quiet. The yellow circle above the bulkhead has not changed.\n`;
        if (isAlive("mira")) t += `Mira has not left engineering. The ship still makes the same metallic knock.\n`;
        t += `\nYou can still taste the exposure in the back of your throat.`;
        if (isAlive("lena")) t += ` Lena checked your oxygen levels twice.`;
        t += `\n\n`;
      }

      if (state.flags.leadership === "together") {
        t += `People come to you without being ordered. They want to know what happens next. They still believe the answer might include them.\n\n`;
      } else if (state.flags.leadership === "hard") {
        t += `People wait for orders. They do not offer opinions.`;
        if (isAlive("elias")) t += ` Elias reports that compliance is high and that two of the remaining survivors have stopped eating full rations without being told.`;
        t += `\n\n`;
      } else {
        t += `People watch you more carefully than before.`;
        if (state.flags.elias_list === "four" && isAlive("elias") && isAlive("mira")) t += ` Mira has seen Elias's list. She hasn't said anything about being on it. She has only told him that it isn't in alphabetical order.`;
        else if (isAlive("elias")) t += ` The names Elias gave you have not been forgotten. Neither has the fact that you asked for them.`;
        t += `\n\n`;
      }

      if (typeof favoritism === "function") {
        const fav = favoritism();
        if (fav && isAlive(fav.favored) && isAlive("elias") && fav.favored !== "elias") {
          t += `Elias's glance lands on ${crew[fav.favored] ? crew[fav.favored].name.split(" ").pop() : fav.favored} a fraction longer than on anyone else. The gap is already public.\n\n`;
        }
      }

      // Lena's confession only if alive
      if (isAlive("lena")) {
        t += `Lena finds you in the observation blister.\n\n"I've brought everyone's chart up to date," she says. "I left one out."\n\nShe hesitates, then adds quietly: "${state.flags.lena_authority === true ? "You left medical to me, so I ran my own readings without asking." : state.flags.lena_authority === false ? "You wanted to approve the major things. This one is past approving. My own readings." : "My own readings."} The first hour, before anybody woke you, I went into the docking collar to get Rourke out, and I didn't stop to find a suit. It isn't reversible. I have months, not years. Fewer, if we keep taking risks."`;
      } else {
        t += `There's nobody left in medical to tell you what it has cost. The ship goes on, with fewer people in it.`;
      }
      return t;
    },
    get choices() {
      const out = [];
      if (isAlive("lena")) {
        out.push({ text: "Stay with Lena. Ask what she needs.", next: "lena_dying", effects: { cohesion: 3 }, affinity: { lena: 10 } });
        out.push({ text: "Tell her that you've heard it. Go back to work.", flag: { said_months: "moved" }, next: "past_leak", effects: { cohesion: 1, integrity: 3 }, reply: [{ who: "lena", text: `"Good," says Lena. "That's how I'd like everybody to take it." She holds on to the chart a moment longer, and then she puts it in with the others.` }, `You've got to the bottom of the repair list before the shift is out.`] });
      } else {
        out.push({ text: "Medical is empty. Go back to work.", next: "past_leak", effects: { cohesion: -2 } });
      }
      return out;
    },
    onEnter: () => {
      if (isAlive("lena")) {
        if (!state.dying || typeof state.dying !== "object") state.dying = {};
        state.dying.lena = "kept working until the clock ran out";
      }
    }
  },
  lena_dying: {
    get image() { return isAlive("lena") ? "images/lena_star_window.jpg" : "images/observation_bridge_alt_2.jpg"; }, // SUN-UNUSED-ART-SCENES-01
    get text() {
      if (!isAlive("lena")) return `Medical is empty. The conversation you meant to have has nowhere to go.`;
      return `You stay.\n\nLena sits down on the edge of the observation blister. It isn't meant to be sat on. ${state.flags.power === "cut" ? "The printed photograph is still taped over the dead panel, and she looks at the strip of real stars beside it." : "The stars go by behind her, not very fast."}\n\n"This is where I tell the family that they can ask me anything," she says. "Go on, then."\n\nYou ask her whether there's something that she could take for it.\n\n"There was," says Lena. "I used the last of the heavy stabilizers on Rourke. I'd do it again, so we needn't have that conversation." She holds both of her hands out in front of her, flat, and looks at them. They're quite steady. "I can work until these go. You'll hear it from me when they do. You won't have to watch me and wonder."\n\nThen she gives you one of them to hold.`;
    },
    get choices() {
      if (!isAlive("lena")) return [{ text: "Move on.", next: "past_leak" }];
      const opts = [
        { text: "Promise her the work will matter. Then go deal with the crew.", flag: { said_months: "matter" }, next: "prom_make_lena", reply: [{ who: "lena", text: `"It had better," says Lena. "I'm not doing it for the food."` }], effects: { cohesion: 2 }, affinity: { lena: 6 }, trust: { lena: 4 } },
        { text: "Ask her whether the vault should outrank her own remaining time.", flag: { said_months: "outrank" }, next: "prom_make_lena", reply: [{ who: "lena", text: `"I'd be a poor sort of doctor if I said no," says Lena. "And I'm not going to say yes. You'll have to be the one who says it. I'm sorry about that."` }], effects: { cohesion: -2 }, lean: { future: 2 } }
      ];
      if (!state.romance.lena && !hasMark("lena", "declined")) {
        opts.unshift({ text: "Keep hold of her hand, and stay.", next: "romance_lena_1", effects: { cohesion: 4 }, affinity: { lena: 8 } });
      }
      return opts;
    }
  },
  // PRE: Lena living; reached from lena_dying before the intimacy decision
  // WRITES: choices only; scene entry writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: dead Lena gets the empty-blister exit
  // IMAGE: HITL staged plate images/romance_lena_1.jpg (MEASURE_LIVE_VS_HITL_88 + OWNER HITL wire).
  //   Living-path only; dead/empty blister keeps observation_bridge_alt_2 via resolver.
  //   The later optional rinse stays on lena_shower / shower_lena.jpg.
  romance_lena_1: {
    get text() {
      if (!isAlive("lena")) return `The blister is empty. Whatever might have happened here has nowhere to land.`;
      return `You don't let go of it.\n\nIt's a while before she says anything. She turns your hand over, and tilts it to the light. "You've got a splinter in there," says Lena. It's steel. She has it out before you've found the place.\n\n${ventShadow("lena")}"I'm not asking you to save me," she says. "I had that one out with myself, and I was quite firm. I'd like to spend tonight with somebody who isn't bleeding." She looks at your thumb. "Not much, anyway. And if it's pity, I've got plenty of my own, thank you. So if it's that, go. If it isn't, I've had my boots off for ten minutes, and you haven't noticed."\n\nIt's cold up here in the blister, and very quiet. The hatch is shut. One of you must have shut it.`;
    },
    get choices() {
      if (!isAlive("lena")) return [{ text: "Move on.", next: "past_leak" }];
      return [
        { text: "It isn't pity. Show her.", next: "romance_lena_sex", effects: { cohesion: 3 }, affinity: { lena: 10 }, trust: { lena: 8 } },
        { text: "Hold her hand, and only that.", next: "past_leak", effects: { cohesion: 4 }, affinity: { lena: 12 }, trust: { lena: 10 }, mark: { lena: "held_only" }, reply: [{ who: "lena", text: `Her fingers are cold, and after a while they aren't. "Somebody'll be looking for you," says Lena. Neither of you does anything about it.` }] },
        { text: "Say that she's frightened, and that you'd better go.", next: "past_leak", effects: { cohesion: 1 }, affinity: { lena: 4 }, trust: { lena: 2 }, mark: { lena: "declined" }, reply: [{ who: "lena", text: `She takes her hand back, and looks at it, and puts it in her pocket. "That's decent of you," says Lena. "I'm not sure that I wanted decent."` }] }
      ];
    },
    image: "images/romance_lena_1.jpg"
  },

});
