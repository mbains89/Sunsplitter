// Sunsplitter — engine-endings.js
// Endings: resolveEnding picks the ending, the build*Text functions write each one, and
// showWhatRemains, buildEndingFooter and setEndingArt put the ending screen together. landfallAhead
// and canYellowCircle also gate the routes in src/scenes-56.js and src/scenes-57.js.
// Moved out of src/engine.js unchanged (SUN-CLEAN-ENGINE-ENDINGS-01, L-043). A plain script that
// index.html loads before engine.js, so everything here exists before engine.js runs.
// It uses three names from engine.js, all when called: currentEndingArt, crewFirstName and
// syncEndingArtForScreen.

// L-024 Option B: ending resolution never invents a result for an untested promise.
// Only an authored promise-test scene may change "made" to "kept" or "broken".
function forceResolvePromises() {
  if (!state.promises) return;
}

// SUN-RECAP-HONESTY-01: only a private memory is cited (lastPrivateMemory in state.js).
function lastEndingMemory() {
  const untestedHolders = Object.keys(state.promises || {}).filter(who => state.promises[who] === "made");
  return lastPrivateMemory(memory => {
    const lower = memory.toLowerCase();
    return untestedHolders.some(who => {
      const holder = crewFirstName(who).toLowerCase();
      return lower.includes("promis") && lower.includes(holder);
    });
  });
}

function resolveEnding() {
  forceResolvePromises();
  const s = state.survivors;
  const c = state.cohesion;
  const emb = state.embryos;
  const integ = state.integrity;
  const sup = state.supplies;
  const deadNames = namedDead({ causes: false });
  const crisis = state.flags.crisis;
  const final = state.flags.final;
  const planet = state.flags.planet;
  const leadership = state.flags.leadership;
  const reckon = state.flags.reckon;
  const vaultSac = state.flags.vault_sacrifice;
  const preg = state.flags.pregnancy_risk;
  const fav = favoritism();
  const shape = ideologyShape();
  const futureVoices = voicesFor("future");
  const livingVoices = voicesFor("living");

  let title = "";
  let text = "";
  let art = null;

  // --- Rare: The Yellow Circle ---
  // Reachable: no vent, Sela spoken + not ignored, living shape, cohesion/survivors,
  // Tomas not broken by player choice, final is endure/hold/comfort
  if (canYellowCircle()) {
    title = "The Yellow Circle";
    art = "images/sela.jpg";
    text = buildYellowCircleText(vaultSac);
  }
  // Landfall — high bar, action-driven. Early planet commitment is not a substitute for the final hold order.
  else if (landfallGate()) {
    title = "Landfall";
    art = "images/ending_landfall.jpg";
    text = buildLandfallText(shape, planet, final);
  }
  // The Way Back — the ship was turned for Earth, and enough is left of it to arrive (SUN-TURN-BACK-01)
  else if (wayBackAhead()) {
    title = "The Way Back";
    art = "images/ship_exterior_2.jpg";
    text = buildWayBackText();
  }
  // Living Ship — chose living at the hard vault moment (action-driven; embryos truth in text)
  else if (vaultSac === "living" && s >= 5 && c >= 30) {
    title = "The Living Ship";
    art = "images/ending_ship.jpg";
    text = buildLivingShipText(futureVoices, livingVoices, preg, emb, final);
  }
  // Quiet Ship — collapse
  else if (s <= 4 || (emb < 25 && c < 30) || (integ < 15 && s <= 5)) {
    title = "The Quiet Ship";
    art = "images/ending_ship.jpg";
    text = buildQuietShipText(deadNames, shape, final);
  }
  // Still Burning — held together
  else if (c >= 48 && s >= 5 && integ >= 22 && (leadership === "together" || reckon === "public" || reckon === "memory" || state.flags.mid_arc === "living")) {
    title = "Still Burning";
    art = "images/observation_bridge.jpg";
    text = buildStillBurningText(crisis, shape, final, planet);
  }
  // Fracture — hard authority or cold vault with low cohesion
  else if (c < 30 || leadership === "watch" || reckon === "suppress" || (vaultSac === "future" && c < 40)) {
    title = "Fracture";
    art = "images/ending_fracture.jpg";
    text = buildFractureText(shape, leadership, reckon, deadNames, futureVoices, livingVoices, final);
  }
  // Default long dark
  else {
    title = "The Long Dark";
    art = "images/ending_ship.jpg";
    text = buildLongDarkText(final, planet, emb, preg, shape, integ, sup);
  }

  // Attachment footer
  if (title !== "The Yellow Circle") {
    text += buildEndingFooter(deadNames, title, fav, shape);
  }

  const debt = typeof relationshipDebtors === "function" ? relationshipDebtors() : [];
  if (debt.length) {
    const names = debt.map(k => crew[k] ? crew[k].name : k);
    text += "\n\nSome of the living never stopped measuring who got your private hours: " + names.join(", ") + ".";
  }
  // SUN-ENDINGS-01: the last thing an ending shows is a person. The Yellow Circle places its own.
  if (title !== "The Yellow Circle") text += `\n\n${endingClosing(title)}`;

  document.getElementById("ending-title").textContent = title;
  document.getElementById("ending-text").textContent = text;
  setEndingArt(art);
  showScreen("ending");
  // SUN-MEMORY-STORE-01 (L-054): one record per finished run, after the ending text is set.
  // SUN-SECOND-TAB-GUARD-01: a run this tab no longer saves reads and clears the trail of no slot.
  if (typeof shipMemoryRecordRun === "function") shipMemoryRecordRun(title, runTrailSaveSlot());
  // SUN-READ-AGAIN-01 (L-054): the ending as printed, to read again from the gallery.
  if (typeof privateHoursNoteEnding === "function") privateHoursNoteEnding(title, text, art);
}

function showWhatRemains() {
  const el = document.getElementById("what-remains-text");
  if (!el) return;
  const facts = typeof whatRemainsFacts === "function" ? whatRemainsFacts() : [];
  el.textContent = facts.length ? facts.join("\n\n") : "What remains of this run is thin — names, debts, and the corridor you just left.";
  // SUN-CREW-EPILOGUES-01: one paragraph per crew member under the reflection lines, in its own
  // element so the 3–6 reflection lines (L-008) and the checks that pin them are unchanged.
  const crewEl = document.getElementById("what-remains-crew");
  const crewHeading = document.getElementById("what-remains-crew-heading");
  if (crewEl) {
    const paragraphs = typeof crewEpilogues === "function" ? crewEpilogues() : [];
    crewEl.textContent = paragraphs.join("\n\n");
    crewEl.classList.toggle("hidden", !paragraphs.length);
    if (crewHeading) crewHeading.classList.toggle("hidden", !paragraphs.length);
  }
  showScreen("what-remains");
  const heading = document.getElementById("what-remains-heading");
  if (heading && typeof heading.focus === "function") {
    try { heading.focus(); } catch (e) { /* ignore */ }
  }
}

// The Landfall gate, one source for resolveEnding and for the route that leads there.
function landfallGate() {
  const f = state.flags;
  return (
    state.survivors >= 6 &&
    state.cohesion >= 50 &&
    state.embryos >= 65 &&
    state.integrity >= 35 &&
    f.crisis !== "vent" &&
    f.vault_sacrifice !== "living" &&
    f.final === "hold" &&
    (f.leadership === "together" || f.reckon === "public" || f.reckon === "memory" || ideologyShape() === "future")
  );
}

// SUN-LANDFALL-ROUTE-01 (L-051): will this run end in Landfall? resolveEnding tries the Yellow Circle first.
function landfallAhead() {
  return landfallGate() && !canYellowCircle();
}

// SUN-TURN-BACK-01 (L-066): will this run end in The Way Back? Any turn order does, short of the collapse that
// The Quiet Ship tells. The route in src/scenes-74.js reads it on entry.
function wayBackAhead() {
  const s = state.survivors;
  return state.flags.final === "turn" && s >= 5 && !(state.embryos < 25 && state.cohesion < 30) && !(state.integrity < 15 && s <= 5);
}

function canYellowCircle() {
  return (
    state.flags.crisis !== "vent" &&
    hasMark("sela", "spoken") &&
    isAlive("sela") &&
    ideologyShape() === "living" &&
    state.cohesion >= 50 &&
    state.survivors >= 6 &&
    !hasMark("tomas", "broke") &&
    !anyLeftBehind() && // SUN-LEFT-BEHIND-01: a refused rescue closes it, as the vent does
    state.flags.sela_attention !== "ignored" &&
    state.flags.sun_doctrine !== "scrubbed" &&
    (state.flags.sun_doctrine === "doctrine" || state.flags.sela_attention === "present" || state.romance.sela) &&
    (state.flags.final === "endure" || state.flags.final === "hold" || state.flags.final === "comfort")
  );
}

function buildYellowCircleText(vaultSac) {
  let text = `You did not deliver the future intact. You did not land on a world with a sun.\n\nWhat you delivered was smaller and stranger: a crew that still draws yellow circles on bulkheads, that still argues about plants and paste, that still looks for each other in the corridors.\n\nSela's suns multiplied. No one ordered them taken down.`;
  // Only cite acts that can actually have occurred this run
  if (isAlive("jiro") && (hasMark("jiro", "bonded") || hasMark("sela", "spoken"))) {
    text += ` Jiro stopped correcting the orbital math long enough to acknowledge the circles.`;
  }
  if (isAlive("tomas") && !hasMark("tomas", "broke") && (hasMark("tomas", "held") || hasMark("tomas", "bonded"))) {
    text += ` Tomas kept the silence from turning into something worse.`;
  }
  text += `\n\n`;
  text += yellowCircleRouteLines();
  if (radioEndingLine()) text += `${radioEndingLine()}\n\n`; // SUN-NIGHT-RADIO-01, for the same reason
  if (courseEndingLine()) text += `${courseEndingLine()}\n\n`; // SUN-COURSE-MAP-01, for the same reason
  if (stopsEndingLine()) text += `${stopsEndingLine()}\n\n`; // SUN-COURSE-STOPS-01, for the same reason
  if (asideEndingLine()) text += `${asideEndingLine()}\n\n`; // SUN-SMALL-GAMES-01, for the same reason
  if (earlyEventsEndingLine()) text += `${earlyEventsEndingLine()}\n\n`; // SUN-EARLY-EVENTS-01, for the same reason
  if (ringEndingLine()) text += `${ringEndingLine()}\n\n`; // SUN-WEAK-SCENES-01, for the same reason
  if (troubleEndingLine()) text += `${troubleEndingLine()}\n\n`; // SUN-RESCUE-TROUBLE-01, for the same reason
  if (morePlacesEndingLine()) text += `${morePlacesEndingLine()}\n\n`; // SUN-MORE-PLACES-01, for the same reason
  if (fartherPlacesEndingLine()) text += `${fartherPlacesEndingLine()}\n\n`; // SUN-MORE-PLACES-02, for the same reason
  if (matterEndingLine()) text += `${matterEndingLine()}\n\n`; // SUN-SMALL-MATTERS-01, for the same reason
  if (livesEndingLine()) text += `${livesEndingLine()}\n\n`; // SUN-CREW-LIVES-01, for the same reason
  if (secretEndingLine()) text += `${secretEndingLine()}\n\n`; // SUN-CREW-SECRET-01, for the same reason
  if (bookEndingLine()) text += `${bookEndingLine()}\n\n`; // SUN-THE-BOOK-01: this ending skips the footer
  if (vaultSac === "living") text += `When the grids failed, you chose the living. The embryo counts remember. So do the people who are still warm.\n\n`;
  if (state.flags.final === "hold") {
    text += `The rogue planet may still be ahead. The course is a fact on the board. The yellow circles are a fact on the bulkheads.\n\n`;
  } else if (state.flags.final === "comfort") {
    text += `You spent what was left on warmth. The drawings stayed up anyway.\n\n`;
  } else {
    text += `There is no grand destination. There is the next cycle, and the circles, and the people who still make them.\n\n`;
  }
  // SUN-ROMANCE-ARC-05 (L-050): this ending skips the footer, so the arc's end state is cited here.
  if (state.flags.sela_amber && isAlive("sela")) text += `Sela lit the lamp for one person once, and you stayed past amber.\n\n`;
  const memory = lastEndingMemory();
  if (memory) text += `Something private still sits with you: ${memory}\n\n`;
  text += `${endingClosing("The Yellow Circle")}\n\n`; // SUN-ENDINGS-01
  text += `You did not win the argument between Future and Living. You made a ship where Living still had a voice.`;
  return text;
}

// SUN-YELLOW-CIRCLE-ROUTE-01 (L-051): what the route's orders left behind. Empty for a save from before the route.
function yellowCircleRouteLines() {
  const f = state.flags;
  if (!f.circle_log) return "";
  let text = f.circle_rule === "walls" ? `The valves can be read. Everything else is yellow.`
    : f.circle_rule === "label" ? `There is a valve on this ship with two labels, and one of them is a sun.`
    : `Nobody ever learned who painted the valve. Whoever it was keeps the label clean.`;
  text += f.circle_hand === "paint" ? ` Somewhere there is a scrap of plate with a corner in its circle. No one has admitted to keeping it.`
    : f.circle_hand === "lamp" ? ` When the lamp goes round now, people take it by turns, and change arms.`
    : ` The names are said by whoever is nearest. They are still said slowly.`;
  text += f.circle_table === "feast" ? ` The peaches are gone. People date things from them.\n\n`
    : f.circle_table === "said" ? ` The vault count is spoken at the table every night, before the salt.\n\n`
    : ` The argument about paste has rules now, and a champion.\n\n`;
  text += f.circle_log === "nothing" ? `The log says there was nothing to report. It is the longest entry you ever thought about.\n\n`
    : f.circle_log === "count" ? `The log has one number in it for that cycle, and no unit. Everyone who reads it knows.\n\n`
    : f.circle_log === "names" ? `The log has a list of names in it for that cycle. For the first time since the breach, it is a list of the living.\n\n`
    : `There is one blank line in the log. Nobody has ever asked you to fill it in.\n\n`;
  return text;
}

function buildLandfallText(shape, planet, final) {
  if (state.flags.landfall_first) return buildLandfallRouteText(shape, planet);
  let text = `Against every probability, the ship holds together long enough.\n\nThe rogue planet grows from a data point into a disc of ice and dark rock. There is no sun to rise over it. There is only the cold light of distant stars and the faint heat of the Sunsplitter's remaining systems.\n\n`;
  if (planet === "committed" && final === "hold") {
    text += `You locked the course early and held it when the ship tried to argue. The board still shows the same destination.\n\n`;
  } else if (final === "hold") {
    text += `You ordered the course held when it mattered. The planet stopped being a file and became a direction.\n\n`;
  } else {
    text += `Arrival was never guaranteed — only possible.\n\n`;
  }
  text += `The vault is still viable. The living are still breathing. That combination was never guaranteed.\n\n`;
  if (shape === "future") text += `You kept the future intact when it cost you. The numbers people will remember that the package arrived.\n\n`;
  else if (shape === "split") text += `You tried to hold both sides of the argument. Arrival does not resolve it. It only changes the room in which it continues.\n\n`;
  text += `You do not know if the subsurface ocean is real. You know only that the people who are left still look at one another, and that the restart package survived the journey with them.\n\nArrival and salvation were never the same thing.\n\nYou land anyway.`;
  return text;
}

// SUN-LANDFALL-ROUTE-01 (L-051): the ending after the route was played. It cites the route's orders. A save
// from before the route, parked on the ending, has no landfall_first and keeps the text above.
function buildLandfallRouteText(shape, planet) {
  const f = state.flags;
  let text = `The Sunsplitter is down.\n\n`;
  if (planet === "committed") text += `You locked the course early and held it when the ship tried to argue. `;
  text += f.landfall_pass === "centre" ? `She came down the centre of the corridor, and the frame carried it. It will not carry anything again, and it does not have to.\n\n`
    : f.landfall_pass === "stores" ? `She came down the centre of the corridor on stores you will miss. There is only one season here, and it is already winter.\n\n`
    : `She came in by the shallow edge, and the planet chose the ground.\n\n`;
  text += f.landfall_site === "basin" ? `There is heat under the ice, and maybe water. The drill has not reached anything yet. Someone is always standing beside it.\n\n`
    : `The rock holds. It offers nothing else, and it never said it would. The ice has to be hauled.\n\n`;
  const dead = [...new Set(state.dead)].map(crewFirstName);
  text += f.landfall_first === "lamp" ? `The first light on this world was a yellow lamp at shoulder height, carried by someone who did not explain it.\n\n`
    : f.landfall_first === "noor" ? `The first word spoken on this world was a name. Noor has not been born, and she was here before any of you.\n\n`
    : f.landfall_first === "dead" ? `The first words spoken on this world were the names of people who did not reach it. ${dead.length > 1 ? `They were let through the hatch ahead of you, one at a time.` : `${dead[0]} went through the hatch ahead of you.`}\n\n`
    : `Nobody said anything first. There were boots, and breathing, and then somebody laughing because the ground was cold.\n\n`;
  text += `The vault is still viable. The living are still breathing. That combination was never guaranteed.\n\n`;
  if (shape === "future") text += `You kept the future intact when it cost you. The numbers people will remember that the package arrived.\n\n`;
  else if (shape === "split") text += `You tried to hold both sides of the argument. Arrival does not resolve it. It only changes the room in which it continues.\n\n`;
  text += `Arrival and salvation were never the same thing.\n\n`;
  text += f.sun_doctrine === "scrubbed" ? `No sun is going to rise. You go out anyway, and start.` : `No sun is going to rise. By the second day there is one on the hatch, in yellow, about the size of a hand.`;
  return text;
}

// SUN-TURN-BACK-01 (L-066): it cites the route's orders and stops at the glass. What is there is never said, here or
// anywhere else; endingClosing keeps the last twenty minutes for the person beside you.
function buildWayBackText() {
  const f = state.flags, sent = f.turn_stop === "vault";
  let text = `You turned the ship around.\n\n`;
  text += f.turn_why === "look" ? `You told them that somebody ought to go and look. People have been saying it to each other ever since, over the washing-up, in your voice.\n\n`
    : f.turn_why === "home" ? `You told them that you wanted to go home, and that you didn't have a better reason. In all this time nobody has come up with one.\n\n`
    : `You told them that you didn't know what was there. You've been asked again since, most days. You have never once guessed.\n\n`;
  text += f.turn_stop === "frame" ? `She stopped hard, and she has not been the same shape since. There are doors that you don't use.\n\n`
    : f.turn_stop === "stores" ? `She stopped so softly that nobody could say which day it was. Everybody could tell you what they ate that month.\n\n`
    : sent ? `The vault didn't stop. It's still on the old road, a long way out by now, going where all of you were going. Somebody else's children will wake up at the end of it and wonder who unbolted the door.\n\n` : ``;
  if (!sent && f.turn_stop) text += state.flags.vault_sacrifice === "living" ? `What's left of the vault came back with you. Nobody asked it. You told it anyway.\n\n`
    : `The vault came back with you, every one of them asleep, on the way to a place that they were only ever meant to be told about.\n\n`;
  const fall = longFallLines();
  if (fall) text += `${fall}\n\n`;
  text += buildShipAfterText({ vault: !sent });
  text += f.turn_watch === "listen" ? `There is a chair by the receiver with the arms worn pale. There was somebody in it every night of the way, and the first night it was you.`
    : f.turn_watch === "walk" ? (sent ? `Once in a while you find somebody standing where the vault was, on that very clean piece of floor. You leave them to it.` : `You were not the only one who went down to tell the vault. There is a list on the hatch now, with times on it, so that people don't have to queue.`)
    : f.turn_watch ? `For a good part of the way back, there was a lamp left on for you.` : `It took as long as it took.`;
  return text;
}

function buildFinalOrderText(final) {
  if (final === "turn") {
    return `You ordered the ship turned around for Earth. There was not enough left of her to finish the turn.\n\n`;
  }
  if (final === "hold") {
    return `The rogue-planet course remains on the board. You ordered it held when the final choice was yours.\n\n`;
  }
  if (final === "comfort") {
    return `You traded the destination for speed and comfort. The remaining margin went to the people already aboard.\n\n`;
  }
  if (final === "transmission") {
    return `You sent a final transmission into the dark. The ship went quiet afterward.\n\n`;
  }
  if (final === "endure") {
    return `You refused a grand purpose. The order was the next day, then the next.\n\n`;
  }
  return "";
}

function buildLivingShipText(futureVoices, livingVoices, preg, emb, final) {
  let text = `You chose the people who were already breathing.\n\nThe embryo counts are permanently lower (${emb}%). The vault remembers the cost.`;
  if (futureVoices.length) text += ` ${futureVoices.join(" and ")} ${futureVoices.length === 1 ? "calls" : "call"} it a failure of nerve.\n\n`;
  else text += `\n\n`;
  text += `But the habitation decks are warmer. The remaining crew still argues, eats, and now and then reaches for one another.\n\n`;
  if (preg === true) text += `A living pregnancy is possible. That fact sits in the medical bay like a second vault.\n\n`;
  if (livingVoices.length) text += `The living side of the argument — ${livingVoices.join(", ")} — still has a place to stand.\n\n`;
  text += buildShipAfterText();
  text += buildFinalOrderText(final);
  text += `You did not deliver the future intact. You delivered a smaller, warmer present.\n\nWhether that is enough is no longer a command decision.`;
  return text;
}

// SUN-BLEAK-ENDING-HONESTY-01: deaths that came at one of the Commander's orders or refusals. The
// attributable causes (the vent, a diverted bus, an ordered repair, a stopped treatment, a vented
// pocket) plus the lethal opportunities whose causes do not name the order: Lena's treatment left
// unbuilt, Elias sealed into B-four, Tomas sent through the annex, the shared line moved to Lena.
const ORDERED_DEATH_CAUSES = [
  "kept working until the clock ran out",
  "held the line",
  "went back for the living and did not return",
  "lost the shared medical line to Lena"
];
function deathByOrder() {
  return (state.dead || []).some(k => attributableDeath(k) ||
    ORDERED_DEATH_CAUSES.includes(state.deathCause && state.deathCause[k]));
}

function buildQuietShipText(deadNames, shape, final) {
  // SUN-BLEAK-ENDING-HONESTY-01: say which collapse this is (the gate's own terms), not both as a hedge.
  const fewLeft = state.survivors <= 4 || (state.integrity < 15 && state.survivors <= 5);
  const vaultThin = state.embryos < 25;
  let text = fewLeft && vaultThin ? `Only a few of you remain, and what remains of the restart package is too thin to matter.\n\n`
    : fewLeft ? `Only a few of you remain.\n\n`
    : `What remains of the restart package is too thin to matter.\n\n`;
  if (deadNames.length) text += `The dead: ${deadNames.join("; ")}.\n\n`;
  if (shape === "future") text += `You protected the vault when you could. It did not save the room.\n\n`;
  // SUN-BLEAK-ENDING-HONESTY-01: not after crew died at the Commander's order or refusal.
  if (shape === "living" && !deathByOrder()) text += `You protected the living when you could. There were not enough left to matter.\n\n`;
  text += buildFinalOrderText(final);
  text += `The Sunsplitter drifts. Systems fail one by one. There is no longer any pretense of a future.\n\nYou sit with the last of them in the observation blister and watch the stars that do not care.\n\nWhen the final systems go dark, no one speaks.\n\nThis is how the last light goes out.`;
  return text;
}

function buildStillBurningText(crisis, shape, final, planet) {
  let text = `Against every reasonable expectation, the group holds.\n\n`;
  if (crisis === "vent") text += `The cost is permanent. Names are not spoken lightly.\n\n`;
  // SUN-RECAP-HONESTY-01: when the vault choice set the shape against the recorded orders What Remains
  // cites, say it was the vault choice, so the two screens do not disagree about the lean.
  const byVault = shape !== whatRemainsIdeologyShape();
  if (shape === "future") text += byVault ? `At the vault fault you kept the vault and the mission. The living remember the cold — but they are still here.\n\n` : `You leaned toward the vault and the mission. The living remember the cold — but they are still here.\n\n`;
  else if (shape === "living") text += byVault ? `At the vault fault you chose the breathing. The embryo counts are wounded. The room is not.\n\n` : `You leaned toward the breathing. The embryo counts are wounded. The room is not.\n\n`;
  else text += `You refused to let either side of the argument own the ship completely.\n\n`;
  text += buildShipAfterText();
  if (final === "hold") {
    text += state.flags.course_briefed || state.flags.position_certain
      ? `The course remains locked on the rogue planet. Verified corridor: day 181 through day 184. One pass.\n\n`
      : `The course remains locked on the rogue planet. Fourteen months. No guarantee.\n\n`;
  }
  else if (final === "comfort") text += `You abandoned the destination for warmth and slightly less hunger.\n\n`;
  else if (final === "transmission") text += `A final transmission went out. The ship went quieter afterward.\n\n`;
  else text += `There is no grand destination. Only the work of the next cycle.\n\n`;
  text += `When you walk the corridors, people still meet your eyes. It is not hope. It is the refusal to die on the same day.`;
  return text;
}

function buildFractureText(shape, leadership, reckon, deadNames, futureVoices, livingVoices, final) {
  // SUN-ENDINGS-01: this ending is also reached with cohesion high, by the orders that taught people to
  // stop talking. Then it says so, rather than calling a crew that still obeys together a scattered one.
  const obeys = state.cohesion >= 48;
  let text = obeys ? `Everyone on this ship does what you say. They have stopped saying anything back.\n\n`
    : `The people under your command no longer move as one.\n\n`;
  if (shape === "future") text += `Protecting the vault cost you the room. The living side of the crew will not forgive the cold.\n\n`;
  if (shape === "living") text += `Protecting the living cost you the mission faction. The numbers people have gone quiet or hard.\n\n`;
  if (leadership === "watch") text += `Early on, you asked Elias who was talking against you. It got around that you had asked. `;
  if (reckon === "suppress") text += `You ordered that nobody speak of the crisis, and the order has held. `;
  if (leadership === "watch" || reckon === "suppress") text += `Compliance is high. Trust is not.\n\n`;
  text += buildShipAfterText({ reckon: false });
  if (deadNames.length > 1) text += `The dead are not equally mourned.\n\n`;
  if (futureVoices.length && livingVoices.length) {
    text += `Future still speaks through ${futureVoices[0]}. Living still speaks through ${livingVoices[0]}. They no longer share a language.\n\n`;
  }
  text += buildFinalOrderText(final);
  if (obeys) {
    text += `You are still Commander, and no one disputes it. No one brings you anything, either: not the small faults, not the bad news, not the jokes.\n\nThe ship can run like this. It is not the same as holding together.`;
    return text;
  }
  text += `You remain Commander in name. In practice the Sunsplitter is a collection of isolated survivors sharing a dying hull.\n\nThe void does not need to kill you. You are doing it yourselves.`;
  return text;
}

function buildLongDarkText(final, planet, emb, preg, shape, integ, sup) {
  let text = `You keep them alive. Not all of them. Not with dignity every day. But alive.\n\n`;
  if (final === "hold" && planet === "committed") text += `The course remains locked on the rogue planet. The course is held.\n\n`;
  else if (final === "hold") text += `You ordered the course held. Whether the planet is real enough is no longer the only question.\n\n`;
  else if (final === "transmission") text += `A final transmission was sent into the dark. No reply is expected.\n\n`;
  else if (final === "comfort") text += `You spent fuel on comfort. The horizon is closer and emptier.\n\n`;
  else text += `There is no destination that feels real.\n\n`;
  if (emb < 60) text += `The restart package is wounded (${emb}%). The numbers will not recover.\n\n`;
  if (integ < 40) text += `Hull is a daily argument (${integ}%).\n\n`;
  if (sup < 30) text += `Supplies are a shorter argument (${sup}%).\n\n`;
  if (preg === true) text += `A living child may still be possible. That fact competes with every frozen future in the vault.\n\n`;
  const byVault = shape !== whatRemainsIdeologyShape(); // SUN-RECAP-HONESTY-01, as in Still Burning
  if (shape === "future") text += byVault ? `At the vault fault you chose Future. The vault still has a claim on the ship.\n\n` : `Your run leaned toward Future. The vault still has a claim on the ship.\n\n`;
  else if (shape === "living") text += byVault ? `At the vault fault you chose Living. The warmth has a cost the numbers will not forget.\n\n` : `Your run leaned toward Living. The warmth has a cost the numbers will not forget.\n\n`;
  text += buildShipAfterText();
  text += `The Sunsplitter pushes on through the black.\n\nYou do the work anyway.\n\nOne more day, then the next, then the next.`;
  return text;
}

function buildEndingFooter(deadNames, title, fav, shape) {
  let text = "";
  if (deadNames.length && title !== "The Quiet Ship") {
    text += `\n\nThe dead still have names: ${deadNames.join("; ")}.`;
  }
  const memory = lastEndingMemory();
  if (memory) {
    text += `\n\nSomething private still sits with you: ${memory}`;
  }
  if (fav && crew[fav.favored] && isAlive(fav.favored)) {
    // SUN-ENDINGS-01: how that person is with you now is the closing (endingClosing), not a line here.
    text += `\n\nThe others noticed how often you turned toward ${crew[fav.favored].name}. Not everyone is glad of it.`;
  }
  // SUN-ROMANCE-ARC-01 (L-050): the arc's end state is cited from run facts only. lena_last_hour
  // is written after her only death site, so it always describes a living Lena.
  if (state.flags.lena_last_hour && hasMark("lena", "dying_held") && isAlive("lena")) text += `\n\nLena's remaining time was spent with someone who stayed. One hour of it went to the cabinet count: awake, standing, variance zero.`;
  else if (state.flags.lena_last_hour && isAlive("lena")) text += `\n\nLena asked for presence without the rest, and had it. One hour of it went to the cabinet count: awake, standing, variance zero.`;
  else if (hasMark("lena", "dying_held") && isAlive("lena")) text += `\n\nLena's remaining time was spent with someone who stayed.`;
  else if (hasMark("lena", "dying_held")) text += `\n\nLena's remaining time was spent with someone who stayed. That fact outlived her.`;
  else if (hasMark("lena", "held_only") && isAlive("lena")) text += `\n\nLena asked for presence without the rest, and had it.`;
  else if (hasMark("lena", "held_only")) text += `\n\nLena asked for presence without the rest, and had it. That fact outlived her.`;
  // SUN-BLEAK-ENDING-HONESTY-01: what tomas_break's reply shows, not a breakdown it does not show.
  if (hasMark("tomas", "broke")) text += `\n\nYou told Tomas the future is what justifies this. He took it like a ration cut, and did not argue. That fact does not leave the ship.`;
  else if (hasMark("tomas", "held") && isAlive("tomas")) text += `\n\nTomas is still holding. He told you he might not.`;
  // SUN-ROMANCE-ARC-05 (L-050): Sela's end state, cited from the answer the run gave.
  if (state.flags.sela_amber) {
    const amber = state.flags.sela_amber === "meaning" ? `You asked what it meant for one person; she told you it was the whole of it.`
      : state.flags.sela_amber === "sentence" ? `You asked for the sentence she keeps unfinished; she kept it, and let you stand near it.`
      : `You said nothing, which she counted as the correct amount.`;
    text += `\n\nSela performed the ritual for one person once, and you stayed past amber. ${amber}${isAlive("sela") ? "" : " That fact outlived her."}`;
  }
  // SUN-ROMANCE-ARC-04 (L-050): Amara's end state, cited from the answer the run gave.
  if (state.flags.amara_page) {
    const page = state.flags.amara_page === "open" ? `Amara read you your page in her ledger and left it open. Interest runs; she had not charged it.`
      : state.flags.amara_page === "closed" ? `Amara read you your page in her ledger and closed it at your asking. Closed, not forgiven; she said you'd learn the difference.`
      : `Amara read you your page in her ledger, then showed you hers: the long one, every name on it dead and none of them paid.`;
    text += `\n\n${page}${isAlive("amara") ? "" : " That fact outlived her."}`;
  }
  // SUN-ROMANCE-ARC-03 (L-050): Vess's end state, cited from the answer the run gave.
  if (state.flags.vess_item_two) {
    const chair = state.flags.vess_item_two === "chair" ? `Vess kept her chair and let you share it. Rated for one, occupancy two, confirmed.` : `Vess kept her chair and you took the deck beside it. Occupancy one, company present, confirmed.`;
    text += `\n\n${chair} That night she said "Captain" once and let it stand.${isAlive("vess") ? "" : " That fact outlived her."}`;
  }
  // SUN-ROMANCE-ARC-02 (L-050): her arc's end state, cited from the answer the run gave.
  if (state.flags.mira_root_cause) {
    const asked = state.flags.mira_root_cause === "drive" ? `Mira asked why you kept her out of the sealed bay, and you said the drive. She logged it: root cause, drive, confidence sixty percent.`
      : state.flags.mira_root_cause === "you" ? `Mira asked why you kept her out of the sealed bay, and you said it was her. She filed a fault against herself and kept the console.`
      : `Mira asked why you kept her out of the sealed bay, and you gave her both. She is running the drive under the variance.`;
    text += `\n\n${asked}${isAlive("mira") ? "" : " That fact outlived her."}`;
  }
  if (hasMark("mira", "drive_first") && isAlive("mira")) text += `\n\nMira still believes the drive can be saved because you once let her try.`;
  // SUN-CARD-NIGHT-01 (L-064): the queen Tomas buttons into your pocket after three hands read right.
  if (cardsWon() === 3) text += `\n\nThe queen with the missing corner is still in your shirt pocket. ${isAlive("tomas") ? "Tomas has not asked for it back." : "Tomas never asked for it back."}`;
  // SUN-THE-BOOK-01 (L-064): the last order settles the crew's last bet.
  if (title !== "The Quiet Ship" && tugEndingLine(title)) text += `\n\n${tugEndingLine(title)}`; // SUN-TUG-BRANCH-01 (L-066)
  if (title !== "The Quiet Ship" && livesEndingLine()) text += `\n\n${livesEndingLine()}`; // SUN-CREW-LIVES-01 (L-069)
  if (title !== "The Quiet Ship" && fileEndingLine()) text += `\n\n${fileEndingLine()}`; // SUN-ELIAS-FILE-01 (L-066)
  if (title !== "The Quiet Ship" && leftSignLine()) text += `\n\n${leftSignLine()}`; // SUN-BRANCHES-LATER-01 (L-066)
  if (title !== "The Quiet Ship" && dawnEndingLine()) text += `\n\n${dawnEndingLine()}`; // SUN-DAWNBREAK-01 (L-066)
  if (title !== "The Quiet Ship" && courseEndingLine()) text += `\n\n${courseEndingLine()}`; // SUN-COURSE-MAP-01 (L-068)
  if (title !== "The Quiet Ship" && stopsEndingLine(title)) text += `\n\n${stopsEndingLine(title)}`; // SUN-COURSE-STOPS-01 (L-066)
  if (title !== "The Quiet Ship" && asideEndingLine()) text += `\n\n${asideEndingLine()}`; // SUN-SMALL-GAMES-01 (L-067)
  if (title !== "The Quiet Ship" && earlyEventsEndingLine(title)) text += `\n\n${earlyEventsEndingLine(title)}`; // SUN-EARLY-EVENTS-01 (L-067)
  if (title !== "The Quiet Ship" && ringEndingLine()) text += `\n\n${ringEndingLine()}`; // SUN-WEAK-SCENES-01
  if (title !== "The Quiet Ship" && troubleEndingLine()) text += `\n\n${troubleEndingLine()}`; // SUN-RESCUE-TROUBLE-01 (L-067)
  if (title !== "The Quiet Ship" && morePlacesEndingLine(title)) text += `\n\n${morePlacesEndingLine(title)}`; // SUN-MORE-PLACES-01 (L-068)
  if (title !== "The Quiet Ship" && fartherPlacesEndingLine(title)) text += `\n\n${fartherPlacesEndingLine(title)}`; // SUN-MORE-PLACES-02 (L-068)
  if (title !== "The Quiet Ship" && matterEndingLine(title)) text += `\n\n${matterEndingLine(title)}`; // SUN-SMALL-MATTERS-01 (L-067)
  if (title !== "The Quiet Ship" && radioEndingLine(title)) text += `\n\n${radioEndingLine(title)}`;
  if (title !== "The Quiet Ship" && secretEndingLine()) text += `\n\n${secretEndingLine()}`; // SUN-CREW-SECRET-01 (L-067)
  if (title !== "The Quiet Ship" && bookEndingLine(title)) text += `\n\n${bookEndingLine(title)}`;
  // No raw ideology debug dump in player-facing text (0.20.2)
  return text;
}

// ─── SUN-ENDINGS-01: the ship the run leaves behind, and the person it leaves beside you ───
// Text only, from flags and numbers the run already holds. No flag, no resource, no effect on which
// ending is reached.

// What two or three of the run's orders look like on an ordinary day afterward.
function buildShipAfterText({ reckon = true, vault = true } = {}) {
  const f = state.flags;
  const lines = [
    reckon && {
      public: `The benches in the common area still face the way they did when you read out the costs. Nobody has turned them back.`,
      suppress: `Nobody speaks of the crisis. That was your order, and it has outlasted the reason for it.`,
      memory: new Set(state.dead).size === 1 ? `${crewFirstName(state.dead[0])}'s name hangs where the whole ship passes, in somebody else's handwriting. Nobody has edited it.`
        : `The names of the dead hang where the whole ship passes, in other people's handwriting. Nobody has edited them.`,
      truth: `The odds are up on the wall of the common area, exactly as you gave them. People touch the corner of the page on their way past.`
    }[f.reckon],
    vault && {
      on: `The voice in the vault still talks at night, and there is usually somebody there to hear it.`,
      off: `The vault is quiet. You cut the voice off partway through a name, and some people are still waiting for the rest of it.`,
      restricted: `The vault still reports at night, on a channel with two keys. One of them is yours.`
    }[f.vault_voice],
    {
      doctrine: `The yellow marks are how people give directions now.`,
      scrubbed: `If you know where to look, you can still see where the yellow was.`,
      silent: isAlive("sela") ? `There is one more yellow circle than there was last week. Nobody has mentioned it to you.`
        : `The yellow marks are still up. Sela's pigment is where she left it, and nobody has opened it.`
    }[f.sun_doctrine]
  ].filter(Boolean);
  return lines.length ? `${lines.join(" ")}\n\n` : "";
}

// The living person the Commander ended the run closest to: a partner first (the last private hour
// decides between two), then anyone at affinity 30, the bar the ending has always used. A broken
// promise, or paint over Sela's circles, is a reason that person no longer comes to the door.
function closestLiving() {
  const partner = k => !!(state.romance[k] || (k === "tomas" && state.romance.amara_tomas) || (k === "amara" && state.romance.amara_tomas));
  const affinity = k => state.affinity[k] || 0;
  const last = lastPrivateHour();
  const near = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"]
    .filter(k => isAlive(k) && (partner(k) || affinity(k) >= 30))
    .sort((a, b) => (partner(b) - partner(a)) || ((b === last) - (a === last)) || (affinity(b) - affinity(a)));
  const turnedAway = k => state.promises[k] === "broken" || (k === "tomas" && hasMark("tomas", "broke")) ||
    (k === "sela" && state.flags.sun_doctrine === "scrubbed");
  const who = near.find(k => !turnedAway(k));
  if (who) return { who, partner: partner(who), away: false };
  return near.length ? { who: near[0], partner: partner(near[0]), away: true } : null;
}

// Said to the Commander just before the last order (final_choice, first arrival only).
const BEFORE_LAST_ORDER = {
  lena: `Lena gets to you before you give the order. "I'm not going to tell you what to order," she says. "I'm going to tell you I want to be awake for it. Whatever it is." She straightens your collar, which was straight.`,
  elias: `Elias gets to you before you give the order, and stands closer than he does on watch. "Say it and I'll hold it, Commander," he says. "Make it one you can sleep on."`,
  mira: `Mira gets to you before you give the order. "I can give you load figures for every order on that board," she says. "I can't give you one for after. I want there to be an after. That's not a finding. I'm just telling you."`,
  tomas: `Tomas gets to you before you give the order, with a bowl. "Eat," he says. "Then decide. Nobody ever chose well for other people on an empty stomach." He stays until the bowl is empty, and he does not ask what you will say.`,
  amara: `Amara gets to you before you give the order. "You'll pick, and some of us will hate it, and the beans will still want water," she says. "Don't choose so they'll love you. Choose so you can look at them."`,
  jiro: `Jiro gets to you before you give the order. "I have a fix, an error bar, and no opinion," he says. He does not leave. "Correction. I have one. You have been awake for thirty-one hours. Decide, and then go to sleep."`,
  sela: `Sela gets to you before you give the order. "When it is done, come and sit with me at yellow," she says. "You do not have to tell me why you chose it. I will ask only whether you have eaten."`,
  vess: `Vess gets to you before you give the order. "When you've decided, tell me before you log it," she says. A half beat. "I've had enough last orders arrive as text."`
};
function beforeLastOrderLine() {
  const near = closestLiving();
  return near && !near.away ? `${BEFORE_LAST_ORDER[near.who]}\n\n` : "";
}

// The closing image, aboard: one for a partner, one for someone close who is not.
const CLOSING_PARTNER = {
  lena: `Lena is asleep in your bunk with her boots on, because she has rounds in four hours. She has written the time on the back of your hand in marker, so that one of you remembers. Under it, smaller, she has written: still here.`,
  mira: `Mira has moved her tool roll into your quarters. You asked what was broken. "Nothing," she said. "I checked." She was still holding it, so you cleared her a shelf.`,
  tomas: `Tomas eats late now, so that you don't have to eat alone. He puts out two bowls and calls you by your name instead of your rank, and when Amara comes in from the bay he puts out a third.`,
  amara: `Amara has put a pot of something green beside your bunk, with a card in the soil. "It needs water and company," she says. "I'm not saying which of you I mean."`,
  sela: `Sela comes to your door at yellow with the lamp, and does not knock. She sits where she can see you and lets the light go down on its own. There are words for this part. She has told you that she is saving them.`,
  vess: `Vess takes her boots off in your quarters now. The first nights, she lined them up by the hatch, toes out, ready. Lately she leaves them where they fall, and in the morning she has to look for one of them.`
};
const CLOSING_CLOSE = {
  lena: `Lena leaves the medbay door open at the end of her shift now, and puts out a second cup. When you don't come, she drinks both and notes it in your chart.`,
  elias: `Elias walks you to your door at the end of every watch. He says it's on his route. It is not on his route. He waits until he hears the lock, and then he goes the long way back.`,
  mira: `Mira fixed the light over your desk without being asked. The work order reads: flicker, four percent, operator squinting. She has left it open, so that she has to come back and check.`,
  tomas: `Tomas eats late now, so that you don't have to eat alone. He puts out two bowls and calls you by your name instead of your rank. It has been a long time since anyone aboard said it for no reason.`,
  amara: `Amara has given you a row of your own in hydroponics, the worst one, by the cold wall. It has started to grow. She hasn't said a word to you about it, and she has shown everyone else.`,
  jiro: `Jiro sends you the ship's position every four hours, the way he once ran it for nobody. Some nights there is a line under it: "Confirmed. Still here."`,
  sela: `Sela keeps a place for you when she lights the lamp. It is on her left, where the light lasts longest. She does not ask whether you are coming. She looks at the place, and then at the hatch, and then she begins.`,
  vess: `When you call Vess about work, she answers at once. When you call about nothing, there is a pause before she speaks. She has stopped apologizing for it.`
};
// Beside you when the last systems stop (The Quiet Ship).
const CLOSING_QUIET = {
  lena: `Lena kept two fingers on your wrist in the dark, counting. She did not tell you the number.`,
  elias: `Elias sat with his back to the hatch and his shoulder against yours. There was one exit, and he was leaning on it.`,
  mira: `Mira leaned against you and listened to each system stop. She knew every one of them by its sound.`,
  tomas: `Tomas had saved three spoonfuls of something. He divided it by feel, and gave you the larger part.`,
  amara: `Amara put a leaf in your hand and closed your fingers over it. You could not see that it was green. You could smell it.`,
  jiro: `Jiro ran the fix once more and turned the slate so that you could read it. The position was good. It always had been.`,
  sela: `Sela had the lamp in her lap. She let it go from yellow to amber, and gave you the side where the light lasts longest.`,
  vess: `Vess had the registry on her knee and her hand in yours. She had it open at a new page. She did not write on it.`
};
// On the ground (Landfall).
const CLOSING_LANDFALL = {
  lena: `Lena is charting the first night on the ground. Your name is at the top of the list, out of order. Beside it she has written "cold hands," and she has come to see about that herself.`,
  elias: `Elias walks the edge of the lamplight three times and comes back to stand beside you. "No doors," he says. He sounds like someone who has put down something heavy.`,
  mira: `Mira puts her glove flat against the ground and leaves it there for a full minute. "No vibration," she tells you. "Zero. I have no baseline for zero." She stays beside you while she takes one.`,
  tomas: `Tomas brings a handful of the ground in through the hatch, waits for it to warm, and tastes it. He thinks about it for a while. "No," he tells you. "But ask me again next year."`,
  amara: `Amara has set one pot by the hatch, as near to the ground as it can live, and turned it to face a sun that isn't there. "It's only manners," she tells you.`,
  jiro: `Jiro writes down the position and underlines it. It will be the same in four hours, and this time that is good news. He shows it to you before he shows anyone else.`,
  sela: `Sela brings the lamp to yellow, and her hands are not steady. She asks you to hold it with her. That has never been part of the ritual. It is now.`,
  vess: `Vess logs the landing: state, time, stop. Then she sits down beside you and leaves the channel open with nothing on it. For once there is nobody out there she has to listen for.`
};
// The last twenty minutes, at the forward glass (The Way Back). One line for the order you gave, one for the person
// beside you, and then everyone looks. SUN-TURN-BACK-01: nothing here may say what they see.
const CLOSING_BACK = {
  lena: `Lena has thrown the blanket off and got out of the chair. She holds on to your arm to do it. "Don't tell me to sit down," she says, and you don't.`,
  elias: `Elias's shoulder is against yours. "I'm not counting," he says. You hadn't asked. A little later he says it again, as if he were checking.`,
  mira: `Mira has hold of your sleeve. She hasn't noticed. "I don't have a figure," she says, very quietly. "I don't have a figure for this at all."`,
  tomas: `Tomas has washed his hands and put on a clean shirt, as if he were visiting. He says your name, and then he finds that he had nothing to put after it.`,
  amara: `Amara has brought a plant up with her, a small one, so that it can see. She's holding the pot against her chest with one arm, and she's holding on to you with the other.`,
  jiro: `Jiro has the plot in his hand, and he isn't looking at it. "Position confirmed," he says. His voice goes. He tries again. "We're exactly where I said."`,
  sela: `Sela has let the lamp go out. "We will not need it for this," she says. Her hand finds yours without her looking down. "In either case."`,
  vess: `Vess has her nose almost on the glass. "It's enormous," she says. "Nobody said. All those logs, and nobody ever said." She reaches back for you without turning round, and gets you by the collar.`
};
function wayBackClosing(near) {
  const f = state.flags, dead = [...new Set(state.dead)].map(crewFirstName);
  const order = {
    call: `You say who you are on the old channel: the name of the ship, and then all of your names, one at a time. You say that you're sorry it took so long. Then you leave the channel open, and it hisses.`,
    names: `${dead.length > 1 ? `You say the names. ${dead.join(". ")}. It doesn't take long, and nobody moves until you've finished.` : `You say one name. ${dead[0]}. Nobody moves until you've finished.`}`,
    dark: `The lights go out all along the ship, one deck after another, and then the consoles, and then somebody puts a hand over the last green lamp. It's as dark in here as it is out there.`,
    quiet: `You move over. People come up to the glass, and then more of them, until everyone who is left of you is standing in a space made for three.`
  }[f.turn_last] || `Everyone who is left of you comes up to the glass.`;
  const beside = !near ? `There is a little room on either side of you. You notice it, and so do they.`
    : near.away ? `${crewFirstName(near.who)} is at the other end of the glass. You look at each other once, for about a second, and it's nearly all right.`
    : CLOSING_BACK[near.who];
  return `${order}\n\n${beside}\n\nThe bright edge gets thinner and thinner, and then it's gone. The dark comes up over the bottom of the window with all the stars going out behind it. It's very big. You had forgotten that.\n\n"There," somebody says.\n\nYou look.`;
}
const CLOSING_AMARA_SEED = {
  partner: `Amara has put a pot beside your bunk with nothing showing in it yet, and a card in the soil. "It needs water and company," she says. "I'm not saying which of you I mean."`,
  close: `Amara has given you an empty rack of your own, the worst one, by the cold wall. There is one seed in it. She hasn't said a word to you about it, and she has shown everyone else.`,
  quiet: `Amara put a seed in your hand and closed your fingers over it. She did not say what it was for.`
};
// SUN-CREW-ARCS-01: the four o'clock fix you ran for him, and the bunk she asked you for.
const CLOSING_JIRO_WATCH = `Jiro sends you the ship's position every four hours, except at four in the morning. That one is yours. You are down to two minutes out. He sleeps through it, and in the morning he writes your error beside it, and then the word "improving."`;
// SUN-ONE-STORY-01: what her last spare lamp grew.
const CLOSING_AMARA_PEPPER = `Whenever the plant has one to spare, Amara puts a small red pepper on your plate, and she watches you eat it. You haven't cried yet. She is taking bets, and she has one on herself.`;
const CLOSING_AMARA_BARLEY = `Amara carries a tray of the barley down to the hatch and sets it where it can see out. "There, now," she tells it. "That's a place. You'll only have heard of places."`;
const CLOSING_AMARA_GRAINS = `Amara stands at the open hatch and undoes a twist of paper, just far enough. There is barley in it, forty grains or so. "There, now," she tells it. "That's a place. You'll only have heard of places."`;
const CLOSING_VESS_BUNK = `When you call Vess on watch, she answers at once. When her watch is over, she leaves the channel open, and all that comes down it is snoring. She is in berth fourteen, under the bad lamp, and there is somebody else listening.`;
const CLOSING_TOMAS_WITHOUT_AMARA = `Tomas eats late now, so that you don't have to eat alone. He puts out two bowls and calls you by your name instead of your rank. There is a third bowl on the shelf. He leaves it there, and he does not say whose it is.`;
function endingClosing(title) {
  const near = closestLiving();
  if (title === "The Way Back") return wayBackClosing(near);
  if (!near) {
    return title === "The Quiet Ship" ? `Nobody reached for your hand in the dark. You did not reach for anyone's.`
      : title === "Landfall" ? `You stand a little way off from the others, on the ground you brought them to. Nobody comes over. You do not call to anyone.`
      : `Nobody waits for you at the end of the watch. They would tell you that you did the job. You would have to ask them.`;
  }
  if (near.away && title === "The Quiet Ship") return `${crewFirstName(near.who)} was on the far side of the blister when the lights went. Neither of you crossed it.`;
  if (near.away && title === "Landfall") return `${crewFirstName(near.who)} goes out through the hatch without looking round for you. You both know when that stopped.`;
  if (near.away) return `${crewFirstName(near.who)} used to look for you at the end of the watch. That stopped, and you both know when.`;
  // The garden spent on the air (breath_garden): her racks are empty, so what she gives is a seed.
  const racksEmpty = near.who === "amara" && state.flags.breath_answer === "garden";
  if (title === "The Quiet Ship") return racksEmpty ? CLOSING_AMARA_SEED.quiet : CLOSING_QUIET[near.who];
  if (title === "Landfall") return near.who === "amara" && ["arrival", "both"].includes(state.flags.amara_rows)
    ? (racksEmpty ? CLOSING_AMARA_GRAINS : CLOSING_AMARA_BARLEY) : CLOSING_LANDFALL[near.who];
  const closing = racksEmpty ? CLOSING_AMARA_SEED[near.partner ? "partner" : "close"]
    : near.who === "amara" && !near.partner && state.flags.amara_rows === "table" ? CLOSING_AMARA_PEPPER
    : near.who === "jiro" && state.flags.jiro_gap === "watch" ? CLOSING_JIRO_WATCH
    : near.who === "vess" && !near.partner && state.flags.vess_bunk ? CLOSING_VESS_BUNK
    : near.who === "tomas" && near.partner && state.promises.amara === "broken" ? CLOSING_TOMAS_WITHOUT_AMARA
    : (near.partner && CLOSING_PARTNER[near.who]) || livesClosingLine(near.who) || CLOSING_CLOSE[near.who];
  return title === "Fracture" ? `Not everyone has pulled away. ${closing}` : closing;
}

function setEndingArt(src) {
  currentEndingArt = typeof src === "string" ? src : "";
  syncEndingArtForScreen("ending");
}
