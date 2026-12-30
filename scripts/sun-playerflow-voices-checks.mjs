// SUN-VOICES-PLAYER-01 (L-090) — spoken lines for the crew and the ship, and the Voices setting.
//
//   A. The table: every row names one of the nine speakers and a recording of its own in voices/, its words are still in
//      the story, no private hour holds one, and no recording lies there unused.
//   B. Which lines a page has: all of a line or none of it, in reading order, and never two at once. The setting is
//      hidden while there is nothing to hear, is remembered, and never reaches run state or a save.
//   C. Chromium, with made-up recordings: a line waits for its words, three a screen at most, everybody in the scenes
//      that go round the table, nothing on a resume, silence after a missing file, and off fetches nothing.
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadGame } from "./simulate.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const KEY = "sunsplitter_voices_v1";
const SPEAKERS = ["ship", "lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];

function tableChecks(errors, summary) {
  const game = loadGame(ROOT);
  const { lines, hours, whole } = JSON.parse(game.evaluate(`JSON.stringify({ lines: VOICE_LINES, whole: [...VOICE_WHOLE_SCENES],
    hours: Object.keys(PRIVATE_HOURS).filter(id => scenes[id]).map(id => [id, Object.values(scenes[id]).map(String).join("\\n")]) })`));
  const story = readdirSync(resolve(ROOT, "src")).filter(f => f.endsWith(".js") && f !== "voices.js").map(f => readFileSync(resolve(ROOT, "src", f), "utf8")).join("\n");
  const files = new Set();
  for (const [who, file, ...words] of lines) {
    if (!SPEAKERS.includes(who)) errors.push(`A: ${file} is spoken by "${who}", who has no voice`);
    if (!new RegExp(`^${who}-[a-z0-9-]+$`).test(file)) errors.push(`A: "${file}" should be named ${who}-…, in small letters`);
    if (files.has(file)) errors.push(`A: ${file} has two rows`);
    files.add(file);
    if (!words.length) errors.push(`A: ${file} has no words`);
    for (const part of words) {
      if (!story.includes(part)) errors.push(`A: nothing in the story says "${part}" any more; ${file} would never be heard. Put the old words back, or record the new ones (src/voices.js)`);
      for (const [id, source] of hours) if (part.length > 20 && source.includes(part)) errors.push(`A: ${file} is a line of the private hour ${id}, and those have no voices`);
    }
    const path = resolve(ROOT, "voices", `${file}.mp3`);
    if (!existsSync(path)) { errors.push(`A: voices/${file}.mp3 is missing`); continue; }
    const data = readFileSync(path);
    if (data.toString("latin1", 0, 3) !== "ID3" && !(data[0] === 0xff && (data[1] & 0xe0) === 0xe0)) errors.push(`A: voices/${file}.mp3 is not an MP3`);
    if (data.length > 400000) errors.push(`A: voices/${file}.mp3 is ${Math.round(data.length / 1000)} kB; make it mono, 64 kbit/s`);
  }
  if (existsSync(resolve(ROOT, "voices"))) for (const name of readdirSync(resolve(ROOT, "voices"))) {
    if (!files.has(name.replace(/\.mp3$/, ""))) errors.push(`A: voices/${name} is in no row of VOICE_LINES`);
  }
  const live = new Set(game.sceneIds);
  for (const id of whole) if (!live.has(id)) errors.push(`A: VOICE_WHOLE_SCENES names ${id}, which is not a live scene`);
  if (!hours.length) errors.push("A: no private hours were found to compare with");
  summary.push(`A: ${lines.length} spoken lines, checked against the story and ${hours.length} private hours`);
}

function lineChecks(errors, summary) {
  const game = loadGame(ROOT);
  const is = (what, code, want) => {
    const got = JSON.stringify(JSON.parse(game.evaluate(`JSON.stringify(${code})`)));
    if (got !== JSON.stringify(want)) errors.push(`B: ${what}: got ${got}, expected ${JSON.stringify(want)}`);
  };
  game.evaluate(`VOICE_LINES.splice(0, Infinity, ["lena", "lena-1", "Good,", "Don't touch anything."], ["vess", "vess-1", "Nobody said."], ["ship", "ship-1", "Nobody said. Nobody ever said."])`);
  const files = text => `voiceLinesIn(${JSON.stringify(text)}).map(l => l.file)`;
  is("a line with the narrator in the middle", files(`"Good," Lena says. "Don't touch anything."`), ["lena-1"]);
  is("half a line", files(`"Good," Lena says. "Sit up."`), []);
  is("a line back to front", files(`"Don't touch anything." "Good," she says.`), []);
  is("reading order", files(`"Nobody said." "Good," Lena says. "Don't touch anything."`), ["vess-1", "lena-1"]);
  is("two rows for the same words", files(`"Nobody said. Nobody ever said."`), ["ship-1"]);

  game.evaluate(`resetRunState()`);
  is("the default", `[readVoices(), localStorage.getItem("${KEY}")]`, ["on", null]);
  is("turning them off", `[toggleVoices(), localStorage.getItem("${KEY}")]`, ["off", "off"]);
  is("turning them on again", `[toggleVoices(), readVoices()]`, ["on", "on"]);
  is("voices in run state", `/voices/.test(JSON.stringify(state))`, false);
  const blocked = loadGame(ROOT);
  if (blocked.evaluate(`localStorage.setItem = () => { throw new Error("blocked"); }; toggleVoices(); readVoices()`) !== "off") errors.push("B: with storage blocked, the setting does not hold for the session");
  summary.push("B: a line speaks whole or not at all, in reading order; the setting is remembered, or kept for the session");
}

async function loadChromium() {
  try {
    if (process.env.SUNSPLITTER_PLAYWRIGHT_MODULE) return (await import(pathToFileURL(resolve(process.env.SUNSPLITTER_PLAYWRIGHT_MODULE)).href)).chromium;
    return createRequire(import.meta.url)("playwright").chromium;
  } catch (e) { return null; }
}

// Half a second of a quiet tone. The browser reads what a file is from the file, not from its name.
function tone() {
  const rate = 8000, count = rate / 2, data = Buffer.alloc(44 + count * 2);
  data.write("RIFF", 0); data.writeUInt32LE(36 + count * 2, 4); data.write("WAVEfmt ", 8); data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(rate, 24); data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write("data", 36); data.writeUInt32LE(count * 2, 40);
  for (let i = 0; i < count; i++) data.writeInt16LE(Math.round(6000 * Math.sin(i / 4)), 44 + i * 2);
  return data;
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".webp": "image/webp", ".md": "text/plain", ".woff2": "font/woff2" };
function serve(asked) {
  const recording = tone();
  const server = createServer((req, res) => {
    const name = new URL(req.url, "http://x").pathname;
    const voice = name.match(/^\/voices\/(.+)\.mp3$/);
    if (voice) {
      asked.push(voice[1]);
      const lost = voice[1].includes("lost");
      res.writeHead(lost ? 404 : 200, { "Content-Type": "audio/mpeg" });
      return res.end(lost ? "" : recording);
    }
    const path = normalize(resolve(ROOT, "." + decodeURIComponent(name).replace(/\/$/, "/index.html")));
    try {
      if (!path.startsWith(ROOT + sep)) throw new Error("outside");
      const body = readFileSync(path);
      res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch (e) { res.writeHead(404); res.end(); }
  });
  return new Promise(done => server.listen(0, "127.0.0.1", () => done(server)));
}

async function playChecks(browser, base, asked, errors, summary) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(`C: page error: ${e}`));
  await page.goto(base);
  if (await page.evaluate(() => !VOICE_LINES.length && !document.getElementById("voices-setting").classList.contains("hidden"))) errors.push("C: the Voices button shows with nothing to hear");

  // The recordings that were started, in order, by the name of the file.
  await page.evaluate(() => {
    window.spoken = [];
    const names = new WeakMap(), decode = AudioContext.prototype.decodeAudioData, start = AudioBufferSourceNode.prototype.start, realFetch = window.fetch;
    let last = [];
    window.fetch = (url, ...rest) => realFetch(url, ...rest).then(answer => {
      const voice = String(url).match(/^voices\/(.+)\.mp3$/);
      if (voice) { const read = answer.arrayBuffer.bind(answer); answer.arrayBuffer = () => read().then(data => { last.push([data, voice[1]]); return data; }); }
      return answer;
    });
    AudioContext.prototype.decodeAudioData = function(data) {
      const named = last.find(([d]) => d === data);
      return decode.apply(this, arguments).then(sound => { if (named) names.set(sound, named[1]); return sound; });
    };
    AudioBufferSourceNode.prototype.start = function() { if (names.has(this.buffer)) window.spoken.push(names.get(this.buffer)); return start.apply(this, arguments); };
  });
  await page.tap("#tone-screen .btn-primary");
  await page.evaluate(() => { setTextPace("instant"); beginFreshCampaign({ persist: true }); });

  // Gives the first words of the scene's first paragraphs a recording each, then walks in again.
  const walkIn = (id, files, opts = {}) => page.evaluate(([id, files, opts]) => {
    VOICE_LINES.splice(0, Infinity);
    showScene(id, { skipOnEnter: true, resume: true });
    const paragraphs = Array.from(document.querySelectorAll("#story .scene-text > p")).map(p => p.textContent).filter(t => t.length > 20);
    if (paragraphs.length < files.length) throw new Error(`${id} has only ${paragraphs.length} paragraphs`);
    files.forEach((file, i) => VOICE_LINES.push([file.split("-")[0], file, paragraphs[i].slice(0, 20)]));
    window.spoken = [];
    showScene(id, opts);
  }, [id, files, opts]);
  const spoken = () => page.evaluate(() => window.spoken.join());
  const report = () => page.evaluate(() => shipSoundPlayer.report());
  const hears = async (what, want, after = 1500) => {
    for (let i = 0; i < 250 && (await spoken()) !== want; i++) await page.waitForTimeout(100);
    await page.waitForTimeout(after); // and nothing else after it
    const got = await spoken();
    if (got !== want) errors.push(`C: ${what}: heard "${got}", expected "${want}"`);
  };

  // Four short paragraphs, so that nobody here waits for a reader to get through a real page.
  const long = "status";
  await page.evaluate(id => {
    // Its text is a getter, so an assignment would be dropped without a word.
    Object.defineProperty(scenes[id], "text", { value: () => ["Lena is at the first bed.", "The ship has a thing to say.", "Vess comes in after that.", "Mira has the last word here."].join("\n\n"), configurable: true });
    showScene(id, { skipOnEnter: true, resume: true });
    if (!document.getElementById("story").textContent.includes("Mira has the last word here.")) throw new Error("the short page is not the one on the screen");
  }, long);

  asked.length = 0;
  await walkIn(long, ["lena-1", "ship-2", "vess-3", "mira-4"]);
  await hears("a screen with four lines", "lena-1,ship-2,vess-3", 3000);
  if (asked.includes("mira-4")) errors.push("C: a line that is never spoken was downloaded");

  // The second and later screens of a run can hold a missing file.
  await walkIn(long, ["lena-lost", "ship-2"]);
  await hears("a line after a missing one", "ship-2");

  await walkIn(long, ["lena-1"], { skipOnEnter: true, resume: true });
  await hears("a resume", "", 2500);

  await page.evaluate(id => { VOICE_WHOLE_SCENES.add(id); }, long);
  await walkIn(long, ["lena-1", "ship-2", "vess-3", "mira-4"]);
  await hears("a scene that goes round the table", "lena-1,ship-2,vess-3,mira-4");
  await page.evaluate(id => { VOICE_WHOLE_SCENES.delete(id); }, long);

  // Moving on, while somebody is speaking and while others wait.
  await walkIn(long, ["lena-1", "ship-2"]);
  for (let i = 0; i < 100 && !(await report()).voice; i++) await page.waitForTimeout(50);
  await page.evaluate(() => { VOICE_LINES.splice(0, Infinity); showScene("hydroponics", {}); });
  const left = await report();
  if (left.voice || left.voices.length) errors.push(`C: a voice went on into the next scene: ${JSON.stringify(left)}`);
  await hears("after moving on", "lena-1");

  // A page that comes up a paragraph at a time: nobody speaks before their words are there.
  await page.evaluate(() => setTextPace("paced"));
  await page.evaluate(() => {
    VOICE_LINES.splice(0, Infinity);
    showScene("landfall_threshold", {});
    const hidden = document.querySelector("#story .scene-text > p.reveal-hidden");
    if (!hidden) throw new Error("landfall_threshold no longer arrives a paragraph at a time");
    VOICE_LINES.push(["ship", "ship-1", hidden.textContent.slice(0, 20)]);
    window.spoken = [];
    showScene("landfall_threshold", {});
  });
  asked.length = 0;
  await page.waitForTimeout(1500);
  if (asked.length || (await spoken())) errors.push("C: a line was fetched or spoken before its words were on the screen");
  await page.evaluate(() => finishSceneReveal("setting"));
  await hears("once the page has said it", "ship-1", 300);

  // The setting, from the Menu.
  await page.evaluate(() => { setTextPace("instant"); syncVoicesControls(); });
  await page.tap("#btn-menu");
  await page.locator("#menu-voices").scrollIntoViewIfNeeded();
  await page.tap("#menu-voices");
  if ((await page.textContent("#menu-voices")) !== "Voices: off" || (await page.textContent("#btn-voices")) !== "Voices: off") errors.push("C: the Menu and the title do not both say Voices: off");
  asked.length = 0;
  await walkIn(long, ["lena-1"]);
  await hears("voices off", "", 2500);
  if (asked.length) errors.push("C: with voices off, a recording was still downloaded");
  if ((await report()).context !== "running") errors.push("C: turning voices off stopped the ship's own sound");

  // The last screen can have a line of its own.
  await page.evaluate(() => {
    toggleVoices();
    VOICE_LINES.splice(0, Infinity, ["vess", "vess-1", "Nobody said."]);
    window.spoken = [];
    document.getElementById("ending-text").textContent = "Vess looks out. \"Nobody said.\"";
    showScreen("ending");
  });
  await hears("an ending", "vess-1", 300);
  await context.close();
  summary.push("C: three voices a screen at most, one after another, each after its words; silence on a resume, after a missing file, on moving on and when off");
}

const errors = [], summary = [], asked = [];
tableChecks(errors, summary);
lineChecks(errors, summary);
const chromium = await loadChromium();
if (!chromium) summary.push("C: NOT_AVAILABLE (no Playwright here); the browser half did not run");
else {
  const server = await serve(asked);
  const browser = await chromium.launch();
  try { await playChecks(browser, `http://127.0.0.1:${server.address().port}/`, asked, errors, summary); }
  finally { await browser.close(); server.close(); }
}
for (const line of summary) console.log(line);
if (errors.length) {
  console.error("FAIL sun-playerflow-voices");
  for (const line of errors) console.error("FAIL " + line);
  process.exit(1);
}
console.log("PASS sun-playerflow-voices");
