// SUN-PLAY-NOTES-01: the runs that come at the end of copied playtest notes (src/play-notes.js), each as a save file.
//
//   node scripts/read-play-notes.mjs <file with the pasted notes> <folder>
//
// Writes note-<n>.json for every note that has one. Saved runs, Import save opens it at the moment of the note.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";

const [file, folder] = process.argv.slice(2);
if (!file || !folder) throw new Error("say which file, and which folder the saves go in");
const packed = readFileSync(file, "utf8").match(/\[The runs at these moments, for Claude\]\s+([A-Za-z0-9+/=\s]+?)\s*\[end\]/)?.[1];
if (!packed) throw new Error("no runs at the end of these notes");
const saves = JSON.parse(inflateRawSync(Buffer.from(packed.replace(/\s/g, ""), "base64")).toString("utf8"));
mkdirSync(folder, { recursive: true });
for (const [number, save] of saves) writeFileSync(join(folder, `note-${Number(number)}.json`), JSON.stringify(save));
console.log(`${saves.length} saves in ${folder}`);
