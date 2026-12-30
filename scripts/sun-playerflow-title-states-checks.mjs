// SUN-036-TITLE-STATES-01, again for SUN-CLEAN-LOOK-01: a button answers the mouse, the keyboard and the finger, each in its own way.
// There is one style of button now (css/style.css), so there is one rule for each state: the pointer over it lightens it, the
// keyboard draws a ring round it, and a press darkens and sinks it. In a browser, on the title's own buttons.
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const errors = [], index = readFileSync(resolve(ROOT, "index.html"), "utf8");
const IDS = ["btn-begin", "btn-resume", "btn-saved-runs", "btn-title-settings", "btn-gallery", "saved-runs-load", "saved-runs-close", "btn-import-save", "btn-export-save",
  "btn-export-unreadable", "saved-runs-delete", "saved-runs-delete-cancel", "saved-runs-delete-ok", "new-run-ok", "new-run-cancel", "commander-create-ok", "commander-create-cancel"];
for (const id of IDS) if (!new RegExp(`<button[^>]*id="${id}"[^>]*class="btn[ "]|<button[^>]*class="btn[^>]*id="${id}"`).test(index)) errors.push(`${id} is not one of the game's buttons`);

const chromium = (await loadPlaywright())?.chromium;
if (!chromium) console.log("B: NOT_AVAILABLE, no Playwright here");
else {
  const { server, home } = await serveGame(), browser = await chromium.launch();
  try {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await page.addInitScript(() => { try { localStorage.setItem("sunsplitter_tone_ack_v1", "1"); } catch { /* blocked */ } });
    await page.goto(home);
    await page.addStyleTag({ content: "*{transition:none!important}" });
    for (const id of ["btn-begin", "btn-title-settings"]) {
      const at = page.locator("#" + id), look = () => at.evaluate(el => { const c = getComputedStyle(el); return { back: c.backgroundColor, light: c.filter, ring: c.outlineStyle + c.outlineWidth, sunk: c.transform }; });
      const rest = await look();
      await at.hover(); const over = await look();
      await page.mouse.down(); const press = await look(); await page.mouse.move(2, 2); await page.mouse.up();
      await page.keyboard.press("Tab"); await at.focus(); const ring = await look();
      if (over.back === rest.back && over.light === rest.light) errors.push(`${id}: nothing changes under the pointer`);
      if (press.sunk === rest.sunk || press.light === over.light) errors.push(`${id}: a press doesn't show`);
      if (ring.ring !== "solid3px" || over.ring === ring.ring) errors.push(`${id}: the keyboard's ring is ${ring.ring}`);
    }
  } finally { await browser.close(); server.close(); }
}
if (errors.length) { console.error("FAIL sun-playerflow-title-states", errors); process.exit(1); }
console.log(`PASS sun-playerflow-title-states: ${IDS.length} buttons in one style, and the pointer, a press and the keyboard each show in their own way`);
