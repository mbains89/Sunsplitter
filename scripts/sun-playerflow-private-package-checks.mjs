// SUN-PRIVATE-PACKAGE-STAMP-01 — the private package builds from the current commit, and its
// network scan still bites. The check in verify that built a package pinned an older source
// (from before src/review-build-stamp.js existed), so a scan regression against the current
// runtime went unseen. This builds HEAD, looks for claims in its drafts, then proves the two same-origin reads (that manifest,
// and a spoken line, SUN-VOICES-PLAYER-01) are the only exemptions: any other fetch target, an absolute URL, or another network API still fails.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import {
  ALLOWED_NETWORK_API_CALLS,
  buildPrivatePackage,
  readCanonicalZip,
  runtimeClosure,
  scanRuntimeNetworkUse,
  trackedTree
} from "./build-private-package.mjs";
import { ROOT as root } from "./verify/shared.mjs";

const STAMP_PATH = "src/review-build-stamp.js";
const STAMP_CALL = "fetch(\"PRIVATE_PACKAGE_MANIFEST.json\", { cache: \"no-store\" })";
const VOICES_PATH = "src/voices.js";
const VOICES_CALL = "fetch(`voices/${line.file}.mp3`)";
const started = Date.now();
const work = mkdtempSync(join(tmpdir(), "sun-private-package-"));
let passed = 0;
let failed = 0;

function check(label, action) {
  try {
    action();
    passed++;
    console.log(`ok ${label}`);
  } catch (error) {
    failed++;
    console.error(`not-ok ${label}: ${error.message}`);
  }
}

function gitRaw(args, cwd = root, extraEnv = {}) {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", ...extraEnv },
    maxBuffer: 64 * 1024 * 1024
  });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")} failed: ${(result.stderr || result.stdout).trim()}`);
  return result.stdout;
}

function git(args, cwd = root, extraEnv = {}) {
  return gitRaw(args, cwd, extraEnv).trim();
}

function scan(files) {
  return scanRuntimeNetworkUse(files.map(([path, text]) => ({ path, data: Buffer.from(text, "utf8") })));
}

function forbidden(files) {
  return scan(files).forbiddenNetworkApiMatches.map(match => `${match.path}:${match.api}`);
}

const head = git(["rev-parse", "HEAD"]);
// What the store, support and privacy drafts in the package may never say.
const FORBIDDEN_IN_DRAFTS = [
  [/\b(?:itch\.io|steam|esrb|pegi|iarc|gog|epic games)\b/i, "named storefront or ratings authority"],
  [/https?:\/\//i, "public web URL"],
  [/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, "email address"],
  [/(?:[$€£]\s*\d|\b\d+(?:\.\d{2})?\s*(?:USD|CAD|GBP|EUR)\b)/i, "currency amount"],
  [/\b(?:buy now|purchase now|add to cart|pay what you want|free-to-play|available now|wishlist)\b/i, "commercial call to action"],
  [/\b(?:is published|is released|is certified|is approved|is compliant|rights (?:are )?cleared|licensed for distribution|all rights secured)\b/i, "publication, certification or rights claim"],
  [/\b(?:we collect no data|no data collection|no tracking|no cookies|gdpr|ccpa|coppa|anonymous|guaranteed secure)\b/i, "privacy or compliance claim"]
];

// Throwaway repository that borrows this repository's objects read-only (alternates), so the
// checkout and this repository's refs, index and object store are never written.
function scratchRepository(name) {
  const objects = resolve(root, git(["rev-parse", "--git-path", "objects"]));
  const scratch = join(work, name);
  mkdirSync(scratch, { recursive: true });
  git(["init", "-q"], scratch);
  writeFileSync(join(scratch, ".git", "objects", "info", "alternates"), `${objects}\n`);
  // HEAD with these files put in, as a commit of its own.
  const commitWith = files => {
    git(["read-tree", head], scratch);
    for (const [path, text] of Object.entries(files)) {
      const file = join(work, `${name}-blob`);
      writeFileSync(file, text);
      git(["update-index", "--add", "--cacheinfo", `100644,${git(["hash-object", "-w", file], scratch)},${path}`], scratch);
    }
    return git(["commit-tree", git(["write-tree"], scratch), "-m", "synthetic"], scratch, {
      GIT_AUTHOR_NAME: "playerflow", GIT_AUTHOR_EMAIL: "playerflow@invalid",
      GIT_COMMITTER_NAME: "playerflow", GIT_COMMITTER_EMAIL: "playerflow@invalid",
      GIT_AUTHOR_DATE: "1980-01-01T00:00:00Z", GIT_COMMITTER_DATE: "1980-01-01T00:00:00Z"
    });
  };
  return { scratch, commitWith };
}
const headStamp = gitRaw(["cat-file", "blob", `${head}:${STAMP_PATH}`]);

try {
  check("allowlist is exactly two calls, each in its own file", () => {
    assert.equal(ALLOWED_NETWORK_API_CALLS.length, 2);
    assert.deepEqual({ ...ALLOWED_NETWORK_API_CALLS[0] }, {
      path: STAMP_PATH,
      api: "fetch",
      call: STAMP_CALL,
      allowance: "SAME_ORIGIN_PACKAGE_MANIFEST_READ"
    });
    assert.deepEqual({ ...ALLOWED_NETWORK_API_CALLS[1] }, {
      path: VOICES_PATH,
      api: "fetch",
      call: VOICES_CALL,
      allowance: "SAME_ORIGIN_VOICE_RECORDING_READ"
    });
    assert.ok(Object.isFrozen(ALLOWED_NETWORK_API_CALLS) && ALLOWED_NETWORK_API_CALLS.every(Object.isFrozen));
  });

  check("HEAD review-build stamp makes exactly the allowlisted call and no other", () => {
    assert.equal(headStamp.split(STAMP_CALL).length - 1, 1, "stamp must contain the exact allowlisted call once");
    const result = scan([[STAMP_PATH, headStamp]]);
    assert.deepEqual(result.forbiddenNetworkApiMatches, []);
    assert.deepEqual(result.networkApiMatches, [{ path: STAMP_PATH, api: "fetch", allowance: "SAME_ORIGIN_PACKAGE_MANIFEST_READ" }]);
    assert.deepEqual(result.externalReferences, []);
  });

  check("private package builds from HEAD and records HEAD as its source", () => {
    const output = join(work, "head", `sunsplitter-private-${head.slice(0, 8)}.zip`);
    const built = buildPrivatePackage({ sourceRef: head, outputPath: output, root });
    assert.equal(built.sourceCommit, head);
    const entries = readCanonicalZip(readFileSync(output));
    const byPath = new Map(entries.map(entry => [entry.path, entry]));
    const manifestEntry = byPath.get("PRIVATE_PACKAGE_MANIFEST.json");
    assert.ok(manifestEntry, "package must contain PRIVATE_PACKAGE_MANIFEST.json");
    const manifest = JSON.parse(manifestEntry.data.toString("utf8"));
    assert.equal(manifest.sourceCommit, head);
    assert.match(manifest.sourceCommit, /^[0-9a-f]{40}$/, "stamp requires a 40-hex sourceCommit");
    assert.equal(manifest.privateDrafts.sourceCommit, head);
    assert.deepEqual(JSON.parse(readFileSync(built.manifestPath, "utf8")), manifest, "sidecar manifest must equal packaged manifest");
    assert.equal(byPath.get(STAMP_PATH)?.data.toString("utf8"), headStamp, "package must carry the exact HEAD stamp bytes");
    const matches = manifest.privateDrafts.sourceScan.networkApiMatches;
    assert.deepEqual(matches, [{ path: STAMP_PATH, api: "fetch", allowance: "SAME_ORIGIN_PACKAGE_MANIFEST_READ" },
      { path: VOICES_PATH, api: "fetch", allowance: "SAME_ORIGIN_VOICE_RECORDING_READ" }],
      "the allowlisted reads must be recorded, and nothing else");
    const drafts = ["PRIVATE_STORE_DRAFT.md", "PRIVATE_SUPPORT_DRAFT.md", "PRIVATE_PRIVACY_DRAFT.md"].map(path => byPath.get(path).data.toString("utf8")).join("\n");
    assert.match(manifest.posture, /NO-PUBLISH \/ NOT_CERTIFIED/);
    for (const [pattern, label] of FORBIDDEN_IN_DRAFTS) assert.doesNotMatch(drafts, pattern, `a draft contains a ${label}`);
  });

  check("synthetic fetch(\"https://example.com\") still fails the scan in any file", () => {
    assert.deepEqual(forbidden([["src/engine.js", "fetch(\"https://example.com\");"]]), ["src/engine.js:fetch"]);
    assert.deepEqual(forbidden([[STAMP_PATH, "fetch(\"https://example.com\");"]]), [`${STAMP_PATH}:fetch`]);
    assert.deepEqual(scan([["src/engine.js", "fetch(\"https://example.com\");"]]).externalReferences,
      [{ path: "src/engine.js", url: "https://example.com" }]);
  });

  check("the exemption does not widen: other targets, other files, repeats and other APIs fail", () => {
    const cases = [
      [[[STAMP_PATH, `${STAMP_CALL};\nfetch("https://example.com");`]], [`${STAMP_PATH}:fetch`]],
      [[[STAMP_PATH, `${STAMP_CALL};\n${STAMP_CALL};`]], [`${STAMP_PATH}:fetch`]],
      [[[STAMP_PATH, "fetch(\"https://example.com/PRIVATE_PACKAGE_MANIFEST.json\", { cache: \"no-store\" })"]], [`${STAMP_PATH}:fetch`]],
      [[[STAMP_PATH, "fetch(\"//example.com/PRIVATE_PACKAGE_MANIFEST.json\", { cache: \"no-store\" })"]], [`${STAMP_PATH}:fetch`]],
      [[[STAMP_PATH, "fetch(\"PRIVATE_PACKAGE_MANIFEST.json\")"]], [`${STAMP_PATH}:fetch`]],
      [[[STAMP_PATH, "fetch(\"save.json\", { cache: \"no-store\" })"]], [`${STAMP_PATH}:fetch`]],
      [[["src/engine.js", STAMP_CALL]], ["src/engine.js:fetch"]],
      [[["index.html", `<script>${STAMP_CALL}</script>`]], ["index.html:fetch"]],
      [[["src/engine.js", VOICES_CALL]], ["src/engine.js:fetch"]],
      [[[STAMP_PATH, VOICES_CALL]], [`${STAMP_PATH}:fetch`]],
      [[[VOICES_PATH, `${VOICES_CALL};\n${VOICES_CALL};`]], [`${VOICES_PATH}:fetch`]],
      [[[VOICES_PATH, "fetch(`https://example.com/voices/${line.file}.mp3`)"]], [`${VOICES_PATH}:fetch`]],
      [[[VOICES_PATH, "fetch(line.file)"]], [`${VOICES_PATH}:fetch`]],
      [[[STAMP_PATH, `${STAMP_CALL};\nnew XMLHttpRequest();`]], [`${STAMP_PATH}:XMLHttpRequest`]],
      [[[STAMP_PATH, `${STAMP_CALL};\nnavigator.sendBeacon("/x", "y");`]], [`${STAMP_PATH}:sendBeacon`]],
      [[[STAMP_PATH, `${STAMP_CALL};\nnew WebSocket("ws://x");`]], [`${STAMP_PATH}:WebSocket`]],
      [[[STAMP_PATH, `${STAMP_CALL};\nnew EventSource("/x");`]], [`${STAMP_PATH}:EventSource`]],
      [[[STAMP_PATH, `${STAMP_CALL};\ndocument.cookie = "a=b";`]], [`${STAMP_PATH}:document.cookie`]],
      [[[STAMP_PATH, `${STAMP_CALL};\nnavigator.geolocation.getCurrentPosition();`]], [`${STAMP_PATH}:geolocation`]]
    ];
    for (const [files, expected] of cases) {
      assert.deepEqual(forbidden(files), expected, JSON.stringify(files));
    }
  });

  check("a spoken line's recording goes into the package, and a row without one refuses to package", () => {
    const { scratch, commitWith } = scratchRepository("voices");
    const table = gitRaw(["cat-file", "blob", `${head}:${VOICES_PATH}`]).replace("const VOICE_LINES = [", "const VOICE_LINES = [\n  [\"vess\", \"vess-check\", \"Nobody said.\"],");
    const packaged = files => {
      const commit = commitWith({ [VOICES_PATH]: table, ...files });
      return runtimeClosure(commit, trackedTree(commit, scratch), scratch).map(entry => entry.path);
    };
    assert.ok(packaged({ "voices/vess-check.mp3": "ID3" }).includes("voices/vess-check.mp3"));
    assert.throws(() => packaged({}), /missing from exact tree: voices\/vess-check\.mp3/);
  });

  check("a commit whose stamp adds fetch(\"https://example.com\") refuses to package", () => {
    const { scratch, commitWith } = scratchRepository("repo");
    const commit = commitWith({ [STAMP_PATH]: `${headStamp}\nfetch("https://example.com");\n` });
    assert.throws(
      () => buildPrivatePackage({ sourceRef: commit, outputPath: join(work, "tampered", "pkg.zip"), root: scratch }),
      error => {
        assert.match(error.message, /private-draft network API scan found/);
        assert.match(error.message, /"path":"src\/review-build-stamp\.js","api":"fetch"/);
        assert.doesNotMatch(error.message, /allowance/);
        return true;
      }
    );
  });
} finally {
  rmSync(work, { recursive: true, force: true });
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.log(`private-package checks: ${passed} passed, ${failed} failed (source ${head.slice(0, 8)}, ${seconds}s)`);
if (failed) process.exitCode = 1;
