// The code audit of 2027-01-01, sound.
//   A. Amara's answer about her page is still the private hour, so the music goes on. Two scenes are heard, or headed, in the room that their words are in.
//   B. Chromium: Sound: off ends the music of a death for good, and a scene that leads straight to an ending leaves no named sound or death music behind for it.
import { loadGame } from "./simulate.mjs";
import { ROOT, loadPlaywright, serveGame } from "./check-helpers.mjs";

const errors = [];
const game = loadGame(ROOT);
const plan = (id, setup = "") => JSON.parse(game.evaluate(`state.flags = {}; resetRunState(); ${setup}; JSON.stringify(soundPlanForScreen("game", ${JSON.stringify(id)}))`));
for (const id of ["amara_page", "amara_page_reply"]) {
  const here = plan(id, "state.recovered.amara = true"), gone = plan(id, `state.dead = ["amara"]`);
  if (here.music !== "close" || here.tint !== "amara") errors.push(`A: ${id} must play Amara's music: ${JSON.stringify(here)}`);
  if (gone.music) errors.push(`A: ${id} plays ${gone.music} without Amara`);
}
const fact = plan("left_fact").bed, tune = game.evaluate(`sceneHead("tune").place`);
if (fact !== "relay") errors.push(`A: left_fact is in the radio room, and sounds like the ${fact}`);
if (tune !== "The records") errors.push(`A: Mira's music box is in the records room, and the heading says ${tune}`);

const playwright = await loadPlaywright();
let browser = null;
try { browser = playwright && await playwright.chromium.launch(); } catch { /* no browser here */ }
if (!browser) console.log("B: NOT_AVAILABLE (no Chromium)");
else {
  const { server, home } = await serveGame();
  try {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true })).newPage();
    page.on("pageerror", e => errors.push(`B: page error: ${e}`));
    const report = () => page.evaluate(() => shipSoundPlayer.report());
    const until = async (what, test) => {
      for (let i = 0; i < 80; i++) { if (test(await report())) return; await page.waitForTimeout(100); }
      errors.push(`B: ${what}: got ${JSON.stringify(await report())}`);
    };
    await page.goto(home);
    await page.tap("#tone-screen .btn-primary");
    await page.evaluate(() => { setTextPace("full"); drawBigOrders = () => {}; beginFreshCampaign({ persist: true }); showScreen("game"); });
    await page.evaluate(() => { state.dead = []; showScene("rourke_end"); while (turnNext("pointer")); });
    await until("the music of a death begins", r => r.loss);
    await page.evaluate(() => setSound("off"));
    await until("Sound: off stops the audio clock", r => r.context === "suspended");
    await page.evaluate(() => { showScene("crew_walk"); setSound("on"); });
    await until("the sound comes back", r => r.context === "running");
    if ((await report()).loss) errors.push("B: the music of a death goes on over another scene after Sound: off and on");

    await page.evaluate(() => { state.integrity = 62; state.flags.file = "outvoted"; showScene("file_back"); while (turnNext("pointer")); });
    await until("file_back names a sound (if it doesn't any more, take another scene here)", r => r.touch || r.touches.length);
    await page.evaluate(() => { state.scene = "file_back"; showScene("ending_check"); });
    await page.waitForTimeout(900);
    const over = await report();
    if (over.touches.length || over.touch || over.lossWaiting) errors.push(`B: the scene before an ending is heard over it: ${JSON.stringify(over)}`);
  } finally { await browser.close(); server.close(); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("PASS audit, sound: the private hour keeps its music, two scenes are in their own rooms, and no death or knock is heard over another scene");
