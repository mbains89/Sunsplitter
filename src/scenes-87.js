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
    { who: "jiro", text: `"It's twelve minutes if you feel about for the marks," says Jiro. "I've got the marks. I'll read them to you. Then it's eight minutes forty." "What's the error?" says Tomas, from inside the helmet. "Twenty seconds," says Jiro. "I'd like you to use them to come back."` },
    `He does it in eight minutes fifty-one. The collar goes home crooked, and the spine groans from one end to the other. It holds.`,
    { who: "tomas", text: `Jiro goes on reading after the hatch is shut. He's reading out nothing, very steadily. Tomas has to go and take the headset off him. "I'm on this side," says Tomas.` }] }];
  if (way === "sela") return [{ ...base, text: "Put Sela on the channel, with the list of the seeds.", reply: [
    { who: "sela", text: `"He breathes too fast in a suit," says Sela. "He always has. I will read to him, and he will breathe once for each."` },
    `She reads him all thirty-one kinds, one to a breath, and then she goes back to the beginning. Nine minutes of air lasts for twelve and a half. The collar goes home crooked, and it holds.`,
    { who: "tomas", text: `"You left out the rye," says Tomas, when the helmet comes off. He's gray to the lips. "I did not leave it out," says Sela. "I was keeping it for you."` }] }];
  return [];
}

// act3_lethal_elias_order.
function livesHandleChoice() {
  const way = livesWay("elias"), base = { next: "act3_lethal_mira_board", effects: { supplies: -5 }, requires: { supplies: { min: 5 } }, flag: { way_elias: way }, aliveAll: ["elias", way] };
  if (way === "vess") return [{ ...base, text: "Send Vess in with him, and all the bottles we've got.", reply: [
    { who: "vess", text: `"Two people, turn about," says Vess. "One holds, and one breathes. It's in Dawnbreak's manual. There's a diagram."` },
    { who: "elias", text: `"No," says Elias. He looks at the gauge, and then he looks at her. "Four paces behind me," he says.` },
    `It takes eleven minutes and most of the locker. You hear them over the channel, counting each other in and out. When the door drops shut they come out with one mask between them. Elias logs it as two exits.`] }];
  if (way === "amara") return [{ ...base, text: "Do the air again, with the weight in Amara's ledger.", reply: [
    { who: "amara", text: `"That feed's worked out for a man of ninety kilos," says Amara. She has the ledger under her arm. "He's seventy-eight. I've the weight of every bean he ever put back. Do your sum again."` },
    `You do it again. It comes out four minutes longer. Elias goes in and sits on the handle, breathing like a smaller man, and the gauge goes flat with fifty seconds left.`,
    { who: "elias", text: `Amara is there with a plate when he comes out. It's the size of a hatch cover. Elias looks at it. He sits down on the deck, in the middle of the corridor, and eats the lot.` }] }];
  return [];
}

// act3_lethal_mira_board. `next` is where that scene's other answers go.
function livesPhaseChoice(next) {
  const way = livesWay("mira"), base = { next, effects: { integrity: -5 }, requires: { integrity: { min: 15 } }, flag: { way_mira: way }, aliveAll: ["mira", way] };
  if (way === "jiro") return [{ ...base, text: "Ask Jiro for his half second.", reply: [
    { who: "mira", text: `Mira looks at the two traces for some time. "They're half a second apart," she says. "So are we."` },
    { who: "jiro", text: `"I've got the other half," says Jiro, over the channel. "I've had it all along. Say when."` },
    `She says when. He moves the nav clock, and the phase lies down flat on both boards, with nobody in the bay at all. It takes a bearing out of the drive. The two clocks agree for a day and a half. Then one of them is wrong again, and nobody reports it.`] }];
  if (way === "amara") return [{ ...base, text: state.flags.spoon === "stopped" ? "Get the wooden spoon out of your desk. It'll cost us some deck." : "Send to the growing bay for the wooden spoon. It'll cost us some deck.", reply: [
    { who: "amara", text: `"It's wood, love," says Amara. She has run the whole way. "It won't carry a current. I'd know. I've had it in that fan often enough."` },
    { who: "mira", text: `Mira turns it over. You can see her running figures on it. "From outside the door," she says. "It'll need a longer handle."` },
    `You lash it to a broom. At the third blow it lets go, with a crack like a plate breaking, and both traces lie down flat. There's a hole burned in the bay floor, and the spoon is charcoal as far as the bowl. "I'll be wanting that back," says Amara.`] }];
  if (way === "sela") return [{ ...base, text: "Send the load down the line to Sela's yellow lights.", reply: [
    { who: "mira", text: `"There's a line from here to the deck lights," says Mira. "It isn't on the drawings. I put it in. It's how I do the yellow." She already has her hand on it.` },
    `Every light on the ship goes yellow, and then a color you haven't got a name for. Then they burst, one after another, all the way down the corridor. In the bay, the heat stops climbing. It takes a week to put new ones in.`,
    { who: "sela", text: `Sela is standing in the dark at the far end, with glass in her hair. "That was a great deal of sun," she says. "I had only got as far as the second name."` }] }];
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
