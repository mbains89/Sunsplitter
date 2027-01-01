import assert from "node:assert/strict";

// SUN-V035-PLAYTEST-EPILOGUE-01. Controlled saved contexts, not a full playtest.
export function epilogueChecks(runtime) {
  const errors = [];
  const check = (name, source) => {
    try {
      assert.equal(runtime.evaluate(`(() => {
        const expect = (ok, message) => { if (!ok) throw new Error(message); };
        const display = (id, opts) => { document.getElementById("choices").children = []; showScene(id, opts); };
        const html = () => document.getElementById("story").innerHTML;
        const click = label => {
          const b = gameplayChoiceButtons().find(b => b.innerHTML.includes(label));
          expect(b && !b.disabled, state.scene + ": unavailable " + label);
          document.getElementById("choices").children = []; b.onclick();
        };
        const group = "Tomas hands you your bowl, and he can't look at you." /* SUN-ROMANCES-01: the morning after, as each of them has it */;
        const intimate = "Vess says good morning to you over the ship's channel.";
        const accepted = "Vess passes you the salt before you've looked for it.";
        const snapshot = () => JSON.stringify(state);
        ${source}
        return true;
      })()`, 30_000), true);
    } catch (error) { errors.push(`Epilogue ${name}: ${error.message}`); }
  };

  check("the hour before the night watch names Vess only while she is aboard, alive and with you", `
    const names = f => {
      localStorage.clear(); resetRunState();
      state.recovered.tomas = state.recovered.jiro = state.recovered.vess = true;
      state.flags.ship_interrupt_fired = true; state.romance.lena = state.romance.vess = true;
      f(); display("pursuit_window");
      return html().includes("Vess") || scenes.pursuit_window.choices.some(c => /vess/i.test(c.next + c.text));
    };
    expect(names(() => {}), "Vess missing from her own night watch");
    expect(!names(() => kill("vess", "fixture")), "dead Vess has the night watch");
    expect(!names(() => { state.recovered.vess = false; }), "Vess has the night watch before she was found");
    expect(!names(() => { state.romance.vess = false; }), "Vess is a partner who never was one");
  `);

  check("first exit and later return reflect actual completed encounters", `
    localStorage.clear(); resetRunState();
    // Completed early relationships; advance later encounters using real buttons.
    state.romance.lena = state.romance.amara = true;
    state.flags.hydro = "full"; state.flags.ship_interrupt_fired = true;
    state.supplies = 60; state.cohesion = 40;
    display("debt_notice");
    expect(html().includes("says Lena") && html().includes("says Amara"), "early recap lost");
    expect(!html().includes(group) && !html().includes("Vess"), "future encounter invented");
    click("Don't explain yourself.");
    expect(state.scene === "act2_tether_sighting", "early onward route changed");
    // Admit the recovered-Tomas/Jiro context; exercise Vess's actual boarding.
    state.recovered.tomas = state.recovered.jiro = true;
    display("vess_boarding");
    for (const label of ["Get Vess through the collar", "Accept the offer",
      "Let her send them", "Let the hour end", "Go in to the growing bay",
      "Say yes, out loud", "Get dressed, and go", "Go down to Amara in the bay", "Half a cycle, with your name",
      "Walk out of there with her"]) click(label);
    for (let i = 0; i < 12 && state.scene !== "debt_notice"; i++) {
      const b = gameplayChoiceButtons().find(b => !b.disabled);
      expect(b, "promise return has no exit");
      document.getElementById("choices").children = []; b.onclick();
    }
    expect(state.scene === "debt_notice", "later return did not close private hours");
    expect(state.romance.vess && state.flags.vess_intimate && state.romance.amara_tomas &&
      state.pursuit.amara, "encounter facts not committed");
    expect(html().includes(group) && html().includes(intimate), "completed partners missing from later recap");
    expect(state.supplies === 58 && state.cohesion === 44, "original encounter payments changed");
    const before = snapshot(), raw = readRawSave(), choices = JSON.stringify(scenes.debt_notice.choices);
    for (let i = 0; i < 2; i++) {
      display("debt_notice", { skipOnEnter: true });
      expect(snapshot() === before && JSON.stringify(scenes.debt_notice.choices) === choices, "recap replayed a reward or rewrote choices");
      resetRunState(); state.supplies = 1; document.getElementById("choices").children = [];
      expect(resumeGame() && snapshot() === before && readRawSave() === raw, "later Continue did not restore exact slot");
    }
    expect(!scenes.pursuit_window.choices.some(c => c.next === "pursuit_amara"), "used second Amara restored");
    expect(!scenes.intimacy_window.choices.some(c => c.next === "romance_amara_tomas"), "used group restored in private window");
    expect(!scenes.act3_spine_next.choices.some(c => c.next === "romance_amara_tomas"), "used group restored on spine");
    expect(!scenes.vess_offer.choices.some(c => c.next === "vess_transmission"), "used Vess offer restored");
    click("Don't explain yourself.");
    expect(state.scene === "act3_spine_next", "later onward Continue failed");
    const after = JSON.parse(before); after.scene = "act3_spine_next";
    const unsaid = all => { delete all.flags.said_now; delete all.flags.said_back; delete all.flags.living; return JSON.stringify(all); }; // SUN-SMALL-ANSWERS-01: the corridor may remember something; SUN-LIVING-CREW-01: the crew's own stories go a step on
    expect(unsaid(JSON.parse(snapshot())) === unsaid(after), "free onward choice replayed encounter state");
  `);

  check("accepted, declined, group-only and absent cast are distinct", `
    for (const vessState of ["none", "declined", "accepted", "complete"])
    for (const shared of [false, true])
    for (const absent of [null, "vess", "amara", "tomas", "unrecovered_vess", "unrecovered_tomas"]) {
      resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
      state.romance.vess = ["accepted", "complete"].includes(vessState);
      state.flags.vess_intimate = vessState === "complete";
      state.romance.amara_tomas = shared;
      if (vessState === "declined") mark("vess", "declined");
      if (absent?.startsWith("unrecovered_")) state.recovered[absent.slice(12)] = false;
      else if (absent) kill(absent, "epilogue fixture");
      state.memories = []; // Facts must not depend on the bounded memory list.
      display("debt_notice");
      const before = snapshot(), text = scenes.debt_notice.text;
      const v = isAlive("vess") && state.romance.vess;
      expect(text.includes(intimate) === !!(v && state.flags.vess_intimate), "Vess completion distinction lost");
      expect(text.includes(accepted) === !!(v && !state.flags.vess_intimate), "Vess acceptance distinction lost");
      expect(text.includes(group) === !!(shared && isAlive("amara") && isAlive("tomas")), "shared/absent group invented or omitted");
      expect(!text.includes("Amara sends") && !text.includes("Lena's first report"), "group invented solo romance");
      expect(snapshot() === before, "recap mutated empty-memory fixture");
      expect(gameplayChoiceButtons().some(b => !b.disabled), "no enabled exit");
    }
    // The actual decline/privacy handlers must not create participation facts.
    resetRunState(); Object.assign(state.recovered, { tomas: true, jiro: true, vess: true });
    state.flags.hydro = "full"; display("vess_offer"); click("Decline. Log it clean.");
    display("romance_amara_tomas"); click("Leave them to it");
    expect(state.scene === "debt_notice" && !html().includes(group) && !html().includes("Vess offered") &&
      !html().includes(intimate), "decline/privacy fabricated a relationship");
    resetRunState(); state.recovered.vess = true;
    display("vess_offer"); click("Accept the offer"); click("Keep it for the ship");
    display("debt_notice");
    expect(html().includes(accepted) && !html().includes(intimate), "accepted offer fabricated a completed hour");
  `);

  check("exact two exits and current/legacy Import Continue retain all history", `
    const confirm = window.confirm; window.confirm = () => true;
    try {
      for (const stage of ["early", "accepted", "complete", "absent"])
      for (const legacy of [false, true])
      for (const recovered of [0, 1, 2]) {
        localStorage.clear(); resetRunState();
        state.romance.lena = state.romance.amara = true;
        state.recovered.tomas = recovered > 0; state.recovered.jiro = recovered > 1;
        state.recovered.vess = stage !== "early";
        state.romance.vess = stage !== "early";
        state.flags.vess_intimate = ["complete", "absent"].includes(stage);
        state.romance.amara_tomas = ["complete", "absent"].includes(stage);
        state.pursuit.amara = stage !== "early";
        state.flags.last_tx_spent = state.flags.vess_intimate;
        state.memories = ["Preserve this imported history."];
        // SUN-LEFT-BEHIND-01: Tomas dead and never recovered is a refused rescue now, so he dies here only once aboard.
        if (stage === "absent") { kill("vess", "saved death"); if (recovered) kill("tomas", "saved death"); }
        display("debt_notice");
        const before = snapshot(), text = html(), saved = snapshotState();
        const next = recovered === 2 ? "act3_spine_next" : recovered === 1 ? "act3_reckoning_pattern" : "act2_tether_sighting";
        const expectedChoices = [
          { text: "Don't explain yourself. It's nobody else's business.", next },
          { text: "Make up for it. Work an extra hour where they can see you.", next, effects: { cohesion: 3, integrity: 1 } }
        ];
        // exits and effects are pinned; the reply line (L-057) is prose, and flag holds only what was said (SUN-SMALL-ANSWERS-01)
        expect(JSON.stringify(scenes.debt_notice.choices.map(({ reply, flag, ...choice }) => choice)) === JSON.stringify(expectedChoices)
          && scenes.debt_notice.choices.every(({ flag }) => Object.keys(flag || {}).every(key => key === "said_door")), "epilogue choices changed");
        if (legacy) delete saved.sceneEntered;
        const raw = JSON.stringify(saved);
        expect(importSaveText(raw), "valid epilogue import rejected");
        let adopted;
        for (let repeat = 0; repeat < 2; repeat++) {
          resetRunState(); state.supplies = 1; document.getElementById("choices").children = [];
          expect(resumeGame() && snapshot() === before && html() === text, "import Continue altered history/view");
          if (!legacy) expect(readRawSave() === raw, "marked imported bytes changed");
          if (repeat) expect(readRawSave() === adopted, "repeat Continue rewrote save");
          adopted = readRawSave();
          expect(JSON.stringify(scenes.debt_notice.choices.map(({ reply, flag, ...choice }) => choice)) === JSON.stringify(expectedChoices)
          && scenes.debt_notice.choices.every(({ flag }) => Object.keys(flag || {}).every(key => key === "said_door")), "restore changed exits");
        }
      }
    } finally { window.confirm = confirm; }
  `);
  return errors;
}
