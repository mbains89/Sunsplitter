// SUN-ENDING-CARD-01 — the picture of the ending, from What Remains, in both engines at phone size.
//   For every ending: the picture is made at full size, its words fit inside it, and they are the ending's own.
//   Making it changes no run state. Leaving What Remains lets it go, also while it is still being made.
//   The second tap shares the file where the browser can, says nothing when the sheet is closed, and downloads otherwise.
//   Where a browser will not draw it, the page says so and the button still works.
// CI installs both engines (sun-browser). An engine that is not installed says so and does not run.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let playwright = null;
try { playwright = createRequire(import.meta.url)("playwright"); } catch { /* none here */ }

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const file = resolve(ROOT, decodeURIComponent(new URL(request.url, "http://x").pathname).slice(1) || "index.html");
  try {
    if (!file.startsWith(ROOT + sep)) throw new Error("outside");
    const body = readFileSync(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
  } catch { response.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const url = `http://127.0.0.1:${server.address().port}/`;

// Flags and numbers that reach each ending with a full ship, and one with a long list of the lost.
const ENDINGS = {
  "The Yellow Circle": { flags: { vault_sacrifice: "living", final: "endure", sela_attention: "present", sun_doctrine: "doctrine" }, sela: true },
  "Landfall": { flags: { vault_sacrifice: "future", final: "hold", leadership: "together" } },
  "The Way Back": { flags: { vault_sacrifice: "split", final: "turn", turn_why: "look" } },
  "The Living Ship": { flags: { vault_sacrifice: "living", final: "endure", crisis: "vent" } },
  "The Quiet Ship": { flags: { vault_sacrifice: "split", final: "endure" }, dead: ["rourke", "jiro", "vess", "tomas", "mira", "elias"] },
  "Still Burning": { flags: { vault_sacrifice: "split", final: "endure", leadership: "together", crisis: "vent" } },
  "Fracture": { flags: { vault_sacrifice: "split", final: "endure", leadership: "watch" }, cohesion: 20 },
  "The Long Dark": { flags: { vault_sacrifice: "split", final: "endure", crisis: "vent" }, cohesion: 40 }
};

for (const engine of ["chromium", "webkit"]) {
  let browser = null;
  try { browser = playwright && await playwright[engine].launch(); } catch { /* not installed */ }
  if (!browser) { console.log(`${engine}: NOT_AVAILABLE (not installed here); this engine did not run`); continue; }
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, acceptDownloads: true });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", error => pageErrors.push(error.message));
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => localStorage.setItem("sunsplitter_tone_ack_v1", "1"));

    const finish = plan => page.evaluate(plan => {
      resetRunState();
      state.commanderCallsign = "Wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww"; // the longest and widest the creator takes
      for (const who of ["tomas", "jiro", "vess"]) state.recovered[who] = true;
      for (const who of plan.dead || ["rourke"]) kill(who, "a check");
      Object.assign(state, { integrity: 70, cohesion: plan.cohesion || 70, supplies: 50, embryos: 90 });
      Object.assign(state.flags, plan.flags);
      if (plan.sela) { mark("sela", "spoken"); }
      resolveEnding();
      showWhatRemains();
      return document.getElementById("ending-title").textContent;
    }, plan);

    for (const [title, plan] of Object.entries(ENDINGS)) {
      assert.equal(await finish(plan), title, `${engine}: the check did not reach ${title}`);
      const before = await page.evaluate(() => JSON.stringify(state));
      await page.click("#btn-ending-card");
      await page.waitForSelector("#ending-card-preview:not(.hidden)");
      const made = await page.evaluate(async () => {
        const preview = document.getElementById("ending-card-preview");
        await preview.decode();
        const facts = endingCardFacts();
        const ctx = document.createElement("canvas").getContext("2d");
        const { blocks, height } = endingCardLayout(ctx, facts);
        let widest = 0;
        for (const block of blocks) { ctx.font = block.font; for (const line of block.lines) widest = Math.max(widest, ctx.measureText(line).width); }
        return { facts, height, widest, size: [preview.naturalWidth, preview.naturalHeight], alt: preview.alt, type: endingCard.blob.type,
          state: JSON.stringify(state), ending: document.getElementById("ending-text").textContent,
          button: document.getElementById("btn-ending-card").textContent, room: ENDING_CARD_WIDTH - 2 * ENDING_CARD_MARGIN,
          sideways: document.documentElement.scrollWidth > innerWidth, living: Object.keys(crew).filter(isAlive).length, dead: new Set(state.dead).size };
      });
      const at = `${engine}, ${title}`;
      assert.deepEqual(made.size, [1080, 1620], `${at}: the picture's size`);
      assert.equal(made.type, "image/jpeg", at);
      assert.ok(made.widest <= made.room, `${at}: a line runs off the picture (${made.widest} of ${made.room})`);
      assert.ok(made.height <= 1620 * 0.62, `${at}: the words cover the picture (${made.height})`);
      assert.equal(made.state, before, `${at}: making the picture changed the run`);
      assert.ok(made.facts.closing && made.ending.trim().endsWith(made.facts.closing), `${at}: the last words are not the ending's`);
      assert.ok(made.alt.includes(title) && made.alt.includes(made.facts.closing), `${at}: the picture's description`);
      assert.equal(made.facts.aboard.length, made.living, `${at}: who is aboard`);
      assert.equal(made.facts.lost.length, made.dead, `${at}: who is lost`);
      assert.equal(made.button, "Save or send it", at);
      assert.ok(!made.sideways, `${at}: the page scrolls sideways`);
    }

    // Shared, closed, and refused.
    const send = how => page.evaluate(async how => {
      const seen = [];
      Object.defineProperty(navigator, "canShare", { configurable: true, value: data => how !== "none" && data.files.length === 1 });
      Object.defineProperty(navigator, "share", { configurable: true, value: async data => {
        seen.push(data.files[0].name, Object.keys(data).join());
        if (how === "closed") throw new DOMException("closed", "AbortError");
      } });
      await sendEndingCard();
      return { seen, chip: document.getElementById("ending-card-chip").textContent, ready: ENDING_CARD_READY, saved: ENDING_CARD_SAVED };
    }, how);
    for (const how of ["shared", "closed"]) {
      const sent = await send(how);
      assert.deepEqual(sent.seen, ["sunsplitter-the-long-dark.jpg", "files"], `${engine}: ${how}: only the picture is handed over`);
      assert.equal(sent.chip, sent.ready, `${engine}: ${how}: the line should not change`);
    }
    const [download, sent] = await Promise.all([page.waitForEvent("download"), send("none")]);
    assert.equal(download.suggestedFilename(), "sunsplitter-the-long-dark.jpg", engine);
    assert.equal(sent.chip, sent.saved, engine);

    // Left, and left while it is being made.
    const gone = () => page.evaluate(() => [endingCard, document.getElementById("ending-card-preview").getAttribute("src"),
      document.getElementById("btn-ending-card").textContent, document.getElementById("btn-ending-card").disabled]);
    await page.evaluate(() => showScreen("ending"));
    assert.deepEqual(await gone(), [null, null, "Make a picture", false], `${engine}: the picture outlived its screen`);
    await page.evaluate(async () => { showWhatRemains(); const making = makeEndingCard(); showScreen("ending"); await making; });
    assert.deepEqual(await gone(), [null, null, "Make a picture", false], `${engine}: a picture arrived after its screen was left`);

    // A browser that will not hand the picture over.
    const refused = await page.evaluate(async () => {
      const real = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = () => { throw new DOMException("no", "SecurityError"); };
      showWhatRemains();
      await makeEndingCard();
      HTMLCanvasElement.prototype.toBlob = real;
      return [document.getElementById("ending-card-chip").textContent === ENDING_CARD_FAILED, document.getElementById("btn-ending-card").disabled, endingCard];
    });
    assert.deepEqual(refused, [true, false, null], `${engine}: a refused picture`);
    assert.deepEqual(pageErrors, [], `${engine}: page errors`);
    console.log(`${engine}: ${Object.keys(ENDINGS).length} endings, each with its picture; shared, closed, downloaded, left and refused`);
  } finally { await browser.close(); }
}
server.close();
console.log("PASS sun-playerflow-ending-card");
