// Sunsplitter — engine-endings.js
// Endings: resolveEnding picks the ending, the build*Text functions write each one, and
// showWhatRemains, buildEndingFooter and setEndingArt put the ending screen together. landfallAhead
// and canYellowCircle also gate the routes in src/scenes-56.js and src/scenes-57.js.
// Moved out of src/engine.js unchanged (SUN-CLEAN-ENGINE-ENDINGS-01, L-043). A plain script that
// index.html loads before engine.js, so everything here exists before engine.js runs.
// It uses three names from engine.js, all when called: currentEndingArt, crewFirstName and
// syncEndingArtForScreen.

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

// SUN-ENDINGS-PLAIN-01: what the ending says about that memory. The memory itself is a log entry, it's stored in saves, and What
// Remains lists it as it stands; the ending pasted it in after "Something private still sits with you:". Each row is the opening
// words of the remember() text and what they are now. Whoever is in it may have died since, so a row says nothing about today
// that needs them alive. $1 is what the brackets in a pattern found: a first name, or whom the absolution was for.
const ENDING_MEMORIES = [
  [/^You and Lena (?:had sex|crossed a line)/, "You and Lena had sex in the observation blister, with all of those stars looking in. You still think about it."],
  [/^You and Mira (?:had sex|crossed a line)/, "You and Mira had sex in engineering. You could still say which noises the ship was making."],
  [/^You and Amara claimed the hydroponics bay/, "You and Amara had the hydroponics bay to yourselves once. You can't smell wet soil now without thinking of it."],
  [/^You shared the hydroponics bay with Amara and Tomas/, "You and Amara and Tomas had the hydroponics bay to yourselves once. Nobody has ever believed that it was gardening."],
  [/^Sela chose you without an audience/, "Sela chose you once, with nobody there to see it. You haven't forgotten any of it."],
  [/^Shared the last long-range window/, "You and Vess used up the last long-range window, and then you had an hour to yourselves. You remember the hour better."],
  [/^The ship interrupted a private hour/, "You had an hour to yourselves once, and the ship interrupted it. You still think about how it was going."],
  [/^Lena came back while her clock/, "Lena came back to you for a second night, with her clock still running. She could have spent it on anything."],
  [/^Sela chose a second series/, "Sela came back for a second night, and she asked you for a promise first. You gave it."],
  [/^Sela said refusal is half/, "Sela told you once that refusing is half of what the yellow is for. You're still working on the other half."],
  [/^Sela decided to read to the vault/, "Sela asked you once if a person could simply decide a thing. Then she went down and read to the vault, one name a day."],
  [/^Sela called the Earth sunrise panels/, "Sela told you that nobody has ever told the sunrise panels the truth. You can't walk past one now without feeling sorry for it."],
  [/^Amara put a living leaf/, "Amara put a living leaf in your hand once. It's gone brown, and you've still got it."],
  [/^Elias named the cost of your seat/, "Elias told you once what your seat on this ship had cost. Some days you think about it when you sit down."],
  [/^Tomas told you he was running out/, "Tomas told you once that he was running out of something, and that it wasn't faith. You never told anybody."],
  [/^You held Rourke's hand/, "You held Rourke's hand until you were the only one holding on. You still notice when your own are cold."],
  [/^You kept one name from (a locker|Amara's) list/, "You kept one name off a list of people who never boarded. You say it now and then, so that somebody does."],
  [/^Elias shared a non-regulation drink/, "Elias poured you a drink once that wasn't on any manifest. He'd never said yes to Rourke, and he asked you."],
  [/^Elias admitted he was selection security/, "Elias told you once that he used to check names against berth lists. Some nights you think about the ones that weren't on them."],
  [/^Tomas dealt cards/, "Tomas dealt you cards one night, and told you the difference between a priest and a witness. You've been trying to be the second one."],
  [/^Tomas said he refuses to call/, "Tomas told you over cards that the living aren't a deposit on anybody. You hear it whenever somebody does the sums."],
  [/^Jiro let you into the dull half/, "Jiro let you do the dull half of a star fix once. You were proud of it for days."],
  [/^Jiro said if command went silent/, "Jiro told you once that if you ever went quiet, he'd still know where you all were. You slept better for it."],
  [/^Jiro showed you the one fix he never took, and wrote/, "Jiro showed you the one fix he never took, and wrote \"estimated\" beside it. You held the lamp."],
  [/^Jiro showed you the one fix he never took/, "Jiro showed you the one fix he never took. There's a gap in his book, and you're the one he told."],
  [/^You promised Amara/, "You promised Amara that nobody breathing would get vented.", "amara"],
  [/^You promised Elias/, "You promised Elias that he'd hear it first if Deck Four came back.", "elias"],
  [/^You promised Lena/, "You promised Lena that you'd never kill one of them to keep her.", "lena"],
  [/^You promised Mira/, "You promised Mira that the living would decide what comes next.", "mira"],
  [/^You promised Sela/, "You promised Sela that you wouldn't let the others have her, whatever they were afraid of.", "sela"],
  [/^You promised Tomas|^If the vault and the living need the same mercy/, "You promised Tomas that the living would get the mercy before the vault did.", "tomas"],
  [/^You took Lena's succession notes/, "Lena gave you her succession notes, and told you how she wanted it to end. You know both of them by heart."],
  [/^You counted Lena's cabinet/, "You counted Lena's cabinet with her one night, every line of it, and nothing was missing. It was a better evening than it sounds."],
  [/^Elias surrendered his off-log contingency/, "Elias gave you the key to a door on Deck One that had only ever opened to him."],
  [/^Elias said she was what the job was for/, "Elias told you that Mira was what the job was for. He only ever said it the once."],
  [/^Mira told you about the weld/, "Mira told you about the weld behind junction seventeen. You still go round the long way."],
  [/^Amara offered absolution for (.+?)\.?$/, "Amara told you that you didn't have to carry $1 by yourself. Some days you believe it."],
  [/^Amara withheld absolution for (.+?)\.?$/, "Amara wouldn't let you off for $1. You thought more of her for it, later on."],
  [/^You took the course numbers privately/, "Jiro gave you the real numbers once, with nobody else in the room. You still do the sum some nights."],
  [/^You attended the ritual performed for one person/, "Sela did the ritual once for nobody but you. You've never sat so still."],
  [/^You heard the beacon Vess was holding/, "Vess played you a beacon once, from a ship that was saying its own name to nobody. You still listen for it."],
  [/^Vess brought you the beacon alone/, "Vess brought you a beacon that nobody else had heard, from a ship saying its own name. You let everybody hear it."],
  [/^You kept the orphan beacon/, "You and Vess found a ship that's still saying its own name to nobody. You never told the others."],
  [/^Spent the last night before landing with (.+?)\.?$/, "You spent the last night before the landing with $1. Neither of you had slept, and you didn't mind."],
  [/^Spent an ordinary night with (.+?)(?:, in a pink room.*|\.)?$/, "You had an ordinary night with $1 once. You've thought about it more than about most of the others."],
  [/^Spent a night with (.+?) in the baths, and never/, "You spent a night with $1 in the baths, and the two of you never got as far as the showers. You can't smell warm tiles now without thinking of it."],
  [/^Spent a night with (.+?) in the baths/, "You spent a night with $1 in the baths, with the showers running. Somebody still brings up the water."],
  [/^Spent a night with (.+?) on the way back/, "You spent a night with $1 on the way back. For once there was nowhere that you had to be by morning."],
  [/^Played one more hand with (.+?), for clothes/, "You played one more hand with $1 once, for clothes. You still say that the cards were marked."],
  [/^Nine minutes in the outer lock with (.+?),/, "You had nine minutes in the outer lock with $1 once. It didn't feel like nine."],
  [/^One spool with Vess/, "There's a spool with no label on it that only you and Vess ever knew about. It's over level all the way through."],
  [/^Forty minutes with (.+?),/, "You and $1 had forty minutes once with neither of you weighing anything. Walking was a disappointment for days."]
];
function endingMemoryLine() {
  const memory = lastEndingMemory();
  if (!memory) return "";
  const row = ENDING_MEMORIES.find(([opening]) => opening.test(memory));
  if (!row) return `Something private still sits with you: ${memory}`;
  const kept = { kept: " You kept it.", broken: " You didn't keep it." }[row[2] && state.promises[row[2]]] || "";
  const who = (memory.match(row[0]) || [])[1] || "";
  if (who.includes(" and ") && row[1].includes("Neither of you had slept")) return `You spent the last night before the landing with ${who}. None of you had slept, and nobody minded.`;
  return row[1].replace("$1", who.includes(" and ") ? who : endingFirstName(who)) + kept;
}

// SUN-ENDINGS-PLAIN-01, SUN-ENDINGS-RETOLD-01: what is the same in every run has a wording for a first, a second and a third run (src/endings-retold.js).

// SUN-ENDINGS-EARNED-01: which ending is ahead, as things stand. Only this decides it: resolveEnding asks when the run ends, and
// src/scenes-115.js asks a scene earlier. The order is the ruling, and no gate has moved.
function endingAhead() {
  const s = state.survivors, c = state.cohesion, emb = state.embryos, integ = state.integrity, f = state.flags;
  if (f.year === "go") return "Landfall"; // SUN-PLANET-YEAR-03: you've been down for weeks, and losing somebody on the ground doesn't put you back in the sky
  // Rare. Reachable: no vent, Sela spoken + not ignored, living shape, cohesion/survivors, Tomas not broken by player
  // choice, final is endure/hold/comfort.
  if (canYellowCircle()) return "The Yellow Circle";
  // High bar, action-driven. Early planet commitment is not a substitute for the final hold order.
  if (landfallGate()) return "Landfall";
  // The ship was turned for Earth, and enough is left of it to arrive (SUN-TURN-BACK-01).
  if (wayBackAhead()) return "The Way Back";
  // Chose living at the hard vault moment (action-driven; embryos truth in text).
  if (f.vault_sacrifice === "living" && s >= 5 && c >= 30) return "The Living Ship";
  // Collapse.
  if (s <= 4 || (emb < 25 && c < 30) || (integ < 15 && s <= 5)) return "The Quiet Ship";
  // Held together.
  if (c >= 48 && s >= 5 && integ >= 22 && (f.leadership === "together" || f.reckon === "public" || f.reckon === "memory" || f.mid_arc === "living" || roomsWarm())) return "Still Burning";
  // Hard authority, or a cold vault with low cohesion.
  if (c < 30 || f.leadership === "watch" || f.reckon === "suppress" || (f.vault_sacrifice === "future" && c < 40)) return "Fracture";
  return "The Long Dark";
}

// One picture for each ending, with nobody in it. The memory board shows it too.
const ENDING_ART = {
  "The Yellow Circle": "images/ending_yellow_circle.jpg",
  "Landfall": "images/ending_landfall_ice.jpg",
  "The Way Back": "images/ending_way_back.jpg",
  "The Living Ship": "images/ending_living_ship.jpg",
  "The Quiet Ship": "images/ending_quiet_ship.jpg",
  "Still Burning": "images/ending_still_burning.jpg",
  "Fracture": "images/ending_fracture.jpg",
  "The Long Dark": "images/ending_ship.jpg"
};
function resolveEnding() {
  // L-024 Option B: ending resolution never invents a result for an untested promise.
  // Only an authored promise-test scene may change "made" to "kept" or "broken".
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
  const shape = ideologyShape();
  const futureVoices = voicesFor("future");
  const livingVoices = voicesFor("living");

  const title = endingAhead();
  const [art, body] = {
    "The Yellow Circle": () => [ENDING_ART["The Yellow Circle"], buildYellowCircleText(vaultSac)],
    "Landfall": () => [ENDING_ART["Landfall"], buildLandfallText(shape, planet, final)],
    "The Way Back": () => [ENDING_ART["The Way Back"], buildWayBackText()],
    "The Living Ship": () => [ENDING_ART["The Living Ship"], buildLivingShipText(futureVoices, livingVoices, emb, final)],
    "The Quiet Ship": () => [ENDING_ART["The Quiet Ship"], buildQuietShipText(deadNames, shape, final)],
    "Still Burning": () => [ENDING_ART["Still Burning"], buildStillBurningText(crisis, shape, final)],
    "Fracture": () => [ENDING_ART["Fracture"], buildFractureText(shape, leadership, reckon, deadNames, futureVoices, livingVoices, final)],
    "The Long Dark": () => [ENDING_ART["The Long Dark"], buildLongDarkText(final, planet, emb, shape, integ, sup)]
  }[title]();
  let text = body;
  if (lostAtTheTop(title)) text = text.replace("\n\n", () => `\n\n${lostEndingLines(title)}\n\n`); // SUN-OWN-ENDINGS-01

  // Attachment footer
  if (title !== "The Yellow Circle") {
    text += buildEndingFooter(deadNames, title);
  }

  if (title !== "The Quiet Ship" && opinionEndingLine()) text += `\n\n${opinionEndingLine(closestLiving() || {})}`; // SUN-OPINIONS-01
  // SUN-OWN-ENDINGS-01: whoever is wary of you, or has a line of their own, isn't said to have missed you as well.
  const debt = relationshipDebtors().filter(who => !isWary(who) && !text.includes(crewFirstName(who)));
  if (debt.length && title !== "The Quiet Ship") { // nobody there has evenings left
    // SUN-SHORT-ENDINGS-01: it used to say who "never stopped measuring who got your private hours".
    text += `\n\n${namesOf(debt)} had hoped for more of your time. ${debt.length === 1 ? `It has never been mentioned.` : `Nobody has mentioned it, except to each other.`}`;
  }
  const words = endingLastWords(title), closing = endingClosing(title), others = notNamedLine(title, [text, words, closing].join(" "));
  if (others) text += `\n\n${others}`;
  if (words) text += `\n\n${words}`;
  // SUN-ENDINGS-01: the last thing an ending shows is a person. The Yellow Circle has one thing after that.
  text += `\n\n${closing}`;
  if (title === "The Yellow Circle") text += `\n\n${toldEnding("yellow_door")}${yellowCircleCold() ? ` It isn't one of Sela's. She thought that you ought to know that.` : ``}`;

  document.getElementById("ending-title").textContent = title;
  document.getElementById("ending-text").textContent = text;
  setEndingArt(art);
  showScreen("ending");
  // SUN-MEMORY-STORE-01 (L-054): one record per finished run, after the ending text is set.
  // SUN-SECOND-TAB-GUARD-01: a run this tab no longer saves reads and clears the trail of no slot.
  shipMemoryRecordRun(title, runTrailSaveSlot());
  // SUN-READ-AGAIN-01 (L-054): the ending as printed, to read again from the gallery.
  privateHoursNoteEnding(title, [text, endingLeftAboard(title)].filter(Boolean).join("\n\n"), art);
}

// SUN-REMAINS-PAGE-01: What Remains had grown to some seven hundred words in one column. Each paragraph shows its first
// sentence or two, and a tap opens the rest of it; one button opens or shuts all of them. Nothing is dropped, and the text of the
// element is the same text as before. Whoever had the last private hour is open already.
function foldRemains(box, paragraphs, isOpen) {
  if (!box || typeof box.replaceChildren !== "function" || typeof box.append !== "function") return; // no document to fold: the plain text stays
  const ofCrew = box.id === "what-remains-crew"; // SUN-PLAIN-SCREENS-01: whoever is alive has their face beside their line
  box.classList.add("remains-folds");
  box.replaceChildren(...paragraphs.flatMap((text, n) => {
    const said = text.match(/[^]*?[.!?]["”]?(?=\s|$)/g) || [text]; // sentence by sentence
    const first = said[0] + (/ was (alive|dead) when the run ended\.$/.test(said[0]) && said[1] || ""), rest = text.slice(first.length); // that alone says nothing of anybody
    const line = document.createElement(rest.trim() ? "details" : "p");
    if (rest.trim()) {
      const head = document.createElement("summary"), body = document.createElement("div");
      head.textContent = first;
      body.textContent = rest.replace(/^ +/, "");
      line.append(head, " ", body);
      line.open = !!isOpen(first);
      line.addEventListener("toggle", remainsFoldLabel);
    } else line.textContent = text;
    const who = ofCrew && visibleCrewKeys().find(key => isAlive(key) && first.startsWith(`${crewFirstName(key)} `));
    if (who) { line.classList.add("has-face"); (line.firstElementChild || line).insertAdjacentHTML("afterbegin", faceCrop(who)); }
    return n ? ["\n\n", line] : [line];
  }));
}
function remainsFolds() { return Array.from(document.querySelectorAll(".remains-folds details")); }
function remainsFoldLabel() {
  const button = document.getElementById("btn-remains-folds"), folds = remainsFolds();
  if (!button) return;
  button.classList.toggle("hidden", !folds.length);
  button.textContent = folds.some(fold => !fold.open) ? "Open all of it" : "Fold it up again";
}
function toggleRemainsFolds() {
  const folds = remainsFolds(), open = folds.some(fold => !fold.open);
  folds.forEach(fold => { fold.open = open; });
  remainsFoldLabel();
}

// A part of What Remains with a heading of its own. Both are hidden when there is nothing to put there.
function remainsPart(id, text) {
  const box = document.getElementById(id), head = document.getElementById(id + "-heading");
  if (box) { box.textContent = text; box.classList.toggle("hidden", !text); }
  if (id === "what-remains-ship") foldRemains(box, text ? text.split("\n\n") : [], () => false);
  if (head) head.classList.toggle("hidden", !text);
}

// Everybody who was aboard: a face for whoever is alive, and for the dead a name struck through.
function remainsFaces() {
  const box = document.getElementById("what-remains-faces");
  if (!box) return;
  // SUN-PLAIN-SCREENS-01: the living are large, with their names on the picture, and the lost are a line of names under them.
  const aboard = visibleCrewKeys(), living = aboard.filter(who => isAlive(who)), lost = aboard.filter(who => !isAlive(who));
  box.innerHTML = (living.length ? `<h2 id="what-remains-faces-heading" class="ending-subheading">Who made it</h2><ul class="faces faces-by-${living.length % 3}" aria-labelledby="what-remains-faces-heading">${living.map(who => `<li class="face">${faceCrop(who)}<b>${crewFirstName(who)}</b></li>`).join("")}</ul>` : "") +
    (lost.length ? `<h2 id="what-remains-lost-heading" class="ending-subheading">Who didn't</h2><ul class="faces-lost" aria-labelledby="what-remains-lost-heading">${lost.map(who => `<li class="face-dead"><b>${crewFirstName(who)}</b><span class="sr-only">, dead</span></li>`).join("")}</ul>` : "");
}

function showWhatRemains() {
  const el = document.getElementById("what-remains-text");
  if (!el) return;
  remainsFaces();
  const facts = whatRemainsFacts();
  el.textContent = facts.length ? facts.join("\n\n") : "What remains of this run is thin — names, debts, and the corridor you just left.";
  // SUN-PLAIN-SCREENS-01: each on a line of its own, with the same words.
  if (facts.length && typeof el.replaceChildren === "function") el.replaceChildren(...facts.flatMap((fact, n) => { const line = document.createElement("p"); line.textContent = fact; return n ? ["\n\n", line] : [line]; }));
  // SUN-CREW-EPILOGUES-01: one paragraph per crew member under the reflection lines, in its own
  // element so the 3–6 reflection lines (L-008) and the checks that pin them are unchanged.
  const crewEl = document.getElementById("what-remains-crew");
  const crewHeading = document.getElementById("what-remains-crew-heading");
  if (crewEl) {
    const paragraphs = crewEpilogues();
    crewEl.textContent = paragraphs.join("\n\n");
    const last = lastPrivateHour();
    foldRemains(crewEl, paragraphs, first => !!last && last.split("_").some(who => first.startsWith(crewFirstName(who) + " ")));
    crewEl.classList.toggle("hidden", !paragraphs.length);
    if (crewHeading) crewHeading.classList.toggle("hidden", !paragraphs.length);
  }
  // SUN-ENDINGS-EARNED-01: the small things that the run left about, which were in the middle of the ending. The line about
  // another way, under them, is written by src/memory-board.js, which may read what this device has seen.
  remainsPart("what-remains-ship", endingLeftAboard(document.getElementById("ending-title").textContent));
  if (typeof document.querySelectorAll === "function") remainsFoldLabel();
  // SUN-SAME-SHIP-01: an older save drew nothing, so there is no ship to fly again.
  const same = document.getElementById("btn-same-ship");
  if (same) same.classList.toggle("hidden", !state.flags.act1_drawn);
  renderNotebooks(); // SUN-NOTEBOOK-01
  renderShipLink(); // SUN-SEND-A-SHIP-01
  showLogLineForm(); // SUN-LOG-LINE-01
  remainsAt = "remains-page-faces";
  showScreen("what-remains");
  const heading = document.getElementById("what-remains-heading");
  if (heading && typeof heading.focus === "function") {
    try { heading.focus(); } catch (e) { /* ignore */ }
  }
}

// The Landfall gate, one source for resolveEnding, for the route that leads there and for what the crew say before the
// last order. Null when the ship can be landed; else the first thing in the way. cost: what the order itself will take.
const LANDING_TAKES = { integrity: 35, cohesion: 50 }; // said in good time too: troubleAhead, src/run-dry.js
const LANDING_VAULT = 65; // embryos: with fewer, mending the ship doesn't help, and nobody says that it would
function landfallObstacle(cost) {
  const f = state.flags, after = stat => state[stat] - ((cost && cost[stat]) || 0);
  if (f.crisis === "vent") return "vent";
  if (state.survivors < 6) return "hands";
  if (f.vault_sacrifice === "living") return "spent";
  if (after("embryos") < LANDING_VAULT) return "embryos";
  if (after("integrity") < LANDING_TAKES.integrity) return "hull";
  if (after("cohesion") < LANDING_TAKES.cohesion) return "crew";
  if (willingCount() < 6) return "willing"; // SUN-OPINIONS-01: six who'll do it for you
  return f.leadership === "together" || f.reckon === "public" || f.reckon === "memory" || ideologyShape() === "future" ? null : "asked";
}
function landfallGate() {
  return state.flags.final === "hold" && !landfallObstacle();
}

// SUN-NEW-PLAYER-01: whoever would fly it says, before the last order, whether setting the course can end on the ground.
// It gives the reason and never the ending. need: the stores that the order asks for.
const landfallAim = () => state.flags.planet === "committed" ? "I can keep us on it" : "I can point us at it";
const LANDFALL_SAID = {
  jiro: {
    open: () => `Jiro: We could land there. One pass. I've checked it twice, and then I had Tomas check it, because he wants it more than I do.`,
    openAlone: () => `Jiro: We could land there. One pass. I've checked that twice. I'd like to.`,
    vent: () => `Jiro: ${landfallAim()}. Landing takes six people who answer when you call them. I've counted. I don't get to six.`,
    hands: n => `Jiro: ${landfallAim()}. Landing takes six of us, and there are ${n}. I've run it with ${n}. I'd rather not show you that one.`,
    spent: () => `Jiro: ${landfallAim()}. There's nothing to start a town with. We burned the restart package, keeping this room warm. I'm in this room. I'm only reading you the plan.`,
    embryos: n => `Jiro: ${landfallAim()}. There isn't a town to put down there. It takes sixty-five percent of a vault, and we have ${n}. I can't round it that far.`,
    turn: (have, cost) => `Jiro: ${landfallAim()}. The hull's at ${have}. The turn takes ${cost} of that${thinDeck4()}. Braking needs thirty-five. We'd break up.`, // SUN-NEW-PLAYERS-02
    hull: () => `Jiro: ${landfallAim()}. The hull won't stand the braking. We'd get there, and we'd break up.`,
    crew: () => `Jiro: ${landfallAim()}. Landing takes a crew who do what the next person tells them. I've been to supper lately. We haven't got one.`,
    willing: n => `Jiro: ${landfallAim()}. Landing takes six people who'll do it when you say so. I went round and asked. I got as far as ${n}.`,
    asked: () => `Jiro: ${landfallAim()}. But it wants every one of us strapped in and willing, and nobody's been asked. I looked for a figure for that. There isn't one.`,
    short: (need, have) => `Jiro: It needs ${need} in the stores before we go down. We have ${have}.`
  },
  mira: {
    open: () => `Mira: We could land this ship. I've been over the numbers since yesterday, looking for the one that doesn't close.`,
    vent: () => `Mira: The drive will take us there. Landing needs six people who answer you at once. I've timed them, since the lower ring. It's four seconds too long.`,
    hands: n => `Mira: The drive will take us there. Landing needs six of us, and there are ${n}. I tried to automate the rest. It fails in the second minute, every time.`,
    spent: () => `Mira: The drive will take us there. There's nothing to land. We spent the restart package on heat. I'm warm, so I can't complain about it accurately.`,
    embryos: n => `Mira: The drive will take us there. There isn't enough to land. It takes sixty-five percent of the vault. We're at ${n}.`,
    turn: (have, cost) => `Mira: The drive will take us there. The hull's at ${have}. The turn costs ${cost}${thinDeck4()}. Braking needs thirty-five. I've tried that sum in every order there is.`,
    hull: () => `Mira: The drive will take us there. The hull won't take the braking. It isn't close. I'd need a dock, and four months, and a different hull.`,
    crew: () => `Mira: The drive will take us there. Landing takes people who hand each other numbers. This crew isn't handing each other the salt.`,
    willing: n => `Mira: The drive will take us there. Landing needs six people who'll do what you tell them. I asked everybody. It's ${n}.`,
    asked: () => `Mira: The drive will take us there. Landing needs everybody strapped in because they agreed to it. I checked the log for the part where somebody asked them. It isn't in there.`,
    short: (need, have) => `Mira: Braking needs ${need} in the stores. We have ${have}.`
  },
  board: {
    open: () => `The landing plan is on the board, in six columns, one for each station. There's a name at the top of every one of them.`,
    vent: () => `The landing plan is on the board, in six columns, one for each station. Nobody has put a name to any of them since the lower ring.`,
    hands: n => `The landing plan is on the board, in six columns, one for each station. ${n === "one" ? "There's only you." : `There are ${n} of you.`}`,
    spent: () => `The landing plan is on the board. The first line of it asks for the restart package, and you spent that on keeping people warm.`,
    embryos: n => `The landing plan is on the board. The first line of it asks for sixty-five percent of a vault. You have ${n}.`,
    turn: (have, cost) => `The landing plan is on the board. It says hull, ${have}. Turn, minus ${cost}${thinDeck4()}. Braking, thirty-five or more. Somebody has underlined the last one.`,
    hull: () => `The landing plan is on the board. Somebody has worked out the braking load, and written what the hull has left underneath, and hasn't bothered to do the subtraction.`,
    crew: () => `The landing plan is on the board, in six columns, one for each station. People have put their names down, and other people have crossed them out.`,
    willing: n => `The landing plan is on the board, in six columns, one for each station. ${n === "none" ? "There are no names on it." : n === "one" ? "There's one name on it." : `There are ${n} names on it.`} The others have been asked.`,
    asked: () => `The landing plan is on the board, in six columns, one for each station. They're empty. Nobody has been asked.`,
    short: (need, have) => `It needs ${need} in the stores before you go down. There are ${have}.`
  }
};
const NUMBER_WORDS = "none one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS_WORDS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function numberWord(n) { return n === 100 ? "a hundred" : NUMBER_WORDS[n] || TENS_WORDS[Math.floor(n / 10)] + (n % 10 ? `-${NUMBER_WORDS[n % 10]}` : ""); } // up to a hundred
// SUN-NEW-PLAYERS-02: the menu of the hull says thirty-five, so whoever has that, and loses it in the turn, is told where it goes.
function thinDeck4() { return state.flags.ship_memory === "open_wound" ? ", because Deck 4 never got its seal" : state.flags.ship_memory === "jury_rig" ? ", because the patch on Deck 4 was cut thin" : ""; }
function landfallSaid(cost, need) {
  // Somebody else reads it out when Jiro is wary of you: on the same screen he asks for that (LAST_ORDER_NO, src/opinions.js).
  const why = landfallObstacle(cost), jiro = isAlive("jiro") && isRecovered("jiro") && !isWary("jiro"), mira = isAlive("mira") && !(why === "willing" && isWary("mira"));
  const said = LANDFALL_SAID[jiro ? "jiro" : mira ? "mira" : "board"];
  if (why) return `${why === "hull" && state.integrity >= LANDING_TAKES.integrity ? said.turn(numberWord(state.integrity), numberWord(cost.integrity)) : said[why](numberWord(why === "embryos" ? state.embryos : why === "willing" ? willingCount() : state.survivors))}${jiro || mira ? `\n\n` : ` `}So the ship can get there, and it can't land.`;
  const open = jiro && !(isAlive("tomas") && isRecovered("tomas")) ? said.openAlone() : said.open();
  return state.supplies < need ? `${open}\n\n${said.short(numberWord(need), numberWord(state.supplies))}` : open;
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

// SUN-SELA-ARC-01: this ending is the crew's, and a Commander who was never any use to Sela can still be aboard for it. It says so.
function yellowCircleCold() {
  return state.promises.sela === "broken" || (!state.romance.sela && state.promises.sela !== "kept" && (state.trust.sela || 0) < 10);
}

function buildYellowCircleText(vaultSac) {
  let text = `${toldEnding("yellow_open")}\n\n${gaveOther("labels") && state.flags.sun_doctrine === "silent" ? `There are four hundred and thirty-one yellow circles on this ship. Twenty-three of them matter. You had those labeled once, in capitals, and then somebody copied the labels onto all the others. Sela can't tell them apart either.` : toldEnding("yellow_count")} ${toldEnding("yellow_evening")}${spineCircles() ? ` That's without the row along the spine. Nobody would mix those up.` : ``}`;
  if (isAlive("sela") && state.promises.sela === "broken") text += ` She says good evening to everybody she meets, by name. She calls you Commander.`; // SUN-REVIEW-STORY-01
  else if (yellowCircleCold()) text += ` She has never asked you to hold it for her. You've never offered.`; // SUN-SELA-ARC-01
  // Only cite acts that can actually have occurred this run
  if (isAlive("jiro") && (hasMark("jiro", "bonded") || hasMark("sela", "spoken"))) {
    text += ` Jiro won't put them on the chart. He says that it's the first time anybody has asked him to lose something.`;
  }
  if (isAlive("tomas") && !hasMark("tomas", "broke") && (hasMark("tomas", "held") || hasMark("tomas", "bonded"))) {
    text += ` There's one on the lid of the big pot, wide and low. Tomas says that it was there when he found it.`;
  }
  text += `\n\n`;
  text += yellowCircleRouteLines();
  const later = endingShares("The Yellow Circle").here; // this ending skips the footer
  if (later.length) text += `${endingLaterText(later).trim()}\n\n`;
  const names = namedDead({ causes: false }); // SUN-GEMINI-FULL-02: every other ending says them
  if (names.length) text += `${[lostEndingLines("The Yellow Circle"), keptEndingLine(closestLiving())].filter(Boolean).join("\n\n")}\n\n`;
  const crisis = crisisAfterLine();
  if (crisis) text += `${crisis}\n\n`;
  if (vaultSac === "living") text += `${toldEnding("yellow_living")}\n\n`;
  else if (behindEndingLine()) text += `${behindEndingLine()}\n\n`;
  if (hullWorn()) text += `${wornShipLine()}\n\n`; // src/run-dry.js
  if (state.flags.final === "hold") {
    text += `${toldEnding("yellow_hold")}\n\n`;
  } else if (state.flags.final === "comfort") {
    text += `You spent what was left on being warm. The paint dries quicker.\n\n`;
  } else {
    text += `${toldEnding("yellow_endure")}\n\n`;
  }
  // SUN-ROMANCE-ARC-05 (L-050): this ending skips the footer, so the arc's end state is cited here.
  const memory = endingMemoryLine();
  if (state.flags.sela_amber && isAlive("sela") && !memory.includes("Sela")) text += `Sela lit the lamp for nobody but you once, and you stayed past amber.\n\n`;
  if (memory) text += `${memory}\n\n`;
  return text.trimEnd();
}

// SUN-YELLOW-CIRCLE-ROUTE-01 (L-051): what the route's orders left behind. Empty for a save from before the route.
function yellowCircleRouteLines() {
  const f = state.flags;
  if (!f.circle_log) return "";
  let text = f.circle_rule === "worse" ? `Sela can do a bad one now, whenever she likes. She can do it with her eyes open.`
    : f.circle_rule === "better" ? `Everybody has got better at it. There are three people aboard whose work you'd take for Sela's, and none of them will let you forget it.`
    : f.circle_rule === "thumb" ? `Twenty-three of them have a thumbprint in the edge. So have most of the others. It caught on.`
    : f.circle_rule === "walls" ? `The valves can be read. Everything else is yellow.`
    : f.circle_rule === "label" ? `There is a valve on this ship with two labels, and one of them is a sun.`
    : `Nobody ever learned who painted the valve. Whoever it was keeps the label clean.`;
  text += f.circle_hand === "paint" ? ` There's one with a corner in it. If there were ever any visitors, that's the one they'd be shown.`
    : f.circle_hand === "lamp" ? ` When the lamp goes round now, people take it by turns, and change arms.`
    : ` The names are said by whoever is nearest. They are still said slowly.`;
  text += f.circle_table === "feast" ? ` The peaches are gone. People date things from them.\n\n`
    : f.circle_table === "knife" ? ` The bread knife is only a knife. It has a little yellow on it, by the handle, that has never come off.\n\n`
    : f.circle_table === "said" ? ` The vault count is spoken at the table every night, before the salt.\n\n`
    : ` The argument about paste has rules now, and a champion.\n\n`;
  text += f.circle_log === "nothing" ? `The log says there was nothing to report. The only list there was went into the galley heater, and it boiled one cup of water.\n\n`
    : f.circle_log === "count" ? `The log for the night that you all painted has one number in it, and it doesn't say what of. Sela has the card with the old list on it. ${f.list_read ? `She has crossed out the first two lines, and written two of her own. NOBODY IS COMING, SO GO TO SLEEP. OUR DOOR IS SHUT, AND WE ARE ALL INSIDE. Down the side it says NOT THE LINE TO THE CHILDREN now. She says it to them in the evenings.` : `She keeps it in her other coat, and she has never looked at it since.`}\n\n`
    : f.circle_log === "names" ? `The log for the night that you all painted has a list of names in it. For the first time since the breach, it's a list of the living. The other list is in the vault, in a drawer, where it's cold.\n\n`
    : `There's one blank line in the log. The lamp was lit that night with the only list there was. Nobody noticed, except that it smelled of paint.\n\n`;
  return text;
}

function buildLandfallText(shape, planet, final) {
  if (state.flags.landfall_first) return buildLandfallRouteText(shape, planet);
  let text = `Against every probability, the ship holds together long enough.\n\nThe rogue planet grows from a data point into a disc of ice and dark rock. There is no sun to rise over it. There is only the cold light of distant stars and the faint heat of the Sunsplitter's remaining systems.\n\n`;
  if (planet === "committed" && final === "hold") {
    text += `You locked the course early and held it when the ship tried to argue. The board still shows the same destination.\n\n`;
  } else if (final === "hold") {
    text += `You set the course when it mattered. The planet stopped being a file and became a direction.\n\n`;
  } else {
    text += `Arrival was never guaranteed — only possible.\n\n`;
  }
  text += `The vault is still viable. The living are still breathing. That combination was never guaranteed.\n\n`;
  if (shape === "future") text += `${endingLeanLine(shape)} The numbers people will remember that the package arrived.\n\n`;
  else if (shape === "split") text += `You tried to hold both sides of the argument. Arrival does not resolve it. It only changes the room in which it continues.\n\n`;
  text += `You do not know if the subsurface ocean is real. You know only that the people who are left still look at one another, and that the restart package survived the journey with them.`;
  return text;
}

// SUN-LANDFALL-ROUTE-01 (L-051): the ending after the route was played. It cites the route's orders. A save
// from before the route, parked on the ending, has no landfall_first and keeps the text above.
function buildLandfallRouteText(shape, planet) {
  const f = state.flags;
  let text = `${toldEnding("land_open")}\n\n`;
  if (planet === "committed") text += `You locked the course early and held it when the ship tried to argue. `;
  text += f.landfall_pass === "centre" ? `${toldEnding("land_centre")}\n\n`
    : f.landfall_pass === "stores" ? `${toldEnding("land_stores")}\n\n`
    : `${toldEnding("land_edge")}\n\n`;
  text += f.landfall_site === "basin" ? `${toldEnding("land_basin")}\n\n`
    : `${toldEnding("land_rock")}\n\n`;
  const dead = [...new Set(state.dead)].map(crewFirstName);
  text += f.landfall_first === "lamp" ? `The first light on this world was a yellow lamp at shoulder height, carried by someone who did not explain it.\n\n`
    : f.landfall_first === "noor" ? `The first word spoken on this world was a name. ${state.flags.born_first ? `${FIRST_CHILD} hadn't been born, and she was here before any of you.` : `${FIRST_CHILD} hasn't been born, and she was here before any of you.`}\n\n`
    : f.landfall_first === "dead" ? `${dead.length > 1 ? `The first words spoken on this world were the names of people who did not reach it. They were let through the hatch ahead of you, one at a time.` : `The first word spoken on this world was the name of somebody who did not reach it. ${dead[0]} went through the hatch ahead of you.`}\n\n`
    : `Nobody said anything first. There were boots, and breathing, and then somebody laughing because the ground was cold.\n\n`;
  const many = numberWord(visibleLivingCrewCount() + 1);
  text += state.embryos >= 100 ? `There's a full vault to begin with, and there are ${many} of you to begin it.` : endingTold([`There's enough left in the vault to begin with, and there are ${many} of you to begin it.`, `There are ${many} of you, and there's enough left in the vault to make a start.`,
    `You counted what's left in the vault, and then you counted heads. It's enough to begin with, and there are ${many} of you to do it.`]);
  if (shape === "future") text += ` When there was only power for the vault or the people, you gave it to the vault, and people were cold for a long time. Now they're carrying it down the ramp, a rack at a time, by hand. Nobody lets anybody hurry.`;
  else if (shape === "split") text += ` You tried to keep both of them going, all the way out. They're both here, and ${state.embryos < 100 ? `they're both` : `only one of them is`} thin.`;
  const after = [ledEndingLine(), crisisAfterLine(true)].filter(Boolean).join(" "); // ledEndingLine: SUN-OWN-ENDINGS-01
  if (after) text += `\n\n${after}`;
  if (winterEndingText()) text += `\n\n${winterEndingText()}`; // SUN-FIRST-WINTER-01
  return text;
}

// SUN-TURN-BACK-01 (L-066): it cites the route's orders and stops at the glass. What is there is never said, here or
// anywhere else; endingClosing keeps the last twenty minutes for the person beside you.
function buildWayBackText() {
  const f = state.flags, sent = f.turn_stop === "vault";
  const order = wayBackOrder();
  let text = `${order ? `${order}\n\n${toldEnding("back_wait")}\n\n` : ""}${toldEnding("back_open")}\n\n`;
  text += f.turn_why === "look" ? `You told them that somebody ought to go and look. People have been saying it to each other ever since, over the washing-up, in your voice.\n\n`
    : f.turn_why === "home" ? `You told them that you wanted to go home, and that you didn't have a better reason. In all this time nobody has come up with one.\n\n`
    : `You told them that you didn't know what was there. You've been asked again since, most days. You have never once guessed.\n\n`;
  text += f.turn_stop === "frame" ? `The ship stopped hard, and she hasn't been the same shape since. There are doors that you don't use.\n\n`
    : f.turn_stop === "stores" ? `The ship stopped so softly that nobody could say which day it was. Everybody could tell you what they ate that month.\n\n`
    : sent ? `The vault didn't stop. It's still on the old road, a long way out by now, going where all of you were going. Somebody else's children will wake up at the end of it and wonder who unbolted the door.\n\n` : ``;
  if (!sent && f.turn_stop) text += state.flags.vault_sacrifice === "living" ? `What's left of the vault came back with you. Nobody could ask them. You went down and told them anyway.\n\n`
    : `The vault came back with you, ${state.embryos < 100 ? `everybody who was left in it` : `every one of them`} asleep, on the way to a place that they were only ever meant to be told about.\n\n`;
  const fall = longFallLines();
  if (fall) text += `${fall}\n\n`;
  text += buildShipAfterText({ vault: !sent });
  text += f.turn_watch === "listen" ? `There is a chair by the receiver with the arms worn pale. There was somebody in it every night of the way, and the first night it was you.`
    : f.turn_watch === "walk" ? (sent ? `Once in a while you find somebody standing where the vault was, on that very clean piece of floor. You leave them to it.` : `You were not the only one who went down to tell the vault that you'd turned round. There is a list on the hatch now, with times on it, so that people don't have to queue.`)
    : f.turn_watch ? `For a good part of the way back, there was a lamp left on for you.` : `It took as long as it took.`;
  return text;
}

// SUN-COURSE-SAID-01: whoever set a course for the planet and got another ending couldn't tell if the ship had landed, missed it or was still
// on her way. This says so, with the one thing that was in the way (landfallObstacle, as the crew said it before the order). "" for any other order.
function courseLine(final, title) {
  if (final !== "hold") return "";
  const n = state.survivors, why = {
    vent: `Landing takes six people who come when you call them, and you haven't had that since the lower ring.`,
    hands: n === 1 ? `Landing takes six people, and there's only you.` : `Landing takes six people, and there are ${numberWord(Math.max(n, 0))} of you.`,
    spent: `What you'd need to start a town with was burned, to keep people warm.`,
    embryos: `There isn't enough left in the vault to start a town with.`,
    hull: `The hull would break up on the way down.`,
    crew: `Landing takes a crew who do what the next person tells them, and you haven't got one.`,
    willing: `Landing takes six people who'd do it because you asked them, and you haven't got six.`,
    asked: `Landing takes everybody, and nobody ever asked them if they would.`
  }[landfallObstacle()];
  return [toldEnding("course_on"), why, title === "The Quiet Ship" ? `It'll go by outside the window.` : toldEnding("course_past")].filter(Boolean).join(" ");
}

// SUN-LAST-ORDER-01: once the order has been seen carried out (src/scenes-125.js), the ending says how that went instead.
function buildFinalOrderText(final, courseSaid) {
  const done = orderEndingLine(), course = courseSaid ? "" : courseLine(final, "The Quiet Ship");
  if (final === "hold") return [course, done].filter(Boolean).map(line => `${line}\n\n`).join("");
  if (done) return `${done}\n\n`;
  return {
    turn: `You ordered the ship turned around for Earth. There wasn't enough left of her to finish the turn.\n\n`,
    comfort: `You gave up on getting anywhere, and shared out what that saved. It came to a second blanket each, and hot water on Sundays.\n\n`,
    transmission: `You sent one last message into the dark. Then you turned off the lamp over the radio, and it has been quiet since.\n\n`,
    endure: `You didn't give them anything grand to do. The order was to get up tomorrow, and then to do it again.\n\n`
  }[final] || "";
}

// SUN-ENDING-SHAPE-01: which way the ship went when it was close. SUN-RECAP-HONESTY-01: when the vault choice set the
// shape against the recorded orders What Remains cites, it says it was that one choice, so the two screens agree.
function endingLeanLine(shape) {
  return shape !== whatRemainsIdeologyShape() ? `When there was only power for the vault or the people, you gave it to the ${shape === "future" ? "vault" : "people"}.`
    : `All the way out, when it was close, you mostly gave it to the ${shape === "future" ? "vault" : "people"}.`;
}
const endingFirstName = name => name.replace(/^(Dr\.|Brother) /, "").split(" ")[0];
const ENDING_CHILD_LINE = `There may be one more of you before long. Nobody has said so out loud yet, but the medbay has been tidied twice.`;

// SUN-THIRD-READING-01: the two endings above always had it. The others forgot what you had stocked for.
// SUN-REVIEW-STORY-01: and somebody it could be has to have lived.
function childComing() {
  return state.flags.pregnancy_risk === true && (!state.flags.chart_who || isAlive(state.flags.chart_who)) && (["lena", "mira", "amara", "sela"].some(who => state.romance[who] && isAlive(who)) ||
    (vessNight() && isAlive("vess")) || (!!state.romance.amara_tomas && isAlive("amara")));
}
function childEndingLine(title) {
  return childComing() && title !== "The Living Ship" && title !== "The Long Dark" && !nearlyAlone() ? childLine() : "";
}

// SUN-ENDING-SHAPE-01: what each ending comes to. It used to stand before the dead and the smaller things, which then
// went on for a page after "This is how the last light goes out." Now it comes after them, just before the person.
function endingLastWords(title) {
  const f = state.flags, aboard = visibleLivingCrewCount();
  if (title === "The Living Ship" && state.flags.round === "2") return `You were given a hundred and forty thousand people to look after, and you picked the ${["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][aboard] || aboard} who needed breakfast. One day somebody may ask you why. You still don't know what you'll say.`;
  if (title === "The Living Ship" && toldThird()) return `You were given a hundred and forty thousand people to look after, and there was only enough for the ones who were awake. You know how each of them takes their tea.`;
  if (title === "The Living Ship") return `You were given a hundred and forty thousand people to look after. You looked after the ${["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][aboard] || aboard} who could answer back. Some nights that seems like a great many, and some nights it doesn't.`;
  if (title === "The Quiet Ship" && nearlyAlone()) return `In the end you're ${lastOneName() ? "both " : ""}in the observation blister, with the blankets. The stars don't do anything. You don't expect them to.${lastNightLine(title) && `\n\n${lastNightLine(title)}`}\n\n${
    lastOneName() ? `When the last fan stops, neither of you mentions it. You both go on listening for a while.` : `When the last fan stops, you go on listening for a while.`}\n\nThis is how the last light goes out.`;
  if (title === "The Quiet Ship") return `${toldEnding("quiet_open")}${lastNightLine(title) && `\n\n${lastNightLine(title)}`}\n\n${toldEnding("quiet_fan")}\n\nThis is how the last light goes out.`;
  if (title === "Still Burning") return toldEnding("burn_end");
  if (title === "Fracture") return fractureObeys() ? toldEnding("split_obeys_end")
    : `You're still the Commander. ${["middle", "both"].includes(f.last_night) ? `People move out of your way in the corridor. They do it very politely, and a little too soon.` : `There is always an empty place beside you at the table, however full the table is.`}\n\n${toldEnding("split_end")}`;
  if (title === "The Long Dark") return `The Sunsplitter goes on through the black. ${toldEnding("dark_end")}`;
  if (title !== "Landfall") return "";
  if (!f.landfall_first) return `Arrival and salvation were never the same thing.\n\nYou land anyway.`;
  if (f.winter_cradle) return `${toldEnding("land_cradle")}${f.sun_doctrine === "scrubbed" ? `` : ` There's a sun on the hatch, in yellow, about the size of a hand.`}\n\n${toldEnding("land_list")}`; // SUN-FIRST-WINTER-01
  return `${toldEnding("land_wall")}\n\n${f.sun_doctrine === "scrubbed" ? `No sun is going to rise. You go out anyway, and start.` : `No sun is going to rise. By the second day there is one on the hatch, in yellow, about the size of a hand.`}`;
}
// SUN-ENDINGS-01: Fracture is also reached with cohesion high, by the orders that taught people to stop talking.
const fractureObeys = () => state.cohesion >= 48;

function buildLivingShipText(futureVoices, livingVoices, emb, final) {
  const first = names => names.map(endingFirstName);
  let text = `${toldEnding("living_open")}\n\n${state.flags.crisis === "vent" ? `It wasn't what you chose the first time, at the lower ring. Nobody has ever put the two together out loud.\n\n` : ""}${toldEnding("living_warm")}\n\n`;
  if (courseLine(final)) text += `${courseLine(final)}\n\n`;
  if (sideSaidLine()) text += `${sideSaidLine()}\n\n`;
  text += lastNightLine("The Living Ship") || `The number outside the vault says ${emb}%. It won't go up again. Somebody keeps the glass over it clean, all the same.`;
  if (futureVoices.length && state.flags.last_night === "galley") { // it hangs where they eat now
    text += futureVoices.length === 1 ? ` ${first(futureVoices)[0]} looks up at it every morning, and then sits down and has breakfast.`
      : ` ${inWords(first(futureVoices))} look up at it every morning, and then they sit down and have breakfast.`;
  } else if (futureVoices.length) {
    text += futureVoices.length === 1 ? ` ${first(futureVoices)[0]} stops in front of it every morning on the way to breakfast, and then goes in and has breakfast.`
      : ` ${inWords(first(futureVoices))} stop in front of it every morning on the way to breakfast, and then they go in and have breakfast.`;
  }
  text += `\n\n`;
  if (livingVoices.length && state.flags.round === "2") text += livingVoices.length === 1 ? `${first(livingVoices)[0]} hums on watch now. Nobody has mentioned it, in case it stops.\n\n`
    : `${inWords(first(livingVoices))} have started singing after supper. You were asked to join, and then you were asked not to.\n\n`;
  else if (livingVoices.length && toldThird()) text += livingVoices.length === 1 ? `${first(livingVoices)[0]} laughs in the corridor now, and you can hear it two decks down.\n\n`
    : `${inWords(first(livingVoices))} have taken over the table nearest the stove, and they save a chair. It isn't always for you.\n\n`;
  else if (livingVoices.length === 1) text += `${first(livingVoices)[0]} has a place by the heater now, and nobody else sits in it.\n\n`;
  else if (livingVoices.length) text += `${inWords(first(livingVoices))} have an argument going, about soup. ${state.supplies <= 6 ? "There hasn't been any soup since Tuesday." : "It's in its third week."} You could settle it, and you've been asked not to.\n\n`;
  // PHRASE: SUN-TIER-FOUR-01 (L-089), the one place where Tomas says it. The people are on the back of his loading sheet (crew-word.js).
  if (isAlive("tomas")) text += `Tomas has pinned up the back of his loading sheet by the galley door. The front was all embryos and seeds. "People were tier four." He says it to anybody who asks. Then he goes back to counting out plates.\n\n`;
  if (aboardEndingLine()) text += `${aboardEndingLine()}\n\n`; // SUN-LIFE-ABOARD-01
  if (childComing()) text += `${childLine()}\n\n`; // childLine: SUN-ONE-MORE-01, src/scenes-133.js
  if (hullWorn()) text += `${wornShipLine()}\n\n`; // src/run-dry.js
  text += buildShipAfterText();
  text += buildFinalOrderText(final, true);
  return text.trimEnd();
}

// SUN-BLEAK-ENDING-HONESTY-01: deaths that came at one of the Commander's orders or refusals. The
// attributable causes (the vent, a diverted bus, an ordered repair, a stopped treatment, a vented
// pocket) plus the lethal opportunities whose causes do not name the order: Lena's treatment left
// unbuilt, Elias sealed into B-four, Tomas sent through the annex, the shared line moved to Lena.
const ORDERED_DEATH_CAUSES = [
  "kept working until the clock ran out",
  "held the line",
  "went back for the living and did not return",
  "lost the shared medical line to Lena",
  ...Object.values(LONG_CAUSE) // SUN-PLANET-YEAR-03
];
function deathByOrder() {
  return (state.dead || []).some(k => attributableDeath(k) ||
    ORDERED_DEATH_CAUSES.includes(state.deathCause && state.deathCause[k]));
}

function buildQuietShipText(deadNames, shape, final) {
  const f = state.flags;
  // SUN-BLEAK-ENDING-HONESTY-01: say which collapse this is (the gate's own terms), not both as a hedge.
  const fewLeft = state.survivors <= 4 || (state.integrity < 15 && state.survivors <= 5);
  const vaultThin = state.embryos < 25;
  let text = fewLeft && vaultThin ? `${toldEnding("quiet_both")}\n\n`
    : fewLeft && nearlyAlone() ? (lastOneName() ? `There are two of you left. She was built for thousands.\n\n` : `There's only you left. She was built for thousands.\n\n`)
    : fewLeft ? `${toldEnding("quiet_few")}\n\n`
    : `${toldEnding("quiet_vault")}\n\n`;
  if (deadNames.length) text += `${lostEndingLines("The Quiet Ship")}\n\n`; // SUN-OWN-ENDINGS-01
  if (shape === "future") text += `You kept the vault going whenever you could. It's still drawing power now. It'll be one of the last things to stop.\n\n`;
  // SUN-BLEAK-ENDING-HONESTY-01: not after crew died at the Commander's order or refusal.
  if (shape === "living" && !deathByOrder()) text += `You looked after the people whenever you could. There just weren't enough of them to go round.\n\n`;
  text += buildFinalOrderText(final);
  if (f.breath_answer) text += `You got her through the bad air. It's good air now. There's more of it than you'll need.\n\n`;
  else if (f.custody_answer) text += `You got her through the heat. It's strange to think that there was ever too much of it.\n\n`;
  if (f.pregnancy_risk === true && !nearlyAlone()) text += `There's a drawer in the medbay that was stocked in case there was one more of you. Nobody has unpacked it.\n\n`; // SUN-REPLAY-NOTES-01
  text += roomsQuietLine(); // SUN-REBUILD-SHIP-01
  text += `The Sunsplitter drifts. Things stop, one at a time. After each one, ${!nearlyAlone() ? "somebody goes round and turns" : lastOneName() ? "one of you goes round and turns" : "you go round and turn"} off its light, so that it won't look broken.`;
  return text;
}

function buildStillBurningText(crisis, shape, final) {
  let text = isAlive("mira") ? `${toldEnding("burn_mira")}\n\n` : `${toldEnding("burn_open")}\n\n`;
  const night = lastNightLine("Still Burning");
  if (night) text += `${night}\n\n`;
  if (aboardEndingLine()) text += `${aboardEndingLine()}\n\n`; // SUN-LIFE-ABOARD-01
  if (shape === "future") text += `${endingLeanLine(shape)} People remember how cold it was. ${toldEnding("burn_future")}\n\n`;
  else if (shape === "living") text += `${endingLeanLine(shape)} The number outside the vault is lower than it was. ${toldEnding("burn_living")}\n\n`;
  else if (!["room", "vault"].includes(state.flags.side)) text += `You never did say which side you were on. ${toldEnding("burn_split")}\n\n`;
  text += buildShipAfterText();
  const done = orderEndingLine();
  if (final === "hold") {
    text += state.flags.course_briefed || state.flags.position_certain
      ? `${courseLine(final)} She'll pass it between day 181 and day 184. People have started to say "after the planet," as if it were a holiday.\n\n`
      : `${courseLine(final)} Fourteen months. No guarantee. Somebody has begun to cross them off.\n\n`;
    if (done) text += `${done}\n\n`;
  }
  else if (done) text += `${done}\n\n`;
  else if (final === "comfort") text += state.supplies ? `You gave up on getting there, and spent the difference on heat and supper. Nobody has complained about supper.\n\n` : `You gave up on getting there, and burned the last of the fuel to be warm. Supper is thin. They eat it with their sleeves rolled up.\n\n`;
  else if (final === "transmission") text += `One last message went out. For a few days everybody listened for an answer. Then somebody needed the headset for something else.\n\n`;
  else text += `There's nowhere in particular that you're going. ${toldEnding("burn_endure")}\n\n`;
  return text.trimEnd();
}

function buildFractureText(shape, leadership, reckon, deadNames, futureVoices, livingVoices, final) {
  // SUN-ENDINGS-01: this ending is also reached with cohesion high, by the orders that taught people to
  // stop talking. Then it says so, rather than calling a crew that still obeys together a scattered one.
  const obeys = fractureObeys();
  let text = obeys ? `${toldEnding("split_obeys")}\n\n`
    : `${toldEnding("split_open")}\n\n`;
  if (courseLine(final)) text += `${courseLine(final)}\n\n`;
  const night = lastNightLine("Fracture");
  if (night) text += `${night}\n\n`;
  if (shape === "future") text += `You kept the vault going, and you kept the ship cold to do it. There are people who still don't take their gloves off when you come into the room.\n\n`;
  if (shape === "living") text += `You kept the people warm. The ones who used to count the vault for you still count it. They've stopped telling you the number.\n\n`;
  if (leadership === "watch") text += `Early on, you asked Elias who was talking against you. It got around that you had asked. `;
  if (reckon === "suppress") text += `You ordered that nobody speak of the crisis, and the order has held. `;
  if (leadership === "watch" || reckon === "suppress") text += `People do as they're told. They look round first, to see who's there.\n\n`;
  text += buildShipAfterText({ reckon: false, title: "Fracture" });
  if (futureVoices.length && livingVoices.length) {
    const [one, other] = [futureVoices[0], livingVoices[0]].map(endingFirstName);
    // Not Elias and Lena, once they share a lamp: livesPairEnding says how that is.
    if (!(livesLove() && [one, other].includes("Elias") && [one, other].includes("Lena"))) text += `${one} and ${other} send each other notes now. Their doors are six meters apart.\n\n`;
  }
  if (hullWorn()) text += obeys ? `The hull is at ${state.integrity}%. They all know it. Nobody has said it to you.\n\n`
    : `The hull is at ${state.integrity}%. There are two lists of which doors to shut, and they aren't in the same order.\n\n`;
  text += buildFinalOrderText(final, true);
  return text.trimEnd();
}

function buildLongDarkText(final, planet, emb, shape, integ, sup) {
  let text = `${toldEnding("dark_open")}${new Set(state.dead).size > 1 && state.flags.round !== "2" && state.flags.round !== "3" ? ", the ones who are left" : ""}. ${toldEnding("dark_after")}\n\n`;
  if (state.flags.crisis === "vent") text += `You don't use the word "all."\n\n`;
  const done = orderEndingLine();
  if (courseLine(final)) text += `${courseLine(final)}\n\n`;
  if (done) text += `${done}\n\n`;
  else if (final === "transmission") text += `You sent one last message into the dark. Nobody expects an answer. Somebody keeps the headset charged anyway.\n\n`;
  else if (final === "comfort") text += `You spent the fuel on being warm, and it was. You can't see as far ahead as you used to.\n\n`;
  else if (final !== "hold") text += `There's nowhere that you're going. It's surprising how long it takes for people to stop asking when you'll be there.\n\n`;
  const worn = [
    emb < 60 && `The number outside the vault says ${emb}%. It won't go up again.`,
    integ < 40 && `Getting this far had to be paid for. The hull is at ${integ}%. Everybody knows which doors to shut, and in what order.`,
    sup < 30 && `The stores are at ${sup}%. Supper gets a little earlier every week, so that there's less of the day to wait through.`
  ].filter(Boolean);
  if (worn.length) text += `${worn.join(" ")}\n\n`;
  const night = lastNightLine("The Long Dark");
  if (night) text += `${night}\n\n`;
  if (aboardEndingLine()) text += `${aboardEndingLine()}\n\n`; // SUN-LIFE-ABOARD-01
  if (childComing()) text += `${childLine()}\n\n`; // childLine: SUN-ONE-MORE-01, src/scenes-133.js
  if (shape === "future") text += `${endingLeanLine(shape)} People still wear their coats to supper. Some of them still go down afterward and say good night to it.\n\n`;
  else if (shape === "living") text += `${endingLeanLine(shape)} They know what it cost. They know it to the decimal place.\n\n`;
  text += buildShipAfterText();
  return text.trimEnd();
}

function buildEndingFooter(deadNames, title) {
  let text = "";
  // SUN-OWN-ENDINGS-01: how each of them died and which order it was, and then somebody who is alive because of one (src/fate-endings.js).
  // With more dead than Rourke they come at the top, in resolveEnding.
  if (title !== "The Quiet Ship") text += [lostAtTheTop(title) ? "" : lostEndingLines(title), keptEndingLine(closestLiving())].filter(Boolean).map(line => `\n\n${line}`).join("");
  const memory = endingMemoryLine();
  if (memory) text += `\n\n${memory}`;
  // SUN-ROMANCE-ARCS-01: what you and your partner have been through, in the place of "People kept count of how often you went to see" somebody.
  const shared = sharedEndingLine(closestLiving(), title);
  if (shared) text += `\n\n${shared}`;
  // No raw ideology debug dump in player-facing text (0.20.2)
  return text + endingLaterText(endingShares(title).here);
}

// What is between the player and the people they were close to, one line for each.
function endingArcLines() {
  const later = [];
  // SUN-ROMANCE-ARC-01 (L-050): the arc's end state is cited from run facts only. lena_last_hour
  // is written after her only death site, so it always describes a living Lena.
  if (state.flags.lena_last_hour && hasMark("lena", "dying_held") && isAlive("lena")) later.push(`Lena hasn't got long, and she spent some of it with you. One hour went on counting the cabinet. Nothing was missing.`);
  else if (state.flags.lena_last_hour && isAlive("lena") && !hasMark("lena", "held_only")) later.push(`Lena had an hour to herself, and she spent it with you, counting the cabinet. Nothing was missing.`);
  else if (state.flags.lena_last_hour && isAlive("lena")) later.push(`Lena asked you to stay, and not for anything else, and you stayed. One hour went on counting the cabinet. Nothing was missing.`);
  else if (hasMark("lena", "dying_held") && isAlive("lena")) later.push(`Lena hasn't got long, and she spent some of it with you.`);
  else if (hasMark("lena", "dying_held")) later.push(`Lena hadn't got long, and she spent some of it with you. You've still got that.`);
  else if (hasMark("lena", "held_only") && isAlive("lena")) later.push(`Lena asked you to stay, and not for anything else, and you stayed.`);
  else if (hasMark("lena", "held_only")) later.push(`Lena asked you to stay, and not for anything else, and you stayed. You've still got that.`);
  // SUN-BLEAK-ENDING-HONESTY-01: what tomas_break's reply shows, not a breakdown it does not show.
  if (hasMark("tomas", "broke")) later.push(`Tomas had told people that you'd come for them before the vault. You said that it wasn't true. He didn't argue. He went round and took it back, one bunk at a time.`);
  else if (hasMark("tomas", "held") && isAlive("tomas")) later.push(state.flags.side === "vault" ? `Tomas used to tell people that you'd come for them before the vault. Then you stood up at supper and said that it would be the vault. He's stopped.` : state.flags.tomas === "living" ? `Tomas still tells people that you'd come for them before the vault. You said that it was true, and he's holding you to it.` : `Tomas still tells people that you'd come for them before the vault. You never quite said yes.`);
  // SUN-ROMANCE-ARC-05 (L-050): Sela's end state, cited from the answer the run gave.
  if (state.flags.sela_amber) {
    const amber = state.flags.sela_amber === "meaning" ? `You asked her what it meant, for only one person. She said that it was the whole of it.`
      : state.flags.sela_amber === "sentence" ? `You asked for the sentence that she never finishes. She kept it, and let you stand near it.`
      : `You didn't say anything. She told you that it was the correct amount.`;
    later.push(`Sela lit the lamp for nobody but you once, and you stayed past amber. ${amber}${isAlive("sela") ? "" : " You still look up when the light turns."}`);
  }
  // SUN-ROMANCE-ARC-04 (L-050): Amara's end state, cited from the answer the run gave.
  if (state.flags.amara_page) {
    const page = state.flags.amara_page === "open" ? `Amara read you your page in her ledger, and left it open. She said that there'd be interest. She didn't charge you any that night.`
      : state.flags.amara_page === "closed" ? `You asked Amara to close your page in her ledger, and she did. She said that closed wasn't the same as forgiven, and that you'd find out.`
      : `Amara read you your page in her ledger, and then she showed you hers. It was a long one. Everybody on it was dead, and nobody had paid.`;
    later.push(`${page}${isAlive("amara") ? "" : " Nobody has written in it since."}`);
  }
  // SUN-ROMANCE-ARC-03 (L-050): Vess's end state, cited from the answer the run gave.
  if (state.flags.vess_item_two) {
    const chair = state.flags.vess_item_two === "chair" ? `Vess wouldn't give up her chair, so you shared it. It's rated for one.` : `Vess wouldn't give up her chair, so you sat on the deck beside it.`;
    later.push(`${chair} She called you "Captain" that night, once, and she didn't correct it.${isAlive("vess") ? "" : " Nobody has moved the chair."}`);
  }
  // SUN-ROMANCE-ARC-02 (L-050): her arc's end state, cited from the answer the run gave.
  if (state.flags.mira_root_cause) {
    const asked = state.flags.mira_root_cause === "drive" ? `Mira asked why you kept her out of the sealed bay, and you said that it was the drive. She wrote it down. She put herself at sixty percent sure.`
      : state.flags.mira_root_cause === "you" ? `Mira asked why you kept her out of the sealed bay, and you said that it was her. She filed a fault against herself, and went on working.`
      : `Mira asked why you kept her out of the sealed bay, and you said that it was some of each. She said she could work with that.`;
    later.push(`${asked}${isAlive("mira") ? "" : " Nobody has closed her log."}`);
  }
  if (hasMark("mira", "drive_first") && isAlive("mira")) later.push(`Mira still says that the drive can be saved. You let her try once, and now there's no stopping her.`);
  // SUN-CARD-NIGHT-01 (L-064): the queen Tomas buttons into your pocket after three hands read right.
  if (cardsWon() === 3) later.push(`The queen with the missing corner is still in your shirt pocket. ${isAlive("tomas") ? "Tomas hasn't asked for it back." : "Tomas never asked for it back."}`);
  return later;
}

// What each part of the game says about the way it was left. A new part adds one line to one of these two lists, and every
// ending but The Quiet Ship has it. SUN-ENDINGS-EARNED-01: together they came to fifteen or twenty lines, the same ones in
// every ending, and the ending got lost among them. What people are to each other, and what a big order cost, is said in the
// ending. What was picked up on the way is on the next page, What Remains, under "Also aboard".
// The first of them are the first to be told in the ending (endingShares).
function endingFeatureLines(title) {
  return [
    beforeEndingLine(title), // SUN-COMMANDER-PAST-01
    childEndingLine(title), // SUN-THIRD-READING-01
    ownEndingLine(), // SUN-OWN-STORY-01 (L-107): the crew's own stories before the ship's doors (SUN-OWN-ENDINGS-01)
    livesEndingLine(), // SUN-CREW-LIVES-01 (L-069)
    ringEndingLine(), // SUN-WEAK-SCENES-01
    farewellEndingLine(), // SUN-FAREWELL-01
    replyEndingLine(), // SUN-WHOSE-ORDER-01 (L-075)
    hisEndingLine(), // SUN-HIS-OWN-STORY-01 (L-095)
    herEndingLine(), // SUN-HER-OWN-STORY-01 (L-097)
    sofaEndingLine(), // SUN-MEN-EARLY-01
    bandEndingLine(title), blueEndingLine(), // SUN-IN-ON-IT-01 (L-099)
    handsEndingLine(), // SUN-OVERRULED-01 (L-085)
    fileEndingLine(), // SUN-ELIAS-FILE-01 (L-066)
    leftSignLine(), // SUN-BRANCHES-LATER-01 (L-066)
    roomsEndingLine(title), // SUN-REBUILD-SHIP-01
    secretEndingLine(), // SUN-CREW-SECRET-01 (L-067)
    tugEndingLine(title), // SUN-TUG-BRANCH-01 (L-066)
    dawnEndingLine(), // SUN-DAWNBREAK-01 (L-066)
    bookEndingLine(title) // SUN-THE-BOOK-01 (L-064): the last order settles the crew's last bet
  ].filter(Boolean);
}

// SUN-SHORT-ENDINGS-01: two thirds of an ending was this list, and what the ending came to was under it. The ending has about
// sixty words of it now (SUN-OWN-ENDINGS-01: the dead and the saved took the place of the rest): one line from each part of the run, and then a second from each, until it's full. All
// the rest is under "Also aboard". The Quiet Ship keeps its own, which are few, and has no such page.
const ENDING_SHARE = 62;
function endingShares(title) {
  const lines = text => text.split("\n\n").map(line => line.trim()).filter(Boolean);
  // Whoever the private line above is about has been spoken of already. The Yellow Circle has no such lines (it skips the footer).
  const memory = endingMemoryLine(), spoken = line => Object.keys(crew).some(who => memory.includes(crewFirstName(who)) && line.startsWith(crewFirstName(who)));
  if (title === "The Quiet Ship") return { here: [...endingArcLines().filter(line => !spoken(line)), beforeQuietLine(), shipEndingLine()].filter(Boolean), aboard: [] };
  const arcs = title === "The Yellow Circle" ? [] : endingArcLines();
  const [first = "", ...rest] = endingFeatureLines(title), before = !!first && first === beforeEndingLine(title); // who you were is always in it
  const parts = [...(before ? [lines(first)] : []), arcs.filter(line => !spoken(line)), ...(before ? rest : [first, ...rest]).map(lines)], here = [];
  let words = 0;
  for (let turn = 0; turn < Math.max(...parts.map(part => part.length)); turn++) for (const part of parts) {
    const line = part[turn], size = line ? line.split(/\s+/).length : 0;
    if (line && words + size <= ENDING_SHARE) { here.push(line); words += size; }
  }
  return { here, aboard: [...arcs, ...endingFeatureLines(title).flatMap(lines)].filter(line => !here.includes(line) && !["cabinet", "nobody but you"].some(what => memory.includes(what) && line.includes(what))) };
}
function aboardFeatureLines(title) {
  return [
    daysLeftEndingLine(title), // SUN-DAYS-LEFT-01
    bothEndingLine(), // SUN-BOTH-RIGHT-01
    courseEndingLine(), // SUN-COURSE-MAP-01 (L-068)
    stopsEndingLine(title), // SUN-COURSE-STOPS-01 (L-066)
    givenEndingLine(), // SUN-FEWER-EMERGENCIES-01
    earlyEventsEndingLine(title), // SUN-EARLY-EVENTS-01 (L-067)
    troubleEndingLine(), // SUN-RESCUE-TROUBLE-01 (L-067)
    morePlacesEndingLine(title), // SUN-MORE-PLACES-01 (L-068)
    fartherPlacesEndingLine(title), // SUN-MORE-PLACES-02 (L-068)
    matterEndingLine(title), // SUN-SMALL-MATTERS-01 (L-067)
    radioEndingLine(title), // SUN-NIGHT-RADIO-01 (L-064)
    asideEndingLine(), // SUN-SMALL-GAMES-01 (L-067)
    bareShipEndingLine(), // SUN-BARE-SHIP-01 (L-067)
    voiceEndingLine(title), // SUN-OTHER-QUESTIONS-01 (L-067)
    newsEndingLine(), // SUN-GOOD-NEWS-01 (L-067)
    tenEndingLine(), // SUN-TEN-MINUTES-01 (L-067)
    greenEndingLine(), // SUN-SECOND-READING-01 (L-067)
    nightsEndingLine(), // SUN-TIME-PASSES-01
    listEndingLine(), // SUN-SELA-ARC-01
    smallAnswersEndingLine() // SUN-SMALL-ANSWERS-01
  ].filter(Boolean);
}
// The Quiet Ship takes none of them, and never did.
function endingLeftAboard(title) { return title && title !== "The Quiet Ship" ? endingLaterText([...endingShares(title).aboard, ...aboardFeatureLines(title)]).trim() : ""; }

// SUN-ENDING-SHAPE-01: a long run earns fifteen or twenty of these lines, and each was a paragraph alone. They are put
// together by whoever each one names first, the ones about the ship at the end, in paragraphs of about fifty words. No
// line is dropped or changed, and none is cut in two.
const ENDING_PARAGRAPH = { enough: 35, most: 70 };
function endingLaterText(later) {
  const lines = later.flatMap(line => line.split("\n\n")).map(line => line.trim()).filter(Boolean);
  const names = Object.keys(crew).map(crewFirstName);
  const about = line => names.map(name => ({ name, at: line.search(new RegExp(`\\b${name}\\b`)) }))
    .filter(found => found.at >= 0).sort((a, b) => a.at - b.at).map(found => found.name)[0] || "";
  const words = line => line.split(/\s+/).length;
  const order = [...new Set(lines.map(about))].sort((a, b) => !a - !b);
  const paragraphs = [];
  let open = null;
  for (const who of order) for (const line of lines.filter(l => about(l) === who)) {
    const fits = open && open.words + words(line) <= ENDING_PARAGRAPH.most && (open.who === who || open.words < ENDING_PARAGRAPH.enough);
    if (fits) { open.text += ` ${line}`; open.words += words(line); open.who = who; }
    else paragraphs.push(open = { who, text: line, words: words(line) });
  }
  return paragraphs.map(p => `\n\n${p.text}`).join("");
}

// ─── SUN-ENDINGS-01: the ship the run leaves behind, and the person it leaves beside you ───
// Text only, from flags and numbers the run already holds. No flag, no resource, no effect on which
// ending is reached.

// SUN-LATER-UPDATE-03: what was put on door six (door_told, src/scenes-149.js). What Remains has the rest of it.
function doorSixEndingLine() {
  const f = state.flags;
  if (!f.door_mark || nearlyAlone()) return "";
  return `${f.door_mark === "name" ? `There's a name cut into door six, where Rourke let twelve people in.` : f.sun_doctrine === "scrubbed" ? `Nobody would paint over the twelve round door six.`
    : f.sun_doctrine === "silent" && gaveOther("labels") ? `The twelve round door six don't say anything.` : `There are twelve circles round door six.`} People knock on it, going by.`;
}

// What two or three of the run's orders look like on an ordinary day afterward.
function buildShipAfterText({ reckon = true, vault = true, title = "" } = {}) {
  const f = state.flags;
  const lines = [
    ledEndingLine(title), // SUN-OWN-ENDINGS-01
    reckon && (swapEndingLine(vault) || smallRoomLine() || { // swap: SUN-CHANGE-PLACES-01
      public: `The benches in the common area still face the way they did when you read out the costs. Nobody has turned them back.`,
      suppress: `Nobody speaks of the crisis. That was your order, and it has outlasted the reason for it.`,
      memory: new Set(state.dead).size === 1 ? `${crewFirstName(state.dead[0])}'s name hangs where the whole ship passes, in somebody else's handwriting. Nobody has edited it.`
        : `The names of the dead hang where the whole ship passes, in other people's handwriting. Nobody has edited them.`,
      truth: supperTruthEndingLine() || `The odds are up on the wall of the common area, exactly as you gave them. People touch the corner of the page on their way past.`
    }[f.reckon]),
    vault && {
      on: `The voice in the vault still talks at night, and there is usually somebody there to hear it.`,
      off: voiceAsks() ? voiceToldLine() : `The vault is quiet. You cut the voice off partway through a name, and some people are still waiting for the rest of it.`,
      restricted: `The vault still reports at night, on a channel with two keys. One of them is yours.`
    }[f.vault_voice],
    {
      doctrine: `There are four hundred yellow circles aboard, and nobody could tell you which of them matter.`,
      scrubbed: `If you know where to look, you can still see where the yellow was.`,
      silent: gaveOther("heater") ? `The heater's still at number nine, where you put it, and there's usually somebody sitting by it.` : gaveOther("labels") ? `Next to every yellow circle it says what it feeds, in capitals. Anybody aboard could turn off anything. Nobody has.` : isAlive("sela") ? `You left the circles as they were. There's usually somebody sitting by number nine, with a cup of something.`
        : `The yellow circles are still up, where anybody could count them. There's usually somebody sitting by number nine. ${f.door_mark === "circles" ? `Sela's pigment is on the deck there. You put the lid back on it after door six, and nobody has opened it since.` : `Sela's pigment is on the deck there, and nobody has opened it.`}`
    }[f.sun_doctrine],
    doorSixEndingLine(),
    vault && state.flags.vault_sacrifice !== "living" && sideSaidLine(), // once it has been cut loose there has been a next time
    vault && behindEndingLine() // SUN-BEHIND-VAULT-01
  ].filter(Boolean);
  // What you did about the last emergency has a paragraph of its own when the first one is long.
  const after = crisisAfterLine(false, vault), first = lines.join(" ");
  return [first, after].filter(Boolean).join(first.split(" ").length > 45 ? "\n\n" : " ") + (first || after ? "\n\n" : "");
}

// Worn down far enough that an ending which says nothing about it would be hiding it.
const hullWorn = () => state.integrity < 22;
const hullSaid = () => state.integrity > 3 ? `The hull is at ${state.integrity}%.` : `The hull gauge has gone down as far as it goes, and you live on patches.`;
// The side that you took in front of everybody after the crisis, when it isn't the one you had taken at the vault.
function sideSaidLine() {
  const f = state.flags;
  if (f.side === "vault" && f.vault_sacrifice === "living") return `You told them all at supper once that next time it would be the vault. There hasn't been a next time.`;
  if (f.side === "room" && f.vault_sacrifice === "future") return `You told them all at supper once that next time it would be them. There hasn't been a next time.`;
  return "";
}

// SUN-ENDINGS-EARNED-01: how you got them through the air or the heat, as it is on an ordinary day afterward. It was the last
// big thing that you decided before the last order, and no ending mentioned it. ground: The Sunsplitter is down. vault: it's still aboard.
function crisisAfterLine(ground, vault = true) {
  const f = state.flags, sela = isAlive("sela");
  return {
    racks: `Somebody has written on the housing of the air loop, in pencil, very small. It's the numbers of the cylinders that went into it. They're all there.`,
    trunks: visibleLivingCrewCount() > 1 && `The ones that you sent into the trunks still cough at night. You can tell them apart by it.`,
    garden: `The old garden went into the air. When the fans start up in the morning you can still smell it, just for a moment.`,
    blacksleep: `To save the air, you had people put to sleep for nine hours, and some of them never got the time back. They'll stop in the middle of a sentence to work out what day it is.`,
    alone: `You still cough in the mornings, from the three days in the trunks. When they hear it, somebody puts the kettle on.`,
    oneroom: `People still drag a blanket into the galley and sleep there, now and then. The air has been good everywhere for a long time.`,
    bled: `There's always somebody who wakes up on the hour, and feels about for a valve that isn't there.`,
    bath: `When people can't sleep, they still go and lie down on the tiles in the baths, with their faces to the painted sea. That's where the air was good first.`
  }[f.breath_answer] || {
    possession: `To save the ship, you sent the heat through the ring ${f.vault_sacrifice === "behind" ? "with some of them asleep in it" : "where the crew slept"}. The paint has never stuck there since, and nobody goes barefoot.`,
    thawed: vault && `The outer racks are empty, where the heat went. Somebody dusts them.`,
    severed: isAlive("mira") ? `Mira still picks up hot pans with the wrong hand. Somebody has to tell her.` : `Mira's cut is still there in the spine, very straight. People put a hand on it as they go by.`,
    shared: !vault ? (sela ? `Sela still wears her key to the vault. There's nothing aboard that it opens.` : `You still have both keys to the vault. There's nothing aboard that they open.`) : sela ? `There are two keys to the vault. Sela wears hers. You've never had to ask her for it, and you've both thought about what you'd say.` : `There are two keys to the vault. You have both of them now. It isn't what either of you meant.`,
    alone: `You can't feel two of the fingers on your left hand. You left that on the outside of the ship, with the junction.`,
    steam: ground ? `You boiled off two-thirds of the water to save her. There's ice here as far as you can see. People keep laughing about it.` : `You boiled off most of the water to save her. Everybody washes on Sundays now, in an order, and there's a draw for who goes first.`,
    bath: `You ran the vault's heat off into the baths, and they went up to forty-one. The water has cooled down since. Somebody has stuck the needle, so that it still says forty-one.`,
    shares: `There's a time chalked up beside the valve in every room, from when you shared the heat out by hand. Nobody has rubbed them off.`
  }[f.custody_answer] || "";
}

// The living person the Commander ended the run closest to: a partner first (between two, the night that you picked her for, and then whoever the
// run was about: sharedHistory, src/partner-endings.js), then anyone at affinity 30, the bar the ending has always used. A broken
// promise, or paint over Sela's circles, is a reason that person no longer comes to the door.
function closestLiving() {
  const partner = k => !!(state.romance[k] || (k === "tomas" && state.romance.amara_tomas) || (k === "amara" && state.romance.amara_tomas));
  const affinity = k => state.affinity[k] || 0;
  const last = lastPrivateHour(), picked = pickedLastNight(), pickedOne = k => k === picked || picked === "amara_tomas" && ["amara", "tomas"].includes(k);
  const near = LIVING_CREW_KEYS
    .filter(k => isAlive(k) && (partner(k) || affinity(k) >= 30))
    .sort((a, b) => (partner(b) - partner(a)) || (pickedOne(b) - pickedOne(a)) || (partner(a) ? sharedHistory(b) - sharedHistory(a) : (b === last) - (a === last)) || (affinity(b) - affinity(a)));
  // The night that Elias and you put it right (src/scenes-78.js) stands for the promise that was broken before it.
  const turnedAway = k => isWary(k) || (state.promises[k] === "broken" && !(k === "elias" && state.flags.file_late)) || (k === "tomas" && hasMark("tomas", "broke")) ||
    (k === "sela" && state.flags.sun_doctrine === "scrubbed");
  const who = near.find(k => !turnedAway(k));
  if (who) return { who, partner: partner(who), away: false };
  return near.length ? { who: near[0], partner: partner(near[0]), away: true } : null;
}

// Said to the Commander just before the last order (final_choice, first arrival only).
const BEFORE_LAST_ORDER = {
  lena: `Lena: I'm not going to tell you what to order. I'm going to tell you I want to be awake for it. Whatever it is.`,
  elias: `Elias: Say it and I'll hold it, Commander. Make it one you can sleep on.`,
  mira: `Mira: I can give you load figures for every order on that board. I can't give you any for after. I'd like to see it.`,
  tomas: `Tomas: Eat first, and then decide. I've had mine. I sat down for it, with everybody else, and I didn't count it.`,
  get amara() { return `Amara: I'd go back, love. There's a whole shift of mine on that pad. But you'll pick, and ${state.flags.breath_answer === "garden" ? "there's a tin of seed that will want" : "the beans will want"} water whichever way we go.`; },
  jiro: `Jiro: I have a fix, an error bar, and one opinion. You've been awake for thirty-one hours. Decide, and then go to sleep.`,
  sela: `Sela: When it is done, come and sit with me at yellow. You do not have to tell me why you chose it. I will ask only whether you have eaten.`,
  vess: `Vess: When you've decided, tell me before you log it. I've had enough last orders arrive as text.`
};
function beforeLastOrderLine() {
  const near = closestLiving(), home = homeLastOrderLine(near); // SUN-UNDER-PRESSURE-01
  if (home) return `${home}\n\n`;
  return near && !near.away ? `${BEFORE_LAST_ORDER[near.who]}\n\n` : "";
}
// SUN-SHORT-HUBS-01: one voice before the last order. Whoever is closest, or the crew about their vote, or the ship.
function lastOrderPerson() { return (beforeLastOrderLine() || (refusers().length ? "" : handsFinalLine() || (nearlyAlone() ? "" : shipNote("final_choice")))).trim(); } // SUN-LESS-SLOG-01: a no is the voice, when there is one

// The closing image, aboard: one for a partner, one for someone close who is not.
const CLOSING_PARTNER = {
  lena: `Lena is asleep in your bunk with her boots on, because she has rounds in four hours. She has written the time on the back of your hand in marker, so that one of you remembers. Under it, smaller, she has written: still here.`,
  mira: `Mira has moved her tool roll into your quarters. You asked what was broken. "Nothing," she said. "I checked." She was still holding it, so you cleared her a shelf.`,
  tomas: `Tomas eats late now, so that you don't have to eat alone. He puts out two bowls and calls you by your name instead of your rank, and when Amara comes in from the bay he puts out a third.`,
  amara: `Amara has put a pot of something green beside your bunk, with a card in the soil. "It needs water and company," she says. "I'm not saying which of you I mean."`,
  sela: `Sela comes to your door at yellow with the lamp, and does not knock. She sits where she can see you and lets the light go down on its own. There are words for this part. She has told you that she is saving them.`,
  vess: `Vess takes her boots off in your quarters now. The first nights, she lined them up by the hatch, toes out, ready. Lately she leaves them where they fall, and in the morning she has to look for one of them.`
};
// SUN-ENDINGS-PLAIN-01: the same six, a run later.
const CLOSING_PARTNER_AGAIN = {
  lena: `Lena has begun leaving things in your quarters: a pen, a cup, one sock. You asked, and she said that she was running a trial. You asked how long for. "Open-ended," she said, and she took your pulse, and wrote it down.`,
  mira: `Mira sleeps on the side by the wall, because the pipe runs there and she likes to hear it. When it changes its note in the night, she puts a hand flat on it. Then she puts the hand back on you.`,
  tomas: `Tomas has found you a second pillow. He won't say where. Some nights he's here and some nights he's with Amara, and when he goes he leaves his good sweater on your chair, so that he'll have to come back for it.`,
  amara: `Amara reads to you at night out of the seed ledger, in the voice that other people keep for stories. You've never once got to the end of the beans. "Nor has anybody, love," she says.`,
  sela: `Sela has put her lamp on the shelf above your bunk. She did not ask first. In the mornings it is the nearest thing to either of you, after the other one. She says that it is only being stored.`,
  vess: `Vess does the count at night, out loud, from the pillow, with her eyes shut. "Two aboard," she says. Then she waits, the way she did for six years, and you answer, and she goes to sleep.`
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
  get amara() { return `Amara has brought ${state.flags.breath_answer === "garden" ? "a pot up with her, with one seed in it" : "a plant up with her, a small one"}, so that it can see. She's holding the pot against her chest with one arm, and she's holding on to you with the other.`; },
  jiro: `Jiro has the plot in his hand, and he isn't looking at it. "Position confirmed," he says. His voice goes. He tries again. "We're exactly where I said."`,
  sela: `Sela has let the lamp go out. "We will not need it for this," she says. Her hand finds yours without her looking down. "In either case."`,
  vess: `Vess has her nose almost on the glass. "It's enormous," she says. "Nobody said. All those logs, and nobody ever said." She reaches back for you without turning round, and gets you by the collar.`
};
// SUN-REVIEW-GPT-STORY-01: the last order is carried out first thing in the ending, and not after everything it remembers.
function wayBackOrder() {
  const f = state.flags, dead = [...new Set(state.dead)].map(crewFirstName);
  return {
    call: `You say who you are on the old channel: the name of the ship, and then all of your names, one at a time. You say that you're sorry it took so long. Then you leave the channel open, and it hisses.`,
    names: `${dead.length > 1 ? `You say the names. ${dead.join(". ")}. It doesn't take long, and nobody moves until you've finished.` : `You say one name. ${dead[0]}. Nobody moves until you've finished.`}`,
    dark: `The lights go out all along the ship, one deck after another, and then the consoles, and then somebody puts a hand over the last green lamp. It's as dark in here as it is out there.`,
    quiet: `You move over. People come up to the glass, and then more of them, until everyone who is left of you is standing in a space made for three.`
  }[f.turn_last] || "";
}
function wayBackClosing(near) {
  const beside = !near ? `There is a little room on either side of you. You notice it, and so do they.`
    : near.away ? `${crewFirstName(near.who)} is at the other end of the glass. You look at each other once, for about a second, and it's nearly all right.`
    : (state.flags.round === "2" ? CLOSING_BACK_AGAIN : CLOSING_BACK)[near.who];
  return `${wayBackOrder() ? "" : `Everyone who is left of you comes up to the glass.\n\n`}${beside}${closingOthersLine("The Way Back", near)}\n\n${toldEnding("back_end")}`;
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
// You said yes to her, and kept the window for the ship. There has been no night.
const CLOSING_VESS_WAITING = `Vess sits next to you on watch now. For the first week she left a chair between. She has six years of logs ready, in order, for when you've got the time. She hasn't asked when that is. She has asked whether you'd like tea.`;
const CLOSING_VESS_READING = `Vess sits next to you on watch now. For the first week she left a chair between. The two of you have got as far as the third year of her logs, and she still waits to see if you'll laugh at the right valve. She has asked whether you'd like tea.`; // you read them yourself
const CLOSING_VESS_BUNK = `When you call Vess on watch, she answers at once. When her watch is over, she leaves the channel open, and all that comes down it is snoring. She is in berth fourteen, under the bad lamp, and there is somebody else listening.`;
const CLOSING_TOMAS_WITHOUT_AMARA = `Tomas eats late now, so that you don't have to eat alone. He puts out two bowls and calls you by your name instead of your rank. There is a third bowl on the shelf. He leaves it there, and he does not say whose it is.`;
function endingClosing(title) {
  const near = closestLiving();
  if (title === "The Way Back") return wayBackClosing(near);
  if (!near) {
    return title === "The Quiet Ship" && !lastOneName() ? `There wasn't another hand in the dark. You felt about for one all the same.`
      : title === "The Quiet Ship" ? `Nobody reached for your hand in the dark. You did not reach for anyone's.`
      : title === "Landfall" && state.flags.year_split ? yearClosing("nobody") // SUN-PLANET-YEAR-01
      : title === "Landfall" ? `You stand a little way off from the others, on the ground you brought them to. Nobody comes over. You do not call to anyone.`
      : `Nobody waits for you at the end of the watch. They would tell you that you did the job. You would have to ask them.`;
  }
  if (near.away && title === "The Quiet Ship") return `${crewFirstName(near.who)} was on the far side of the blister when the lights went. Neither of you crossed it.`;
  if (near.away && title === "Landfall" && state.flags.born_last) return doorPeople().includes(near.who) ? yearClosing(near.who) : `${crewFirstName(near.who)} is at the far end of the table. ${yearHe(near.who) === "he" ? "He" : "She"} passes the bread along, and doesn't look to see who gets it.`; // SUN-PLANET-YEAR-05
  if (near.away && title === "Landfall") return `${crewFirstName(near.who)} goes out through the hatch without looking round for you. ${coldReason(near.who)}`;
  if (near.away) return `${coldOpening(near.who)} ${coldReason(near.who)}`;
  // The garden spent on the air (breath_garden): her racks are empty, so what she gives is a seed.
  const racksEmpty = near.who === "amara" && state.flags.breath_answer === "garden";
  const others = closingOthersLine(title, near); // SUN-FIRST-DATES-01
  if (title === "The Quiet Ship") return (racksEmpty ? CLOSING_AMARA_SEED.quiet : CLOSING_QUIET[near.who]) + others;
  if (title === "Landfall" && state.flags.year_split) return yearClosing(near.who) + others; // SUN-PLANET-YEAR-01
  if (title === "Landfall" && state.flags.winter_cradle) return (state.flags.round === "2" ? WINTER_CLOSING_AGAIN : WINTER_CLOSING)[near.who] + others; // SUN-FIRST-WINTER-01
  if (title === "Landfall") return (near.who === "amara" && ["arrival", "both"].includes(state.flags.amara_rows)
    ? (racksEmpty ? CLOSING_AMARA_GRAINS : CLOSING_AMARA_BARLEY)
    : racksEmpty ? CLOSING_LANDFALL.amara.replace("one pot by the hatch, as near to the ground as it can live,", "one pot by the hatch, with nothing showing in it yet,") : CLOSING_LANDFALL[near.who]) + others;
  const closing = sharedClosing(near) || (racksEmpty ? CLOSING_AMARA_SEED[near.partner ? "partner" : "close"]
    : near.who === "amara" && !near.partner && state.flags.amara_rows === "table" ? CLOSING_AMARA_PEPPER
    : near.who === "jiro" && state.flags.jiro_gap === "watch" ? CLOSING_JIRO_WATCH
    : near.who === "vess" && near.partner && !vessNight() ? gaveOther("second") ? CLOSING_VESS_READING : CLOSING_VESS_WAITING
    : near.who === "vess" && !near.partner && state.flags.vess_bunk ? CLOSING_VESS_BUNK
    : near.who === "tomas" && near.partner && (state.promises.amara === "broken" || !isAlive("amara")) ? CLOSING_TOMAS_WITHOUT_AMARA
    : (near.partner && endingTold([CLOSING_PARTNER, CLOSING_PARTNER_AGAIN, CLOSING_PARTNER_THIRD])[near.who]) || livesClosingLine(near.who) || friendClosing(near.who) || (state.flags.round === "2" ? CLOSING_CLOSE_AGAIN : CLOSING_CLOSE)[near.who]);
  return title === "Fracture" && opinionCrew().filter(trustsYou).length * 2 < visibleLivingCrewCount() ? `Not everyone has pulled away. ${closing}${others}` : closing + others;
}

function setEndingArt(src) {
  currentEndingArt = typeof src === "string" ? src : "";
  syncEndingArtForScreen("ending");
}
