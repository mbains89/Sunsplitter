// Shared by scripts/verify.mjs, the check modules beside this file, and scripts/review-build-stamp-checks.mjs.

import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

// The exact browser load order of index.html; manifestChecks in verify.mjs pins it.
export const EXPECTED_SCRIPTS = [
  "src/state.js",
  // 64 is the crew secret, 65 to 68 the course map, 69 trouble at the rescues; new branches start at 70; 120 to 123 are the shut rooms.
  ...[...Array.from({ length: 69 }, (_, index) => index + 1), 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141].map(n => `src/scenes-${String(n).padStart(2, "0")}.js`),
  "src/keepsakes.js", "src/first-night.js", "src/small-answers.js", "src/crew-word.js", "src/late-alarms.js", "src/button-order.js",
  "src/ship-memory.js",
  "src/ship-gallery.js",
  "src/engine-backlog.js",
  "src/engine-endings.js",
  "src/engine-save.js",
  "src/engine.js",
  "src/engine-opening.js",
  "src/engine-crew-sheet.js",
  "src/engine-dialogs.js",
  "src/validate.js",
  "src/menu-sheet.js",
  "src/memory-board.js",
  "src/ending-card.js",
  "src/ship-link.js",
  "src/notebooks.js",
  "src/run-log.js",
  "src/report.js",
  "src/private-hours.js",
  "src/read-before.js",
  "src/offline.js",
  "src/second-telling.js",
  "src/third-telling.js",
  "src/hitl-unshadow.js",
  "src/picture-words.js",
  "src/phone-view.js",
  "src/voices.js",
  "src/audio.js",
  "src/review-build-stamp.js"
];

export function sameArray(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

// The git tree of the pictures alone, at HEAD: images/*.jpg without the light copies (SUN-LIGHT-LOAD-01), which
// scripts/sun-playerflow-light-load-checks.mjs ties to them. Checks pin it, so a changed picture is looked at.
export function pictureTree(root = ROOT) {
  const git = (args, input) => execFileSync("git", args, { cwd: root, encoding: "utf8", input, env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
  const rows = git(["ls-tree", "HEAD:images"]).split("\n").filter(row => row.endsWith(".jpg"));
  return git(["mktree"], rows.map(row => `${row}\n`).join("")).trim();
}
