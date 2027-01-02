// Sunsplitter — scenes-128.js
// SUN-FIRST-DATES-01 (L-084): an hour out with each of them, a full story with every partner in the same run, and two
// people aboard who are together and would like you as well.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: date_ask, date_lena, date_mira, date_amara, date_sela, date_vess, the_bunks, share_lena, share_mira, share_sela, share_vess
// SPINE: date_<name> is a moment in LIVES_BEATS, before a stop on the course map, for the partner whose story this run is
//   (closeWho). Everybody else's comes from the corridor. arcDoors() puts them there, for both of the corridor's stops, with
//   the moments of src/scenes-89.js and the quarrels of src/scenes-126.js for every other partner. Each door sends the run
//   back to the corridor by way of lives_back.
// LENGTH: the date takes one of the corridor's hours (arcHours), and so does being asked by two people. A run with one partner or none
//   has no other door here. A second partner's story is longer by as much of it as the player opens.
// WHOSE STORY: flags.close and the flags that go with it are still one partner's. While a scene of somebody else's is on the
//   screen, arcOpen puts hers in their place and keeps the first one's in arc_<name>, and lives_back puts them back.
// PRECONDITIONS: a romance recorded this run, its partner living, and no promise broken to her (her last moment comes all the same). SUN-DATE-FIRST-01:
//   the date comes before the romance now, as the door of a quiet evening (src/date-first.js).
// STATE WRITES: flags date_<name> (what the two of you did), date_asked (who has left you a note), arc_<name> ("did/quarrel/mend/end"), arc_last (whose door was opened last, and how late it was), arc_home (whose story it is, while
//   another's is on the screen), bunks, share_lena, share_mira, share_sela ("yes" | "no"); romance.vess, when the player asks
//   her again; affinity and trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: the partner is the cast of her own hour; both of them, where two ask you. the_bunks reads isAlive.
// CANON: no private hour is shown, changed or added here. Everybody in these scenes has said yes, and has said it to your face.
// IMAGE: date_lena.jpg, date_mira.jpg, date_amara.jpg, date_sela.jpg, date_vess.jpg and the_bunks.jpg, made for these scenes (SUN-DATE-PICTURES-01).
// IMAGE: REUSE lena.jpg, vess.jpg, offshift_lena.jpg, arc_future_3.jpg.
// ═════════════════════════════════════════════════════════════════

// ─── Whose story is on the screen ───

const ARC_PARTS = ["close_did", "quarrel", "mend", "close_end"];
function arcPack() { return ARC_PARTS.map(key => state.flags[key] || "").join("/"); }
// What has happened between the two of you, whichever place it is kept in.
function arcOf(who) {
  const f = state.flags, parts = (f.close === who ? arcPack() : f[`arc_${who}`] || "///").split("/");
  return Object.fromEntries(ARC_PARTS.map((key, i) => [key, parts[i]]));
}
function arcLoad(who) {
  const arc = arcOf(who);
  delete state.flags[`arc_${who}`];
  state.flags.close = who;
  for (const key of ARC_PARTS) if (arc[key]) state.flags[key] = arc[key]; else delete state.flags[key];
}
function arcOpen(who) {
  const f = state.flags;
  if (!f.close || f.close === who) return;
  const home = f.close, kept = arcPack();
  arcLoad(who);
  f[`arc_${home}`] = kept;
  f.arc_home = home;
}
// lives_back: that hour is over, and the run goes on with the story that it had.
function arcShut() {
  const f = state.flags, home = f.arc_home;
  if (!home) return;
  delete f.arc_home;
  if (f.close === home) return;
  const guest = f.close, kept = arcPack();
  arcLoad(home);
  f[`arc_${guest}`] = kept;
}
function arcGuest() { return !!state.flags.arc_home; }

// ─── The doors in the corridor ───

function arcPartners() { return CLOSE_PARTNERS.filter(who => state.romance[who] && isAlive(who) && !(who !== "lena" && state.dying[who])); }
function arcCrisisOver() { return !!(state.flags.breath_answer || state.flags.custody_answer); }

const ARC_DOORS = {
  lena: { date: "Let Lena cut your hair. She has found some scissors.", close: "Sit down with Lena. She has put out a second chair, for when she takes her pills.",
    quarrel: "Go and face Lena. She has found out who stood her early watch.", mend: "Sit down on the floor with Lena. She's in medbay, with the roster.", late: "Go and listen to Lena. She's awake, and she's telling a story about a goat." },
  mira: { date: "Meet Mira in the aft store. She'd like you there with the lights off.", close: "Go and see Mira's locker. She wants to show you the inside of the door.",
    quarrel: "Go and face Mira. She has been to look at a valve, and she's waiting for you in her boots.", mend: "Let Mira in. She has brought you a list, and a blanket.", late: "Look at Mira's graph. She has come to find you, with it under her arm." },
  amara: { date: "Climb down to Amara. She's at the bottom of the old cargo well, looking up.", close: "Go and help Amara. She needs somebody to hold a key.",
    quarrel: "Go and face Amara. She has a button to sew on, and a question about your supper.", mend: "Go in to Amara. She's scraping out a pot, very late, by herself.", late: "Go and look at Amara's bean rack. There's something new pinned up on the end of it." },
  sela: { date: "Sit still for Sela. She has a stick of charcoal.", close: "Keep your appointment with Sela. She has put you down for nineteen hundred.",
    quarrel: "Go and face Sela. She has said good morning to the wall, and not to you.", mend: "Stay at the table with Sela. She has sat down on your side of it.", late: "Stay behind with Sela. Supper's over, and she hasn't moved." },
  vess: { date: "See what's hitting your hatch. It's something small, and it doesn't stop.", close: "Put your headset on. It's on its hook, and it's saying your rank.",
    quarrel: "Open your hatch to Vess. She's on the floor outside. You'd switched your headset off.", mend: "Let Vess in. She has knocked, and she has taken the back off your headset.", late: "Hear Vess's report. She has nothing to report, and she has come to report it." }
};
const ARC_COLD = "Go over to NAME. She's by herself, and she has seen you.";

// What comes next with somebody, or null. The story that the run has already begun looks after itself, apart from its date.
function arcNext(who) {
  const f = state.flags, arc = arcOf(who), cold = closeCold(who);
  if (!cold && !f[`date_${who}`]) return homeWaits(who) ? null : "date"; // SUN-WHOLE-RUN-02: after the hour that hurt (src/scenes-141.js) she has that to talk about first, and perhaps no hands
  if (f.close === who || !f.close && arcPartners().length < 2) return null;
  if (cold) return arcCrisisOver() && !arc.close_end && who !== "vess" ? "late" : null; // SUN-ROMANCE-ARCS-01: also if nothing had begun
  if (!arc.close_did) return "close";
  if (!arc.quarrel) return visibleLivingCrewCount() >= 3 ? "quarrel" : arcCrisisOver() && !arc.close_end ? "late" : null;
  if (!arcCrisisOver()) return null;
  return !arc.mend ? "mend" : !arc.close_end ? "late" : null;
}
const ARC_SCENE = { date: who => `date_${who}`, close: who => `close_${who}`, quarrel: who => `quarrel_${who}`, mend: who => `mend_${who}`, late: who => `close_${who}_late` };
function arcSteps(who) { return Object.values(arcOf(who)).filter(Boolean).length + (state.flags[`date_${who}`] ? 1 : 0); }

// Two people who are together, and have talked about you.
const ARC_SHARES = {
  lena: { with: "elias", when: () => livesLove(), text: "Sit down with Lena and Elias. She has put out three chairs, and he's in one of them." },
  mira: { with: "jiro", when: () => livesPaired(), text: "Go to Mira and Jiro. There are three logs open on the bench in navigation, and they'd like you to see the third." },
  sela: { with: "vess", when: () => livesSelaVess() && (state.flags.request !== "denied" || state.flags.request_end === "joined"), text: "Sit down with Sela and Vess. They've brought you a form, and Vess has put out a chair for you." }
};
function shareAgreed(who) { return state.flags[`share_${who}`] === "yes" && isAlive(ARC_SHARES[who].with); }
function shareOpen(who) {
  return ARC_SHARES[who].when() && isAlive(who) && isAlive(ARC_SHARES[who].with) && !state.flags[`share_${who}`] && !state.romance[who] && !(who !== "lena" && state.dying[who]) &&
    !hasMark(who, "declined") && !hasMark(who, "held_only") && !closeCold(who) && (state.trust[who] || 0) >= 35;
}
// The hours of the corridor's seven that these take: one for the date with whoever this run's story is about, one for each time you're asked.
function arcHours() {
  const f = state.flags;
  return (CLOSE_PARTNERS.some(who => f[`date_${who}`]) ? 1 : 0) + Object.keys(ARC_SHARES).filter(who => f[`share_${who}`]).length + hisHours() + bandTaken() + hangoutsDone().length; // SUN-HIS-OWN-STORY-01, SUN-IN-ON-IT-01
}

// The doors, two at most, and whoever has had the least of you first. They aren't hours of the corridor's own, except where arcHours says.
// Nobody has two of them running while the corridor has anything else to offer (`othersLeft`).
function arcDoors(othersLeft) {
  if (!eventOrderDrawn("act1")) return [];
  const f = state.flags, doors = [], flag = { lives_next: state.crisisPath == null ? "act3_spine_next" : "spine_late" };
  const waiting = arcPartners().filter(arcNext).sort((a, b) => arcSteps(a) - arcSteps(b) || (state.trust[b] || 0) - (state.trust[a] || 0));
  const again = who => f.arc_last === `${who}-${act3SpineSpent()}`;
  for (const who of waiting.filter(key => !again(key) || !othersLeft && waiting.length === 1)) {
    const step = arcNext(who);
    doors.push({ text: closeCold(who) ? ARC_COLD.replace("NAME", crew[who].first) : step === "date" && loveDate(`date_${who}`)?.door || ARC_DOORS[who][step], next: ARC_SCENE[step](who), alive: who, tag: "bond", flag: { ...flag, arc_last: `${who}-${act3SpineSpent()}` } });
  }
  const shares = Object.keys(ARC_SHARES).filter(shareOpen).map(who => ({ text: ARC_SHARES[who].text, next: `share_${who}`, aliveAll: [who, ARC_SHARES[who].with], tag: "bond", flag: { ...flag, arc_last: `all-${act3SpineSpent()}` } }));
  // Being asked by two people begins a long story, so in a run in weeks the old count of hours holds for it as well (SUN-WEEKS-01).
  if (![spineQuiet, spineHoursGone].some(over => over(state.crisisPath == null ? SPINE_HOURS : SPINE_HOURS_ALL))) doors.splice(1, 0, ...shares.slice(0, 1));
  if (!f.bunks && bunksPartners().length > 1 && bunksPartners().every(who => f[`date_${who}`] || arcOf(who).close_did)) doors.unshift({ text: "Go and see who's hammering. It's in your quarters, and somebody is laughing.", next: "the_bunks", flag: { ...flag, arc_last: `all-${act3SpineSpent()}` } });
  return doors.slice(0, 2);
}

// ─── Their other lines ───

// The late moments and the making up were written for one partner, in the days of the crisis. With the others' they'd all begin the same way.
const ARC_MEND_OPEN = {
  lena: `Since that watch, all that Lena has said to you is "hold this" and "breathe out". `,
  mira: `Mira has been at your elbow on every watch since the valve. She reads you the numbers, and she reads each of them twice. `,
  amara: `Every night since the onion, Amara has made sure that there was something hot. She has done it out of one pot, and she has done it standing up. `,
  sela: `Since that morning Sela has stood where you put her, and she has done what you said. `,
  vess: `Since that morning there has been a voice in your ear, day and night, and it hasn't once said anything that wasn't about pipes. `
};
// Mornings, when there's more than one of you to wake up next to.
const ARC_MORNINGS = {
  lena: [`Lena brings you tea in the mornings now.`, `On the mornings that are hers, Lena brings you tea.`],
  mira: [`Mira sleeps on the outside of the bunk`, `On her nights, Mira sleeps on the outside of the bunk`],
  sela: [`In the mornings Sela says good morning`, `On the mornings when you're there, Sela says good morning`]
};
function arcMorningText(who, text) { return ARC_MORNINGS[who] && closeOthers(who).length ? text.replace(...ARC_MORNINGS[who]) : text; }

// Her last moment remembers the hour out.
function dateLateLine(who) {
  const did = state.flags[`date_${who}`];
  return did && !closeCold(who) && !(who === "vess" && homeLateLine(who)) ? secondDate(who) ? `${secondDate(who).late}\n\n` : { // SUN-GEMINI-FULL-05: no washers while it's cold between you
    lena: `Your hair has grown out, and one side is still longer than the other. Lena looks at it whenever she thinks that you aren't looking.\n\n`,
    mira: `The drum is on the shelf over Mira's bunk now. She has a switch for it that you can reach with your foot.\n\n`,
    amara: `The swing is still up in the cargo well. There's a list at the bottom, with times on it, and your name's on it every day in Amara's writing.\n\n`,
    sela: `There's a sheet of paper on the wall over Sela's bunk. From the hatch it looks like somebody that you know.\n\n`,
    vess: `You've found washers in both of your boots, and in the bed, and one in the soup.\n\n`
  }[who] : "";
}
// What Remains: one sentence.
function dateRemainsLine(who) {
  return secondDate(who)?.ends[state.flags[`date_${who}`]] || {
    looked: ` She cut your hair once, and it was never straight again.`, swapped: ` You cut an inch off her hair, and she kept it in the drawer with the good needles.`, dreadful: ` She cut your hair once. She said that it was dreadful, and she signed it.`,
    left_in: ` She made you a sky with three hundred and seven stars in it, and one of them was yours.`, capella: ` She made you a sky once, and you kissed her on Capella.`, home: ` She showed you the way home from her back step, by the stars, with her finger on a wall.`,
    two_up: ` There was a swing, and it took the two of you, just about.`, higher: ` There was a swing. You pushed her high enough to mend a light.`, caught: ` There was a swing, and it never came back to where it left. You learned where to stand.`,
    faceless: ` She drew you, all but the face. She said that she wasn't finished looking.`, turned: ` There's a drawing that you did of her. She says that it is a potato, and it's over her bunk.`, minute: ` She rubbed out your face five times, because it kept changing. She minded less than she'd thought.`,
    dubbed: ` The two of you did all the words for a film that had lost its sound.`, weather: ` She threw washers at your hatch until you came out, and then she told you what the weather had been.`, four_minutes: ` You once stood at the top of a ladder for four minutes, and neither of you said a thing.`
  }[state.flags[`date_${who}`]] || "";
}

// ─── Some bunks and some strap ───

function bunksPartners() { return arcPartners().filter(who => !closeCold(who)); }
function bunksFormLine() { return state.flags.bunks ? ` There are bunks tied together in your quarters. It's down as a repair.` : ""; }

// The endings: whoever else is there. closestLiving can only bring one of them to the door.
function closingOthersLine(title, near) {
  if (!near || near.away || !near.partner) return "";
  const others = CLOSE_PARTNERS.filter(who => who !== near.who && state.romance[who] && isAlive(who) && !closeCold(who) && !isWary(who) && (who !== "vess" || vessNight()) && !(who === "sela" && state.flags.sun_doctrine === "scrubbed") && !yearAway(who));
  if (!others.length) return "";
  const names = namesOf(others), one = others.length === 1;
  if (title === "The Quiet Ship") return `\n\n${names} ${one ? "was" : "were"} on your other side. Nobody had to ask whose turn it was.`;
  if (title === "Landfall") return `\n\n${names} ${one ? "has" : "have"} come round to your other side, out of the wind. There's one blanket, and it's been round everybody twice.`;
  if (title === "The Way Back") return ` ${names} ${one ? "has" : "have"} your other side, and nobody has had to ask for room.`;
  return state.flags.bunks
    ? `\n\nThe bunks are still tied together, and the strap creaks. ${names} ${one ? "comes" : "come"} in later, in the dark, with cold feet, and whoever's there already moves up.`
    : `\n\nThere's a list on the back of your door with ${names} on it as well. You didn't write it. They did it between them, and they swap, and now and then you come home and find that they've gone off somewhere together and left you a note.`;
}

// The last nights (src/scenes-56.js, 57 and 74): nobody has to be picked, when there are two of them or more.
function nightAll() { return landfallPartners().filter(who => who !== "amara_tomas").length > 1; }
function nightAllHas(value) { return value === "all" && nightAll(); }
function nightAllNames() { return whatRemainsJoinNames(landfallPartners().filter(who => who !== "amara_tomas")); }
// SUN-NIGHT-PICTURES-01: whose picture it is, on each of those three nights. Everybody else keeps the empty bunks.
const NIGHT_PLATES = {
  landfall: { vess: "images/afterglow_vess.jpg", sela: "images/pursuit_sela.jpg", amara: "images/night_amara.jpg", amara_tomas: "images/amara_tomas_afterglow.jpg" },
  circle: { vess: "images/rear_vess.jpg", mira: "images/pursuit_mira.jpg", sela: "images/evening_sela.jpg", amara_tomas: "images/amara_tomas_2.jpg" },
  turn: { vess: "images/afterglow_vess.jpg", amara_tomas: "images/amara_tomas_intimate.jpg" }
};
function nightPlate(where, value) {
  const with_ = landfallPartners(), all = with_.filter(who => who !== "amara_tomas");
  if (nightAllHas(value) && all.length === 2 && all.includes("vess") && all.includes("amara")) {
    return where === "turn" ? "images/vess_amara_way_back.jpg" : "images/vess_amara_covering.jpg";
  }
  return (with_.includes(value) && NIGHT_PLATES[where][value]) || "images/art_r2_empty_berths.jpg";
}
function nightAllText(where) {
  const all = landfallPartners().filter(who => who !== "amara_tomas");
  let t = {
    landfall: `There are nine hours, and nobody wants to spend them being fair about it. So everybody comes.`,
    circle: `It's an ordinary evening, and you haven't picked a door. When you get to your own, they're all in there already.`,
    turn: `You don't go and look for anybody. You go home, and one after another they come in, and nobody seems surprised to see anybody.`
  }[where];
  t += state.flags.bunks ? `\n\nThe bed takes up the whole room, so there's nothing else to do but get on it.`
    : `\n\nSomebody has dragged the mattresses in from the next berths and put them down side by side. There's a gap, and everybody tells everybody else to mind it.`;
  t += `\n\n` + all.map(who => ({
    lena: `Lena goes over each of you for injuries, by hand, and she takes a good deal longer about it than the work needs.`,
    mira: `Mira puts her ear to the deck, to be sure, and when you pull her up again she puts it on you.`,
    amara: `Amara laughs out loud in the dark, at nothing, and that sets off somebody else.`,
    sela: `Sela asks whether she may, each time, and each time she's delighted with the answer.`,
    vess: `Vess counts the heads, out loud, twice, and gets two different numbers.`
  })[who]).join(" ");
  t += `\n\nIt isn't graceful. People get cramp. Somebody says sorry to a knee. Then for a long while it isn't funny, and nobody talks, and there are more hands than you can put a name to, and you stop trying.`;
  return `${t}\n\n${{
    landfall: `Afterward you lie there and listen to them all breathe. They don't do it in time. After a bit, they nearly do.`,
    circle: `Nobody has to be anywhere in the morning. You keep forgetting that, and somebody keeps reminding you.`,
    turn: `The ship's going the right way. About every half an hour somebody says so, into your neck, until whoever it is falls asleep.`
  }[where]}`;
}

// Whose hour out it is, before a stop on the map.
for (const who of CLOSE_PARTNERS) {
  if (who !== "vess") LIVES_BEATS[`date_${who}`] = { cast: [who], due: id => id === "course_open" && state.crisisPath == null && !!state.romance[who] && closeWho() === who &&
    !closeCold(who) && !(who !== "lena" && state.dying[who]) && !CLOSE_PARTNERS.some(key => state.flags[`date_${key}`]) && !state.flags.date_asked };
}
function dateEnter(who) { dateFirstBack(); if (!isAlive(who)) return "lives_back"; }
// SUN-DATE-ASK-01 (Manraj 2027-01-01, on a swing straight after a rescue: "This seems a little too jarring of a change"): a few quiet days go by
// first, and she asks. Only where the run itself brings the hour; from the corridor you've just picked her door. "Not tonight" costs nothing, and the door stays.
// Another way of an hour in LOVE_DATES (src/love-again.js) may have a `note` of its own.
const DATE_NOTES = {
  lena: `Lena: Come and see me after supper. It isn't medical.`,
  mira: `Mira: Are you free after supper? I want to show you something. It isn't broken.`,
  amara: `Amara: Come and find me after supper, love. I've found something fun on this ship, and I won't say what.`,
  sela: `Sela: Please come to me after supper. I have looked, and you are not on watch.`
};
function shareEnter(who) { if (!isAlive(who) || !isAlive(ARC_SHARES[who].with)) return "lives_back"; }

registerScenes({

  // PRE: LIVES_BEATS.date_<who>, who living (livesHandoff, src/scenes-80.js); once a run | WRITES: date_asked on entry | DEATH: none | IMAGE: REUSE images/days_go_by.jpg (people-free)
  date_ask: {
    image: "images/days_go_by.jpg",
    onEnter: () => { const who = closeWho(); if (!DATE_NOTES[who] || !isAlive(who)) return "lives_back"; state.flags.date_asked = who; },
    get text() {
      const who = state.flags.date_asked || closeWho();
      return `A few quiet days go by. Nothing breaks, and nobody gets hurt. ${state.flags.left_tomas && !isAlive("tomas") ? `People have started to talk at supper again, until you sit down.` : `People have started to laugh at supper again.`}

On the third evening there's a note under your cup.

${loveDate(`date_${who}`)?.note || DATE_NOTES[who] || ""}`;
    },
    get choices() {
      const who = state.flags.date_asked || closeWho();
      return [
        ...(DATE_NOTES[who] ? [{ text: loveDate(`date_${who}`)?.door || ARC_DOORS[who].date, next: `date_${who}`, alive: who }] : []),
        { text: "Not tonight. Get some sleep.", next: "lives_back", reply: [`You leave a note of your own. It says that you'd like to, and that it can't be tonight. ${DATE_NOTES[who] ? crew[who].first : "She"} says that it'll keep.`] }
      ];
    }
  },

  // ─── Lena: a haircut ───
  // PRE: romance.lena, Lena living | WRITES: date_lena by choice | DEATH: none | IMAGE: images/date_lena.jpg
  date_lena: {
    image: "images/date_lena.jpg",
    onEnter: () => dateEnter("lena"),
    text: () => {
      const others = closeOthers("lena");
      return `"Sit," says Lena.

There's a chair in the middle of medbay, under the good lamp, with a towel over the back. She has a pair of surgical scissors in her hand. You ask her what's wrong with you.

"Your hair is," says Lena. "What have you been doing it with?"

You've been doing it with wire cutters.

"It looks like something that we'd have sent home with a leaflet." She puts the towel round your neck, and tucks it in, as if you were a child at a table. ${others.length ? `"${crew[others[0]].first} says that it has character. I've been to look at it from ${crew[others[0]].first}'s side. It hasn't."` : `"I've been looking at it for a month. I kept thinking that somebody would do something."`}

She goes round the back first. It's quiet. You can hear the scissors, and the drip in the corner, and a good deal of breathing through the nose.

"I've never cut a thing that wasn't an emergency," says Lena. "There's no blood. I don't know where to look."

Then she comes round to the front, and to do the front she has to stand very close. Her arm is against your cheek. She has her tongue between her teeth. There's a hair on her eyelashes, and it's one of yours.

"You're holding your breath," says Lena.

You tell her that she is, too.`;
    },
    choices: [
      { text: "Keep looking at her.", next: "lives_back", flag: { date_lena: "looked" }, affinity: { lena: 6 },
        reply: [{ who: "lena", text: `The scissors stop. "That isn't helping my hands," says Lena. She doesn't tell you to look anywhere else. It's some time before she starts again, and after that nothing that she does to the front of your hair could be called level.` }] },
      { text: "\"Now you. Sit down.\"", next: "lives_back", flag: { date_lena: "swapped" }, trust: { lena: 6 },
        reply: [{ who: "lena", text: `She sits down. She does it slowly, as though the chair might be a trick. "An inch," says Lena. "I'll know if it's two." You lift her hair up off the back of her neck, and there are freckles there that nobody has ever told her about. You tell her. You do an inch, and it takes you most of an hour.` }] },
      { text: "\"How does it look?\"", next: "lives_back", flag: { date_lena: "dreadful" }, trust: { lena: 3 }, affinity: { lena: 3 },
        reply: [{ who: "lena", text: `Lena steps back and gives it her full attention. "It's dreadful," she says. "It's much worse. I've taken a bit out of the side." She walks right round you. She's delighted. "Leave it, though," says Lena. "I'd like to be able to see you across a room and know that it was me."` }] }
    ]
  },

  // ─── Mira: the sky over her back step ───
  // PRE: romance.mira, Mira living | WRITES: date_mira by choice | DEATH: none | IMAGE: images/date_mira.jpg
  date_mira: {
    image: "images/date_mira.jpg",
    onEnter: () => dateEnter("mira"),
    text: `"Shut the hatch," says Mira. "It needs to be dark. Mind the crate."

It's the aft store. You can't see your own hand. You can hear her moving about, and something heavy being put down, and then a switch.

There are stars on everything.

They're on the walls, and the pipes, and the ceiling. They're all over the front of your jacket. There's an old filter drum standing on the crate, with a bulb inside it, and it's full of little holes.

"Three hundred and six," says Mira. "It's the sky over our back step. I was nine. It was the eleventh of August, at twenty to ten at night. I had the chart, and I had a drill." One corner of the sky goes out, and comes back. "That isn't a fault. There's a bad connection on the bulb. I put it in, so that they'd twinkle."

She has turned to look at you, and not at it. There's a star on her cheek.

"That one's wrong," she says, and she points past your shoulder. "It isn't on the chart. The drill slipped. I was thinking about you." She frowns at it. "I could fill it. I haven't. I thought that it was accurate, in a way."`,
    choices: [
      { text: "\"Leave it in. Give it a number.\"", next: "lives_back", flag: { date_mira: "left_in" }, trust: { mira: 6 },
        reply: [{ who: "mira", text: `"Three hundred and seven," says Mira. She says it to see how it sounds. She finds a pencil, and she writes it on the drum, next to the hole, very small, and then she goes round in the dark until she has found where it falls on the wall. "It's the brightest," she says. "I'd used the wrong bit."` }] },
      { text: "\"You've got one on your face.\"", next: "lives_back", flag: { date_mira: "capella" }, affinity: { mira: 6 },
        reply: [{ who: "mira", text: `"Which?" says Mira. She wants to go and look it up. You tell her to stand still, and you kiss it. She thinks. "By the angle, that's Capella," she says. She moves her head a little to one side, until there's one on her mouth. "I don't know what this one is," says Mira. "You'd have to check."` }] },
      { text: "\"Show me the way home from there.\"", next: "lives_back", flag: { date_mira: "home" }, trust: { mira: 3 }, affinity: { mira: 4 },
        reply: [{ who: "mira", text: `She takes your finger and puts it on the wall. "This is the step," says Mira. "You go along the Plough, and down. That's the gate. That's where the dog was." Her hand's over yours the whole way. When you get to the end of the wall she doesn't take it off. "We go round again from here," she says.` }] }
    ]
  },

  // ─── Amara: something tall enough ───
  // PRE: romance.amara, Amara living | WRITES: date_amara by choice | DEATH: none | IMAGE: images/date_amara.jpg
  date_amara: {
    image: "images/date_amara.jpg",
    onEnter: () => dateEnter("amara"),
    text: `"I've been looking for somewhere tall," says Amara. "You'd never think that it'd be so hard, in a thing this size."

It's the old cargo well. It goes straight up through three decks, and there isn't anything in it any more. Now there are two long gray straps hanging down out of the dark, with a piece of deck grating across the end of them.

"There was one at the bottom of our field," says Amara. "It went out over the water. My brother used to push. He'd say that he wouldn't let go, and then he'd let go." She's sitting on the grating, in her socks. She has the key out over her top. "I was sick on him once. He told everybody. He was so proud."

She walks herself back as far as the straps will let her, right up on her toes, and she picks up her feet.

She goes a long way up. She's laughing before she gets there. Her hair goes out behind her, and then it goes out in front, and then she comes down out of the dark at you with both feet, and she isn't where you thought she'd be. She's a whole step to the left.

"It's the ship!" says Amara, on her way past. "The ship goes round, love! It never comes back to where it left! Isn't that the most terrible thing you ever saw in your life?"`,
    choices: [
      { text: "Get on. There's room for two, just about.", next: "lives_back", flag: { date_amara: "two_up" }, affinity: { amara: 6 },
        reply: [{ who: "amara", text: `There isn't. You do it standing up, with your feet on either side of her. The straps groan, and up at the top there's a second where neither of you weighs anything at all. She has hold of both your ankles. "There," says Amara. "That. That's what he used to let go for."` }] },
      { text: "Get behind her, and push.", next: "lives_back", flag: { date_amara: "higher" }, trust: { amara: 3 }, affinity: { amara: 3 },
        reply: [{ who: "amara", text: `"Higher," says Amara. "Higher! Is that all you've got?" You put your back into it. She goes up out of sight, and there's a yell, and she comes back down with something held against her chest. It's the dead bulb from the top of the well. Nobody has been able to reach it since the launch. "Maintenance," says Amara. "Put it on the board."` }] },
      { text: "Take one step to the left, and catch her.", next: "lives_back", flag: { date_amara: "caught" }, trust: { amara: 6 },
        reply: [{ who: "amara", text: `She comes down straight into you. You both go back into the wall, and you don't let go. "You moved," says Amara, when she has some breath. She's holding on to your ears. "Nobody ever moves. They stand there where I was, with their arms out, the poor eejits." She looks at you for a while. "Again," she says.` }] }
    ]
  },

  // ─── Sela: a shape that isn't a circle ───
  // PRE: romance.sela, Sela living | WRITES: date_sela by choice | DEATH: none | IMAGE: images/date_sela.jpg
  date_sela: {
    image: "images/date_sela.jpg",
    onEnter: () => dateEnter("sela"),
    text: `"I have only ever done circles," says Sela. "I would like to learn another shape. I have chosen you."

She sits you down on the end of a bunk. She sits on the deck across from you, with a board against her knees, and she has a stick of charcoal. She looks at you, and she draws a line. She looks at you again.

You ask her if you can talk.

"You may," says Sela. "I will not hear it."

It goes on for an hour. Nobody has ever looked at you for an hour. She does it the way that other people read. At first you don't know what to do with your face, and then you forget that you've got it on. There's charcoal on her chin. Now and then she rubs something out, very hard, and she looks cross, and then she looks up and she isn't cross.

"It is finished," she says. "It is not finished. You had better see it."

She turns the board round. It's you. It's how you sit, and it's your bad shoulder, and it's your left boot with the lace that you broke. She has got your hands so well that you look down at them.

There isn't any face. There's a gray place where a face has been.

"I did it five times," says Sela. "It was a good face, each time. But it was only ever the one that you had a minute ago."`,
    choices: [
      { text: "\"Leave it like that. I like it.\"", next: "lives_back", flag: { date_sela: "faceless" }, trust: { sela: 6 },
        reply: [{ who: "sela", text: `Sela looks at the gray place. "Then it is not that I could not do it," she says. "It is that I have not finished looking." She writes that on the back, with the date. She underlines NOT. "I shall need you again on Thursday," she says, "and I expect for some time after that."` }] },
      { text: "\"Give me the charcoal. It's your turn.\"", next: "lives_back", flag: { date_sela: "turned" }, affinity: { sela: 6 },
        reply: [{ who: "sela", text: `She sits very straight for you, with her hands on her knees. You do your best. She comes round to see it, and she's quiet for a long time. "It is a potato," says Sela. You say that it's a very beautiful one. "It has my hair," she says. She starts to laugh, and she has to hold on to the bunk. You've never seen her have to hold on to anything.` }] },
      { text: "\"What was it, a minute ago?\"", next: "lives_back", flag: { date_sela: "minute" }, affinity: { sela: 4 }, trust: { sela: 3 },
        reply: [{ who: "sela", text: `"I will show you," says Sela. She gets up on her knees, and she puts a thumb on each of your eyebrows, and she moves them. Then she does the corners of your mouth. She sits back to look. "That was it," she says. It's gone again already. You can feel it going. "That one is new," says Sela.` }] }
    ]
  },

  // ─── Vess: the one good film ───
  // PRE: romance.vess, Vess living | WRITES: date_vess by choice | DEATH: none | IMAGE: images/date_vess.jpg
  date_vess: {
    image: "images/date_vess.jpg",
    onEnter: () => dateEnter("vess"),
    text: `Something hits your hatch. It's something small. Then there's another one, and then there are about six at once, and somebody says "Sorry," a long way down.

You open it and look over the edge. You're at the top of the ladder here, a full deck up. There are washers all over the sill. Vess is at the bottom, in the light, with her arm back and her other hand full.

"Hold your position," says Vess.

She puts the rest of them in her pocket, and she climbs. She jingles. She stops when her face is just below yours.

"We had one good film, on Dawnbreak," says Vess. She hasn't any breath, and she won't wait for it. "I've seen it two hundred times. There's somebody at a window. There's somebody down below, and he throws stones at it. We don't have any stones. Then he goes up the wall. There's a plant on it. We don't have the plant. And then he gets to the top, and he's there, and they look at each other."

She looks at you.

"What happens then?" you ask her.

"I don't know," says Vess. "The sound went, after that part. They talk for four minutes. I never found out what they said." She has one last washer between her finger and her thumb, and she's holding it up as if you might want it. "I thought that you'd know."`,
    choices: [
      { text: "Make up the words. Do both of the voices.", next: "lives_back", flag: { date_vess: "dubbed" }, affinity: { vess: 6 },
        reply: [{ who: "vess", text: `You do him, and then you do her. He has come about the plant, you decide. He says that it wants watering. Vess gets the idea at once, and she takes over the one at the window. She's very good. "I can't come down," says Vess. "I've only got one boot." You both have to hold on to the ladder. "That's better than what I had," she says.` }] },
      { text: "\"What did you think they said?\"", next: "lives_back", flag: { date_vess: "weather" }, trust: { vess: 6 },
        reply: [{ who: "vess", text: `She goes pink. "I used to do it out loud," says Vess. "Somebody had to. I did the weather. I did what there'd be for breakfast. I asked if he was cold, and he said that he wasn't, now." She turns the washer over. "I didn't know what people said. I put in all the things that I'd have liked to be asked." You ask her whether she's cold. She has to look away. "Not now," says Vess.` }] },
      { text: "Don't say anything. Look at her for four minutes.", next: "lives_back", flag: { date_vess: "four_minutes" }, trust: { vess: 3 }, affinity: { vess: 4 },
        reply: [{ who: "vess", text: `Her eyes go all over your face, and then they stop. The ladder ticks. Neither of you is any good at it, to begin with. "Four minutes," says Vess, at the end, and it's hardly a voice at all. She gives you the washer. "I thought that they must have been saying something," she says. "I've been wrong about that film for years."` }] }
    ]
  },

  // ─── All of them: the bunk is too narrow ───
  // PRE: two partners or more, living | WRITES: bunks by choice | DEATH: none | IMAGE: images/the_bunks.jpg (people-free)
  the_bunks: {
    image: "images/the_bunks.jpg",
    onEnter: () => { if (bunksPartners().length < 2) return "lives_back"; },
    text: () => {
      const all = bunksPartners(), names = whatRemainsJoinNames(all), host = all.find(who => who !== "mira"); // Mira's under it
      let t = `Your bunk has gone. There's something else where it was.

It's bunks, side by side, tied together with about forty meters of orange cargo strap. There are five pillows on it, and no two of them match. One corner is standing on a pile of deck plates. It fills the whole room, so everybody who's in here has had to get on it.

That's ${names}. They ${all.length === 2 ? "both" : "all"} look at you.

"We had a meeting about you," says ${host ? crew[host].first : "somebody"}. "You ${host === "sela" ? "were not" : "weren't"} invited."\n\n`;
      t += all.map(who => ({
        lena: `Lena is lying on it with her boots off, to see. "It turns out that we agree about hardly anything," she says. "We agree about your bunk. I've had patients come off stretchers wider than that."`,
        mira: `Mira is underneath. You can hear a ratchet. "It's rated for six," she says. "I don't have plans for six. I like a margin."`,
        amara: `"I said that you'd be worn to a thread, going up and down that corridor in your socks," says Amara. She's thumping a pillow. "It was only the kind thing to do."`,
        sela: `"I have Thursday," says Sela. "It was my first choice. I would like it to be known that nobody gave it to me."`,
        vess: `Vess has put a strip of tape on the hatch frame, at the height of your head, because you'll be coming in the dark. "I've never been in a room with this many people who weren't an emergency," she says. "I'd like to stay, if that's all right."`
      })[who]).join("\n\n");
      return `${t}\n\nThen nobody says anything, and it's your turn.`;
    },
    get choices() {
      const all = bunksPartners(), to = (key, n) => ({ [key]: Object.fromEntries(all.map(who => [who, n])) });
      return [
        { text: "Take off your boots, and get in the middle.", next: "lives_back", flag: { bunks: "in" }, ...to("affinity", 3),
          reply: [`It creaks from one end to the other, and it holds. Somebody's elbow is in your ribs, and somebody's cold feet are on your shins, and they aren't the same somebody. There's an argument about the blanket. It goes on over the top of you, in whispers, until long after the lights go down. You've no idea who wins.`] },
        { text: "\"Does anybody mind? Really?\"", next: "lives_back", flag: { bunks: "asked" }, ...to("trust", 3),
          reply: [...all.map(who => ({ who, text: {
            lena: `"Sometimes," says Lena. "About ten minutes at a time. Then I remember what my calendar looks like, and I'd rather have the company."`,
            mira: `"I've measured it," says Mira. "It's there. It goes down when I'm told things, and it goes up when I have to work them out. So tell me things."`,
            amara: `"I do, of course," says Amara. "I mind the washing-up as well, and I've never once wished there was nobody to eat with."`,
            sela: `"I minded on Tuesday," says Sela. "I said so, and I was given some tea. I had not known that you could do that with it."`,
            vess: `"I had six years of nobody," says Vess. "I'd need to look up how you have too many."`
          }[who] })), `Nobody gets up off the bed. You take that as the rest of the answer.`] },
        { text: "\"A night each, and one for sleeping.\"", next: "lives_back", flag: { bunks: "rota" }, ...to("trust", 2),
          reply: [`It turns out that they already have a list. It's on the back of the door. The one for sleeping is underlined twice, and somebody has put next to it, WE ALL AGREED ON THIS ONE FIRST.`] }
      ];
    }
  },

  // ─── Lena and Elias, and you ───
  // PRE: Lena and Elias are together, both living, and she hasn't been with the Commander | WRITES: share_lena by choice
  // DEATH: none | IMAGE: REUSE images/lena.jpg
  share_lena: {
    image: "images/lena.jpg",
    onEnter: () => shareEnter("lena"),
    text: `There are three chairs out in medbay. Elias is in one of them. He's sitting as if somebody were about to take out a tooth.

"Sit," says Lena. "It'll take four minutes. I've timed it on him."

You sit.

"I'm with Elias," she says. "That stands. I'm not shopping. But at the end of my shift I put out a second cup, and it isn't his. He's on the doors at that hour, and I know that he is. I've been putting out a cup for you, for weeks, and telling myself that it was for whoever came in." She looks quite annoyed about it. "So it isn't instead of. It's as well. I told him on Sunday."

"I went and walked the doors," says Elias.

"Twice," says Lena.

Elias: Twice. Then I came back. She's got months. I'm not going to stand at a hatch and tell her who comes through it. That's what I'd got ready to say.

He stops. It's a long stop.

Elias: It isn't the main thing. When you've been in here, she sleeps. I count it. I've no quarrel with anything that makes that number go up.

"He has one condition," says Lena.

"You tell me yourself," says Elias. "I don't hear it from the doors."`,
    choices: [
      { text: "\"Yes. And you'll hear it from me.\"", next: "lives_back", flag: { share_lena: "yes" }, affinity: { lena: 5 }, trust: { elias: 5 },
        reply: [{ who: "elias", text: `"Good," says Elias. He gets up, and he puts his chair back against the wall, dead straight. "I'm on until six, Thursdays," he says. It takes you a moment to see that he's being helpful.` }, { who: "lena", text: `"That's the most romantic thing I've ever heard him say," says Lena.` }] },
      { text: "\"What do you want, Elias? Not what you'll put up with.\"", next: "lives_back", flag: { share_lena: "yes" }, trust: { elias: 8, lena: 3 },
        reply: [{ who: "elias", text: `"I asked myself that. It was the second time round," says Elias. "I haven't had the practice." He thinks. "I want her to have what she wants. And I want to be there when she's got it. That's two things. That's as far as I got." You tell him that it's pretty far. "Then yes," says Elias.` }] },
      { text: "\"No. But I'm glad that you both asked me.\"", next: "lives_back", flag: { share_lena: "no" }, trust: { lena: 3, elias: 3 },
        reply: [{ who: "lena", text: `"That's clean," says Lena. "I can work with clean." She pours you the second cup, all the same. Elias has started breathing again. "I'd have stood by it," he says. You tell him that you know he would.` }] }
    ]
  },

  // ─── Mira and Jiro, and you ───
  // PRE: Mira and Jiro are together, both living, and she hasn't been with the Commander | WRITES: share_mira by choice
  // DEATH: none | IMAGE: REUSE images/arc_future_3.jpg (Mira and Jiro at a console)
  share_mira: {
    image: "images/arc_future_3.jpg",
    onEnter: () => shareEnter("mira"),
    text: `There are three logs on the bench in navigation, and the third one has your name on it.

"We've found another error," says Mira. "It isn't in the clocks. It's mine."

"She reported it to me at ten past two," says Jiro. "She asked me if I could confirm it."

"I'm with Jiro," says Mira. "I've checked that, and it's good. When he's here, I count better. When you come into engineering, I lose count." She turns a page, and it's all figures. "I thought that one of the two had to be wrong. I looked for the fault for six days. There isn't one. They're two readings. They don't even come off the same instrument."

She looks at you, for four seconds, to see how you're taking it. She's holding on to the edge of the bench.

"I looked for whether I minded," says Jiro. "I found some. It's small, and it isn't growing." He squares up his pencil with the edge of the log. "You can't get a fix from one star. It gives you a line, and you could be anywhere on it. It takes two. I thought that I'd mention that. I've no opinion."

"He has one," says Mira.

"I have one," says Jiro. "It's yes."`,
    choices: [
      { text: "\"Put my name on it.\"", next: "lives_back", flag: { share_mira: "yes" }, affinity: { mira: 6 }, trust: { jiro: 3 },
        reply: [{ who: "mira", text: `"It's on it," says Mira. She turns the log round. It's you, in her square capitals, and there's a letter missing at the end. "I left the last one off," she says, "in case you said no." She puts it in. Her hand isn't quite steady, and she looks at it with interest.` }] },
      { text: "\"What would you need from me, Jiro?\"", next: "lives_back", flag: { share_mira: "yes" }, trust: { jiro: 8, mira: 3 },
        reply: [{ who: "jiro", text: `"The time," says Jiro. "When she's with you, I'd like to be told when to expect her. I don't need the reason. I've done a long stretch of not knowing when anybody was coming." Mira has already ruled a column for it. She'd left a space.` }] },
      { text: "\"No. Two's a good number for a fix.\"", next: "lives_back", flag: { share_mira: "no" }, trust: { mira: 3, jiro: 3 },
        reply: [{ who: "mira", text: `"Understood," says Mira. She rules a line under it, and it's very straight. "It's still a correct reading. I'll just stop taking it."` }, { who: "jiro", text: `Jiro pushes the third stool in under the bench. He thinks, and then he pulls it out again. "You can still sit here," he says.` }] }
    ]
  },

  // ─── Sela and Vess, and you ───
  // PRE: Sela and Vess are together, both living, and Sela hasn't been with the Commander | WRITES: share_sela by choice
  // DEATH: none | IMAGE: REUSE images/vess.jpg
  share_sela: {
    image: "images/vess.jpg",
    onEnter: () => shareEnter("sela"),
    text: `Vess has brought you a form. She has put a chair out for you first, so there must have been a discussion.

AMENDMENT TO REQUEST, PERSONNEL.
Item one: Vess and Sela, to hold hands. As before. This item stands.
Item two: Sela would also like to hold hands with the Commander.
Risk to ship: assessed. None found.
Objections: none.
Objections, second look: one. See attached.

"The attached is mine," says Vess. "It says that I was jealous on Tuesday, from about four until supper. I was advised to put it in."

"I advised it," says Sela. She's standing next to her with her hands folded. "There is a second person aboard whose step I know. I did not go looking for it. I was painting, and I heard you go by, and I found that I had stopped. I told Vess within the hour. I did not want her to hear it from the corridor."

"I asked her if I'd done something wrong," says Vess. "She said that I hadn't. I asked for it in writing."

She holds up the writing.`,
    get choices() {
      return [
        { text: "Sign the amendment.", next: "lives_back", flag: { share_sela: "yes" }, affinity: { sela: 6 }, trust: { vess: 4 },
          reply: [{ who: "vess", text: `Vess has a stamp ready, and she has inked it. Nobody knows where she got a stamp. "It's approved," she tells Sela. "I know," says Sela. "I am standing here." She has gone a slow, even red. She shakes your hand, and then she forgets to give it back.` }] },
        { text: "\"And Tuesday, Vess? What do we do about Tuesdays?\"", next: "lives_back", flag: { share_sela: "yes" }, trust: { vess: 8, sela: 3 },
          reply: [{ who: "vess", text: `"I've read up on it," says Vess. "You tell the other two. Then somebody makes tea. It doesn't say why that works." Sela has already got up. "I will make it," she says. Vess watches her go down the corridor, and then she looks at you. "It's gone down a bit," she says, surprised. "I only had to say."` }] },
        ...(hasMark("vess", "declined") && !state.romance.vess ? [{ text: "\"I said no to you once, Vess. I'd like to ask you again.\"", next: "share_vess", flag: { share_sela: "yes" }, affinity: { sela: 4 } }] : []),
        { text: "\"No. But I'll sign item one again.\"", next: "lives_back", flag: { share_sela: "no" }, trust: { sela: 3, vess: 3 },
          reply: [{ who: "sela", text: `"Thank you for saying it quickly," says Sela. "I would have waited for a long time, and I would have been very polite." Vess has turned the form over. There's a box on the back for this. It says NOTED, WITH THANKS.` }] }
      ];
    }
  },

  // PRE: you turned Vess down when she came aboard, and you've asked her again, with Sela there | WRITES: romance.vess on entry
  // DEATH: none | IMAGE: REUSE images/vess.jpg
  share_vess: {
    image: "images/vess.jpg",
    onEnter: () => {
      if (!isAlive("vess") || !isAlive("sela")) return "lives_back";
      state.romance.vess = true;
    },
    text: `Vess doesn't say anything for the whole of an interval. You can see her wait it out.

"Say again?" says Vess.

You say it again. She'd come in off six years of nobody, you tell her, and the first thing that she did was to make you an offer. You hadn't known what to do with it. You'd know now.

"I'd filed that," says Vess. "I'd put it under CLOSED." She has gone pink to the ears. She turns round to Sela, and she doesn't seem to know what she's going to ask.

"I would like it," says Sela. "I had wondered why the two of you were always so careful about the salt."

"It'd be the same terms," says Vess, to you. "I say when, and I say if." There's a half beat. "It's a yes. I'd forgotten to say that part."`,
    choices: [
      { text: "\"They're good terms.\"", next: "lives_back", trust: { vess: 6 },
        reply: [{ who: "vess", text: `"I thought so," says Vess. She takes the form back, and she writes in an item three. She holds it up for you both to see. She has spelled everything correctly, and it's upside down.` }] },
      { text: "\"Take as long as you like.\"", next: "lives_back", affinity: { vess: 6 },
        reply: [{ who: "vess", text: `"I've had long," says Vess. She thinks about it. "I'd like medium," she says. Sela puts a hand over her own mouth. It's a moment before you see that she's laughing.` }] }
    ]
  }
});
