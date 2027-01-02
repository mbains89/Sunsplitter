// Sunsplitter — memory-board.js
// SUN-MEMORY-BOARD-01 (L-054; owner rulings 2026-11-25 D1(a) D2(a) D3(a) D8(a) D9(a)): the memory
// board. A post-run screen reached from What Remains and, once a run has ended, from the title. It
// is never on the game screen, the status bar, the meta bar or any other in-run surface (L-047).
//
// It shows what the ship memory store (src/ship-memory.js) holds and nothing else:
// - the eight endings as tiles: reached ones lit with their picture and title, the one the last run reached
//   marked, the rest dim and empty (no text, so an unreached ending is never named);
// - the five great forks: the branch the last run took (lit), branches earlier runs took (dim),
//   and one unnamed marker while any branch of that fork has never been taken (D9(a));
// - the shelf (SUN-SHELF-01): one small object for each thing that finished runs left behind (src/keepsakes.js);
// - the first night (SUN-FIRST-NIGHT-01): what runs have found out about it, one question, and the player's answer (src/first-night.js);
// - "Forget this ship", only when opened from the title, behind a confirm (D8(a)).
// A branch is named only once some run has taken it. No count, date or cause of death is printed.
//
// renderMemoryBoard() is the one function here that reads the store (the isolation check pins it).

const MEMORY_BOARD_ENDING_TITLES = {
  yellow_circle: "The Yellow Circle",
  landfall: "Landfall",
  living_ship: "The Living Ship",
  quiet_ship: "The Quiet Ship",
  still_burning: "Still Burning",
  fracture: "Fracture",
  long_dark: "The Long Dark",
  way_back: "The Way Back"
};
const MEMORY_BOARD_ENDING_COUNT = 8;
// Row label, then each branch's label in the store's branch order. D1(a): the crisis is the Act 3
// one, named by its event as What Remains names it (SUN-RECAP-HONESTY-01). D2(a): the tether
// fork is the catch.
const MEMORY_BOARD_FORKS = [
  { fork: "crisis", label: "The crisis", branches: { breath: "The biofilm", custody: "The thermal-spine overload" } },
  { fork: "vault", label: "The vault fault", branches: { future: "The restart package kept", living: "Habitation kept", split: "Both degraded", behind: "Everybody behind the vault" } },
  { fork: "tether", label: "The tether", branches: { slow: "The slow catch", hard: "The hard catch", push: "The push from his end", bunks: "The bunks thrown out" } },
  { fork: "lethal", label: "The hard calls" },
  { fork: "final", label: "The last order", branches: { hold: "The course held", comfort: "Speed and comfort", transmission: "A final transmission", endure: "One day at a time", turn: "Back to Earth" } }
];
// D3(a): a hard call reads "came back" or "did not come back". Fixed order; a person no run has
// faced is never named.
const MEMORY_BOARD_LETHAL_ORDER = ["lena", "tomas", "elias", "mira"];
const MEMORY_BOARD_LETHAL_FIRST = { lena: "Lena", tomas: "Tomas", elias: "Elias", mira: "Mira" };
const MEMORY_BOARD_LETHAL_OUTCOMES = { lived: "came back", lost: "did not come back" };
const MEMORY_BOARD_MARKER_LABEL = "Something else was possible here";
const MEMORY_BOARD_DIM_ENDING_LABEL = "An ending not yet reached";
const MEMORY_BOARD_RUN_LABEL = { title: "Last run", "what-remains": "This run" };
const MEMORY_BOARD_BACK_LABEL = { title: "Back to title", "what-remains": "Return to what remains" };
const MEMORY_BOARD_OPENERS = { title: "btn-memory-board", "what-remains": "btn-memory-board-remains" };

// SUN-ENDINGS-01: one line under the endings, by the ending the last run reached. It says that this was
// one way through and never what another way holds: no unreached ending, branch or person is named.
const MEMORY_BOARD_NEXT_ALL = "You have seen every way this ends. You have not met everyone these people could be.";
const MEMORY_BOARD_NEXT = {
  yellow_circle: "You know this ship with the circles on its walls. There were other things to hold on to.",
  landfall: "You put them on the ground. There was more than one way to be with them on the way there.",
  living_ship: "You know what the warmth cost, this time.",
  quiet_ship: "It went dark. Some of what was lost on the way there did not have to be.",
  still_burning: "They held. It was not the only way to hold them.",
  fracture: "They stopped telling you things. There was a point where they still did.",
  long_dark: "You kept them alive. You do not know what else they would have done for you.",
  way_back: "You took them back, and you looked. There was more than one way to have made that trip with them."
};

// ─── SUN-ENDINGS-EARNED-01: something else was possible ───
// One line on What Remains about one other way that this run was open to, or was until something you did. It says what stood
// in the way, in this run's own facts, and never names an ending or says what is at the end of the other way. The first
// line that is true and belongs to an ending this device has not reached; when it has reached them all, the first true one.
const OTHER_ROADS = [
  ["landfall", () => {
    const f = state.flags, why = landfallObstacle();
    if (!why) return f.final === "hold" ? "" : `The landing plan is still up on the board. The hull would have stood it, and there were enough of you. It only wanted the order.`;
    return {
      vent: `The landing plan is still up on the board. It wants six stations, and people who answer when somebody calls them. It was never the hull that was short of that. It was the lower ring.`,
      hands: `The landing plan is still up on the board. It wants six people, one to a column. There were more than enough of you, once.`,
      spent: `The landing plan is still up on the board. The first line of it asks for the restart package. There was one, until the night when you burned it to keep people warm.`,
      embryos: `The landing plan is still up on the board. The first line of it asks for sixty-five percent of a vault, and you had ${numberWord(state.embryos)}.`,
      hull: `The landing plan is still up on the board. Everything on it has a tick, down as far as the hull. It asks for thirty-five percent, and a bit over for the braking.`,
      crew: `The landing plan is still up on the board. There was enough of the vault, and there was enough of the hull. It says that everybody has to do what the next person tells them, for nineteen minutes.`,
      willing: `The landing plan is still up on the board. It wants six people, one to a column. There were enough of you. There weren't six who'd have done it for you.`,
      asked: `The landing plan is still up on the board, with a blank at the top of every column. They might have said yes. Nobody ever got them all in one room and asked.`
    }[why] || "";
  }],
  ["yellow_circle", () => {
    const f = state.flags;
    if (f.crisis === "vent" || !isAlive("sela") || f.vault_sacrifice === "future") return "";
    return f.sun_doctrine === "scrubbed" ? `${isAlive("elias") ? "Elias still has most of" : "There's still most of"} a tin of gray paint. You can see where the circles were. Sela would have painted four hundred, so that nobody could tell which of them mattered. She had already been to look for a bigger pot.`
      : f.sela_attention === "ignored" ? `Early on, Sela asked you to come and sit with her, and you had numbers to look at. She has never mentioned it. She still sits on the left, and leaves the rest of the step.`
      : anyLeftBehind() ? `Sela goes round with the lamp in the evenings, and there's one name that she won't say until you've gone past.` : "";
  }],
  ["way_back", title => state.flags.final !== "turn" && state.integrity >= 24 && state.survivors >= 5
    ? `${title === "Landfall" ? "The ship could have turned round, and gone the other way" : "The ship would still turn round, if anybody asked her to"}. ${isAlive("jiro") ? "Jiro worked it out once, and didn't show it to anyone." : isAlive("mira") ? "Mira worked it out once, and didn't show it to anyone." : "Somebody worked it out once, on the back of a duty sheet."}` : ""],
  ["living_ship", () => state.flags.vault_sacrifice === "future" ? `There was power for the vault or the people, that night. You know what the vault cost. You'll never know what they'd have talked about at supper, if it had been warm.` : ""],
  ["still_burning", () => state.cohesion < 48 && ["suppress", "truth"].includes(state.flags.reckon) ? `There was a night when there were two kettles going in the galley, and everybody was in the one room. They'd have stayed, if you had asked them to.` : ""],
  ["quiet_ship", () => state.survivors >= 5 ? `You never found out how it would have been with only three or four of you. ${isAlive("elias") ? "Elias" : "Somebody"} drew up a rota for that, near the start. It's still at the back of the drawer.` : ""]
];
function otherRoadLine(title) {
  if (!title) return "";
  const seen = shipMemoryRead().endings, here = SHIP_MEMORY_ENDINGS[title];
  const open = OTHER_ROADS.filter(([id]) => id !== here).map(([id, line]) => ({ id, line: line(title) })).filter(road => road.line);
  const road = open.find(({ id }) => !seen[id]) || open[0];
  return road ? road.line : "";
}

let memoryBoardOrigin = "title";
let memoryBoardConfirmBackground = [];

function memoryBoardElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function memoryBoardClear(el) {
  if (!el) return;
  if (typeof el.replaceChildren === "function") el.replaceChildren();
  else el.textContent = "";
}

function memoryBoardOriginVisible(origin) {
  const el = document.getElementById(origin === "what-remains" ? "what-remains-screen" : "title-screen");
  return !!(el && !el.classList.contains("hidden"));
}

// SUN-FIRST-NIGHT-01 (L-070). `night` is the store's record. Only what was found is listed, and nothing says how
// much there is. An answer is met with something from the list; the right one, once it's been shown, with the whole account.
function renderMemoryNight(night, remembers) {
  const box = document.getElementById("memory-night");
  if (!box) return;
  const shown = remembers && night.found.length > 0;
  box.classList.toggle("hidden", !shown);
  paintNight("memory-night", night, shown);
}
// SUN-LATE-BOAT-PAYS-01: the same after a run, on a page of its own, with what the run walked past. There's no page once it is known
// what happened, but for the time that the answer is found.
const NIGHT_LEAD = "Something tore the docking ring open, and Marcus Rourke died of it. Nobody aboard knows what it was.";
// SUN-LATER-UPDATE-03: after door six somebody aboard does know, whether or not the question has been answered here.
const NIGHT_LEAD_SEEN = "Something tore the docking ring open, and Marcus Rourke died of it. You've been down to door six, and now you know what it was.";
let nightSaidAfter = ""; // the run after which the question was answered, so that the page doesn't go away under the answer
const NIGHT_ON = "You'll know that, the next time you wake up here.";
function renderRemainsNight(night, remembers) {
  const part = name => document.getElementById(`remains-night-${name}`);
  if (!part("lead")) return;
  const f = state.flags || {}, now = nightList(f.night_found), met = nightList(f.night_met).filter(id => !now.includes(id));
  const shown = remembers && shipMemoryLastIsThisRun() && (night.found.length > 0 || met.length > 0) && !(f.night_door === "told" && !now.length && !met.length) && !(nightSolved(night) && nightEnough(nightList(f.night_known)) && nightSaidAfter !== shipMemoryRunPrint());
  part("lead").textContent = !shown ? "" : ["arrived", "crew", "lit"].includes(f.night_door) ? NIGHT_LEAD_SEEN : NIGHT_LEAD;
  // What this run found stands over the question, and what the runs before it found under the answers, so that the question is in sight on a phone.
  paintNight("remains-night", night, shown && night.found.length > 0, now);
  memoryBoardClear(part("before"));
  const before = shown && !nightSolved(night) ? night.found.filter(id => !now.includes(id)) : [];
  for (const id of before) part("before").appendChild(memoryBoardElement("li", "", NIGHT_CLUES[id].board));
  part("earlier").classList.toggle("hidden", !before.length);
  part("missed").textContent = shown && met.length && !nightSolved(night) ? `${NIGHT_CLUES[met[0]].missed} It'll be there again, the next time.` : "";
  if (shown && nightSolved(night)) part("verdict").appendChild(memoryBoardElement("p", "", NIGHT_ON));
}
function paintNight(at, night, shown, only = night.found) {
  const solved = nightSolved(night);
  const part = name => document.getElementById(`${at}-${name}`);
  part("question").textContent = "";
  for (const name of ["found", "answers", "verdict"]) memoryBoardClear(part(name));
  if (!shown) return;
  for (const id of only) part("found").appendChild(memoryBoardElement("li", "", NIGHT_CLUES[id].board));
  part("question").textContent = NIGHT_QUESTION;
  for (const [answer, words] of Object.entries(NIGHT_ANSWERS)) {
    if (solved && answer !== night.answer) continue;
    const button = memoryBoardElement("button", "btn", words);
    button.type = "button";
    button.id = `${at}-${answer}`;
    button.setAttribute("aria-pressed", String(answer === night.answer));
    button.onclick = () => answerMemoryNight(answer, at);
    part("answers").appendChild(button);
  }
  if (!solved) {
    if (nightVerdict(night)) part("verdict").appendChild(memoryBoardElement("p", "", nightVerdict(night)));
    return;
  }
  const picture = memoryBoardElement("img");
  picture.src = NIGHT_IMAGE;
  picture.alt = "The ship from outside, with the docking ring torn open.";
  part("verdict").appendChild(picture);
  const over = at === "remains-night" && state.flags.night_door === "arrived"; // the heaters have gone off
  for (const line of over ? NIGHT_ACCOUNT.slice(0, -1) : NIGHT_ACCOUNT) part("verdict").appendChild(memoryBoardElement("p", "", line));
}

function answerMemoryNight(answer, at = "memory-night") {
  shipMemoryAnswerNight(answer);
  if (at === "remains-night") nightSaidAfter = shipMemoryRunPrint();
  renderMemoryBoard(at === "memory-night" ? memoryBoardOrigin : "what-remains");
  const button = document.getElementById(`${at}-${answer}`);
  if (button && typeof button.focus === "function") button.focus({ preventScroll: true });
  const says = document.getElementById(`${at}-verdict`);
  if (!nightSolved(shipMemoryCurrent()?.night) && says && typeof says.scrollIntoView === "function") says.scrollIntoView({ block: "nearest" });
}

// Read the store, set the two entry buttons, and build the board for `origin` ("title" or
// "what-remains"). Returns true when the ship remembers a finished run.
function renderMemoryBoard(origin) {
  const memory = shipMemoryRead();
  const last = memory.last;
  const remembers = memory.runs >= 1 && !!last;
  for (const id of Object.values(MEMORY_BOARD_OPENERS)) {
    const button = document.getElementById(id);
    if (button) button.classList.toggle("hidden", !remembers);
  }
  const where = origin === "what-remains" ? "what-remains" : "title";
  const runLabel = MEMORY_BOARD_RUN_LABEL[where === "what-remains" && !shipMemoryLastIsThisRun() ? "title" : where];

  const endingsEl = document.getElementById("memory-endings");
  if (endingsEl) {
    memoryBoardClear(endingsEl);
    // Reached endings in first-reached order, then the dim ones, so a tile's place names nothing.
    const reached = Object.keys(memory.endings).filter(id => MEMORY_BOARD_ENDING_TITLES[id]);
    for (const id of reached) {
      const tile = memoryBoardElement("li", "memory-ending is-lit"), picture = memoryBoardElement("img");
      picture.alt = "";
      setManagedImageSource(picture, ENDING_ART[MEMORY_BOARD_ENDING_TITLES[id]]);
      tile.appendChild(picture);
      tile.appendChild(memoryBoardElement("span", "memory-ending-title", MEMORY_BOARD_ENDING_TITLES[id]));
      if (remembers && last.ending === id) {
        tile.classList.add("is-this-run");
        tile.appendChild(memoryBoardElement("span", "memory-this-run", runLabel));
      }
      endingsEl.appendChild(tile);
    }
    for (let i = reached.length; i < MEMORY_BOARD_ENDING_COUNT; i++) {
      const tile = memoryBoardElement("li", "memory-ending is-dim");
      tile.setAttribute("aria-label", MEMORY_BOARD_DIM_ENDING_LABEL);
      endingsEl.appendChild(tile);
    }
  }

  const nextEl = document.getElementById("memory-next");
  if (nextEl) {
    const all = Object.keys(MEMORY_BOARD_ENDING_TITLES).every(id => memory.endings[id]);
    nextEl.textContent = !remembers ? "" : all ? MEMORY_BOARD_NEXT_ALL : MEMORY_BOARD_NEXT[last.ending] || "";
    nextEl.classList.toggle("hidden", !nextEl.textContent);
  }

  // SUN-SHELF-01: what runs have left behind, this run's first. Nothing says that there is more to find.
  const shelfEl = document.getElementById("memory-shelf");
  if (shelfEl) {
    memoryBoardClear(shelfEl);
    const left = (remembers && last.kept) || [];
    for (const id of [...left, ...memory.kept.filter(kept => !left.includes(kept)).reverse()]) {
      const item = memoryBoardElement("li", `memory-keepsake${left.includes(id) ? " is-lit" : ""}`, KEEPSAKE_WORDS[id]);
      if (left.includes(id)) item.appendChild(memoryBoardElement("span", "sr-only", ` ${runLabel}.`));
      shelfEl.appendChild(item);
    }
    for (const el of [shelfEl, document.getElementById("memory-shelf-heading")]) if (el) el.classList.toggle("hidden", !memory.kept.length);
  }

  renderMemoryNight(memory.night, remembers); // SUN-FIRST-NIGHT-01
  if (origin === "what-remains") renderRemainsNight(memory.night, remembers); // SUN-LATE-BOAT-PAYS-01

  let anyUntaken = false;
  const forksEl = document.getElementById("memory-forks");
  if (forksEl) {
    memoryBoardClear(forksEl);
    const lastForks = (remembers && last.forks) || {};
    for (const spec of MEMORY_BOARD_FORKS) {
      const row = memoryBoardElement("li", "memory-fork");
      row.setAttribute("data-fork", spec.fork);
      row.appendChild(memoryBoardElement("h3", "memory-fork-label", spec.label));
      const list = memoryBoardElement("ul", "memory-branches");
      const lit = [];
      const earlier = [];
      let untaken = false;
      if (spec.fork === "lethal") {
        const taken = memory.forks.lethal || {};
        const thisRun = lastForks.lethal || {};
        for (const who of MEMORY_BOARD_LETHAL_ORDER) {
          for (const outcome of Object.keys(MEMORY_BOARD_LETHAL_OUTCOMES)) {
            const label = `${MEMORY_BOARD_LETHAL_FIRST[who]} — ${MEMORY_BOARD_LETHAL_OUTCOMES[outcome]}`;
            if (thisRun[who] === outcome) lit.push(label);
            else if (taken[who] && taken[who][outcome]) earlier.push(label);
            else untaken = true;
          }
        }
      } else {
        const taken = memory.forks[spec.fork] || {};
        for (const branch of Object.keys(spec.branches)) {
          if (lastForks[spec.fork] === branch) lit.push(spec.branches[branch]);
          else if (taken[branch]) earlier.push(spec.branches[branch]);
          else untaken = true;
        }
      }
      if (!lit.length) list.appendChild(memoryBoardElement("li", "memory-branch is-none", `Not reached ${runLabel.toLowerCase()}`));
      for (const label of lit) {
        const item = memoryBoardElement("li", "memory-branch is-lit", label);
        item.appendChild(memoryBoardElement("span", "sr-only", `, ${runLabel.toLowerCase()}`));
        list.appendChild(item);
      }
      for (const label of earlier) list.appendChild(memoryBoardElement("li", "memory-branch is-dim", label));
      if (untaken) {
        anyUntaken = true;
        const marker = memoryBoardElement("li", "memory-branch memory-marker");
        marker.setAttribute("aria-label", MEMORY_BOARD_MARKER_LABEL);
        const glyph = memoryBoardElement("span", "", "◌");
        glyph.setAttribute("aria-hidden", "true");
        marker.appendChild(glyph);
        list.appendChild(marker);
      }
      row.appendChild(list);
      forksEl.appendChild(row);
    }
  }

  const legend = document.getElementById("memory-legend");
  if (legend) legend.classList.toggle("hidden", !anyUntaken);

  const back = document.getElementById("memory-back");
  if (back) back.textContent = MEMORY_BOARD_BACK_LABEL[where];
  // D8(a): the reset is offered only from the title, outside any run.
  const forget = document.getElementById("memory-forget");
  if (forget) forget.classList.toggle("hidden", where !== "title" || !remembers);
  return remembers;
}

// Opened only from a post-run surface that is on screen: the title or What Remains.
function openMemoryBoard(origin) {
  if (origin !== "title" && origin !== "what-remains") return false;
  if (!memoryBoardOriginVisible(origin)) return false;
  hideMemoryForgetConfirm(false);
  if (!renderMemoryBoard(origin)) return false;
  memoryBoardOrigin = origin;
  showScreen("memory");
  return true;
}

function closeMemoryBoard() {
  const screen = document.getElementById("memory-screen");
  if (!screen || screen.classList.contains("hidden")) return false;
  hideMemoryForgetConfirm(false);
  const origin = memoryBoardOrigin;
  if (origin === "what-remains") showScreen("what-remains");
  else showTitleScreen();
  const opener = document.getElementById(MEMORY_BOARD_OPENERS[origin]);
  if (opener && !opener.classList.contains("hidden") && typeof opener.focus === "function") opener.focus();
  return true;
}

function showMemoryForgetConfirm() {
  const panel = document.getElementById("memory-forget-confirm");
  const screen = document.getElementById("memory-screen");
  if (!panel || !screen || screen.classList.contains("hidden") || memoryBoardOrigin !== "title") return false;
  // The rest of the board sits behind the dialog until it closes.
  memoryBoardConfirmBackground = Array.from(screen.children || [])
    .filter(el => el !== panel).map(el => [el, !!el.inert]);
  memoryBoardConfirmBackground.forEach(([el]) => { el.inert = true; });
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  focusModalDialog("memory-forget-confirm");
  return true;
}

function hideMemoryForgetConfirm(restoreFocus = true) {
  const panel = document.getElementById("memory-forget-confirm");
  if (!panel) return;
  const wasOpen = panel.classList.contains("visible");
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  memoryBoardConfirmBackground.forEach(([el, inert]) => { el.inert = inert; });
  memoryBoardConfirmBackground = [];
  if (!wasOpen) return;
  if (restoreFocus) restoreModalDialogFocus("memory-forget-confirm");
  else if (typeof modalDialogOpeners === "object") delete modalDialogOpeners["memory-forget-confirm"];
}

function cancelMemoryForget() {
  hideMemoryForgetConfirm(true);
  return false;
}

// Clears the memory key, the kept private hours and the marks of what has been read, then returns to the title, where the board's entry is now hidden.
function confirmMemoryForget() {
  hideMemoryForgetConfirm(false);
  // The ship's own memory goes last: the board is opened from it, so it's still there to try again if one of the others couldn't go.
  const forgot = [
    privateHoursForget(), // SUN-READ-AGAIN-01
    readBeforeForget() // SUN-READ-BEFORE-01
  ].every(Boolean) && shipMemoryForget();
  memoryBoardOrigin = "title";
  closeMemoryBoard();
  const status = document.getElementById("title-save-status");
  if (status) {
    // SUN-REVIEW-GPT-SAVES-01: it says so only when all three are gone.
    status.classList.toggle("error", !forgot);
    status.textContent = forgot ? "The ship has forgotten. Saved runs and settings are kept."
      : "Some of what the ship remembers is still on this device. Try again.";
  }
  return forgot;
}

// Reuse the title dialogs' keyboard handling (SUN-TUTORIAL-DIALOG-01): Tab stays inside the
// confirm, Escape cancels it, and focus starts on Cancel and returns to "Forget this ship".
(function wireMemoryBoardDialog() {
  if (typeof MODAL_DIALOG_PRIMARY === "object") MODAL_DIALOG_PRIMARY["memory-forget-confirm"] = "memory-forget-cancel";
  if (typeof MODAL_DIALOG_CANCEL === "object") MODAL_DIALOG_CANCEL["memory-forget-confirm"] = () => cancelMemoryForget();
})();

// The entry buttons follow the store whenever the title or What Remains is shown. Leaving the
// board for any other screen also closes its confirm.
onScreenChange({
  before(id) { if (id !== "memory") hideMemoryForgetConfirm(false); },
  after(id) {
    if (id === "title" || id === "what-remains") renderMemoryBoard(id);
    if (id === "what-remains") remainsPart("what-remains-road", otherRoadLine(document.getElementById("ending-title").textContent)); // SUN-ENDINGS-EARNED-01
  }
});

// Escape on the board goes back where it was opened from. An open confirm takes Escape first.
function handleMemoryBoardKeydown(event) {
  if (!event || event.key !== "Escape" || event.defaultPrevented || event.repeat) return false;
  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  const screen = document.getElementById("memory-screen");
  if (!screen || screen.classList.contains("hidden")) return false;
  if (openModalDialogElement()) return false;
  if (typeof event.preventDefault === "function") event.preventDefault();
  return closeMemoryBoard();
}
(function wireMemoryBoardKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleMemoryBoardKeydown);
})();

// SUN-LOG-LINE-01 (L-054): one line in the log, in the player's own words, for whoever commands the ship next. The next
// run finds it where the command log is read (shipRemembersEchoLine). Hidden when no finished run is on record.
function showLogLineForm() {
  const form = document.getElementById("log-line"), input = document.getElementById("log-line-text"), chip = document.getElementById("log-line-chip");
  if (!form || !input || !chip) return;
  const last = shipMemoryRead().last;
  form.classList.toggle("hidden", !last);
  input.value = (last && last.line) || "";
  // SUN-REVIEW-GPT-SAVES-01: there is one line for the ship, and it goes with the last run that finished.
  chip.textContent = `${shipMemoryLastIsThisRun() ? "" : "This goes with the last run that you finished, not this one. "}Whoever commands this ship next will find it. It stays on this device`;
}
function writeLogLine() {
  const input = document.getElementById("log-line-text"), chip = document.getElementById("log-line-chip");
  if (!input || !chip) return false;
  const kept = shipMemoryWriteLogLine(input.value), line = shipMemoryLogLine(input.value);
  input.value = line;
  chip.textContent = !kept ? "The log can't be written to just now" : line ? "It's in the log" : "The page is blank again";
  if (typeof input.blur === "function") input.blur();
  return false;
}
