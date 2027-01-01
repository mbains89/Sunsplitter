// What Remains and final orders: the What Remains selector and surface, the dead-holder Tomas
// promise, and the final-order consequence in every ending family.
// Moved out of scripts/verify.mjs unchanged; verify.mjs imports and runs every check here.

export function whatRemainsChecks(runtime) {
  const errors = [];
  const fixture = runtime.evaluate(`(() => {
    resetRunState();
    state.ideology.future = 12;
    state.flags.vault_sacrifice = "future";
    state.crisisPath = "custody";
    state.flags.custody_answer = "severed";
    kill("rourke", "died with company");
    state.promises.amara = "made";
    state.promises.mira = "kept";
    state.romance.mira = true;
    const facts = whatRemainsFacts();
    resolveEnding();
    const endingText = document.getElementById("ending-text").textContent;
    showWhatRemains();
    return {
      facts,
      endingText,
      surfaceText: document.getElementById("what-remains-text").textContent,
      surfaceVisible: !document.getElementById("what-remains-screen").classList.contains("hidden"),
      endingHidden: document.getElementById("ending-screen").classList.contains("hidden")
    };
  })()`);
  const facts = [...fixture.facts];
  if (facts.length !== 5) errors.push(`primary fixture returned ${facts.length} facts, expected 5`);
  const expected = [
    "Most of your orders were for the future.",
    "Rourke died with you beside him.",
    "When there was only power for the vault or the people, the vault got it, and the people were cold; when the ship overheated, Mira cut the melted junction by hand, and the cold of it hurt her for good.",
    "The ship asked to go back to the founders' rules, and you said no; whoever is alive decides.",
    "You had a romance with Mira; she was alive when the run ended."
  ];
  expected.forEach((line, index) => {
    if (facts[index] !== line) errors.push(`primary fixture fact[${index}] mismatch: ${JSON.stringify(facts[index])}`);
  });
  if (facts.some(line => /could have|should have|you failed|completion|%/i.test(line))) {
    errors.push("primary fixture contains prohibited counterfactual/evaluative language");
  }
  if (facts.some(line => /service-pocket test/i.test(line))) {
    errors.push("primary fixture surfaced Amara's untested made promise");
  }
  if (fixture.endingText.includes(expected[0])) errors.push("What Remains fact still injected into ending prose");
  if (fixture.surfaceText !== facts.join("\n\n")) errors.push("separate What Remains surface text does not match selector output");
  if (!fixture.surfaceVisible || !fixture.endingHidden) errors.push("What Remains did not render as a separate screen");

  const deathCases = [
    ["rourke", "died with company", "Rourke died with you beside him"],
    ["rourke", "ordered to stop treatment", "Rourke died after you had the treatment stopped"],
    ["rourke", "attempted rescue, still died", "Rourke died while you were trying to save him"],
    ["rourke", "died in silence while orders waited", "Rourke died while everybody waited for you to say something"],
    ["rourke", "died while command was taken", "Rourke died while you gave your first orders"],
    ["amara", "vented with the lower ring", "Amara died when the lower ring was opened to space"],
    ["sela", "vented at twenty", "Sela died when the lower ring was opened to space; she was twenty"],
    ["lena", "resources diverted to the vault", "Lena died after the power for her treatment went to the vault"],
    ["lena", "kept working until the clock ran out", "Lena died finishing her watch, after you kept the packs and the power for something else"],
    ["tomas", "refused the order and paid for it", "Tomas died after refusing the order"],
    ["tomas", "went back for the living and did not return", "Tomas died saving the annex, when his air ran out"],
    ["elias", "held the line", "Elias died holding a door, after you had it sealed"],
    ["mira", "would not leave the board", "Mira died after refusing to leave the board"],
    ["mira", "finished the repair", "Mira finished the repair and died"],
    ["jiro", "lost the shared medical line to Lena", "Jiro died when the one medical line went to Lena"],
    ["jiro", "vented breathing in the service pocket", "Jiro died when you opened the end of the service run to space"]
  ];
  for (const [key, cause, line] of deathCases) {
    const actual = runtime.evaluate(`whatRemainsDeathClause(${JSON.stringify(key)}, ${JSON.stringify(cause)})`);
    if (actual !== line) errors.push(`death copy mismatch for ${key}/${cause}: ${JSON.stringify(actual)}`);
  }

  const six = runtime.evaluate(`(() => {
    resetRunState();
    state.flags.vault_sacrifice = "living";
    state.crisisPath = "breath";
    state.flags.breath_answer = "garden";
    kill("rourke", "died with company");
    kill("lena", "kept working until the clock ran out");
    kill("elias", "held the line");
    kill("mira", "vented breathing in the service pocket");
    state.promises.amara = "broken";
    state.promises.tomas = "kept";
    state.romance.sela = true;
    return whatRemainsFacts();
  })()`);
  if (six.length !== 6) errors.push(`six-line fixture returned ${six.length} facts, expected 6`);
  if (!six[1]?.includes("Rourke died with you beside him") || !six[2]?.includes("Mira died when you opened the end of the service run to space")) {
    errors.push("six-line fixture did not preserve all deaths across two ordered lines");
  }
  // SUN-PROMISE-DEATH-ONCE-01: the death line above carries the death, so the promise line drops it.
  if (six[4] !== "You promised Amara that the vent would stay shut, and it didn't.") {
    errors.push("death-causing promise did not win the promise slot, or restated the death");
  }

  // SUN-TOMAS-PROMISE-LINE-01: a crisis keep follows a pre-crisis make (bond_tomas marks Tomas); an
  // Off-Shift vow (no mark) is kept by fiat and never reads as a crisis result on either path.
  const tomasCrisisGate = runtime.evaluate(`(() => {
    const run = (path, answer, made) => {
      resetRunState();
      if (made) mark("tomas", "bonded");
      state.promises.tomas = "kept";
      state.crisisPath = path;
      state.flags[path === "breath" ? "breath_answer" : "custody_answer"] = answer;
      return whatRemainsFacts();
    };
    const breathFacts = run("breath", "garden", true);
    const afterBreath = state.promises.tomas;
    const custodyFacts = run("custody", "shared", true);
    const afterCustody = state.promises.tomas;
    const vowFacts = run("custody", "possession", false).concat(run("breath", "trunks", false));
    return { breathFacts, custodyFacts, vowFacts, afterBreath, afterCustody };
  })()`);
  const tomasKept = "You promised Tomas that the living would come first, and they did.";
  if (tomasCrisisGate.breathFacts.some(line => /custody test/i.test(line)) || !tomasCrisisGate.breathFacts.includes(tomasKept)) {
    errors.push("Tomas kept-promise reflection wrong on the Breath crisis path");
  }
  if (!tomasCrisisGate.custodyFacts.includes(tomasKept)) {
    errors.push("Tomas kept-promise reflection missing on the Custody crisis path");
  }
  if (tomasCrisisGate.vowFacts.some(line => /promised to Tomas|custody test/i.test(line))) {
    errors.push("an Off-Shift vow surfaced as a crisis result in What Remains");
  }
  if (tomasCrisisGate.afterBreath !== "kept" || tomasCrisisGate.afterCustody !== "kept") {
    errors.push("What Remains Tomas path gate mutated promise lifecycle state");
  }

  const survival = runtime.evaluate(`(() => {
    resetRunState();
    state.flags.vault_sacrifice = "split";
    state.crisisPath = "breath";
    state.flags.breath_answer = "racks";
    kill("rourke", "died in silence while orders waited");
    return whatRemainsFacts();
  })()`);
  if (survival.length !== 3) errors.push(`full-survival-after-Rourke fixture returned ${survival.length} facts, expected 3`);
  if (survival.filter(line => / died|did not return/.test(line)).length !== 1) {
    errors.push("full-survival-after-Rourke fixture invented an additional death");
  }

  const mixed = runtime.evaluate(`(() => {
    resetRunState();
    state.flags.vault_sacrifice = "split";
    state.crisisPath = "custody";
    state.flags.custody_answer = "thawed";
    kill("rourke", "died with company");
    state.romance.lena = true;
    state.romance.mira = true;
    kill("mira", "finished the repair");
    return whatRemainsFacts();
  })()`);
  const mixedRelational = mixed[mixed.length - 1];
  if (mixedRelational !== "You had romances with Lena and Mira; Lena was alive at the ending, and Mira had died.") {
    errors.push(`mixed relational tense mismatch: ${JSON.stringify(mixedRelational)}`);
  }

  const weightTrue = runtime.evaluate(`(() => {
    resetRunState();
    state.ideology.future = 11;
    state.ideology.living = 3;
    state.flags.vault_sacrifice = "split";
    const facts = whatRemainsFacts();
    const endingShape = ideologyShape();
    return { facts, endingShape };
  })()`);
  if (weightTrue.endingShape !== "split") {
    errors.push(`split vault must still shape endings; got ${JSON.stringify(weightTrue.endingShape)}`);
  }
  if (weightTrue.facts[0] !== "Most of your orders were for the future.") {
    errors.push(`Future-leaning recorded orders still classified as split: ${JSON.stringify(weightTrue.facts[0])}`);
  }

  return errors;
}

export function tomasDeadHolderPromiseChecks(runtime) {
  const errors = [];
  const fixture = runtime.evaluate(`(() => {
    const run = (answer, alive) => {
      resetRunState();
      state.recovered.tomas = true;
      state.crisisPath = "custody";
      state.flags.custody_answer = answer;
      state.flags.custody_roll = true;
      state.promises.tomas = "made";
      if (!alive) kill("tomas", "legacy death before the custody test");
      const memoriesBefore = state.memories.length;
      showScene("custody_after");
      return {
        promise: state.promises.tomas,
        addedMemories: state.memories.slice(memoriesBefore),
        text: document.getElementById("story").textContent,
        facts: whatRemainsFacts()
      };
    };
    return {
      deadPossession: run("possession", false),
      deadShared: run("shared", false),
      livingPossession: run("possession", true),
      livingShared: run("shared", true)
    };
  })()`);

  for (const [label, result] of [["possession", fixture.deadPossession], ["shared", fixture.deadShared]]) {
    if (result.promise !== "made") errors.push(`dead Tomas ${label} path invented promise result ${result.promise}`);
    if (result.addedMemories.length) errors.push(`dead Tomas ${label} path invented promise memory`);
    if (/Tomas reads|Tomas counts/i.test(result.text)) errors.push(`dead Tomas ${label} path emitted present-tense speech`);
    if (result.facts.some(line => /custody test|promised to Tomas|promise to Tomas/i.test(line))) {
      errors.push(`dead Tomas ${label} path surfaced an untested promise in What Remains`);
    }
  }
  if (fixture.livingPossession.promise !== "broken" || fixture.livingPossession.addedMemories.length !== 1) {
    errors.push("living Tomas possession test no longer resolves the authored promise as broken");
  }
  if (fixture.livingShared.promise !== "kept" || fixture.livingShared.addedMemories.length !== 1) {
    errors.push("living Tomas shared-custody test no longer resolves the authored promise as kept");
  }
  return errors;
}

export function finalOrderEndingChecks(runtime) {
  const errors = [];
  const fixture = runtime.evaluate(`(() => {
    const finals = ["hold", "comfort", "transmission", "endure", "turn"];
    return {
      living: Object.fromEntries(finals.map(final => [final, buildLivingShipText([], [], 52, final)])),
      quiet: Object.fromEntries(finals.map(final => [final, buildQuietShipText([], "split", final)])),
      fracture: Object.fromEntries(finals.map(final => [final, buildFractureText("split", "watch", "suppress", [], [], [], final)]))
    };
  })()`);

  const needles = { // SUN-ENDING-SHAPE-01: said in the game's voice
    hold: "You set a course for the planet, but you won't land there.",
    comfort: "a second blanket each",
    transmission: "one last message into the dark",
    endure: "get up tomorrow, and then to do it again",
    turn: "turned around for Earth"
  };
  for (const [ending, variants] of Object.entries(fixture)) {
    if (new Set(Object.values(variants)).size !== 5) {
      errors.push(`${ending} ending does not distinguish all five final orders`);
    }
    for (const [final, needle] of Object.entries(needles)) {
      if (!variants[final].includes(needle)) {
        errors.push(`${ending} ending omits ${final} final-order consequence`);
      }
    }
  }
  return errors;
}
