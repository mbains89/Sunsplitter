// Sunsplitter — scenes-25.js
// 0.29 Cascade Allusive: Elias post-crisis seal + faction_split
// Strict scene shape only: text | choices | onEnter | image
// SUN-SHORTER-SUPPER-01: the supper had a line for nearly everything a run had done, and came to 460 words. The things that people
// bring up over the kettles are marked with a weight here (1 is the heaviest). SUN-SHORT-VOTES-01: the heaviest one is told.
// SUN-VOTES-FINALE-01: one of them can be a paragraph and somebody's answer to it, so each paragraph has the mark, and no two have the same weight.
const SUPPER_MARK = "\u0002";
const supperAside = (weight, line) => line ? line.trimEnd().split("\n\n").map(p => `${SUPPER_MARK}${String.fromCharCode(64 + weight)}${p}\n\n`).join("") : "";
function supperTrim(text, room = true) {
  const parts = text.split("\n\n"), first = parts.filter(p => p[0] === SUPPER_MARK).map(p => p[1]).sort()[0];
  return parts.filter(p => p[0] !== SUPPER_MARK || room && p[1] === first).map(p => p[0] === SUPPER_MARK ? p.slice(2) : p).join("\n\n");
}

// What stands between the Commander and the crew, in one line. For all three tellings.
function factionStanding() {
  const f = state.flags, shape = ideologyShape();
  const say = inTelling;
  // SUN-ENDINGS-01: told as its strongest line, not as all of them.
  const standing = [];
  if (state.cohesion <= 0) standing.push(`Nobody passes you anything. They do as they're told, and then they stop.`);
  if (leftStandingLine()) standing.push(leftStandingLine()); // SUN-LEFT-BEHIND-01
  if (f.cascade_truth === "open") standing.push(say(`The cascade records are pinned up by the door. People read them with their backs to you.`,
    `There's always somebody standing at the door with a cup, reading the cascade records. They step in front of the page when you go by.`,
    `You'd had the cascade records put up on the wall, for anybody to read. Somebody has underlined a bit of them. It's a different bit every night.`));
  else if (f.cascade_truth === "sealed") standing.push(say(`Somebody asks when they'll be allowed to see the cascade records. You're the one who sealed them, so they're asking you.`,
    `"What's in the cascade records?" says somebody. They say it every night, in the same voice, and then they wait for you to change the subject.`,
    `There's a gap on the shelf where the cascade records used to be, before you had them sealed. People stand their cups in the gap, and look at you.`));
  if (hasMark("conflict", "held")) standing.push(say(`You held the line when it came to a quarrel in the corridor. Nobody has quarreled there since. They wait until you've gone.`,
    `There was a fight in the corridor once, and you wouldn't be moved. They have their fights in here now, and they stop when they hear you.`,
    `People remember the time that you stood in the corridor and wouldn't give way. It worked very well. They've stopped telling you when they fall out.`));
  else if (hasMark("conflict", "backed")) {
    standing.push(say(`You gave ground when it came to a quarrel in the corridor. The ones you gave it to remember that kindly.`,
      `There was a fight in the corridor once, and you let them have it. They'll still make room for you on the bench.`,
      `People remember the time that you gave way in the corridor. One or two of them have been nice to you ever since. You'd rather that they stopped.`) + (isAlive("elias") ? say(` Elias remembers it.`, ` Elias won't.`, ` Elias isn't one of them.`) : ``));
  }
  if (keysOnHook()) { // SUN-LATER-UPDATE-02
    standing.push(isAlive("elias") ? `The keys are on their hook by the door, where you all voted to have them. Elias has sat down where he can see it.` : `The keys are on their hook by the door, where you all voted to have them. Nobody sits in the place that Elias used to watch it from.`);
  } else if (f.elias_power === "high") {
    standing.push(isAlive("elias")
      ? say(`Elias still has the keys that you gave him. He puts them on the table when he sits down.`, `You can hear Elias coming, because of the keys. You gave him those. By the time he's through the hatch, people have finished what they were saying.`,
        `Elias wears the keys that you gave him on a ring at his belt. He's the only one in the room who doesn't seem to hear them.`)
      : say(`Elias's keys are on the hook by the door. Nobody has picked them up, and nobody has broken one of his rules.`, `Somebody has hung Elias's keys up by the door. They all still wipe their feet.`,
        `The keys that you gave Elias are on a nail beside the stove. People hang their coats a bit further along, so as not to cover them.`));
  }
  if (f.file) { /* SUN-ELIAS-FILE-01: the whole ship has heard the file; the top of this screen says so */ }
  else if (f.past === "owned") {
    standing.push(isAlive("elias")
      ? say(`You told Elias what you did to get here, to his face. He has never brought it up again. You've noticed him not bringing it up.`,
        `Elias has known what you did to get here ever since you told him. He passes you the salt the same way as he does for everybody.`,
        `You'd told Elias what you did to get here. He looks up when you come in, and he looks down again. That's all that he's ever done about it.`)
      : say(`You told Elias what you did to get here, to his face. There's nobody left who could use it.`,
        `You'd told Elias what you did to get here. He never repeated it, and now he can't.`, `You'd told Elias what you did to get here, and it went with him.`));
  } else if (f.past === "deflected" || f.past === "denied") {
    standing.push(isAlive("elias")
      ? say(`Elias still has your file, and he hasn't used it. Tonight he has brought it to supper.`,
        `There's a folder under Elias's plate. It's your file. He's using it as a mat.`,
        `Elias has your file with him. He hasn't opened it, and he has put it where you can see that he hasn't.`)
      : say(`Your file is still on the ship somewhere. Elias was the only one who knew where.`,
        `Nobody has come across the place where Elias kept your file. You still open drawers quite carefully.`,
        `Elias had put your file away somewhere safe. He was good at that. You haven't found it.`));
  } else if (f.past === "threatened" && isAlive("elias")) {
    standing.push(say(`Elias hasn't used your file. He hasn't forgotten what you said to him about it, either.`,
      `You'd told Elias what would happen to him if he ever used your file. He moves his chair back a bit when you sit down.`,
      `Elias says good evening to you. He says it as if he were signing for something. He has done it that way since you threatened him about the file.`));
  }
  if (hasMark("elias", "bonded") && isAlive("elias")) standing.push(`When there's nobody else about, Elias answers you before you've finished. In here he waits.`);
  if (hasMark("tomas", "bonded") && isAlive("tomas")) standing.push(`Tomas moves up on the bench when you come in. He doesn't look round to see who it is.`);
  if (hasMark("jiro", "bonded") && isAlive("jiro")) standing.push(`Jiro's reports have begun to say good morning.`);
  // SUN-RECAP-HONESTY-01: the debtor list prints once, in the ending, not here and at final_choice too.
  if (state.past_known_by && state.past_known_by.lena && isAlive("lena")) {
    standing.push(`Lena knows some of what you did on the ground. She has it down under existing conditions.`);
  }
  if (f.mira_favor && isAlive("mira")) standing.push(`Mira opened a cage for you, once. She has told you that it was once.`);
  if (f.elias_power === "limited" && isAlive("elias")) standing.push(f.packs === "keys" ? `Elias still stops outside the stores, on his round, and looks at the lock. He doesn't have the key to it now.` : say(`Elias asks you before he does anything. He makes sure that everybody hears him ask.`, `"Permission to sit down, Commander," says Elias. He has been like that since you cut his powers. He says it quite pleasantly.`, `Elias puts up his hand before he speaks. He has done it since the day that you cut his powers, and he keeps it up until you've nodded.`));
  if (f.mid_arc === shape) { /* same lean as above */ }
  else if (f.mid_arc === "future") standing.push(say(`The work that you chose, back in the middle, was all for the cold end of the ship. The people from the warm end still bring it up.`,
    `"It was the drive and the vault you went to see to," somebody says, "when there was a choice." They've been saving it.`,
    `"I noticed what got seen to, that time that we couldn't do it all," says somebody from the warm end. "It was the drive, and it was the vault." They're talking to their cup.`));
  else if (f.mid_arc === "living") standing.push(say(`The work that you chose, back in the middle, was all for the warm end of the ship. The people from the cold end still bring it up.`,
    `"It was the ring you went to see to," somebody says, "when there was a choice." They've been saving it.`,
    `"I noticed what got seen to, that time that we couldn't do it all," says somebody from the cold end. "It was the ring." They're talking to their cup.`));
  if (state.cohesion <= 12) standing.push(`If you want a hand with anything now, you have to ask for it twice.`);
  else if (state.supplies <= 0) standing.push(`There's nothing left in the stores. Whatever you spend next will be somebody, or it'll be the hull.`);
  else if (state.supplies <= 8 && !closeSupper()) standing.push(`There's so little left in the stores that asking for a spoon starts an argument.`);
  return standing[0] || "";
}

// SUN-VOTES-FINALE-01: the supper as a conversation, for all three tellings. Who sits where, one thing said at each kettle, what the
// room has come to, one thing that somebody brings up, how they are with you, and the question. The words of each telling are its own:
// SUPPER_FIRST below, and TOLD_AGAIN and TOLD_THIRD in src/tellings-5-last-order.js.
function supperText(w) {
  const f = state.flags, near = closeSupper(), here = side => supperSide(side).map(who => crew[who].first), paid = crisisPaid(); // SUN-SECOND-READING-01; SUN-CRISIS-AFTER-01: src/scenes-101.js
  // SUN-BLEAK-ENDING-HONESTY-01: only the living have a seat, and what they talk about is theirs.
  const future = here("future"), living = here("living"), both = future.length && living.length;
  const one = nowAtSupper(), order = side => w.order[side].filter(who => isAlive(who) && !(paid && paid.who === who)), saying = side => order(side).find(who => who !== one) || order(side)[0];
  const speaks = side => { if (paid && paid.side === side) return `${crew[paid.who].first}: ${paid.say}\n\n`; const who = saying(side); return who ? `${crew[who].first}: ${w.says[who]}\n\n` : ""; };
  let t = `${w.open({ near, both, few: visibleLivingCrewCount() <= 4 })} ${w.seats({ near, future, living })}\n\n${speaks("future")}${speaks("living")}`;
  // SUN-RECAP-HONESTY-01: a vault choice says which way the ship went, so the lean is not said as well.
  t += `${w.room[f.vault_sacrifice] || w.room[{ future: "leansVault", living: "leansCrew" }[ideologyShape()]] || w.room.even}\n\n`;
  // SUN-ELIAS-FILE-01, SUN-OWN-STORY-01: how one of them is now, and somebody else speaks at the kettles if they can (nowAtSupper, src/last-hour.js).
  // Then nobody brings up anything else.
  const own = fileFactionLine() + (one && one !== "mira" ? `${ownNow(one)}\n\n` : "");
  // SUN-FEWER-TAPS-01: one of these, and not all of them: how they are now, what somebody brings up, or how they are with you.
  // An empty ship's trust and somebody left behind go first; after them whatever an order of yours did; and small talk goes last.
  const standing = factionStanding(), asides = livesCupLine() + w.asides(near), heavy = new RegExp(`(^|\n)${SUPPER_MARK}[A-H]`).test(asides); // SUN-EMPTY-PLACE-01
  if (own) t += own;
  else if (standing && (state.cohesion <= 0 || leftStandingLine() || !heavy)) t += `${standing}\n\n`;
  else t += supperTrim(asides);
  if (one === "mira") t += `${ownNow("mira")}\n\n`;
  return t + (isAlive("mira") ? `Mira: ${paid && paid.who === "mira" ? paid.say : near ? w.asks.near : w.asks.mira}` : isAlive("vess") ? `Vess: ${w.asks.vess}` : w.asks.nobody);
}
const supperLovers = () => ["mira", "lena"].some(who => state.romance[who] && isAlive(who)) || !!state.romance.amara_tomas && isAlive("amara") && isAlive("tomas");
function supperFavorite() { const fav = favoritism(); return fav && crew[fav.favored] && isAlive(fav.favored) ? crew[fav.favored].first : ""; }

const SUPPER_FIRST = () => ({
  open: ({ near, both, few }) => near ? `One kettle isn't enough for all of you anymore, so there are two, one at each end of the same table. It's loud. It takes you a while to hear that ${both ? `there are two conversations` : `it's one long conversation, and that nobody has mentioned the other side of it`}.`
    : few ? `There are few enough of you left to sit at one table. You don't. There are two kettles in the galley now, and nobody decided it.` : `There are two kettles in the galley now. Nobody decided it.`,
  seats: ({ near, future, living }) => {
    const sit = names => `${inWords(names)} ${names.length === 1 ? "sits" : "sit"}`;
    if (!future.length && !living.length) return `Nobody sits by either of them for long enough to argue.`;
    if (!future.length || !living.length) return `${sit([...future, ...living])} by the ${near ? "loud" : "first"} one.${near ? `` : ` Nobody sits by the other. Somebody still fills it.`}`;
    return near ? `${sit(future)} at the far end. ${sit(living)} at this one.` : `${sit(future)} by the first one. ${sit(living)} by the other.`;
  },
  order: { future: ["jiro", "elias"], living: ["lena", "amara", "tomas", "sela"] },
  says: {
    jiro: `I've got two numbers here. One is how many there are in the vault, and one is what it has cost to bring them this far. I'd like somebody to look at both.`,
    elias: `I shut a hatch on people that I knew, and the vault left on time. I'm not going to start calling it cargo.`,
    lena: `You're all worn out, and it isn't the work. It's not knowing whether you come first. I can't give you anything for that.`,
    amara: `Would you look at the state of us, love? Nobody has slept. And we're to go short again, for people who haven't been born?`,
    tomas: `I laid a place for everybody tonight, and half of them were too tired to lift the spoon. I'd like to know who we're saving it all for, if it isn't them.`,
    sela: `I was told that the people in the vault are the future. I am also going to be alive tomorrow. Nobody has put me on a list.`
  },
  room: {
    future: `The power went to the vault, and people come in here in their coats.`,
    behind: `They've all come in from behind the vault, in their coats, and the whole way up the corridor they kept in step. ${{ garden: state.flags.breath_answer === "garden" ? `There's nothing left at the foot end now but the soil, and it's on everybody's socks.` : `Somebody has a bean leaf in their hair.`, curtain: `Two of them were late, and nobody has asked.`, flat: `They've slept.` }[state.flags.behind] || ``}`, // SUN-BEHIND-VAULT-01
    living: `It's warm, because you took it from the vault. ${isAlive("jiro") ? `The number that it cost is up on the wall, and Jiro sits with his back to it.` : `The number that it cost is up on the wall.`}`,
    leansVault: `They all know which one you'd sit at. It has been getting colder in the corridors to prove it.`,
    leansCrew: `They all know which one you'd sit at. The number for the vault is up on the wall, and it only goes one way.`,
    even: `You have a cup at one, and then you have a cup at the other. Nobody is fooled.`
  },
  asides: near => {
    const f = state.flags; let t = "";
    // SUN-MIDGAME-THIRD-CONSEQUENCE-01: the Green Tether disclosure.
    if (f.manifest_exposed) t += supperAside(1, isAlive("tomas") ? `"You ate a third of it," somebody says to Tomas. They mean the seeds.\n\nTomas: I did, and I can tell you what every one of them would have been.`
      : isAlive("amara") ? `"Tomas ate a third of it," somebody says. They mean the seeds.\n\nAmara: And he kept the rest of it green, and he isn't here. So you can say it to me.`
      : `Somebody brings up the third of the seeds that Tomas ate. Nobody brings up that he isn't here to answer.`);
    else if (f.manifest_lie) t += supperAside(1, `Somebody says that the breach took a third of the seeds. It's what you put in the log${isAlive("tomas") ? `. Tomas looks into his cup, and he lets it stand.` : isAlive("amara") ? `.\n\nAmara: So it says.\n\nShe gets up to fill the kettle.` : `, and by now it's what happened.`}`);
    // SUN-MIDGAME-DELAYED-CONSEQUENCE-01: records_changeorders.
    if (f.changeorders === "logged") t += supperAside(2, `Somebody reads out change order 4417, and then 4491. There's a box for the reason, and the box is empty.${isAlive("mira") ? `\n\nMira: Yes. I put it in the log so that it would be empty where people could see it.` : ` Mira would have had something to say about that.`}`);
    else if (f.changeorders === "buried") t += supperAside(2, `Somebody asks why the boarding window moved. ${isAlive("mira") ? `Mira has the pages, and they aren't signed. You told her to leave them out. She looks at you for quite a long time.` : `There was a page about that. You left it out.`}`);
    // SUN-MIDGAME-DELAYED-CONSEQUENCE-02: empty_berths.
    if (f.manifest === "read") t += supperAside(3, `Somebody says that there were two hundred and fourteen berths, as if that settled it.${isAlive("amara") ? `\n\nAmara: There were, and there were codes next to some of the names. I decided not to decide what they meant. You're very welcome to do it for me.` : ` Nobody can say what the codes next to them meant. Amara never would.`}`);
    else if (f.manifest === "declined") t += supperAside(3, `Somebody asks for the boarding list. ${isAlive("amara") ? `Amara has the tablet face down in front of her, with her cup on it. ` : ``}You let it stay shut. So they guess, and the guesses are worse.`);
    if (supperLovers()) t += supperAside(4, `The ones who have shared a bed are very careful about who passes what to whom. That gets noticed too.`);
    if (supperFavorite()) t += supperAside(5, `They've all noticed where you look when you come in. ${supperFavorite()} has noticed that they've noticed.`);
    if (f.crisis === "vent") t += supperAside(6, f.ring === "carried" ? `The lower ring has been open since the night that you went in. People still walk the long way round.` : `The lower ring is still shut. Nobody has asked you to open it.`);
    t += supperAside(7, bareSupperLine()); // SUN-SECOND-READING-01
    if (roomFixed("kitchen") && smallStores()) t += supperAside(8, `There's bread up from the big kitchen. It's one loaf, and it has been cut so thin that you can see the lamp through it.`); // SUN-THIRD-READING-01
    else if (roomFixed("kitchen")) t += supperAside(8, near ? `There's bread up from the big kitchen, in two baskets, and one of them has gone round twice.` : `Nobody has been down to the long table since the day before yesterday. The bread's still being made. It comes up here in two baskets.`); // SUN-REBUILD-SHIP-01
    // SUN-CORRIDOR-PACE-01: the evening they had together, if they had one.
    if (near) { /* they're still at it */ }
    else if (f.drift && f.drift !== "none") t += supperAside(9, `Not long ago they were all holding on to the same end of a corridor, and laughing.`);
    else if (f.cards_night) t += supperAside(9, `${isAlive("tomas") ? "Tomas's deck" : "The deck of cards"} is on the shelf between them, squared off. Nobody has dealt.`);
    if (isAlive("elias") && !f.file) t += supperAside(10, `Elias has started to keep a list. He doesn't say what it's a list of.`);
    if (hasMark("sela", "spoken") && isAlive("sela")) t += supperAside(11, `Sela has painted a yellow circle on both of the kettles.`);
    return t;
  },
  asks: {
    mira: `If you have to choose again, who's first: the people in this room, or the vault?`,
    near: `If you have to choose, Commander, who's first: us, or the vault?`,
    vess: `Question for the log, Commander. Who's first: us, or the vault?`,
    nobody: `They've stopped talking. Who's first: the people in this room, or the vault?`
  }
});

// SUN-STORY-BIBLE-01: the same supper when there is one person left to have it with, or none.
function lastTableText() {
  const sac = state.flags.vault_sacrifice, name = lastOneName();
  const cold = name ? `You've both got your coats on, because the power went to the vault.` : `You've got your coat on, because the power went to the vault.`;
  let t = name ? `There's one kettle on in the galley, and there are two cups. ${name} has put them on the same table.\n\nAll the other chairs are still out. It would take ten minutes to stack them. Neither of you has said so.\n\n`
    : `There's one kettle in the galley, and one cup. You still look round before you sit down.\n\nAll the other chairs are out. It would take ten minutes to stack them.\n\n`;
  t += crisisLastTable(); // SUN-CRISIS-AFTER-01, src/scenes-101.js
  if (sac === "future") t += `${cold}\n\n`;
  else if (sac === "living") t += `It's warm in here. You took that from the vault, for the people who used to fill the room.\n\n`;
  return t + (name ? `${name} looks at you over the top of a cup. Whatever you say next, that's the whole crew that is going to hear it.\n\nSo what do you say?` : `Whatever you say next, nobody is going to hear it. You find that you want to get it right all the same.\n\nSo what do you say?`);
}
// The three orders that never needed a crowd, at the same prices.
function lastTableOrders() {
  const name = lastOneName();
  return [
    { text: "Keep the work moving. Don't talk about the rest of it.", next: "reckon_suppress", effects: { cohesion: 1, supplies: -2, integrity: 2 }, requires: { supplies: { min: 2 } }, flag: { reckon: "suppress" },
      reply: [name ? `You write out the rota. It has two names on it, and they take turns. All of the work gets done on time.` : `You write out the rota. It has one name on it, all the way down. The work gets done on time.`] },
    { text: "Read out the names of the dead. Say something about each of them.", next: "sun_payoff", effects: { cohesion: 4 }, flag: { reckon: "memory" }, lean: { living: 1 },
      reply: [name ? `It takes most of the evening. For some of them you both start talking at once. ${name} writes it all down, and the page goes up on the wall, where the whole ship passes it. The whole ship is the two of you.` : `It takes most of the evening. You say it aloud, because it seems rude not to.`] },
    supperTruthOrder({ text: name ? `Tell ${name} what you've been carrying: the planet, the odds, and what's left.` : "Say out loud what you've been carrying: the planet, the odds, and what's left.", next: "reckon_truth", effects: { cohesion: 1 }, flag: { reckon: "truth" }, lean: { living: 1 },
      reply: [`You spend a shift writing it down first, so that nothing gets rounded off in the telling.`] }) // SUN-LAST-SUPPER-01
  ];
}

registerScenes({

  // ═══ SCENE GROUP DECLARATION ═════════════════════════════
  // SCENE_IDS: aftermath_seal, aftermath_seal_order, aftermath_seal_holds
  // VERSION: 0.29        TICKET: Cascade Allusive 6/6
  // PACKAGE: Eighty Seconds
  // SPINE: first post-crisis private-adjacent beat; precedes offshift_open
  // PRECONDITIONS: isAlive("elias") && !state.flags.junctionChoice;
  //   one-shot inherited from Last Off-Shift routing
  // STATE WRITES: none; flags.elias_question deliberately remains cold
  // DEATH EXPOSURE: none
  // DEAD-SPEECH CHECK: every node redirects when !isAlive("elias")
  // IMAGE: REUSE images/corridor_variant.jpg (never shown: each has its own plate, HITL_EVENT_PLATE_IDS)
  //   NO ART_REQUEST
  // PHRASE: spends "Standing question." once, here
  // ═════════════════════════════════

  aftermath_seal: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.aftermath_seal(); // SUN-SECOND-TELLING-03
      return `Elias is checking a seal that doesn't need it. He hears you come up behind him, and he doesn't stop.\n\nElias: The day we left, they gave me ninety seconds to shut the boarding hatch. I shut it at eighty.\n\nThe wheel goes round another quarter turn. It had been as tight as it goes.\n\nElias: There's a window in it. There were people at the window, and I knew four of them. That's the whole report.`;
    },
    choices: [
      { text: "\"Whose order was it?\"", flag: { said_order: "asked" }, next: "aftermath_seal_order", alive: "elias" },
      { text: "\"The seal held. We're here because of it.\"", flag: { said_order: "holds" }, next: "aftermath_seal_holds", alive: "elias" }
    ]
  },

  aftermath_seal_order: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `"The order to shut the hatch said STATION COMMAND," says Elias. "Station command had been dead for an hour. It's in the debris log. So whose order did I follow?"\n\nHe sets the wheel.\n\nElias: Standing question.`,
    choices: [ { text: "Leave him to it.", next: "offshift_open" } ]
  },

  aftermath_seal_holds: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `"It held," says Elias. "That's what I'm for." He goes on to the next one. There's nothing wrong with that one, either.`,
    choices: [ { text: "Leave him to it.", next: "offshift_open" } ]
  },

  // SUN-V035-PLAYTEST-JOIN-TYPO-01: paragraph boundary only; no prose/mechanics changes.
  // PRE: resolved crisisPath + junctionChoice; existing redirects remain otherwise.
  // WRITES: entry/render none; choices retain resource deltas, flags.reckon and ideology.
  // DEATH: none. DEAD SPEECH/APPEARANCE: existing isAlive/voicesFor/debtors guards retained.
  // IMAGE: REUSE images/corridor_variant.jpg; no art work.
  faction_split: {
    onEnter: () => {
      if (state.crisisPath == null) return "act3_crisis_router"; // existing 0.26
      if (!state.flags.junctionChoice) {
        if (spineLateDue()) return "spine_late"; // SUN-CORRIDOR-PACE-01
        if (isAlive("elias")) return "aftermath_seal";
        return "offshift_open";
      }
      if (fileDue()) return "file_spent"; // SUN-ELIAS-FILE-01
      tellLeftOwed(); // SUN-WHOLE-STORIES-01, src/last-hour.js
    },
    // SUN-LAST-TABLE-01: told as one supper at two tables. It used to be a list of what the run had recorded, a line for
    // each; the same facts are here, as things that somebody says or does.
    get text() {
      if (nearlyAlone()) return lastTableText(); // SUN-STORY-BIBLE-01
      const told = toldOtherwise("faction_split"); // SUN-SECOND-TELLING-04, SUN-THIRD-RUN-03
      if (told) return told;
      return supperText(SUPPER_FIRST());
    },
    // The two who take no side, or one from each side when both are gone.
    asks: () => { const ask = nearlyAlone() ? [] : [
      { who: "mira", say: "Which side are you on?", answer: "Mira: Neither. I mend what I'm told to mend. But I have to know which of them I'm allowed to lose." },
      { who: "jiro", say: "What would you do?", answer: "Jiro: I'd write it down, whichever it was. People can live with a number. They can't live with a shrug." },
      { who: "elias", say: "What would you do?", answer: "Elias: The vault. I'd say it once, out loud, and I'd expect nobody to talk to me for a week." },
      { who: "lena", say: "And you, Lena?", answer: "Lena: Us. You can't carry a vault with nobody left to do the lifting." }
    ].filter(one => isAlive(one.who) && (crewLean[one.who] === "swing" || supperSide(crewLean[one.who]).includes(one.who))); return isAlive("mira") || isAlive("jiro") ? ask.filter(one => ["mira", "jiro"].includes(one.who)) : ask; },
    get choices() { return nearlyAlone() ? lastTableOrders() : [
      { text: "Call everybody together, and have it out.", next: "reckon_public", effects: { cohesion: -3, integrity: -2 }, lean: { living: 2 }, requires: { cohesion: { min: 25 }, survivors: { min: 4 } }, flag: { reckon: "public" }, reply: [`The call goes out on the open channel: common area, end of shift, all hands. Nobody acknowledges it. Nobody needs to.`, { who: "elias", text: `Elias: Even this one's a crowd, Commander. I'll take the hatch. You sit near it.` }] },
      { text: "No talk of it. Keep everybody working.", next: "reckon_suppress", effects: { cohesion: 1, supplies: -2, integrity: 2 }, requires: { supplies: { min: 2 } }, flag: { reckon: "suppress" }, reply: [`You post the next duty roster and nothing else. The work gets done on time. Who trades shifts with whom starts telling its own story, and you let it.`, { who: "mira", text: `Mira: I've signed for my section. I've put FAULT DEFERRED, NOT CLEARED under it.` }] },
      // SUN-WEAK-SCENES-01: this order never said which side, and always counted as the vault's. Now it is two orders.
      { text: "Side with the living, in front of everybody.", next: "reckon_public", effects: { cohesion: -4 }, lean: { living: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public", side: "room" }, reply: [`You say it at the evening meal: if it comes to it again, it will be whoever is at this table. You say that it isn't up for a vote. A few people put down their forks.`, { who: "jiro", text: `Jiro: Then I'd like it written down how many aren't at the table. I have the number.\n\nHe says it, and then he passes the salt.` }, { who: "elias", text: `Elias: Then say what we're carrying them for, Commander.\n\nHe waits for a moment, in case you know.` }] },
      { text: "Side with the vault, in front of everybody. The hull round it gets mended first.", next: "reckon_public", effects: { cohesion: -6, integrity: 1 }, lean: { future: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public", side: "vault" }, reply: [`You say it at the evening meal: if it comes to it again, it will be the ones who can't ask. You say that it isn't up for a vote. Some of them look at you. More of them look at each other.`, { who: "amara", text: `Amara: I'll ask again at breakfast who slept, Commander.` }] },
      { text: "Let them talk about the people they've lost.", next: "sun_payoff", effects: { cohesion: 4 }, flag: { reckon: "memory", said_room: "open" }, lean: { living: 1 }, reply: [`You put a sheet of paper up by the galley door, with a pencil on a string. Anybody can write down the people they've lost, in their own words, and nobody is to change a line of it.`, { who: "tomas", text: `Tomas reads the top of the sheet twice. Then, under it, he writes the first name himself.` }, ...reckonNames()] },
      supperTruthOrder({ text: "Tell them everything: the planet, the odds, what's left.", next: "reckon_truth", effects: { cohesion: 1 }, flag: { reckon: "truth" }, lean: { living: 1 }, reply: [`You decide to give them all of it, and you spend a shift writing it down first, so nothing gets rounded off in the telling.`, { who: "jiro", text: `Jiro: I've crossed out one word, and it's APPROXIMATELY. You have the number. Use it.` }] }), // SUN-LAST-SUPPER-01
      ...roomsSupperChoices() // SUN-REBUILD-SHIP-01
    ].map(crisisSided); } // SUN-CRISIS-AFTER-01
  },
});
