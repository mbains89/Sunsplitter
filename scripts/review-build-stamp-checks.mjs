import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT } from "./verify/shared.mjs";

// SUN-037-REVIEW-BUILD-01 — stamp stays hidden unless the package manifest has a 40-hex sourceCommit.

export function reviewBuildStampChecks() {
  const errors = [];
  const index = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const css = readFileSync(resolve(ROOT, "css/style.css"), "utf8");
  const stamp = readFileSync(resolve(ROOT, "src/review-build-stamp.js"), "utf8");
  if (!index.includes('id="review-build-stamp"')) errors.push("title utilities missing review-build stamp");
  if (!index.includes("review-build-stamp hidden")) errors.push("stamp must start hidden");
  if (!index.includes('src="src/review-build-stamp.js"')) errors.push("stamp script is not loaded");
  if (!stamp.includes("PRIVATE_PACKAGE_MANIFEST.json")) errors.push("stamp does not read the package manifest");
  if (!stamp.includes("Private review build")) errors.push("stamp label missing");
  if (!stamp.includes("/^[0-9a-f]{40}$/")) errors.push("stamp does not require a 40-hex sourceCommit");
  if (!/^\.hidden \{ display: none !important; \}/m.test(css)) errors.push("stamp hidden rule missing");
  return errors;
}
