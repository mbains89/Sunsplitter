// Sunsplitter — engine-dialogs.js
// New run on the title (which slot, who the Commander is), the Saved runs window, and what every dialog in the game
// shares: focus, Tab, Escape and Enter (MODAL_DIALOG_PRIMARY, MODAL_DIALOG_CANCEL; other files add theirs).
// Moved out of src/validate.js (SUN-CLEAN-SELF-CHECK-01, L-043). A plain script that index.html loads after engine.js.

// SUN-NEW-RUN-SLOT-01 (L-052, Wave 2 design S-3; O-3(A), Manraj 2026-11-25): New run asks which
// slot. The picker shows the three slots with the same rows as Saved runs and starts on the first
// empty slot; when every slot holds a run (readable or not) nothing is selected and Start stays
// disabled until the player picks one. Start names what it does: "Start in Slot 3", or "Replace
// Slot 1" for a slot that holds a run, with the line above it naming the run it replaces.
// The chosen slot is read once, when Start is pressed, and held in pendingNewRunSlot through the
// Commander panel. Only "Begin run" writes it (beginFreshCampaign then makes it the active slot and
// points Continue at it); Cancel, Escape, Saved runs, a title repaint or leaving the title drop it
// and write nothing. A New run never falls back to activeSaveSlot.
// SUN-SECOND-TAB-GUARD-01 (#603) owns the check for another tab: the picker marks every slot when it
// opens (markNewRunSlots), Begin run re-checks the chosen slot (newRunSlotChanged) and, if another tab
// changed it, writes nothing and says "Slot N changed in another tab · this new run did not start".
// A save by another tab in any other slot repaints the picker in place (refreshNewRunPickerInPlace).
let pendingNewRunSlot = null;

// SUN-BLOCKED-STORAGE-01: while the browser keeps nothing (savingIsOff), a new run writes nothing and
// replaces nothing, so every slot reads as empty here and in the picker's rows.
function saveSlotsWithBytes() {
  const used = [];
  if (savingIsOff()) return used;
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    let has = true; // a slot that cannot be read counts as in use, so it is never a default
    try { has = slotHasAnyBytes(slot); } catch (e) { has = true; }
    if (has) used.push(slot);
  }
  return used;
}
// O-3(A): the first slot that holds nothing at all, else null (no default when all three hold a run).
function newRunDefaultSlot() {
  const used = saveSlotsWithBytes();
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    if (!used.includes(slot)) return slot;
  }
  return null;
}
function newRunPickerOpen() {
  const panel = document.getElementById("new-run-confirm");
  return !!(panel && panel.classList.contains("visible") && !panel.classList.contains("hidden"));
}
// The checked row's slot, or null when no row is checked.
function newRunSelectedSlot() {
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    const radio = document.getElementById("new-run-slot-" + slot);
    if (radio && radio.checked === true) return slot;
  }
  return null;
}
// What Start does to the selected row, for the line above the buttons and the button itself.
function newRunChoiceText(row) {
  if (!row) return { line: "All three slots hold a run. Choose the one to replace.", button: "Choose a slot" };
  if (row.kind === "empty") return { line: `Slot ${row.slot} is empty. Your other slots stay as they are.`, button: `Start in Slot ${row.slot}` };
  if (row.kind === "unreadable") {
    return { line: `New run replaces the unreadable save in Slot ${row.slot}. To keep a copy, cancel and download it from Saved runs.`,
      button: `Replace Slot ${row.slot}` };
  }
  return { line: `New run replaces ${row.name}. Your other slots stay as they are.`, button: `Replace Slot ${row.slot}` };
}
// Paint the rows (each read from its own slot, as in Saved runs), check selectSlot (null checks
// none), and set the line and Start to match.
function renderNewRunPicker(selectSlot) {
  let currentSlot = null;
  try { currentSlot = continueSlot(); } catch (e) { currentSlot = null; }
  const rows = [];
  const off = savingIsOff();
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) {
    rows.push(off ? { slot, kind: "empty", current: false, name: "Slot " + slot + " · Empty", detail: "" } : savedRunRow(slot, currentSlot));
  }
  const selected = parseSaveSlot(selectSlot);
  for (const row of rows) {
    const radio = document.getElementById("new-run-slot-" + row.slot);
    if (radio) radio.checked = row.slot === selected;
    const name = document.getElementById("new-run-slot-" + row.slot + "-name");
    if (name) name.textContent = row.name;
    const detail = document.getElementById("new-run-slot-" + row.slot + "-detail");
    if (detail) {
      detail.textContent = row.detail;
      detail.classList.toggle("hidden", !row.detail);
    }
    const label = document.getElementById("new-run-row-" + row.slot);
    if (label && typeof label.setAttribute === "function") label.setAttribute("data-kind", row.kind);
    paintRunCard("new-run", row);
  }
  const chosen = selected ? rows[selected - 1] : null;
  const words = newRunChoiceText(chosen);
  const chip = document.getElementById("new-run-confirm-chip");
  if (chip) chip.textContent = words.line;
  const ok = document.getElementById("new-run-ok");
  if (ok) {
    ok.textContent = words.button;
    ok.disabled = !chosen;
  }
  return { rows, selected };
}
// A radio's change handler: its row becomes the selection.
function selectNewRunSlot(slot) {
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  renderNewRunPicker(slot);
  return true;
}
// SUN-SECOND-TAB-GUARD-01: another tab saved a slot other than the selected one while the picker is
// open (engine-save.js handleSaveStorageEvent). Repaint the rows in place, keeping the selection, and
// take what the player now sees as the mark for those slots. With no row selected (all three held a
// run), a slot that has since emptied becomes the selection, as it would on opening (O-3(A)).
function refreshNewRunPickerInPlace() {
  if (!newRunPickerOpen()) return false;
  let selected = newRunSelectedSlot();
  for (let slot = 1; slot <= SAVE_SLOT_COUNT; slot += 1) if (slot !== selected) remarkNewRunSlot(slot);
  if (!selected) selected = newRunDefaultSlot();
  renderNewRunPicker(selected);
  return true;
}
function focusNewRunPickerRow() {
  const slot = newRunSelectedSlot() || 1;
  const radio = document.getElementById("new-run-slot-" + slot);
  if (radio && typeof radio.focus === "function") radio.focus();
}

function hideNewRunConfirm() {
  const panel = document.getElementById("new-run-confirm");
  if (!panel) return;
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("new-run-confirm");
}
// Opens the picker on the default slot (O-3(A)), with focus on that row's radio, or on the first
// row when nothing is selected. startGame marks what every slot holds just before it opens
// (SUN-SECOND-TAB-GUARD-01).
function showNewRunConfirm() {
  const panel = document.getElementById("new-run-confirm");
  if (!panel) return false;
  pendingNewRunSlot = null;
  renderNewRunPicker(newRunDefaultSlot());
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  armTitleDialog(panel);
  focusModalDialog("new-run-confirm");
  focusNewRunPickerRow();
  return true;
}
// A tap or click that opened a title dialog must not land inside it as well: a double-tap on Start
// would otherwise press Begin run (or pick a seal) in the Commander panel that appears under it.
// The dialog ignores the pointer for its first 400ms (css: .arming).
function armTitleDialog(panel) {
  if (!panel || !panel.classList) return;
  panel.classList.add("arming");
  if (panel.__armingTimer) clearTimeout(panel.__armingTimer);
  panel.__armingTimer = setTimeout(() => {
    panel.__armingTimer = null;
    panel.classList.remove("arming");
  }, 400);
}

// The same for everything else that changes under a finger: a double tap on a face in the ship pressed "Spend the night" in the room that came up, and one
// on the Menu's Close gave the order behind it. An order, a setting or a deletion doesn't take a quick second tap in the same place, unless it took the first.
let lastTap = null;
function tapIsEcho(event) {
  if (!event || !(event.detail > 0) || typeof event.target?.closest !== "function") return false; // a key, or the game's own click()
  const on = event.target.closest("button, a, summary, [data-go]"), matters = !!on && on.matches(".choice-btn, .set-row, #saved-runs-delete-ok, #memory-forget-ok"), before = lastTap, now = event.timeStamp; // when it was tapped: a slow phone hears of the second one late
  if (before && matters && on !== before.on && !(on.id && on.id === before.id) && now - before.at < 400 && Math.hypot(event.clientX - before.x, event.clientY - before.y) < 32) return true;
  lastTap = { on, id: on?.id || "", at: now, x: event.clientX, y: event.clientY };
  return false;
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("click", event => { if (tapIsEcho(event)) { event.stopImmediatePropagation(); event.preventDefault(); } }, true);
}

// Closing the Commander panel, however it closes, drops the chosen slot: only "Begin run" writes it.
function hideCommanderCreate() {
  pendingNewRunSlot = null;
  const panel = document.getElementById("commander-create");
  if (!panel) return;
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("commander-create");
}
// SUN-SAME-SHIP-01: the last run's ship is on the list only when there was one. Safari shows a hidden option, so it is
// put in and taken out.
function offerLastShip() {
  const pick = document.getElementById("commander-ship");
  if (!pick || typeof pick.appendChild !== "function" || typeof document.createElement !== "function") return;
  const old = document.getElementById("commander-ship-again");
  const have = !!lastShip(pendingNewRunSlot || activeSaveSlot);
  if (old && !have && typeof old.remove === "function") {
    if (pick.value === "again") pick.value = "";
    old.remove();
  } else if (!old && have) {
    const option = document.createElement("option");
    option.id = "commander-ship-again";
    option.value = "again";
    option.textContent = "The last one, over again";
    pick.appendChild(option);
  }
  // SUN-SEND-A-SHIP-01: the ship in the link that opened the game stands on the list, and is chosen, until it's flown.
  const sent = document.getElementById("commander-ship-sent");
  if (sent && !sentShip && typeof sent.remove === "function") {
    if (pick.value === "sent") pick.value = "";
    sent.remove();
  } else if (sentShip) {
    const option = sent || document.createElement("option");
    option.id = "commander-ship-sent";
    option.value = "sent";
    option.textContent = "The one that you were sent";
    if (!sent) pick.appendChild(option);
    pick.value = "sent";
  }
}
// SUN-NEW-PLAYER-01: a first run is asked who you are and nothing else. The harder starts and the choice of ship come
// once there has been a run to compare them with.
// SUN-ONE-EVENING-01: a run in any slot counts, also one from before runs drew a ship, and one that cannot be read.
function runKnown(slot) { return !!lastShip(slot || activeSaveSlot) || !!shipRemembersToneLine() || [1, 2, 3].some(slotHasAnyBytes); }
function offerRunChoices() {
  const known = !commanderSigning && runKnown(pendingNewRunSlot);
  for (const id of ["commander-terms", "commander-ship"]) {
    const field = document.getElementById(id), label = field && typeof field.closest === "function" ? field.closest("label") : null;
    if (label) label.classList.toggle("hidden", !known);
  }
}
// SUN-COMMANDER-FORM-01 (Manraj 2027-01-01: "an ugly screen"): the callsign and the oath are all in sight, to tap. The two lists still hold what is
// picked; a list that isn't there in a test has nothing to paint. The seals show their pictures, asked for when the form is first opened.
function paintCommanderPicks() {
  for (const id of ["commander-callsign", "commander-oath"]) {
    const list = document.getElementById(id), group = document.getElementById(`${id}-group`);
    if (!list?.options || typeof group?.append !== "function" || typeof group.querySelectorAll !== "function") continue;
    if (!group.querySelector("label")) for (const { value } of [...list.options]) {
      const label = document.createElement("label"), pick = document.createElement("input");
      Object.assign(pick, { type: "radio", name: `${id}-pick`, value });
      pick.addEventListener("change", () => { list.value = value; });
      label.append(pick, value);
      group.append(label);
    }
    group.querySelectorAll("input").forEach(pick => { pick.checked = pick.value === list.value; });
  }
  document.querySelectorAll('input[name="commander-seal"]').forEach(({ value, nextElementSibling }) => { if (value && nextElementSibling?.style) nextElementSibling.style.backgroundImage = `url("${lightPicture(value)}")`; });
}
function showCommanderCreate() {
  const panel = document.getElementById("commander-create");
  if (!panel) return false;
  hideNewRunConfirm();
  offerLastShip();
  offerRunChoices();
  paintCommanderPicks();
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  armTitleDialog(panel);
  // SUN-IPHONE-POLISH-01: "Begin run" takes the focus and is last, so a phone opened the panel at its end.
  // Safari scrolls to a focused control after this function has returned, so the focus must not scroll at all.
  focusModalDialog("commander-create", { preventScroll: true });
  showPanelFromTop(panel);
  return true;
}

// SUN-SAVED-RUNS-01 (L-052, design S-2): the title's Saved runs dialog. It opens on the slot
// Continue resumes (else slot 1), with focus on that row's radio; Close and Escape close it and
// focus returns to the Saved runs button. engine-save.js paints the rows and owns the actions.
function hideSavedRuns() {
  const panel = document.getElementById("saved-runs");
  if (!panel) return;
  // SUN-DELETE-SLOT-01: closing the dialog closes an open delete confirm too, deleting nothing.
  cancelSavedRunsDelete({ focus: false });
  panel.classList.add("hidden");
  panel.classList.remove("visible");
  restoreModalDialogFocus("saved-runs");
}
function showSavedRuns() {
  const panel = document.getElementById("saved-runs");
  if (!panel) return false;
  // Close the title's inline dialogs first (as showCommanderCreate does), so the modal lookup
  // finds Saved runs and Tab and Escape work it, not a confirm hidden behind it. Focus still
  // returns to whatever opened Saved runs.
  const opener = document.activeElement || null;
  hideNewRunConfirm();
  hideCommanderCreate();
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, "saved-runs")) modalDialogOpeners["saved-runs"] = opener;
  const status = document.getElementById("saved-runs-status");
  if (status) {
    status.textContent = "";
    status.classList.remove("error");
    status.classList.remove("visible");
  }
  renderSavedRuns(savedRunsDefaultSlot());
  panel.classList.remove("hidden");
  panel.classList.add("visible");
  focusModalDialog("saved-runs");
  const selected = savedRunsSelectedSlot();
  const radio = selected ? document.getElementById("saved-runs-slot-" + selected) : null;
  if (radio && typeof radio.focus === "function") radio.focus();
  return true;
}
function closeSavedRuns() {
  hideSavedRuns();
  return false;
}
// Load: the checked row's slot, passed explicitly. The dialog closes only when the run loaded; a
// failed load keeps it open with the reason in its status line (and the active slot unchanged).
function loadSelectedSavedRun() {
  const slot = savedRunsSelectedSlot();
  if (!slot) {
    flashSaveStatus("No save", true);
    return false;
  }
  const loaded = loadSaveSlot(slot);
  if (loaded) hideSavedRuns();
  return loaded;
}

// SUN-MODAL-HOTKEYS-01: an open aria-modal dialog owns the keyboard. Number keys, Enter and
// Space never reach gameplay or title shortcuts behind it (first-run tutorial over wake was
// committing a choice blind). Enter/Space on a control inside the dialog keep their native
// activation; form fields keep their own keys. Focus moves to the dialog's main button on open
// and returns to the opener on close. The crew sheet keeps its own focus trap and return focus.
const MODAL_DIALOG_PRIMARY = {
  "tutorial-overlay": "tutorial-dismiss",
  "commander-create": "commander-create-ok",
  "new-run-confirm": "new-run-ok",
  "saved-runs": "saved-runs-close",
  "crew-sheet": "crew-sheet-close",
  "gallery-viewer": "gallery-viewer-close"
};
const modalDialogOpeners = {};
function openModalDialogElement() {
  for (const id of Object.keys(MODAL_DIALOG_PRIMARY)) {
    const el = document.getElementById(id);
    if (el && el.classList.contains("visible") && !el.classList.contains("hidden")) return el;
  }
  return null;
}
function focusModalDialog(id, options) {
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, id)) modalDialogOpeners[id] = document.activeElement || null;
  const target = document.getElementById(MODAL_DIALOG_PRIMARY[id]) || document.getElementById(id);
  if (target && typeof target.focus === "function") target.focus(options);
}
// SUN-TUTORIAL-DIALOG-01: Tab and Shift+Tab cycle inside an open dialog, Escape runs the
// dialog's own cancel path (tutorial = Skip), and close returns focus to the opener or, when the
// opener is gone or hidden (the intro's controls behind the first-run tutorial), the first story
// control. The crew sheet's own capture listener runs first and already does all three.
const MODAL_DIALOG_CANCEL = {
  "tutorial-overlay": () => skipTutorial(),
  "commander-create": () => cancelCommanderCreate(),
  "new-run-confirm": () => cancelNewRun(),
  // SUN-DELETE-SLOT-01: an open delete confirm takes Escape first (focus back on Delete).
  "saved-runs": () => (savedRunsDeleteConfirmOpen()
    ? cancelSavedRunsDelete() : closeSavedRuns()),
  "gallery-viewer": () => closeGalleryViewer()
};
const MODAL_TABBABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
function modalFocusUsable(el) {
  if (!el || el.disabled || el.hidden || el.isConnected === false) return false;
  if (typeof el.getClientRects === "function" && el.getClientRects().length === 0) return false;
  return true;
}
function modalDialogTabbables(dialog) {
  const all = Array.from(typeof dialog.querySelectorAll === "function" ? dialog.querySelectorAll(MODAL_TABBABLE) : []);
  return all.filter(el => {
    if (!modalFocusUsable(el)) return false;
    if (el.type === "radio" && !el.checked) {
      // A radio group is one tab stop: its checked radio, else its first.
      const group = all.filter(other => other.type === "radio" && other.name === el.name);
      if (group.some(other => other.checked) || group[0] !== el) return false;
    }
    return true;
  });
}
function firstStoryControl() {
  const game = document.getElementById("game-screen");
  if (!game || game.classList.contains("hidden")) return null;
  const reveal = document.getElementById("reveal-controls");
  const next = document.getElementById("reveal-next");
  if (reveal && !reveal.classList.contains("hidden") && modalFocusUsable(next)) return next;
  const choices = document.getElementById("choices");
  const buttons = Array.from(choices && typeof choices.querySelectorAll === "function" ? choices.querySelectorAll("button") : []);
  return buttons.find(modalFocusUsable) || document.getElementById("story");
}
function restoreModalDialogFocus(id) {
  if (!Object.prototype.hasOwnProperty.call(modalDialogOpeners, id)) return;
  const opener = modalDialogOpeners[id];
  delete modalDialogOpeners[id];
  if (modalFocusUsable(opener) && typeof opener.focus === "function") {
    opener.focus();
    if (document.activeElement === opener) return;
  }
  const fallback = firstStoryControl();
  if (fallback && typeof fallback.focus === "function") fallback.focus();
}
function handleModalDialogFocusKeys(event) {
  const key = event.key || "";
  if ((key !== "Tab" && key !== "Escape") || event.altKey || event.ctrlKey || event.metaKey) return false;
  const dialog = openModalDialogElement();
  if (!dialog || !Object.prototype.hasOwnProperty.call(MODAL_DIALOG_CANCEL, dialog.id)) return false;
  if (key === "Escape") {
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (typeof event.stopPropagation === "function") event.stopPropagation();
    if (!event.repeat) MODAL_DIALOG_CANCEL[dialog.id]();
    return true;
  }
  const stops = modalDialogTabbables(dialog);
  const active = document.activeElement;
  const inside = !!(active && typeof dialog.contains === "function" && dialog.contains(active) && active !== dialog);
  let target = null;
  if (!stops.length) target = dialog;
  else if (event.shiftKey && (!inside || active === stops[0])) target = stops[stops.length - 1];
  else if (!event.shiftKey && (!inside || active === stops[stops.length - 1])) target = stops[0];
  if (!target) return false; // a middle stop: the browser's own Tab order stays inside
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof event.stopPropagation === "function") event.stopPropagation();
  if (typeof target.focus === "function") target.focus();
  return true;
}
function handleModalDialogKeydown(event) {
  if (!event) return false;
  if (handleModalDialogFocusKeys(event)) return true;
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  const key = event.key || "";
  const activation = key === "Enter" || key === " " || key === "Spacebar";
  if (!/^[0-9]$/.test(key) && !activation) return false;
  const dialog = openModalDialogElement();
  if (!dialog) return false;
  const target = event.target;
  const inside = !!(target && typeof dialog.contains === "function" && dialog.contains(target));
  const tag = String((target && (target.tagName || target.nodeName)) || "").toUpperCase();
  if (inside && (["INPUT", "SELECT", "TEXTAREA"].includes(tag) || (target && target.isContentEditable))) return false;
  if (inside && activation && keyboardTargetIsInteractive(target)) return false;
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof event.stopPropagation === "function") event.stopPropagation();
  return true;
}
(function wireModalDialogKeys() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleModalDialogKeydown, true);
})();
function readCommanderCreateDraft() {
  const callsignEl = document.getElementById("commander-callsign");
  const oathEl = document.getElementById("commander-oath");
  const termsEl = document.getElementById("commander-terms");
  const shipEl = document.getElementById("commander-ship");
  const sealEl = document.querySelector('input[name="commander-seal"]:checked');
  const beforeEl = document.querySelector('input[name="commander-before"]:checked');
  return {
    commanderCallsign: callsignEl && callsignEl.value ? String(callsignEl.value).slice(0, 32) : "Ash",
    commanderSeal: sealEl && sealEl.value ? String(sealEl.value).slice(0, 128) : "",
    commanderOath: oathEl && oathEl.value ? String(oathEl.value).slice(0, 128) : "Keep the living breathing.",
    before: beforeEl && BEFORE_KEYS.includes(beforeEl.value) ? beforeEl.value : "", // SUN-COMMANDER-PAST-01
    habits: readHabits(), // SUN-TWO-HABITS-01
    terms: termsEl && Object.prototype.hasOwnProperty.call(RUN_TERMS, termsEl.value) ? termsEl.value : "",
    day: shipEl && shipEl.value === "today" ? runDay() : "", // SUN-DAYS-RUN-01
    again: !!shipEl && shipEl.value === "again", // SUN-SAME-SHIP-01
    ship: !!shipEl && shipEl.value === "sent" ? sentShip : null // SUN-SEND-A-SHIP-01
  };
}
function applyCommanderTokens(tokens) {
  if (!tokens) return;
  state.commanderCallsign = tokens.commanderCallsign || "";
  state.commanderSeal = tokens.commanderSeal || "";
  state.commanderOath = tokens.commanderOath || "";
}
// SUN-SECOND-TAB-GUARD-01: the slot this New run would replace. SUN-NEW-RUN-SLOT-01: the slot the
// player chose at Start during the Commander step; before it, the picker's selected row (null when
// none is selected, so another tab's save repaints the picker instead of closing it).
function newRunTargetSlot() {
  const pending = parseSaveSlot(pendingNewRunSlot);
  if (pending) return pending;
  return newRunPickerOpen() ? newRunSelectedSlot() : null;
}
// "Begin run": the new run goes into the slot the player chose, and only that slot. With no chosen
// slot (the Commander panel opened some other way) nothing starts and nothing is written.
// SUN-SECOND-TAB-GUARD-01: if another tab changed that slot since New run opened (a storage event
// the title missed, or one still on its way), stop, write nothing, and say so.
function commitNewRunWithCommander(opts) {
  const slot = parseSaveSlot(pendingNewRunSlot);
  const changed = !!slot && newRunSlotChanged(slot);
  hideCommanderCreate();
  if (!slot) return false;
  if (changed) {
    refreshTitleResumeUI();
    reportNewRunSlotChanged(slot);
    return false;
  }
  clearNewRunSlotMark();
  const draft = readCommanderCreateDraft();
  const later = !!opts && opts.sign === "later"; // a first run isn't asked any of it: it has the ship that was sent, if one was
  const started = beginFreshCampaign({ persist: true, slot, ...(later ? { ship: sentShip, unsigned: true }
    : { day: draft.day, again: draft.again, ship: draft.ship, before: draft.before, habits: draft.habits, commander: draft, terms: draft.terms }) });
  if (!started) return false;
  if (later || draft.ship || !sentShip) forgetSentShip(); // a damaged link has no ship in it, and is done with too
  persistSave({ silent: true, slot });
  const line = document.getElementById("intro-line-3");
  if (!later && line && draft.commanderCallsign && line.setAttribute) {
    line.setAttribute("data-commander-callsign", draft.commanderCallsign);
  }
  showCinematic("intro");
  return true;
}
function confirmCommanderCreate() { return commanderSigning ? signCommander() : commitNewRunWithCommander(); }

// SUN-ONE-EVENING-01: on a first run the form comes after the opening, on the way from Lena to Elias. showScene stops
// here and shows it, without the question of who you were before the ship (L-071): that one changes the opening, and is
// first asked on the second run. It does so with the next scene already saved, so that a reload in the middle of the form comes back to it.
let commanderSigning = null;
onScreenChange({ after(id) { if (id === "title" && commanderWaits()) commanderSigning = null; } }); // left by the Menu: the save comes back to the form
function commanderToSign(id, opts) {
  if (commanderWaits()) commanderSigning = null;
  if (state.flags.first !== "unsigned" || id !== "intro_elias") return false;
  commanderSigning = { id, opts: opts || {} };
  if (turnHeld && turnOn() && pendingChoiceReply?.length) {
    // SUN-GEMINI-UI-01: on a phone the answer to the last order is read first, on its own picture. The form comes with the next tap (turnShow,
    // src/turn.js), or with the button where the whole text is shown. The reply stays pending, so the next screen keeps it in the Backlog.
    commanderSigning.waits = true;
    document.getElementById("story").innerHTML = `<div class="scene-text">${choiceReplyHtml(pendingChoiceReply.map(line => line.text))}</div>`;
    document.getElementById("choices").innerHTML = `<button type="button" class="choice-btn"><span class="choice-label">Go on.</span></button>`;
    document.querySelector("#choices > button").onclick = commanderSigns;
    drawConversation(turnHeld);
    beginSceneReveal();
    return true;
  }
  return commanderForm();
}
function commanderWaits() { return !!commanderSigning?.waits; }
function commanderSigns() {
  Object.assign(commanderSigning, { waits: false, opts: { ...commanderSigning.opts, answered: true } });
  clearSceneReveal();
  turnPages = null;
  if (!commanderForm()) showScene(state.scene, { answered: true });
}
function commanderForm() {
  showScreen("title");
  setCommanderSigning(true);
  if (showCommanderCreate()) return true;
  setCommanderSigning(false); // no form in this page: the run goes on without a name
  commanderSigning = null;
  return false;
}
function setCommanderSigning(on) {
  const title = document.getElementById("title-screen");
  if (title) title.classList.toggle("commander-signing", on);
  const cancel = document.getElementById("commander-create-cancel");
  if (cancel) cancel.classList.toggle("hidden", on);
  const help = document.getElementById("commander-create-help"), ok = document.getElementById("commander-create-ok");
  if (help) help.textContent = on ? "The ship's log has a line for whoever is in command. Nobody has filled it in, and they're all looking at you." : "Who is in command of this run.";
  if (ok) ok.textContent = on ? "Sign the log" : "Begin run";
}
function signCommander() {
  const next = commanderSigning;
  commanderSigning = null;
  const draft = readCommanderCreateDraft();
  applyCommanderTokens(draft);
  setHabits(draft.habits);
  state.flags.first = "signed";
  hideCommanderCreate();
  setCommanderSigning(false);
  showScreen("game");
  // SUN-REVIEW-SAVES-01: nobody has seen this scene yet, also when a reload on the form has resumed into it.
  showScene(next.id, Object.assign({}, next.opts, { signed: true, resume: false, skipOnEnter: false }));
  if (next.made) { noteChoiceMade(next.made); turnBegins(""); } // SUN-WHAT-CHANGED-01
  persistSave({ silent: true });
  return true;
}
function advancePastCommanderCreate() {
  const panel = document.getElementById("commander-create");
  if (panel && panel.classList.contains("visible")) return confirmCommanderCreate();
  return false;
}
function cancelCommanderCreate() {
  if (commanderSigning) return signCommander(); // Escape signs what is on the form: there is nothing to go back to
  hideCommanderCreate();
  clearNewRunSlotMark();
  return false;
}

// The chosen slot goes to the Commander panel; "Begin run" there starts the run in it.
function commitNewRun(slot) {
  hideNewRunConfirm();
  slot = parseSaveSlot(slot);
  if (!slot) return false;
  // SUN-ONE-EVENING-01: a first run goes straight in, and says who it is once it has met Lena (commanderToSign).
  if (!runKnown(slot)) {
    pendingNewRunSlot = slot;
    return commitNewRunWithCommander({ sign: "later" });
  }
  pendingNewRunSlot = slot;
  if (showCommanderCreate()) return false;
  return commitNewRunWithCommander();
}
// The picker's Start: the checked row's slot, read once here. With none checked (every slot holds
// a run and the player has not picked one) the picker stays open and nothing is written.
function confirmNewRun() {
  if (!newRunPickerOpen()) return false;
  const slot = newRunSelectedSlot();
  if (!slot) {
    renderNewRunPicker(null);
    focusNewRunPickerRow();
    return false;
  }
  return commitNewRun(slot);
}
function cancelNewRun() {
  pendingNewRunSlot = null;
  hideNewRunConfirm();
  clearNewRunSlotMark();
  return false;
}
// Leaving the title (Continue, Load, Gallery, Memory board, the content notice) closes the picker
// and the Commander panel without moving focus, and drops the chosen slot, so no title dialog stays
// open over the next screen holding the keyboard, and no slot carries into it.
function closeTitleNewRunDialogs() {
  for (const id of ["new-run-confirm", "commander-create"]) {
    const panel = document.getElementById(id);
    if (!panel) continue;
    panel.classList.add("hidden");
    panel.classList.remove("visible");
    delete modalDialogOpeners[id];
  }
  pendingNewRunSlot = null;
  clearNewRunSlotMark();
}
// Leaving the title closes them. So does its repaint (refreshTitleResumeUI, src/engine-save.js).
onScreenChange({ before(id) { if (id !== "title") closeTitleNewRunDialogs(); } });

function startGame() {
  // SUN-SECOND-TAB-GUARD-01: what every slot holds as New run opens (see newRunSlotChanged).
  markNewRunSlots();
  // Begin with nothing saved anywhere goes straight to the Commander panel, in slot 1 (the first
  // empty slot). Once any slot holds bytes, readable or not, the player picks the slot. Without the
  // picker no slot can be chosen, so no run starts.
  if (saveSlotsWithBytes().length) {
    showNewRunConfirm();
    return false;
  }
  return commitNewRun(newRunDefaultSlot());
}

function handleTitleChromeKeydown(event) {
  if (!event || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return false;
  if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return false;
  if (keyboardTargetIsInteractive(event.target)) return false;
  const game = document.getElementById("game-screen");
  if (game && !game.classList.contains("hidden")) return false;
  const visible = id => { const el = document.getElementById(id); return !!(el && !el.classList.contains("hidden")); };
  if (visible("tone-screen")) {
    if (typeof event.preventDefault === "function") event.preventDefault();
    acknowledgeTone();
    return true;
  }
  if (!visible("title-screen")) return false;
  if (visible("commander-create") || visible("new-run-confirm")) return false;
  if (savedRunsDialogOpen()) return false;
  const resume = document.getElementById("btn-resume");
  if (resume && !resume.classList.contains("hidden")) {
    if (typeof event.preventDefault === "function") event.preventDefault();
    if (typeof resume.click === "function") resume.click();
    return true;
  }
  const begin = document.getElementById("btn-begin");
  if (!begin || begin.classList.contains("hidden")) return false;
  if (typeof event.preventDefault === "function") event.preventDefault();
  if (typeof begin.click === "function") begin.click();
  else startGame();
  return true;
}
(function wireTitleChromeKeyboard() {
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") return;
  document.addEventListener("keydown", handleTitleChromeKeydown);
})();

// Boot: tone once → title (with Continue if save exists). It waits for this file, because painting the title closes the
// New run dialogs above.
whenPageReady(function bootScreens() {
  if (hasAcknowledgedTone()) showTitleScreen();
  else showScreen("tone");
});
