import { createHash } from "node:crypto";

// SUN-V035-PLAYTEST-DESTINATION-01: pin every non-label field and final outcome
// to b133aaf. A text correction must not change destinations, prices or endings.
// SUN-ROMANCE-ARC-03: final_choice names the spent long-range window (text only); the 120 *_debt rows with
// last_tx_spent gained that paragraph. Mechanics, labels, images and outcomes are unchanged.
// SUN-DIET-MEMORY-FOLD-01: final_choice opens with the retired ship_memory_payoff text on first arrival; all
// 480 rows changed in the rendered text only (field 2: the preamble replaces the general opener, which the
// abort return keeps); everything after that opener is unchanged. Outcomes digest unchanged.
// SUN-LANDFALL-ROUTE-01: a hold order now goes through landfall_window, which passes every run that is not landing
// straight to ending_check. The matrix reads that one field as its old value; the outcomes run is unchanged.
// SUN-YELLOW-CIRCLE-ROUTE-01: the same for comfort and endure through circle_count.
// SUN-RECAP-HONESTY-01: the Deck 4 preamble names the B-four breach and the debtor list left final_choice; outcomes unchanged.
// SUN-ENDINGS-01: the closest person speaks before the last order (text of 120 of 480 rows) and every ending closes on
// a person (ending text of all 162 outcome rows); state, choices, images, titles and What Remains unchanged.
// SUN-ENDING-SHAPE-01: the five oldest endings and the last-order line are rewritten (ending text only; state, titles and What Remains of all 162 rows unchanged).
// SUN-NEW-PLAYER-01: final_choice says whether setting the course can end on the ground, and why (one paragraph more in all 480 rows; nothing else moved, outcomes unchanged).
// SUN-ENDINGS-EARNED-01: an order that ends in one of the five endings with no route meets one last scene first, and every ending
// is told anew (ending text, flags.last_night and the crisis line of the outcome rows; titles, resources and What Remains unchanged).
// SUN-LAST-ORDER-01: the order is carried out first (order_out), and the ending says how: flags.last_order and one paragraph of each row; titles, resources and What Remains unchanged.
// SUN-LAST-CHOICE-01: final_choice's first telling is in plain words (text of all 480 rows); compared row by row with the base, the state, setup, orders, prices and image of none moved.
// SUN-TENSER-NUMBERS-01: a gain near the top counts for less (hull, trust and food, from 65 up). With statChange returning the full amount the old
// outcome print comes back, so nothing else moved.
const BASELINE_MATRIX = "f581b22714ea4723225ee41c6d2e1894dd85e48ac0ec8714f6ff8c655448a8cc";
const BASELINE_OUTCOMES = "1b95d920b52c6ad94d09fd68c9e88a346d852a0647df876c3262ed208b653e52";
const planets = ["unset", "deferred", "committed"];
const navs = ["jiro", "mira", "rough", "jiro_dead", "jiro_missing", "jiro_debt", "mira_debt", "dead"];
const memories = ["quiet", "proper_seal", "jury_rig", "open_wound"];
export const destinationFixtures = planets.flatMap(planet => navs.flatMap(nav =>
  memories.flatMap(memory => ["rich", "exact", "low_integrity", "low_supplies", "zero"]
    .map(budget => ({ planet, nav, memory, budget })))));

function exerciseDestination(fixtures, mode) {
  const errors = [], rows = [];
  const ROUTE_ENTRY = { hold: "landfall_window", comfort: "circle_count", endure: "circle_count", transmission: "last_warm" };
  const expect = (ok, message) => { if (!ok) throw new Error(message); };
  const snapshot = () => JSON.stringify(state);
  const html = () => document.getElementById("story").innerHTML.replace(/<p class="choice-reply">[^]*?<[/]p>/g, ""); // a reply opens a screen once and is never saved (L-057)
  const display = id => { document.getElementById("choices").children = []; showScene(id); };
  const click = label => {
    const button = gameplayChoiceButtons().find(b => b.innerHTML.includes(label));
    expect(button && !button.disabled, "unavailable " + label + " at " + state.scene);
    document.getElementById("choices").children = []; button.onclick();
  };
  const fixture = f => {
    localStorage.clear(); resetRunState();
    Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    if (f.planet !== "unset") state.flags.planet = f.planet;
    if (f.memory !== "quiet") state.flags.ship_memory = f.memory;
    state.integrity = state.supplies = state.cohesion = state.embryos = 70;
    if (["mira", "rough", "mira_debt"].includes(f.nav)) state.trust.jiro = 34;
    if (f.nav === "rough") state.trust.mira = 39;
    if (["jiro_dead", "dead"].includes(f.nav)) kill("jiro", "destination fixture");
    if (f.nav === "dead") kill("mira", "destination fixture");
    if (f.nav === "jiro_missing") state.recovered.jiro = false;
    if (f.nav.endsWith("_debt")) {
      for (const who of Object.keys(state.affinity)) state.affinity[who] = 65;
      state.affinity.lena = 80; state.romance.lena = true;
      state.affinity[f.nav === "jiro_debt" ? "jiro" : "mira"] = 0;
      state.affinity.amara = state.affinity.tomas = 0;
      state.flags.last_tx_spent = true;
    }
    const branch = ["jiro", "mira", "rough"].indexOf(navBranch());
    const floor = [{ integrity: 30, supplies: 10 }, { integrity: 28, supplies: 10 },
      { integrity: 35, supplies: 12 }][branch];
    if (f.budget !== "rich") Object.assign(state, floor);
    if (f.budget === "low_integrity") state.integrity--;
    if (f.budget === "low_supplies") state.supplies--;
    if (f.budget === "zero") state.integrity = state.supplies = 0;
  };
  const navBranch = () => {
    const debt = relationshipDebtors();
    if (isAlive("jiro") && state.trust.jiro >= 35 && !debt.includes("jiro")) return "jiro";
    if (isAlive("mira") && state.trust.mira >= 40 && !debt.includes("mira")) return "mira";
    return "rough";
  };
  const checkLabels = () => {
    const committed = state.flags.planet === "committed", choices = scenes.final_choice.choices;
    expect(html().includes("You still have no destination.") === !committed, "setup lost destination truth");
    expect(html().includes("The course is still locked on the rogue planet.") === committed,
      "setup lost committed-course truth");
    // SUN-DIET-MEMORY-FOLD-01: the folded ship_memory_payoff text opens the first arrival only; the
    // aborted-burn return has already collected those debts.
    expect(html().includes("You walk the ship once, before the last order.") === (state.flags.patch !== "aborted"),
      "memory preamble printed on the wrong arrival");
    // SUN-RECAP-HONESTY-01: from 0.25 the run has met the B-four breach, and the preamble says so.
    const memoryLines = { proper_seal: "Deck 4's proper seal still holds.", jury_rig: "Deck 4's thin patch has already let go once, at B-four.",
      open_wound: "Deck 4 has already opened once, along the seam that was never finished." };
    const memoryLine = memoryLines[state.flags.ship_memory] || "Nothing on Deck 4 is complaining, for once.";
    expect(html().includes(memoryLine) === (state.flags.patch !== "aborted"), "memory preamble lost the Deck 4 state");
    const hold = choices.find(c => c.flag && c.flag.final === "hold");
    const oldLabels = {
      jiro: "Hold course for the rogue planet. We finish what we started.",
      mira: "Hold course. Mira can keep the drive honest.",
      rough: "Hold course anyway. You're short of the hands you need, and it will be a rougher ride."
    };
    const newLabels = {
      jiro: "Set course for the rogue planet.",
      mira: "Set course for the rogue planet. Mira can keep the drive honest.",
      rough: "Set course for the rogue planet anyway. You're short of the hands you need, and it will be a rougher ride."
    };
    // SUN-FINAL-HOLD-ONCE-01 (Manraj 2026-11-05, option A): an aborted hard burn closes Hold.
    if (state.flags.patch === "aborted") expect(!hold, "aborted hard burn re-offered Hold");
    else expect(hold.text === (committed ? oldLabels : newLabels)[navBranch()], "course label contradicts setup");
    const comfort = choices.find(c => c.flag && c.flag.final === "comfort");
    if (!relationshipDebtors().some(k => k === "amara" || k === "tomas"))
      expect(comfort.text === (committed ? "Abandon the destination." : "Leave the destination unset.") +
        " Spend the remaining fuel on speed and comfort.", "comfort label invents an existing destination");
    else expect(comfort.text === "Spend the remaining fuel on comfort anyway. Some of them won't thank you for it.",
      "existing debt wording changed");
    expect(gameplayChoiceButtons().some(b => !b.disabled), "no affordable final exit");
  };
  const continueTwice = (before, text, raw, legacy = false) => {
    let adopted;
    for (let i = 0; i < 2; i++) {
      resetRunState(); state.supplies = 1; document.getElementById("choices").children = [];
      expect(resumeGame() && snapshot() === before && html() === text, "Continue changed state/view");
      if (!legacy) expect(readRawSave() === raw, "current saved bytes changed");
      if (i) expect(readRawSave() === adopted, "repeated Continue rewrote adopted save");
      adopted = readRawSave(); checkLabels();
    }
  };
  for (const f of fixtures) {
    try {
      fixture(f);
      if (mode === "route") {
        resetRunState(); display("status");
        if (f.opening === "ration") click("Ration everything, from now.");
        else if (f.opening === "repairs") click("The air and the hull.");
        else {
          click("We need a destination.");
          click(f.planet === "committed" ? "Set course. We go there" : "Not yet. Stabilize");
        }
        const planet = state.flags.planet;
        // Controlled milestone contexts; actual relevant buttons, not a full playthrough.
        display("transmission"); click("Log it, and hold course.");
        expect(state.flags.planet === planet && state.flags.signal === "ignore", "signal invented destination");
        display("act3_reckoning_cut"); click("Briefing. One hour.");
        expect(state.flags.planet === planet && isAlive("jiro"), "recovery changed destination");
        // SUN-DIET-MEMORY-FOLD-01: the doctrine order now opens the final orders directly, with the
        // retired ship_memory_payoff text as the preamble.
        display("sun_payoff"); click("Say nothing about it, either way.");
        expect(state.scene === "final_choice" && state.flags.sun_doctrine === "silent", "doctrine order did not open the final orders");
        expect(state.flags.planet === planet && state.flags.priority === f.opening, "route lost original choice");
        checkLabels(); continueTwice(snapshot(), html(), readRawSave());
      } else if (mode === "matrix") {
        state.scene = "final_choice"; const before = snapshot(); display("final_choice");
        // SUN-TURN-BACK-01 (L-066): the turn order is left out of the rows, so they still prove that nothing else moved.
        // SUN-ENDINGS-EARNED-01: so is the form, the last choice, which is no order.
        const list = scenes.final_choice.choices, turnAt = list.findIndex(c => c.flag && c.flag.final === "turn"), formAt = list.findIndex(c => c.next === "reckon_summary");
        expect(formAt === list.length - 1 && !list[formAt].flag && !list[formAt].effects, "the form is not a free look, after the orders");
        expect(turnAt > 0 && scenes.final_choice.choices[turnAt].next === "turn_count", "final orders lost the turn for Earth");
        const choices = list.filter((c, i) => i !== turnAt && i !== formAt).map(({ reply, ...c }) => // SUN-LAST-SUPPER-01: an answer to an order is words only
         
          ["hold", "comfort"].includes(c.flag.final) ? { ...c, text: "<destination label>" } : c).map(c =>
          ROUTE_ENTRY[c.flag.final] === c.next ? { ...c, next: "ending_check" } : c);
        rows.push([f, before, html(), choices, gameplayChoiceButtons().filter((b, i) => i !== turnAt && i !== formAt).map(b => b.disabled),
          resolveSceneImage("final_choice", scenes.final_choice)]);
        expect(snapshot() === before, "render wrote state");
        checkLabels();
      } else if (mode === "outcome") {
        display("final_choice");
        const originalPlanet = state.flags.planet;
        const choice = scenes.final_choice.choices.find(c => c.flag && c.flag.final === f.pick);
        expect(choice, "missing existing final action");
        click(choice.text);
        if (state.scene === "patch_fails") {
          expect(f.pick === "hold", "non-course action entered patch");
          click(f.abort ? "Stop the turn." : "Hold the turn.");
          if (f.abort) {
            expect(state.scene === "final_choice" && state.flags.planet === originalPlanet,
              "aborted burn lost destination history");
            try { checkLabels(); }
            catch (error) { errors.push(JSON.stringify(f) + ": " + error.message); }
            click("Keep them alive one day at a time.");
          }
        }
        if (state.scene === "order_out") makeChoice(scenes.order_out.choices[0]); // SUN-LAST-ORDER-01
        if (/^last_/.test(state.scene)) click(scenes[state.scene].choices[0].text); // SUN-ENDINGS-EARNED-01
        expect(state.scene === "ending_check" && state.flags.planet === originalPlanet,
          "destination outcome changed early commitment");
        rows.push([f, snapshot(), document.getElementById("ending-title").textContent,
          document.getElementById("ending-text").textContent, whatRemainsFacts()]);
        expect(rows.at(-1)[2], "final action failed to reach ending");
      } else if (mode === "save") {
        state.romance.lena = state.romance.vess = state.romance.amara_tomas = true;
        state.flags.vess_intimate = true; state.flags.pregnancy_risk = "unknown";
        state.promises.sela = "made"; state.memories = ["Preserve destination and private history."];
        if (f.aborted) {
          display("final_choice"); click(scenes.final_choice.choices.find(c => c.flag && c.flag.final === "hold").text);
          expect(state.scene === "patch_fails", "save fixture missed patch");
          click("Stop the turn."); expect(state.scene === "final_choice", "save fixture missed return");
        } else display("final_choice");
        checkLabels();
        const before = snapshot(), text = html(), save = snapshotState();
        if (f.legacy) delete save.sceneEntered;
        const raw = JSON.stringify(save), confirm = window.confirm;
        resetRunState(); state.supplies = 1; display("wake");
        expect(saveGame() && JSON.parse(readRawSave()).scene === "wake", "unrelated slot not saved");
        window.confirm = () => true;
        try { expect(importSaveText(raw), "valid destination import rejected"); }
        finally { window.confirm = confirm; }
        continueTwice(before, text, raw, f.legacy);
      }
    } catch (error) { errors.push(JSON.stringify(f) + ": " + error.message); }
  }
  return { count: fixtures.length, errors, rows };
}

const run = (runtime, fixtures, mode) => runtime.evaluate("(" + exerciseDestination.toString() +
  ")(" + JSON.stringify(fixtures) + "," + JSON.stringify(mode) + ")", 30_000);
const fingerprint = result => ({ ...result,
  fingerprint: createHash("sha256").update(JSON.stringify(result.rows)).digest("hex") });
export const destinationMatrix = runtime => fingerprint(run(runtime, destinationFixtures, "matrix"));
const outcomeFixtures = planets.flatMap(planet => ["jiro", "mira", "rough"].flatMap(nav =>
  memories.flatMap(memory => ["hold", "comfort", "transmission", "endure"]
    .map(pick => ({ planet, nav, memory, budget: "rich", pick })))));
outcomeFixtures.push(...planets.flatMap(planet => ["jiro", "mira", "rough"].flatMap(nav =>
  ["jury_rig", "open_wound"].map(memory =>
    ({ planet, nav, memory, budget: "rich", pick: "hold", abort: true })))));
export const destinationOutcomes = runtime => fingerprint(run(runtime, outcomeFixtures, "outcome"));

export function destinationChecks(runtime) {
  const matrix = destinationMatrix(runtime), outcomes = destinationOutcomes(runtime);
  const errors = [...matrix.errors, ...outcomes.errors];
  if (matrix.fingerprint !== BASELINE_MATRIX) errors.push("Destination mechanics/setup/image differ from predecessor");
  if (outcomes.fingerprint !== BASELINE_OUTCOMES) errors.push("Destination outcomes differ from predecessor");
  const routes = [
    { opening: "ration", planet: "unset" }, { opening: "repairs", planet: "unset" },
    { opening: "planet", planet: "deferred" }, { opening: "planet", planet: "committed" }
  ].map(f => ({ ...f, nav: "jiro", memory: "quiet", budget: "rich" }));
  const saves = planets.flatMap(planet => navs.flatMap(nav =>
    [false, true].flatMap(aborted => [false, true].map(legacy =>
      ({ planet, nav, memory: "open_wound", budget: "rich", aborted, legacy })))));
  for (const [mode, fixtures] of [["route", routes], ["save", saves]])
    errors.push(...run(runtime, fixtures, mode).errors.map(e => mode + ": " + e));
  return errors;
}
