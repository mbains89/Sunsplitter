// Audit of 2027-01-01, pictures and menus:
//   1. a picture that a scene takes from a table reaches the Gallery, has a sentence, and is covered with the others.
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
