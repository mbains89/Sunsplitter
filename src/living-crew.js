// Sunsplitter — living-crew.js
// SUN-LIVING-CREW-01 (Manraj 2027-01-01, board q212: "Yes, but small"). It waits for three outside players (q250).
// The crew's own small stories in free time: two at once, one step a visit, and the third step is where the two meet. You can step in there.
//
// - Every step says who did what, and why. The why is about whoever acts. No step is told twice in a run.
// - A pair of stories has five steps. The last two depend on what you did: one of two orders (a, b), or nothing (n).
// - It starts when the corridor opens (LIVING_AT): before that only five people are aboard. A second pair starts only before the crisis, so that it has time to end.
// - A pair is only used while everybody in it is alive and aboard. If one of them dies, no more of it is told.
// - It takes no evening and changes no number. What Remains says what came of it, if you stepped in.
// - No couples in it, so that nothing is said about whoever you're with.
// STATE WRITES: flag living, the pairs of this run in order: "<pair>.<what you did>.<visits>", joined with "/". A visit is the scene's first letter
//   and shipTurn, so the same visit is never counted twice, and Continue shows the same step.

const LIVING_AT = ["act3_spine_next", "spine_late", "offshift_open"], LIVING_STEPS = 5, LIVING_MOST = 2;
// [who, room, what they did, why]
const LIVING_PAIRS = {
  cards: { // Jiro and Vess fall out; Elias's night off depends on Jiro
    all: ["jiro", "vess", "elias"],
    steps: [
      [["jiro", "vess"], "galley", "Jiro won't deal Vess in at cards.", "She has beaten him four nights running, and he says that she counts them. She does."],
      [["elias", "jiro"], "berths", "Elias is teaching Jiro his night rounds. There are thirty-one doors.", "Elias wants one whole night off, and Jiro never loses count."],
      [["vess", "jiro"], "berths", "Vess locked six of the doors before Jiro got to them.", "She's still sore about the cards, and she wants him to see who can count."]
    ],
    a: { do: "Tell Vess to leave the doors alone", left: "You told Vess to leave Elias's doors alone, and he never got his night off.", steps: [
      [["jiro", "vess"], "berths", "Jiro does the thirty-one doors by himself, and loses count.", "You told Vess to leave them alone, so she hasn't told him which ones she locked."],
      [["elias", "jiro"], "berths", "Elias has put himself back on nights.", "Jiro missed two doors. Vess knew which two, and nobody had asked her."]] },
    b: { do: "Tell Jiro to deal her in", left: "You told Jiro to deal Vess in, and Elias got one whole night off.", steps: [
      [["jiro", "vess"], "galley", "Jiro has dealt Vess in, and she has shown him how she counts.", "You told him to let her play, and she thought that he'd earned it."],
      [["elias", "jiro"], "berths", "Elias has slept for nine hours.", "Jiro did all thirty-one doors without missing one. He did it Vess's way."]] },
    n: { steps: [
      [["jiro", "vess"], "berths", "Jiro has asked Vess to do the rounds with him.", "He was six doors short last night, and she knew which six."],
      [["elias", "jiro", "vess"], "berths", "Elias has had a whole night off.", "Jiro and Vess did his doors together, and then they played cards outside his."]] }
  },
  mug: { // Mira and Tomas fall out; Amara's pump depends on Mira
    all: ["mira", "tomas", "amara"], when: () => shipGreen(),
    steps: [
      [["mira", "tomas"], "engine", "Mira has sent Tomas out of the engine room with his tea.", "He stood the mug on a warm panel, and she'd told him twice that it isn't a shelf."],
      [["amara", "mira"], "garden", "Amara has asked Mira to mend the pump in the growing bay.", "The back trays are dry, and Amara is carrying water to them in a pot."],
      [["tomas", "amara"], "garden", "Tomas is carrying the water for Amara.", "Mira hasn't come. She thinks that Tomas put Amara up to asking."]
    ],
    a: { do: "Tell Mira to mend the pump now", left: "You had Mira mend Amara's pump, and she and Tomas went on not speaking.", steps: [
      [["mira", "tomas"], "garden", "Mira has mended the pump, and gone without a word.", "You told her to do it. Tomas was in there with a bucket, and neither of them would speak first."],
      [["tomas", "mira"], "engine", "Tomas leaves Mira's tea on the deck outside the engine room now.", "He won't go in. She drinks it when he's gone, and neither of them has said sorry."]] },
    b: { do: "Tell Tomas to say sorry for the mug", left: "You had Tomas say sorry for a mug, and Amara got her pump.", steps: [
      [["tomas", "mira"], "engine", "Tomas has said sorry to Mira for the mug, and then said it again.", "You told him to. She said that once was enough."],
      [["mira", "tomas"], "garden", "Mira has mended the pump, and Tomas held the lamp for her.", "He'd said sorry, so she asked him to. He left his tea outside."]] },
    n: { steps: [
      [["mira", "tomas"], "engine", "Mira has bolted a small shelf to the wall, the size of one mug.", "Amara told her that it was Tomas who carried the water."],
      [["mira", "tomas", "amara"], "garden", "Mira has got the pump in the growing bay going.", "Amara asked again, and Tomas held the lamp. His tea stood on its shelf until they'd finished."]] }
  },
  iodine: { // Sela takes Lena's iodine; Amara's lessons depend on it
    all: ["sela", "lena", "amara"],
    steps: [
      [["sela"], "vault", "Sela has painted a circle in a yellow that smells of medbay.", "Her own paint has run out, and she took Lena's iodine without asking."],
      [["amara", "lena"], "medbay", "Amara is learning to stitch a wound. She's practicing on a pillow.", "Lena asked her to. She wants somebody who can do it if Lena's the one who's bleeding."],
      [["lena", "amara"], "medbay", "Lena has stopped Amara's lessons, and she's counting her bottles.", "Her iodine is gone, and she won't have a needle used without it."]
    ],
    a: { do: "Ask Sela to own up", left: "You asked Sela to own up about the iodine, and she did.", steps: [
      [["sela", "lena"], "medbay", "Sela has told Lena that she took the iodine.", "You asked her to. Lena shouted, and then she wanted to see the circle."],
      [["amara", "sela"], "medbay", "Amara has closed a real cut, and Sela handed her the thread.", "Lena has Sela sit in on the lessons now, where she can see her."]] },
    b: { do: "Tell Lena who took it", left: "You told Lena who took the iodine, and Sela stopped coming to medbay.", steps: [
      [["lena", "sela"], "berths", "Lena has gone through Sela's things, and taken the bottle back.", "You told her who had it. Sela stood in the corridor and watched."],
      [["sela", "amara"], "medbay", "Sela has cut her hand, and had Amara stitch it in the vault.", "She won't go to medbay. Lena took the bottle back in front of everybody."]] },
    n: { steps: [
      [["sela", "lena"], "medbay", "Sela has given Lena back what was left of the iodine.", "Amara had told her why the lessons stopped."],
      [["amara", "lena", "sela"], "medbay", "Amara has closed a real cut, on Lena's own hand.", "There was just enough iodine left for it. Sela held the bottle."]] }
  },
  lamp: { // Lena sends Mira to bed; Jiro's chart needs Mira
    all: ["lena", "mira", "jiro"],
    steps: [
      [["lena", "mira"], "engine", "Lena has sent Mira to bed, and taken her lamp.", "Mira had been up for thirty hours, and Lena had counted them."],
      [["jiro"], "bridge", "Jiro is drawing the whole voyage again, on paper.", "He wants a chart that still works when the tracker doesn't."],
      [["mira", "jiro"], "bridge", "Mira is on the bridge at three in the morning, checking Jiro's figures.", "She can't sleep, and Jiro still has a lamp."]
    ],
    a: { do: "Send Mira back to bed", left: "You sent Mira back to bed, and Jiro found his mistake a week late.", steps: [
      [["mira", "jiro"], "berths", "Mira is lying in her bunk with her eyes open.", "You sent her back. She's going through Jiro's figures in her head."],
      [["jiro", "mira"], "bridge", "Jiro has crossed out a week of his chart.", "There was a mistake in it. Mira would've caught it that night, and she was in bed, not sleeping."]] },
    b: { do: "Tell Lena where Mira is", left: "You told Lena where Mira went at night, and Mira got some sleep.", steps: [
      [["lena", "mira"], "bridge", "Lena has come up to the bridge with a chair, and sat down next to Mira.", "You told her where Mira was. She hasn't said a word about bed yet."],
      [["mira", "lena", "jiro"], "bridge", "Mira has slept for six hours, in Lena's chair on the bridge.", "Lena held the lamp for Jiro, so that nobody had to wake her."]] },
    n: { steps: [
      [["jiro", "mira", "lena"], "bridge", "Jiro has put a blanket over Mira, and gone to fetch Lena.", "Mira fell asleep on his chart, and he didn't know how to move her."],
      [["lena", "mira"], "bridge", "Lena has put a cot on the bridge, and given Mira her lamp back.", "Mira sleeps up there. She says that it helps to hear somebody counting."]] }
  },
  party: { // Amara cuts up Sela's bread; Vess's party needs a cake
    all: ["amara", "sela", "vess"], when: () => state.supplies > 20,
    steps: [
      [["sela", "amara"], "galley", "Sela has given Amara her bread back.", "Amara had cut it up for her, and Sela cuts her own."],
      [["vess", "sela"], "vault", "Vess has asked Sela to her birthday party.", "She's had the last six on her own, and she isn't sure how a party goes."],
      [["sela", "vess"], "vault", "Sela has told Vess that there can't be a cake.", "Amara would have to make it, and Sela isn't speaking to her."]
    ],
    a: { do: "Ask Amara to make a cake", left: "You asked Amara to make Vess a cake. Sela didn't stay for it.", steps: [
      [["amara", "sela"], "galley", "Amara has made Vess a cake, and cut Sela's piece up small.", "You asked her for one. Nobody had told her why Sela was angry."],
      [["vess", "sela"], "galley", "Vess has had her party, and Sela left before the cake.", "Sela's piece came to her in eight bits, and she knew who'd cut it."]] },
    b: { do: "Tell Sela to talk to Amara", left: "You had Sela talk to Amara, and Vess got a cake with a knife beside it.", steps: [
      [["sela", "amara"], "galley", "Sela has told Amara why she cuts her own bread.", "You told her to talk to her. She said that it's the one thing she does every day that's hers."],
      [["vess", "amara", "sela"], "galley", "Vess has had her party, and Sela cut the cake.", "Amara put it down in front of her whole, with the knife beside it."]] },
    n: { steps: [
      [["sela", "amara", "vess"], "galley", "Sela has asked Amara for a cake.", "Vess had crossed it off her list, and Sela saw her do it."],
      [["vess", "amara", "sela"], "galley", "Vess has had her party, with a cake.", "Amara made it, Sela lit a match for a candle, and each of them cut her own piece."]] }
  },
  bench: { // Elias counts Tomas twice; Amara's bench
    all: ["elias", "tomas", "amara"],
    steps: [
      [["elias", "tomas"], "berths", "Elias counts heads at night, and he counts Tomas twice.", "On the first night Tomas was the one he couldn't find."],
      [["amara"], "garden", "Amara is building a bench for the growing bay, out of a crate.", "She wants people to stop and talk, and nobody does that standing up."],
      [["tomas", "amara"], "garden", "Tomas is sleeping in the growing bay, on Amara's half of a bench.", "He can't sleep while Elias is counting him."]
    ],
    a: { do: "Tell Elias to count him once", left: "You had Elias count Tomas once. Neither of them has said why it was twice.", steps: [
      [["elias", "tomas"], "berths", "Elias counts Tomas once now, and then he stands there.", "You told him to stop. He hasn't told Tomas why it was twice."],
      [["tomas", "elias"], "berths", "Tomas is back in his bunk, and he says his own name when Elias comes by.", "Nobody has told him why it matters. He can hear that Elias is waiting."]] },
    b: { do: "Tell Tomas why Elias does it", left: "You told Tomas why Elias counts him twice, and they finished Amara's bench.", steps: [
      [["tomas", "elias"], "berths", "Tomas is back in his bunk. He says \u201chere\u201d, and then he says it again.", "You told him why Elias counts him twice."],
      [["elias", "tomas", "amara"], "garden", "Elias and Tomas have finished Amara's bench, and they're sitting on it.", "Tomas asked him to help with the last board, so that they'd have something to do with their hands."]] },
    n: { steps: [
      [["amara", "elias", "tomas"], "berths", "Amara has told Elias where Tomas sleeps now.", "Elias was one short, and he was about to wake the whole ship."],
      [["elias", "tomas", "amara"], "garden", "Elias has gone to sit with Tomas on Amara's bench.", "He wanted to tell him why he counts twice. Amara has gone for tea, and she's taking her time."]] }
  }
};

// ─── What has been told ───

function isLivingList(value) { // a pair that an update has taken out may still be in a save
  return typeof value === "string" && /^[a-z]+\.[abn]\.[a-z]\d{1,3}(-[a-z]\d{1,3}){0,4}(\/[a-z]+\.[abn]\.[a-z]\d{1,3}(-[a-z]\d{1,3}){0,4})?$/.test(value);
}
function livingTold() {
  return !isLivingList(state.flags.living) ? [] : state.flags.living.split("/").map(part => { const [name, way, visits] = part.split("."); return { name, way, visits: visits.split("-") }; }).filter(({ name }) => LIVING_PAIRS[name]);
}
function livingKeep(list) { state.flags.living = list.map(({ name, way, visits }) => [name, way, visits.join("-")].join(".")).join("/"); }
function livingOpen(name) { return LIVING_PAIRS[name].all.every(isAlive); }
function livingVisitKey() { return state.scene[0] + shipTurn(); }
// Two pairs further on with every run, so that three runs in a row don't tell the same one first.
function livingNext(told) {
  const names = Object.keys(LIVING_PAIRS), from = (Number(state.flags.round) || 0) * LIVING_MOST % names.length;
  return [...names.slice(from), ...names.slice(0, from)].find(name => !told.some(one => one.name === name) && livingOpen(name) && (!LIVING_PAIRS[name].when || LIVING_PAIRS[name].when())) || "";
}
// Called when a screen is entered (showScene), and never when a save is opened: a new visit is one step on.
function livingVisit() {
  if (!LIVING_AT.includes(state.scene)) return;
  const told = livingTold(), now = told[told.length - 1], key = livingVisitKey();
  if (now?.visits.includes(key)) return;
  if (now && now.visits.length < LIVING_STEPS && livingOpen(now.name)) now.visits.push(key);
  else {
    const name = told.length < LIVING_MOST && (!told.length ? state.scene !== "offshift_open" : state.scene === LIVING_AT[0]) ? livingNext(told) : "";
    if (!name) return;
    told.push({ name, way: "n", visits: [key] });
  }
  livingKeep(told);
}
function livingSteps({ name, way, visits }) { return [...LIVING_PAIRS[name].steps, ...LIVING_PAIRS[name][way].steps].slice(0, visits.length); }
// The one that is told on this visit, or null.
function livingNow() {
  const now = livingTold().pop();
  return now && LIVING_AT.includes(state.scene) && now.visits[now.visits.length - 1] === livingVisitKey() && livingOpen(now.name) ? now : null;
}
function livingAsks(now) { return now.visits.length === LIVING_PAIRS[now.name].steps.length; }
function livingStepIn(way) {
  const told = livingTold(), now = livingNow();
  if (!now || !livingAsks(now) || now.way !== "n") return;
  told[told.length - 1].way = way; livingKeep(told);
  if (!preserveCompletedSlotUntilChoice) persistSave({ silent: true });
}

// ─── What it says ───

function livingCrewHtml() {
  const now = livingNow();
  if (!now) return "";
  const [, , what, why] = livingSteps(now).pop(), asks = livingAsks(now), done = asks && now.way !== "n";
  return `<p class="living-crew"><b>${escapeHtml(what)}</b> <span>${escapeHtml(done ? `You've stepped in. You'll see what comes of it.` : why)}</span>` +
    (now.visits.length > 1 ? ` <button type="button" class="living-more">${asks && !done ? "Step in" : "So far"}</button>` : "") + `</p>`;
}
function paintLivingCrew(board, box) {
  const more = board.querySelector(".living-more");
  if (more) more.onclick = event => { event.stopPropagation(); livingLook(board, box, more); };
}
// Everything so far, in the room where it happened, and what you can do about it. On a phone held sideways there's no ship: it opens under the line.
function livingLook(board, box, from) {
  const now = livingNow(), steps = now && livingSteps(now);
  if (!now) return;
  const [, place] = steps[steps.length - 1], asks = livingAsks(now) && now.way === "n", flat = !box.clientWidth;
  const told = steps.map(([, , what, why], n) => `<p${n < steps.length - 1 ? ` class="ship-old"` : ""}>${escapeHtml(what)} ${escapeHtml(why)}</p>`).join("");
  const orders = (list, leave) => {
    if (asks) for (const way of ["a", "b"]) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "choice-btn living-way"; btn.innerHTML = `<b>${escapeHtml(LIVING_PAIRS[now.name][way].do)}</b>`;
      btn.onclick = event => {
        event.stopPropagation(); livingStepIn(way); leave();
        board.querySelector(".living-crew").outerHTML = livingCrewHtml(); paintLivingCrew(board, box); shipBoardFits();
      };
      list.append(btn);
    }
  };
  if (flat) {
    const open = board.querySelector(".living-flat");
    if (open) return open.remove();
    const list = document.createElement("div");
    list.className = "living-flat"; list.innerHTML = told;
    board.querySelector(".living-crew").after(list); orders(list, () => list.remove());
    return;
  }
  shipGoIn(box, place, from, SHIP_ROOMS[place][1], { aim: 0.3, dark: 0.35 }, look => {
    look.innerHTML = `<span class="ship-where">${SHIP_ROOMS[place][0]}</span><div class="ship-words">${told}</div><div class="ship-bar"><button type="button" class="ship-back">${asks ? "Leave it to them" : "Back to the ship"}</button></div>`;
    const list = look.querySelector(".ship-words");
    orders(list, () => shipGoOut(box));
    list.scrollTop = list.scrollHeight; // on a small phone the orders are what has to be in sight
    look.querySelector(".ship-back").onclick = event => { event.stopPropagation(); shipGoOut(box); };
  });
}
// What Remains: only where you stepped in, and it has been seen to the end.
function whatRemainsLivingFact() {
  return livingTold().filter(({ way, visits }) => way !== "n" && visits.length === LIVING_STEPS).map(({ name, way }) => LIVING_PAIRS[name][way].left).join(" ");
}
