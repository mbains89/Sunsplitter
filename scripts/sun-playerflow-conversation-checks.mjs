// SUN-CONVERSATION-SCENES-01: a scene written as a conversation. `Lena: It all fits on one shelf.` in a paragraph of its own.
// Read as people play it: whole runs in all three tellings, every screen, every reply, and everything there is to ask.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./verify/shared.mjs";

const RUNS = Number(process.env.RUNS || 60);
const out = JSON.parse(loadGame(ROOT).evaluate(`JSON.stringify((() => {
  persistSave = () => true;
  const seen = {}, bad = {}, say = (id, why, text) => { bad[why + ": " + id + ": " + text] = 1; };
  const NAMES = { Lena: "lena", Elias: "elias", Mira: "mira", Tomas: "tomas", Amara: "amara", Jiro: "jiro", Sela: "sela", Vess: "vess", Rourke: "", Ship: "", Nico: "", Gabriel: "" };
  const line = (id, paragraph) => {
    if (/&lt;|<(?!\\/?[a-z])/.test(paragraph)) say(id, "an angle bracket, which the player would see or lose words to", paragraph);
    const text = paragraph.replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/\\s+/g, " ").trim(), mark = /^([A-Z][a-z]+): (.+)$/.exec(text);
    if (!mark || !(mark[1] in NAMES)) return false;
    const who = NAMES[mark[1]], words = mark[2].split(" ").length;
    (seen[id] ||= {})[text] = 1;
    if (who && !isAlive(who) && !(who === "vess" && id === "vess_signal")) say(id, "dead", text);
    if (/"/.test(mark[2])) say(id, "quotation marks", text);
    if (words > 40) say(id, "too long to be one breath (" + words + ")", text);
    if (who === "sela" && /\\b\\w+(?:n't|'ll|'re|'ve|'d|'m)\\b/.test(mark[2])) say(id, "Sela never shortens a word", text);
    return true;
  };
  for (let run = 0; run < ${RUNS}; run++) {
    let a = 52001 + run >>> 0;
    const roll = Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    cancelCinematic(); localStorage.clear(); resetRunState(); beginFreshCampaign({ persist: false }); cancelCinematic();
    state.flags.round = String(run % 3 + 1); state.flags.telling = run % 3 === 1 ? "a" : "b";
    showScene("wake");
    for (let n = 0; n < 330 && state.scene !== "ending_check"; n++) {
      const id = state.scene, scene = scenes[id];
      for (const [, p] of document.getElementById("story").innerHTML.matchAll(/<p[^>]*>([^]*?)<\\/p>/g)) line(id, p);
      const asks = scene.asks ? scene.asks() : [];
      if (asks.length > 3) say(id, "more than three things to ask", asks.length);
      for (const ask of asks) {
        if (!/^Ship: /.test(ask.answer) && (!ask.who || !isAlive(ask.who))) say(id, "asks somebody who isn't there", ask.who);
        const answers = ask.answer.split("\\n\\n");
        if (answers.length > 2 || ask.answer.split(/\\s+/).length > 44) say(id, "a long answer", ask.answer);
        if (!answers.some(part => line(id, part))) say(id, "an answer without a name", ask.answer);
        if (/"/.test(ask.say) || ask.say.split(" ").length > 12) say(id, "a question is short, without quotation marks", ask.say);
      }
      const buttons = gameplayChoiceButtons().filter(b => !b.disabled);
      if (!buttons.length) break;
      const b = buttons[Math.floor(roll() * buttons.length)]; b.onclick ? b.onclick() : b.click(); cancelCinematic();
    }
  }
  // SUN-EVERY-SCENE-02: words with nobody's "says" behind them, where it's still plain whose they are. Where it isn't, nobody is named.
  resetRunState(); const who = (text, before, id) => spokenLine(text, before || "", sceneHost(id || ""))?.who || null;
  const named = [who('"Three. Hatch, panel, vent." Elias squares the cards. "Four, if somebody holds it."'), who('"Closed." She draws one line. "Closed is not forgiven."', "Amara has the book open."), who('"Bring the bowl back," Tomas calls after you.'.replace("Tomas", "Lena")),
    who('"Only the torn ones."', "", "bond_elias_mending"), who('She folds her arms. "One lamp."', "", "amara_rows"), who('"One street in Lagos."', "", "act3_spine_next"), who('"Twice. Then I came back." He looks at his hands.', "", "share_lena"),
    who('"Two aboard," says the radio.', "", "vess_offer"), who('"No." Lena looks at Mira. "Yes."')];
  return { named, seen: Object.fromEntries(Object.entries(seen).map(([id, lines]) => [id, Object.keys(lines).length])), bad: Object.keys(bad) };
})())`, 60_000));
assert.deepEqual(out.bad, []);
assert.deepEqual(out.named, ["elias", "amara", "lena", "elias", "amara", null, null, null, null]);
const scenes = Object.keys(out.seen), lines = Object.values(out.seen).reduce((sum, n) => sum + n, 0);
assert.ok(scenes.length >= 6, `only ${scenes} speak by name`);
console.log(`PASS sun-playerflow-conversation: ${lines} spoken lines on ${scenes.length} screens, each with a name, nobody dead and nobody out of breath`);
