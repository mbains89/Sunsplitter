import assert from "node:assert/strict";

// SUN-V035-PLAYTEST-PREGNANCY-LENA-01: wording only, no reproductive mechanics.
export function pregnancyLenaChecks(runtime) {
  const errors = [];
  const check = (name, code) => {
    try {
      assert.equal(runtime.evaluate(`(() => {
        const expect = (ok, message) => { if (!ok) throw new Error(message); };
        const participant = "I'm the doctor and I'm the patient", herself = name => name + " is sitting on the exam table"; // SUN-WEAKEST-TEN-01: whoever it is about is in the room
        const generic = "If you've been with anyone, we need to talk about the medical reality.";
        const snapshot = () => JSON.stringify(state);
        const display = (id, opts) => { document.getElementById("choices").children = []; showScene(id, opts); };
        const html = () => document.getElementById("story").innerHTML;
        const click = label => {
          const b = gameplayChoiceButtons().find(b => b.innerHTML.includes(label));
          expect(b && !b.disabled, state.scene + ": unavailable " + label);
          document.getElementById("choices").children = []; b.onclick();
        };
        ${code}
        return true;
      })()`, 30_000), true);
    } catch (error) { errors.push(`Pregnancy Lena ${name}: ${error.message}`); }
  };

  check("actual consent versus held-only/declined medical arrivals", `
    for (const choice of ["It isn't pity", "Hold her hand, and only that", "Say that she's frightened"]) {
      localStorage.clear(); resetRunState(); display("lena_dying");
      click("Keep hold of her hand"); click(choice);
      const joined = choice === "It isn't pity";
      if (joined) click("Don't say anything.");
      expect(!!state.romance.lena === joined, "Lena participation did not follow actual choice");
      // Admit a late recovery context; the other-partner control legitimately
      // offers medical without inventing a Lena encounter.
      Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
      if (!joined) state.romance.amara = true;
      state.memories = []; display("act3_spine_next"); click("No more visits.");
      expect(state.scene === "pregnancy_check", "medical route lost");
      expect(html().includes(joined ? participant : herself("Amara")), "opening ignores actual participation");
      expect(!html().includes(joined ? "exam table" : participant) && !html().includes(generic), "wrong opening also rendered");
      expect(state.flags.pregnancy_risk === undefined, "render invented an outcome");
      expect(gameplayChoiceButtons().length === 4, "medical choices changed");
    }
  `);

  check("participation is not inferred from others, pursuit, marks or a dying clock", `
    resetRunState(); const originalGeneric = scenes.pregnancy_check.text;
    expect(originalGeneric.includes(generic), "generic opening removed");
    for (const joined of [false, true])
    for (const other of ["none", "mira", "amara", "sela", "vess_offer", "vess_hour", "group"])
    for (const life of ["healthy", "dying", "dead"]) {
      resetRunState(); state.romance.lena = joined;
      state.affinity.lena = state.trust.lena = 100; state.pursuit.lena = true;
      state.promises.lena = "made"; mark("lena", "held_only"); mark("lena", "dying_held");
      Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
      if (["mira", "amara", "sela"].includes(other)) state.romance[other] = true;
      if (other.startsWith("vess")) state.romance.vess = true;
      if (other === "vess_hour") state.flags.vess_intimate = true;
      if (other === "group") state.romance.amara_tomas = true;
      if (life === "dying") state.dying.lena = "kept working until the clock ran out";
      if (life === "dead") kill("lena", "pregnancy fixture");
      state.memories = []; display("pregnancy_check");
      const before = snapshot(), text = scenes.pregnancy_check.text;
      if (life === "dead") {
        expect(text.startsWith("There's nobody left in medical") && !text.includes(participant) &&
          !text.includes(generic), "unavailable Lena speaks");
        expect(JSON.stringify(scenes.pregnancy_check.choices) === JSON.stringify([
          { text: "Move on.", next: "tomas_break" }
        ]), "dead-Lena exit changed");
        expect(resolveSceneImage("pregnancy_check", scenes.pregnancy_check) === "images/corridor_pressure_3.jpg", "dead portrait returned");
      } else {
        const who = { mira: "Mira", amara: "Amara", sela: "Sela", vess_hour: "Vess", group: "Amara" }[other];
        expect(joined ? text.includes(participant) && !text.includes("exam table") : who ? text.includes(herself(who)) && !text.includes(participant) : text === originalGeneric, "participation inferred from wrong facts");
        for (const fact of ["unplanned pregnancy", "prevention after the fact", "termination", "carried to term"]) expect(text.includes(fact), "not told: " + fact);
        expect(resolveSceneImage("pregnancy_check", scenes.pregnancy_check) === "images/lena.jpg", "existing living image changed");
      }
      expect(snapshot() === before, "render wrote state");
    }
  `);

  check("all four original payments, outcomes, exits and post-choice restores", `
    for (const joined of [false, true]) for (const tomas of ["alive", "missing", "dead"])
    for (let pick = 0; pick < 4; pick++) {
      localStorage.clear(); resetRunState(); state.romance.lena = joined;
      state.integrity = state.cohesion = state.supplies = state.embryos = 40;
      state.trust.lena = 40; state.recovered.tomas = tomas !== "missing";
      if (tomas === "dead") kill("tomas", "medical exit fixture");
      // Already warned context isolates the medical transaction from the
      // unchanged first Tomas-warning entry effect.
      mark("tomas", "warned"); display("pregnancy_check");
      const next = tomas === "alive" ? "tomas_break" : "act3_lethal_elias_order";
      const table = joined ? { chart_who: "lena" } : {}; // who sat there, so that it is still her later on
      const expectedChoices = [
        { text: "\\"I'd want it. Let's be ready for either.\\"", next, effects: { cohesion: -2, supplies: -6, embryos: -3 }, flag: { pregnancy_risk: true, ...table }, requires: { supplies: { min: 12 }, trust: { lena: 40 } }, lean: { living: 3 } },
        { text: "\\"I don't want it. Not out here.\\"", next, effects: { supplies: -3, cohesion: 1 }, flag: { pregnancy_risk: false, ...table } },
        { text: joined ? "\\"Ask me when you're off duty.\\"" : "\\"That's private. We'll talk without a doctor.\\"", next, effects: { cohesion: -5, integrity: -1 }, flag: { pregnancy_risk: "unknown", ...table } },
        { text: "Say nothing. You don't know.", next, flag: { pregnancy_risk: "unknown", ...table } }
      ];
      expect(JSON.stringify(scenes.pregnancy_check.choices.map(({ reply, ...choice }) => choice)) === JSON.stringify(expectedChoices), "medical descriptor changed");
      const c = expectedChoices[pick], expected = JSON.parse(snapshot());
      expected.scene = next;
      for (const [k, v] of Object.entries(c.effects || {})) expected[k] += v;
      Object.assign(expected.flags, c.flag);
      if (c.lean) expected.ideology.living += 3;
      click(escapeHtml(c.text));
      expect(snapshot() === JSON.stringify(expected), "medical choice changed more than original delta");
      const raw = readRawSave();
      for (let repeat = 0; repeat < 2; repeat++) {
        resetRunState(); state.supplies = 1; document.getElementById("choices").children = [];
        expect(resumeGame() && snapshot() === JSON.stringify(expected) && readRawSave() === raw, "post-choice Continue replayed payment/history");
      }
    }
  `);

  check("dead Lena exits without medical payments or outcomes", `
    for (const joined of [false, true]) for (const tomas of ["alive", "missing", "dead"]) {
      resetRunState(); state.romance.lena = joined; kill("lena", "empty medical fixture");
      state.recovered.tomas = tomas !== "missing";
      if (tomas === "dead") kill("tomas", "empty medical exit fixture");
      mark("tomas", "warned"); display("pregnancy_check");
      const expected = JSON.parse(snapshot());
      expected.scene = tomas === "alive" ? "tomas_break" : "act3_lethal_elias_order";
      expect(gameplayChoiceButtons().length === 1, "dead Lena offers medical decisions");
      click("Move on.");
      expect(snapshot() === JSON.stringify(expected), "empty medical wrote a payment or outcome");
    }
  `);

  check("affordability and the zero-resource exit do not depend on participation", `
    for (const joined of [false, true]) for (const supplies of [0, 2, 3, 11, 12])
    for (const trust of [39, 40]) {
      resetRunState(); state.romance.lena = joined; state.supplies = supplies; state.trust.lena = trust;
      display("pregnancy_check"); const b = gameplayChoiceButtons();
      expect(b[0].disabled === (supplies < 12 || trust < 40), "preparation gate changed");
      expect(b[1].disabled === (supplies < 3) && !b[3].disabled, "prevention/floor gate changed");
    }
    for (const joined of [false, true]) {
      resetRunState(); state.romance.lena = joined;
      state.integrity = state.cohesion = state.supplies = state.embryos = 0;
      display("pregnancy_check");
      expect(gameplayChoiceButtons().filter(b => !b.disabled).length === 1, "zero-resource exit changed");
      click("Say nothing. You don't know.");
      expect(state.flags.pregnancy_risk === "unknown" && state.scene === "act3_lethal_elias_order", "floor did not advance unchanged");
    }
  `);

  check("current and marker-less medical imports preserve all recorded history", `
    const confirm = window.confirm; window.confirm = () => true;
    try {
      for (const joined of [false, true]) for (const life of ["healthy", "dying", "dead"])
      for (const risk of [undefined, false, true, "unknown"]) for (const legacy of [false, true]) {
        localStorage.clear(); resetRunState(); state.romance.lena = joined;
        state.romance.amara = state.romance.vess = true; state.flags.vess_intimate = true;
        state.romance.amara_tomas = true; state.pursuit.amara = true;
        Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
        if (life === "dying") state.dying.lena = "kept working until the clock ran out";
        if (life === "dead") kill("lena", "saved medical absence");
        if (risk !== undefined) state.flags.pregnancy_risk = risk;
        state.memories = ["Keep the imported history."]; display("pregnancy_check");
        const before = snapshot(), text = html(), choices = JSON.stringify(scenes.pregnancy_check.choices);
        const save = snapshotState(); if (legacy) delete save.sceneEntered;
        const raw = JSON.stringify(save); expect(importSaveText(raw), "valid medical import rejected");
        let adopted;
        for (let repeat = 0; repeat < 2; repeat++) {
          resetRunState(); state.supplies = 1; document.getElementById("choices").children = [];
          expect(resumeGame() && snapshot() === before && html() === text &&
            JSON.stringify(scenes.pregnancy_check.choices) === choices, "medical resume altered history/view");
          if (!legacy) expect(readRawSave() === raw, "current imported bytes changed");
          if (repeat) expect(readRawSave() === adopted, "repeat Continue rewrote slot");
          adopted = readRawSave();
        }
      }
    } finally { window.confirm = confirm; }
  `);
  return errors;
}
