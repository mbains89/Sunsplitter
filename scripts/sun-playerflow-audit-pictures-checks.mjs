// Audit of 2027-01-01, pictures and menus:
//   1. a picture that a scene takes from a table reaches the Gallery, has a sentence, and is covered with the others.
//   2. an ending's picture is read out as what it shows, on the ending and on What Remains.
//   3. the ship memory has room for every picture that the Gallery can show.
import assert from "node:assert/strict";
import { loadGame } from "./simulate.mjs";
import { ROOT } from "./check-helpers.mjs";

const game = loadGame(ROOT), read = code => JSON.parse(game.evaluate(`JSON.stringify((() => { ${code} })())`));

const tables = read(`
  const all = [...new Set([...Object.values(NIGHT_PLATES), BATHS_PLATES].flatMap(table => Object.values(table)))].map(src => src.slice(7, -4));
  return { all, missing: all.filter(stem => !galleryShowsStem(stem)), unworded: all.filter(stem => !PICTURE_WORDS.has(stem)),
    bare: all.filter(stem => /naked/.test(PICTURE_WORDS.get(stem)) && !pictureShowsNudity(galleryPlateSource(stem))) };`);
assert.ok(tables.all.length >= 15, "the tables of night and bath pictures were not read");
assert.deepEqual(tables.missing, [], "these pictures are shown in play and never reach the Gallery");
assert.deepEqual(tables.unworded, [], "these pictures have no sentence");
assert.deepEqual(tables.bare, [], "these nude pictures are not covered by Cover nudity in pictures");
console.log(`1: ${tables.all.length} pictures from tables reach the Gallery, have a sentence, and are covered when nude`);

const endings = read(`
  return [...new Set(Object.values(ENDING_ART))].map(src => {
    showScreen("ending"); setEndingArt(src);
    const ending = document.getElementById("ending-image").alt;
    showScreen("what-remains");
    return { src, words: PICTURE_WORDS.get(src.slice(7, -4)), ending, remains: document.getElementById("what-remains-image").alt };
  });`);
assert.ok(endings.length >= 8, "the ending pictures were not read");
for (const { src, words, ending, remains } of endings) assert.ok(words && ending === words && remains === words, `${src} is read out as "${ending}" and "${remains}"`);
console.log(`2: ${endings.length} ending pictures are read out as what they show, on both screens`);

const memory = read(`
  const stems = [...galleryRenderableStems()].filter(shipMemoryPlateStemAllowed), last = stems[stems.length - 1];
  localStorage.setItem(SHIP_MEMORY_KEY, JSON.stringify({ v: 1, runs: 40, plates: stems.slice(0, -1) }));
  showScreen("game"); setManagedImageSource(document.getElementById("scene-image"), galleryPlateSource(last));
  return { can: stems.length, kept: shipMemoryRead().plates.length, last: shipMemoryRead().plates.includes(last) };`);
assert.ok(memory.can > 256 && memory.kept === memory.can && memory.last, `the ship remembers ${memory.kept} pictures, and the Gallery can show ${memory.can}`);
console.log(`3: the ship remembers all ${memory.can} pictures that the Gallery can show`);
