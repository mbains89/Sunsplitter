// SUN-036-TUTORIAL-ZOOM-01 — the zoom card must keep every field scrollable into view.
// Headless Chrome is not in this repo (no puppeteer/playwright). This reads the shipped
// zoom block and fails if the panel max-height is not the real calc, or if the field
// list loses flex: 1 1 auto / min-height: 0. A 120px panel cannot pass.
// SUN-036-TUTORIAL-ZOOM-BITE-01 — also bite unscoped overrides of field flex in later sheets (pc-viewport.css loads after).
// Do not flag the existing unscoped .tutorial-actions sticky; it ships on the lane and is harmless.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, cssRules, cssDecl, cssBlock } from "./check-helpers.mjs";

const MARKER = "@media (min-width: 600px) and (max-height: 800px)";
const WANT_MAX = "calc(100dvh - 68px - var(--safe-top))";
const VIEWS = [
  { name: "640x400", width: 640, height: 400 },
  { name: "1280x720@150%", width: 1280, height: 720 }
];
const RESERVED = 14 + 12 + 28 + 44 + 48;
const FIELD = 32;

function ruleBody(parsed, needle) {
  const hit = parsed.find(rule => rule.selector.includes(needle));
  return hit ? hit.body : "";
}

export function sunPlayerflowTutorialZoomChecks() {
  const errors = [];
  const css = readFileSync(resolve(ROOT, "css/tutorial-topfields.css"), "utf8");
  const index = readFileSync(resolve(ROOT, "index.html"), "utf8");
  for (const id of ["tutorial-skip", "tutorial-dismiss", "tutorial-field-crew", "tutorial-field-hull", "tutorial-field-coh", "tutorial-field-sup", "tutorial-field-emb"]) {
    if (!index.includes('id="' + id + '"')) errors.push("missing #" + id);
  }
  const base = css.slice(0, Math.max(0, css.indexOf(MARKER)));
  if (!base.includes("padding: calc(56px + var(--safe-top)) 12px 0;")) errors.push("phone top offset changed");
  if (!base.includes("max-height: min(46dvh, 360px);")) errors.push("phone max-height changed");
  if (!base.includes("pointer-events: none;")) errors.push("scrim pointer-events changed");
  const parsed = cssRules(cssBlock(css, MARKER));
  const panel = ruleBody(parsed, ".tutorial-panel");
  const fields = ruleBody(parsed, "#tutorial-topfields");
  const actions = ruleBody(parsed, ".tutorial-actions");
  const maxH = cssDecl(panel, "max-height");
  const flex = cssDecl(fields, "flex");
  const minH = cssDecl(fields, "min-height");
  if (maxH !== WANT_MAX) errors.push("panel max-height is " + JSON.stringify(maxH) + ", want " + WANT_MAX);
  if (flex !== "1 1 auto") errors.push("field flex is " + JSON.stringify(flex) + ", want 1 1 auto");
  if (minH !== "0") errors.push("field min-height is " + JSON.stringify(minH) + ", want 0");
  if (cssDecl(fields, "overflow") !== "auto") errors.push("field list is not the scroller");
  if (cssDecl(actions, "position") !== "static") errors.push("actions still cover fields");
  for (const view of VIEWS) {
    const panelH = maxH === WANT_MAX ? view.height - 68 : (maxH.endsWith("px") ? Number(maxH.slice(0, -2)) : 0);
    const room = panelH - RESERVED;
    if (!(room >= FIELD)) errors.push(view.name + " field room " + room + "px < one field; not scrollable into view");
    if (flex !== "1 1 auto" || minH !== "0") errors.push(view.name + " fields cannot shrink into the scroller");
  }

  // Bite later unscoped overrides of the field list flex.
  // The media block sets flex: 1 1 auto on #tutorial-topfields.
  // A later unscoped rule can undo that. Do not flag the existing sticky on .tutorial-actions.
  const pcCss = readFileSync(resolve(ROOT, "css/pc-viewport.css"), "utf8");
  const pcRules = cssRules(pcCss);
  for (const rule of pcRules) {
    const sel = rule.selector.trim();
    // Unscoped flex override on field list.
    if (sel.includes("#tutorial-topfields") && !sel.includes("@media") && (cssDecl(rule.body, "flex") === "none" || cssDecl(rule.body, "flex") === "0 0 auto" || cssDecl(rule.body, "flex-grow") === "0")) {
      errors.push("unscoped #tutorial-topfields flex override in later sheet undoes zoom media flex:1 1 auto");
    }
  }

  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const errors = sunPlayerflowTutorialZoomChecks();
  if (errors.length) {
    console.error("FAIL sun-playerflow-tutorial-zoom", errors);
    process.exit(1);
  }
  console.log("PASS sun-playerflow-tutorial-zoom 640x400 + 1280x720 fields scrollable into view; flex 1 1 auto; min-height 0; calc max-height");
}
