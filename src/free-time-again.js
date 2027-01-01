// Sunsplitter — free-time-again.js
// SUN-FREE-TIME-AGAIN-01: free time over several runs. Measured, five runs in a row for 64 players: by the third run half of all visits were ones
// that the player had had, in the same words, and Lena, Sela, Amara and Mira often had nothing to do with you as a friend.
//
// 1. What somebody says first is about this run: whoever has died, what you ordered, whether they're angry with you (HANG_NOW). Each thing is said
//    once a run, by the one it matters to. It's the first paragraph of a visit, and nothing if there's nothing to say.
// 2. Whom you had what with, in the runs before, is kept (visits_was). What you haven't had, or had longest ago, is offered first. An hour that you
//    had lately waits while the same person has one that you haven't, and comes back once that's done.
// 3. On the first walk round the ship, whoever's first visit you've had before has something else for you. Lena has something from the first run.
// The partners' evenings, the crew's own stories and everything between two of them are left alone.
// STATE WRITES: flags visits (this run's, "a-b"), visits_was (the runs before, the latest first) and hang_now (what has been said, "who.key-who.key").

const FRIEND_VISITS = { quiet_sela: "sela", quiet_mira: "mira", quiet_amara: "amara", quiet_tomas: "tomas", bond_tomas: "tomas", bond_elias: "elias", bond_jiro: "jiro" };
const VISITS_KEPT = 40; // there are 31 to have
function isVisitList(value) { return typeof value === "string" && /^[a-z0-9_]+(-[a-z0-9_]+)*$/.test(value) && value.split("-").length <= VISITS_KEPT * 2; }
// "drink_tomas2" is drink_tomas, told the other way (HANG_AGAIN, src/hangouts-again.js).
function visitIds(key) { return flagList(key).map(id => id.replace(/2$/, "")); }
function visitsDone() { return [...new Set([...hangoutsDone(), ...visitIds("visits")])]; }
// How long ago: 0 is the last one there was, and Infinity is never.
function visitAge(id) { const at = visitIds("visits_was").indexOf(id); return at < 0 ? Infinity : at; }
function visitFlag(id) {
  const last = flagList("visits_was")[visitAge(id)];
  return { visits: [...flagList("visits").filter(key => key.replace(/2$/, "") !== id), HANG_AGAIN[id] && last === id ? `${id}2` : id].join("-") };
}
function hangoutAgain(id) { return !!HANG_AGAIN[id] && flagList("visits").includes(`${id}2`); }
const byVisitAge = (a, b) => { const [x, y] = [visitAge(a), visitAge(b)]; return x === y ? 0 : y > x ? 1 : -1; };
// What the next run is told.
function lastVisits(slot) {
  const last = lastRuns(slot).find(flags => isVisitList(flags.visits) || isVisitList(flags.visits_was));
  if (!last) return "";
  const list = key => isVisitList(last[key]) ? last[key].split("-") : [];
  const all = [...list("visits").reverse(), ...list("visits_was")], ids = all.map(id => id.replace(/2$/, ""));
  return all.filter((id, at) => ids.indexOf(ids[at]) === at).slice(0, VISITS_KEPT).join("-");
}

// The corridor's doors: an hour with a friend that you had lately waits while the same person has one that you've had less lately.
function freshVisits(doors) {
  const friend = c => FRIEND_VISITS[c.next] || HANGOUTS[c.next]?.friend && HANGOUTS[c.next].who;
  return doors.filter(c => !friend(c) || visitAge(c.next) === Infinity || !doors.some(o => friend(o) === friend(c) && visitAge(o.next) > visitAge(c.next)))
    .map(c => FRIEND_VISITS[c.next] && spinePaced() ? { ...c, flag: { ...c.flag, ...visitFlag(c.next) } } : c); // a run from before the weeks keeps what it had
}
// The first walk round the ship is one visit. It takes none of the corridor's hours, so it isn't one of `hangouts`.
function walkVisits(doors) {
  const fresh = who => {
    const had = doors.filter(c => FRIEND_VISITS[c.next] === who && isAlive(who));
    if (!isAlive(who) || had.some(c => visitAge(c.next) === Infinity)) return null;
    const id = friendRows().find(key => HANGOUTS[key].who === who && HANGOUTS[key].open());
    return id && had.every(c => visitAge(id) > visitAge(c.next)) ? { text: HANGOUTS[id].text, next: id, alive: who, tag: "bond", flag: { ...visitFlag(id), lives_next: "lead_prompt" } } : null;
  };
  const other = Object.fromEntries(LIVING_CREW_KEYS.map(who => [who, fresh(who)])), put = new Set();
  const out = doors.flatMap(c => {
    const who = FRIEND_VISITS[c.next];
    if (!who || !other[who]) return [who ? { ...c, flag: { ...c.flag, ...visitFlag(c.next) } } : c];
    if (put.has(who)) return [];
    put.add(who);
    return [other[who]];
  });
  const more = LIVING_CREW_KEYS.filter(who => other[who] && !put.has(who)).map(who => other[who]), last = out.reduce((at, c, i) => c.alive && c.next !== "lead_prompt" ? i + 1 : at, 0);
  return [...out.slice(0, last), ...more, ...out.slice(last)];
}
// Things to do with a friend, in the order that they're offered: longest ago first, then as written, or the last first in a second run. Of those that
// you've had before in some run there's one a run with each of them, so that they take turns.
function friendRows() {
  const now = visitIds("visits").map(id => HANGOUTS[id]?.who);
  const rows = Object.keys(HANGOUTS).filter(id => HANGOUTS[id].friend && (visitAge(id) === Infinity || !now.includes(HANGOUTS[id].who)));
  if (state.flags.round === "2") rows.reverse();
  if (state.flags.round === "3") rows.sort((a, b) => !!scenes[b + HANG_THEN] - !!scenes[a + HANG_THEN]); // the ones in two screens first, SUN-NEW-HANGOUTS-01
  return rows.sort(byVisitAge);
}

// ─── What they say first ───

// The last one aboard to die.
function lastLost() { return [...state.dead].reverse().find(who => shipLost().includes(who)); }
const flagIs = (key, ...values) => () => values.includes(state.flags[key]);
const keysWithElias = () => state.flags.elias_power === "high" && isAlive("elias") && !keysOnHook(); // SUN-LATER-UPDATE-02
const coldOnes = flagIs("vault_sacrifice", "future"), warmOnes = flagIs("vault_sacrifice", "living"), gapOnes = flagIs("vault_sacrifice", "behind"), ringOpened = flagIs("crisis", "cut", "self", "lent");
// who: [key, when, what]. The first that is true and hasn't been said, and one that nobody else has brought up if there is one. NAME is whoever died last.
const HANG_NOW = {
  lena: [
    ["lost", lastLost, `Lena has put NAME's chart away. She hasn't shut the drawer yet.`],
    ["wary", () => isWary("lena"), `Lena: I haven't forgiven you. Come in anyway. I'm sick of my own company.`],
    ["ring", flagIs("crisis", "vent"), `Lena: I can still hear that ring when it's quiet. So let's not have it quiet.`],
    ["gap", gapOnes, `Lena: You put us all in a row behind the vault. Everybody has asked me if snoring is an illness. I've written it down as one.`],
    ["cold", coldOnes, `Lena still has two jumpers on, from when the power went to the vault and not to the berths. She looks at you, and she does up another button.`],
    ["warm", warmOnes, `Lena: Everybody's got pink fingers again. That was your doing, with the heat. I've written it down as treatment.`],
    ["keys", keysWithElias, `Lena: You gave Elias the keys to the guns. So I've counted the dressings. That isn't a joke.`],
    ["fridge", flagIs("coolant", "medical"), `Lena: My fridge is cold, because you picked it over the pump. I don't say thank you. This is me not saying it.`],
    ["shelf", flagIs("coolant", "loop"), `Lena: I lost half a shelf when you gave my coolant to the pump. I've mostly stopped being angry. Mostly.`],
    ["ask", flagIs("leadership", "together"), `Lena: You asked me what I thought before you gave an order. I've told everybody. Nobody believes me.`],
    ["crew", flagIs("vault_priority", "living"), `Lena: You put the crew before the vault. I heard. Don't just stand there, or I'll say something nice.`],
    ["vault", flagIs("vault_priority", "future"), `Lena: You put the vault before the crew. So they've got the power, and I've got a cough to listen to.`]
  ],
  elias: [
    ["lost", lastLost, `Elias has written out a new watch list. There's still a line on it for NAME.`],
    ["wary", () => isWary("elias"), `Elias: I don't agree with how you run this ship. I've said it once now. I won't say it twice.`],
    ["ring", flagIs("crisis", "vent"), `Elias: You gave the order for that ring. I've given one like it. Nobody tells you what to do with your hands afterward.`],
    ["gap", gapOnes, `Elias: We sleep behind the vault now, on your order. I know who talks in their sleep. I've told them that nobody does.`],
    ["cold", coldOnes, `Elias: It was cold in the berths, and you kept the vault on. I'd have done the same. It isn't much comfort.`],
    ["warm", warmOnes, `Elias: You kept us warm with the vault's power. I'd have gone cold. I'm told that I'd have been the only one.`],
    ["hook", () => keysOnHook(), `Elias: My keys are on a hook in the galley, because you all voted. I count them when I go past. They're always all there. I still count them.`],
    ["keys", keysWithElias, `Elias: I've still got the keys that you gave me. I check that locker twice a night. I don't like having them.`],
    ["file", flagIs("past", "threatened"), `Elias: We had words about your file. Nobody has seen it. That's all I'll say about it.`],
    ["voice", flagIs("signal", "chase"), `Elias: You turned us round for a voice on the radio. I know what it cost in fuel. I haven't told anybody the number.`],
    ["rules", flagIs("leadership", "hard"), `Elias: They're on time, since you brought the rules in. They stop talking when I come in, though.`],
    ["ask", flagIs("leadership", "together"), `Elias: You ask everybody first. It takes eleven minutes longer. Nobody has slammed a door since.`],
    ["food", flagIs("priority", "ration"), `Elias: You cut the food on the first day, and the numbers held. Somebody ought to tell you that.`]
  ],
  mira: [
    ["lost", lastLost, `Mira: NAME had one of my screwdrivers. It's back in the box now. I didn't want it back.`],
    ["wary", () => isWary("mira"), `Mira: I'm still angry with you. I'm telling you, in case you thought that it had worn off.`],
    ["ring", flagIs("crisis", "vent"), `Mira: I've done the sums for that ring again. They come out the same every time. I don't like them any better.`],
    ["gap", gapOnes, `Mira: You let the ring freeze, so that nobody had to lose. I go out and look at the pipes, in two coats. I'd still have done it.`],
    ["cold", coldOnes, `Mira: I dropped nine bolts while it was cold in here. I found eight. The vault stayed at its number the whole time.`],
    ["warm", warmOnes, `Mira: You took the vault's power for us. My hands work again. I've stopped dropping things.`],
    ["watch", flagIs("leadership", "watch"), `Mira: You wanted the names of people who talk about you. Put me down. I said that you can't read a gauge.`],
    ["hull", flagIs("feedstock", "seal"), `Mira: The hull's holding, where you put the feedstock. I go and look at it. It's the one thing that I haven't had to mend twice.`],
    ["soup", flagIs("feedstock", "food"), `Mira: That seam still moves. You gave me soup when I'd asked for sealant. It was good soup. It still moves.`],
    ["first", flagIs("priority", "repairs"), `Mira: You put the ship first, on the first day. Nobody ever does that. I wrote down the time.`],
    ["planet", flagIs("priority", "planet"), `Mira: You picked a planet before I'd mended the ship. I've mended some of it. You can look, if you don't touch.`]
  ],
  tomas: [
    ["lost", () => diedAtTomasTable().includes(lastLost()), /* not for somebody he never met */ `Tomas: I said good night to NAME last night, out of habit. I don't think that I'll stop.`],
    ["wary", () => isWary("tomas"), `Tomas: Commander. I'll be honest with you, I nearly asked you to come another day. Then I thought, no.`],
    ["blame", () => !!state.flags.tomas_scapegoated, `Tomas: Some of them still say that the garden was my doing. You let them. I'd like an hour off from it.`],
    ["ring", flagIs("crisis", "vent"), `Tomas: I say a few words for the lower ring every morning. I don't say them at you. I wanted you to know that.`],
    ["hush", flagIs("reckon", "suppress"), `Tomas: Nobody's talking about what it cost us, because you asked us not to. I've never heard anything so loud.`],
    ["gap", gapOnes, `Tomas: I've slept beside everybody aboard now, because of you. I said that at supper. I ought to have said that there were coats.`],
    ["cold", coldOnes, `Tomas: I gave my blanket away three times, when it was cold. It came back three times. They're good people. I thought that you should hear it.`],
    ["warm", warmOnes, `Tomas: You spent the vault's power on us. I've asked to be forgiven for being so glad of it.`],
    ["rules", flagIs("leadership", "hard"), `Tomas: They're a bit afraid of your rules. I tell them that you're better company than your notices.`],
    ["ask", flagIs("leadership", "together"), `Tomas: They tell me that you ask people before you give an order. Then they tell me again. They can't get over it.`]
  ],
  amara: [
    ["lost", lastLost, `Amara: I've washed NAME's bowl again, love. Nobody's used it. I just keep washing it.`],
    ["wary", () => isWary("amara"), `Amara calls you Commander, and she doesn't look up. Then she lets out a breath, and she does.`],
    ["bare", () => bayBare(), `Amara: You've seen my trays. Don't say that you're sorry, love, or I'll start.`],
    ["ring", ringOpened, `Amara: You got us out of that ring. I've a page in the ledger for it. It's the only page with one thing on it.`],
    ["gap", gapOnes, `Amara: There's a warm wall at my back every night, love, because you let the ring go. I say good night to whoever's on the other side of it.`],
    ["cold", coldOnes, `Amara: I slept in my coat so that the vault could have the power, love. I've never even met them.`],
    ["warm", warmOnes, `Amara: You kept us warm, love, and it cost somebody else. I do know that. I'm still saying thank you.`],
    ["keys", keysWithElias, `Amara: Himself has the keys to the guns now, because of you. So I've moved his chair again.`],
    ["watch", flagIs("leadership", "watch"), `Amara: I hear you want to know who's been talking about you. It's me, love. It's always me.`],
    ["voice", flagIs("signal", "chase"), `Amara: You turned a whole ship round for a voice, love. I say that to people, when they're giving out about you.`],
    ["seal", flagIs("feedstock", "seal"), `Amara: You put my feedstock into a wall, love. I say hello to it when I go past.`],
    ["food", flagIs("feedstock", "food"), `Amara: You picked dinner over sealant. I'll defend that to anybody, and I've had to.`],
    ["row", () => state.flags.hydro === "minimal" && !bayBare(), `Amara: One row, you left me. I've given every bean in it a name, love. It didn't take long.`]
  ],
  jiro: [
    ["mira", () => shipLost().includes("mira"), `Jiro: I still check Mira's figures. There aren't any new ones. I check the old ones.`],
    ["lost", lastLost, `Jiro has put out a chair for you. It was NAME's. He thinks about it, and then he leaves it there.`],
    ["wary", () => isWary("jiro"), `Jiro: I don't agree with what you did. I thought that I'd say so first, and then we could go on.`],
    ["truth", flagIs("reckon", "public", "truth"), `Jiro: You told them the truth at supper. I'd brought the figures, in case you didn't. I didn't need them.`],
    ["gap", gapOnes, `Jiro: You let the ring freeze. The vault stayed at its number, and so did we. I looked for what it cost. Most of it's in the hull.`],
    ["warm", warmOnes, `Jiro: I've counted what the vault lost, so that we could be warm. I am warm. I haven't decided about it.`],
    ["cold", coldOnes, `Jiro: The vault stayed at its number. The berths didn't. I recorded both, in the same size of writing.`],
    ["lamp", flagIs("signal", "light"), `Jiro: We left a lamp behind us, for that voice. I've worked out where it is today. It should still be lit.`],
    ["ask", flagIs("leadership", "together"), `Jiro: You asked for my opinion, and I hadn't got one ready. I have one now. It's quite long.`]
  ],
  sela: [
    ["lost", lastLost, `Sela: I said NAME's whole name again tonight. It takes me longer than it did. I go slowly on purpose.`],
    ["wary", () => isWary("sela"), `Sela: I have not decided about you. I thought that you should know that before we begin.`],
    ["ring", ringOpened, `Sela: You got us out of that ring. I have looked for the right size of thank you. I have not found it yet.`],
    ["lamp", flagIs("power", "cut"), `Sela: It is darker, since you turned off my lamp. I have learned where the walls are. I did it with my elbows.`],
    ["over", flagIs("sun_doctrine", "scrubbed"), `Sela: You had them painted over. There is still yellow on the brush. I have not washed it.`],
    ["more", flagIs("sun_doctrine", "doctrine"), `Sela: There are four hundred circles now that do not mean anything. I like those best. Please do not tell them.`],
    ["gap", gapOnes, `Sela: We sleep next to the vault now, because of you. There is only a wall between my row and theirs. I read to them more quietly.`],
    ["warm", warmOnes, `Sela: I read from the list today. Some of the numbers are gone, since we were warm. I read those as well.`],
    ["watch", flagIs("leadership", "watch"), `Sela: Somebody asked me who talks about you. I said that I do. It was not even true yet.`],
    ["planet", flagIs("priority", "planet"), `Sela: You picked a place for us on the first day, when there was hardly a ship. I think about that.`]
  ],
  vess: [
    ["lost", lastLost, `Vess: I read NAME's name out last night. We did that on Dawnbreak. You can come, the next time. I've found a chair.`],
    ["wary", () => isWary("vess"), `Vess: Logged: I'm still cross with you. Also logged: I said that you could come.`],
    ["hush", flagIs("reckon", "suppress"), `Vess: Nobody's allowed to say what it cost us. I've written it in the second log. You didn't say anything about logs.`],
    ["truth", flagIs("reckon", "public", "truth"), `Vess: You told everybody the truth at supper. I timed it. Nobody ate for four minutes.`],
    ["wall", () => state.crisisPath === "custody", `Vess: 2300. I put my hand on that wall again. It's still not hot. I'll do it tomorrow as well.`],
    ["air", () => state.crisisPath === "breath", `Vess: I still count when I breathe out. There's been enough air for days. I still count.`],
    ["gap", gapOnes, `Vess: You put us all in one row, and I picked the end. On Dawnbreak I had a whole deck to myself. This is better. Nobody's to tell them.`],
    ["rules", flagIs("leadership", "hard"), `Vess: There are rules here. I like rules. I've broken one. It was about running.`],
    ["ask", flagIs("leadership", "together"), `Vess: You ask people what they think before you order it. I never got asked, on Dawnbreak. I'm getting good at it.`],
    ["watch", flagIs("leadership", "watch"), `Vess: You wanted names, of who talks about you. Mine's on top. I put the times next to it.`]
  ]
};
// These speak of the others, so they wait for a ship that has some.
const HANG_OTHERS = new Set("lena.gap lena.warm elias.gap tomas.gap vess.gap lena.ask elias.hook elias.rules elias.ask tomas.blame tomas.hush tomas.rules tomas.ask amara.voice amara.food vess.hush vess.truth".split(" "));
// Once, when a visit begins (onEnter), so that Continue shows the same. "none" when everything has been said.
function hangSay(who) {
  const said = flagList("hang_now"), rows = HANG_NOW[who].filter(([key, when]) => !said.includes(`${who}.${key}`) && !(HANG_OTHERS.has(`${who}.${key}`) && nearlyAlone()) && when());
  const row = rows.find(([key]) => ["mira", "lost", "wary"].includes(key) || !said.some(entry => entry.endsWith(`.${key}`))) || rows[0]; // not what somebody else has just said
  state.flags.hang_now = [...said, `${who}.${row ? row[0] : "none"}`].join("-");
}
// The hours from before this (src/scenes-42.js) are also a first evening, when there is hardly a run to speak of yet.
// What you did in your last hour with them comes before all of it (src/hang-back.js, SUN-FREE-TIME-RETURNS-01).
function laterHangSay(who) { if (isAlive(who) && !hangBackSay(who) && state.flags.vault_sacrifice) hangSay(who); }
function isHangNow(value) { return typeof value === "string" && value.length < 2000 && /^[a-z]+\.[a-z]+(-[a-z]+\.[a-z]+)*$/.test(value); }
function hangNow(who) {
  const key = (flagList("hang_now").filter(entry => entry.startsWith(`${who}.`)).pop() || "").split(".")[1], row = [...HANG_NOW[who], ...(LOVE_NOW[who] || [])].find(([id]) => id === key); // LOVE_NOW: src/love-again.js
  if (!row) return hangBackLine(key);
  return row[2].replace("NAME", crewFirstName(lastLost() || ""));
}
// The text of a visit with that in front of it, or behind its first paragraph where that says where you are (`after`).
function withHangNow(who, text, after) {
  const line = hangNow(who), at = after ? text.indexOf("\n\n") : 0;
  return !line || at < 0 ? text : at ? `${text.slice(0, at)}\n\n${line}${text.slice(at)}` : `${line}\n\n${text}`;
}

// ─── How a visit is written (src/hangouts-men.js and src/hangouts-women.js) ───

// answers: [button, reply, affinity, trust, what you'll remember].
const hangAnswer = (who, next, [text, reply, affinity, trust, remember], more) => ({ text, next, ...more, affinity: { [who]: affinity }, trust: { [who]: trust }, ...(remember ? { remember } : {}), reply: [{ who, text: typeof reply === "function" ? reply() : reply }] });
function hangoutScene(id, who, image, text, answers, after) {
  return {
    image, text: () => withHangNow(who, hangoutAgain(id) ? HANG_AGAIN[id][0] : text, after),
    onEnter: () => { if (!isAlive(who)) return "lives_back"; laterHangSay(who); },
    get choices() { return [...(hangoutAgain(id) ? HANG_AGAIN[id][1] : answers), ...hangMore(id)].map((row, at) => hangAnswer(who, "lives_back", row, { ...hangBackFlag(id, at), effects: { cohesion: 1 } })); }
  };
}
// One in two screens (src/hangouts-two.js): what you do together, and what they tell you then. It's the second answer that is kept, and that pays.
const HANG_THEN = "_then";
function hangoutStart(id, who, image, text, answers) {
  return { ...hangoutScene(id, who, image, text, answers), get choices() { return (hangoutAgain(id) ? HANG_AGAIN[id][1] : answers).map(row => hangAnswer(who, id + HANG_THEN, row)); } };
}
function hangoutThen(id, who, image, text, answers) {
  return {
    image, text: () => hangoutAgain(id) ? HANG_AGAIN[id][2] : text,
    onEnter: () => { if (!isAlive(who)) return "lives_back"; },
    get choices() { return (hangoutAgain(id) ? HANG_AGAIN[id][3] : answers).map((row, at) => hangAnswer(who, "lives_back", row, { ...hangBackFlag(id, at), effects: { cohesion: 1 } })); }
  };
}
