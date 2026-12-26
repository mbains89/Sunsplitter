// Sunsplitter — scenes-25.js
// 0.29 Cascade Allusive: Elias post-crisis seal + faction_split
// Strict scene shape only: text | choices | onEnter | image
// The end of faction_split, for both of its tellings.
// SUN-SHORTER-SUPPER-01: the supper had a line for nearly everything a run had done, and came to 460 words. The things that people
// bring up over the kettles are marked with a weight here (1 is the heaviest), and the three heaviest are told, in their own order.
const SUPPER_ASIDES = 3, SUPPER_MARK = "\u0002";
const supperAside = (weight, line) => line ? SUPPER_MARK + String.fromCharCode(64 + weight) + line : "";
function supperTrim(text) {
  const parts = text.split("\n\n"), kept = parts.filter(p => p[0] === SUPPER_MARK).sort((a, b) => a.charCodeAt(1) - b.charCodeAt(1)).slice(0, SUPPER_ASIDES);
  return parts.filter(p => p[0] !== SUPPER_MARK || kept.includes(p)).map(p => p[0] === SUPPER_MARK ? p.slice(2) : p).join("\n\n");
}

function factionStanding() {
  const f = state.flags, shape = ideologyShape();
  const say = inTelling;
  let t = "";
  // SUN-ENDINGS-01: what
  // stands between the Commander and the crew is told as the three strongest lines, not as all of them.
  const standing = [];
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
  if (f.elias_power === "high") {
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
  if (f.mira_favor && isAlive("mira")) standing.push(`Mira found you some extra stock, once. She has told you that it was once.`);
  if (f.elias_power === "limited" && isAlive("elias")) standing.push(f.packs === "keys" ? `Elias still stops outside the stores, on his round, and looks at the lock. He doesn't have the key to it now.` : say(`Elias asks you before he does anything. He makes sure that everybody hears him ask.`, `"Permission to sit down, Commander," says Elias. He has been like that since you cut his powers. He says it quite pleasantly.`, `Elias puts up his hand before he speaks. He has done it since the day that you cut his powers, and he keeps it up until you've nodded.`));
  if (f.mid_arc === shape) { /* same lean as above */ }
  else if (f.mid_arc === "future") standing.push(say(`The work that you chose, back in the middle, was all for the cold end of the ship. The people from the warm end still bring it up.`,
    `"It was the drive and the vault you went to see to," somebody says, "when there was a choice." They've been saving it.`,
    `"I noticed what got seen to, that time that we couldn't do it all," says somebody from the warm end. "It was the drive, and it was the vault." They're talking to their cup.`));
  else if (f.mid_arc === "living") standing.push(say(`The work that you chose, back in the middle, was all for the warm end of the ship. The people from the cold end still bring it up.`,
    `"It was the ring you went to see to," somebody says, "when there was a choice." They've been saving it.`,
    `"I noticed what got seen to, that time that we couldn't do it all," says somebody from the cold end. "It was the ring." They're talking to their cup.`));
  if (standing.length) t += `${standing.slice(0, 3).join("\n\n")}\n\n`;
  if (state.cohesion <= 0) t += `Nobody passes you anything. They do as they're told, and then they stop.\n\n`;
  else if (state.cohesion <= 12) t += `If you want a hand with anything now, you have to ask for it twice.\n\n`;
  if (state.supplies <= 0) t += `There's nothing left in the stores. Whatever you spend next will be somebody, or it'll be the hull.\n\n`;
  else if (state.supplies <= 8 && !closeSupper()) t += `There's so little left in the stores that asking for a spoon starts an argument.\n\n`;
  if (closeSupper()) return t + say(`They've gone quiet, and they're looking at you. They'd do nearly anything for each other. It hasn't made them agree. They'd like you to say something now, while it's still a good evening.`,
    `It has gone quiet, all the way along. They like each other, and they like you, and tomorrow they'll still want two different things. Somebody has to say so. They've all agreed that it's you.`,
    `They've run out of other things to talk about, and they've all turned round on the benches. Nobody's angry. They'd only like to know which of them you're going to have to say sorry to.`);
  t += say(`They've gone quiet, and they're looking at you. The next order will not be answered the same way by everyone.`,
    `The talk has stopped, at both ends of the room, and both of the kettles are off. Whatever you say next, half of them are going to hear it wrong.`,
    `Somebody turns off the light over the stove, and after that there's nobody talking. They've each got an idea of what you ought to say. It isn't the same idea.`);
  return t.trimEnd();
}

// SUN-STORY-BIBLE-01: the same supper when there is one person left to have it with, or none.
function lastTableText() {
  const sac = state.flags.vault_sacrifice, name = lastOneName();
  const cold = name ? `You've both got your coats on, because the power went to the vault.` : `You've got your coat on, because the power went to the vault.`;
  let t = name ? `There's one kettle on in the galley, and there are two cups. ${name} has put them on the same table.\n\nAll the other chairs are still out. It would take ten minutes to stack them. Neither of you has said so.\n\n`
    : `There's one kettle in the galley, and one cup. You still look round before you sit down.\n\nAll the other chairs are out. It would take ten minutes to stack them.\n\n`;
  if (sac === "future") t += `${cold}\n\n`;
  else if (sac === "living") t += `It's warm in here. You took that from the vault, for the people who used to fill the room.\n\n`;
  return t + (name ? `${name} looks at you over the top of a cup. Whatever you say next, that's the whole crew that is going to hear it.` : `Whatever you say next, nobody is going to hear it. You find that you want to get it right all the same.`);
}
// The three orders that never needed a crowd, at the same prices.
function lastTableOrders() {
  const name = lastOneName();
  return [
    { text: "Keep the work moving. Don't talk about the rest of it.", next: "reckon_suppress", effects: { cohesion: 1, supplies: -2, integrity: 2 }, requires: { supplies: { min: 2 } }, flag: { reckon: "suppress" },
      reply: [name ? `You write out the rota. It has two names on it, and they take turns. All of the work gets done on time.` : `You write out the rota. It has one name on it, all the way down. The work gets done on time.`] },
    { text: "Read out the names of the dead. Say something about each of them.", next: "reckon_memory", effects: { cohesion: 2 }, flag: { reckon: "memory" }, lean: { living: 1 },
      reply: [name ? `It takes most of the evening. For some of them you both start talking at once.` : `It takes most of the evening. You say it aloud, because it seems rude not to.`] },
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
  // IMAGE: REUSE images/corridor_variant.jpg (shows Amara + Jiro); engine renders
  //   corridor_variant_2.jpg unless both are alive and aboard; NO ART_REQUEST
  // PHRASE: spends "Standing question." once, here
  // ═════════════════════════════════

  aftermath_seal: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    get text() {
      if (toldAgain()) return TOLD_AGAIN.aftermath_seal(); // SUN-SECOND-TELLING-03
      return `Elias is checking a seal that doesn't need it. He hears you come up behind him, and he doesn't stop.\n\n"They gave me ninety seconds," he says. "I shut it at eighty."\n\nThe wheel goes round another quarter turn. It had been as tight as it goes.\n\n"It has a window in it, that hatch. There were people at the window. I knew four of them." He wipes the wheel. "That's the whole report."`;
    },
    choices: [
      { text: "Whose order was it?", flag: { said_order: "asked" }, next: "aftermath_seal_order", alive: "elias" },
      { text: "The seal held.", flag: { said_order: "holds" }, next: "aftermath_seal_holds", alive: "elias" }
    ]
  },

  aftermath_seal_order: {
    image: "images/corridor_variant.jpg",
    onEnter: () => { if (!isAlive("elias")) return "offshift_open"; },
    text: `"It said STATION COMMAND," says Elias. "Station command had been dead for an hour. It's in the debris log. So whose order did I follow?"\n\nHe sets the wheel.\n\n"Standing question."`,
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
    },
    // SUN-LAST-TABLE-01: told as one supper at two tables. It used to be a list of what the run had recorded, a line for
    // each; the same facts are here, as things that somebody says or does.
    get text() {
      if (nearlyAlone()) return lastTableText(); // SUN-STORY-BIBLE-01
      const told = toldOtherwise("faction_split"); // SUN-SECOND-TELLING-04, SUN-THIRD-RUN-03
      if (told) return told;
      const f = state.flags, sac = f.vault_sacrifice, shape = ideologyShape();
      const near = closeSupper(); // SUN-SECOND-READING-01
      let t = near ? `One kettle isn't enough for all of you anymore, so there are two, one at each end. Everybody's at the same table. It's loud. Somebody is telling a story with a ladle.\n\n${voicesFor("future").length && voicesFor("living").length ? `It takes you a while to hear that there are two conversations.` : `It takes you a while to hear that it's one long conversation, and that nobody has mentioned the other side of it.`}\n\n`
        : visibleLivingCrewCount() <= 4 ? `There are few enough of you left to sit at one table. You don't. There are two kettles in the galley now, and nobody decided it.\n\n`
        : `There are two kettles in the galley now. Nobody decided it.\n\n`;
      t += fileFactionLine(); // SUN-ELIAS-FILE-01
      if (roomFixed("kitchen") && smallStores()) t += supperAside(7, `There's bread up from the big kitchen. It's one loaf, and it has been cut so thin that you can see the lamp through it.\n\n`); // SUN-THIRD-READING-01
      else if (roomFixed("kitchen")) t += supperAside(7, near ? `There's bread up from the big kitchen, in two baskets, and one of them has gone round twice.\n\n` : `Nobody has been down to the long table since the day before yesterday. The bread's still being made. It comes up here in two baskets.\n\n`); // SUN-REBUILD-SHIP-01
      // SUN-CORRIDOR-PACE-01: the evening they had together, if they had one.
      if (near) { /* they're still at it */ }
      else if (f.drift && f.drift !== "none") t += supperAside(8, `Not long ago they were all holding on to the same end of a corridor, and laughing.\n\n`);
      else if (f.cards_night) t += supperAside(8, `${isAlive("tomas") ? "Tomas's deck" : "The deck of cards"} is on the shelf between them, squared off. Nobody has dealt.\n\n`);

      t += livesCupLine(); // SUN-EMPTY-PLACE-01
      t += supperAside(6, bareSupperLine()); // SUN-SECOND-READING-01

      // SUN-BLEAK-ENDING-HONESTY-01: only the living have a seat, and what they talk about is theirs.
      const seated = side => voicesFor(side).map(name => name.replace(/^(Dr\.|Brother) /, "").split(" ")[0]);
      const listed = names => `${inWords(names)} ${names.length === 1 ? "sits" : "sit"}`;
      const future = seated("future"), living = seated("living");
      if (future.length) t += `${listed(future)} by the first one. ${future.length === 1 ? `The talk there is` : `They talk`} about how many there are in the vault, and how long they'd last, and what it has cost to bring them this far.\n\n`;
      if (living.length) t += `${listed(living)} by the ${future.length ? "other" : "warm"} one. ${living.length === 1 ? `The talk there is` : `They talk`} about who isn't sleeping${isAlive("amara") || isAlive("tomas") ? `, and what has come up in the trays` : ``}.\n\n`;
      if (!near && !future.length !== !living.length) t += `Nobody sits by the other one. Somebody still fills it.\n\n`;
      if (!future.length && !living.length) t += `Nobody sits by either of them for long enough to argue. The ship is mostly quiet.\n\n`;
      if (isAlive("mira") && !near) t += supperAside(11, `Mira takes hers from whichever is hot, and goes back to engineering with it.\n\n`);

      // SUN-RECAP-HONESTY-01: a vault choice says which way the ship went, so the lean is not said as well.
      if (sac === "future") t += `The power went to the vault, and people come in here in their coats.\n\n`;
      else if (sac === "living") t += `It's warm, because you took it from the vault.${isAlive("jiro") ? ` The number that it cost is up on the wall, and Jiro sits with his back to it.` : ` The number that it cost is up on the wall.`}\n\n`;
      else if (shape === "future") t += `They all know which one you'd sit at. It has been getting colder in the corridors to prove it.\n\n`;
      else if (shape === "living") t += `They all know which one you'd sit at. The number for the vault is up on the wall, and it only goes one way.\n\n`;
      else t += `You have a cup at one, and then you have a cup at the other. Nobody is fooled.\n\n`;

      if ((state.romance.mira && isAlive("mira")) || (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) || (state.romance.lena && isAlive("lena"))) {
        t += supperAside(4, `The ones who have shared a bed are very careful about who passes what to whom. That gets noticed too.\n\n`);
      }

      // SUN-MIDGAME-DELAYED-CONSEQUENCE-01: records_changeorders.
      if (state.flags.changeorders === "logged") {
        t += supperAside(2, isAlive("mira")
          ? `Somebody reads out change order 4417, and then 4491. There's a box for the reason, and the box is empty. "Yes," says Mira, from the door. "I put it in the log so that it would be empty where people could see it."\n\n`
          : `Somebody reads out change order 4417, and then 4491. There's a box for the reason, and the box is empty. Mira would have had something to say about that.\n\n`);
      } else if (state.flags.changeorders === "buried") {
        t += supperAside(2, isAlive("mira")
          ? `Somebody asks why the boarding window moved. Mira has the pages, and they aren't signed. You told her to leave them out. She looks at you for quite a long time.\n\n`
          : `Somebody asks why the boarding window moved. There was a page about that. You left it out.\n\n`);
      }

      // SUN-MIDGAME-DELAYED-CONSEQUENCE-02: empty_berths.
      if (state.flags.manifest === "read") {
        t += supperAside(3, isAlive("amara")
          ? `Somebody says that there were two hundred and fourteen berths, as if that settled it. "There were," says Amara. "And there were codes next to some of the names, and I decided not to decide what they meant. You're very welcome to do it for me."\n\n`
          : `Somebody says that there were two hundred and fourteen berths, as if that settled it. Nobody can say what the codes next to them meant. Amara never would.\n\n`);
      } else if (state.flags.manifest === "declined") {
        t += supperAside(3, isAlive("amara")
          ? `Somebody asks for the boarding list. Amara has the tablet face down in front of her, with her cup on it. You let it stay shut. So they guess, and the guesses are worse.\n\n`
          : `Somebody asks for the boarding list. You let it stay shut. So they guess, and the guesses are worse.\n\n`);
      }

      // SUN-MIDGAME-THIRD-CONSEQUENCE-01: the Green Tether disclosure.
      if (state.flags.manifest_exposed) {
        t += supperAside(1, isAlive("tomas")
          ? `"You ate a third of it," somebody says to Tomas. They mean the seeds. He has been waiting for that. "I did," he says, "and I can tell you what every one of them would have been."\n\n`
          : isAlive("amara")
            ? `"Tomas ate a third of it," somebody says. They mean the seeds. "And he kept the rest of it green," says Amara, "and he isn't here, so you can say it to me."\n\n`
            : `Somebody brings up the third of the seeds that Tomas ate. Nobody brings up that he isn't here to answer.\n\n`);
      } else if (state.flags.manifest_lie) {
        t += supperAside(1, isAlive("tomas")
          ? `Somebody says that the breach took a third of the seeds. It's what you put in the log. Tomas looks into his cup, and he lets it stand.\n\n`
          : isAlive("amara")
            ? `Somebody says that the breach took a third of the seeds. It's what you put in the log. "So it says," says Amara, and she gets up to fill the kettle.\n\n`
            : `Somebody says that the breach took a third of the seeds. It's what you put in the log, and by now it's what happened.\n\n`);
      }

      const fav = favoritism();
      if (fav && crew[fav.favored] && isAlive(fav.favored)) t += supperAside(5, `They've all noticed where you look when you come in. ${crew[fav.favored].name} has noticed that they've noticed.\n\n`);
      if (hasMark("sela", "spoken") && isAlive("sela")) t += supperAside(10, `Sela has painted a yellow circle on both of the kettles.\n\n`);
      if (f.crisis === "vent") {
        t += supperAside(5, f.ring === "carried" ? `The lower ring has been open since the night that you went in. People still walk the long way round.\n\n` : `The lower ring is still shut. Nobody has asked you to open it.\n\n`);
      }
      if (isAlive("elias")) t += supperAside(9, f.file ? `Elias checks the seals at the same hours as before.\n\n` : `Elias has started to keep a list. He doesn't say what it's a list of.\n\n`);
      return supperTrim(t) + factionStanding();
    },
    get choices() { return nearlyAlone() ? lastTableOrders() : [
      { text: "Call them together and force the fracture into the open.", next: "reckon_public", effects: { cohesion: -3, integrity: -2 }, lean: { living: 2 }, requires: { cohesion: { min: 25 }, survivors: { min: 4 } }, flag: { reckon: "public" }, reply: [`The call goes out on the open channel: common area, end of shift, all hands. Nobody acknowledges it. Nobody needs to.`, { who: "elias", text: `Elias takes the common-area hatch himself, an hour early. "Even this one's a crowd, Commander," he says. "Sit near the hatch."` }] },
      { text: "Keep the work moving. Ignore the sides until you cannot.", next: "reckon_suppress", effects: { cohesion: 1, supplies: -2, integrity: 2 }, requires: { supplies: { min: 2 } }, flag: { reckon: "suppress" }, reply: [`You post the next duty roster and nothing else. The work gets done on time. Who trades shifts with whom starts telling its own story, and you let it.`, { who: "mira", text: `Mira signs her section of the roster and adds one line under it: "Fault deferred, not cleared. Load still rising."` }] },
      // SUN-WEAK-SCENES-01: this order never said which side, and always counted as the vault's. Now it is two orders.
      { text: "Pick a side, in front of everyone. The people in this room.", next: "reckon_public", effects: { cohesion: -4 }, lean: { living: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public", side: "room" }, reply: [`You say it at the evening meal: if it comes to it again, it will be whoever is at this table. You say that it isn't up for a vote. A few people put down their forks.`, { who: "jiro", text: `"Then I'd like it minuted how many aren't at the table," says Jiro. He knows the number. He says it, and then he passes the salt.` }, { who: "elias", text: `"Then say what we're carrying them for, Commander," says Elias. He waits for a moment, in case you know.` }] },
      { text: "Pick a side, in front of everyone. The ones in the vault.", next: "reckon_public", effects: { cohesion: -6, integrity: 1 }, lean: { future: 3 }, requires: { survivors: { min: 5 }, cohesion: { min: 15 } }, flag: { reckon: "public", side: "vault" }, reply: [`You say it at the evening meal: if it comes to it again, it will be the ones who can't ask. You say that it isn't up for a vote. Some of them look at you. More of them look at each other.`, { who: "amara", text: `"There it is," Amara says quietly. "Now everyone knows whose shade they're standing in."` }] },
      { text: "Give them the right to remember the dead and the near-loss in their own words.", next: "reckon_memory", effects: { cohesion: 2 }, flag: { reckon: "memory" }, lean: { living: 1 }, reply: [`You post it where the whole ship passes: the dead and the near-loss are the crew's to remember, in their own words, and no one will edit them.`, { who: "tomas", text: `Tomas reads the notice twice. Then, under it, he writes the first name himself.` }] },
      supperTruthOrder({ text: "Tell them the truth you have been carrying — planet, odds, and what remains.", next: "reckon_truth", effects: { cohesion: 1 }, flag: { reckon: "truth" }, lean: { living: 1 }, reply: [`You decide to give them all of it, and you spend a shift writing it down first, so nothing gets rounded off in the telling.`, { who: "jiro", text: `Jiro reads your draft and strikes one word: "approximately." "You have the number," he says. "Use it."` }] }), // SUN-LAST-SUPPER-01
      ...roomsSupperChoices() // SUN-REBUILD-SHIP-01
    ]; }
  },
});
