// SUN-MIDGAME-THIRD-CONSEQUENCE-01 — static proof that faction_split pays
// Green Tether disclosure flags (manifest_exposed | manifest_lie).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function midgameThirdConsequenceChecks() {
  const errors = [];
  const src = readFileSync(resolve(ROOT, "src/scenes-25.js"), "utf8");
  if (!src.includes("SUN-MIDGAME-THIRD-CONSEQUENCE-01")) {
    errors.push("scenes-25.js missing ticket marker SUN-MIDGAME-THIRD-CONSEQUENCE-01");
  }
  if (!src.includes("state.flags.manifest_exposed")) {
    errors.push("faction_split does not read flags.manifest_exposed");
  }
  if (!src.includes("state.flags.manifest_lie")) {
    errors.push("faction_split does not read flags.manifest_lie");
  }
  if (!src.includes("You ate a third of it")) { // SUN-RECAP-HONESTY-01: names which vault
    errors.push("exposed + Tomas-alive branch missing the eaten third");
  }
  if (!src.includes("he kept the rest of it green")) {
    errors.push("exposed + Amara-alive fallback missing her answer for him");
  }
  if (!src.includes("It's what you put in the log.")) {
    errors.push("lie branch missing spoken official-line fact");
  }
  if (!src.includes("So it says,")) {
    errors.push("lie + Amara-alive branch missing her answer to the log");
  }
  if (src.includes("People were tier four.")) {
    errors.push("reserved Tomas phrase spent on faction_split");
  }
  if (!src.includes("two hundred and fourteen berths")) {
    errors.push("boarding manifest 02 block was disturbed");
  }
  if (!src.includes("change order 4417, and then 4491")) {
    errors.push("changeorders 01 block was disturbed");
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errors = midgameThirdConsequenceChecks();
  if (errors.length) {
    console.error("FAIL midgame third consequence", errors);
    process.exit(1);
  }
  console.log("PASS midgame third consequence (manifest_exposed | manifest_lie spoken on faction_split)");
}
