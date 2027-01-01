// SUN-LIVE-COPY-01 (L-101, L-102): the copy that goes to the live site is the same game. Checks that:
//   1. it holds the files that the repository has for a player, with the scripts in one, and nothing else;
//   2. no code comment is left, and no string that looks like one is lost (the builder itself compares every word of every script);
//   3. whole runs played from the copy and from the repository come out the same;
//   4. in a browser it opens without an error, and every stylesheet comes to the same rules, in the page too;
//   5. the content notice is there, styled, while the files of src/ and css/ are still on their way (SUN-FIRST-SCREEN-01).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lightStyle } from "./build-live-copy.mjs";
import { loadPlaywright, ROOT, serveGame } from "./check-helpers.mjs";
import { LOCKED_POLICY_NAMES, POLICY_NAMES, simulateRun } from "./simulate.mjs";

const copy = mkdtempSync(join(tmpdir(), "live-copy-"));
let rules = "NOT_AVAILABLE (no browser)";
try {
  execFileSync(process.execPath, [join(ROOT, "scripts/build-live-copy.mjs"), copy], { stdio: ["ignore", "ignore", "inherit"] });
  const read = (root, file) => readFileSync(join(root, file), "utf8");

  const player = execFileSync("git", ["ls-tree", "-r", "--name-only", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim().split("\n")
    .filter(file => !/^(\.|artifacts\/|docs\/|scripts\/|[A-Z]+\.md$)/.test(file) || file === "VERSION.md").filter(file => !file.startsWith("src/")).concat("src/game.js").sort();
  const held = readdirSync(copy, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name).slice(copy.length + 1)).sort();
  assert.deepEqual(held, player, "a file or folder for the player is missing from LIVE in build-live-copy.mjs, or one too many is in it");
  assert.doesNotMatch(read(copy, "netlify.toml"), /^\s*ignore/m, "Netlify would skip the deploy");
  assert.doesNotMatch(read(copy, "src/game.js"), /^\s*\/\//m);
  assert.equal(lightStyle(`/* a */\n  a::before { content: "/* b */"; }\n`), `a::before { content: "/* b */"; }\n`);

  for (const policy of [...POLICY_NAMES, ...LOCKED_POLICY_NAMES]) {
    const run = root => JSON.stringify(simulateRun(root, { policy, seed: 5 }));
    assert.equal(run(copy), run(ROOT), `a run (${policy}) goes otherwise in the copy`);
  }

  const playwright = await loadPlaywright();
  if (playwright) {
    const browser = await playwright.chromium.launch();
    try {
      const page = await browser.newPage();
      const sheet = css => page.evaluate(text => { const s = new CSSStyleSheet(); s.replaceSync(text); return [...s.cssRules].map(rule => rule.cssText.replace(/\s+/g, " ")); }, css);
      const sheets = readdirSync(join(ROOT, "css"));
      for (const file of sheets) assert.deepEqual(await sheet(read(copy, join("css", file))), await sheet(read(ROOT, join("css", file))), `css/${file} has other rules in the copy`);
      const { server, home } = await serveGame(copy), errors = [];
      try {
        page.on("pageerror", error => errors.push(error.message));
        const inPage = () => page.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules].map(rule => rule.cssText.replace(/\s+/g, " ").replaceAll("../fonts/", "fonts/"))));
        let send; const sent = new Promise(done => { send = done; });
        await page.route(/\/(src|css)\//, async route => { await sent; await route.continue(); });
        const loaded = page.goto(home); loaded.catch(() => {});
        await page.waitForFunction(() => { const note = document.getElementById("tone-screen"); return note && !document.getElementById("boot-line") && performance.getEntriesByType("paint").length; }, null, { timeout: 10_000 });
        assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("#tone-screen .btn")).cursor + getComputedStyle(document.getElementById("tone-screen")).display), "pointerflex", "the notice has no style yet");
        send(); await loaded;
        assert.equal(await page.evaluate(async () => (await Promise.all([...document.fonts].map(font => font.load()))).every(font => font.status === "loaded")), true, "a font didn't load");
        assert.ok((await page.evaluate(() => offlineFiles())).some(file => file.includes("/fonts/")), "the fonts aren't kept for playing offline");
        const own = await inPage(), repo = await serveGame();
        try { await page.goto(repo.home); assert.deepEqual(own, await inPage(), "the page has other rules in the copy"); } finally { repo.server.close(); }
        await page.goto(home);
        await page.click("#tone-screen .btn");
        await page.waitForSelector("#btn-begin", { state: "visible" });
        assert.deepEqual(errors, []);
      } finally { server.close(); }
      rules = `opens; ${sheets.length} stylesheets come to the same rules`;
    } finally { await browser.close(); }
  }
} finally { rmSync(copy, { recursive: true, force: true }); }
console.log(`PASS sun-playerflow-live-copy: the player's files, whole runs the same; ${rules}`);
