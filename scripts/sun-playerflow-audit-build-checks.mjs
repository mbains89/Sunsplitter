// Code audit of 2027-01-01, area "build": the private package holds every picture the game draws, the workflow check reads every
// workflow, a skipped browser half says so, and a deleted check doesn't pass the guard.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runtimeClosure, trackedTree } from "./build-private-package.mjs";
import { ROOT } from "./verify/shared.mjs";

const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const tracked = trackedTree(commit);
const packed = new Set(runtimeClosure(commit, tracked).map(entry => entry.path));
const drawn = tracked.map(entry => entry.path).filter(path => /^images\/(?:face\/|map_|ship_)[^/]+$/.test(path));
assert.ok(drawn.length > 40, "the faces, maps and rooms have moved: name them here and in build-private-package.mjs");
assert.deepEqual([...drawn, "app.webmanifest", "icons/app_icon_180.png", "icons/app_icon_512.png"].filter(path => !packed.has(path)), [], "the private package leaves out files the game loads");

const scripts = join(ROOT, "scripts");
for (const name of readdirSync(scripts).filter(name => /^sun-playerflow-.*-checks\.mjs$/.test(name))) {
  for (const line of readFileSync(join(scripts, name), "utf8").split("\n")) {
    if (/^if \(!chromium\).*process\.exit\(0\)/.test(line)) assert.match(line, /NOT_AVAILABLE/, `${name} skips its browser half without saying NOT_AVAILABLE`);
  }
}

const work = mkdtempSync(join(tmpdir(), "sun-audit-build-"));
try {
  for (const part of ["scripts", ".github", "artifacts"]) cpSync(join(ROOT, part), join(work, part), { recursive: true });
  const policy = () => spawnSync(process.execPath, ["scripts/release-policy.mjs", "--self-test"], { cwd: work, encoding: "utf8" });
  let ran = policy();
  assert.equal(ran.status, 0, `the workflows as they are do not pass: ${ran.stderr}`);
  writeFileSync(join(work, ".github/workflows/extra.yml"), "on:\n  push:\npermissions: write-all\njobs:\n  a:\n    steps:\n      - run: git push origin HEAD:main\n");
  ran = policy();
  assert.equal(ran.status, 1, "a new workflow that can write to the repository passes");
  assert.match(ran.stderr, /extra\.yml: write-capable permission is forbidden/);
  rmSync(join(work, ".github/workflows/extra.yml"));

  const git = (...args) => execFileSync("git", ["-c", "user.name=check", "-c", "user.email=check@example.com", "-c", "commit.gpgsign=false", ...args], { cwd: work, encoding: "utf8" }).trim();
  const guard = (base, labels = "") => spawnSync(process.execPath, ["scripts/guards/file-shrink.mjs"], { cwd: work, encoding: "utf8", env: { ...process.env, GUARD_BASE_SHA: base, GUARD_LABELS: labels } });
  git("init", "-q"); git("add", "-A"); git("commit", "-qm", "base");
  const base = git("rev-parse", "HEAD");
  git("mv", "scripts/sun-playerflow-endings-checks.mjs", "scripts/sun-playerflow-the-endings-checks.mjs"); git("commit", "-qm", "a new name");
  assert.equal(guard(base).status, 0, "a check with a new name counts as deleted");
  const renamed = git("rev-parse", "HEAD");
  git("rm", "-q", "scripts/sun-playerflow-the-endings-checks.mjs"); git("commit", "-qm", "gone");
  ran = guard(renamed);
  assert.equal(ran.status, 1, "a deleted check passes the guard");
  assert.match(ran.stderr, /the-endings-checks\.mjs/);
  assert.equal(guard(renamed, "big-delete-ok").status, 0, "the label does not let a deleted check through");
} finally { rmSync(work, { recursive: true, force: true }); }

console.log(`PASS sun-playerflow-audit-build: ${drawn.length} drawn pictures in the private package; every workflow read; a skipped browser half says so; a deleted check is stopped`);
