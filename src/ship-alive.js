// Sunsplitter — ship-alive.js
// SUN-ALIVE-SHIP-01 (Manraj 2027-01-01, L-119): the ship cut open, with everybody in it. Free time is spent on it, and the shut rooms are opened on it.
//
//   free time      everybody is somewhere, doing something (src/ship-people.js). Tap a face and you're in the room with them, with what the two of you
//                  can do. Back out, and you're over the ship again. Something to do that is nobody's in particular is in its room, in gold:
//                  a tap there shows what it is and how many evenings it takes.
//   a shut room    tap its door and look in. "Open it" puts the lights on, and gives the scene's own order.
//   an emergency   the ship goes dark, and the room where it happens goes red, for two seconds. It needs no tap, and a tap ends it.
//   the Menu       the same ship, with nobody to tap.
//
// The scenes say what can be done, as ever: every order here is a button of theirs in #choices (src/free-time.js). On a phone held sideways there
// isn't the height for a ship, and the faces stand in a row.
// TO CHANGE THE SHIP: the picture is images/ship_hull.webp, and SHIP_SHAPE is where the cut in its side is. Nothing else knows its shape.
//   looking round  a gold dot by a room's name: there's something in it to see, or two people to overhear (src/ship-finds.js).
// STATE WRITES: none of its own. What has been seen is written by src/ship-finds.js.

// In parts of the picture's width and height. y and tall: the cut, from the bow down. bow and drive: how wide it is at each end. lane: the spine.
const SHIP_SHAPE = { wide: 780, high: 1140, y: 0.172, tall: 0.645, bow: 0.64, drive: 0.64, lane: 0.046, gap: 0.007 };
// A room that people live in, and the shut one beside it, from the bow to the drive.
const SHIP_DECKS = [["bridge", "suits"], ["medbay", "surgery"], ["galley", "kitchen"], ["berths", "cinema"], ["garden", "baths"], ["vault", "archive"], ["engine", "lathe"]];
const SHIP_ROOMS = { // what it's called, and the picture that you look into
  bridge: ["Bridge", "observation_bridge"], medbay: ["Medbay", "medbay_dim_empty"], galley: ["Galley", "galley"], berths: ["Berths", "art_r2_empty_berths"], garden: ["Growing bay", "hydroponics"], vault: ["Vault", "vault"], engine: ["Engine room", "corridor_pressure_4"],
  surgery: ["Operating room", "room_surgery"], kitchen: ["Big kitchen", "room_kitchen"], cinema: ["Cinema", "room_cinema"], baths: ["Baths", "room_baths"], lathe: ["Machine shop", "room_lathe"], suits: ["Suit room", "room_suits"], archive: ["Records", "ship_drawings"]
};
// Where an emergency begins: the room, or two. Who adds a scene that is one adds it here.
const SHIP_ALARMS = {
  power_crisis: ["engine"], event_knock_out: ["galley"], event_spin: ["engine"], event_water: ["medbay"], crisis: ["engine"], ship_interrupt: ["garden"], act3_crisis_declare: ["vault", "engine"], wire: ["garden"], rounded: ["bridge"], red_light: ["vault"], good_night: ["bridge"], bad_bread: ["galley"], touchdown: ["bridge"], spots: ["engine"], last_drill: ["berths"], hull_spent: ["vault", "engine"], patch_fails: ["garden"],
  dry_food: ["galley"], dry_hull: ["engine"] // SUN-RUN-DRY-01
};
const SHIP_ALARM_MS = 2200;

function shipSideRoom(place) { return !!ROOMS[place]; }
function shipPlaceState(place) { return !shipSideRoom(place) ? "open" : roomsOn() ? roomState(place) : "none"; }
function shipPlaceOpen(place) { return shipPlaceState(place) === "open"; }
function shipNarrow(place) { return SHIP_DECKS.some(deck => deck.includes(place) && shipPlaceOpen(deck[0]) && shipPlaceOpen(deck[1])); } // it shares its deck with another open room
function shipAsksForRoom() { return state.scene === "rooms_plan" && roomsStop() < ROOMS_STOPS; }

// ─── The drawing ───

function shipCut(part) { return SHIP_SHAPE.bow + (SHIP_SHAPE.drive - SHIP_SHAPE.bow) * part; }
function shipEdge(y) { return (1 - shipCut((y - SHIP_SHAPE.y) / SHIP_SHAPE.tall)) / 2; }
// { place: { x, y, w, h } }, in parts of the picture. An open room with more people in it than the one beside it has more of the deck.
// While you pick a shut one, their doors are wide: the name fits on one line, and a thumb on the door. While you look for people they're narrow,
// with no name on them until you knock: the rooms that are lived in have the place (SUN-SHIP-POLISH-01).
function shipRects(where = {}) {
  const peopled = Object.keys(where).length > 0;
  const s = SHIP_SHAPE, out = {}, tall = (s.tall - s.gap * (SHIP_DECKS.length - 1)) / SHIP_DECKS.length, count = place => Object.values(where).filter(at => at.place === place).length;
  SHIP_DECKS.forEach(([main, side], i) => {
    const kind = shipPlaceState(side), y = s.y + i * (tall + s.gap), wide = shipCut(i / (SHIP_DECKS.length - 1)), x = (1 - wide) / 2 + s.lane, w = wide - s.lane;
    const small = kind === "none" ? 0 : w * (kind !== "open" ? shipAsksForRoom() && kind === "shut" ? 0.47 : peopled && kind === "shut" ? 0.19 : 0.31 : count(side) > count(main) ? 0.6 : 0.46);
    out[main] = { x, y, w: w - small - (small ? 0.008 : 0), h: tall };
    if (small) out[side] = { x: x + w - small, y, w: small, h: tall };
  });
  return out;
}
const shipPictures = {};
function shipPicture(src) {
  return shipPictures[src] ||= new Promise(done => { const img = new Image(); img.onload = () => done(img); img.onerror = () => { delete shipPictures[src]; done(null); }; img.src = lightPicture(src); });
}
// SUN-IPHONE-PASS-01: the ship is about twenty pictures, and it shows itself when all of them are in. They're asked for ahead, one after the other, on
// an early screen that has nothing else to ask for; and so are the people who have something for you, while you look at the ship.
let shipWarming = null;
function warmShip() {
  if (typeof Image !== "function" || shipWarming || !roomsOn()) return shipWarming;
  const sources = ["images/ship_hull.webp", ...SHIP_DECKS.flat().filter(place => shipPlaceState(place) !== "none").map(shipPlacePicture)];
  return shipWarming = [...new Set(sources)].reduce((wait, src) => wait.then(() => shipPicture(src)), Promise.resolve());
}
async function warmFaces(box, where) {
  for (const who of Object.keys(where)) {
    if (!box.isConnected || navigator.connection?.saveData) return;
    if (freeTimeButtons(who).length) await shipPicture(`images/${where[who].pic}.jpg`);
  }
}
function shipPlacePicture(place) { return ({ shut: "images/map_room_shut.webp", gone: `images/map_frost_${place}.webp` })[shipPlaceState(place)] || `images/ship_${place}.webp`; }
function shipRandom(seed) { let r = seed; return () => (r = (r * 16807) % 2147483647) / 2147483647; }

// The hull, torn open, with the rooms in it as this run has left them.
async function shipCompose(canvas, where) {
  const s = SHIP_SHAPE, rects = shipRects(where), names = Object.keys(rects), W = canvas.width = s.wide, H = canvas.height = s.high;
  const [hull, ...pics] = await Promise.all(["images/ship_hull.webp", ...names.map(shipPlacePicture)].map(shipPicture)), k = canvas.getContext("2d"), worn = state.integrity <= 45, hungry = state.supplies <= 25;
  if (hull) k.drawImage(hull, 0, 0, W, H);
  const torn = (grow, seed) => {
    const rnd = shipRandom(seed), y = s.y * H - grow, foot = (s.y + s.tall) * H + grow, a = shipEdge(s.y) * W - grow, b = shipEdge(s.y + s.tall) * W - grow;
    k.beginPath();
    for (const [ax, ay, bx, by, n] of [[a, y, W - a, y, 16], [W - a, y, W - b, foot, 26], [W - b, foot, b, foot, 16], [b, foot, a, y, 26]]) for (let i = 0; i < n; i++) k.lineTo(ax + (bx - ax) * i / n + (rnd() - 0.5) * 11, ay + (by - ay) * i / n + (rnd() - 0.5) * 11);
    k.closePath();
  };
  torn(15, 11); Object.assign(k, { fillStyle: "#04060a", shadowColor: "#000", shadowBlur: 26 }); k.fill(); Object.assign(k, { shadowBlur: 0, strokeStyle: "#5d6871", lineWidth: 2.5 }); k.stroke();
  torn(8, 29); Object.assign(k, { strokeStyle: "#1d242b", lineWidth: 5 }); k.stroke();
  const sw = (s.lane - 0.008) * W; // the spine, and its lamps
  for (let i = 0; i < 21; i++) {
    const at = s.y + s.tall * i / 21, y = at * H, x = shipEdge(at) * W + 4, steel = k.createLinearGradient(x, 0, x + sw, 0);
    steel.addColorStop(0, "#0a0e12"); steel.addColorStop(0.5, "#1b232a"); steel.addColorStop(1, "#080b0e");
    k.fillStyle = steel; k.fillRect(x, y, sw, s.tall * H / 21 - 2);
    if (i % 3 === 1) { k.fillStyle = worn && i > 11 ? "#5c1c12" : "#ffb765"; k.fillRect(x + sw / 2 - 3, y + 9, 6, 8); }
  }
  names.forEach((place, i) => {
    const r = rects[place], X = r.x * W, Y = r.y * H, w = r.w * W, h = r.h * H, pic = pics[i], kind = shipPlaceState(place);
    k.save(); k.beginPath(); k.rect(X, Y, w, h); k.clip();
    if (pic && kind !== "open") { const part = Math.min(pic.width, pic.height * w / h); k.drawImage(pic, pic.width - part, 0, part, pic.height, X, Y, w, h); }
    else if (pic) { const part = Math.min(pic.height, pic.width * h / w); k.drawImage(pic, 0, (pic.height - part) * 0.44, pic.width, part, X, Y, w, h); }
    if (kind === "open") {
      const people = Object.values(where).some(at => at.place === place), hurt = worn && ["engine", "vault"].includes(place), dark = hurt || hungry && place === "galley" || bayBare() && place === "garden";
      if (!dark) { k.globalCompositeOperation = "soft-light"; k.fillStyle = people ? "#fff" : "#888"; k.globalAlpha = people ? 0.5 : 0.1; k.fillRect(X, Y, w, h); k.globalCompositeOperation = "source-over"; }
      if (dark || !people) { k.fillStyle = hurt ? "#2a0502" : "#02060a"; k.globalAlpha = dark ? 0.5 : 0.4; k.fillRect(X, Y, w, h); }
      k.globalAlpha = 1;
    }
    const shade = k.createLinearGradient(0, Y, 0, Y + h);
    shade.addColorStop(0, "#000a"); shade.addColorStop(0.45, "#0000"); shade.addColorStop(1, "#0007"); k.fillStyle = shade; k.fillRect(X, Y, w, h);
    k.restore(); k.strokeStyle = kind === "shut" ? "#33414a" : "#39434b"; k.lineWidth = 3; k.strokeRect(X, Y, w, h);
  });
  // Sela's circles. There are more of them every time you look, for as long as she's there to paint them.
  const rnd = shipRandom(77), circles = Math.min(30, 2 + shipTurn() * 2);
  if (visibleCrewKeys().includes("sela")) for (let i = 0; i < circles; i++) {
    const at = s.y + s.tall * (0.02 + 0.96 * rnd()), left = rnd() < 0.5, off = shipEdge(at) * W - 27 - rnd() * 12;
    k.beginPath(); k.ellipse(left ? off : W - off, at * H, 5.5, 7, 0, 0, 7); Object.assign(k, { strokeStyle: "#f2c02e", lineWidth: 2.6, globalAlpha: 0.9 }); k.stroke(); k.globalAlpha = 1;
  }
}

// What stands over the picture. `tap`: a room, a door or a face can be tapped.
function shipHtml({ where = {}, tap = false, todo = {}, alarm = [] } = {}) {
  const rects = shipRects(where), asks = tap && shipAsksForRoom(), pc = n => `${(n * 100).toFixed(2)}%`, el = tap ? "button" : "span";
  const rooms = Object.entries(rects).map(([place, r]) => {
    const kind = shipPlaceState(place), frail = asks && roomsStop() === 1 && state.flags.rooms_frail === place, order = todo[place];
    const note = kind === "gone" ? "Frozen" : asks && kind === "shut" ? (frail ? "Won't keep" : "") : order ? order.name : "";
    const cls = ["ship-room", kind === "open" ? "" : `ship-${kind}`, kind === "shut" && !asks && Object.keys(where).length ? "ship-plain" : "", asks && kind === "shut" ? "ship-door" : "", order ? "ship-todo" : "", alarm.includes(place) ? "ship-red" : "", tap && (shipToSee(place, where).length || !order && shipFresh() === place) ? "ship-new" : ""].filter(Boolean).join(" ");
    const said = { shut: ", shut", gone: ", lost to the frost" }[kind] || "";
    return `<${el}${tap ? ` type="button"` : ""} class="${cls}" data-place="${place}" style="left:${pc(r.x)};top:${pc(r.y)};width:${pc(r.w)};height:${pc(r.h)}"${tap ? ` aria-label="${escapeHtml((order ? order.says : SHIP_ROOMS[place][0] + said) + (shipToSee(place, where).length ? ", something to look at" : ""))}"` : ""}><b>${SHIP_ROOMS[place][0]}</b>${note ? `<small>${escapeHtml(note)}</small>` : ""}</${el}>`;
  }).join("");
  return `<div class="ship-plan">${rooms}</div>`;
}
// In words, for somebody who can't see it.
function shipSays() {
  const named = kind => Object.keys(SHIP_ROOMS).filter(place => shipSideRoom(place) && shipPlaceState(place) === kind).map(place => ROOMS[place].name);
  const said = [["open", "open again"], ["shut", "shut"], ["gone", "lost to the frost"]].map(([kind, word]) => named(kind).length ? `${word}: ${named(kind).join(", ")}` : "").filter(Boolean);
  return `The ship, cut open. ${said.length ? said.join("; ") + "." : ""}`.trim();
}
// The Menu, under the course.
function shipStillHtml() { return roomsOn() ? `<div class="ship ship-still" role="img" aria-label="${escapeHtml(shipSays())}">${shipHtml()}</div>` : ""; }
function paintShipStill(box) {
  const ship = box?.querySelector?.(".ship-still");
  if (!ship || typeof ship.prepend !== "function") return;
  const canvas = document.createElement("canvas");
  canvas.className = "moving-light"; ship.querySelector(".ship-plan").prepend(canvas); shipCompose(canvas, {});
}

// ─── Live: the light on it, and who is where ───

let shipLight = null, shipRoomLight = null, shipNow = null; // shipNow: { box, where } of the ship that is on the screen
const shipStood = {}; // where each face stood last, so that they walk from there
function shipStillness() { return MovingLight.still.matches; }

// `box` is the .ship of this screen. Called when it's there.
async function paintShip(box, where = {}) {
  const plan = box.querySelector(".ship-plan"), canvas = document.createElement("canvas"), mine = shipNow = { box, where };
  await shipCompose(canvas, where);
  if (shipNow !== mine || !box.isConnected) return;
  shipLight ||= new MovingLight();
  shipLight.show(plan, canvas, { fill: true, drift: 0 });
  box.classList.add("ship-lit");
}
// Puts every face in the room that its data-place names. They walk there along the spine from wherever they stood: in their own time, or at a run.
function shipStand(plan, where, { walk = false, run = false } = {}) {
  const W = plan.clientWidth, H = plan.clientHeight, rects = shipRects(where), s = Math.round(Math.min(W > 500 ? 58 : 44, rects.bridge.h * H - 6)), people = [...plan.querySelectorAll(".ship-one")], letter = 7.3 * (parseFloat(getComputedStyle(plan.querySelector(".ship-room b")).fontSize) / 13 || 1), placeOf = el => el.getAttribute("data-place");
  if (!W) return;
  plan.style.setProperty("--ship-face", `${s}px`);
  people.forEach((el, n) => {
    const place = placeOf(el), group = people.filter(other => placeOf(other) === place), i = group.indexOf(el), r = rects[place], who = el.getAttribute("data-who");
    const name = SHIP_ROOMS[place][0].split(" ").reduce((most, word) => Math.max(most, word.length), 0) * letter, free = r.w * W - 16 - name, step = Math.min(s + 4, group.length < 2 ? s : Math.max(s * 0.6, (free - s) / (group.length - 1)));
    const x = (r.x + r.w) * W - 4 - s - (group.length - 1 - i) * step, y = (r.y + r.h / 2) * H - s / 2, old = shipStood[who];
    el.style.transform = `translate(${x}px,${y}px)`;
    shipStood[who] = { x, y, place };
    if (!walk || !old || old.place === place || shipStillness() || typeof el.animate !== "function") return;
    const lane = (shipEdge(SHIP_SHAPE.y + SHIP_SHAPE.tall / 2) + SHIP_SHAPE.lane / 2) * W - s / 2, far = Math.abs(old.y - y);
    el.animate([{ transform: `translate(${old.x}px,${old.y}px)`, offset: 0 }, { transform: `translate(${lane}px,${old.y}px) scale(.5)`, offset: 0.28 }, { transform: `translate(${lane}px,${y}px) scale(.5)`, offset: 0.72 }, { transform: `translate(${x}px,${y}px)`, offset: 1 }],
      run ? { duration: 700 + far * 1.6, delay: n * 40, easing: "ease-in-out", fill: "backwards" } : { duration: 900 + far * 3, delay: 250 + n * 90, easing: "ease-in-out", fill: "backwards" });
  });
}
function shipAsleep(at) { return /asleep|to sleep|keep shutting/.test(at?.line || ""); }
// What they say to each other, one line at a time, over whoever says it. It waits for nobody.
function shipOverhear() {
  const mine = shipNow, said = mine.box.querySelector(".ship-said"), lines = shipHeard().filter(talk => !talk.some(([who]) => shipAsleep(mine.where[who]))).flat();
  let at = 0;
  const live = () => shipNow === mine && mine.box.isConnected, next = () => {
    if (!live() || !lines.length) return;
    const [who, line] = lines[at++ % lines.length], spot = shipStood[who], face = mine.box.querySelector(`.ship-one[data-who="${who}"]`);
    if (spot && face && mine.box.clientWidth && !mine.box.classList.contains("ship-in") && !document.hidden) {
      said.innerHTML = `<b>${crew[who].first}</b> ${escapeHtml(line)}`;
      face.classList.add("ship-speaks");
      const plan = mine.box.querySelector(".ship-plan"), W = mine.box.clientWidth, s = face.offsetWidth, x = spot.x + plan.offsetLeft, y = spot.y + plan.offsetTop, up = y > mine.box.clientHeight * 0.3;
      // Beside them, over their own room. Over or under them if there's somebody else in it, or no room for the words.
      const lane = (shipRects(mine.where)[spot.place].x + 0.006) * plan.clientWidth + plan.offsetLeft, beside = x - lane > 150 && Object.values(mine.where).filter(at => at.place === spot.place).length < 2;
      said.style.maxWidth = beside ? `${x - lane - 10}px` : "";
      said.style.left = `${beside ? x - said.offsetWidth - 10 : Math.max(8, Math.min(W - said.offsetWidth - 8, x + s / 2 - said.offsetWidth * 0.7))}px`;
      said.style.top = `${beside ? y + (s - said.offsetHeight) / 2 : up ? y - said.offsetHeight - 8 : y + s + 8}px`;
      said.classList.toggle("ship-beside", beside); said.classList.toggle("ship-under", !beside && !up);
      said.style.setProperty("--at", `${x + s / 2 - parseFloat(said.style.left)}px`); // the point of it is at their face
      said.classList.add("ship-on");
    }
    setTimeout(() => { if (live()) { said.classList.remove("ship-on"); face?.classList.remove("ship-speaks"); setTimeout(next, 1500); } }, 3600);
  };
  setTimeout(next, 2400);
}

// ─── Free time ───

// Things to do that are nobody's in particular, one to a room that is open. The rest stay in the list. Short, so that they fit beside a face.
const SHIP_TODO = { warmth_meal: "Supper", warmth_music: "Music", warmth_laughter: "Laughter", outside_lock: "Mend the hull", book_slate: "A rattle", baths_evening: "Go in", cinema_evening: "See the film", drift_bell: "Work order", the_bunks: "Hammering", empty_berths: "Empty bunks" };
function shipTodo(buttons) {
  const out = {};
  for (const real of buttons) {
    const c = real.__ssChoice, place = FREE_DO[c.next] && !newOrder(c) && shipDoorPlace(c);
    if (place && !out[place]) out[place] = { real, name: SHIP_TODO[c.next] || FREE_DO[c.next][0], says: c.text };
  }
  return out;
}
function shipFreeHtml(todo) { return `<div class="ship" role="group" aria-label="${escapeHtml(shipSays())}">${shipHtml({ where: shipWhere(), tap: true, todo })}<div class="ship-said" aria-hidden="true"></div></div>`; }
function paintShipFree(board, todo) {
  const box = board.querySelector(".ship"), where = shipWhere(), plan = box.querySelector(".ship-plan");
  for (const who of visibleCrewKeys().filter(who => who !== "rourke")) {
    const alive = isAlive(who), at = alive ? where[who].place : SHIP_LEFT[who][0], has = alive && freeTimeButtons(who).length > 0, week = has || weekFace(who) === "cooler" ? weekFace(who) : "", el = document.createElement("button");
    el.type = "button"; el.className = `ship-one${has ? " ship-has" : ""}${week ? ` ship-${week}` : ""}${alive ? "" : " ship-lost"}`;
    el.setAttribute("data-who", who); el.setAttribute("data-place", at);
    el.setAttribute("aria-label", `${crew[who].first}, ${alive ? `in the ${SHIP_ROOMS[at][0].toLowerCase()}${has ? `: ${freeTimeButtons(who).map(btn => freeDoName(btn.__ssChoice) || "Go and see").join(", ")}` : ", busy"}${week ? `, ${week}` : ""}` : "dead"}`);
    el.innerHTML = `${alive ? faceCrop(who) : "<i></i>"}<b>${crew[who].first}</b>`;
    plan.append(el);
  }
  if (!state.flags.evenings && !hangoutsDone().length) for (const who in shipStood) delete shipStood[who]; // another run
  paintShip(box, where).then(() => warmFaces(box, where));
  const placed = () => { if (shipNow?.box === box && box.clientWidth) { const first = !box.__placed; box.__placed = true; shipStand(plan, where, { walk: first }); } };
  if (typeof ResizeObserver === "function") { // the words and the buttons settle after this
    const seen = new ResizeObserver(() => { if (!box.isConnected) return seen.disconnect(); shipShortStory(); shipBoardFits(); placed(); });
    [box, plan, document.getElementById("choices"), document.querySelector("#story > .scene-text")].forEach(el => el && seen.observe(el));
  } else placed();
  shipOverhear();
  // Three lines of the story are in sight under the ship. A tap on them shows the rest, and another puts it away.
  const main = document.getElementById("main"), said = document.querySelector("#story > .scene-text");
  main.classList.remove("ship-read");
  if (said) said.onclick = event => { if (!freeTimeOn() || sceneReveal) return; // while an answer is being read, a tap turns the page
    event.stopPropagation(); main.classList.toggle("ship-read"); shipShortStory(); };
  box.onclick = event => {
    const tap = event.target.closest("button");
    if (!tap || tap.closest(".ship-look")) return;
    event.stopPropagation();
    const who = tap.getAttribute("data-who"), place = tap.getAttribute("data-place");
    if (who && !isAlive(who)) return openCrewSheet(who);
    if (who) return shipLookAt(box, where, place, who, tap);
    if (todo[place]) return shipLookAt(box, where, place, null, tap, todo[place].real); // what it is and what it takes, before you do it
    if (shipPlaceOpen(place)) return shipLookAt(box, where, place, null, tap);
    tap.classList.add("ship-knocked"); // from now on its name is on it
    shipPeekIn(box, place, tap);
  };
}
// Something has been seen: its room has no dot any more.
function shipDots(box, where) {
  for (const room of box.querySelectorAll(".ship-room.ship-new")) {
    const place = room.getAttribute("data-place");
    if (shipToSee(place, where).length || !room.classList.contains("ship-todo") && shipFresh() === place) continue;
    room.classList.remove("ship-new"); room.setAttribute("aria-label", room.getAttribute("aria-label").replace(/, something to look at$/, ""));
  }
}
// A torch to the glass of a door that stays shut.
function shipPeekIn(box, place, from) {
  const gone = shipPlaceState(place) === "gone";
  shipGoIn(box, place, from, SHIP_ROOMS[place][1], { aim: 0.3, dark: gone ? 0.82 : 0.68, amp: 0.7 }, look => {
    look.innerHTML = `<span class="ship-where">${SHIP_ROOMS[place][0]} · ${gone ? "lost to the frost" : "shut"}</span><div class="ship-words"><p>${escapeHtml(shipPeekText(place))}</p></div><div class="ship-bar"><button type="button" class="ship-back">Back to the ship</button></div>`;
    look.querySelector(".ship-back").onclick = event => { event.stopPropagation(); shipGoOut(box); };
  });
}
function shipKnock(room, words) { room.classList.add("ship-knocked"); const note = room.querySelector("small") || room.appendChild(document.createElement("small")); note.textContent = words; }

// The story under the ship, as many whole sentences as three lines hold, and "More". The story itself stays as it is, out of sight.
function shipShortStory() {
  const app = document.getElementById("app"), main = document.getElementById("main"), said = document.querySelector("#story > .scene-text");
  if (!said || typeof said.querySelectorAll !== "function") return;
  said.querySelector(".ship-short")?.remove(); said.classList.remove("ship-cut");
  if (!freeTimeOn() || sceneReveal || !app.classList.contains("turning") || app.classList.contains("turn-whole") || main.classList.contains("ship-read") || said.querySelector(".free-warns")) return;
  const all = [...said.querySelectorAll("p")].filter(p => !p.matches(".turn-past, .turn-ahead, .reveal-hidden, .free-past") && p.textContent.trim()), first = all[0];
  if (!first || all.length < 2 && first.scrollHeight <= first.clientHeight + 2) return;
  const line = first.cloneNode(true); line.querySelector(".face-crop")?.remove();
  const name = line.querySelector(".speaker")?.textContent || "", parts = (line.querySelector(".line") || line).textContent.trim().match(/[^.?!]+[.?!]+["”]?\s*|[^.?!]+$/g) || [], short = document.createElement("p"), words = document.createElement("span"), more = document.createElement("b");
  short.className = "ship-short"; more.textContent = "More"; short.append(words, " ", more); said.append(short); said.classList.add("ship-cut");
  let many = parts.length;
  do words.textContent = (name ? name + ": " : "") + parts.slice(0, many).join("").trim(); while (short.scrollHeight > short.clientHeight + 2 && --many > 0);
  if (!many) { short.remove(); said.classList.remove("ship-cut"); } // one sentence that is longer than that
}

// Into a room. `fill` puts the words and the buttons there; `light` is how it's lit.
function shipGoIn(box, place, from, pic, light, fill) {
  const r = shipRects(shipNow.where)[place], look = document.createElement("div"), app = document.getElementById("app"), plan = box.querySelector(".ship-plan");
  box.querySelector(".ship-look")?.remove();
  look.className = "ship-look"; look.setAttribute("role", "group"); look.setAttribute("aria-label", SHIP_ROOMS[place][0]); look.__from = from;
  plan.style.transformOrigin = `${(r.x + r.w / 2) * 100}% ${(r.y + r.h / 2) * 100}%`;
  plan.inert = true; box.append(look); box.classList.add("ship-in"); app.classList.add("ship-in");
  look.onkeydown = event => { if (event.key === "Escape") { event.stopPropagation(); shipGoOut(box); } };
  shipLitRoom(look, pic, light); fill(look);
  shipSoundPlayer.roomShown(place, shipPlaceState(place) !== "open"); // src/audio.js
  requestAnimationFrame(() => look.classList.add("ship-on"));
  if (app.classList.contains("turn-whole")) box.scrollIntoView({ block: "center" }); // all of it was asked for, and the ship is a long way down
  look.querySelector("button")?.focus({ preventScroll: true });
  return look;
}
async function shipLitRoom(look, pic, light) {
  const src = `images/${pic}.jpg`, img = await shipPicture(src);
  if (!img || !look.isConnected) return;
  shipRoomLight ||= new MovingLight();
  shipRoomLight.show(look, img, light);
  const lit = look.classList.contains("ship-lights"); // it was opened before its picture had come
  shipRoomLight.jump({ dark: lit ? 0 : light.dark || 0 }); // the last room that was looked into may have been dark
  if (lit) shipRoomLight.set({ amp: 1.25 });
}
function shipGoOut(box) {
  const look = box.querySelector(".ship-look");
  box.classList.remove("ship-in"); document.getElementById("app").classList.remove("ship-in"); box.querySelector(".ship-plan").inert = false;
  shipBoardFits(); // the window may have changed in the meantime. It's still drawn large here: offsetHeight doesn't mind
  if (!look) return;
  shipSoundPlayer.roomShown("");
  look.classList.remove("ship-on"); look.inert = true;
  setTimeout(() => look.remove(), shipStillness() ? 0 : 350);
  look.__from?.focus({ preventScroll: true });
}
// What somebody says, for the words in a room.
function shipSpoken(who, text) { return text.split("\n\n").map((part, n) => `<p>${n ? "" : `<b>${crew[who].first}</b>`}${escapeHtml(part)}</p>`).join(""); }
// `real`: something to do in the room that is nobody's in particular. `asked`: the find that `who` has just been asked about.
function shipLookAt(box, where, place, who, from, real, asked) {
  const here = Object.keys(where).filter(one => where[one].place === place);
  if (!real) who ||= here.find(one => freeTimeButtons(one).length) || here[0];
  const hides = src => !!src && coverNudityInPictures() && pictureShowsNudity(`images/${src}.jpg`);
  const pic = who ? (hides(where[who].pic) ? who : where[who].pic) : SHIP_ROOMS[place][1], dark = !who && (place === "galley" && state.supplies <= 25 || ["engine", "vault"].includes(place) && state.integrity <= 45);
  shipGoIn(box, place, from, pic, { aim: who ? 0.12 : 0.3, dark: dark ? 0.5 : 0 }, look => {
    const words = [], trace = shipTraces(place).slice(-1)[0], name = who && crew[who].first, buttons = who ? freeTimeButtons(who) : [], week = who ? weekFace(who) : "";
    const found = !who && !real && shipToSee(place, where)[0] || "";
    if (asked) { shipLook(`${asked}_said`); words.push(shipSpoken(who, SHIP_FINDS[asked].say[who])); }
    else if (week === "waiting" && buttons.length) words.push(`<p class="ship-old">${name} waited for you last week.</p>`);
    else if (week === "cooler") words.push(`<p class="ship-old">${escapeHtml(weekColdLine(who))}</p>`);
    else if (trace && who) words.push(`<p class="ship-old">${escapeHtml(trace)}</p>`);
    if (found) { shipLook(found); words.push(`<p>${escapeHtml(SHIP_FINDS[found].see)}</p>`); }
    else if (!real && !asked) words.push(who ? `<p><b>${where[who].with ? `${name} and ${crew[where[who].with].first}` : name}</b>${escapeHtml(where[who].line)}</p>` : `<p>${escapeHtml(trace || (shipSideRoom(place) ? byRound(ROOMS[place].seen) : SHIP_NOBODY[place]))}</p>`);
    const weekly = weeksOn() && ["act3_spine_next", "spine_late"].includes(state.scene) && (real || buttons.length);
    look.innerHTML = `<span class="ship-where">${SHIP_ROOMS[place][0]}${weekly ? ` · ${weekLeftWords()}` : ""}</span><div class="ship-words">${words.join("")}</div><div class="ship-bar"><button type="button" class="ship-back">Back to the ship</button></div>`;
    const list = look.querySelector(".ship-words"), bar = look.querySelector(".ship-bar");
    for (const copy of real ? [freeTimeCopy(real, () => shipGoOut(box))] : freeTimeCopies(who, () => shipGoOut(box))) list.append(copy);
    // Looking round. In an empty room it's what you see first; with somebody there it's a button, out of the way of what the two of you can do.
    const ask = id => { const teller = shipFindTeller(id), btn = document.createElement("button"); btn.type = "button"; btn.className = "choice-btn ship-ask"; btn.innerHTML = `<b>${teller === who ? escapeHtml(SHIP_FINDS[id].ask) : `Go and ask ${crew[teller].first}`}</b>`; btn.onclick = event => { event.stopPropagation(); shipLookAt(box, where, where[teller].place, teller, from, null, id); }; list.append(btn); };
    const see = who || real ? shipToSee(place, where)[0] : "";
    if (found) ask(found); else if (who && !asked && shipToAsk(who)) ask(shipToAsk(who));
    if (see) {
      const btn = document.createElement("button"), heard = !!SHIP_ASIDES[see];
      btn.type = "button"; btn.className = "ship-round"; btn.textContent = heard ? "Listen" : "Look round";
      btn.onclick = event => {
        event.stopPropagation(); btn.remove(); shipLook(see);
        list.innerHTML = heard ? SHIP_ASIDES[see].map(([one, line]) => shipSpoken(one, line)).join("") : `<p>${escapeHtml(SHIP_FINDS[see].see)}</p>`;
        if (!heard) ask(see);
        const on = document.createElement("button"); on.type = "button"; on.className = "choice-btn ship-ask"; on.innerHTML = `<b>${heard ? "Go in" : who ? `Turn back to ${name}` : "Go on"}</b>`;
        on.onclick = back => { back.stopPropagation(); shipLookAt(box, where, place, who, from, real); };
        list.append(on); shipDots(box, where); list.querySelector("button").focus({ preventScroll: true });
      };
      look.append(btn);
    }
    shipDots(box, where);
    for (const other of here.filter(one => one !== who).slice(0, 3)) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "ship-other"; btn.setAttribute("aria-label", `${crew[other].first} is here too`); btn.innerHTML = faceCrop(other);
      btn.onclick = event => { event.stopPropagation(); shipLookAt(box, where, place, other, from); };
      bar.append(btn);
    }
    if (who) {
      const page = document.createElement("button");
      page.type = "button"; page.className = "ship-page"; page.textContent = `About ${name}`;
      page.onclick = event => { event.stopPropagation(); openCrewSheet(who); };
      bar.append(page);
    }
    look.querySelector(".ship-back").onclick = event => { event.stopPropagation(); shipGoOut(box); };
  });
}

// ─── A shut room ───

function shipBoardHtml() { return `<div id="ship-board"><div class="ship" role="group" aria-label="${escapeHtml(shipSays())}">${shipHtml({ tap: true })}</div></div>`; }
function shipDoorButton(place) { return gameplayChoiceButtons().find(btn => btn.__ssChoice?.next === `room_${place}`); }
// SUN-SCREENS-03: every room stands clear of the words over the ship and of the words and buttons under it, in free time as well. On a small phone, or with
// large text, they lay on the first room and on the last one. The ship goes down by as much as it takes, and is made lower where there isn't the height.
function shipBoardFits() {
  const plan = document.querySelector("#ship-board .ship-plan, #free-time .ship-plan"), app = document.getElementById("app"), at = el => el.getBoundingClientRect(), edges = (what, edge) => [...document.querySelectorAll(what)].filter(el => el.offsetHeight && getComputedStyle(el).visibility !== "hidden").map(el => at(el)[edge]);
  if (!plan?.style || app.classList.contains("ship-in") || document.getElementById("main").classList.contains("ship-read")) return; // in a room, or the words lie open over it: as it was, until that is put away
  plan.style.top = plan.style.bottom = plan.style.height = ""; plan.classList.remove("ship-low");
  const free = app.classList.contains("free-time");
  if (!app.classList.contains("turning") || !(free || app.classList.contains("ship-asks")) || !plan.clientHeight) return;
  const box = at(plan.parentNode), now = { top: box.top + plan.offsetTop, height: plan.offsetHeight }, over = edges(free ? "#free-time > :is(h2, p)" : "#story .scene-text > p", "bottom"), under = edges(free ? app.classList.contains("turn-whole") ? "#choices > button" : "#choices > button, #story > .scene-text" : "#choices > button", "top");
  const top = Math.max(now.top + now.height * SHIP_SHAPE.y, ...over.map(y => y + 7)), high = Math.min(now.height, (Math.min(...under.map(y => y - 7), box.bottom) - top) / SHIP_SHAPE.tall), from = top - high * SHIP_SHAPE.y;
  if (Math.abs(from - now.top) < 1 && high > now.height - 1) return;
  Object.assign(plan.style, { top: `${from - box.top}px`, bottom: "auto", height: `${high}px` });
  plan.classList.toggle("ship-low", high * SHIP_SHAPE.tall / SHIP_DECKS.length < 38); // no second line in a room
}
// Called once the scene's own buttons are there. A room's own button is its door, and what is left stands under the ship.
function paintShipBoard() {
  const board = document.getElementById("ship-board");
  document.getElementById("app").classList.toggle("ship-rooms", !!board);
  if (!board || typeof board.append !== "function") return;
  const box = board.querySelector(".ship");
  for (const real of gameplayChoiceButtons()) {
    if (ROOMS[String(real.__ssChoice.next).replace(/^room_/, "")]) { real.classList.add("on-a-door"); real.removeAttribute("aria-keyshortcuts"); }
  }
  paintShip(box);
  box.onclick = event => {
    const tap = event.target.closest("button");
    if (!tap || tap.closest(".ship-look") || sceneReveal) return; // it's still being read
    event.stopPropagation();
    const place = tap.getAttribute("data-place"), real = shipDoorButton(place);
    if (!real) return shipPlaceOpen(place) ? shipLookAt(box, {}, place, null, tap) : shipKnock(tap, shipPlaceState(place) === "gone" ? "Frozen solid" : "Still shut");
    shipGoIn(box, place, tap, SHIP_ROOMS[place][1], { aim: 0.3, dark: 1, amp: 0.5 }, look => {
      const room = ROOMS[place], frail = roomsStop() === 1 && state.flags.rooms_frail === place;
      look.innerHTML = `<span class="ship-where">Shut since the first day</span><div class="ship-words"><p><b>${escapeHtml(room.label)}</b>${escapeHtml(byRound(room.hint))}${frail ? " There's frost on the wall. It won't keep." : ""}</p></div><div class="ship-bar"><button type="button" class="ship-back">Not this one</button></div>`;
      const open = document.createElement("button");
      open.type = "button"; open.className = "choice-btn ship-open"; open.disabled = real.disabled;
      open.innerHTML = `<span class="choice-label"><b>Open it.</b> ${escapeHtml(room.use)}.</span>${real.disabled ? real.querySelector(".choice-reason")?.outerHTML || "" : showCostsOnChoices() ? real.__ssChoiceEffectsHtml : ""}`;
      open.onclick = tapped => {
        tapped.stopPropagation(); look.inert = true; look.classList.add("ship-lights");
        shipSoundPlayer.roomOpened();
        shipRoomLight?.set({ dark: 0, amp: 1.25 });
        setTimeout(() => { if (!look.isConnected) return; shipGoOut(box); if (!document.getElementById("game-screen").classList.contains("hidden")) activateGameplayChoice(real); /* not once they have gone to the title */ }, shipStillness() ? 0 : 1100);
      };
      look.querySelector(".ship-words").append(open);
      look.querySelector(".ship-back").onclick = back => { back.stopPropagation(); shipGoOut(box); };
    });
  };
}

// ─── An emergency begins in its room ───

// Whoever is aboard runs for it. Who doesn't fit in there any more is next door, on the nearest deck that has room.
function shipRunTo(at, many) {
  const rects = shipRects(shipWhere(() => [])), decks = SHIP_DECKS.map(([place]) => place), far = place => Math.min(...at.map(one => Math.abs(decks.indexOf(one) - decks.indexOf(place))));
  const fits = place => Math.max(1, Math.floor(rects[place].w / 0.135)), to = [];
  for (let n = 0; to.length < many && n < 8; n++) for (const place of at) if (n < fits(place)) to.push(place);
  for (const place of decks.filter(one => !at.includes(one)).sort((a, b) => far(a) - far(b))) for (let n = 0; n < fits(place); n++) to.push(place);
  return to.slice(0, many);
}
// Over the screen that it leads to, which is there already, once the answer to the last order has been read. Not on Continue, and not for
// somebody who has asked for less motion.
let shipAlarmAt = ""; // the scene that was walked into, until it has been seen to
function shipAlarm() {
  const id = shipAlarmAt, at = SHIP_ALARMS[id], app = document.getElementById("app");
  shipAlarmAt = "";
  document.getElementById("ship-alarm")?.remove?.();
  if (!at || state.scene !== id || shipStillness() || typeof app.append !== "function" || readTextPace() !== "paced") return;
  const box = document.createElement("div"), canvas = document.createElement("canvas"), where = shipWhere(() => []), people = Object.keys(where), gone = () => { box.classList.add("ship-over"); setTimeout(() => box.remove(), 300); };
  box.id = "ship-alarm"; box.className = "ship"; box.setAttribute("aria-hidden", "true"); box.innerHTML = `${shipHtml({ where, alarm: at })}<p class="ship-call">Emergency<b>${at.map(place => SHIP_ROOMS[place][0]).join(" and ")}</b></p>`;
  const plan = box.querySelector(".ship-plan");
  plan.insertAdjacentHTML("beforeend", people.map(who => `<span class="ship-one" data-who="${who}" data-place="${where[who].place}">${faceCrop(who)}<b>${crew[who].first}</b></span>`).join(""));
  canvas.className = "moving-light"; plan.prepend(canvas); shipCompose(canvas, where);
  app.append(box);
  shipStand(plan, where);
  shipRunTo(at, people.length).forEach((place, n) => plan.querySelector(`[data-who="${people[n]}"]`).setAttribute("data-place", place));
  setTimeout(() => { if (box.isConnected) shipStand(plan, where, { walk: true, run: true }); }, 350);
  box.onclick = event => { event.stopPropagation(); gone(); };
  setTimeout(gone, SHIP_ALARM_MS);
}
