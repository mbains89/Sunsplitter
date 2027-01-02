// Sunsplitter — ship-link.js
// SUN-SEND-A-SHIP-01 (L-065): send the ship that you had to somebody else, as a link.
//
// The link holds what the run drew (SHIP_DRAWS, src/engine.js) and who had the secret, or the day for a day's ship. It
// holds no choice, no name and nothing about the player. It stands after the #, which a browser never sends to a server.
// Whoever opens it is offered that ship for their next new run. A link that this game can't read gives a ship of their own.

const SHIP_LINK = "#ship=";
const SHIP_LINK_LONGEST = 2000;
const SHIP_DRAWS_WITH_CALM = 25; // how many draws the shortest link with "calm" in it has
const SHIP_LINK_CHIP = "Somebody else gets the same emergencies, places and secrets, and chooses for themselves. The link has nothing about you in it";
const SHIP_LINK_COPIED = "The link is copied. Paste it into a message.";
const SHIP_LINK_BY_HAND = "This browser wouldn't copy it. Here's the link, to copy by hand.";

let sentShip = null; // the ship in the link that opened this page, in the shape that lastShip gives

function shipCode(ship) {
  const { again, act1_left, ...draws } = ship.flags;
  const list = [1, ship.day, again, ...SHIP_DRAWS.map(key => draws[key] === undefined ? 0 : draws[key])];
  return btoa(JSON.stringify(list)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function shipFromCode(code) {
  if (typeof code !== "string" || code.length > SHIP_LINK_LONGEST) return null;
  try {
    const [version, day, again, ...draws] = JSON.parse(atob(code.replace(/-/g, "+").replace(/_/g, "/")));
    if (version !== 1) return null;
    const flags = { again };
    // "calm" was put in the middle of the list once: a link from before that has five draws after it, and no place for it.
    if (draws.length < SHIP_DRAWS_WITH_CALM) draws.splice(SHIP_DRAWS.indexOf("calm"), 0, 0);
    SHIP_DRAWS.forEach((key, i) => { if (typeof draws[i] === "string") flags[key] = draws[i]; });
    if (!flags.act1_drawn) return null;
    Object.assign(flags, shipOrders(flags));
    // Every draw has to be one that this game could have made, by the same rules as a save.
    if (!validImportedSnapshot({ ...JSON.parse(JSON.stringify(snapshotState())), flags })) return null;
    return { day: isRunDay(day) ? day : "", flags };
  } catch (e) {
    return null;
  }
}

function shipLink(ship) { return `${location.href.split(/[?#]/)[0]}${SHIP_LINK}${shipCode(ship)}`; }

// ─── Opening one ─────────────────────────────────────────────────

function readSentShip() {
  const hash = typeof location !== "undefined" ? String(location.hash || "") : "";
  if (!hash.startsWith(SHIP_LINK)) return;
  // A link copied out of a sentence can have the full stop with it.
  sentShip = shipFromCode(hash.slice(SHIP_LINK.length).match(/^[A-Za-z0-9_-]*/)[0]);
  syncShipRemembersLine("title-sent", sentShip ? "Somebody has sent you a ship. Start a new run, and it's yours." : "Somebody has sent you a ship, but the link is damaged. You'll get one of your own.");
}
// The run has begun: the link has done its work, and a reload mustn't offer it again.
function forgetSentShip() {
  sentShip = null;
  syncShipRemembersLine("title-sent", "");
  if (typeof history !== "undefined" && history.replaceState && typeof location !== "undefined" && String(location.hash || "").startsWith(SHIP_LINK)) history.replaceState(null, "", location.href.split("#")[0]);
}
whenPageReady(function openSentShip() {
  readSentShip();
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") window.addEventListener("hashchange", readSentShip);
});

// ─── Sending one, on What Remains ────────────────────────────────

function shipLinkSay(text) {
  document.getElementById("ship-link-chip").textContent = text;
  const old = document.getElementById("ship-link-text");
  if (old && typeof old.remove === "function") old.remove();
}
function renderShipLink() {
  const have = !!lastShip();
  for (const id of ["ship-link-chip", "btn-ship-link"]) document.getElementById(id).classList.toggle("hidden", !have);
  shipLinkSay(SHIP_LINK_CHIP);
}
function shipLinkWords() {
  const left = Object.keys(crew).filter(isAlive).length;
  return `This is the ship that I had in Sunsplitter. ${left === 0 ? "None of my crew were" : left === 1 ? "One of my crew was" : `${numberWord(left).replace(/^./, c => c.toUpperCase())} of my crew were`} still alive at the end. It's yours now.`;
}
function sendShip() {
  const ship = lastShip();
  if (!ship) return Promise.resolve();
  const url = shipLink(ship);
  try {
    if (typeof navigator.share === "function") return navigator.share({ text: shipLinkWords(), url })
      .catch(error => (error && error.name === "AbortError" ? undefined : copyShipLink(url))); // the share sheet was closed, or refused
  } catch (e) { /* copied instead */ }
  return copyShipLink(url);
}
function copyShipLink(url) {
  const byHand = () => {
    shipLinkSay(SHIP_LINK_BY_HAND);
    const box = document.createElement("textarea");
    box.id = "ship-link-text";
    box.className = "report-text";
    box.readOnly = true;
    box.rows = 4;
    box.setAttribute("aria-label", "The link to this ship");
    box.value = url;
    document.getElementById("ship-link-chip").after(box);
    box.focus();
    box.select();
  };
  try {
    return navigator.clipboard.writeText(url).then(() => shipLinkSay(SHIP_LINK_COPIED), byHand);
  } catch (e) {
    byHand();
    return Promise.resolve();
  }
}
