// Sunsplitter — fate-endings.js
// SUN-OWN-ENDINGS-01: what became of each of them, and which order of yours it was. Text only: nothing here writes a run or moves an ending.
// An ending used to say the dead as a list of names ("Marcus Rourke. Jiro Okada. Vess."), the same words whether you had left somebody behind, opened a door
// on them or lost them to an accident. And nothing in it said who is alive because of something you gave up.
//
// - lostEndingLines: one sentence or two for each of the dead, by how they died (state.deathCause) and what you had ordered.
// - keptEndingLine: one of the living, and what you paid for it, by the answer that you gave in their emergency.

// By cause, and then by what you did about it. Whatever is said here was on the screen when it happened.
const LOST_ROURKE = {
  "died with company": `Rourke died with you sitting beside him.`,
  "died in silence while orders waited": `Rourke died while everybody was waiting for you to say something.`,
  "died while command was taken": `Rourke died while you were giving your first orders.`,
  "ordered to stop treatment": `You had Rourke's treatment stopped.`,
  "attempted rescue, still died": `You spent half of the medbay on Rourke, and he died anyway.`
};
// How the name is said, when his is the only one.
const LOST_ROURKE_NAME = {
  "died with company": `. Mostly it's you.`,
  "died in silence while orders waited": `. Then there's a silence, and this one is on purpose.`,
  "ordered to stop treatment": `, and you look at your plate.`
};
function lostLine(who) {
  const f = state.flags, cause = (state.deathCause || {})[who], name = crewFirstName(who);
  if (who === "rourke") return LOST_ROURKE[cause] || "";
  return {
    "left on the annex": `You left Tomas on the annex${{ logged: `. It's in the log, in your writing.`, shut: `, and you had the shutters closed, so that nobody could watch.` }[f.left_tomas] || `, and you stood at the glass until you couldn't find his lamp.`}`,
    "left in the blister": f.left_jiro === "locked" ? `You left Jiro in the blister, and you locked the helm. He asked for it back every six hours, for four days.`
      : `You left Jiro in the blister, and he went on steering the ship for you, for four more days.`,
    "left on Dawnbreak": f.left_vess === "silent" ? `You heard Vess calling, and you didn't answer. She asked eleven times.` : `You told Vess that you couldn't come for her. She thanked you for answering.`,
    "resources diverted to the vault": f.alarm_lena === "hers" ? `` : `You kept the power on the vault, and Lena died in the middle of a watch. She'd seen to everybody else first.`,
    "kept working until the clock ran out": f.alarm_lena === "hers" ? `` : `You let Lena go on working until it killed her. She'd seen to everybody else first.`,
    "held the line": f.alarm_elias === "stayed" ? `Elias held the door at B-four until his air ran out, and you read him the duty roster.` : `You let Elias shut the door at B-four from the inside. It held.`,
    "went back for the living and did not return": f.alarm_tomas === "ordered" ? `You ordered Tomas out to save the garden, and he went. He told you what wanted watering.` : `You let Tomas go out to save the garden. It took twelve minutes, and he had air for nine.`,
    "refused the order and paid for it": `You shut a door on two people, and Tomas went back for them. He got one of them out.`,
    "finished the repair": `You let Mira mend the drive from the inside. It's still a perfect repair.`,
    "would not leave the board": `You let Mira mend the drive from the inside. It's still a perfect repair, and you've still got her key.`,
    "lost the shared medical line to Lena": `There was one medical line for two people. You gave it to Lena, and ${name} died.`,
    [VENTED_CAUSE]: `You opened a vent with ${name} still breathing behind it.`
  }[cause] || (who === "lena" && f.alarm_lena === "hers" ? `Lena said no to being treated, and you let it be her no. You held the lamp for her until the end of the watch.` : "");
}
// Where a ship still flies, the dead come straight after its first words when you've lost more than Rourke.
function lostAtTheTop(title) { return new Set(state.dead || []).size > 1 && ["The Living Ship", "Still Burning", "Fracture", "The Long Dark"].includes(title); }
// Somebody you were with. One line, for the first of them.
function lostPartnerLine(dead) {
  const who = dead.find(k => state.romance[k] || state.romance.amara_tomas && ["amara", "tomas"].includes(k));
  if (!who) return "";
  const other = LIVING_CREW_KEYS.some(k => isAlive(k) && state.romance[k]), name = crewFirstName(who);
  return other ? `Now and then you still call somebody by ${name}'s name.` : `You still keep to your own side of the bunk, and leave ${name}'s.`;
}
function lostEndingLines(title) {
  const dead = [...new Set(state.dead || [])].sort((a, b) => (b === "rourke") - (a === "rourke")), quiet = title === "The Quiet Ship", cause = who => (state.deathCause || {})[who];
  if (!dead.length) return "";
  const ring = dead.filter(who => ["vented with the lower ring", "vented at twenty"].includes(cause(who)));
  const lines = [], plain = [];
  for (const who of dead) {
    if (ring.includes(who)) { if (who === ring[0]) lines.push(`You opened the lower ring to space with ${whatRemainsJoinNames(ring.map(crewFirstName))} inside.${ring.includes("sela") ? ` Sela was twenty.` : ``}`); continue; }
    const line = lostLine(who);
    if (line) lines.push(line); else plain.push(crewFirstName(who));
  }
  if (plain.length) lines.push(`You lost ${whatRemainsJoinNames(plain)}.`);
  const partner = lostPartnerLine(dead);
  const list = state.flags.berth_told === "names" && !nearlyAlone(); // supperTruthEndingLine: two more names in the same list
  if (quiet) return [...lines, partner].filter(Boolean).join(" ");
  const said = nearlyAlone() ? "You still say" : toldEnding("supper_name"), end = list ? `, and then the other two.` : ``;
  if (title === "Fracture" && dead.length > 1) return [...lines, partner, `There are two lists of the dead, and they aren't in the same order.`].filter(Boolean).join(" ");
  if (dead.length > 1) return [...lines, partner, `${said} all of the names at supper${end || "."}`].filter(Boolean).join(" ");
  return [...lines, partner, `${said} the name at supper${end || !nearlyAlone() && LOST_ROURKE_NAME[cause(dead[0])] || "."}`].filter(Boolean).join(" ");
}

// How you said that you'd lead them, in the first week, as it is now. The endings never mentioned it, but for the one in Fracture.
function ledEndingLine(title) {
  const f = state.flags;
  if (!bigRun() || nearlyAlone()) return "";
  if (gaveOther("noon")) return `It still says ASK ME, NOON, by the galley door. Somebody always comes with a list.`;
  if (gaveOther("days")) return `Everybody still gets a day of being in charge. Most of them have given it back to you by supper.`;
  return { together: `In the first week you ordered them to decide things with you. People still ask each other if that's an order.`, hard: `Your six rules are still up by the galley door. So is the seventh, in pencil. It says PLEASE.`,
    watch: title === "Fracture" ? "" : `In the first week you asked Elias who was talking against you. Nobody has ever asked what you wanted the names for.` }[f.leadership] || "";
}

// Who is alive because you gave something up for them. The key is the answer that you gave.
const KEPT_LINES = {
  elias: () => {
    const f = state.flags, how = f.alarm_elias || f.said_elias;
    return { brace: `Elias is alive because you blew a piece off the ship to get him out. He has never said so. He checks the patch every night.`, sealant: `You spent the last of the sealant on Elias. He still can't walk past a small leak without looking sorry.`,
      out: `You gave up a whole corridor to get Elias out. He says that it was a good corridor.`, pulled: `You gave up a whole corridor to pull Elias out of it. He says that it was a good corridor.`, shut: `You gave up a whole corridor to keep Elias out of it. He says that it was a good corridor.`,
      kept: `Elias told you about the cartridge that he'd hidden, and that's why he's alive. He hasn't hidden anything since. He's told you so twice.` }[how] || "";
  },
  mira: () => ({ both: `You and Mira mended the drive together, with a minute and a half to spare. She calls it a terrible repair. She won't let anybody touch it.`, cold: `You shut down the whole drive so that Mira didn't have to go in. She says that it sounds different now.`,
    jiro: ``, collar: `You threw away a piece of the drive so that Mira didn't have to go in. She still misses the piece.`, reserve: `You flooded the drive bay so that Mira didn't have to go in. She's still finding water in it.` })[state.flags.alarm_mira || state.flags.way_mira || state.flags.said_mira] || "",
  lena: () => ({ ordered: `You ordered Lena to sit down and be treated. She's alive, and she still hasn't forgiven the tone.`, sterile: `You spent the last of the sterile packs on Lena. She has written it up as waste, and signed it.`,
    vault: `Lena is alive on power that came out of the vault. She'd said no. She knows what you did, and she has never thanked you for it.`, power: `Lena is alive on power that came out of the vault. She has never asked you how many it cost.`,
    half: `Lena works half days, and you do the rest. Everybody is very polite about your bandages.`, taught: lenaPupil() ? `Lena is alive because ${crewFirstName(lenaPupil())} can do a thumb now. She still checks every one of them.` : ``, herself: `` })[state.flags.alarm_lena || state.flags.said_lena] || "",
  tomas: () => ({ loose: `You cut the annex loose, with everything green in it, and kept Tomas. Supper is smaller, and he's there to serve it.`, annex: `You cut the annex loose, with everything green in it, and kept Tomas. Supper is smaller, and he's there to serve it.`,
    hull: `You cracked the ship's spine to keep Tomas aboard. She never flew quite straight again.`, carried: `You all stood in a line once and passed the garden out to Tomas. He saved fourteen kinds, and he can say them like a prayer.`, line: `You all stood in a line once and passed the garden out to Tomas. He saved fourteen kinds, and he can say them like a prayer.` })[state.flags.alarm_tomas || state.flags.said_tomas]
    || (state.flags.left_tomas === "turned" ? `You'd already left Tomas behind once, when you turned the ship round for him. He knows. He's never brought it up.` : ""),
  vess: () => ({ talked: `Vess talked a machine into letting go of the ship. She says good night to people now, and not to machines.`, burned: `You burned a machine off the hull that only wanted to say good night to Vess. She keeps the radio turned down.`,
    arm: `You gave away the cargo arm, because of something that Vess had said to a machine. She's still paying you back, in tea.` })[state.flags.good_night] || ({ answered: `You told Vess once, in her sleep, that there was somebody on every deck. She has never shut one down since.`, cut: `Vess shut down two decks in her sleep once, before you cut the power. She's the last one to bed now, and she checks who's where.`,
    rung: `Two of the doors on this ship won't ever shut properly, because of something that Vess did in her sleep. She says good night to both of them.`, mother: `You sent Vess to bed once, as her mother would have. Nobody has told her. She stands up straighter when you come in.` })[state.flags.last_drill] || "",
  jiro: () => ({ his: `Jiro got a number wrong once, and you steered by his next one. He has checked everything twice since, and he's slept.`, checked: `Jiro got a number wrong once. He brings every one of them to be checked now, before anybody asks.`,
    burned: `Jiro got a number wrong once, and it cost a month of water. He's been washing in a cup ever since.`, list: `Jiro showed you the list of everything that he's ever got wrong. It has one line on it from this ship.` })[state.flags.rounded] || ({ truth: `Jiro told the ship once that it hadn't arrived. It took it well. It asks him every evening if he's sure.`, off: `You switched the whole ship off once, so that it would forget something. Jiro remembers it for the two of them.`,
    cargo: `The ship landed once, on nothing, because of some numbers that Jiro had put in. It thought that it was rather cold out.`, guests: `The ship is still waiting for three hundred people, because Jiro told it to. It keeps a light on for them.` })[state.flags.touchdown] || "",
  sela: () => ({ held: `You held the light once, while Sela mended something that she'd hidden. She hasn't hidden anything since. She has tried.`, sent: `You sent Sela away from a thing that she wanted to mend. She has learned how to mend it since.`,
    moved: `You and Sela carried a whole row of the vault through a wall in your arms. She can tell you which ones were heavy.`, hands: `Sela asked for help once, in front of everybody. She says that it was not so bad.` })[state.flags.red_light] || ({ nursed: `You caught a fever once, from Sela, because you went in to her. She counts it as a present.`, dosed: `The last of the strong medicine went to Sela. She asks after everybody's health, and she writes down what they say.`,
    opened: `Sela's fever went all round the ship once. She took soup to every one of you, and she kept a list.`, glass: `You sat against a glass door for three nights once, with Sela on the other side of it. It was a very thin door.` })[state.flags.spots] || "",
  amara: () => ({ shut: `You shut the door on Amara's seedlings once, to stop a fire. She's planted the same ones again.`, space: `You blew a fire out into space once, with Amara holding on to a shelf. She's let the shelf stay where it is.`,
    woke: `Amara started a fire once, and everybody came out in their socks to help. She's darned every one of the socks.`, beer: `You put out Amara's fire with the beer that she'd been hiding. She's brewing again.` })[state.flags.wire] || ({ handed: `For one night Amara had the command of the ship, and all of you on a rope. She says that you were the easy one to lead.`, emptied: `Amara poisoned the whole crew once, by accident, and saved them with a bucket. She'd rather that you left out both halves.`,
    locked: `Amara locked everybody up for a night once, on your order, for their own good. She still knocks before she opens a cupboard.`, coffee: `Amara gave up the last real coffee to keep you all on your feet. She's been trying to grow some since.` })[state.flags.bad_bread] || ""
};
function keptLine(who) { return isAlive(who) && KEPT_LINES[who] ? KEPT_LINES[who]() : ""; }
// One of them has a place in every ending with a crew left in it: first whoever came closest to dying, and not whoever has the closing words.
function keptEndingLine(near) {
  if (nearlyAlone()) return "";
  const who = ["tomas", "mira", "elias", "lena"].filter(k => !(near && near.who === k) && keptLine(k));
  return who.length ? keptLine(who[sharedPick(who.length)]) : "";
}
// Not the same one each time: by how the run went, and the same again when the page is opened a second time.
function sharedPick(n) { return (state.integrity + state.supplies + state.embryos) % n; }
