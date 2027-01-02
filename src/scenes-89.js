// Sunsplitter — scenes-89.js
// SUN-ROMANCES-01 (L-050): what goes on between the private hours. One partner a run, and a different thing with each of them.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: close_lena, close_mira, close_amara, close_sela, close_vess, and close_<name>_late for each
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-81.js.
//   close_<name>        before act3_vault_face, vess_signal or a call; for Vess, who comes aboard later, before a call
//   close_<name>_late   on a late watch, once the air or the heat has been answered
// LENGTH: these take the place of one of the run's two late crew stories (closeTakes), so no run gets longer. The quarrel
//   between them (src/scenes-126.js) takes the place of the other.
// PRECONDITIONS: a romance recorded this run, and its partner living. With more than one, closeWho picks.
// STATE WRITES: flags close (whose it is), close_told (what debt_notice has said), close_for (the crew story it stands in for), close_did, close_end; affinity and trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: the partner is the cast of both moments; anyone else is read from isAlive.
// CANON: no private hour is shown, changed or added here. A promise broken to a partner is answered in the late moment.
// IMAGE: REUSE lena.jpg, offshift_lena.jpg, mira.jpg, quiet_mira.jpg, hydroponics.jpg, amara.jpg, sela.jpg, quiet_sela.jpg, corridor_pressure_4.jpg, vess.jpg.
//   Wanted: a floor plan drawn on a seed packet and pinned to a rack; Vess on the far side of a hatch window, with her
//   back to it and a headset on.
// ═════════════════════════════════════════════════════════════════

const CLOSE_PARTNERS = ["lena", "mira", "amara", "sela", "vess"];
const CLOSE_NOTHING_LOST = ["request", "half", "noise", "bearing", "phrases", "minutes", "ifme"];

// Whose story it is: the one already begun, or the partner who came back a second time, or the one who trusts you most.
function closeWho() {
  if (state.flags.close) return state.flags.close;
  const weight = who => (state.pursuit[who] ? 1000 : 0) + (state.flags.almost === who && state.flags.almost_end !== "friend" ? 200 : 0) + (state.trust[who] || 0);
  return CLOSE_PARTNERS.filter(who => state.romance[who] && isAlive(who) && !closeCold(who)).sort((a, b) => weight(b) - weight(a))[0] || null;
}
// The late crew story that gives up its place: one that this romance has already shut, or one that no deadly order turns on.
function closeTakes() {
  if (state.flags.close_for) return state.flags.close_for;
  if (state.flags.close || !closeWho()) return null;
  const waiting = livesLate().filter(key => !livesShut(key) && !state.flags[key]);
  return CLOSE_NOTHING_LOST.find(key => waiting.includes(key)) || waiting[0] || null;
}
function closeOthers(who) { return CLOSE_PARTNERS.filter(key => key !== who && state.romance[key] && isAlive(key)); }
function closeCold(who) { return state.promises[who] === "broken"; }
// The one whose story this is remembers the late crisis. The others' last moments can come at any time, so they don't name it (arcGuest, src/scenes-128.js).
function closeCrisis() { return state.crisisPath === "breath" ? "the air" : "the heat"; }
function closeFirst(...keys) { return keys.find(isAlive) || null; }

for (const who of CLOSE_PARTNERS) {
  LIVES_BEATS[`close_${who}`] = { cast: [who], due: id => [...(who === "vess" ? [] : ["act3_vault_face", "vess_signal"]), ...CALL_SCENES].includes(id) &&
    !state.flags.close && !!state.romance[who] && closeWho() === who };
  LIVES_BEATS[`close_${who}_late`] = { cast: [who], due: id => LATE_WATCH.includes(id) && state.flags.close === who && !!state.flags.close_did &&
    !state.flags.close_end && !!(state.flags.breath_answer || state.flags.custody_answer) || LATE_WATCH.includes(id) && closeColdDue(who) };
}
// SUN-ROMANCE-ARCS-01: a promise broken to her before the two of you had begun on anything. Nothing else of hers ever plays after that, so
// the cold moment comes by itself once the crisis is over, and it says what was broken. Only if nobody else's story is running.
function closeColdDue(who) {
  const f = state.flags;
  return who !== "vess" && !!state.romance[who] && isAlive(who) && closeCold(who) && !arcOf(who).close_did && !arcOf(who).close_end &&
    !!(f.breath_answer || f.custody_answer) && (f.close ? f.close === who : !closeWho());
}
function closeLateEnter(who) {
  const out = quarrelEnter(who);
  if (!out && !state.flags.close) state.flags.close = who;
  return out;
}

// act3_crisis_declare: where a partner stands while you decide. It takes the place of the last line there.
function closeDeclareLine() {
  const who = closeWho();
  // SUN-FIRST-DATES-01: and one more, whoever else has a story with you by then.
  const other = CLOSE_PARTNERS.find(key => key !== who && state.romance[key] && isAlive(key) && !closeCold(key) && arcOf(key).close_did);
  return [who, other].filter(key => key && isAlive(key) && !closeCold(key)).map(closeStandLine).join("\n\n");
}
function closeStandLine(who) {
  return {
    lena: `Lena is watching you as well, but not your face. She's counting your breathing.`,
    mira: `Mira has hold of your sleeve, low down, where nobody else would see it. She hasn't noticed that she's doing it.`,
    amara: `Amara has taken two steps away from you, so that nobody can say afterward who you were leaning on.`,
    sela: `Sela has gone to stand with the others. It's so that you'll decide this for all of them, and not for her.`,
    vess: `Vess is six feet away. "Take your time," she says in your ear, on the channel that only the two of you use.`
  }[who];
}

// What Remains: one sentence about the two of you, after the plain fact.
function closeRemainsLine(who) {
  const f = arcOf(who);
  if (f.close_end === "cold") return {
    lena: ` She filled in the last line of your handover sheet, and it wasn't her name.`,
    mira: ` She told you that it had been the bearing. It was the only thing she ever told you that she hadn't measured.`,
    amara: ` She let your side of a house that isn't there any more.`,
    sela: ` There was one argument that she did not wish to have with you.`
  }[who] || "";
  if (!f.close_did) return "";
  return {
    signed: ` She wrote you a handover sheet, for afterward, and left one line of it blank.`,
    hers: ` Her name was on the line for who would sit up with you, until a Thursday that she kept moving.`,
    torn: ` You tore up her plan for who would look after you. She had copies.`,
    away: ` She made you stay away for four nights, to be sure that it was you. It was you.`,
    bearing: ` You told her that it was only the bearing. She kept the old one by her bunk, to compare.`,
    unknown: f.close_end ? ` She stopped filling in the graph. By then she knew why she slept.` : ` She never found out why she slept better. It's the one fault she left open on purpose.`,
    window: ` You had the side by the window, in a house that you never saw.`,
    light: ` You were going to mend the light on her stairs.`,
    none: ` You told her that there wasn't a house. She knew. She'd had the key round her neck.`,
    argued: ` You had your first argument by appointment, at nineteen hundred, and she kept the notes.`,
    owned: ` She once read you three pages about something that you'd already said sorry for.`,
    asked: ` You learned to ask her whether she was cold.`,
    line: ` She told you most of it over the radio, from ten meters away.`,
    knock: ` You walked ten meters and knocked, and she said hello to you over the radio.`,
    backs: ` You sat back to back with a hatch between you, until she didn't need the hatch.`
  }[f.close_did] || "";
}

// reckon_summary, the form: who you have been with, under ANY OTHER BUSINESS.
function closeFormLines() {
  const took = CLOSE_PARTNERS.filter(who => who === "vess" ? vessNight() : state.romance[who]);
  const lines = [];
  if (took.length) {
    const lost = took.filter(who => !isAlive(who)), one = took.length === 1;
    lines.push(`You had sex with ${whatRemainsJoinNames(took)}.`);
    if (one) lines.push(lost.length ? `She's still down under NEXT OF KIN. Nobody has asked you to change it.` : `She's down under NEXT OF KIN.`);
    else lines.push(`NEXT OF KIN is one line, so you've had to write small.${lost.length ? ` You've left ${whatRemainsJoinNames(lost)} on it.` : ``}${bunksFormLine()}`);
  }
  if (state.romance.amara_tomas) lines.push(`You spent a night with Amara and Tomas. ${isAlive("amara") && isAlive("tomas") ? `Under WITNESSED BY, somebody has put "each other."` : `There were three of you, and now it takes some explaining.`}`);
  if (state.romance.vess && !vessNight()) lines.push(`You said yes to Vess.${isAlive("vess") ? ` She has attached her copy.` : ` Her copy is attached.`}`);
  return lines;
}

// debt_notice, the morning after: what each of them does about it, and about the others. `others` is a list of first names, or "".
function closeMorningLine(who, others) {
  if (others) return {
    lena: `"I know about ${others}," says Lena. "People sit on my table and tell me things. I've decided to be very big about it, and I'd like some credit, because it's uphill. Now tell me how the ship is."`,
    mira: `"${others}," says Mira. She keeps both of her hands on the board. "I'm not asking you to stop. I noticed that I minded, so I ran a check on why. Nothing's broken. It turns out that I just mind."`,
    amara: `"I know about ${others}," says Amara. She hands you a bowl. "I'm jealous, love. It's like a stitch. You needn't do anything about it, and I'll not run on it. Eat that."`,
    sela: `"I know about ${others}," says Sela. "I was jealous this morning. It lasted from the galley to the second circle. I thought that you should have the figure."`
  }[who];
  return loveMorning(who) || {
    lena: `Lena has changed your file. Under IN CASE OF EMERGENCY it used to say "none." Now it says "obviously." "It's administrative," she says. "Now tell me how the ship is."`,
    mira: `Mira shows you the log. She has entered the hour as PRIVATE. It wouldn't close until she'd given a reason, so she has given one. It says, "Wanted to."`,
    amara: `Amara tells the whole galley. She does it while she's handing out the bowls, before anybody has had time to whisper. "So now you know," she says, "and you can all go back to looking at your dinners."`,
    sela: `Sela stands next to you for the vault count. She's closer than she was yesterday, by about the width of a hand. "I have thought about where to stand," she says. "It is here."`
  }[who];
}
// The corridor's later evenings (SUN-ONE-EVENING-01), where a second partner nearly always comes from. Tonight's says what she
// says after a first night, and whoever was there before her has something to say about tonight's.
function closeTonight() {
  const who = state.flags.evening_with;
  return state.flags.evening && CLOSE_PARTNERS.includes(who) && state.romance[who] && !state.pursuit[who] && isAlive(who) ? who : null;
}
function closeSecond() { return !!closeTonight() && [1, 2].includes(closeOthers(closeTonight()).filter(who => who !== "vess").length) || !!closeRecordLine(); }
// Everything that debt_notice has to say about them on this visit, as [key, line].
function closeNotices() {
  const lines = [], add = (key, line) => { if (line) lines.push([key, line]); };
  if (rescueSettled("tomas")) {
    const tonight = closeTonight();
    if (tonight) {
      const before = closeOthers(tonight).filter(who => who !== "vess" && !closeCold(who)).slice(0, 2);
      add(`${tonight}1`, closeMorningLine(tonight, ""));
      if (before.length === 2) add("pair", closePairLine(...before));
      else for (const who of before) add(`${who}2`, closeMorningLine(who, crew[tonight].first));
    } else if (state.flags.evening) add("record", closeRecordLine());
  } else {
    const all = CLOSE_PARTNERS.filter(who => who !== "vess" && state.romance[who] && isAlive(who));
    for (const who of all) {
      const others = all.filter(key => key !== who);
      add(who + (others.length ? 2 : 1), closeMorningLine(who, whatRemainsJoinNames(others)));
    }
    add("record", closeRecordLine());
    add("declined", closeDeclinedLine());
  }
  if (state.romance.vess && isAlive("vess")) add("vess", closeVessLine());
  if (state.romance.amara_tomas && isAlive("amara") && isAlive("tomas")) add("three", closeThreeLine());
  return lines;
}
// A line is said once a run. close_told is what the visits before this one said, then "/", then what this one says, so that
// Continue shows the same screen again.
function closeTell() {
  const keys = closeNotices().map(([key]) => key);
  if (keys.length) state.flags.close_told = `${String(state.flags.close_told || "").split(/[/-]/).filter(Boolean).join("-")}/${keys.join("-")}`;
}
function closeSaid() {
  const before = String(state.flags.close_told || "").split("/")[0].split("-");
  return closeNotices().filter(([key]) => !before.includes(key)).map(([, line]) => line);
}
// With a third partner, the two who were there before her have found each other.
function closePairLine(a, b) {
  return `${crew[a].first} and ${crew[b].first} are at the same end of the table. They're talking about you, and they don't stop when you come in.\n\n${{
    lena: `"Grinds their teeth," says Lena. "All night. I've put it in the file."`,
    mira: `"They count in their sleep," says Mira. "They skip fourteen."`,
    amara: `"Feet like two fish," says Amara. "I've said it to their face."`
  }[a]}\n\n${{
    mira: `"I have a figure for that," says Mira, and she gives it.`,
    amara: `"Isn't it terrible," says Amara. She's having a lovely time.`,
    sela: `"I had thought that it was only with me," says Sela.`
  }[b]}\n\nThen they both look at you, and they move up, so that there's somewhere to sit.`;
}
// Mira's price for a second night (pursuit_mira) was the recording, on the board, for everybody. Somebody has to have played it.
function closeRecordLine() {
  const f = state.flags;
  if (f.pursuit_mira_cost !== "disclosed" || !isAlive("mira") || f.evening && f.evening_with !== "mira") return "";
  const heard = [isAlive("elias") && `"Elias played the part about the vault, and stopped it there, and signed for where he'd stopped," she says.`, isAlive("amara") && `"Amara didn't stop."`].filter(Boolean).join(" ");
  return `The recording is on the status board, where you said it could go. Mira has the log of who has opened it. ${heard || `"Nobody has," she says. "I've checked more often than I'd like."`}`;
}
function closeVessLine() {
  return state.flags.vess_intimate ? `Vess says good morning to you over the ship's channel. She's standing next to you.`
    : `Vess passes you the salt before you've looked for it. She has been watching to see when you'd want it.`;
}
function closeThreeLine() {
  return `Tomas hands you your bowl, and he can't look at you. Then Amara says something behind him, and he laughs so much that he has to put the ladle down.`;
}
// The same morning, from somebody you turned down.
function closeDeclinedLine() {
  const who = ["mira", "sela", "amara", "lena"].find(key => isAlive(key) && hasMark(key, "declined") && !state.romance[key] && !(key === "amara" && state.romance.amara_tomas));
  return who ? {
    lena: `Lena does your blood pressure without being asked. She's exactly as she always was. The cuff is on a bit tight.`,
    mira: `Mira brings you the wiring report. She's on time, and she stands just as far away as she always did. You think that she may have measured it.`,
    amara: `Amara keeps you the heel of the bread, the same as ever. "I said that we'd be all right," she says. "I'm being all right. Eat that."`,
    sela: `Sela says good morning to you first. She says it from some way off, so that you'll both have got it over with by the time you meet.`
  }[who] : "";
}

// First moment: takes the late story's place, and says whose this is.
function closeEnter(who) {
  if (!isAlive(who)) return "lives_back";
  arcOpen(who); // SUN-FIRST-DATES-01: another partner's story, while the first one's waits
  if (!state.flags.close) {
    const gives = closeTakes(), second = quarrelTakes(); // SUN-BEING-A-COUPLE-01, src/scenes-126.js
    state.flags.close = who;
    if (gives) state.flags.close_for = gives;
    if (second) state.flags.quarrel_for = second;
  }
}

registerScenes({

  // ─── Lena: how long, and who after ───
  // PRE: romance.lena, Lena living | WRITES: close, close_for on entry; close_did by choice | DEATH: none
  // IMAGE: REUSE images/lena.jpg
  close_lena: {
    image: "images/lena.jpg",
    onEnter: () => closeEnter("lena"),
    text: () => {
      const others = closeOthers("lena"), eat = closeFirst("tomas", "amara", "mira", "sela"), wrong = closeFirst("elias", "mira", "amara", "jiro", "vess"), rest = livesOthers("lena");
      let t = `Lena takes her pills at eighteen minutes past. She has put out a second chair for it. There's a clipboard on the chair, so you have to pick it up to sit down.

HANDOVER, it says. Under PATIENT, she has put your name.

"I do one for everybody I'm not going to be able to finish," says Lena. "Don't make a face. Read it."

It's how to look after you, in block capitals. MAKE THEM EAT${eat ? ` has ${crew[eat].first} next to it` : ` has a question mark next to it`}. SAY SO WHEN THEY'RE WRONG${wrong ? ` has ${crew[wrong].first}` : ` has ${eat ? "a question mark" : "another"}`}. The last line is SIT UP WITH THEM, and `;
      t += others.length
        ? `it used to say ${crew[others[0]].first}. You can still read it.

"She'd be good at it," says Lena. "That's why I crossed it out."`
        : !rest.length ? `it's blank.

"I'd nobody left to write in," says Lena. "I did look."`
        : rest.length === 1 ? `it used to say ${crew[rest[0]].first}. You can still read it.

"${crew[rest[0]].first} would have been good at it," says Lena. "It turns out that I mind."`
        : rest.length === 2 ? `there have been two names on it, and she has crossed out both.

"They'd both have been good at it," says Lena. "It turns out that I mind."`
        : `there have been three names on it, and she has crossed out all three.

"They'd each have been good at it," says Lena. "It turns out that I mind."`;
      return t + ` She swallows the second pill without any water. "It's very unprofessional. I'd be obliged if you'd just sign the thing."`;
    },
    choices: [
      { text: "Sign it. Let her have it settled.", next: "lives_back", flag: { close_did: "signed" }, trust: { lena: 5 },
        reply: [{ who: "lena", text: `You sign it. She looks at the signature for some time, as if it might be somebody else's. "Good," says Lena. "That's one thing off my list." She leaves the last line blank, and she doesn't put the clipboard away.` }] },
      { text: "Write Lena's own name on the last line.", next: "lives_back", flag: { close_did: "hers" }, affinity: { lena: 6 },
        reply: [{ who: "lena", text: `"That isn't a plan," says Lena. "I can do that one until Thursday, at a push." She takes the pen off you and writes it in, after her name: UNTIL THURSDAY. "There. Now it's a plan."` }] },
      { text: "Tear it up.", next: "lives_back", flag: { close_did: "torn" }, affinity: { lena: 4 },
        reply: [{ who: "lena", text: `You tear it across, and then across again. "I've a copy," says Lena. She has three copies. She gives you one of them. "But do that again," she says. "I liked it."` }] }
    ]
  },

  // PRE: close is lena and the crisis has been answered | WRITES: close_end | DEATH: none | IMAGE: REUSE images/offshift_lena.jpg
  close_lena_late: {
    get image() { return closeCold("lena") ? "images/lena.jpg" : "images/offshift_lena.jpg"; },
    onEnter: () => closeLateEnter("lena"),
    text: () => {
      if (closeCold("lena")) return `There's one chair out at eighteen minutes past.

${state.flags.close_did ? `Lena gives you the handover sheet. She has typed it. Every line has ${livesOthers("lena").length ? "a name" : "your own name"} on it now` : `That's when Lena takes her pills. She gives you a typed sheet. HANDOVER, it says, and under PATIENT she has put you. It's for when she's gone. Every line has ${livesOthers("lena").length ? "a name" : "your own name"} on it`}, and SIT UP WITH THEM ${livesOthers("lena").length ? `has WHOEVER IS ON WATCH` : `has been crossed out`}.

"I asked you for one thing," says Lena. "I asked you not to kill anybody to keep me. I'm still here. I look at that bed, and I'm still here." She takes the two pills, one after the other. "I'll treat you. I'll treat you as well as I've ever treated anybody. I'd just rather not be looked at while I take these."`;
      const did = state.flags.close_did, rest = livesOthers("lena").length;
      let t = dateLateLine("lena") + quarrelLateLine("lena") + homeLateLine("lena") + `${arcGuest() ? `On the worst of the nights` : `While ${closeCrisis()} was bad`}, ${rest ? `Lena put a number on everyone, for who she'd get to first. She told you yours. It was ${rest >= 5 ? "six" : "the last one"}. "I'd like you to know that I didn't cheat," said Lena, and went to see to number one.

Now it's late, and nobody has a number.` : `Lena took your pulse every hour, and then her own. "You're number one," said Lena. "Don't be flattered. It's a short list."

Now it's late, and she has put the bag away.`} You've had your boots off for an hour. She has told you the whole of a very long story about a surgeon and a goat. `;
      t += {
        signed: `The clipboard is on the wall behind her. The last line is still blank.`,
        hers: `The clipboard is on the wall behind her. LENA, it says, UNTIL THURSDAY. That Thursday has been crossed out, and so have the four after it.`,
        torn: `The handover sheet is on the wall behind her, taped back together.${rest ? ` She has taped over most of the names.` : ``}`
      }[did] || ``;
      return t + `

Then you see the clock. It says six minutes to three. She takes her pills at eighteen minutes past two. She has never once been late.

She hasn't noticed.`;
    },
    get choices() {
      if (closeCold("lena")) return [
        { text: "Take the sheet, and turn your chair round.", next: "lives_back", flag: { close_end: "cold" }, trust: { lena: 3 },
          reply: [`You sit facing the wall until she says that you can turn round. She doesn't say it for a while. She doesn't tell you to go, either.`] },
        { text: "Take the sheet, and go.", next: "lives_back", flag: { close_end: "cold" },
          reply: [{ who: "lena", text: `"Eat something," says Lena, when you get to the hatch. It's the first line on the sheet. She's reading it out.` }] }
      ];
      return [
        { text: "Ask her what happened to the goat.", next: "lives_back", flag: { close_end: "quiet" }, affinity: { lena: 6 },
          reply: [{ who: "lena", text: `The goat lived. She's wiping her eyes when she looks up and sees the time, and then she sees that you knew. "Thirty-six minutes," says Lena. She works it out twice. "That's the longest I've been well since the launch."` }] },
        { text: "Tell her what time it is.", next: "lives_back", flag: { close_end: "told" }, trust: { lena: 6 },
          reply: [{ who: "lena", text: `Lena looks at the clock, and then at her watch, in case it's the clock. "I forgot," she says. She sounds as if somebody had picked her pocket. She takes the pills, and then she sits and looks at you. "I forgot that I was ill," says Lena. "Don't let it go to your head."` }] }
      ];
    }
  },

  // ─── Mira: what is causing it ───
  // PRE: romance.mira, Mira living | WRITES: close, close_for on entry; close_did by choice | DEATH: none
  // IMAGE: REUSE images/mira.jpg
  close_mira: {
    image: "images/mira.jpg",
    onEnter: () => closeEnter("mira"),
    text: () => {
      const others = closeOthers("mira");
      return `There's a graph on the inside of Mira's locker door. She has to move a coat to show it to you.

"It's how long I sleep," says Mira. "Every night since the launch." The line goes along the bottom like something that has been run over. Then there's one night where it goes up, and after that it stays up.

"That's the night that you stayed," she says. "It's also the day that I changed the number two bearing. I changed two things at once. It's bad practice. I can't tell which of you it was."

She has clearly been thinking about this for some time.

"I can't take the bearing out. We'd shake to pieces. So I'd need you to stay away. Four nights is the minimum." ${others.length
        ? `She straightens the graph, which is straight. "You'd go to ${crew[others[0]].first}, I expect. It doesn't affect the result. I found that I'd worked out what time you'd get there."`
        : `She straightens the graph, which is straight. "I don't want you to. I've put that in the method. There wasn't a place for it, so I put it at the top."`}`;
    },
    choices: [
      { text: "Four nights. Do it properly.", next: "lives_back", flag: { close_did: "away" }, trust: { mira: 6 },
        reply: [{ who: "mira", text: `"Thank you," says Mira. "Most people would've argued with the sample size." On the second night there's a message from her at ten past four in the morning. It says, NOT PART OF THE EXPERIMENT. HELLO.` }] },
      { text: "\"It was the bearing. It's obviously the bearing.\"", next: "lives_back", flag: { close_did: "bearing" }, affinity: { mira: 5 },
        reply: [{ who: "mira", text: `Mira looks at your face for four seconds. "That was a joke," she says. "I've logged fourteen of yours. I'm beginning to be able to tell from the outside." She puts the coat back over the graph. She's nearly smiling, and it's nothing to do with the bearing.` }] },
      { text: "Stay tonight. She'll have to go without knowing.", next: "lives_back", flag: { close_did: "unknown" }, affinity: { mira: 6 },
        reply: [{ who: "mira", text: `"Then I'll never isolate it," says Mira. You can see her trying that on, like a boot. She uncaps the pen, and writes along the bottom of the graph, CAUSE NOT KNOWN. Then she writes, DO NOT FIX.` }] }
    ]
  },

  // PRE: close is mira and the crisis has been answered | WRITES: close_end | DEATH: none | IMAGE: REUSE images/quiet_mira.jpg
  close_mira_late: {
    image: "images/quiet_mira.jpg",
    onEnter: () => closeLateEnter("mira"),
    text: () => {
      if (closeCold("mira")) return `${state.flags.close_did ? `The graph has gone from the inside of the locker door. There are four small squares of clean paint where the tape was.

"I found the cause," says Mira. She's looking for something in a drawer. "It was the bearing."` : `There are four small squares of clean paint on the inside of Mira's locker door, where some tape was.

"I had a graph there, of how long I sleep," says Mira. She's looking for something in a drawer. "It went up on the night that you stayed. I'd changed a bearing the same day, so I didn't know which of you it was. I've found out. It was the bearing."`}

She doesn't say what the test was. You've never known her not to say what the test was.

"You told me that the living would decide," she says, into the drawer. "Then a machine asked you for our vote, and you gave it away. I'd built a good deal on that figure. So I've gone back to the last one that I can check, and it's the bearing."

She shuts the drawer. There was nothing in it.`;
      const did = state.flags.close_did;
      let t = dateLateLine("mira") + quarrelLateLine("mira") + homeLateLine("mira") + `${arcGuest() ? `Mira called you Commander for days` : `The whole time that ${closeCrisis()} was bad, Mira called you Commander`}, and told you twice${livesOthers("mira").length ? ` in front of everybody` : ``} that you were wrong. She was right once. She has come to find you${arcGuest() ? `` : `, now that it's over`}, with the graph rolled up under her arm.\n\n`;
      t += {
        away: `"There's a hole in it four nights wide," she says. She unrolls it, and there is. "It isn't the bearing." She says it as if she were reporting a crack. "It's you. So if you aren't there, I don't sleep, and if I don't sleep, I make mistakes, and I'm the one who mends the air."`,
        bearing: `"I kept the old bearing," she says. "It's been by my bunk. I've been comparing you." She puts it into your hand. It's cold, and it weighs about as much as a tin of peas. "It isn't the bearing. It's you. So if you aren't there, I don't sleep, and if I don't sleep, I make mistakes, and I'm the one who mends the air."`,
        unknown: `She unrolls it. The line stops, ten days ago. "I forgot to fill it in," she says. "I've never forgotten to fill in anything. So I don't need the graph to know what it is." She looks worried. "If you aren't there, I don't sleep, and if I don't sleep, I make mistakes, and I'm the one who mends the air."`
      }[did] || ``;
      return t + `

She rolls the graph up again, quite tight.

"That's a single point of failure," says Mira. "I don't build those. I've built one."`;
    },
    get choices() {
      if (closeCold("mira")) return [
        { text: "\"All right. It was the bearing.\"", next: "lives_back", flag: { close_end: "cold" }, trust: { mira: 3 },
          reply: [{ who: "mira", text: `"Yes," says Mira. She waits to see if there's any more, and there isn't. "Thank you," she says. She has never thanked anybody for agreeing with her before.` }] },
        { text: "\"What was the test?\"", next: "lives_back", flag: { close_end: "cold" },
          reply: [{ who: "mira", text: `Mira opens her mouth. It's a fair question, and she's never in her life not answered one. "I'd like you to go now," she says.` }] }
      ];
      const spare = closeFirst("elias", "amara", "sela", "jiro", "tomas", "vess", "lena");
      return [
        { text: "\"So have I. There isn't a spare.\"", next: "lives_back", flag: { close_end: "one" }, affinity: { mira: 7 },
          reply: [{ who: "mira", text: `"That's two," says Mira. "They're holding each other up. That's a terrible design." She thinks about it all the way down the corridor. At the hatch she says, "It's how you build an arch, though."` }] },
        { text: "\"Then build a spare. Tell somebody else that you don't sleep.\"", next: "lives_back", flag: { close_end: "spare" }, trust: { mira: 7 },
          reply: [spare ? { who: "mira", text: `She's gone for four minutes. "I've told ${crew[spare].first}," says Mira. She looks like somebody who has been out on the hull without a line. "I was told that everybody knew. Apparently you can hear me sorting washers."`} : { who: "mira", text: `"There isn't anybody else," says Mira. She thinks. Then she goes and tells the drive, out loud, all of it, with her hand on the casing. "That did help," she says. "I'll need to look into that."` }] }
      ];
    }
  },

  // ─── Amara: a house, in front of everybody ───
  // PRE: romance.amara, Amara living | WRITES: close, close_for on entry; close_did by choice | DEATH: none
  // IMAGE: REUSE images/hydroponics.jpg
  close_amara: {
    image: "images/hydroponics.jpg",
    onEnter: () => closeEnter("amara"),
    text: () => {
      const others = closeOthers("amara"), rest = livesOthers("amara");
      let t = `Amara has both hands in the dirt, so she has you hold the key. It's the first time that you've had it in your hand. It's a big, stupid key, for a big, old door.

"Twenty-two stairs," says Amara. "And the light on them never worked, so you'd have broken your neck. You'd have met Mrs. Bankole on the first landing. She'd have had your whole life out of you by the second."

She takes you through it. There's a blue kitchen. There's a tap that you have to talk to.${rest.length > 1 ? ` People keep coming in for their trays, and stopping, and nobody pretends that they aren't listening.` : rest.length ? ` ${crew[rest[0]].first} comes in for a tray, and stops to listen.` : ``}\n\n`;
      if (isAlive("elias")) t += `"How many doors?" says Elias.\n\n"Two, and a roof," says Amara. He nods. He seems to think that it'll do.\n\n`;
      if (isAlive("tomas")) t += `"Did it get the sun?" says Tomas.\n\n"It got nothing else," says Amara.\n\n`;
      t += others.length
        ? `"And where does ${crew[others[0]].first} sleep, in this house?" says Amara. She's smiling, and she'd like to know. "I'm not being awkward, love. There's a box room."\n\n`
        : ``;
      return t + `"The bed's under the window," she says. "I have the left. So what would you do with yourself, in my house?"`;
    },
    get choices() {
      const rest = livesOthers("amara"), first = rest.length ? crew[rest[0]].first : "";
      return [
        { text: "\"I'd want the side by the window.\"", next: "lives_back", flag: { close_did: "window" }, affinity: { amara: 6 },
          reply: [{ who: "amara", text: `"You would not," says Amara. "That's my side." It goes on for ten minutes. She brings up the draft, and her back, and a cat. ${rest.length > 1 ? `By the end there are ${rest.length > 3 ? "four" : rest.length > 2 ? "three" : "two"} people in the doorway, and ${rest.length > 2 ? "two of them are" : "one of them is"} on your side.` : rest.length ? `By the end ${first} is on your side.` : `You don't win.`}` }] },
        { text: "\"I'd mend the light on the stairs.\"", next: "lives_back", flag: { close_did: "light" }, trust: { amara: 6 },
          reply: [{ who: "amara", text: `Amara stops digging. "Eleven years, I lived there," she says. "I'd a brother, and a landlord, and three different fellas say they'd do that." She doesn't say anything else for a bit. She takes the key back with her teeth, because of the dirt.` }] },
        { text: "\"Amara. There isn't a house.\"", next: "lives_back", flag: { close_did: "none" }, trust: { amara: 2 }, affinity: { amara: -4 },
          reply: [{ who: "amara", text: `${rest.length > 1 ? `The people in the doorway find that they have things to do. ` : rest.length ? `${first} takes the tray and goes. ` : ``}"I know there isn't, love," says Amara. "I'd the key round my neck when there stopped being." She goes back to the beans. "You could've just picked a side of the bed."` }] }
      ];
    }
  },

  // PRE: close is amara and the crisis has been answered | WRITES: close_end | DEATH: none | IMAGE: REUSE images/amara.jpg
  close_amara_late: {
    image: "images/amara.jpg",
    onEnter: () => closeLateEnter("amara"),
    text: () => {
      if (closeCold("amara")) return `Amara is on her own in the growing bay, and she's got her back to you. She knows that it's you. She knows everybody's step.

${state.flags.close_did ? `"I let your side of the bed," she says.` : `"I'd the whole house worked out for the two of us," she says. "The one in Lagos, that the key's for. I was going to show you round it. I've let your side of the bed."`}

She pinches out a leaf.

"I'd have told you, only I wasn't asked about that pocket either. There was somebody breathing in it. You gave me your word on that, and I'd put it somewhere safe." She pinches out another one. "It's only a house. There's a very nice family in it now. They've no children, and they're quiet, and they've never promised me a thing."`;
      const did = state.flags.close_did, rest = livesOthers("amara").length;
      let t = dateLateLine("amara") + quarrelLateLine("amara") + homeLateLine("amara") + `${arcGuest() ? `When things were tight` : `While ${closeCrisis()} was bad`}, Amara did the shares, and you got the same as ${rest ? `everybody. She made sure that you saw her weigh it. She made sure that everybody else did, too.

Amara: I'd sooner you were hungry than talked about.` : `she did. She made sure that you saw her weigh it.

Amara: I'd sooner you were hungry than spoiled.`}

There's something new on the end of the bean rack. It's a floor plan, on the back of a seed packet. ${rest > 1 ? `Several people have been` : rest ? `Two people have been` : `Amara has been`} at it.${isAlive("jiro") ? ` There's a north arrow, and it's correct.` : ``}${isAlive("elias") ? ` Both doors have been marked in red.` : ``}${isAlive("sela") ? ` There's a very small yellow circle in the kitchen.` : ``}\n\n`;
      t += {
        window: `Somebody has drawn the bed in. Your name is on the side by the window, in Amara's writing. She has put "ON TRIAL" next to it.`,
        light: `Somebody has drawn a lamp on the stairs. You didn't say anything about it, but last week you mended the one on the ladder down to here. Nobody had been able to see their feet on that ladder since the launch.`,
        none: `Where the bed goes, there's a gap. "That's you," says Amara. "You weren't sure that there was a house. I've left it for when you are." She gives you the pencil.`
      }[did] || ``;
      return t + `

"Come here to me," says Amara. She takes the cord off over her head, and holds it out to you with the key swinging on it. "Mind that for me tonight."`;
    },
    get choices() {
      if (closeCold("amara")) return [
        { text: "\"I'd like to be told if they move out.\"", next: "lives_back", flag: { close_end: "cold" }, affinity: { amara: 3 },
          reply: [{ who: "amara", text: `She laughs. She didn't mean to, and she's cross about it. "You'd have to join the list," says Amara. She doesn't say how long the list is.` }] },
        { text: "Pick up a tray, and do the other end of the row.", next: "lives_back", flag: { close_end: "cold" }, trust: { amara: 3 },
          reply: [`You do the row, from the other end. It takes an hour. When you get to the middle, she has already gone, and she's left you the good scissors.`] }
      ];
      return [
        { text: "Take it. Put it on.", next: "lives_back", flag: { close_end: "held" }, affinity: { amara: 7 },
          reply: [{ who: "amara", text: `It's warm from her. "It isn't a present," says Amara. "I want it back in the morning. I'll want it back every morning. That's the whole point of it, love. You'll have to come and give it to me."` }] },
        { text: "Put it back over her head. \"It lives there.\"", next: "lives_back", flag: { close_end: "kept" }, trust: { amara: 7 },
          reply: [{ who: "amara", text: `She lets you do it, and fixes her hair. "Good answer," says Amara. "I'd have given it to you, and I'd have lain awake all night." She gets you a cup of something hot instead. "You can mind that," she says.` }] }
      ];
    }
  },

  // ─── Sela: an argument, by appointment ───
  // PRE: romance.sela, Sela living | WRITES: close, close_for on entry; close_did by choice | DEATH: none
  // IMAGE: images/close_sela.jpg (SUN-SELA-PICTURES-01)
  close_sela: {
    image: "images/close_sela.jpg",
    onEnter: () => closeEnter("sela"),
    text: () => {
      const others = closeOthers("sela");
      let t = `"I would like to have an argument," says Sela. "I have put it down for nineteen hundred. It is nineteen hundred."

She has some paper with her. She sits down across from you, not next to you.

"Yesterday at supper I was asked whether I was cold," she says. "You said, 'No, she's all right.' You were talking to somebody else at the time. I was cold. I was about to say so, and then it had been answered."

She looks at the paper.

"I have been spoken for by a great many people. They were older, and they were kind, and they were usually right. I do not want it from you. I have never had an argument with a person that I wanted to keep, so I have read about how it is done. I believe that I go first, and that you then say something unfair."`;
      if (others.length && !state.flags.bunks) t += `

She turns the page over. "There is a second item," says Sela. "It is ${crew[others[0]].first}. I do not object to her. I object to hearing it from the corridor. You are to tell me yourself, and I will be jealous for an afternoon, and then I will stop."`;
      return t;
    },
    choices: [
      { text: "Argue. You were only trying to help.", next: "lives_back", flag: { close_did: "argued" }, affinity: { sela: 6 },
        reply: [{ who: "sela", text: `It lasts for twenty-five minutes. She never raises her voice, and she remembers everything you've said, in order. She wins. "That was horrible," says Sela. Her face is very bright. "Are we still," she says, and she can't finish it. You say yes. You are.` }] },
      { text: "\"You're right. I shouldn't have.\"", next: "lives_back", flag: { close_did: "owned" }, trust: { sela: 6 },
        reply: [{ who: "sela", text: `"That is not an argument," says Sela. "That is only you being wrong." She looks at the paper. There are three pages of it. "May I read it to you anyway?" she says. "I was up quite late." You put your feet up, and she reads it to you.` }] },
      { text: "Ask her whether she's cold now.", next: "lives_back", flag: { close_did: "asked" }, trust: { sela: 5 }, affinity: { sela: 3 },
        reply: [{ who: "sela", text: `"Yes," says Sela. She waits, to see what you'll do about it. You don't do anything. You ask her what she'd like. "I would like the gray blanket," she says, after some thought, "and I would like to get it myself." She does, and she brings it back to your side of the table.` }] }
    ]
  },

  // PRE: close is sela and the crisis has been answered | WRITES: close_end | DEATH: none | IMAGE: REUSE images/quiet_sela.jpg
  close_sela_late: {
    image: "images/quiet_sela.jpg",
    onEnter: () => closeLateEnter("sela"),
    text: () => {
      if (closeCold("sela")) return `It's nineteen hundred, and Sela is where she sits. ${state.flags.close_did ? `There isn't any paper.

"I had thought about putting something down," she says. "The` : `She has put out a chair for you, across from her.

"I have never had an argument with a person that I wanted to keep," she says. "I had thought that you might be the first. The`} room was frightened, and it wanted somebody to be the price of that. I looked at you. I was not asking you to answer for me. I was asking you to say that it was not a question."

She squares up some pages that aren't there.

"You let them have it," says Sela. "And I find that I do not want to have an argument about it. I waited for two days, in case I did. I thought that you should know that. It is what has changed."`;
      const did = state.flags.close_did;
      let t = {
        argued: `Sela has put another one down for nineteen hundred. The subject, when you get there, is your socks. "It is a small one," she says. "I am keeping in practice."`,
        owned: `Sela has a page with her again. It's about something that she did herself, on Tuesday, to Mira's good pencils. "I thought that it was only fair," she says. "You may read it to me."`,
        asked: `Sela comes in at supper and says, "I am cold," to nobody in particular. The blanket goes down the table from hand to hand. Nobody says a word about it. She looks as if she has moved a mountain with a spoon.`
      }[did] || ``;
      if (did === "owned" && !isAlive("mira")) t = t.replace("to Mira's good pencils", "to somebody's good pencils");
      return dateLateLine("sela") + quarrelLateLine("sela") + homeLateLine("sela") + t + `

Afterward she stays where she is.

"${arcGuest() ? "Before all this was over" : `When ${closeCrisis()} was bad`}, you gave me an order, and I did it at once," says Sela. "I did not ask. I would like you to know that I did that for the Commander. I would not have done it at once for you." She thinks about whether that's right, and it is. "I have to keep the two of you apart. I would like it if you helped."`;
    },
    get choices() {
      if (closeCold("sela")) return [
        { text: "\"Will you tell me, if you ever do?\"", next: "lives_back", flag: { close_end: "cold" }, trust: { sela: 3 },
          reply: [{ who: "sela", text: `"Yes," says Sela. "I will put it down for nineteen hundred." She doesn't say it to be kind. It's just where she'd put it.` }] },
        { text: "Sit there with her until twenty hundred.", next: "lives_back", flag: { close_end: "cold" }, affinity: { sela: 3 },
          reply: [`Neither of you says anything. At twenty hundred she gets up, and pushes her chair in, and then, after a moment, she pushes in yours.`] }
      ];
      return [
        { text: "\"What would you have done for me?\"", next: "lives_back", flag: { close_end: "why" }, affinity: { sela: 7 },
          reply: [{ who: "sela", text: `"I would have asked you why," says Sela. "Then I would have done it. It is a difference of about four seconds." She puts her hand flat on the table, near yours, and leaves the rest of it to you. "I would like you to know about the four seconds."` }] },
        { text: "\"I'll take the jacket off when it's me.\"", next: "lives_back", flag: { close_end: "apart" }, trust: { sela: 7 },
          reply: [{ who: "sela", text: `Sela considers the jacket. "That would work," she says. "It has a rank on it, and you do not." She holds out her hand for it, and hangs it on the hook by the hatch, and sits down again on your side.` }] }
      ];
    }
  },

  // ─── Vess: ten meters ───
  // PRE: romance.vess, Vess living | WRITES: close, close_for on entry; close_did by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  close_vess: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => closeEnter("vess"),
    text: () => {
      const laughed = closeOthers("vess")[0] || closeFirst("amara", "lena", "mira", "jiro", "tomas", "sela", "elias");
      let t = `Your headset is on its hook, and it's saying your rank.

"Commander, Dawnbreak," says Vess. "Radio check."

You say that you can hear her. You can also see her. She's ten meters away, on the far side of the hatch, with her back against the window.

"It goes better like this," says the radio. "I did all of my talking like this. When you're in the room, your face does things, and I lose my place." There's a gap. "I had a manual, up to ${vessNight() ? "the first night" : "where you say yes"}. It doesn't say what people do after that. I've looked in the index."

You ask her what she'd like to do.

"I had some questions," says Vess. You hear her turn over a page. `;
      if (laughed) t += `"${crew[laughed].first} laughed at something that you said at breakfast. I ran it back. It wasn't that funny. I've had a pain about here since then, and I don't know what it's called."

You tell her what it's called.

"Copied," says Vess. She's writing it down. "Does it need anything?"`;
      else t += `"When you go off watch, I listen for you to get where you're going. I've had a pain about here until you do, and I don't know what it's called. Does it need anything?"`;
      return t;
    },
    choices: [
      { text: "Lie down on the deck with the headset. Stay on the line.", next: "lives_back", flag: { close_did: "line" }, trust: { vess: 6 },
        reply: [{ who: "vess", text: `She does nineteen questions. After that she tells you about the weather. There wasn't any, on Dawnbreak, so she used to make some up, to have something to put in the log. "It rained for most of March," says Vess. "I was sick of it."` }] },
      { text: "Walk down there, and knock on the hatch.", next: "lives_back", flag: { close_did: "knock" }, affinity: { vess: 6 },
        reply: [{ who: "vess", text: `"You're coming in very loud," says the radio. "You're at eight meters. You're at two." You knock. She turns round, and opens it, and she's gone pink to the ears. "Hello," says Vess, into the radio.` }] },
      { text: "Go down there, and sit with your back to the other side.", next: "lives_back", flag: { close_did: "backs" }, trust: { vess: 4 }, affinity: { vess: 4 },
        reply: [{ who: "vess", text: `You sit down with the hatch between your back and hers. It's cold, and then there's a patch of it that isn't.\n\nVess: I can't see your face.\n\nYou: No.\n\nVess: That's very good. Whose idea was that?` }] }
    ]
  },

  // PRE: close is vess and the crisis has been answered | WRITES: close_end | DEATH: none | IMAGE: REUSE images/vess.jpg
  close_vess_late: {
    image: "images/vess.jpg",
    onEnter: () => quarrelEnter("vess"),
    text: () => {
      const did = state.flags.close_did;
      let t = dateLateLine("vess") + quarrelLateLine("vess") + homeLateLine("vess") + `${arcGuest() ? `Vess ran the channel for twenty-two hours in one go` : `While ${closeCrisis()} was bad, Vess ran the channel for twenty-two hours`}. ${livesOthers("vess").length ? `She had everybody aboard talking in her ear at once, and she never lost anybody, and she never once called you by the wrong rank. Then it was over, and they all stopped talking.` : `There was only you on the other end of it, and she never once called you by the wrong rank. Then it was over, and you stopped talking.`} You found her still sitting there with her hand up to her ear.

Tonight she has come to where you are. `;
      t += {
        line: `She has brought the headset, in case. It's in her lap. She hasn't put it on.`,
        knock: `The hatch was open, and she knocked on it anyway. She knocks on everything now. She knocked on the soup.`,
        backs: `She sat down against your back, as usual. After a while she turned round. She has been looking at the side of your face ever since, in short goes.`
      }[did] || ``;
      return t + `

You've both had your supper. Nothing's on fire. She has looked at the board, and then she's looked at the clock, and then she's looked at you.

"I've nothing to report," says Vess. It seems to be bothering her. "I've been through it twice. What do people do, when there's nothing to report?"`;
    },
    choices: [
      { text: "\"This. This is it.\"", next: "lives_back", flag: { close_end: "nothing" }, trust: { vess: 7 },
        reply: [{ who: "vess", text: `"This is all it is?" says Vess. She looks round at it: the cups, and the bench, and your boots. "I did this for six years," she says. "I thought I was doing it wrong." She leans on you, a bit at a time, like somebody trying a chair.` }] },
      { text: "Tell her something that isn't worth reporting.", next: "lives_back", flag: { close_end: "small" }, affinity: { vess: 7 },
        reply: [{ who: "vess", text: `You tell her that there's a hole in your left sock. She gives it some thought. "Received," says Vess. Then she sits up. "The soup was better on Tuesday," she says. She's delighted. She has got a dozen more of them, and she does them all.` }] }
    ]
  }

});
