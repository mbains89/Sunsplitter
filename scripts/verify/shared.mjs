// Shared by scripts/verify.mjs, the check modules beside this file, and the other checks in scripts/.

import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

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
