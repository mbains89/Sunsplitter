// Sunsplitter — scenes-160.js
// SUN-PLANET-YEAR-01: the year on the ground, its first evening and what every part of it asks. Strict scene shape only: text | choices | onEnter | image
// PROPOSAL, NOT FOR LANDING: Manraj chose "Yes, the whole year" (2027-01-01, board q210), and by q250 it waits until three strangers have played.

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: year_begin, year_no
// SPINE: winter_cradle (src/scenes-109.js) → year_begin → ending_check (stop), or → year_no → year_warm (src/scenes-161.js) → … → year_month (165) → ending_check.
// PRECONDITIONS: flags.winter_cradle, so a run that has landed. To take the year out: make yearOffered return false.
// STATE WRITES: flags.year (go | stop), flags.year_lead (table | you | own).
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every speaker comes from yearHere(), the living.
// IMAGE: REUSE images/ending_landfall_ice.jpg and images/faction_split.jpg (people-free).
// CHRONOLOGY: the evening of day forty, and day forty-one.
// ═════════════════════════════════════════════════════════════════

const YEAR_KEYS = ["lena", "elias", "mira", "tomas", "amara", "jiro", "sela", "vess"];
// Nobody who is down to one person, or none, has a year of it.
function yearOffered() { return !!state.flags.winter_cradle && !state.flags.year && YEAR_KEYS.filter(isAlive).length >= 3; }
// The living, closest first.
function yearHere() {
  const mine = doorPeople();
  return YEAR_KEYS.filter(isAlive).sort((a, b) => mine.includes(b) - mine.includes(a) || opinionScore(b) - opinionScore(a));
}
function yearAngriest() { return YEAR_KEYS.filter(isAlive).sort((a, b) => opinionScore(a) - opinionScore(b))[0] || ""; }
// Would they, if you asked? Whoever is wary of you says no. Everybody else can be talked to.
function yearWill(who) { return isAlive(who) && !isWary(who); }
const YEAR_NO_REASON = {
  lena: "There's no one thing. There's a list of small ones, and you never asked to see it.", elias: "No one reason. A lot of small ones. You never asked.", mira: "I can't give you one cause. It's a lot of small ones, and you never asked about any of them.",
  tomas: "Oh, it isn't any one thing. It was a good many little ones, and you never came and asked.", amara: "It's no one thing. It's a hundred small ones, and you never once asked me.", jiro: "It isn't one thing. I counted nineteen small ones. You hadn't asked, so I didn't say.",
  sela: "It is not one thing. It was a lot of small ones, and you never came to ask.", vess: "It isn't one thing. It's lots of little ones. You never asked, so I put them in the log."
};
// Why not, in their own mouth and in one line: the heaviest thing that they hold against you in this run.
function yearWhy(who) {
  const held = opinionReasons(who).filter(r => r.by < 0)[0];
  if (!held) return YEAR_NO_REASON[who] || "";
  const words = held.words.replace(/\bher (lamp|circles)\b/, "my $1").replace("threatened him", "threatened me").replace("blame him", "blame me");
  return who !== "sela" ? words : words.replace(/didn't/g, "did not").replace(/wouldn't/g, "would not").replace(/couldn't/g, "could not").replace(/you'd/g, "you had").replace(/You'd/g, "You had").replace(/isn't/g, "is not");
}
// They've said it already, at the supper when they said no (day forty-one), and it isn't said again.
function yearWhyAgain(who) { return who === yearNo() && isWary(who) ? "You know why. I said it at supper." : yearWhy(who); }
// Who lives at the other lamp, once the houses have split (src/scenes-165.js).
function yearAway(who) { return !!state.flags.year_split && isAlive(who) && yearSplit()[yearSplit().you === "ship" ? "warm" : "ship"].includes(who); }
function yearDoc() { return isAlive("lena") ? "lena" : state.flags.year_doc || ""; }

// Who says no first: somebody who means it, if anybody does. Otherwise it's whoever has the least practice.
function yearNo() {
  const angry = yearAngriest();
  return angry && isWary(angry) ? angry : ["vess", "sela", "mira", "jiro", "tomas", "amara", "elias", "lena"].find(isAlive) || "";
}
const YEAR_NO = {
  lena: { easy: `No. I'm not doing filters. I've got eleven good hours in a day, and that isn't one of them. Give it to somebody with lungs.`, hard: `No.` },
  elias: { easy: `No. I've walked round this ship every night since we landed. There's nobody out there. I'd like to sleep.`, hard: `No. Put somebody else down.` },
  mira: { easy: `No. You've read out the same list three days running, and half of it was done on Tuesday. I'd like to do something that needs doing.`, hard: `No. I'll do it if it needs doing. I won't do it because you read it out.` },
  tomas: { easy: `Do you know, I don't think I will. I'd like to sit down tomorrow. I haven't sat down since the landing, and I've been looking at that chair.`, hard: `No, thank you, Commander. I think that I'd rather not.` },
  amara: { easy: `No, love. I'll not. I've beans to talk to, and everybody else here knows how to change a filter.`, hard: `No, Commander. I don't believe I will.` },
  jiro: { easy: `I'd rather not. I've done it eleven times out of forty. That's more than my share. I've got a chart, if anybody would like to see it.`, hard: `No. I've nothing to add to that.` },
  sela: { easy: `No. I would like to go outside instead. I do not want to fetch ice, or to mend anything. I only want to stand on the ground.`, hard: `No. I will not.` },
  vess: { easy: `No, thank you. Status: I'd like to go outside instead. Not to fetch ice. Only to stand on the ground, and look at it. It's a very small mutiny.`, hard: `No. I've been practicing that on the log all day.` }
};
// What it comes to, said by somebody else at the table.
const YEAR_ASKS = {
  tomas: `Tomas: I'd sooner ask this over soup than have people ask it in corridors. Nobody's steering anything now. So do we still have to do what you say?`,
  lena: `Lena: Somebody had to say it. There's no ship to fly. So what are you, exactly? I'm asking as a doctor. I like to know what I'm looking at.`,
  amara: `Amara: Well, there it is, out on the table with the spoons. We're not going anywhere, love. So who says you're in charge of the filters?`,
  elias: `Elias: It's a fair question. The orders were for the voyage. The voyage is over. I checked the wording.`,
  jiro: `Jiro: There's no heading any more. I did look. The log says COMMANDER, and next to it there's a box for where to, and the box is empty.`,
  mira: `Mira: A commander's for when there isn't time to ask. We've got time. We've got nothing else. What are you for now?`,
  sela: `Sela: I would like to know it too. On the ship I did what you said, because we would have died. We are not dying this evening.`,
  vess: `Vess: Can people just do that? Say no? I didn't know that we could. Status: thinking.`
};
const yearAsker = () => ["tomas", "amara", "mira", "lena", "jiro", "elias", "sela", "vess"].find(who => isAlive(who) && who !== yearNo()) || "";
const YEAR_LEAD = {
  table: { lena: `Fine. But nobody votes on anything that's bleeding.`, elias: `I think that's wrong. Two hours, and one filter. I'll do the filter.`, mira: `It took two hours and four minutes. I'm in favor. I'd like it to be quicker.`,
    tomas: `I thought it went very well. I'll make something that's better cold, for next time.`, amara: `Two hours! And I never enjoyed a row so much in my life. Same again tomorrow?`, jiro: `I've ruled some columns, for the next one. There's one for people who aren't sure.`,
    sela: `I lost two of the votes. I did not enjoy it. I would like to keep doing it.`, vess: `I voted! Four times! I didn't know what one of them was about.` },
  you: { lena: `Until the winter's over. I'll hold you to that, and there's no sun, so I'll be the one who says when.`, elias: `Understood. Say when it ends. People will do a thing if they know when it ends.`, mira: `All right. But say why, when you read it out. I work better if I know what it's for.`,
    tomas: `Thank you for being so clear about it. Do let me know what time you'd like your supper.`, amara: `Till the winter's over, so. And who's going to tell us when that is, with no sun? I'll be asking you, Commander.`, jiro: `I'll put it in the log as it was. It's only that it used to say where to, as well.`,
    sela: `I will do it. I want you to know that I am choosing to. It is not the same as before.`, vess: `Status: understood. I'll do the filters. I'll do them very well. I shan't sing, though.` },
  own: { lena: `So if I want hot water I have to ask for it nicely. I'll need a day or two to practice that.`, elias: `The filter's at eighty percent. Everybody walked past it. I walked past it. I'll ask for hands.`, mira: `The main filter's 81 percent blocked. I thought that it was somebody else's. That's my fault. I need a person to hold the lamp.`,
    tomas: `I asked for somebody to peel, and four people came. I don't know what to do with four. I've sat them down.`, amara: `I had to ask for the loan of my own bucket. I did it very nicely. I nearly choked, love.`, jiro: `There are a good many lists now. I've made a list of them.`,
    sela: `Somebody asked me to hold a lamp. I have been told to before. I have not been asked. It is different.`, vess: `I asked for an hour outside, and somebody said yes. I didn't have a second sentence ready.` }
};
// Two of whoever is left: the one who said no, and somebody else.
function yearLeadReply(how) {
  const no = yearNo(), other = yearHere().find(who => who !== no && who !== yearAsker()) || yearAsker(), said = who => who ? [{ who, text: `${crewFirstName(who)}: ${YEAR_LEAD[how][who]}` }] : [];
  return [{ table: `You push the list into the middle of the table. It takes two hours. By the end there are crossings-out all over it, and it isn't your writing.`,
    you: `You say that it's still you, until the winter's over, because something will break, and somebody will have to say what to do first. You read out the rest of the list. Nobody eats while you do it.`,
    own: `You tear the list into strips, and everybody takes the one that's theirs. There's one strip left over. In the morning it's still there. It says FILTERS.` }[how], ...said(no), ...said(other)].slice(0, 3);
}

registerScenes({

  // PRE: winter_cradle | WRITES: year, by choice | DEATH: none | IMAGE: REUSE images/ending_landfall_ice.jpg (people-free)
  year_begin: {
    image: "images/ending_landfall_ice.jpg",
    onEnter: () => { if (!yearOffered()) return "ending_check"; },
    text: () => `That evening you go out as far as the last lamp, and you turn round. The ship lies along the ice with her lights on. She's never going to fly again.

Forty days. Everybody who came down with you is still alive. It's a good place for a story to stop.

It isn't over, though. The winter has months to run, and there's no ship left to command. Do you stop here, or stay for the year?`,
    choices: [
      { text: "Stay for the year. You want to see what becomes of everybody.", next: "year_no", flag: { year: "go" },
        reply: [`You go back in. Somebody has kept your place on the bench, by putting their feet on it.`] },
      { text: "Stop here. You brought them down alive, and that's the story.", next: "ending_check", flag: { year: "stop" } }
    ]
  },

  // PRE: year_begin, year go | WRITES: year_lead, by choice | DEATH: none | IMAGE: REUSE images/faction_split.jpg (people-free)
  year_no: {
    image: "images/faction_split.jpg",
    onEnter: () => { if (state.flags.year !== "go") return "ending_check"; },
    text: () => {
      const who = yearNo(), hard = !!who && isWary(who), name = who ? crewFirstName(who) : "Somebody", ask = yearAsker();
      const out = [`Day forty-one, at supper. You read out tomorrow's list of work, as you've done every night since the landing. ${name} is down for the filters.`];
      if (who) out.push(`${name}: ${YEAR_NO[who][hard ? "hard" : "easy"]}`);
      out.push(`Nobody has ever said no to the list. ${hard ? `All of the spoons have stopped.` : `All of the spoons have stopped. Nobody's angry. They only want to see what happens.`}`);
      if (hard) out.push(`${name}: ${yearWhy(who)}`);
      if (ask) out.push(YEAR_ASKS[ask]);
      out.push(`They're all looking at you. Who decides what gets done tomorrow?`);
      return out.join("\n\n");
    },
    get choices() { return [
      { text: "Everybody decides, at supper. It'll be slow, and you'll lose some of the votes.", next: "year_warm", flag: { year_lead: "table" }, reply: yearLeadReply("table") },
      { text: "You still decide, till winter's over. One voice is quicker when something breaks.", next: "year_warm", flag: { year_lead: "you" }, reply: yearLeadReply("you") },
      { text: "Everybody runs their own work. Whoever wants a hand has to ask for it.", next: "year_warm", flag: { year_lead: "own" }, reply: yearLeadReply("own") }
    ]; }
  }
});

// ─── In the ending, for a run that stayed (winterEndingText in src/scenes-109.js, endingClosing in src/engine-endings.js) ───

function yearEndingText() {
  if (state.flags.born_last) return bornEndingText(); // SUN-PLANET-YEAR-05
  if (state.flags.lamps_share) return lampsEndingText(); // SUN-PLANET-YEAR-02
  const f = state.flags, { ship, warm, you } = yearSplit();
  const where = keys => keys.length ? whatRemainsJoinNames(keys) : "nobody";
  return `It has been seventy days. There are two lamps on this world, nine kilometers apart. By the ship there's ${you === "ship" ? `you${ship.length ? `, with ${where(ship)}` : ``}` : where(ship)}. On the warm rock there's ${you === "warm" ? `you, with ${where(warm)}` : where(warm)}.

${{ table: `Everything gets decided at supper, by whoever turns up. You've lost more votes than you've won, and you still go.`, you: `You still say what gets done first. People do it. They've begun to ask you when the winter's over.`, own: `Everybody runs their own work now. If you want a thing done, you go and ask for it, with your hat in your hand.` }[f.year_lead] || ``}

${{ noor: `In the vault there's one light that's a different color from the others. People still tell it what's for supper.`, asked: `In the vault there's one light that's a different color from the others. People still tell it what's for supper.`, wait: `In the vault all of the lights are still the same color. There's a chair in front of them, and there's nearly always somebody in it.` }[f.winter_cradle]}`;
}
// With the snow down there isn't a radio, and nobody can be heard from the other house (src/scenes-170.js).
function yearClosing(who) {
  if (state.flags.born_last) return bornClosing(who); // SUN-PLANET-YEAR-05
  if (!state.flags.lamps_share) return YEAR_CLOSING[who];
  if (yearAway(who)) return `The last voice on the radio, before it went, was ${crewFirstName(who)}. "Same time tomorrow," it said. So at the same time tomorrow you'll go out, and you'll hold up the lamp.`;
  return who === "lena" ? `Lena crosses off the snow on the wall, a day at a time. "Still here," she says, every morning. She used to say it as a joke. "You?"` : YEAR_CLOSING[who];
}
const YEAR_CLOSING = {
  nobody: `At supper there's a gap on the bench, on both sides of you. Nobody has told you to sit somewhere else. Somebody has put the salt where you can reach it.`,
  lena: `Lena signs off on the radio at twenty-two hundred, wherever you both are. "Still here," she says. She used to say it as a joke. "You?"`,
  elias: `Elias has made two keys for the same door. "One for each house," he says. He gives you yours. There's nobody on this world to lock out, and you both know it.`,
  mira: `Mira has worked out how long it takes to walk from one lamp to the other, each way. "It's shorter coming back to you," she says. "I can't find the error."`,
  tomas: `Tomas lays your place every night, whether you're there or not. "It isn't for you," he tells you. "It's so that the others leave you some."`,
  amara: `Amara has a row of beans with your name on a stick at the end. They're the worst beans in the place. "They'll come on," she says. "You did."`,
  jiro: `Jiro has put both of the houses on the map, and a line between them. He has gone over the line so many times that it has come through onto the next page. "That's only the way home," he says.`,
  sela: `Sela hangs the lamp out for you when you're late. "I do not worry," she says. "I only like to know which light is yours."`,
  vess: `"Status," says Vess. She has stopped there, with her mouth open. "I was going to say where we are," she says. "But we're just here, aren't we? It's the same as yesterday." She's delighted.`
};
