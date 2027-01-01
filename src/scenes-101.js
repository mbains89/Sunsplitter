// Sunsplitter — scenes-101.js
// SUN-CRISIS-BRANCHES-01 (L-066): what a branch taught the ship is one more way through the crisis.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: breath_alone, breath_oneroom, breath_bled, custody_alone, custody_steam, custody_shares
// SPINE: breath_hub and custody_hub (scenes-54, 55) offer these beside their own answers, and every way out goes on to
//   breath_after or custody_after exactly as theirs do.
// WHY: the two crises asked the same question of every run, whatever it had been through on the way.
// PRECONDITIONS, read by crisisWays():
//   left: somebody was left behind (anyLeftBehind). The Commander goes, and sends nobody.
//   dawn: Vess is living and was seen on her own ship (flags.dawn_end). Her way of keeping house.
//   tug: the cabin of the tug was seen (flags.tug berthed, stripped or answered). The way its two people stretched four
//     hours of air into a week: a little, by hand, every hour, in shifts.
//   None of them is offered to a crew of one: each needs at least two others living.
// STATE WRITES: breath_answer ("alone" | "oneroom" | "bled") or custody_answer ("alone" | "steam" | "shares") with
//   custody_roll; declared supplies, integrity and cohesion at the hub; small trust and affinity.
//   A made promise to Tomas is kept by all six in the two after-scenes: nobody else pays for the vault.
// DEATH EXPOSURE: none. The Commander is hurt, and lives.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive; whoever was left is remembered, and neither speaks nor appears.
//   The two on the tug are never named.
// IMAGE: REUSE of people-free plates only. Wanted: a whole crew asleep on one floor; a plume of steam behind the ship.
// CHRONOLOGY: VC-10, inside the crisis.
// ═════════════════════════════════════════════════════════════════

function crisisOthers() { return LIVING_CREW_KEYS.filter(isAlive); }
// Everybody aboard, with the Commander, as a word.
function crisisHeads() { return ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][crisisOthers().length]; }
function leftFirst() { return ["tomas", "jiro", "vess"].find(leftBehind) || ""; }

const CRISIS_WAYS = {
  get before() { return BEFORE_WAY; }, // SUN-COMMANDER-PAST-01: who the Commander was, offered first (src/scenes-110.js, loaded after this)
  // SUN-REBUILD-SHIP-01, src/scenes-122.js: read when asked, since that file loads after this one.
  baths: { due: () => ROOMS_CRISIS_WAY.due(), get breath() { return ROOMS_CRISIS_WAY.breath; }, get custody() { return ROOMS_CRISIS_WAY.custody; } },
  left: {
    due: () => anyLeftBehind(),
    breath: { line: () => `They're all looking at you, quite politely. You sent nobody for ${crewFirstName(leftFirst())}. They'd like to see who you mean to send for this.`,
      choice: { text: "Go into the pipes yourself. Send nobody.", next: "breath_alone", effects: { integrity: -2, supplies: -3 }, lean: { living: 1 } } },
    custody: { line: () => `There is a suit laid out by the outer lock. It's yours. Nobody says who put it there. The ship has already seen what happens to people you leave outside.`,
      choice: { text: "Go outside and cut it yourself. Send nobody.", next: "custody_alone", effects: { integrity: -2, supplies: -1 }, lean: { living: 1 } } }
  },
  dawn: {
    due: () => isAlive("vess") && !!state.flags.dawn_end,
    breath: { line: () => `Vess: Don't clean the whole ship. I never did. Keep one good room, and open the rest to outside until whatever it is has died. Count heads first. I only ever had the one.`,
      choice: { text: "Do it Vess's way. Everybody in one room, and the rest open to space.", next: "breath_oneroom", alive: "vess", effects: { integrity: -4, cohesion: 2 } } },
    custody: { line: () => `Vess: When she ran hot I boiled the bath. Then I opened a window. It takes the heat with it. You only get to do it once per bath.`,
      choice: { text: "Do it Vess's way. Boil the water, and let it go.", next: "custody_steam", alive: "vess", effects: { supplies: -8 }, lean: { future: 1 } } }
  },
  tug: {
    due: () => ["berthed", "stripped", "answered"].includes(state.flags.tug),
    breath: { line: () => `Somebody has written two numbers on the board, and it isn't anybody's shift total. "4 hours. 7 days." It's what the two on the tug were given, and what they made of it.`,
      choice: { text: "Live off the suit tanks. It's what the two on the tug did.", next: "breath_bled", effects: { supplies: -5, cohesion: 1 }, lean: { living: 1 } } },
    custody: { line: () => `Somebody has written on the deck by the hatch, in chalk. "A little, by hand, every hour, in shifts." It's how the two on the tug got a week out of four hours. It ought to work on heat.`,
      choice: { text: "Give every room a little heat. Carry it by hand, in shifts.", next: "custody_shares", effects: { supplies: -3, integrity: -2, cohesion: 1 }, lean: { living: 1 } } }
  }
};

// Read by the two hubs. Three branches in one run would make a long list, so a run is offered two at most.
function crisisWays(path) { return crisisOthers().length < 2 ? [] : Object.values(CRISIS_WAYS).filter(way => way.due()).slice(0, 2).map(way => way[path]); }
function crisisWayLines(path) { return crisisWays(path).map(way => `${way.line()}\n\n`).join(""); }

// What the after-scenes say in place of their own line for the older answers. Text only.
const CRISIS_WAY_AFTER = {
  bath: { breath: `Everywhere smells very faintly of the sea. There isn't a sea, and there never was. It's only a wall. All the same, people keep stopping to breathe it.`,
    custody: `The number on the baths comes down by a degree a day. There's a list on the door of who gets the last warm one. Yours isn't the only name on it that somebody else has put there.` },
  alone: { breath: `You sit down to take your boots off, and it takes a while. When you look up, somebody has already done the other one.`,
    custody: `The cut holds. You can't feel a cup in your left hand unless you look at it. People have started passing you things on the right.` },
  oneroom: { breath: `Everybody has gone back to their own bunks. Nobody slept very well. It was too quiet, and there was too much room.` },
  bled: { breath: `The rota is still up. All the hours on it have been ticked, in every sort of handwriting, and nobody has liked to take it down.` },
  steam: { custody: `The tanks are down to the last third, and nothing's going to put back what went out. There's a line on every cup aboard, in grease pencil, and it's lower than you would like.` },
  shares: { custody: `The hatch is cool. Every wall in the ship is still a little warm. It won't last the week, and until it goes people lean on them while they talk.` }
};
function crisisWayAfter(path) {
  const answer = state.flags[path + "_answer"], own = before() && before()[path];
  const line = own && own.answer === answer ? own.after : (CRISIS_WAY_AFTER[answer] || {})[path]; // SUN-COMMANDER-PAST-01
  return line ? `${line}\n\n` : "";
}

// The promise to Tomas on the breath path: these three send nobody into the trunks in anybody's place.
// SUN-COMMANDER-PAST-01: nor do the four of src/scenes-111.js to 114. "hearing" sends everybody, and nobody for long.
const BREATH_WAYS = ["alone", "oneroom", "bled", "bath", "hearing", "sitdown", "doors", "window"];

// ─── SUN-CRISIS-AFTER-01: who paid for it says so, once, before the last order ───
// After breath_after and custody_after hardly anything remembered how the crisis was met. Now whoever paid for it, or had to do it, is the one who
// speaks for their kettle at the supper vote (supperText, src/scenes-25.js). For a few of them it has changed which kettle that is, and they
// answer when you take a side. Their last hour (offshift_<who>) has one answer that only such a run has (crisisVisit).
// PAID[path][answer]: who can say it, best first. side: the kettle that they sit at now; none for Mira, who asks the question. room, vault: what
// they say when you side with the one or the other, with what it does to their trust. Read from breath_answer and custody_answer. No new flag.
const PAID = {
  breath: {
    trunks: [
      { who: "elias", side: "living", say: `You sent us into the pipes, and I had the front. I could hear them coughing behind me the whole way. I've always sat with the vault. Tonight I'm sitting here.`,
        room: [3, `Elias: Good. I don't want to hear that behind me again.`], vault: [-3, `Elias: Then I'll take the front again. Only me, this time. I know where it gets narrow.`] },
      { who: "amara", side: "living", say: `You sent us into the pipes, love, and there's people here who can't get up a ladder without a sit-down. They've had their turn at going short.` },
      { who: "lena", side: "living", say: `No. I've people coughing since you sent them into the pipes, and the treatment's rest. Nobody in here gets any. They aren't going short again.` },
      { who: "sela", side: "living", say: `You sent people into the pipes, and now they cough while I say the names. I wait for them to finish. I do not think that we should ask them for anything else.` },
      { who: "tomas", side: "living", say: `You sent people into the pipes. There's one who stops halfway up the corridor now, and pretends to read the notices. I stop as well. I'd not ask them for anything more.` },
      { who: "jiro", side: "future", say: `I've timed the long ladder since you sent people into the pipes. We take half as long again. I'd like that to go next to the vault's number, before anybody picks.` }],
    racks: [
      { who: "sela", side: "future", say: `You emptied the racks so that we could breathe, and I read out the names. I am breathing. So tonight I will sit on the side of the ones who paid for it.`,
        room: [-3, `Sela: Then I will go on sitting here. Somebody should, when it has been decided.`], vault: [3, `Sela: Thank you. After the racks, I had thought that nobody would say it.`] },
      { who: "tomas", side: "future", say: `I carried those cylinders out, when you emptied the racks for our air, and I read a name on one. I've sat on this side ever since. I couldn't choose against them twice.` },
      { who: "jiro", side: "future", say: `The racks that you emptied for the air are still on my sheet. Everybody in this room has breathed some of it. I'd like that to be written down before we start.` },
      { who: "elias", side: "future", say: `You emptied those racks for our air, and I signed the cylinders out. Every one. We've breathed them. I won't sign for any more.` }],
    garden: [
      { who: "amara", side: "living", say: `I cut down my whole garden so that you'd have air, because you asked me. I've nothing left to give up, love. So whoever goes short next, it isn't this end.`,
        room: [3, `Amara: Well, then. That's what I cut it down for.`], vault: [-3, `Amara: I gave you a garden, Commander. What'll you take off me for this one, the kettle?`] },
      { who: "tomas", side: "living", say: `Amara cut down everything that she had, so that the people in this room could breathe. You asked her to. I'd like it to have been for them.` },
      { who: "lena", side: "living", say: `You had Amara cut her garden down so that people could breathe. They're breathing. I check. So it's them first. I'm not wasting a garden.` }],
    blacksleep: [
      { who: "lena", side: "living", say: `I put the weakest of you to sleep so that there'd be air, because I was asked to. I counted your breathing for nine hours. I'm not doing that again for a vault.`,
        room: [3, `Lena: Good. From now on people go to sleep because they're tired.`], vault: [-3, `Lena: Then find somebody else to hold the needle next time. I mean that.`] },
      { who: "jiro", side: "living", say: `You had me put to sleep, to save the air. When I woke up I couldn't have told you where we were, for nine hours. I'd like to be awake for the next one.` },
      { who: "tomas", side: "living", say: `You had some of us put to sleep, so that there'd be air for the rest. I've not liked a quiet room since. I'd like them to have the next good thing that's going.` }],
    alone: [
      { who: "elias", side: "future", say: `You went into the pipes yourself, for three days, and you sent nobody. I held the line. So I'll say this to your face. It's still the vault.`,
        room: [1, `Elias: Then I was wrong, out loud. You've earned that.`], vault: [3, `Elias: If there are pipes in it, I'll hold the line again.`] },
      { who: "lena", side: "living", say: `The Commander did three days in those pipes so that none of you had to. I've listened to that chest. I don't want another one like it, so I say us.` },
      { who: "tomas", side: "living", say: `You went into those pipes yourself, three days, and you wouldn't send anybody. I carried your soup down. I can't see you telling the same people now that they come second.` }],
    oneroom: [{ who: "sela", side: "living", say: `You put all of us in this one room for thirty-one hours, and there was one kettle. I slept very badly, and I was happy. I do not know why there are two kettles now.` },
      { who: "jiro", side: "future", say: `You had all of us on this floor for thirty-one hours, to save the air. I worked out who breathes the most. I still haven't said. I'd do the same for the vault, and not say what it cost.` }],
    bled: [{ who: "tomas", side: "living", say: `You had us live off the suit tanks for six days, sooner than send anybody into the pipes. It always took two, one to turn and one to count. I'd like us to go on like that.` },
      { who: "sela", side: "living", say: `You had us live off the suit tanks for six days. It took one person to turn and one to count. Nobody asked which of the two came first.` }],
    bath: [{ who: "amara", side: "living", say: `When you ran the air through the baths, we lay on those tiles for three days with our boots off. You couldn't have told who was for the vault, love. I liked us like that.` },
      { who: "lena", side: "living", say: `I listened to every chest on those tiles, when you ran the air through the baths. They were the best chests I've had all year. So I say us, and I've got it on a chart.` }],
    hearing: [{ who: "lena", side: "living", say: `You gave everybody ten minutes in those pipes, and you took the first ten. So they've all got the same cough, and it's a small one. Whatever this costs, hand it out like that.` },
      { who: "amara", side: "living", say: `Ten minutes each in the pipes, you gave us, and yourself first. I've never minded a cough less, love. Whatever this is going to cost, cut it up like that.` }],
    sitdown: [{ who: "tomas", side: "living", say: `You sat us all down in the corridor for three days, until the air was clean. I looked along that line, and there was only the one side to it. I'd like to see that again.` },
      { who: "elias", side: "future", say: `You had us down tools for three days. I made the brazier. It was the whole crew on one side of it, and that's how I'd want this settled.` }],
    doors: [{ who: "jiro", side: "future", say: `You held door seven open until all of us had answered. There were four seconds left. I've put that on the sheet, under the vault's number. I'd like somebody to look at both.` },
      { who: "lena", side: "living", say: `You held that door until the last of us was through it, with four seconds on the clock. I was counting. So I know who you'd pick, whatever you say tonight.` }],
    window: [{ who: "sela", side: "living", say: `You put us all in rows, and opened a window at each end, and you stood at the front for twenty-six hours. Nobody had to get off. I would like it to be like that.` },
      { who: "tomas", side: "living", say: `You stood at the front of those chairs for twenty-six hours, with the windows open, and nobody was left at the stop. I'd like us to go on like that.` }]
  },
  custody: {
    possession: [
      { who: "jiro", side: "living", say: `You ran the vault's heat through our berths. I can't hold a pencil for longer than a minute, so I haven't brought a number. I've come to sit over here.`,
        room: [3, `Jiro: Thank you. I'll write that down myself, when I can.`], vault: [-3, `Jiro: Then could it be a different wall? Mine was the one by the pipe.`] },
      { who: "amara", side: "living", say: `You put the vault's heat through the place where we sleep, love, and I've no skin on two of my fingers. I'll not go short for them as well.` },
      { who: "lena", side: "living", say: `I'm still changing the dressings from the day you ran the heat through the berths. The vault hasn't got a mark on it. So it's us. That's a medical opinion.` },
      { who: "tomas", side: "living", say: `You ran the heat through where they sleep. I've been cutting up people's suppers for them ever since, because of their hands. I'd like the next bill to go to somebody else.` }],
    thawed: [
      { who: "jiro", side: "future", say: `You let the outer racks thaw, so that none of us got burned. That's on my sheet as paid, and it wasn't us who paid it. I don't think that it's their turn again.`,
        room: [-3, `Jiro: Then that's twice. I'll put it on the same sheet.`], vault: [3, `Jiro: Then I can rule a line under the outer racks. I'd been leaving room.`] },
      { who: "elias", side: "future", say: `You let the outer racks thaw. I wheeled them back in afterward, and they were light. I'm not doing that twice.` },
      { who: "sela", side: "future", say: `You let the outer racks thaw, and I mopped the floor. That was the whole of what anybody did for them. So I am sitting on this side tonight.` },
      { who: "amara", side: "living", say: `You let the outer racks thaw, love, and not one of us was burned. I've thought about them every day. I still say us, and I'll be thinking about that as well.` }],
    severed: [
      { who: "mira", say: `You sent me out to cut that junction, and one hand doesn't feel heat now. I'd have done it for either. So which did I do it for: the people in this room, or the vault?`,
        room: [-3, `Mira: Then I did it for the wrong end of the ship. I'd like to have been told that first.`], vault: [3, `Mira: Then the hand was spent on the right thing. I can write that down now. I'd left it blank.`] },
      { who: "elias", side: "future", say: `You sent Mira out to that junction. The vault's cold because she went, and she never felt that hand again. I won't have it wasted.` },
      { who: "lena", side: "living", say: `You sent Mira out to that junction, and I never got the feeling back into that hand. I tried for weeks. So no more hands for the vault. I've run out of ideas for them.` }],
    shared: [
      { who: "sela", side: "future", say: `You gave me the second key, and now nobody can spend them unless I say yes. I thought that I should come and sit on their side. It seemed rude not to.`,
        room: [-1, `Sela: That order will need both names, when it comes. You have said yours. I have not said mine.`], vault: [3, `Sela: Then it has both names on it. That took us one evening, and the last time took sixty-two doors.`] },
      { who: "jiro", side: "future", say: `You gave Sela the second key, so that you'd never decide it by yourself. She isn't here now. I'd like to know who you're going to ask.` }, // once she's dead
      { who: "tomas", side: "living", say: `You gave Sela the second key, so that there'd always be two of you to decide. There's only the one now. So I thought that the rest of us had better say something.` }],
    alone: [
      { who: "amara", side: "living", say: `You went out to that junction yourself, love, and we were all of us on the line to get you in. I wasn't pulling for the vault. I'd like that understood.`,
        room: [3, `Amara: Good. That's what I was pulling on.`], vault: [0, `Amara: Well, you've the right to say it, love. You left the feeling in one hand out there for them.`] },
      { who: "elias", side: "future", say: `You went outside and cut that junction yourself. You sent nobody. I'll follow that. But you did it for the vault, and so would I.` }],
    steam: [
      { who: "tomas", side: "living", say: `You boiled off the water to keep the vault cold, and there's a line on every cup now. I'm the one who fills them. I see people look at the line. I'd not ask them for more.` },
      { who: "amara", side: "living", say: `You boiled off two-thirds of the water for that vault, love. I've washed in a cup ever since, and I'm no rose. They can stand their round next time.` }],
    shares: [
      { who: "elias", side: "future", say: `When the vault ran hot, you gave every room thirty-nine degrees, and yours too. Nobody argued. I still say the vault. Share it out like that, and I'll carry it.` },
      { who: "amara", side: "living", say: `Thirty-nine degrees in every room, love, and you gave yourself the same. I never minded it, and I'd hardly a stitch on. Do it like that again, and I'll not say a word about the vault.` }],
    bath: [
      { who: "lena", side: "living", say: `Us. You ran the vault's fever off into the baths, and we all got in. It's the only thing they've ever done for my back. So I'll say it politely, but it's still us.` },
      { who: "sela", side: "living", say: `You put the fever of the vault into the baths, and we sat in it. I have been warm because of them, once. I have not forgotten it. I still say that it is our turn.` }],
    ruling: [
      { who: "jiro", side: "future", say: `You wrote four pages, when you split the heat between the ring and the racks. I've read them eleven times. They don't say who comes first. I think that you left it out on purpose.` },
      { who: "tomas", side: "living", say: `You wrote down four pages of reasons, when you split the heat between us and the racks. I've never been given reasons before. I'd like some more of them tonight.` }],
    tearun: [
      { who: "elias", side: "future", say: `You opened that tea run, and the vault's heat went out past nobody's bunk. I'd searched there twice. If there's a third way tonight, I'll look for it. If there isn't, it's the vault.` },
      { who: "amara", side: "living", say: `You found a way out for that heat behind a kettle, love, and nobody was burned. So don't tell me that it has to be them or us. Go and look behind the other kettle.` }],
    rolled: [
      { who: "jiro", side: "future", say: `You had the ship rolled for four days to cool the vault, and I had the helm. Everybody was sick, and nobody asked me to stop. I've put that down next to the number.` },
      { who: "lena", side: "living", say: `You rolled the ship for four days to cool that vault. I handed out the bags, and I got them all back. So we've done our bit for the vault. It's in the chart.` }],
    asked: [
      { who: "amara", side: "living", say: `You asked us what to do about the heat, and it turned out that we'd eleven tons of ice. So go on asking, love. I've no ice this time. I've only got an opinion.` },
      { who: "jiro", side: "future", say: `You asked us about the heat, and we each had a piece of it. I've been round and asked about this one. Nobody has got a piece. We only disagree.` }]
  }
};
function crisisAnswer() { const f = state.flags; return f.breath_answer ? ["breath", f.breath_answer] : f.custody_answer ? ["custody", f.custody_answer] : ["", ""]; }
// Whoever speaks for it at the supper, or null.
function crisisPaid() {
  const [path, answer] = crisisAnswer();
  return !nearlyAlone() && ((PAID[path] || {})[answer] || []).find(one => isAlive(one.who)) || null;
}
// Who sits at a kettle, in the order of crewLean, once somebody has moved.
function supperSide(side) {
  const paid = crisisPaid();
  return LIVING_CREW_KEYS.filter(who => isAlive(who) && (paid && paid.side && paid.who === who ? paid.side : crewLean[who]) === side);
}
// Taking a side in front of them (faction_split): they answer, in place of one of the usual answers.
function crisisSided(choice) {
  const paid = crisisPaid(), side = choice.flag && choice.flag.side, line = paid && side && paid[side];
  if (!line) return choice;
  const said = choice.reply.filter((one, at) => at === 0 || at < choice.reply.length - 1 && one.who !== paid.who);
  return { ...choice, ...(line[0] ? { trust: { [paid.who]: line[0] } } : {}), reply: [...said, { who: paid.who, text: line[1] }] };
}
// The supper with one of them left, or with none (lastTableText). It has to be true whether it was done with a crowd or without.
function crisisLastTable() {
  const [path, answer] = crisisAnswer(), name = lastOneName(), who = name && lastOne(), sent = ["pulled", "sealed"].includes(state.flags.said_work);
  const card = `There's a card next to the salt, with the numbers of the racks that you gave up. `;
  const line = ({
    breath: {
      trunks: sent ? name ? `${name} coughs, and then listens, in case there's another one. You sent people into the pipes, and you could always tell who was up by the cough.` : `You find that you're listening for the coughing. You sent people into the pipes, and you used to hear them through the wall.`
        : name ? `You cough, and then ${name} does. You each had your own pipe to scrape.` : `You cough, and you wait for somebody to ask if you were in the pipes. You were. You sent yourself.`,
      garden: who === "amara" ? `"You had me cut the garden down for air," says Amara, "and here's the pair of us breathing it. That's a great deal of air for two, love."` : `There's nothing green on the plate. The garden went for the air, back when there were more people to breathe it.`,
      alone: name ? `You cough, from the three days in the pipes. ${name} stops with the cup halfway, and waits until you've finished.` : `You cough, from the three days in the pipes. There's nobody to stop and wait until you've finished.`
    },
    custody: {
      possession: `You still pull your sleeve down over your hand before you touch the wall. It was you who ran the vault's heat through the berths, and the paint has never gone back on.`,
      severed: who === "mira" ? `"You sent me out to that junction," says Mira. She has both hands round her cup, and she's only getting anything out of one of them. "I'd like it to have been worth it. I can't measure that."`
        : `You'd got used to telling Mira when a cup was hot. It was you who sent her out to that junction. You've just looked round to tell her.`,
      shared: who === "sela" ? `Sela has put her key to the vault next to her spoon. "You gave it to me so that you would not decide alone," she says. "There are only two of us now. I will still want to be asked."` : `The second key to the vault is on the table. You gave it to Sela, so that you'd have to ask somebody.`,
      alone: name ? `${name} puts your cup down on your right. You can't feel your left hand, since you went out to the junction.` : `You pick up the cup with your right hand. You can't feel the left one, since you went out to the junction.`,
      steam: `There's a line drawn on your cup, from when you boiled off the water. You still stop at it.`
    }
  }[path] || {})[answer] || (["racks", "thawed"].includes(answer) ? card + (name ? `It's ${name}'s writing. Neither of you has put a cup down on it.` : `It's your own writing. You don't put your cup down on it.`) : "");
  return line ? `${line}\n\n` : "";
}
// One more answer in the last hour of whoever paid, or of whoever looked after those who did.
const PAID_VISITS = {
  mira: () => state.flags.custody_answer === "severed" && { text: "\"Not tonight. Give me the joint, and I'll tell you when it's hot.\"", trust: { mira: 4 },
    reply: [{ who: "mira", text: `You keep a finger next to the joint, and you say "Now" when it's too hot to touch. "I used to know that by myself," says Mira. "You sent me out there, and now you're doing that hand's job. I think that's correct."` }] },
  lena: () => state.flags.breath_answer === "blacksleep" && { text: "\"I'll sit up with you. You did it for all of them.\"", trust: { lena: 4 },
    reply: [{ who: "lena", text: `"Nine hours, I listened to them breathe, because you wanted the air," says Lena. She turns her cup round. "It never crossed my mind that somebody might do it back. All right. Bring a chair. Not that one, it squeaks."` }] },
  tomas: () => visibleLivingCrewCount() > 2 && ({
    trunks: { text: "\"How are the ones that I sent into the pipes?\"", trust: { tomas: 4 },
      reply: [{ who: "tomas", text: `Tomas tells you, one at a time, and how long each of them takes on the long ladder. "Go up it with them tomorrow," he says. "You'd have to go at their speed. I think that they'd like that better than being asked."` }] },
    possession: { text: "\"How are their hands? I did that.\"", trust: { tomas: 4 },
      reply: [{ who: "tomas", text: `"Mending," says Tomas. "There's two who can't manage a spoon yet, since you put the heat through there. I've been cutting things up small. You could come and do that tomorrow. You needn't say anything."` }] }
  })[crisisAnswer()[1]],
  elias: () => state.flags.breath_answer === "trunks" && !!state.flags.said_work && { text: "\"Show me your hands. You had the front of that pipe.\"", trust: { elias: 4 },
    reply: [{ who: "elias", text: `Elias puts them on the table. They close now, as far as a cup. "You sent me, and I got to frame nine," he says. "I'd have tried ten, if you'd asked." He puts the key in your hand himself, and it takes him two goes.` }] },
  amara: () => state.flags.breath_answer === "garden" && { text: "\"I had you cut your garden down. I'm sorry.\"", trust: { amara: 4 },
    reply: [{ who: "amara", text: `"You did," says Amara. "And it was my knife, so that's the two of us." She takes you down the empty racks with the lamp, and tells you what was in every one. The tea's cold by the time you get back to it.` }] },
  sela: () => state.flags.breath_answer === "racks" && { text: "Ask her to say the names off the racks as well.", trust: { sela: 4 },
    reply: [{ who: "sela", text: `"You emptied them so that we could breathe," says Sela. "I did not know if you would want to hear it again." She knows all of them by heart. It takes most of an hour, and she has to light the lamp twice.` }] }
};
function crisisVisit(who) { const one = PAID_VISITS[who](); return one ? [{ ...one, next: afterHour(who) }] : []; }

registerScenes({

  // PRE: breath_hub, somebody left behind | WRITES: breath_answer; small trust by choice | DEATH: none
  // IMAGE: REUSE images/corridor_pressure_3.jpg (people-free)
  breath_alone: {
    image: "images/corridor_pressure_3.jpg",
    onEnter: () => { state.flags.breath_answer = "alone"; },
    text: () => {
      const who = leftFirst();
      let t = `The trunks are sixty centimeters across. You go in head first, with a lamp, and a scraper made out of a tray rail. After the first bend you can't turn round, so that's one decision fewer.

The film comes off in long gray skins. It smells sweet, even through the seal. You scrape, and push the skins ahead of you, and scrape.

It should take four people a shift. It takes you three days. You come out to sleep and to be sick, and you go back in.`;
      t += {
        tomas: `\n\nOn the second day your lamp goes, and you lie in the dark and wait for the spare. It's a long time to look at nothing. You think about one light by a hatch, coming round, and going away, and coming round.`,
        jiro: `\n\nOn the second day you start doing it in fours. Four strokes, and a pause, and four more. You don't notice until you've been at it for an hour. After that you can't stop.`,
        vess: `\n\nOn the second day you ask the channel for the time, and nobody answers. It's only a dead spot in the trunk. It lasts six minutes. You ask again, politely, and leave the full interval, and listen to nothing at all.`
      }[who] || "";
      if (isAlive("lena")) t += `\n\n"You've got the lungs of somebody who used to smoke wallpaper," says Lena, the third time you come out. "I can't send you back in there. I can't stop you, either. Breathe out for me. All of it."`;
      if (isAlive("elias")) t += `\n\nElias is sitting on the deck by the grille with a line in his hands. The other end is on your harness. He has been there for three days as well, and he has not said a word about it.`;
      t += `\n\nAt frame eleven the grille ahead of you breathes in, and it smells of cold.`;
      return t;
    },
    choices: [
      { text: "Do frame twelve as well. It isn't on the list.", next: "breath_after", trust: { mira: 5, elias: 4 },
        reply: [`It takes you another four hours. There was hardly anything in it. When they pull you out by the ankles you can't open your hand, so the scraper has to come with you.`, { who: "mira", text: `"Twelve was clean," says Mira. She has looked. "Twelve was clean before you started." She writes it on the board anyway, with the time, and your name.` }] },
      { text: "Come out.", next: "breath_after", trust: { lena: 5 },
        reply: [`You come out backward, a hand's width at a time. There are people in the corridor. Nobody claps, or anything like that. They move back to let you through, and somebody has put a chair there.`, { who: "lena", text: `"Sit," says Lena. "That isn't a suggestion, it's the only order you're getting today."` }] }
    ]
  },

  // PRE: breath_hub, Vess living, Dawnbreak seen | WRITES: breath_answer; small affinity by choice | DEATH: none
  // IMAGE: REUSE images/galley.jpg (people-free)
  breath_oneroom: {
    image: "images/galley.jpg",
    onEnter: () => { state.flags.breath_answer = "oneroom"; },
    text: () => {
      let t = `It's the galley, because the galley has a tap.

Vess walks round it first with her hand flat on the wall, looking for drafts. She tapes the hatch, and then she tapes the tape. "Rules," she says. "One lamp. No running. If you want to shout, you go and stand in the cupboard." She has clearly had these rules for a long time, and she has never had to tell them to anyone.

Then she opens the air loop to space, all of it, from end to end. There's a thump, and a long sigh going away down the ship. After that the walls tick.

It takes thirty-one hours for the film to freeze, and dry, and die. You all spend them on one floor.`;
      const lines = [];
      if (isAlive("tomas")) lines.push(`Tomas snores.`);
      if (isAlive("jiro")) lines.push(`Jiro has worked out who breathes the most, and he is keeping it to himself.`);
      if (isAlive("amara")) lines.push(`Amara has brought the seedlings, and people hold them in their laps like cats.`);
      if (isAlive("mira")) lines.push(`Mira has gone to sleep sitting up with her hand on a pipe.`);
      if (isAlive("sela")) lines.push(`Sela asks if this is what a family is, and somebody says no, it's what a lift is.`);
      if (isAlive("elias")) lines.push(`Elias lies down across the hatch. Nobody asked him to.`);
      if (lines.length) t += `\n\n${lines.join(" ")}`;
      t += `\n\nVess doesn't sleep. She sits with her back to the warm wall and her knees up, and counts everybody. When she gets to the end she starts again. "I used to do this with spoons," she says.`;
      return t;
    },
    get choices() { return [
      { text: "Ask Vess how many she makes it.", next: "breath_after", affinity: { vess: 7 },
        reply: [{ who: "vess", text: `"${crisisHeads()}," says Vess. "With you and me." She goes round the floor again, to be certain, and her lips move. "${crisisHeads()}," she says. "I've never had that many. I keep thinking I've done somebody twice."` }] },
      { text: "Take the next watch, so that she can lie down.", next: "breath_after", trust: { vess: 6 },
        reply: [{ who: "vess", text: `"I'm all right, I've done longer," says Vess. Then she lies down where she is, in the middle of everybody, with somebody's feet in her back. She is asleep before you've got as far as counting to three.` }] }
    ]; }
  },

  // PRE: breath_hub, the tug's cabin seen, two others living | WRITES: breath_answer; small trust by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  breath_bled: {
    image: "images/corridor_variant_3.jpg",
    onEnter: () => { state.flags.breath_answer = "bled"; },
    text: () => {
      let t = `You shut the loop down, and burn out the film with everything in the cleaning locker. Nobody can breathe what comes off it. So for six days nobody breathes the ship at all.

Every suit tank aboard is racked along the spine and piped together. They're good for a day and a half if you open the valves and let them run. You don't. On the hour, every hour, two people go down the line and give each valve a quarter turn, and count to nine, and close it.

It has to be two. One turns, and one counts. If you do both you start to hurry.`;
      if (isAlive("mira")) t += `\n\n"They had no gauge," says Mira, on the second night. She has her glove on the valve, and she isn't looking at it. "I have a gauge, and my hands are shaking. They did this by ear."`;
      if (tugCompanion() === "amara") t += `\n\nAmara has the Tuesday. She asked for it. She does all twenty-four of them, and she won't be relieved.`;
      if (isAlive("tomas")) t += `\n\nTomas counts out loud, and people lie in their bunks and listen to him get to nine.`;
      else if (isAlive("sela")) t += `\n\nSela counts out loud, and people lie in their bunks and listen to her get to nine.`;
      if (state.flags.tug_tree && state.flags.tug_end !== "planted") t += `\n\nThe lemon tree has a line of its own, taped to the top of its boot. It was the first thing anybody connected.`;
      t += `\n\nOn the sixth day the loop comes back up, clean. There are eleven minutes left in the tanks.`;
      return t;
    },
    choices: [
      { text: "Do the last hour anyway, the way they would have.", next: "breath_after", trust: { mira: 4, amara: 4 },
        get reply() { return `It isn't needed. The fans are already running. Two of you go down the line all the same, a quarter turn, a count of nine, and close. Behind you ${crisisOthers().length > 2 ? `the others have come out of their bunks` : `the third has come out`} to watch. Nobody has put the lights on.`; } },
      { text: "Write them into the log for it.", next: "breath_after", trust: { elias: 5, sela: 3 },
        get reply() { return [`"Method: two hydroponics specialists, ring crew," you write. "${{ planted: "Growing bay, the bed at the end.", sent: "Gone on ahead." }[state.flags.tug_end] || "Deck two, berths thirty-one and thirty-two."}" The log wants to know if they're on duty.`, `You think about it. You put yes.`]; } }
    ]
  },

  // PRE: custody_hub, somebody left behind | WRITES: custody_answer, custody_roll; small trust by choice | DEATH: none
  // IMAGE: REUSE images/debris_field_3.jpg (people-free)
  custody_alone: {
    image: "images/debris_field_3.jpg",
    onEnter: () => { state.flags.custody_answer = "alone"; state.flags.custody_roll = true; },
    text: () => {
      const who = leftFirst();
      let t = `It's forty minutes in the cold, and the limit is written on the inside of the hatch. The limit is thirty.

You take the cutter and a lamp, and you go out along the skin of the ship on your hands.${pressHandsYou() ? ` They're the same hands that you turned the wheel with. You can feel every rung.` : ``} `;
      t += isAlive("mira") ? `Mira talks you through it. She gives you one weld at a time, and doesn't give you the next until you've read the last one back. "I should be doing this," she says, once. Then she says, "Weld nine."`
        : `There's nobody left who knows this junction, so you have the drawing taped to your sleeve. You read the welds out loud to yourself, one at a time.`;
      t += {
        tomas: `\n\nAt weld fourteen you look up. You shouldn't, but you do. It's all just dark, that way. Somewhere in it there's a room full of plants, going round and round, with nobody to say good night to them.`,
        jiro: `\n\nAt weld fourteen the ship trims itself under your hands, four little shoves and a pause. It's only the helm. You hold on, and wait for the other four, and you're a good way into the next weld before you know that you were waiting.`,
        vess: `\n\nAt weld fourteen the radio drops out. You say your name and your heading, the way you're supposed to. Then you leave the interval. It is a very long interval. You hadn't known how long it was.`
      }[who] || "";
      t += `\n\nThe cut is not exact, but it goes through. You can feel the heat leave, past your knees, like a door opening in a warm house. By then you can't feel your left hand at all.

The lock is a long way back. When you get there it's already open, and the light is on, and it looks as if everybody who can hold a line is holding it.`;
      return t;
    },
    choices: [
      { text: "Say thank you.", next: "custody_after", trust: { elias: 5, amara: 4 },
        reply: [`It comes out as a sort of croak.`, { who: "amara", text: `"Shut up, love," says Amara, and hauls.` }, `Nobody lets go of the line until the inner door has shut. Then nobody lets go of it for a bit after that.`] },
      { text: "\"I'd have waited for you, too.\"", next: "custody_after", trust: { tomas: 3, sela: 3 },
        reply: [`Nobody answers straight away. It isn't true, and they all know whose name it isn't true about.`, `But somebody starts to undo your glove, a finger at a time, and is careful with it.`] }
    ]
  },

  // PRE: custody_hub, Vess living, Dawnbreak seen | WRITES: custody_answer, custody_roll; small affinity by choice | DEATH: none
  // IMAGE: images/corridor_in_mist.jpg (people-free)
  custody_steam: {
    image: "images/corridor_in_mist.jpg",
    onEnter: () => { state.flags.custody_answer = "steam"; state.flags.custody_roll = true; },
    text: () => {
      let t = `You run the ship's water through the vault spine, two-thirds of all there is, and it comes out the other end as steam. There's one valve that opens on nothing. Vess has her hand on it.

"You have to let it scream first," she says. "If you open her before she screams, it's only a leak."

The pipes begin to knock. Then they begin to hum. Then there's a note, thin and very high, and it climbs until your teeth hurt.

"Now," says Vess, pleased, and opens the window.

It goes out behind the ship in one long white breath. Then it freezes, all at once, and what light there is gets into it. For most of an hour there's a road of ice back there, a thousand kilometers long, and all of it is glittering.`;
      if (isAlive("sela")) t += `\n\nSela watches it from the aft glass with her palms together. "We were going to drink that," she says. She doesn't say it as though it were a pity.`;
      if (isAlive("amara")) t += `\n\n"That's every bath I'll ever want, out there," says Amara. "Look at the state of it. It's gorgeous."`;
      if (isAlive("lena")) t += `\n\n"One cup in the morning and one at night," says Lena. "Nobody washes anything that isn't a wound."`;
      t += `\n\nWhen you put your palm on the vault hatch, it's cold.`;
      return t;
    },
    choices: [
      { text: "Ask Vess what she did after, with no bath.", next: "custody_after", affinity: { vess: 7 },
        reply: [{ who: "vess", text: `"Smelled," says Vess. "It was fine. There was only me." She looks round at everybody. It seems to come to her slowly. "Oh," she says.` }] },
      { text: "Stay at the glass until it's too far off to see.", next: "custody_after", trust: { vess: 4, sela: 4 },
        reply: `People come and stand, and don't talk. It goes from white to gold, and then it's a thread, and then you're only fairly sure of it. Somebody says that if there's anyone behind you, they'll think it was done on purpose.` }
    ]
  },

  // PRE: custody_hub, the tug's cabin seen, two others living | WRITES: custody_answer, custody_roll; small trust by choice | DEATH: none
  // IMAGE: images/valves_line.jpg (people-free; SUN-GROK-REDOS-03)
  custody_shares: {
    image: "images/valves_line.jpg",
    onEnter: () => { state.flags.custody_answer = "shares"; state.flags.custody_roll = true; },
    text: () => {
      let t = `If you put all that heat in one place, it burns whoever is standing there. So you don't put it in one place. You put it everywhere, a little at a time.

There are a hundred and twelve hand valves between the vault and the bow. Nobody has touched most of them since the ship was built. On the hour, every hour, somebody walks the whole line and gives each of them a quarter turn, and counts to nine, and shuts it again. Then the next one.

It goes on for two days and two nights. It's thirty-nine degrees in the medbay, and in the galley, and on the bridge. It's thirty-nine degrees in your cabin. You made sure of that one.`;
      if (isAlive("elias")) t += `\n\nElias checks that it's the same in every room. He goes round with a thermometer, and writes it on the doors. "Nobody gets a cool one," he says. "Me included. Me first."`;
      if (isAlive("amara")) t += `\n\nAmara has given up on clothes from the waist up, and she has told everybody else to grow up about it.`;
      if (isAlive("jiro")) t += `\n\nJiro has the 0300, and he has not missed a valve. He says the numbers as he passes your door. You've started to find it restful.`;
      t += `\n\nOn the third morning there's frost on the vault hatch. No room on the ship was ever too hot to stand in. Every one of them was too hot to like.`;
      return t;
    },
    choices: [
      { text: "Walk the last round with whoever has it.", next: "custody_after", trust: { mira: 4, jiro: 4, tomas: 3 },
        reply: `It takes fifty minutes. By the last valve the two of you have stopped counting out loud, and you still both let go at nine.` },
      { text: "Ask for the thirty-nines to be left on the doors.", next: "custody_after", trust: { elias: 5, amara: 3 },
        reply: `They're in grease pencil, and they would come off with a thumb. They're all the same, on every door, yours as well. After a while nobody sees them. Nobody rubs them out, either.` }
    ]
  }

});
