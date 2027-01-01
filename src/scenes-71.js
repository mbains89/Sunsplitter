// Sunsplitter — scenes-71.js
// SUN-ELIAS-FILE-01 (L-066): Elias does what he said he would do.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: file_spent, file_count, file_watch, file_back
// SPINE: faction_split.onEnter sends a run here once, after the Last Off-Shift, when fileDue(); every way out
//   goes back to faction_split.
// WHY: in past_leak Elias says "If cohesion keeps falling, I will spend it", and no run ever saw him do it.
// PRECONDITIONS: fileDue() — Elias living, the Commander told about the file (past_known), three or more others
//   aboard, flags.file unset, and either the crew come apart or Elias done with the Commander.
// STATE WRITES: flags file ("yielded" | "held" | "outvoted"), file_call ("stood" | "corridor"),
//   file_days ("work" | "table" | "watch"), file_end ("post" | "keys" | "back" | "shared" | "wall");
//   elias_power = "limited" when his keys are taken; declared supplies, integrity and cohesion; trust and affinity.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every scene redirects without Elias; everyone else is read from isAlive.
// CANON: the file says what history_elias says and no more: two hydroponics specialists were struck so that a
//   commander-shaped slot could clear. Their names are read aloud and never printed.
// IMAGE: REUSE elias.jpg, reckon_public.jpg (people-free), corridor_variant_3.jpg (empty), quiet_elias.jpg.
//   Wanted: Elias at the end of the common table with one sheet of paper.
// CHRONOLOGY: VC-11, before faction_split. Six days pass on the routes where Elias holds the keys.
// ═════════════════════════════════════════════════════════════════

const FILE_CREW = ["lena", "mira", "tomas", "amara", "jiro", "sela", "vess"];

// What each person does when it comes to a count. `yes` is the Commander's side of the table.
const FILE_SIDES = {
  lena: {
    yes: `Lena, with her arms folded. "I've worked for worse," she says. "I've buried better. You'll do."`,
    no: `Lena. "I've spent this whole voyage writing down what your orders did to people," she says. "I'd like to put the pen down."`
  },
  mira: {
    yes: `Mira. "He's right about the fault and wrong about the repair," she says. "You don't change the drive over one loud bearing."`,
    no: `Mira. "I've watched you at full load for long enough to know where you fail," she says. "You fail here."`
  },
  tomas: {
    yes: `Tomas is on his feet. "Everybody at this table is sitting in somebody's chair," he says, "and I'd sooner say so and do the washing up than pretend I walked aboard clean."`,
    no: `Tomas. "You'd better hear this from me, Commander," he says. He uses the rank. "Say their names at supper. Every supper, until it's a habit. Then come and ask me again."`
  },
  amara: {
    yes: `Amara comes round the table and stands close enough to be annoyed at. "Don't thank me," she says. "I'm raging with you. I'm only doing it from over here."`,
    no: `Amara. "They'd have had the best hands on this ship," she says. "I'd have been glad of them. I'd have been glad to be told, too."`
  },
  jiro: {
    yes: `Jiro. He has thought about it for four minutes, and he says so. "I'd prefer not to change two things at once," he says. "We already changed the heading."`,
    no: `Jiro. "The list was altered, and the alteration wasn't logged," he says. "I can't run a fix from a chart like that. Nobody can."`
  },
  sela: {
    yes: `Sela sits down on the table itself, exactly in the middle. Then she moves four inches toward you. "That is a side," she says.`,
    no: `Sela. "I am not angry," she says. "I am standing where it is quieter."`
  },
  vess: {
    yes: `Vess. "I've been on a ship with nobody in charge," she says. "Keep the one you've got."`,
    no: `Vess. "I'd have wanted it logged," she says. "Day one, first line. You had all that time to log it."`
  }
};

// The other name on the laundry list, 0400, for six days.
const FILE_LAUNDRY = {
  lena: `You are on laundry at 0400, with Lena. She does hospital corners on everything, including the socks. "Your blood pressure's down," she says on the third morning, without having touched you.`,
  mira: `You are on laundry at 0400, with Mira. By the second morning she has the back off the dryer. "It's been running eleven percent hot since launch," she says. "Nobody told me. Nobody who does laundry had ever met anybody who does drives."`,
  tomas: `You are on laundry at 0400, with Tomas. He sings while he folds, and stops when he remembers who he's folding with. On the third morning he forgets to stop.`,
  amara: `You are on laundry at 0400, with Amara. "I was going to say I told you so," she says, from behind a sheet. "Then I remembered I never told you. I only thought it, very loudly."`,
  jiro: `You are on laundry at 0400, with Jiro. He pairs the socks by wear. "Left and right don't exist," he says. "Older and newer do."`,
  sela: `You are on laundry at 0400, with Sela. She wears each sheet like a cloak, once, before she folds it. She says this is how you check for holes. It is not how you check for holes.`,
  vess: `You are on laundry at 0400, with Vess. "Six years, one set of sheets," she says, with her arms full of clean ones. "This is a holiday. Don't tell him."`
};

function fileOthers() { return FILE_CREW.filter(isAlive); }

// Whether faction_split should send this run to the common area first.
// SUN-ELIAS-SPENDS-01: it used to wait for a cohesion of 30, which one random run in forty reached and no careful one, so
// hardly anybody met it. He starts at a trust of 35, so below it the Commander has lost some.
function fileCrewApart() { return state.cohesion <= 45; }
function fileDue() {
  if (state.flags.file || !state.past_known || !isAlive("elias") || fileOthers().length < 3) return false;
  const trust = state.trust.elias || 0;
  return fileCrewApart() || trust <= 20 || (state.cohesion <= 70 && (trust < 35 || state.flags.past === "threatened"));
}

// Asked to their faces, people answer for your orders (trust). Asked behind a shut hatch, they answer for you
// (affinity). Someone who shared your bed stands with you unless the trust is gone.
function fileStandsWith(who) {
  const trust = state.trust[who] || 0;
  if (state.romance[who] && trust >= 30) return true;
  return state.flags.file_call === "corridor" ? (state.affinity[who] || 0) >= 30 : trust >= 50;
}
function fileCount() {
  const yes = fileOthers().filter(fileStandsWith), no = fileOthers().filter(who => !fileStandsWith(who));
  return { yes, no, held: yes.length >= no.length, level: yes.length === no.length };
}

function filePartner() {
  const near = closestLiving();
  return near && FILE_LAUNDRY[near.who] ? near.who : fileOthers()[0];
}

// faction_split, after its first line. Text only.
function fileFactionLine() {
  const f = state.flags;
  if (!f.file) return "";
  let t = f.file === "held"
    ? `They have had their chance to be rid of you, and they stood up and were counted. It has not made them one crew. It has shown each of them where the others stand.`
    : `For six days they had somebody else to be angry with. They have you back now, and they have had time to think.`;
  if (f.file_end === "wall") t += ` The page is on the wall by the hatch. Somebody has put clear tape over the two names so that they won't rub off.`;
  return `${t}\n\n`;
}

// reckon_summary, in place of what Elias knows. Text only.
function fileReckonLine() {
  const f = state.flags;
  if (!f.file) return "";
  return `Everybody aboard knows how you got your seat. ` + (f.file === "held"
    ? `They counted hands over it, and you kept it.`
    : `Elias ran the ship for six days, and then he gave it back.`);
}

// The endings. Text only.
function fileEndingLine() {
  const f = state.flags, elias = isAlive("elias");
  if (f.turn_cost === "room" && ["moved", "stayed", "fixed"].includes(f.file_late)) return ""; // everybody sleeps in the common room, and nobody in rows B and D
  if (fileLaterLine()) return fileLaterLine(); // SUN-BRANCHES-LATER-01: what it came to stands for how it was left
  return {
    wall: `The page is still up in the common area. The tape over the two names has been changed twice.`,
    shared: elias ? `The ship still has two keys. Elias has the other one. It was cut out of a spoon, and it works.`
      : `The ship still has two keys. One of them was cut out of a spoon. It hangs on the hook where Elias kept it.`,
    back: f.file === "yielded" ? `You still have a receipt for five keys, signed and dated. You have never found the right moment to throw it away.`
      : elias ? `Elias never did sit in your chair. He had six days to.` : `Elias had your chair for six days, and never sat in it.`,
    keys: `Nobody has ever found out what the small key opens.`,
    post: elias ? `Elias still has the watch at 2200. The page is in the drawer under the rail, folded once, where you both know it is.`
      : `The page is in the drawer under the rail, folded once. Nobody else knows it is there now.`
  }[f.file_end] || "";
}

registerScenes({

  // PRE: fileDue() at faction_split | WRITES: none on entry; file or file_call by choice | DEATH: none
  // IMAGE: REUSE images/elias.jpg
  file_spent: {
    image: "images/elias.jpg",
    onEnter: () => { if (!isAlive("elias")) return "faction_split"; },
    text: () => {
      const f = state.flags;
      let t = hasMark("elias", "bonded")
        ? `Elias knocks on your door at 1800.

"Common area, 1900," he says. "I'm spending it. You get an hour. Nobody else would have."

At 1900 everybody is there.`
        : `You're the last to hear that there's a meeting. The common area is full.`;
      t += ` Elias is standing at the end of the table with one sheet of paper. He has put out a chair for you, and it is not the one you usually have.

${fileCrewApart() ? `"I told you what I'd do if this got worse, Commander," he says. "It's worse."`
    : f.past === "threatened" ? `"You told me to be ready for what comes after, Commander," he says. "I told you I'd spend it when it bought something. Tonight it buys them a say."`
    : `"I kept this quiet because I thought a bad commander was better than none," he says. "I've stopped thinking so. They can tell me if I'm wrong."`}

He reads it out. It takes less than a minute. Two people from ring hydroponics had berths on this ship. Their names were struck on the ground, so that one name could clear. He reads the two names. Then he reads yours.

"That's the file," he says. "One page."`;
      const heard = f.tug && f.tug !== "shut";
      if (heard && f.tug === "berthed") t += `\n\nNobody asks where the two of them are now. ${{ planted: "Everybody in the room has walked past the bed where they're planted.", sent: "Everybody in the room has walked past two empty berths with clean sheets on them." }[f.tug_end] || "Everybody in the room has walked past berths thirty-one and thirty-two."}`;
      else if (heard) t += `\n\nSome of the room had part of this already, over a radio, from a tug with one lamp. They had not had your name in it.`;
      else if (isAlive("amara")) t += `\n\nAmara has put her cup down. "I know who they were," she says. "I'd a shelf cleared for them."`;
      if (state.past_known_by && state.past_known_by.lena && isAlive("lena")) t += `\n\nLena is looking at the table. She has known for a while, and now everybody can see that too.`;
      if (f.past === "owned" && ["boat", "yard"].includes(f.before) && !state.past_known_by?.elias) t += `\n\n"The Commander owned to another page when I asked," says Elias. "To me, with the door shut. I kept this one back."`;
      else if (f.past === "owned") t += `\n\n"The Commander owned it when I asked," says Elias. "To me, with the door shut. That's not the same as this."`;
      else if (f.past === "threatened" && fileCrewApart()) t += `\n\n"I was told to be ready for what comes after," says Elias. "I'm ready."`;
      t += livesFileLine(); // SUN-CREW-LIVES-01
      t += `\n\nHe folds the page in half.

<<<<<<< HEAD
Elias: I want the keys. ${keysOnHook() ? "The ones for the stores are on a hook. I need the rest." : f.elias_power === "high" ? "You gave me the doors. I need the rest." : f.packs === "keys" ? "You took mine, over eight packs. So I'm asking in front of everyone." : gaveOther("hook") ? "They're on a nail, where everybody can see them. So I'm asking in front of everyone." : f.elias_power === "limited" ? "You said no freelancing. So I'm asking in front of everyone." : "All of them."} ${fileCrewApart() ? "This ship can't agree on what time to eat. It can agree on this." : "Or they can say you keep them. Either way, they say it knowing."}
=======
Elias: I want the keys. ${keysOnHook() ? "The ones for the stores are on a hook. I need the rest." : f.elias_power === "high" ? "You gave me the doors. I need the rest." : f.packs === "keys" ? "You took mine, over eight packs. So I'm asking in front of everyone." : f.elias_power === "limited" ? "You said to ask you first. So I'm asking in front of everyone." : "All of them."} ${fileCrewApart() ? "This ship can't agree on what time to eat. It can agree on this." : "Or they can say you keep them. Either way, they say it knowing."}
>>>>>>> refs/land/base

Everybody is looking at you. They haven't done that for a while.`;
      return t;
    },
    choices: [
      { text: "\"It's true.\" Put the keys on the table.", next: "file_watch", effects: { cohesion: 3 }, flag: { file: "yielded" }, affinity: { elias: 4 }, trust: { elias: 8 },
        reply: [`There are five of them on the ring. The small one is for something nobody has ever found.`, { who: "elias", text: `Elias counts them, and then he sits down and writes you a receipt.` }] },
      { text: "\"It's true. I'm still in command. Anyone who says different can stand up.\"", next: "file_count", flag: { file_call: "stood" } },
      { text: "\"It's true. You decide it. I'll wait outside.\"", next: "file_count", flag: { file_call: "corridor" } }
    ]
  },

  // PRE: file_spent, contested | WRITES: file and file_end by choice | DEATH: none
  // IMAGE: REUSE images/reckon_public.jpg (people-free since SUN-GROK-REDOS-03: the table, the chairs pushed back, one page)
  file_count: {
    image: "images/reckon_public.jpg",
    onEnter: () => { if (!isAlive("elias")) return "faction_split"; },
    text: () => {
      const { yes, no, held, level } = fileCount();
      let t = state.flags.file_call === "corridor"
        ? `You wait in the corridor for a quarter of an hour, and you read a notice about rinsing your cup. When the hatch opens, they are already standing where they mean to stand.`
        : `For a moment nobody moves. Then the chairs start going back, one at a time.`;
      t += yes.length ? `\n\nOn your side of the table:\n\n${yes.map(who => FILE_SIDES[who].yes).join("\n\n")}` : `\n\nThere is nobody on your side of the table. There is a chair on it, and a cup.`;
      if (no.length) t += `\n\nOn Elias's side:\n\n${no.map(who => FILE_SIDES[who].no).join("\n\n")}`;
      else t += `\n\nThere is nobody on Elias's side but Elias.`;
      t += `\n\nElias counts it. Then he counts it again.`;
      if (level) t += `\n\n"Level," he says. "Level goes to the chair. That's the regulation. I didn't write it." He holds the page out to you.`;
      else if (held) t += `\n\n"That's clear enough," he says. "Commander." He holds the page out to you.`;
      else t += `\n\n"I'll have the keys, Commander," he says. He still calls you that. He goes on calling you that the whole time.`;
      return t;
    },
    get choices() {
      if (!fileCount().held) return [
        { text: "Put the keys on the table.", next: "file_watch", effects: { cohesion: 3 }, flag: { file: "outvoted" }, trust: { elias: 4 },
          reply: `There are five of them on the ring. The small one is for something nobody has ever found. Elias looks at it for a while, and then he puts it on the hook with the others.` },
        { text: "Throw Elias the keys.", next: "file_watch", effects: { cohesion: 1 }, flag: { file: "outvoted" }, affinity: { elias: 2 },
          reply: `He catches them. Of course he does. Somebody nearly laughs.` }
      ];
      const hook = keysOnHook(), noKeys = hook || state.flags.packs === "keys" && state.flags.elias_power !== "high"; // he said so a minute ago: you took his over eight packs, or they're on the galley's hook
      return [
        { text: "Leave Elias on the doors. He said he would do it, and he did it.", next: "faction_split", effects: { cohesion: 5 }, flag: { file: "held", file_end: "post" }, affinity: { elias: 4 }, trust: { elias: 8 },
          reply: [{ who: "elias", text: `"You'd be in your rights to take me off the watch," says Elias. "I'd have done it." He is on the watch at 2200, the same as always.` }] },
        { text: noKeys ? "Take Elias off the doors. He can stand a watch like everybody else." : "Take Elias's keys. He can stand a watch like everybody else.", next: "faction_split", effects: { integrity: 2 }, flag: { file: "held", file_end: "keys", elias_power: "limited" }, trust: { elias: -8 },
          reply: [{ who: "elias", text: hook ? `He puts one small key on the table. "This one never went on the hook," he says. "Nobody knew what to write next to it. I've tried it in everything."` : noKeys ? `He puts one small key on the table. "You missed this one," he says. "Don't ask me what it's for. I've tried it in everything."` : `He lays them out on the table in a row, largest to smallest. "Inventory's complete," he says. "Don't ask me about the small one. I've tried it in everything."` }] },
        { text: "Pin the page up by the hatch, where everybody has to pass it.", next: "faction_split", effects: { cohesion: 4 }, flag: { file: "held", file_end: "wall" }, lean: { living: 1 }, trust: { tomas: 5, amara: 5, jiro: 3 },
          reply: [`You use four pins. The two names are at the top, and ${state.flags.before === "coat" ? "the Commander's" : "yours"} is under them.`, { who: "tomas", text: `At supper Tomas reads the two names out before anybody picks up a spoon. Nobody asked him to, and nobody asks him to stop.` }] }
      ];
    }
  },

  // PRE: the keys are on the table | WRITES: file_days by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (empty corridor)
  file_watch: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { if (!isAlive("elias")) return "faction_split"; },
    text: () => {
      const who = filePartner();
      let t = `Elias runs the ship for six days, and it runs.

The lights come up at 0600 and go down at 2200. Every portion weighs the same. There is a list by the hatch of who does what, and your name is on it, in with everybody else's.`;
      if (who) t += `\n\n${FILE_LAUNDRY[who]}`;
      t += `\n\nNobody is rude to you. On the second day somebody asks you to pass the salt. It takes you a moment to understand what is odd about that. For the whole voyage, people have been getting up to fetch it themselves.

He never sits in your chair. He stands next to it. From the corridor, late, you can see him there with one hand on the back of it, as though it might roll.`;
      return t;
    },
    choices: [
      { text: "Do your shift. Then do the next one on the list.", next: "file_back", effects: { supplies: 5, integrity: 2 }, flag: { file_days: "work" },
        reply: `You clean filters. You carry water. In the bottom of locker nine you find a crate of dried apricots that three separate inventories have called "misc". By the fourth day you know which step on the aft ladder is loose. People have been stepping over it for months. You fix it.` },
      { text: "Eat with them, and stay until the plates are done.", next: "file_back", effects: { cohesion: 6 }, flag: { file_days: "table" }, lean: { living: 1 },
        reply: `The first night the conversation stops when you sit down. The second night it stops for less time. By the fifth, somebody is telling a story about you, to you, and has got most of it wrong. You don't correct it.` },
      { text: "Go up at 0300 and stand the watch with him.", next: "file_back", effects: { cohesion: 2 }, flag: { file_days: "watch" }, affinity: { elias: 8 }, trust: { elias: 8 },
        reply: [{ who: "elias", text: `"You're not on the list," says Elias. You stay where you are. After an hour he moves half a step to the left, and there is room for two at the rail.` }] }
    ]
  },

  // PRE: file_watch | WRITES: file_end by choice | DEATH: none
  // IMAGE: REUSE images/quiet_elias.jpg
  file_back: {
    image: "images/quiet_elias.jpg",
    onEnter: () => { if (!isAlive("elias")) return "faction_split"; },
    text: () => {
      let t = `On the sixth night Elias knocks on your door. He hasn't slept. He has the keys to the ship in one hand, and a list of parts in the other.

Elias: Heater's out in row B. Heater's out in row D. I've got parts for one. Both rows have people in them. Both rows asked.

He sits down on the end of your bunk. In all this time you have never seen him sit on anything that wasn't his.

Elias: I can make either one stick. I can't pick it. I went through your logs to see what rule you use. You haven't got one. You pick. Then you go and live in there with it.`;
      if (state.flags.file_days === "watch") t += `\n\nElias: Six days. They all did what I said. I kept waiting for somebody to come up at 0300 and tell me I was wrong. You came up. You didn't say it.`;
      else t += `\n\nElias: Six days. They all did what I said. I kept waiting for somebody to tell me I was wrong.`;
      t += state.flags.file === "yielded" ? `\n\nHe puts the keys down on your blanket.\n\nElias: I'll want that receipt.` : `\n\nHe puts the keys down on your blanket.`;
      return t;
    },
    choices: [
      { text: "\"Row B. I sleep in row D.\"", next: "faction_split", effects: { cohesion: 5 }, flag: { file_end: "back" }, trust: { elias: 6 },
        reply: [{ who: "elias", text: `"Yes," says Elias, as if it had been an inspection. He writes it down. Then he goes and does row B himself.` }, `By midnight the others have carried their mattresses over to row B. You told them why before they could ask. You stay in row D, in two pairs of socks.`] },
      { text: "\"Sit there. We'll pick it together. After this there are two keys.\"", next: "faction_split", effects: { cohesion: 3, integrity: 2 }, flag: { file_end: "shared" }, affinity: { elias: 6 }, trust: { elias: 8 },
        reply: [`It takes until four in the morning, and it is row B. Neither of you enjoys it.`, { who: "elias", text: `"Two keys," says Elias at the hatch. "Who breaks a tie?" You tell him you'll have to talk to each other. He looks at you for a long time. "I'd have preferred a third key," he says.` }] },
      { text: "\"Row B. And give me the page.\" Pin it up by the hatch yourself.", next: "faction_split", effects: { cohesion: 4 }, flag: { file_end: "wall" }, lean: { living: 1 }, trust: { tomas: 5, amara: 5, jiro: 3 },
        reply: [`You use four pins. The two names are at the top, and ${state.flags.before === "coat" ? "the Commander's" : "yours"} is under them.`, { who: "tomas", text: `At supper Tomas reads the two names out before anybody picks up a spoon. Nobody asked him to, and nobody asks him to stop.` }] }
    ]
  }
});
