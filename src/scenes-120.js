// Sunsplitter — scenes-120.js
// SUN-REBUILD-SHIP-01 (L-073): the shut rooms. The Commander chooses which of them the ship gets back.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: rooms_plan, rooms_on (this file); room_surgery, room_baths, room_kitchen, room_cinema, room_lathe, room_suits,
//   room_archive (src/scenes-121.js); clock_marrow, breath_bath, custody_bath (src/scenes-122.js); baths_evening, baths_hour,
//   cinema_evening (src/scenes-123.js)
// SPINE: roomsHandoff(id), called by showScene after the course map, stands rooms_plan in front of three places:
//   arc_fork, twice over      in place of the two kinds of work and their four screens (scenes-06 to 09)
//   the second rescue         once the first is behind the ship
//   A repair leads to the room it opened, and every room leaves by rooms_on, which goes back to the run.
//   records_changeorders keeps its place: it follows the records room.
// PRECONDITIONS: flags.rooms_draw, drawn at a new run. An older save has none, and plays the written work.
// THE COUNT: ROOMS_DRAWN of the seven rooms can be opened in a run, never the two that last run lacked, and there are
//   ROOMS_STOPS repairs, so two stay shut at least. One of the five is lost if the second repair passes it over.
// STATE WRITES: rooms_draw and rooms_frail (drawn), rooms_was; rooms_stop, rooms_fixed and rooms_gone, by choice; declared
//   effects, trust, affinity and lean. The flags of the rooms themselves are listed in src/state.js.
// DEATH EXPOSURE: none. A room is one more way out of a deadly order or a crisis; it never takes one away.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive. Tomas, Jiro and Vess are not aboard at the first two repairs.
// IMAGE: none on rooms_plan, which shows a drawing of the ship (roomsPlanHtml). Wanted: a plate for each room.
// ═════════════════════════════════════════════════════════════════

// name: in the middle of a sentence. order and hint: the button. label: the drawing, on one line or two. warm: which end
// of the ship it belongs to. cost: what the repair takes. seen: the corridor afterward. hint and seen: one for each round (byRound). after, land and quiet: the endings.
// shut: the ending of a run that never opened it.
const ROOMS = {
  surgery: {
    name: "the operating room", label: ["Operating", "room"], cost: { supplies: -6 }, warm: true, trust: { lena: 4 },
    order: "The operating room.", hint: ["For when somebody has hours, and not days.", "Somewhere to mend what can only be bandaged now.", "The next bad day may need a table and a lamp."],
    seen: [`There are shoes in a row outside the operating room, and there's a quarrel going on about whose are whose.`,
      `Somebody has swept the corridor outside the operating room, and then swept it again. People have started to lower their voices there.`,
      `The lamp in the operating room has been left on. You can see it from the far end of the spine, and people steer by it.`],
    after: `There's a line on the deck outside the operating room, where people take off their shoes.`,
    land: `The operating lamp came down with the first load. It still finds the middle of whatever you put under it.`,
    quiet: `In the operating room the lamp is still on. It's pointing at the middle of an empty table.`,
    shut: () => state.dead.includes("lena") ? `The door marked OPERATING ROOM is still shut. Lena used to look at it as she went by. She never said why, and nobody asked.`
      : `The door marked OPERATING ROOM is still shut. Nobody has needed it yet. They all say "yet."`
  },
  baths: {
    name: "the baths", label: ["The baths"], cost: { supplies: -3, integrity: -2 }, warm: true, affinity: { amara: 3 },
    order: "The baths.", hint: ["A great deal of water, if the ship ever runs hot, or foul.", "Warm water, and enough of it to cool the ship down.", "Everybody could be clean at the same time. The water has other uses."],
    seen: [`There are wet footprints all the way along the spine. Nobody has complained about them.`,
      `There are towels hanging up all along the spine. You have to walk with one hand in front of you.`,
      `There's a list on the door of the baths, by the hour. Somebody has put themselves down four times, in four different handwritings.`],
    // SUN-SECOND-READING-01: locked as the reserve, and never opened since.
    after: () => state.flags.room_baths === "reserve" && !state.flags.baths_night && state.flags.custody_answer !== "steam" && state.flags.breath_answer !== "bath" ? `The baths still have the lock on them, and the cover. The key's on its hook. Every morning it's hanging the other way round.` : `${state.flags.custody_answer === "steam" ? `The baths are a third full, and there's a line on the tiles where the water used to be. They're lit until midnight all the same.` : `The baths are lit until midnight.`} Somebody has painted a second ship on the wall, on the sea, going the other way.`,
    land: `The beach on the wall of the baths was the only sea that most of you had ever looked at. There's one here, under a mile of ice, and nobody has seen it yet. They say that they'll know it by the stamp.`,
    quiet: () => `The baths are ${state.flags.custody_answer === "steam" ? "a third" : "still"} full. The water is so flat that it has the whole ceiling in it.`,
    shut: () => `Behind one of the shut doors there's supposed to be a swimming bath. Some nights people say that they can hear it.`
  },
  kitchen: {
    name: "the big kitchen", label: ["The big", "kitchen"], cost: { integrity: -3, supplies: -2 }, warm: true, affinity: { amara: 3 },
    order: "The big kitchen.", hint: ["One table, long enough for everybody.", "An oven that can do more than one loaf.", "Somewhere to eat that isn't standing up."],
    seen: [`You can smell bread from the bridge. It makes it very hard to give an order.`,
      `There's flour on the handrails. You can follow it forward, all the way from the big kitchen to your own door.`,
      `Somebody has chalked up the menu on the door of the big kitchen. It says BREAD.`],
    after: `There's one long table in the kitchen. Everybody has a place at it, and nobody has the same place twice.`,
    // SUN-SECOND-READING-01: a crew that has split, and one that has stopped answering.
    split: () => fractureObeys() ? `There's one long table in the kitchen. Everybody has a place at it, and nobody looks up when you come in.` : `The long table in the big kitchen is laid at both ends now. Nobody sits in the middle. They pass the bread by walking round.`,
    land: `The jar from the big kitchen came down in somebody's coat. It is still gray, and it's still sulking, and there's bread.`,
    quiet: () => `In the big kitchen the jar on the shelf has a label that says FEED ME. ${visibleLivingCrewCount() ? "Somebody has" : "You have"}.`,
    shut: () => `The big kitchen is still shut. Somebody has written a menu on the door. It changes every day.`
  },
  cinema: {
    name: "the cinema", label: ["The cinema"], cost: { supplies: -4 }, warm: true, affinity: { sela: 3 },
    order: "The cinema.", hint: ["Somewhere to sit that isn't work.", "Two hours when nobody looks at a gauge.", "Somewhere dark that's meant to be dark."],
    seen: [`Somebody has cut a ticket window in the side of a crate. There aren't any tickets. You're asked for one all the same.`,
      `People have started to have their own seats in the cinema. Nobody has written it down, and nobody gets it wrong.`,
      `Somebody goes past you in the spine, humming. It's the tune from the film. They don't know that they're doing it.`],
    after: () => ({ rows: `In the cinema the lighthouse keeper's daughter still rows out. Nobody has seen it, and everybody knows how it goes.`,
      light: `In the cinema the lighthouse keeper's daughter still keeps the light. People come out and look at the lamps in the corridor for a bit.`,
      stopped: `The film in the cinema still stops where it stops. People have got to like it there.` })[state.flags.cinema_end]
      || `The film in the cinema has eleven reels. There are now nine opinions about the twelfth.`,
    land: `You brought the film down with you. On clear nights somebody hangs up a sheet.`,
    quiet: `In the cinema there's a white square of light on the screen, and nothing going through it.`,
    shut: () => `The cinema is still shut. There's a poster on the door for something that was coming soon.`
  },
  lathe: {
    name: "the machine shop", label: ["Machine", "shop"], cost: { supplies: -5 }, warm: false, trust: { mira: 3 },
    order: "The machine shop.", hint: ["Whatever breaks, you could make another one.", "Spare parts that you don't have to go and find.", "It can make nearly anything, if it's given a drawing."],
    seen: [`The lathe has been running all night. It has got into people's dreams as the sea.`,
      `There's a bowl of brass shavings on the galley table. Somebody thought that they were pretty.`,
      `Three things that have squeaked since the day that you left have stopped. It takes you a while to work out what's missing.`],
    after: `There's a tray of small brass parts by the door of the machine shop. Nobody knows what most of them are for. They keep turning out to be for something.`,
    land: `The lathe took nine days to bring down. It made its own feet.`,
    quiet: `In the machine shop everything is under its cloth again, and every cloth has been tucked in.`,
    shut: () => state.dead.includes("mira") ? `The machine shop is still shut. The order to open it is in Mira's writing. She had filled in everything but the date.`
      : `The machine shop is still shut. ${isAlive("mira") ? "Mira pats the door when she goes by, as you would a horse." : "Things that break are put outside it, in a row."}`
  },
  suits: {
    name: "the suit room", label: ["Suit", "room"], cost: { supplies: -4 }, warm: false, trust: { elias: 3 },
    order: "The suit room.", hint: ["Suits with an hour of air in them, and not nine minutes.", "An hour outside, for anybody who has to go.", "The suits that you've got are good for nine minutes. These are good for sixty."],
    seen: [`There's a new sort of footstep on the hull. It isn't in any hurry.`,
      `Somebody went outside last night for a loose panel, and took their time. They say that you can see the whole ship from there.`,
      `There's a clock by the lock that counts down from nine minutes. Somebody has put tape over the nine.`],
    after: () => state.flags.room_suits === "ours" ? `Your suit is still in its case. It says COMMANDER on it, and underneath, IF FOUND.`
      : `The suits are back in their cases, with their lights on. People still say good night to Mr. Okafor.`,
    land: () => state.flags.room_suits === "ours" ? `You all walked out onto the ice in suits that fitted.` : `The first name to be carried out onto the ice was OKAFOR. He'd been on the list. It seemed only right.`,
    quiet: `The suits are standing in their cases, with a light on each of them. From the door you'd think that there was a crowd in.`,
    shut: () => state.deathCause.elias === "held the line" || state.dead.includes("tomas") ? `The suit room is still shut. There's a suit on a hook beside the door, with nine minutes in it. Nobody will hang anything on top of it.`
      : `The suit room is still shut. The old suits hang on the hooks outside. They're good for nine minutes, if you don't talk.`
  },
  archive: {
    name: "the records room", label: ["Records", "room"], cost: { integrity: -3 }, warm: false, affinity: { mira: 2 },
    order: "The records room.", hint: ["Drawings of the ship, as she was really built.", "What's behind every wall, if somebody wrote it down.", "The ship doesn't match her own map. This might say why."],
    seen: [`Somebody has moved a wall by two feet, on the drawing in the corridor. They've initialed it. It was always there.`,
      `There's a new door in the corridor. It's as old as the ship. Somebody found it on a drawing, and it's a cupboard.`,
      `Somebody has pinned up a drawing in the galley, with a small red cross on it. It says YOU ARE HERE. Somebody else has added STILL.`],
    after: `The drawing on the wall outside engineering has been put right. It turns out that you'd all been living in a different ship.`,
    land: `The drawings came down in a tube. On the back of the last one there's now a plan of a village.`,
    quiet: `The drawing on the wall outside engineering is correct now, down to the last pipe. Somebody could build her again from it.`,
    shut: () => `The records room is still shut. Somewhere in it there's a drawing of what this ship is really like.`
  }
};
const ROOM_KEYS = Object.keys(ROOMS);
const ROOMS_DRAWN = 5, ROOMS_STOPS = 3;

const roomText = value => typeof value === "function" ? value() : value;
const roomsListed = flag => String(state.flags[flag] || "").split("-").filter(key => ROOMS[key]);
const roomsJoined = keys => ROOM_KEYS.filter(key => keys.includes(key)).join("-"); // written order, so that a list has one spelling
const roomsNamed = keys => inWords(keys.map(key => ROOMS[key].name));

// Drawn with the event order. The two that last run lacked are never missing twice.
function drawRooms() {
  const was = String(state.flags.rooms_was || "").split("-").filter(key => ROOMS[key]);
  const missing = drawnOrder(was.length ? [...was] : [...ROOM_KEYS]).split("-").slice(0, ROOM_KEYS.length - ROOMS_DRAWN);
  const drawn = ROOM_KEYS.filter(key => !missing.includes(key));
  state.flags.rooms_draw = drawn.join("-");
  state.flags.rooms_frail = drawnOrder([...drawn]).split("-")[0];
}
// Every list of `n` rooms there can be, for the save reader.
function roomLists(n) {
  const some = (keys, k) => k < 1 ? [[]] : keys.flatMap((key, i) => some(keys.slice(i + 1), k - 1).map(rest => [key, ...rest]));
  return some(ROOM_KEYS, n).map(keys => keys.join("-"));
}

function roomsOn() { return roomsListed("rooms_draw").length > 0; }
function roomsStop() { return Number(state.flags.rooms_stop) || 0; }
function roomsFixed() { return roomsListed("rooms_fixed"); }
function roomFixed(key) { return roomsFixed().includes(key); }
function roomsShut() { return roomsListed("rooms_draw").filter(key => !roomFixed(key)); }
function roomsOffered() { return roomsShut().filter(key => key !== state.flags.rooms_gone); }
function roomsLast() { return roomsListed("rooms_last")[0] || roomsFixed()[0] || ""; }
// Engine-endings: two rooms or more where people sit down together.
function roomsWarm() { return ["baths", "kitchen", "cinema"].filter(roomFixed).length >= 2; }

// Called by showScene for every scene that is walked into, never on a resume.
function roomsHandoff(id) {
  if (!roomsOn()) return id;
  const stop = roomsStop();
  if (id === "arc_fork" && stop < 2) return "rooms_plan";
  if (id === "arc_future_4" && stop > 0) return "rooms_on"; // out of records_changeorders
  if (stop === 2 && state.flags.course_leg === "first" && id === courseNext()) return "rooms_plan";
  return id;
}
function roomsNext() {
  const stop = roomsStop();
  return stop === 1 ? "rooms_plan" : stop === 2 ? "vault_sacrifice" : courseNext();
}

// ─── The three times of asking ───
// SUN-THIRD-RUN-01: told three ways, one to a round (runRound, src/second-telling.js), so that a third run has its own.

const ROOMS_TOLD = {
  // First: before the vault fault, with one room's worth of parts.
  first: {
    2: () => {
      let t = `There is a drawing of the ship on the wall outside engineering, and somebody has been coloring it in.

You live in about a third of it. The rest was shut on the day that you left. An empty room wants as much heating as a full one, and there were two hundred and fourteen berths, and you.

`;
      t += isAlive("mira") ? `Seven of the doors have a cross on them. "Five of those are rooms," says Mira. "I've been round them with a meter. The other two are only doors. The money ran out. There's a wall behind them, and the wall's been painted."

She has put the parts out on the deck, in a row: a heater, a motor for a door, and forty meters of pipe. "That opens one," she says. "It doesn't open one and a bit. I counted twice, because I knew that you'd ask."`
        : `Seven of the doors have a cross on them. Five of those are rooms. The other two are only doors. The money ran out, and there's a wall behind them, and the wall has been painted.

The parts are out on the deck, in a row: a heater, a motor for a door, and forty meters of pipe. That opens one.`;
      return t;
    },
    1: () => {
      let t = `Behind a panel in the spine there are seven light switches in a row, each with a label. Five of them do something.

${isAlive("mira") ? `"That's most of the ship," says Mira. "We shut it on the first day, to keep the heat in. I'd stopped thinking of it as rooms." She tries the other two, up and down. "These were never built. There's a label, and there's a wire, and then there's a wall."` : `That's most of the ship. It was shut on the first day, to keep the heat in, and people have stopped thinking of it as rooms. The other two were never built. There's a label, and there's a wire, and then there's a wall.`}

To open one of them you would need a heater, a motor for the door, and a great deal of pipe. You have a heater, a motor for a door, and a great deal of pipe. You have one of each.`;
      return t;
    },
    3: () => {
      let t = `There's a key on a hook in engineering, with a tag on it that says REST OF SHIP. Behind it there's a drawing, with seven doors marked.

`;
      t += isAlive("mira") ? `"It does all of them," says Mira. "I've been round to see. Five have a room behind them. The other two have a wall behind them, and somebody has put a handle on it." She takes the key down and looks at it. "We shut them on the first day, to keep the heat in. Nobody has asked me for this since."

What a room wants is a heater, a motor for its door, and forty meters of pipe. She has written down what's in the stores next to that, on the back of her glove. "It comes to one," she says. "I could make it look like more, if I wrote smaller."`
        : `It does all of them. Five have a room behind them. The other two have a wall behind them, and somebody has put a handle on it. They were shut on the first day, to keep the heat in, and nobody has asked for the key since.

What a room wants is a heater, a motor for its door, and forty meters of pipe. Somebody has written down what's in the stores next to that. It comes to one.`;
      return t;
    }
  },
  // Second: the next watch.
  second: {
    2: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `The parts that you gave to the hull are doing it good. You can't see that from here. What you can see is five shut doors.`}

There's enough for one more. ${isAlive("mira") ? `"These are the parts that I was keeping for something terrible," says Mira. "I've been through my list of terrible things. I'd rather have the room."` : `They're the parts that were being kept for something terrible. It hasn't come yet, and the parts are here.`}`,
    1: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `Nobody has said anything about the five doors. They've only started walking past them more slowly.`}

${isAlive("mira") ? `Mira has taken the heater out of her own cabin. She has it under one arm. "I was too warm," she says. There's ice on her collar. "That makes one more."` : `Somebody has left a heater on the deck outside engineering, with a blanket folded on top of it. There isn't a note. That makes one more.`}`,
    3: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `The five doors are still shut. Somebody has oiled the hinges, all the same.`}

${isAlive("mira") ? `"I've had the heater out of the crate store," says Mira. "It's only crates in there. I put a thermometer in with them, and none of them has complained." She sets it down on the deck, next to a motor and a coil of pipe. "So it's one more."` : `Crates don't mind the cold, so somebody has taken the heater out of the crate store. It's on the deck outside engineering, next to a motor and a coil of pipe. That's another room.`}`
  },
  // Third: with one rescue behind the ship.
  third: {
    2: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `There are five shut doors in the spine, and by now everybody has a favorite.`}

A rescue leaves things over. There are brackets, and a length of pipe, and a motor that nobody remembers bringing. ${isAlive("mira") ? `Mira has put them out in a row again. "One more," she says. "After this there isn't anything to find. I've looked inside the walls."` : `Somebody has put them out in a row on the deck, with the smallest at the front. It comes to one more room, and after that there isn't anything left to find.`}`,
    1: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `Somebody has knocked on all five of the shut doors, on the way past, for luck.`}

${isAlive("mira") ? `"I've got good news, and it's small," says Mira. She turns out her pockets on the bench. It's fittings, mostly, from the last job. She pushes them into a heap, and then she pushes the heap toward you. "One. That's all there'll ever be. I'd like you to know that before you point at anything."` : `The last job has left a heap of fittings on the bench in engineering. Everybody who goes by adds to it, out of their pockets. It comes to one more room. There won't be another heap.`}`,
    3: () => `${roomsLast() ? byRound(ROOMS[roomsLast()].seen) : `Somebody has hung a coat on the handle of one of the shut doors. Nobody has moved it.`}

${isAlive("mira") ? `Mira has taken the old cargo hoist to pieces. "It hasn't lifted anything since we left," she says. "This is a motor. This is most of a heater. It's one more room, and then I've got nothing left to take apart that we aren't using."` : `The old cargo hoist hasn't lifted anything since you left, and now it's in pieces on the deck. There's a motor in it, and most of a heater. That's enough for one more room. After that there's nothing left to take apart that isn't in use.`}`
  }
};

// Who has a finger on the drawing. At most two, so that the screen stays short.
function roomsVoices() {
  const open = roomsOffered(), lines = [], stop = roomsStop();
  if (stop === 0) {
    if (open.includes("surgery") && isAlive("lena")) lines.push(byRound([`Lena looks at one of the doors, and then she looks at you. She doesn't say anything. She goes on not saying it for some time.`, `"I've operated on a galley table," says Lena. "It was before this ship. I didn't like the light."`, `"I'll tell you which one I want after you've picked," says Lena. "I don't want you to be kind about it."`]));
    if (open.includes("kitchen") && isAlive("amara")) lines.push(byRound([`Amara has put her finger on the big kitchen, and she's leaving it there.`, `"There's a proper oven behind that one," says Amara. "I'm not saying a word. I'm only standing near it."`, `"If it's the kitchen, I'll wash up for a week," says Amara. "If it's not, I'll do it anyway, and you'll hear about it."`]));
    else if (isAlive("amara")) lines.push(byRound([`"I'd no idea there was so much of it," says Amara. "It's like finding out that your aunt's got a west wing."`, `"All that," says Amara, "and we've been taking turns at the one sink."`, `"It's like a tin with the label off," says Amara. "You'd want to give it a shake first."`]));
    if (isAlive("elias")) lines.push(byRound([`"Or none," says Elias. "That's forty meters of pipe the hull could use."`, `"The hull has four bad seams," says Elias. "That pipe would do one of them."`, `"If it's none of them, say so," says Elias. "I'll have the pipe welded by the end of the watch."`]));
  } else if (stop === 1) {
    if (open.includes("suits") && isAlive("elias")) lines.push(byRound([`"Nine minutes," says Elias. He means the suits you've got. He says it to the drawing.`, `"I'd take the suits," says Elias. "I've been out there on nine minutes. You think about the number, and not the job."`, `Elias doesn't point at anything. He's only gone to stand next to the suit room.`]));
    if (open.includes("cinema") && isAlive("sela")) lines.push(byRound([`"I would like to see the dark room," says Sela. "I am told that people used to go into it on purpose."`, `"I do not mind which," says Sela. "I would only ask you to choose one that is not for work."`, `"The drawing says that there are forty chairs in this one," says Sela. "They all face the same way. I would like to know what they are looking at."`]));
    else if (open.includes("baths") && isAlive("sela")) lines.push(byRound([`"Somewhere in there is a painted sea," says Sela. "I should like to see how they did the light."`, `"One of the doors says BATHS," says Sela. "I had thought that it was somebody's name."`, `"Somebody has painted a wall in there," says Sela. "I can smell it at the door. It is a great deal of blue."`]));
  } else {
    if (open.includes("lathe") && isRecovered("jiro") && isAlive("jiro")) lines.push(byRound([`"The machine shop has a clock in it that's accurate to a millionth of a second," says Jiro. Everybody waits. "That's all," he says. "I just thought that I'd mention it."`, `"There's ninety hours of small repairs on the list," says Jiro. "With the machine shop it's eleven."`, `"Somebody has mended the galley hatch with a spoon," says Jiro. "It's a good repair. It's cost us a spoon." He's looking at the machine shop.`]));
    if (open.includes("kitchen") && isRecovered("tomas") && isAlive("tomas")) lines.push(byRound([`"I've fed forty off a camping stove," says Tomas. "I'm not asking. I'm only telling you that I've done it."`, `"There were fewer accidents when my crew ate together," says Tomas. "I kept count for two years, and nobody ever asked to see it."`, `"Everybody here eats standing up, with their back to the wall," says Tomas. "I noticed it on the first night. I've caught myself doing it since."`]));
    if (open.includes("surgery") && isAlive("lena")) lines.push(byRound([`"I'd use it," says Lena. It's the most that she has said about it.`, `Lena points at the operating room. Then she puts her hand back in her pocket.`, `"You'd only have to need it once," says Lena. She means the operating room.`]));
  }
  return lines.slice(0, 2);
}

function roomsPlanText() {
  // Back from the breaker closet, before the first repair: the drawing was described on the way there.
  if (roomsStop() === 0 && state.flags.secret_how) return `You come back to the drawing. Nobody has started without you. There's still one heater, and one motor, and five doors.`;
  if (state.flags.rooms_last === "closet") {
    const frail = state.flags.rooms_frail, cold = roomsOffered().includes(frail);
    return `You come back to the drawing. Nobody has touched it. There's still enough for one room.${cold ? `\n\nThe frost hasn't waited. There's more of it on the wall of ${ROOMS[frail].name}. It's now, or not at all.` : ``}`;
  }
  const stop = roomsStop(), told = ROOMS_TOLD[["first", "second", "third"][stop]] || ROOMS_TOLD.third;
  let t = told[runRound()]();
  const frail = state.flags.rooms_frail;
  if (stop === 1 && roomsOffered().includes(frail)) t += `\n\n${byRound([`There's frost coming through the wall of ${ROOMS[frail].name}. If you don't open it now, you won't get another chance to.`, `When you put a light on the wall of ${ROOMS[frail].name}, it's white. That's frost. By the next repair it'll have the whole room.`, `The door of ${ROOMS[frail].name} has started to stick, and there's frost in the hinges. If it stays shut today, it won't open again.`])}`;
  if (stop === 2 && ROOMS[state.flags.rooms_gone]) t += `\n\n${byRound([`The frost has had ${ROOMS[state.flags.rooms_gone].name}. The door has gone white, and when you knock on it there isn't any sound.`, `You try the door of ${ROOMS[state.flags.rooms_gone].name} anyway. It has frozen into its frame. The frost has had that one.`, `There's a chair in front of the door of ${ROOMS[state.flags.rooms_gone].name}, so that nobody will lean on it. The frost has had it.`])}`;
  const said = roomsVoices();
  if (said.length) t += `\n\n${said.join("\n\n")}`;
  if (stop < 2) t += secretForkText("The breaker for it is in a closet on the way.", stop === 1); // SUN-CREW-SECRET-01
  return t;
}

function roomsPlanChoices() {
  const stop = roomsStop(), frail = state.flags.rooms_frail, fixed = roomsFixed();
  // What a repair settles: the count, and at the second one, whether the frost gets the room it was after.
  const settled = key => {
    const now = key ? [...fixed, key] : fixed, flag = { rooms_stop: String(stop + 1), rooms_last: key || "none" };
    if (now.length) flag.rooms_fixed = roomsJoined(now);
    if (stop === 1) flag.rooms_gone = now.includes(frail) ? "none" : frail;
    return flag;
  };
  const opts = roomsOffered().map(key => {
    const room = ROOMS[key], late = stop === 1 && key === frail;
    return { text: `${room.order} ${byRound(room.hint)}${late ? " It won't keep." : ""}`, next: "room_" + key, effects: room.cost, flag: settled(key), lean: room.warm ? { living: 3 } : { future: 3 }, ...(room.trust ? { trust: room.trust } : {}), ...(room.affinity ? { affinity: room.affinity } : {}) };
  });
  opts.push({ text: byRound(["None of them. Put the parts into the hull.", "Leave them shut. The hull can have the parts.", "No rooms. Weld all of it into the hull."]), next: "rooms_on", effects: { integrity: 5 }, flag: settled(null), lean: { future: 1 }, affinity: { elias: 2 },
    reply: [stop === 1 && state.flags.rooms_last === "none" ? `The hull has that, too. ${isAlive("elias") ? `Elias reads the drawing again on his way past. "It'd only have been a room," he says.` : `Somebody had started to sweep in front of one of the doors. They put the broom back.`}` // SUN-SECOND-READING-01: a second refusal isn't the first one over again
      : stop === 2 ? `The hull has all of it by morning. The doors stay as they are. In a while people stop slowing down when they pass them.`
      : `The hull has it by the end of the watch. ${isAlive("elias") ? `"Sensible," says Elias. He has a look at the drawing as he goes by. He looks at it for longer than he needs to.` : `Nobody says that it isn't sensible.`}`] });
  // SUN-ROOMS-AGAIN-01: at the second repair too, coming back from the breaker closet does not tell it all again.
  if (stop < 2) opts.push(...secretForkChoices().map(choice => stop === 1 ? { ...choice, flag: { ...choice.flag, rooms_last: "closet" } } : choice));
  return opts;
}

registerScenes({

  // PRE: a run that drew rooms, at one of its three repairs | WRITES: rooms_stop, rooms_last, rooms_fixed, rooms_gone by choice
  // DEATH: none | IMAGE: none; the drawing of the ship stands in its place
  rooms_plan: {
    onEnter: () => {
      if (!roomsOn()) return "vault_sacrifice";
      if (roomsStop() >= ROOMS_STOPS) return courseNext();
    },
    text: () => roomsPlanText(),
    get choices() { return roomsPlanChoices(); }
  },

  // PRE: a repair is over | Always a redirect; the text is only for a save that lands here | IMAGE: none
  rooms_on: {
    onEnter: () => roomsNext(),
    text: `You go back to the watch.`,
    get choices() { return [{ text: "Go on.", next: roomsNext() }]; }
  }

});

// ─── The drawing ─────────────────────────────────────────────────
// Drawn from the run's own flags each time it is shown, and kept nowhere. Bow at the top. A room that this run hasn't got is
// hatched, a shut one is dark, one that has been opened is lit, and one that the frost has had is crossed through.
const ROOMS_DECK = [
  [{ label: ["Bridge"], wide: true }],
  [{ label: ["Medbay"] }, { key: "surgery" }],
  [{ label: ["Galley"] }, { key: "kitchen" }],
  [{ label: ["Berths"] }, { key: "cinema" }],
  [{ label: ["Growing", "bay"] }, { key: "baths" }],
  [{ key: "archive" }, { key: "suits" }],
  [{ label: ["The vault"], wide: true }],
  [{ key: "lathe" }, { label: ["Engine", "room"] }]
];
function roomState(key) {
  return !roomsListed("rooms_draw").includes(key) ? "none" : roomFixed(key) ? "open" : state.flags.rooms_gone === key ? "gone" : "shut";
}
function roomsPlanHtml() {
  if (!roomsOn()) return "";
  const ROW = 36, GAP = 5, TOP = 40, LEFT = 46, WIDE = 248, HALF = 118, asking = state.scene === "rooms_plan" && roomsStop() < ROOMS_STOPS;
  const cells = ROOMS_DECK.flatMap((row, r) => row.map((cell, c) => {
    const x = LEFT + (c ? WIDE - HALF : 0), y = TOP + r * (ROW + GAP), w = cell.wide ? WIDE : HALF;
    const kind = cell.key ? roomState(cell.key) : "lived", label = cell.key ? ROOMS[cell.key].label : cell.label;
    const tap = asking && kind === "shut" ? ` data-room="${cell.key}"` : "", first = y + ROW / 2 + (label.length > 1 ? -2 : 5);
    return `<g class="deck-room deck-${kind}"${tap}><rect x="${x}" y="${y}" width="${w}" height="${ROW}" rx="3"/>` +
      `<text x="${x + w / 2}" y="${first}">${label.map((line, i) => `<tspan x="${x + w / 2}" dy="${i ? 14 : 0}">${escapeHtml(line)}</tspan>`).join("")}</text>` +
      (kind === "gone" ? `<path class="deck-cross" d="M${x + 4} ${y + 4} L${x + w - 4} ${y + ROW - 4} M${x + w - 4} ${y + 4} L${x + 4} ${y + ROW - 4}"/>` : "") + `</g>`;
  })).join("");
  const bottom = TOP + ROOMS_DECK.length * (ROW + GAP), height = bottom + 48;
  const hull = `M170 6 C214 14 306 22 306 58 L306 ${bottom - 4} L286 ${bottom + 12} L54 ${bottom + 12} L34 ${bottom - 4} L34 58 C34 22 126 14 170 6 Z`;
  const engines = [84, 146, 208].map(x => `<path class="deck-hull" d="M${x} ${bottom + 12} L${x - 6} ${bottom + 26} L${x + 54 - 16} ${bottom + 26} L${x + 32} ${bottom + 12}"/>`).join("");
  const lost = ROOM_KEYS.some(room => roomState(room) === "gone"), spots = lost ? [44, 98, 158, 218] : [62, 128, 202];
  const key = [["open", "Lit"], ["shut", "Shut"], ...(lost ? [["gone", "Lost"]] : []), ["none", "Never built"]].map(([kind, word], i) => {
    const x = spots[i], y = height - 15, cross = kind === "gone" ? `<path class="deck-cross" d="M${x + 2} ${y + 2} L${x + 10} ${y + 10} M${x + 10} ${y + 2} L${x + 2} ${y + 10}"/>` : "";
    return `<g class="deck-room deck-${kind}"><rect x="${x}" y="${y}" width="12" height="12" rx="2"/>${cross}</g><text class="deck-key" x="${x + 18}" y="${height - 5}">${word}</text>`;
  }).join("");
  const said = kind => ROOM_KEYS.filter(room => roomState(room) === kind).map(room => ROOMS[room].name);
  const heard = [["open", "lit"], ["shut", "shut"], ["gone", "lost to the frost"], ["none", "never built"]].map(([kind, word]) => said(kind).length ? `${word}: ${said(kind).join(", ")}` : "").filter(Boolean).join("; ");
  return `<svg class="deck-plan" viewBox="0 0 340 ${height}" role="img" aria-label="${escapeHtml(`Drawing of the ship. ${heard}.`)}">` +
    `<defs><pattern id="deck-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="deck-hatch" d="M0 0 V7"/></pattern></defs>` +
    `<path class="deck-hull" d="${hull}"/>${engines}${cells}${key}</svg>`;
}
// Stands above the text of the screen that asks, where a picture would be.
function roomsSceneHtml(id) {
  return id === "rooms_plan" ? roomsPlanHtml() : "";
}

// A tap on a dark room finds its button. The buttons are the order; the drawing only points.
function roomsPlanTap(event) {
  const cell = event.target && event.target.closest ? event.target.closest(".deck-room[data-room]") : null;
  const list = document.getElementById("choices");
  if (!cell || !list) return;
  const button = [...list.querySelectorAll("button")].find(b => b.textContent.includes(ROOMS[cell.dataset.room].order));
  if (!button || !button.offsetParent) return;
  for (const other of list.querySelectorAll(".deck-picked")) other.classList.remove("deck-picked");
  for (const other of document.querySelectorAll(".deck-room.deck-pointed")) other.classList.remove("deck-pointed");
  cell.classList.add("deck-pointed");
  button.classList.add("deck-picked");
  button.scrollIntoView({ block: "center", behavior: "auto" });
}
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", roomsPlanTap);

// ─── The endings and What Remains. Text only. ───

function roomsEndingLine(title) {
  if (!roomsOn() || !roomsStop()) return "";
  // SUN-STORY-BIBLE-01: "everybody has a place at it" is for a ship with people on it.
  const lines = roomsFixed().map(key => roomText(ROOMS[key][title === "Landfall" ? "land" : nearlyAlone() ? "quiet" : title === "Fracture" && ROOMS[key].split ? "split" : "after"]));
  if (title !== "Landfall") {
    const shut = roomsShut();
    const owed = shut.find(key => ({ surgery: "lena", lathe: "mira", suits: "tomas" })[key] && state.dead.includes({ surgery: "lena", lathe: "mira", suits: "tomas" }[key]));
    const which = owed || (state.flags.rooms_gone !== "none" && state.flags.rooms_gone) || shut[0];
    if (ROOMS[which]) lines.push(ROOMS[which].shut());
  }
  return lines.join("\n\n");
}
// The Quiet Ship has no footer. What is still lit is said before the lights are turned off.
function roomsQuietLine() {
  const lines = roomsOn() ? roomsFixed().map(key => roomText(ROOMS[key].quiet)) : [];
  return lines.length ? `${lines.join(" ")}\n\n` : "";
}
// final_choice.
function roomsFinalLine() {
  if (!roomsOn() || !roomsStop()) return "";
  const open = roomsFixed(), shut = roomsShut();
  if (!open.length) return `All five of the shut rooms are still shut. The hull had the parts. You could go round and knock.\n\n`;
  return `You go the long way round, and leave the lights on behind you: ${roomsNamed(open)}. Then you're in the dark, outside ${roomsNamed(shut)}. That was you as well.\n\n`;
}
function whatRemainsRoomsFact() {
  if (!roomsOn() || !roomsStop()) return "";
  const open = roomsFixed();
  return open.length ? `You opened ${roomsNamed(open)}, and left ${roomsNamed(roomsShut())} shut.` : `You left all of the shut rooms shut.`;
}
