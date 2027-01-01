// SUN-V035-PLAYTEST-DESTINATION-01: the last orders say truly whether the ship has a destination, nobody is left without
// an order they can afford, every order reaches its ending with the course as it was, and Continue brings back the same screen.
const planets = ["unset", "deferred", "committed"];
const navs = ["jiro", "mira", "rough", "jiro_dead", "jiro_missing", "jiro_debt", "mira_debt", "dead"];
const memories = ["quiet", "proper_seal", "jury_rig", "open_wound"];
const destinationFixtures = planets.flatMap(planet => navs.flatMap(nav =>
  memories.flatMap(memory => ["rich", "exact", "low_integrity", "low_supplies", "zero"]
    .map(budget => ({ planet, nav, memory, budget })))));

function exerciseDestination(fixtures, mode) {
  const errors = [];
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
    if (["mira", "rough", "mira_debt"].includes(f.nav)) state.trust.jiro = 0; // SUN-OPINIONS-01: wary of you, so he won't fly it
    if (f.nav === "rough") state.trust.mira = 0;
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
    if (isAlive("jiro") && !isWary("jiro") && !debt.includes("jiro")) return "jiro";
    if (isAlive("mira") && !isWary("mira") && !debt.includes("mira")) return "mira";
    return "rough";
  };
  const checkLabels = () => {
    const committed = state.flags.planet === "committed", choices = scenes.final_choice.choices;
    expect(html().includes("You still have no destination.") === !committed, "setup lost destination truth");
    expect(html().includes("The course is still locked on the rogue planet.") === committed,
      "setup lost committed-course truth");
    // SUN-DIET-MEMORY-FOLD-01: the folded ship_memory_payoff text opens the first arrival only; the
    // aborted-burn return has already collected those debts.
    expect(html().includes("There is one order left to give, and it settles where the ship goes.") === (state.flags.patch !== "aborted"),
      "memory preamble printed on the wrong arrival");
    // SUN-RECAP-HONESTY-01: from 0.25 the run has met the B-four breach, and the preamble says so.
    const memoryLines = { proper_seal: "Deck 4's proper seal still holds.", jury_rig: "Deck 4's thin patch has already let go once, at B-four.",
      open_wound: "Deck 4 has already opened once, along the seam that was never finished." };
    const memoryLine = memoryLines[state.flags.ship_memory] || "Nothing on Deck 4 is complaining, for once.";
    // SUN-SHORT-HUBS-01: the order itself names Deck 4 only when a turn would try it; the form's look back always does.
    expect(lastOrderLooksBack().includes(memoryLine), "the look back lost the Deck 4 state");
    const atRisk = { jury_rig: "Deck 4's thin patch has already let go once. A hard turn would ask it to hold again.",
      open_wound: "Deck 4 was never sealed. A long burn will find the soft place." };
    for (const [memory, line] of Object.entries(atRisk)) expect(html().includes(line) === (state.flags.patch !== "aborted" && state.flags.ship_memory === memory),
      "the last order lost the Deck 4 warning");
    const hold = choices.find(c => c.flag && c.flag.final === "hold");
    const oldLabels = {
      jiro: "Keep going to the planet.",
      mira: "Keep going to the planet. Mira can nurse the drive.",
      rough: "Keep going to the planet anyway. You're short of hands, and it'll be rough."
    };
    const newLabels = {
      jiro: "Set a course for the planet.",
      mira: "Set a course for the planet. Mira can nurse the drive.",
      rough: "Set a course for the planet anyway. You're short of hands, and it'll be rough."
    };
    // SUN-FINAL-HOLD-ONCE-01 (Manraj 2026-11-05, option A): an aborted hard burn closes Hold.
    if (state.flags.patch === "aborted") expect(!hold, "aborted hard burn re-offered Hold");
    else expect(hold.text === (committed ? oldLabels : newLabels)[navBranch()] + (landfallObstacle(holdOrder().cost) ? " You can't land there." : ""), "course label contradicts setup");
    const comfort = choices.find(c => c.flag && c.flag.final === "comfort");
    // SUN-LAST-ORDERS-OPEN-01: with too little fuel for that, the last of it is burned.
    const wary = relationshipDebtors().some(k => k === "amara" || k === "tomas");
    if (state.supplies < (wary ? 18 : 15))
      expect(comfort.text === (committed ? "Give up on the planet. " : "") + "Burn the last of the fuel, and be warm while it lasts." + (wary ? " Some won't thank you." : ""),
        "the last of the fuel: wrong label");
    else if (!wary)
      expect(comfort.text === (committed ? "Give up on the planet." : "Don't go anywhere.") +
        " Use the fuel to live well.", "comfort label invents an existing destination");
    else expect(comfort.text === "Use the fuel to live well anyway. Some won't thank you.",
      "existing debt wording changed");
    expect(choices.filter(c => c.flag && c.flag.final && choiceIsOpen(c)).length > 1, "fewer than two last orders open");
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
        if (f.opening === "ration") click("Ration the food first.");
        else if (f.opening === "repairs") click("Mend the ship first");
        else {
          click("Find us somewhere to go first.");
          click(f.planet === "committed" ? "Set course for it." : "Not yet. Mend");
        }
        const planet = state.flags.planet;
        // Controlled milestone contexts; actual relevant buttons, not a full playthrough.
        display("transmission"); click(state.flags.planet === "committed" ? "Don't go. Stay on course." : "Don't go. Keep the fuel.");
        expect(state.flags.planet === planet && state.flags.signal === "ignore", "signal invented destination");
        display("act3_reckoning_cut"); click("In an hour.");
        expect(state.flags.planet === planet && isAlive("jiro"), "recovery changed destination");
        // SUN-DIET-MEMORY-FOLD-01: the doctrine order now opens the final orders directly, with the
        // retired ship_memory_payoff text as the preamble.
        display("sun_payoff"); click("hide a thing from my own crew.");
        expect(state.scene === "final_choice" && state.flags.sun_doctrine === "silent", "doctrine order did not open the final orders");
        expect(state.flags.planet === planet && state.flags.priority === f.opening, "route lost original choice");
        checkLabels(); continueTwice(snapshot(), html(), readRawSave());
      } else if (mode === "matrix") {
        state.scene = "final_choice"; const before = snapshot(); display("final_choice");
        // The turn for Earth is one of the orders (L-066); the form is the last choice, and no order.
        const list = scenes.final_choice.choices, turnAt = list.findIndex(c => c.flag && c.flag.final === "turn"), formAt = list.findIndex(c => c.next === "reckon_summary");
        expect(formAt === list.length - 1 && !list[formAt].flag && !list[formAt].effects, "the form is not a free look, after the orders");
        expect(turnAt > 0 && scenes.final_choice.choices[turnAt].next === "turn_count", "final orders lost the turn for Earth");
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
          click(f.abort ? "Stop the turn." : "Finish the turn.");
          if (f.abort) {
            expect(state.scene === "final_choice" && state.flags.planet === originalPlanet,
              "aborted burn lost destination history");
            try { checkLabels(); }
            catch (error) { errors.push(JSON.stringify(f) + ": " + error.message); }
            click("Keep them alive, a day at a time.");
          }
        }
        if (state.scene === "order_out") makeChoice(scenes.order_out.choices[0]); // SUN-LAST-ORDER-01
        if (/^last_/.test(state.scene)) click(scenes[state.scene].choices[0].text); // SUN-ENDINGS-EARNED-01
        expect(state.scene === "ending_check" && state.flags.planet === originalPlanet,
          "destination outcome changed early commitment");
        expect(document.getElementById("ending-title").textContent && document.getElementById("ending-text").textContent, "final action failed to reach ending");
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
  return errors;
}

const run = (runtime, fixtures, mode) => runtime.evaluate("(" + exerciseDestination.toString() +
  ")(" + JSON.stringify(fixtures) + "," + JSON.stringify(mode) + ")", 30_000);
const outcomeFixtures = planets.flatMap(planet => ["jiro", "mira", "rough"].flatMap(nav =>
  memories.flatMap(memory => ["hold", "comfort", "transmission", "endure"]
    .map(pick => ({ planet, nav, memory, budget: "rich", pick })))));
outcomeFixtures.push(...planets.flatMap(planet => ["jiro", "mira", "rough"].flatMap(nav =>
  ["jury_rig", "open_wound"].map(memory =>
    ({ planet, nav, memory, budget: "rich", pick: "hold", abort: true })))));

export function destinationChecks(runtime) {
  const errors = [];
  const routes = [
    { opening: "ration", planet: "unset" }, { opening: "repairs", planet: "unset" },
    { opening: "planet", planet: "deferred" }, { opening: "planet", planet: "committed" }
  ].map(f => ({ ...f, nav: "jiro", memory: "quiet", budget: "rich" }));
  const saves = planets.flatMap(planet => navs.flatMap(nav =>
    [false, true].flatMap(aborted => [false, true].map(legacy =>
      ({ planet, nav, memory: "open_wound", budget: "rich", aborted, legacy })))));
  for (const [mode, fixtures] of [["matrix", destinationFixtures], ["outcome", outcomeFixtures], ["route", routes], ["save", saves]])
    errors.push(...run(runtime, fixtures, mode).map(e => mode + ": " + e));
  return errors;
}
