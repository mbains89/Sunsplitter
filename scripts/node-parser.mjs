// The JavaScript parser that Node.js carries inside itself, so that nothing has to be installed. It is only there with a flag, so a
// script that needs it calls runWithParser() first, which starts the same script again with the flag on.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const FLAG = "--expose-internals";

export function runWithParser() {
  if (process.execArgv.includes(FLAG)) return;
  process.exit(spawnSync(process.execPath, [FLAG, ...process.argv.slice(1)], { stdio: "inherit" }).status ?? 1);
}

export function parseScript(code, options = {}) {
  const acorn = createRequire(import.meta.url)("internal/deps/acorn/acorn/dist/acorn");
  return acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", ...options });
}
