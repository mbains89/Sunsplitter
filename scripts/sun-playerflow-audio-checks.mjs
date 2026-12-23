// SUN-AUDIO-01 (L-063) — ambient beds, music cues and the Sound setting.
//
//   A. The scene tables: every live scene has exactly one bed, no table names a retired scene, a private
//      hour with its partner dead gets no music, and every ending screen sounds the same.
//   B. The setting: on > low > off, remembered, holds for the session when storage is blocked, and never
//      in run state, a save or an export. With no Web Audio nothing is wrapped.
//   C. Chromium: silent until the first tap; beds follow the scene; a death is scored once its last
//      paragraph is up and never on a resume; off and a hidden tab stop the audio clock; off after a
//      reload creates no audio at all; fast scene changes do not pile up.
//   D. Chromium: every bed and cue is rendered and measured: audible, on a phone speaker too, and never
//      near clipping, with the beds under the music.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = "sunsplitter_sound_v1";
const BEDS = ["medbay", "corridor", "bridge", "garden", "vault", "engine", "berths", "outside"];

function tableChecks(errors, summary) {
  const game = loadGame(ROOT);
  const tables = JSON.parse(game.evaluate(`JSON.stringify({
    beds: Object.fromEntries(Object.entries(SOUND_SCENE_BEDS).map(([bed, ids]) => [bed, ids.trim().split(/\\s+/)])),
    alarm: [...SOUND_ALARM_SCENES], close: [...SOUND_CLOSE_SCENES], synth: shipSound.beds })`));
  if (Object.keys(tables.beds).join() !== BEDS.join()) errors.push(`A: the beds are ${Object.keys(tables.beds).join()}; expected ${BEDS.join()}`);
  const live = new Set(game.sceneIds);
  const seen = new Map();
  for (const [bed, ids] of Object.entries(tables.beds)) for (const id of ids) {
    if (seen.has(id)) errors.push(`A: ${id} is in both ${seen.get(id)} and ${bed}`);
    seen.set(id, bed);
    if (!live.has(id)) errors.push(`A: ${bed} names ${id}, which is not a live scene`);
  }
  for (const id of live) if (!seen.has(id)) errors.push(`A: ${id} has no bed; add it to SOUND_SCENE_BEDS in src/audio.js`);
  for (const id of [...tables.alarm, ...tables.close]) if (!live.has(id)) errors.push(`A: a cue table names ${id}, which is not a live scene`);

  // Each partner's private hours lose their music when that partner is dead, and only then.
  const wrong = JSON.parse(game.evaluate(`(() => {
    const out = [];
    resetRunState();
    for (const key of Object.keys(state.recovered || {})) state.recovered[key] = true;
    if (state.flags) state.flags.vess_aboard = true;
    for (const id of SOUND_CLOSE_SCENES) {
      for (const who of ["lena", "mira", "amara", "sela", "vess"]) {
        if (!new RegExp("(^|_)" + who + "(_|$)").test(id)) continue;
        state.dead = [who];
        if (soundPlanForScreen("game", id).music) out.push(id + " with " + who + " dead");
        state.dead = [];
      }
    }
    return JSON.stringify(out);
  })()`));
  for (const line of wrong) errors.push(`A: music over an empty room: ${line}`);
  const plans = JSON.parse(game.evaluate(`JSON.stringify(["title", "tone", "cinematic", "ending", "what-remains", "gallery", "memory"].map(s => JSON.stringify(soundPlanForScreen(s, "wake"))))`));
  if (new Set(plans).size !== 1) errors.push("A: every screen outside the run, endings included, must sound the same");
  summary.push(`A: ${live.size} live scenes, one bed each (${BEDS.map(b => `${b} ${(tables.beds[b] || []).length}`).join(", ")}); ${tables.close.length} private-hour scenes, none scored once the partner is dead`);
}

function settingChecks(errors, summary) {
  const game = loadGame(ROOT);
  const store = game.browser.localStorage;
  const read = () => game.evaluate("readSound()");
  if (read() !== "on") errors.push(`B: a fresh browser reads ${read()}, expected on`);
  const walked = [1, 2, 3].map(() => game.evaluate("cycleSound()"));
  if (walked.join() !== "low,off,on") errors.push(`B: the button walks ${walked.join()}, expected low,off,on`);
  game.evaluate(`setSound("low")`);
  if (store.getItem(KEY) !== "low") errors.push(`B: low was stored as ${store.getItem(KEY)}`);
  if (game.evaluate(`document.getElementById("btn-sound").textContent`) !== "Sound: low") errors.push("B: the title button does not follow the setting");
  game.evaluate(`menuSheetSetting("sound")`);
  if (read() !== "off" || game.evaluate(`document.getElementById("menu-sound").textContent`) !== "Sound: off") errors.push("B: the Menu's Sound button must turn the setting and mirror it");
  if (/sound/i.test(game.evaluate("JSON.stringify(snapshotState())"))) errors.push("B: the setting reached a save snapshot");
  if (game.evaluate("shipSoundPlayer.available")) errors.push("B: the headless game has no Web Audio, so the player must be unavailable");
  const blocked = loadGame(ROOT);
  blocked.evaluate(`localStorage.setItem = () => { throw new Error("blocked"); }; localStorage.getItem = () => { throw new Error("blocked"); };`);
  if (blocked.evaluate(`setSound("off"); readSound()`) !== "off") errors.push("B: with storage blocked the setting must hold for the session");
  const source = readFileSync(resolve(ROOT, "src/audio.js"), "utf8");
  if (/Math\.random\s*\(/.test(source)) errors.push("B: src/audio.js must not draw from Math.random (it would move seeded runs)");
  if (/\bfetch\s*\(|XMLHttpRequest|https?:\/\//.test(source)) errors.push("B: src/audio.js must load nothing");
  summary.push("B: on > low > off, remembered, holds with storage blocked, and in no save");
}

async function loadChromium() {
  try {
    if (process.env.SUNSPLITTER_PLAYWRIGHT_MODULE) return (await import(pathToFileURL(resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE)).href)).chromium;
    return createRequire(import.meta.url)("playwright").chromium;
  } catch (e) { return null; }
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".md": "text/plain", ".woff2": "font/woff2" };
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(resolve(ROOT, "." + decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html")));
    try {
      if (!path.startsWith(ROOT + sep)) throw new Error("outside");
      const body = readFileSync(path);
      res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch (e) { res.writeHead(404); res.end(); }
  });
  return new Promise(done => server.listen(0, "127.0.0.1", () => done(server)));
}

async function playChecks(browser, base, errors, summary) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const failures = [];
  page.on("pageerror", e => failures.push(String(e)));
  const report = () => page.evaluate(() => shipSoundPlayer.report());
  const until = async (what, test) => {
    for (let i = 0; i < 40; i++) {
      const r = await report();
      if (test(r)) return r;
      await page.waitForTimeout(100);
    }
    errors.push(`C: ${what}: got ${JSON.stringify(await report())}`);
    return null;
  };
  const scene = (id, setup = "", opts = "{}") => page.evaluate(`${setup}; showScene(${JSON.stringify(id)}, ${opts}); undefined`);

  await page.goto(base);
  await page.waitForTimeout(300);
  if ((await report()).context !== "none") errors.push("C: audio was created before the first tap");
  await page.tap("#tone-screen .btn-primary");
  await until("the first tap starts the theme", r => r.context === "running" && r.bed === "outside" && r.music === "theme");

  await page.evaluate(() => { setTextPace("paced"); beginFreshCampaign({ persist: true }); });
  await until("the wake is in medbay with no music", r => r.bed === "medbay" && !r.music && !r.loss);
  await scene("hydroponics");
  await until("hydroponics uses the garden bed", r => r.bed === "garden");
  await scene("crisis");
  await until("the crisis rings the alarm over the engine bed", r => r.bed === "engine" && r.alarm);
  await scene("status");
  await until("the alarm stops when the scene does", r => r.bed === "bridge" && !r.alarm);
  await scene("pursuit_lena");
  await until("a private hour plays the close cue", r => r.music === "close");
  await scene("pursuit_lena", `state.dead = ["lena"]`);
  await until("no close cue once she is dead", r => !r.music);

  // A death inside a paced scene waits for the last paragraph.
  await scene("rourke_end", `state.dead = []`);
  const paced = await page.evaluate(() => !!sceneReveal);
  if (!paced) await page.evaluate(() => { sceneReveal = { blocks: [], shown: 0 }; });
  await page.waitForTimeout(900);
  const held = await report();
  if (!held.lossWaiting || held.loss) errors.push(`C: the loss cue must wait for the scene's last paragraph: ${JSON.stringify(held)}`);
  await page.evaluate(real => { if (real) finishSceneReveal("setting"); else sceneReveal = null; }, paced);
  await until("the loss cue plays once the scene has been read", r => r.loss && !r.lossWaiting);
  await page.evaluate(() => showScreen("title"));
  await until("leaving the run drops the loss cue", r => !r.loss && r.music === "theme");
  await page.evaluate(() => { showScreen("game"); });
  await scene("rourke_end", "", "{ skipOnEnter: true, resume: true }");
  await page.waitForTimeout(900);
  const resumed = await report();
  if (resumed.loss || resumed.lossWaiting) errors.push("C: a resume replayed the loss cue");

  // Thirty rooms in a moment.
  await page.evaluate(() => { for (let i = 0; i < 30; i++) showScene(["hydroponics", "status", "crew_walk"][i % 3], { resume: true, skipOnEnter: true }); });
  await page.waitForTimeout(2000);
  const piled = (await report()).parts;
  if (piled > 7) errors.push(`C: ${piled} parts still sounding two seconds after thirty fast scene changes`);

  await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await until("a hidden tab stops the audio clock", r => r.context === "suspended");
  await page.evaluate(() => { delete document.visibilityState; document.dispatchEvent(new Event("visibilitychange")); });
  await until("coming back starts it again", r => r.context === "running");

  await page.tap("#btn-menu");
  await page.tap("#menu-sound");
  await page.tap("#menu-sound");
  await until("Sound: off stops the audio clock", r => r.context === "suspended");
  await page.reload();
  await page.waitForTimeout(200);
  await page.tap("#title-screen .game-title");
  await page.waitForTimeout(300);
  if ((await report()).context !== "none") errors.push("C: with sound off, a tap after a reload still created audio");
  if ((await page.textContent("#btn-sound")) !== "Sound: off") errors.push("C: the title does not show the remembered setting");
  for (const failure of failures) errors.push(`C: page error: ${failure}`);
  await context.close();
  summary.push("C: silent until the first tap; beds, alarm and close cue follow the scene; the loss cue waits for the last paragraph and never replays; off and a hidden tab stop the clock; off is remembered");
}

// RMS in dBFS of the whole signal and of what a phone speaker can carry (above about 250 Hz).
async function levelChecks(browser, base, errors, summary) {
  const page = await browser.newPage();
  await page.goto(base);
  const plans = [...BEDS.map(bed => [bed, { bed }, 12]), ["theme", { bed: "", music: "theme" }, 20], ["close", { bed: "", music: "close" }, 20], ["loss", { bed: "" }, 16]];
  const lines = [];
  for (const [name, plan, seconds] of plans) {
    const m = await page.evaluate(async ([name, plan, seconds]) => {
      const rate = 32000, ctx = new OfflineAudioContext(2, rate * seconds, rate);
      const phone = ctx.createBiquadFilter();
      phone.type = "highpass"; phone.frequency.value = 250;
      const merger = ctx.createChannelMerger(2), full = ctx.createGain(), mono = ctx.createGain();
      mono.channelCount = 1; mono.channelCountMode = "explicit";
      full.connect(mono); mono.connect(merger, 0, 0); full.connect(phone);
      const phoneMono = ctx.createGain();
      phoneMono.channelCount = 1; phoneMono.channelCountMode = "explicit";
      phone.connect(phoneMono); phoneMono.connect(merger, 0, 1); merger.connect(ctx.destination);
      const mixer = shipSound.create(ctx, full, 11);
      mixer.setLevel(1, 0.05);
      mixer.play(plan);
      if (name === "loss") mixer.playLoss();
      mixer.pump(seconds);
      const out = await ctx.startRendering();
      const rms = (ch, from) => { const d = out.getChannelData(ch); let sum = 0, peak = 0; for (let i = from; i < d.length; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); } return { db: 10 * Math.log10(sum / (d.length - from) + 1e-12), peak }; };
      return { full: rms(0, rate * 3), phone: rms(1, rate * 3) };
    }, [name, plan, seconds]);
    lines.push([name, m]);
    const bed = BEDS.includes(name);
    if (!Number.isFinite(m.full.db)) errors.push(`D: ${name} rendered something that is not sound`);
    if (m.full.peak > 0.6) errors.push(`D: ${name} peaks at ${m.full.peak.toFixed(2)}; keep it under 0.6`);
    if (m.phone.db < (bed ? -46 : -42)) errors.push(`D: ${name} is ${m.phone.db.toFixed(1)} dB above 250 Hz; a phone speaker would lose it`);
    if (bed && m.full.db > -24) errors.push(`D: the ${name} bed is ${m.full.db.toFixed(1)} dB; beds stay under -24 so they sit under reading`);
  }
  await page.close();
  summary.push(`D: rendered levels, dB (all / above 250 Hz): ${lines.map(([n, m]) => `${n} ${m.full.db.toFixed(0)}/${m.phone.db.toFixed(0)}`).join(", ")}`);
}

const errors = [], summary = [];
tableChecks(errors, summary);
settingChecks(errors, summary);
const chromium = await loadChromium();
if (!chromium) summary.push("C, D: NOT_AVAILABLE (no Playwright here); the browser halves did not run");
else {
  const server = await serve();
  const browser = await chromium.launch();
  const base = `http://127.0.0.1:${server.address().port}/`;
  try { await Promise.all([playChecks(browser, base, errors, summary), levelChecks(browser, base, errors, summary)]); }
  finally { await browser.close(); server.close(); }
}
for (const line of summary) console.log(line);
if (errors.length) {
  console.error("FAIL sun-playerflow-audio");
  for (const line of errors) console.error("FAIL " + line);
  process.exit(1);
}
console.log("PASS sun-playerflow-audio");
