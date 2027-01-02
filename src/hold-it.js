// Sunsplitter — hold-it.js
// SUN-HOLD-IT-01 (L-103): in a few scenes one of the orders is something that you do with your hands, so you can do it: take hold of
// a handle and bring it to the end of its way, once for each of a few short lines (SUN-HAND-MOVES-01, SUN-PULL-HANDLE-01: Manraj, "This scroll
// mechanic is not working well", 2027-01-01).
//
// - HOLDS[scene] says what is on the pad, the lines, the move that each line asks for, and which of the scene's own buttons it stands for when
//   every line is done (`held`). All the buttons are there as well, always. The pad writes nothing and decides nothing.
// - The handle goes where the thumb goes. At the end of its way the line is done, and the next one comes: pull again, with or without lifting.
// - Nothing is on a clock. Let go halfway, and the handle slides back; what is done stays done. Giving up is a button, never a slip of the thumb.
//   The one thing that takes time is to keep hold (`keep`), and that waits for you: lift your thumb, and it goes on from there.
// - For a thumb or a mouse. The keyboard and a screen reader have the buttons, so the pad is hidden from them.

const HOLD_KNOB = 44; // pixels of the handle, css/paced-reveal.css
const HOLD_KEEP = 2000, HOLD_TICK = 100; // SUN-MORE-HANDS-01: how long one line of keeping hold lasts, and how often it's looked at
const HOLD_REACH = 0.2, HOLD_NEAR = 0.03; // how near the ring comes to the cross, and the dial to its place, before it counts
const HOLD_END = 0.94, HOLD_BACK = 0.4; // how far along its way the handle counts as there, and how far back it goes before the next pull
// What the move is called on the pad: the first time, and after that.
const HOLD_MOVES = {
  down: ["\u2193 Pull it all the way down", "\u2193 Pull again"],
  up: ["\u2191 Push it all the way up", "\u2191 Push again"],
  side: ["\u2192 Slide it across", "\u2190 And back", "\u2192 And across"],
  turn: ["\u21BB Turn it all the way round", "\u21BB Round again"],
  // SUN-MORE-HANDS-01. These three stay where you left them when the thumb comes up.
  keep: ["Put your thumb down, and keep hold", "Keep hold"],
  aim: ["Drag the ring onto the cross", "Bring it back onto the cross"],
  dial: ["\u2194 Slide the dial until it comes in", "\u2194 Slide on, and look for more"]
};
const HOLD_STAYS = ["turn", "keep", "aim", "dial"];
// Where the ring starts for each line (1 is half the way to the edge of the picture), and where on the dial something is.
const HOLD_OFF = [[1.1, -0.8], [-1.1, 0.7], [0.8, 1]], HOLD_SPOTS = [0.62, 0.24, 0.8];

const HOLD_RIDER = {
  elias: `"Let go of it," says Elias. "That's an order, Commander."`,
  mira: `"Nine hundred," says Mira. "A thousand and fifty. You ought to have let go."`,
  sela: `"You are still there," says Sela. "I can tell, because it is still moving."`
};
const holdTether = who => ({
  label: "Bring in the line.", art: "rope", moves: () => ["down", state.flags.tether_rushed ? "down" : "side", "down", "down"],
  lines: () => [
    `The line comes tight. You can feel it right up to the elbow.`,
    state.flags.tether_rushed ? `It's coming too fast. You lean on it.` : `It wants to swing. You don't let it.`,
    HOLD_RIDER[who],
    `You can hear it now, through the deck.`
  ],
  held: c => !c.trust
});
const HOLDS = {
  act2_tether_hand_elias: holdTether("elias"),
  act2_tether_hand_mira: holdTether("mira"),
  act2_tether_hand_sela: holdTether("sela"),
  water_joint: {
    label: "Cover the leak.", art: "pipe", moves: () => ["side", "side", "side", "side"],
    lines: () => [
      `It pushes back. It's like holding somebody's wrist.`,
      `"Thumbs together, love," says Amara. "No. Tighter."`,
      `You can't feel your fingers. You look, and they're all still there.`,
      `"Nearly," says Amara. She has been saying it for some time.`
    ],
    held: c => c.flag.water_joint === "held"
  },
  press_in: {
    label: "Don't let go.", get art() { return pressAir() ? "flap" : "wheel"; }, moves: () => Array(5).fill(pressAir() ? "up" : "turn"),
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
    held: c => c.flag.press_held === "all"
  },
  // SUN-MORE-HANDS-01 (calls 4280 to 4286): six quiet moments. `how` is what the pad says in place of HOLD_MOVES,
  // and `stays`: the handle stays where you let go of it, so a thumb that began in the middle of the pad can take a second go.
  coat_done: {
    label: "Do up the buttons.", stays: true, art: "button", moves: () => Array(4).fill("side"),
    how: ["\u2192 Push the button through", "\u2190 And the next one", "\u2192 And the next one"],
    lines: () => [
      `The brass one's stiff. It goes in.`,
      `The second one's wood. The hole is exactly the right size.`,
      `Elias leans forward a little. He sees you see it, and he leans back.`,
      `The top one's under your chin, so you do it by feel.`
    ],
    held: c => c.text === "Do up every button."
  },
  tune: {
    label: "Turn the handle.", art: "box", moves: () => Array(4).fill("turn"),
    how: ["\u21BB Turn the spoon all the way round", "\u21BB Round again"],
    lines: () => [
      `The spoon's cold. The first pin lifts, and lets go.`,
      `Two notes. Mira's lips are moving. Then she stops them.`,
      `You go round so slowly that you can hear each pin coming.`,
      `Mira's foot has stopped tapping. You hadn't seen it start.`
    ],
    held: c => c.text === "Turn it slowly."
  },
  outside_dark: {
    label: "Keep hold of the rail.", art: "rail", moves: () => Array(4).fill("keep"),
    lines: () => [
      `You can't see your own glove.`,
      `The hull ticks under your hand. It's cooling down.`,
      `Your line goes tight for a moment. There's still somebody on it.`,
      `You count your breaths, and you lose count.`
    ],
    held: c => c.text === "Say nothing. Keep hold of the rail."
  },
  drift_loose: {
    label: "Aim for the vault door.", art: "door", moves: () => Array(3).fill("aim"),
    lines: () => [
      `Ninety meters off, the vault door is about as big as a coin.`,
      `Somebody's elbow goes into your ribs. You line it up again.`,
      `"Ready?" says somebody. Nobody is.`
    ],
    held: c => c.text === "Aim first. Then push gently."
  },
  drift_garden: {
    label: "Blow on the water.", art: "water", moves: () => Array(3).fill("up"),
    how: ["\u2191 Send it along the row", "\u2191 A little farther"],
    lines: () => [
      `It dents where you blow on it, and then it's round again.`,
      isAlive("amara") ? `"Softer, love," says Amara. "It isn't a birthday cake."` : `"Gently," says Tomas. "You'll have it in the lamps."`,
      `It touches a leaf, and it goes round it.`
    ],
    held: c => c.text === "Blow on it, very gently, and send it down the row."
  },
  good_night_after: {
    label: "Turn the radio on.", art: "dial", moves: () => Array(3).fill("dial"),
    lines: () => [
      `It hisses. Vess is holding her breath.`,
      `"That's the pump on deck three," says Vess. "It gets into everything."`,
      `Something clicks, a long way down. Vess takes hold of your sleeve.`
    ],
    held: c => c.text === "Turn the radio on. Stay with her."
  }
};

let holdTimer = 0;
let holdNow = null; // { id, lines, moves, at, pos (0 to 1), from, ready, turned, down, finger, x, y, way } while a scene with a pad is up

function holdParts() { return ["hold-it", "hold-line", "hold-pad", "hold-how"].map(id => document.getElementById(id)); }
function holdStop() { if (holdTimer) clearInterval(holdTimer); holdTimer = 0; }
function holdClear() { holdNow = null; holdStop(); }
// Each line of these starts from a place of its own; the dial only ever starts at its end, and stays where the last thing was.
function holdPlace(now) {
  if (now.moves[now.at] === "aim") [now.offX, now.offY] = HOLD_OFF[now.at % HOLD_OFF.length];
  if (now.moves[now.at] === "keep") now.pos = 0;
}
// Sliding goes across and back: each line starts at the end where the last one stopped.
function holdHome(now) { return now.moves[now.at] === "side" ? now.moves.slice(0, now.at).filter(move => move === "side").length % 2 : 0; }
function holdShow() {
  const [, says, pad, how] = holdParts(), now = holdNow, move = now.moves[now.at], before = now.moves.slice(0, now.at).filter(m => m === move).length, words = HOLDS[now.id].how || HOLD_MOVES[move], left = now.moves.length - now.at;
  const line = now.at || now.moved ? now.lines[now.at] : "";
  if (says.textContent !== line) { says.textContent = line; says.classList.remove("hold-new"); void says.offsetWidth; says.classList.add("hold-new"); }
  const main = document.getElementById("main"); if (says.style && main) says.style.top = `${(main.scrollTop || 0) + 8}px`; // css/turn.css: the top of the picture
  const told = `${before ? words[move === "side" ? 2 - before % 2 : 1] : words[0]} \u00B7 ${left} to go`;
  if (how.textContent !== told) how.textContent = told;
  pad.classList.toggle("held", now.down);
  if (typeof pad.setAttribute === "function") pad.setAttribute("data-move", move);
  if (pad.style && pad.style.setProperty) for (const [name, value] of [["--pos", now.pos.toFixed(3)], ["--turned", `${now.turned.toFixed(2)}rad`], ["--x", now.offX.toFixed(3)], ["--y", now.offY.toFixed(3)], ["--all", ((now.at + (move === "keep" ? now.pos : 0)) / now.moves.length).toFixed(3)], ["--near", holdNear(now).toFixed(2)]]) pad.style.setProperty(name, value);
}

// How near the dial is to the next thing on it, 0 to 1.
function holdNear(now) { return now.moves[now.at] === "dial" ? Math.max(0, 1 - Math.abs(now.pos - HOLD_SPOTS[now.at % HOLD_SPOTS.length]) / 0.3) : 0; }

// The scene has just been drawn (showScene, src/engine.js).
function holdDraw(id) {
  holdClear();
  const [box, says, pad] = holdParts(), its = HOLDS[id], what = its && holdButton(its) ? its : null; // a later run can have another order in that button's place
  if (!box) return;
  box.classList.toggle("hidden", !what);
  says.textContent = ""; // before anything else: while there's a line, the scene's own words are out of sight (css/turn.css)
  if (!what) return;
  holdNow = { id, lines: what.lines(), moves: what.moves(), at: 0, pos: 0, moved: false, ready: true, turned: 0, offX: 0, offY: 0, down: false };
  holdPlace(holdNow);
  document.getElementById("hold-label").textContent = what.label;
  if (typeof pad.setAttribute === "function") pad.setAttribute("data-art", what.art);
  holdShow();
}
// The button that the pad stands for, if it's on the screen and can be pressed.
function holdButton(what) { return gameplayChoiceButtons().filter(button => !button.disabled).map(button => button.__ssChoice).find(c => c && what.held(c)); }
// A page, the menu or the title is over the pad: nothing is done behind it.
function holdCovered() {
  return document.getElementById("game-screen").classList.contains("hidden") || !!openModalDialogElement() || ["crew-panel", "stat-panel"].some(id => crewPanelIsOpen(document.getElementById(id)));
}
// Every line is done. The answer is one of the buttons on the screen, with the numbers that are on it.
function holdAnswer() {
  if (holdCovered()) return holdUp();
  const { id } = holdNow, choice = holdButton(HOLDS[id]);
  holdClear();
  if (state.scene === id && choice) makeChoice(choice);
}
function holdDown(x, y) {
  if (!holdNow || holdNow.down || holdCovered() || Date.now() - revealSettledAt < REVEAL_SETTLE_MS) return false;
  Object.assign(holdNow, { down: true, x, y, way: null });
  if (holdNow.moves[holdNow.at] === "keep") { holdNow.moved = true; holdStop(); holdTimer = setInterval(holdKeep, HOLD_TICK); }
  holdShow();
  return true;
}
// Your thumb is down, and that's all that's asked.
function holdKeep() {
  const now = holdNow;
  if (!now || !now.down) return holdStop();
  if (holdCovered()) return holdUp();
  now.pos += HOLD_TICK / HOLD_KEEP;
  if (now.pos > 1 - HOLD_TICK / HOLD_KEEP / 2) return holdNext();
  holdShow();
}
// This line is done: on to the next one, or to the answer.
function holdNext() {
  const now = holdNow;
  now.at++;
  if (now.at >= now.moves.length) return holdAnswer();
  holdPlace(now);
  holdShow();
}
// The handle goes as far as the thumb does. A wheel goes round as the thumb goes round its middle, whichever way.
function holdDrag(x, y) {
  const now = holdNow;
  if (!now || !now.down) return;
  const art = document.getElementById("hold-art").getBoundingClientRect(), move = now.moves[now.at], home = holdHome(now);
  if (move === "keep") return; // it may lie as it likes
  if (move === "aim") {
    // The ring goes exactly as far as the thumb. What counts is how near it came on the way, so a quick thumb doesn't jump over it.
    const half = art.width / 4, fromX = now.offX, fromY = now.offY, goX = (x - now.x) / half, goY = (y - now.y) / half, long = goX * goX + goY * goY;
    if (!long) return;
    const part = Math.max(0, Math.min(1, -(fromX * goX + fromY * goY) / long)), near = Math.hypot(fromX + goX * part, fromY + goY * part);
    now.offX = Math.max(-1.6, Math.min(1.6, fromX + goX)); now.offY = Math.max(-1.6, Math.min(1.6, fromY + goY)); now.x = x; now.y = y; now.moved = true;
    return near < HOLD_REACH ? holdNext() : holdShow();
  }
  if (move === "dial") {
    const from = now.pos, spot = HOLD_SPOTS[now.at % HOLD_SPOTS.length];
    now.pos = Math.max(0, Math.min(1, from + (x - now.x) / Math.max(40, art.width - HOLD_KNOB))); now.x = x; now.y = y;
    if (now.pos !== from) now.moved = true; // however slowly
    if (Math.abs(now.pos - spot) < HOLD_NEAR || (from - spot) * (now.pos - spot) < 0) { now.pos = spot; return holdNext(); }
    return holdShow();
  }
  if (move === "turn") {
    const dx = x - art.left - art.width / 2, dy = y - art.top - art.height / 2;
    if (Math.hypot(dx, dy) < 12) { now.way = null; return; }
    const way = Math.atan2(dy, dx), bend = now.way === null ? 0 : Math.atan2(Math.sin(way - now.way), Math.cos(way - now.way));
    now.way = way; now.turned += bend; now.pos = Math.min(1, now.pos + Math.abs(bend) / (2 * Math.PI));
  } else {
    const far = (move === "side" ? art.width : art.height) - HOLD_KNOB, gone = move === "side" ? x - now.x : move === "up" ? now.y - y : y - now.y;
    now.pos = Math.max(0, Math.min(1, now.pos + gone / Math.max(40, far)));
    now.x = x; now.y = y;
  }
  const done = Math.abs(now.pos - home);
  if (done > 0.08) now.moved = true;
  if (done < HOLD_BACK) now.ready = true;
  if (now.ready && done >= HOLD_END) {
    now.at++; now.ready = false;
    if (now.at >= now.moves.length) return holdAnswer();
    const next = now.moves[now.at];
    if (next === "turn" || next !== move) { now.pos = holdHome(now); now.ready = true; now.way = null; } // another way of moving starts from its own place
    if (next === "side") now.ready = true;
  }
  holdShow();
}
// The thumb came up, or something else took the screen: the handle slides back, and what is done stays done.
function holdUp() {
  const now = holdNow;
  if (!now || !now.down) return;
  holdStop();
  Object.assign(now, { down: false, finger: null, ready: true, way: null });
  if (now.at >= now.moves.length) now.at = now.moves.length - 1;
  if (!HOLDS[now.id].stays && !HOLD_STAYS.includes(now.moves[now.at])) now.pos = holdHome(now);
  if (!now.at) now.moved = false;
  holdShow();
}

whenPageReady(() => {
  const pad = document.getElementById("hold-pad");
  if (!pad || typeof pad.setPointerCapture !== "function") return;
  pad.addEventListener("pointerdown", event => {
    if (event.button) return;
    event.preventDefault();
    if (holdDown(event.clientX, event.clientY)) { holdNow.finger = event.pointerId; pad.setPointerCapture(event.pointerId); }
  });
  // Only the thumb that took hold counts.
  const mine = event => !!holdNow && holdNow.finger === event.pointerId;
  pad.addEventListener("pointermove", event => { if (mine(event)) holdDrag(event.clientX, event.clientY); });
  for (const type of ["pointerup", "pointercancel"]) pad.addEventListener(type, event => { if (mine(event)) holdUp(); });
  // Safari: a long press would pick the words up, or open a menu, and a pull would move the page.
  for (const type of ["touchstart", "touchmove"]) pad.addEventListener(type, event => event.preventDefault(), { passive: false });
  pad.addEventListener("contextmenu", event => event.preventDefault());
});
