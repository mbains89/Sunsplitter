// Sunsplitter — scenes-87.js
// SUN-CREW-LIVES-05 (L-069): what the crew are to each other gives a way out of an order that would kill one of them.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: clock_blood (this file); cat, cat_late, ifme, ifme_read, ifme_back (src/scenes-88.js)
// SPINE: clock_blood stands where act3_lethal_lena_sterile does. The others are moments in LIVES_BEATS, as in scenes-81.js:
//   cat     everybody                    before time_pass; then cat_late
//   ifme    everybody                    before the first death among the three calls; then ifme_read or ifme_back
// THE WAYS: livesWay(call) gives each of the four deadly orders at most one more answer, from the two people the run has
//   made something of. They are choices in the scenes that already ask the question, and cost the ship five or less:
//   act3_lethal_lena_clock    dose (Mira) or poppies (Amara)          everybody gives Lena a pint
//   act3_lethal_tomas_cost    sill (Jiro) or eaten (Sela)             twelve minutes' work on nine minutes' air
//   act3_lethal_elias_order   rounds (Vess) or plate (Amara)          two on one mask; or he weighs less than they think
//   act3_lethal_mira_board    half (Jiro), spoon (Amara), sunlamp (Sela)
// STATE WRITES: flags way_lena, way_tomas, way_elias, way_mira (who helped), cat, cat_end, ifme, ifme_end; declared
//   integrity, cohesion and supplies; trust and affinity. clock_blood clears dying.lena, as act3_lethal_lena_sterile does.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: a way needs both people living. Everybody else is read from isAlive. ifme_read quotes one line
//   that the dead person wrote on a sheet of paper.
// IMAGE: REUSE medbay_dim_empty.jpg. Wanted: a queue of the crew down the medbay corridor with
//   their sleeves rolled up; a wooden spoon lashed to a broom, burnt black, on an engineering console.
// ═════════════════════════════════════════════════════════════════

const LIVES_WAYS = {
  lena: { mira: f => !!f.dose, amara: f => !!f.poppies && f.poppies !== "pulled" },
  tomas: { jiro: f => !!f.sill, sela: f => !!f.eaten },
  // Told to eat, or eating at the table with her, he has put the weight back on, and there is nothing in Amara's ledger to save him with.
  elias: { vess: f => !!f.rounds, amara: f => !!f.plate && f.plate !== "ordered" && f.plate_end !== "eaten" },
  mira: { jiro: () => livesPaired(), amara: f => !!f.spoon, sela: f => !!f.sunlamp && f.sunlamp !== "stopped" && !sunWhite() }
};
function livesOthers(who) { return ["lena", "elias", "mira", "amara", "sela", "tomas", "jiro", "vess"].filter(key => key !== who && isAlive(key)); }
// Who can help the person this order would kill, or null.
function livesWay(call) {
  if (!isAlive(call) || (call === "lena" && livesOthers("lena").length < 3)) return null;
  return Object.keys(LIVES_WAYS[call]).find(key => isAlive(key) && LIVES_WAYS[call][key](state.flags)) || null;
}

// act3_lethal_lena_clock: who has worked out another way.
function livesBloodLine() {
  const way = livesWay("lena");
  if (way === "mira") return `\n\nMira has come in with a page of figures. "It's in the blood," she says. "So change the blood. There are ${livesOthers("lena").length} of us, and you. I've done the sum." She turns to Lena. "I'm asking you first," says Mira. "It's 14:20. Would you like some of ours?"

"No," says Lena.

"I've written it down," says Mira. "I'll ask again at half past."`;
  if (way === "amara") return `\n\nAmara has come up from the growing bay with dirt on her hands and one sleeve rolled to the shoulder. "It's the blood that's gone bad," she says. "Well, we've blood. There's ${livesOthers("lena").length} of us standing around full of it."

"It isn't soup, Amara," says Lena.

"It's exactly like soup," says Amara.`;
  return "";
}
function livesBloodChoice() {
  const way = livesWay("lena");
  return way ? [{
    text: "Send for everybody. A pint each, and the watch can go short.",
    next: "clock_blood", effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { way_lena: way }, aliveAll: ["lena", way]
  }] : [];
}

// act3_lethal_tomas_cost, when it is the annex he is going out for.
function livesAnnexChoice() {
  const way = livesWay("tomas"), base = { next: "act3_lethal_elias_order", effects: { integrity: -4 }, requires: { integrity: { min: 14 } }, flag: { way_tomas: way }, aliveAll: ["tomas", way] };
  if (way === "jiro") return [{ ...base, text: "Put Jiro on the channel. Let him talk Tomas through it.", reply: [
    { who: "jiro", text: `Jiro: It's twelve minutes if you feel about for the marks. I'll read them to you. Then it's eight forty.` },
    `The collar goes home crooked, and it holds. Jiro goes on reading after the hatch is shut.`,
    { who: "tomas", text: `Tomas: I'm on this side.` }] }];
  if (way === "sela") return [{ ...base, text: "Put Sela on the channel. She can keep his breathing slow.", reply: [
    { who: "sela", text: `Sela: I will read him the list of the seeds, and he will breathe once for each.` },
    `Nine minutes of air lasts for twelve and a half. The collar goes home crooked, and it holds.`,
    { who: "tomas", text: `Tomas: You left out the rye.` },
    { who: "sela", text: `Sela: I was keeping it for you.` }] }];
  return [];
}

// act3_lethal_elias_order.
function livesHandleChoice() {
  const way = livesWay("elias"), base = { next: "act3_lethal_mira_board", effects: { supplies: -5 }, requires: { supplies: { min: 5 } }, flag: { way_elias: way }, aliveAll: ["elias", way] };
  if (way === "vess") return [{ ...base, text: "Send Vess in with him. They can share the air.", reply: [
    { who: "vess", text: `Vess: One holds, and one breathes. It's in Dawnbreak's manual. There's a diagram.` },
    { who: "elias", text: `Elias: Four paces behind me.` },
    `It takes eleven minutes, and most of the bottles. They come out with one mask between them. Elias logs it as two exits.`] }];
  if (way === "amara") return [{ ...base, text: "Work out the air again. Amara knows what he weighs.", reply: [
    { who: "amara", text: `Amara: That's worked out for a man of ninety kilos, love. He's seventy-eight.` },
    `It comes out four minutes longer. The gauge goes flat with fifty seconds left.`,
    { who: "elias", text: `Amara's there with a plate when he comes out. He sits down in the corridor, and eats the lot.` }] }];
  return [];
}

// act3_lethal_mira_board. `next` is where that scene's other answers go.
function livesPhaseChoice(next) {
  const way = livesWay("mira"), base = { next, effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { way_mira: way }, aliveAll: ["mira", way] };
  if (way === "jiro") return [{ ...base, text: "Ask Jiro to move his clock. It's half a second out.", reply: [
    { who: "mira", text: `Mira: The pumps are half a second apart. So are we.` },
    { who: "jiro", text: `Jiro: I've got the other half. Say when.` },
    `She says when. The pumps go quiet, with nobody in the bay at all. It costs the drive a bearing.`] }];
  if (way === "amara") return [{ ...base, text: state.flags.spoon === "stopped" ? "Fetch the spoon from your desk. Wood won't carry a current." : "Send for Amara's wooden spoon. Wood won't carry a current.", reply: [
    { who: "mira", text: `Mira: From outside the door. It'll need a longer handle.` },
    `You lash it to a broom. At the third blow the switch lets go, and there's a hole burned in the bay floor.`,
    { who: "amara", text: `Amara: I'll be wanting that back, love.` }] }];
  if (way === "sela") return [{ ...base, text: "Send the load to Sela's lights. They'll burst, every one of them.", reply: [
    { who: "mira", text: `Mira: There's a line from here to the deck lights. I put it in. It's how I do the yellow.` },
    `They all go yellow, and then they burst, one after another. In the bay the heat stops climbing.`,
    { who: "sela", text: `Sela: That was a great deal of sun.` }] }];
  return [];
}

// What Remains: how they came out of it. Text only.
function livesWayRemains(who) {
  const way = state.flags["way_" + who];
  return {
    lena: { mira: ` She went on for as long as she did with a pint of everybody in her.`, amara: ` She went on for as long as she did with a pint of everybody in her.` },
    tomas: { jiro: ` He came back from the annex collar with nine seconds of air, because somebody was reading to him.`, sela: ` He came back from the annex collar on thirty-one breaths, said over and over.` },
    elias: { vess: ` He came out of Station B-four with one mask between two people, and logged it as two exits.`, amara: ` He came out of Station B-four because Amara had weighed the beans.` },
    mira: { jiro: ` She let the two clocks agree, once, and it kept her out of the bay.`, amara: ` She mended a drive with a wooden spoon.`, sela: ` She burst every light on the ship so as not to go into one room.` }
  }[who]?.[way] || ROOMS_WAY_REMAINS[who]?.[way] || alarmRemains(who); // SUN-REBUILD-SHIP-01, SUN-TWO-ALARMS-01
}

registerScenes({

  // PRE: act3_lethal_lena_clock, the fourth answer; Lena and way_lena living, three others or more | WRITES: clears dying.lena
  // DEATH: none | IMAGE: REUSE images/medbay_dim_empty.jpg (people-free)
  clock_blood: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => {
      if (!isAlive("lena")) return "act3_vault_face";
      delete state.dying.lena;
    },
    text: () => {
      if (!isAlive("lena")) return `Medical is empty. The watch continues.`;
      let t = `By three o'clock there's a queue down the corridor. Everybody in it has one sleeve rolled up. The board says that the watch is short by ${livesOthers("lena").length}, and that nobody has been on the hull since noon.\n\n`;
      if (isAlive("elias")) t += `Elias goes first. He won't sit down for it. He's also the first to hit the deck, all at once, like a door coming off.\n\n`;
      if (isAlive("jiro")) t += `"Four hundred and seventy-two milliliters," says Jiro. He has watched every one of them go down the tube. "It was meant to be four seventy. I'd like her to have the two."\n\n`;
      if (isAlive("vess")) t += `"It says 'universal' on my file," says Vess. She holds her arm out very straight. "I always thought that it was a compliment."\n\n`;
      if (isAlive("sela")) t += `Sela wants to know where exactly it's going. Lena tells her: in at the elbow, up the arm and through the heart. "Good," says Sela. "I should like to have been there."\n\n`;
      if (isAlive("tomas")) t += `Tomas says a few words to the bag, privately, before he lets go of it.\n\n`;
      if (isAlive("amara")) t += `Amara has made tea for forty.\n\n`;
      t += isAlive("mira")
        ? `Lena is on the wrong end of her own needle, and she can't bear it. "Not there," she says. "That's not a vein, that's a tendon. Who taught you this?"

"You did," says Mira. "On Thursday. You were asleep for some of it."\n\n`
        : `Lena is on the wrong end of her own needle, and she can't bear it. She corrects the angle, the tape, and the way that people are standing.\n\n`;
      return t + `The trace comes down a little with every bag. After the last one it's under the red line, and it stays there. It won't stay there for good. Everybody in the corridor has been told that. They've all put their names down again for next month.

Lena looks along the row of empty bags. Each one has a name on it.

"Functional," she says. "Not cured." She clears her throat. "I'd like it noted that I said no. I said it several times."`;
    },
    get choices() {
      return [
        { text: "Roll up your own sleeve. \"One more.\"", next: "act3_vault_face", effects: { cohesion: 2 }, affinity: { lena: 3 }, alive: "lena",
          reply: [{ who: "lena", text: `"You need yours," says Lena. "You're supposed to be thinking." She takes it anyway. She holds the bag up to the lamp for a while when it's full. "I'd expected it to look different," she says.` }] },
        { text: "\"It's noted.\" Send them all to lie down.", next: "act3_vault_face", effects: { integrity: 1 }, trust: { lena: 4 }, alive: "lena",
          reply: [{ who: "lena", text: `They go, holding on to the wall. When there's nobody left to see it, Lena puts her hand flat on the inside of her own elbow, over the tape, and keeps it there.` }] },
        ...(isAlive("lena") ? [] : [{ text: "Back to the watch.", next: "act3_vault_face" }])
      ];
    }
  }

});
