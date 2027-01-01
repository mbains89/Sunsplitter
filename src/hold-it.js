// Sunsplitter — hold-it.js
// SUN-HOLD-IT-01 (L-103): in a few scenes one of the orders is something that you do with your hands, so you can do it: put your thumb on
// the pad, and pull, push, turn or slide while a few short lines go by (SUN-HAND-MOVES-01, Manraj 2026-12-31). Letting go is an answer too.
//
// - HOLDS[scene] says what is on the pad, the lines, the move that each line asks for, and which two of the scene's own buttons it stands for:
//   `held` when you get to the end, `letGo` when you don't. Both buttons are there as well, always, and do exactly the same. The pad writes
//   nothing and decides nothing.
// - A line goes by while the thumb keeps moving the right way. When it stops, the line waits: nobody loses anything by being slow.
// - Lifting the thumb to take a new grip is part of it (HOLD_REGRIP_MS). After that, HOLD_GRACE_MS to take hold again. Before HOLD_MIN_MS
//   of it is done nothing has happened yet, so a tap, or a look at it, is no answer.
// - A call, a notification or another app is not letting go: the pad waits where it was.
// - For a thumb or a mouse. The keyboard and a screen reader have the buttons, so the pad is hidden from them.

const HOLD_MIN_MS = 1200, HOLD_REGRIP_MS = 900, HOLD_GRACE_MS = 2600, HOLD_TICK_MS = 100;
const holdLineMs = line => 900 + line.split(" ").length * 170;
// What the move is called on the pad, and how far the thumb goes for a full grip (pixels; for a turn, radians).
const HOLD_MOVES = {
  down: { says: "\u2193 Pull down with your thumb", far: 110 },
  up: { says: "\u2191 Push up with your thumb", far: 90 },
  side: { says: "\u2194\uFE0E Slide your thumb", far: 150 },
  turn: { says: "\u21BB Turn it with your thumb", far: 4 }
};
const HOLD_SLIPS = 0.055, HOLD_ENOUGH = 0.2; // of a full grip: lost at each tick, and the least that keeps a line going

const HOLD_RIDER = {
  elias: `"Let go of it," says Elias. "That's an order, Commander."`,
  mira: `"Nine hundred," says Mira. "A thousand and fifty. You ought to have let go."`,
  sela: `"You are still there," says Sela. "I can tell, because it is still moving."`
};
const holdTether = who => ({
  label: "Bring in the line.", art: "rope", moves: () => ["down", state.flags.tether_rushed ? "down" : "side", "down", "down"], loose: "The drum's running. Take hold again.",
  lines: () => [
    `The line comes tight. You can feel it right up to the elbow.`,
    state.flags.tether_rushed ? `It's coming too fast. You lean on it.` : `It wants to swing. You don't let it.`,
    HOLD_RIDER[who],
    `You can hear it now, through the deck.`
  ],
  held: c => !c.trust, letGo: c => !!c.trust
});
const HOLDS = {
  act2_tether_hand_elias: holdTether("elias"),
  act2_tether_hand_mira: holdTether("mira"),
  act2_tether_hand_sela: holdTether("sela"),
  water_joint: {
    label: "Cover the leak.", art: "pipe", moves: () => ["side", "side", "side", "side"], loose: "It's all coming out. Take hold again.",
    lines: () => [
      `It pushes back. It's like holding somebody's wrist.`,
      `"Thumbs together, love," says Amara. "No. Tighter."`,
      `You can't feel your fingers. You look, and they're all still there.`,
      `"Nearly," says Amara. She has been saying it for some time.`
    ],
    held: c => c.flag.water_joint === "held", letGo: c => c.flag.water_joint === "trays"
  },
  press_in: {
    label: "Don't let go.", get art() { return pressAir() ? "flap" : "wheel"; }, moves: () => Array(5).fill(pressAir() ? "up" : "turn"), loose: "It's coming down. Take hold again.",
    lines: () => pressAir() ? [
      `It's about as heavy as a person.`,
      `Your arm starts to shake. The flap shakes as well.`,
      `You count. You get to sixty, and you start again at one.`,
      `Something gray comes down on your mask. You leave it there.`,
      `You only have to do the next minute.`
    ] : [
      `It goes round once. It wants to stop at the top, every time.`,
      `Your hands are sticking to it, so you don't move your hands.`,
      `You count. You get to sixty, and you start again at one.`,
      `There's sweat in both your eyes. You find that you don't need them.`,
      `You only have to do the next minute.`
    ],
    held: c => c.flag.press_held === "all", letGo: c => c.flag.press_held === "shared"
  }
};

let holdNow = null; // { id, lines, moves, at, spent, held (ms), grip (0 to 1), down, timer, from } while a scene with a pad is up

function holdParts() { return ["hold-it", "hold-line", "hold-pad", "hold-how"].map(id => document.getElementById(id)); }
function holdSay(line, how) {
  const [, says, pad, hint] = holdParts();
  if (says.textContent !== line) { says.textContent = line; says.classList.remove("hold-new"); void says.offsetWidth; says.classList.add("hold-new"); }
  const main = document.getElementById("main"); if (says.style && main) says.style.top = `${(main.scrollTop || 0) + 8}px`; // css/turn.css: the top of the picture
  if (hint.textContent !== how) hint.textContent = how;
  pad.classList.toggle("held", holdNow.down);
}
function holdMove() { return HOLD_MOVES[holdNow.moves[Math.min(holdNow.at, holdNow.moves.length - 1)]]; }
function holdClear() { if (holdNow) clearTimeout(holdNow.timer); holdNow = null; }
// The rope runs, the flap rises, the wheel goes round: what the thumb has done, for css/paced-reveal.css.
function holdArt() {
  const pad = holdParts()[2], { grip, run, sway, turned } = holdNow;
  for (const [name, value] of [["--grip", grip.toFixed(2)], ["--run", `${Math.round(run)}px`], ["--sway", `${Math.round(sway)}px`], ["--turned", `${turned.toFixed(2)}rad`]]) pad.style.setProperty(name, value);
}

// The scene has just been drawn (showScene, src/engine.js).
function holdDraw(id) {
  holdClear();
  const [box, says, pad, hint] = holdParts(), what = HOLDS[id];
  if (!box) return;
  box.classList.toggle("hidden", !what);
  says.textContent = ""; // before anything else: while there's a line, the scene's own words are out of sight (css/turn.css)
  if (!what) return;
  holdNow = { id, lines: what.lines(), moves: what.moves(), at: 0, spent: 0, held: 0, grip: 0, run: 0, sway: 0, turned: 0, down: false, timer: 0, from: null };
  document.getElementById("hold-label").textContent = what.label;
  hint.textContent = holdMove().says;
  pad.classList.remove("held");
  if (typeof pad.setAttribute === "function") pad.setAttribute("data-art", what.art);
  if (pad.style && pad.style.setProperty) holdArt();
}
// The answer is one of the buttons on the screen, with the numbers that are on it.
function holdAnswer(kind) {
  if (holdCovered()) return holdPause();
  const { id } = holdNow, list = gameplayChoiceButtons().map(button => button.__ssChoice).filter(Boolean);
  holdClear();
  if (state.scene === id) makeChoice(list.find(HOLDS[id][kind]));
}
// A page, the menu or the title is over the pad: nobody is letting go of anything. It waits, and says how to go on.
function holdCovered() {
  return document.getElementById("game-screen").classList.contains("hidden") || !!openModalDialogElement() || ["crew-panel", "stat-panel"].some(id => crewPanelIsOpen(document.getElementById(id)));
}
function holdPause() {
  if (!holdNow) return;
  clearTimeout(holdNow.timer);
  holdNow.down = false; holdNow.finger = null; holdNow.grip = 0;
  holdArt();
  holdSay("", "Press here to take hold again");
}
function holdTick() {
  const now = holdNow, line = now.lines[now.at];
  if (now.grip >= HOLD_ENOUGH) { now.spent += HOLD_TICK_MS; now.held += HOLD_TICK_MS; }
  now.grip = Math.max(0, now.grip - HOLD_SLIPS);
  if (now.spent >= holdLineMs(line)) { now.at++; now.spent = 0; }
  if (now.at >= now.lines.length) return holdAnswer("held");
  holdSay(now.lines[now.at], holdMove().says);
  holdArt();
  now.timer = setTimeout(holdTick, HOLD_TICK_MS);
}
function holdDown(x, y) {
  if (!holdNow || holdNow.down || Date.now() - revealSettledAt < REVEAL_SETTLE_MS) return false;
  clearTimeout(holdNow.timer);
  Object.assign(holdNow, { down: true, from: { x, y, way: null } });
  holdTick();
  return true;
}
// How much of the thumb's way was the move that the line asks for. A turn is told by the way that the thumb is going, so it can go round anywhere.
function holdDrag(x, y) {
  const now = holdNow;
  if (!now || !now.down) return;
  const dx = x - now.from.x, dy = y - now.from.y, move = holdMove();
  let done = 0;
  if (move === HOLD_MOVES.turn) {
    if (Math.hypot(dx, dy) < 6) return;
    const way = Math.atan2(dy, dx), before = now.from.way, bend = before === null ? 0 : Math.atan2(Math.sin(way - before), Math.cos(way - before));
    if (Math.abs(bend) < 2) { done = Math.abs(bend); now.turned += bend; } // straight back again is no turn
    now.from.way = way;
  } else {
    done = move === HOLD_MOVES.down ? dy : move === HOLD_MOVES.up ? -dy : Math.abs(dx);
    if (move === HOLD_MOVES.side) now.sway = Math.max(-24, Math.min(24, now.sway + dx / 3));
    else if (done > 0) now.run += dy;
  }
  now.from.x = x; now.from.y = y;
  if (done > 0) now.grip = Math.min(1, now.grip + done / move.far);
  holdArt();
}
// letGo: the thumb came up. Otherwise something else took the screen, and nobody let go of anything.
function holdUp(letGo) {
  const now = holdNow;
  if (!now || !now.down) return;
  if (!letGo) return holdPause();
  clearTimeout(now.timer);
  now.down = false; now.finger = null; now.grip = 0;
  holdArt();
  const line = now.held ? now.lines[now.at] : "";
  holdSay(line, holdMove().says);
  if (now.held < HOLD_MIN_MS) return;
  now.timer = setTimeout(() => {
    holdSay(HOLDS[now.id].loose, "Or leave it, and it goes");
    now.timer = setTimeout(() => holdAnswer("letGo"), HOLD_GRACE_MS);
  }, HOLD_REGRIP_MS);
}

whenPageReady(() => {
  const pad = document.getElementById("hold-pad");
  if (!pad || typeof pad.setPointerCapture !== "function") return;
  pad.addEventListener("pointerdown", event => {
    if (event.button) return;
    event.preventDefault();
    if (holdDown(event.clientX, event.clientY)) { holdNow.finger = event.pointerId; pad.setPointerCapture(event.pointerId); }
  });
  // Only the thumb that took hold: a second finger on the pad is nobody letting go.
  const mine = event => !!holdNow && holdNow.finger === event.pointerId;
  pad.addEventListener("pointermove", event => { if (mine(event)) holdDrag(event.clientX, event.clientY); });
  pad.addEventListener("pointerup", event => { if (mine(event)) holdUp(true); });
  pad.addEventListener("pointercancel", event => { if (mine(event)) holdUp(false); });
  // Safari: a long press would pick the words up, or open a menu, and a pull would move the page.
  for (const type of ["touchstart", "touchmove"]) pad.addEventListener(type, event => event.preventDefault(), { passive: false });
  pad.addEventListener("contextmenu", event => event.preventDefault());
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && holdNow && (holdNow.down || holdNow.held)) holdPause(); });
});
