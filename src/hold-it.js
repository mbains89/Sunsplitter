// Sunsplitter — hold-it.js
// SUN-HOLD-IT-01 (L-103): in a few scenes one of the orders is something that you hold on to, so you can hold it: press the pad, and
// keep your thumb there while a few short lines go by. Letting go is an answer too.
//
// - HOLDS[scene] says what is on the pad, the lines, and which two of the scene's own buttons it stands for: `held` when you get to the
//   end, `letGo` when you don't. Both buttons are there as well, always, and do exactly the same. The pad writes nothing and decides nothing.
// - A tap is not a hold: before HOLD_MIN_MS nothing has happened yet. After that, letting go gives you HOLD_GRACE_MS to take it again.
// - A call, a notification or another app is not letting go: the pad waits where it was.
// - For a thumb or a mouse. The keyboard and a screen reader have the buttons, so the pad is hidden from them.

const HOLD_MIN_MS = 1200;
const HOLD_GRACE_MS = 2600;
const holdLineMs = line => 1000 + line.split(" ").length * 200;

const HOLD_RIDER = {
  elias: `"Steady," says Elias. "Steady."`,
  mira: `"Nine hundred," says Mira. "Eight-fifty. Don't tell me that you're tired."`,
  sela: `"I can see in at the windows," says Sela. "Something is moving."`
};
const holdTether = who => ({
  label: "Put your hand on the winch, and hold it.", loose: "The drum's running. Take hold again.",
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
    label: "Put your hands round it, and hold on.", loose: "It's all coming out. Take hold again.",
    lines: () => [
      `It pushes back. It's like holding somebody's wrist.`,
      `"Thumbs together, love," says Amara. "No. Tighter."`,
      `You can't feel your fingers. You look, and they're all still there.`,
      `"Nearly," says Amara. She has been saying it for some time.`
    ],
    held: c => c.flag.water_joint === "held", letGo: c => c.flag.water_joint === "trays"
  },
  press_in: {
    label: "Don't let go.", loose: "It's coming down. Take hold again.",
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

let holdNow = null; // { id, lines, at, held (ms), down, timer, loose } while a scene with a pad is up

function holdParts() { return ["hold-it", "hold-line", "hold-pad", "hold-how"].map(id => document.getElementById(id)); }
function holdSay(line, how) {
  const [, says, pad, hint] = holdParts();
  if (says.textContent !== line) { says.textContent = line; says.classList.remove("hold-new"); void says.offsetWidth; says.classList.add("hold-new"); }
  hint.textContent = how;
  pad.classList.toggle("held", holdNow.down);
}
function holdClear() { if (holdNow) clearTimeout(holdNow.timer); holdNow = null; }

// The scene has just been drawn (showScene, src/engine.js).
function holdDraw(id) {
  holdClear();
  const [box, says, pad, hint] = holdParts(), what = HOLDS[id];
  if (!box) return;
  box.classList.toggle("hidden", !what);
  if (!what) return;
  holdNow = { id, lines: what.lines(), at: 0, held: 0, down: false, timer: 0 };
  document.getElementById("hold-label").textContent = what.label;
  says.textContent = ""; hint.textContent = "Press here, and keep your thumb down";
  pad.classList.remove("held");
}
function holdAnswer(kind) {
  const { id } = holdNow, list = scenes[id].choices;
  holdClear();
  if (state.scene === id) makeChoice(list.find(HOLDS[id][kind]));
}
function holdStep() {
  const now = holdNow;
  if (now.at >= now.lines.length) return holdAnswer("held");
  holdSay(now.lines[now.at], "Keep holding");
  now.timer = setTimeout(() => { now.held += holdLineMs(now.lines[now.at]); now.at++; holdStep(); }, holdLineMs(now.lines[now.at]));
}
function holdDown() {
  if (!holdNow || holdNow.down || Date.now() - revealSettledAt < REVEAL_SETTLE_MS) return false;
  clearTimeout(holdNow.timer);
  Object.assign(holdNow, { down: true, since: Date.now() });
  holdStep();
  return true;
}
// letGo: the thumb came up. Otherwise something else took the screen, and nobody let go of anything.
function holdUp(letGo) {
  const now = holdNow;
  if (!now || !now.down) return;
  clearTimeout(now.timer);
  now.down = false;
  if (!letGo) return holdSay("", "Press here to take hold again");
  if (!now.held && Date.now() - now.since < HOLD_MIN_MS) return holdSay("", "Press here, and keep your thumb down");
  now.held = now.held || 1;
  holdSay(HOLDS[now.id].loose, "Or leave it, and it goes");
  now.timer = setTimeout(() => holdAnswer("letGo"), HOLD_GRACE_MS);
}

whenPageReady(() => {
  const pad = document.getElementById("hold-pad");
  if (!pad || typeof pad.setPointerCapture !== "function") return;
  pad.addEventListener("pointerdown", event => {
    if (event.button) return;
    event.preventDefault();
    if (holdDown()) pad.setPointerCapture(event.pointerId);
  });
  pad.addEventListener("pointerup", () => holdUp(true));
  pad.addEventListener("pointercancel", () => holdUp(false));
  // Safari: a long press would pick the words up, or open a menu.
  pad.addEventListener("touchstart", event => event.preventDefault(), { passive: false });
  pad.addEventListener("contextmenu", event => event.preventDefault());
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { holdUp(false); if (holdNow) clearTimeout(holdNow.timer); } });
});
