// Sunsplitter — scenes-116.js
// SUN-LAST-SUPPER-01: what the Commander has really been carrying, and where everybody else would like to go.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: reckon_confess, reckon_course
// SPINE: faction_split's last answer ("Tell them the truth you have been carrying") → one of these → sun_payoff. Once Jiro has
//   posted his fix (flags.position_certain) the planet and the odds are no secret, so the answer is about something that is:
//   the berth (reckon_confess), or, when that is out already, the list by the galley door (reckon_course). A run without the
//   fix keeps reckon_truth. No run is longer.
// ALSO HERE: the list itself (whereToList, read on the way to observation_nightshift, src/scenes-15.js), and what somebody who wanted another course says
//   to the last order (orderAnswer, a reply on the orders of final_choice in src/scenes-28.js). Turning back has turn_count.
// STATE WRITES: flags berth_told ("names" | "chair" | "said"), course_heard ("again" | "plain" | "own"); declared cohesion and trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every line is gated by isAlive. The two whose berths went are never named on screen, and never speak.
// CANON: the file says what history_elias says and no more. Who gave the launch order isn't answered (Elias only wants to ask).
//   The bus driver (flags.before "coat") doesn't say who they are: "the Commander" had the berth, and "I've got it" is true.
// IMAGE: REUSE of observation_reckon.jpg (two backs at a window) and time_pass.jpg.
// CHRONOLOGY: VC-11, the supper after the late crisis.
// ═════════════════════════════════════════════════════════════════

// The one person left, by first name. lastOneName() alone also names somebody when there are more.
const supperOne = () => nearlyAlone() ? lastOneName() : "";
const supperBriefed = () => !!state.flags.position_certain;
// The berth is still a secret: the Commander knows that Elias has the file, nobody has read it out, and there's somebody here
// who hasn't heard.
function berthUntold() {
  return !!state.past_known && (!["boat", "yard"].includes(state.flags.before) || !!state.past_known_by?.elias) && !state.flags.file && !state.flags.berth_told && Object.keys(BERTH_ANSWERS).some(who => isAlive(who) && !berthHeard().includes(who));
}

// What each person would do with the ship. `order` is the last order that gives it to them. `put` is on the list by the
// galley door, `says` is out loud at the supper, and `other` answers an order that isn't theirs.
const WHERE_TO = {
  jiro: { order: "hold",
    put: `Jiro's says DAY 181.`,
    says: `"I put a date," says Jiro. He turns his pencil over. "I'd like it noted that it's also a preference. I've spent my life saying where things are. I'd like to have pointed at something, once, and then stood on it."`,
    other: {
      comfort: `Jiro takes the window off the board. He does it with a cloth, from left to right, and he does the numbers last. "There was only one pass," he says. "I'd like it noted that it was a good one."`,
      transmission: `"Day 181 will still happen," says Jiro. "I'll go up and look at it go by. There'll be a second chair. I'd draw no conclusion from the chair."`,
      endure: `"Then it's going to be a planet that we went past," says Jiro. He writes that down, with the time. He leaves himself a line underneath for what he thinks about it. He looks at the line for a while, and then he rules it off.` } },
  amara: { order: "turn",
    put: `Amara's says BACK.`,
    says: `"I left a whole shift standing on that pad with their bags," says Amara. "I know what you'll tell me, love. I know what's likely. I'd like to have gone and looked, that's all. I'd like to be somebody who went and looked."`,
    other: {
      hold: `"So that's us not going back," says Amara. She says it lightly, and then she has to go and see to the beans. When she comes in again she has washed her face. "Right so, love," she says. "Where do you want me?"`,
      comfort: `"Warm, and fast, and going nowhere," says Amara. "I've had boyfriends like that." She pulls her sleeves down over her hands. "I'd have gone back, love. I only want it known that one of us said it."`,
      transmission: `"Did you point it at home?" says Amara. "Some of it, even?" You tell her which way the dish was facing. She nods for a good while. "It might go round the back of something and come out that way," she says. "You don't know."`,
      endure: `"I can do a day," says Amara. "I've done worse than a day." She looks aft, down the whole length of the spine. "I'll stop asking you, so. You'd only have to go on saying no to me."` } },
  lena: { order: "comfort",
    put: `Lena's says WARM.`,
    says: `"Warm," says Lena. "That's the whole of it. I don't mind where. I work with my hands, and I'd like to be able to feel them."`,
    other: {
      hold: `"That's a cold place to point at," says Lena. "I asked for warm." She's already making a list. "I'll want to see everybody's feet before we get anywhere near it. Yours first."`,
      transmission: `"I asked for warm, and you've given me a telephone call," says Lena. "Fine. I hope that you told them to wear a hat."`,
      endure: `"One day at a time," says Lena. "I've said that to a lot of people. It's what you say when you haven't got anything warmer for them." She holds on to the rail. "It does work. That always annoyed me."` } },
  vess: { order: "transmission",
    put: `Vess's says ANYWHERE THAT PICKS UP.`,
    says: `"I called for six years, and then one day somebody said hello," says Vess. "I'd like to go on calling. There'll be somebody out there who's sitting by a set." Half a beat. "They'll be in a terrible mood."`,
    other: {
      hold: `"Planets don't pick up," says Vess. She still has one hand on the set. "I'll bring it with me." Half a beat. "You'd be surprised what picks up."`,
      comfort: `"I'd have sent something first," says Vess. "Only the time, and that we were warm." She turns the set down, and not off. "If anybody calls, I'll say that you're in the bath."`,
      endure: `"One day at a time is how I did the six years," says Vess. "It works. I don't recommend it." Half a beat. "I didn't have anybody to have breakfast with. I'll let you know if that makes a difference."` } },
  sela: { order: "endure",
    put: `Sela's is a yellow circle, and it means here.`,
    says: `"Mine says here," says Sela. "I was not being difficult. Everybody that I know is in this room."`,
    other: {
      hold: `"Then I will have to learn another place," says Sela. "I have only just learned this one." She puts her palm flat on the wall. "I am not refusing. I am starting to say goodbye to it now, so that I will not be hurried."`,
      comfort: `"I had asked for here," says Sela. "This is here, and it is warmer, and it will not last as long." She thinks about that. "I would have chosen the longer one. I will sit by the heater with you all the same."`,
      transmission: `"Now somebody else may know where we are," says Sela. "I had liked it that only we knew." She looks at the lamp on the set until it goes out. "If they come, I will put out a cup. I would have liked to be asked."` } },
  elias: { get order() { return state.flags.order_by ? "" : "turn"; }, // SUN-WHOSE-ORDER-01: he has asked
    get put() { return isAlive("amara") ? `Elias has put his initials next to it.` : `Elias's says BACK.`; },
    get says() { return state.flags.order_by ? `"Mine said back," says Elias. "I'd a question for somebody. I've had my answer." He thinks about it. "Anywhere, then. As long as the door opens from the outside."`
      : `"Somebody gave me an order, and I'd like to ask them about it," says Elias. "They'd be behind us, if they're anywhere." He folds his arms. "That's not a reason to turn a ship. You asked what I'd want."`; },
    get other() { return state.flags.order_by ? {} : {
      hold: `"Understood," says Elias. He'd wanted the other direction. He logs your order word for word. Then he goes and shuts the cover on the aft window, and dogs it down. "No sense in looking at it," he says.`,
      comfort: `"I can carry that out," says Elias. "I don't have to like where it goes. It doesn't go anywhere." He reads the order back to you, so that you can hear it.`,
      transmission: `"I'd a question for them, at home," says Elias. "I'd have liked to put it in." The lamp on the set is already out. "It'll keep," he says. "It's kept this long."`,
      endure: `"I'd a question for somebody, and they're all behind us," says Elias. "So that's that." He asks you what time you want the watch changed. His voice is quite steady.` }; } },
  tomas: { order: "hold",
    put: `Tomas's says GROUND, ANY SORT.`,
    says: `"I'd like to put my hand flat on something, and for it to be the ground," says Tomas. "I don't mind how cold it is. You can bring cold ground round. It takes about a hundred years, and somebody has to have the first go at it."`,
    other: {
      comfort: `"It'll be nice to be warm," says Tomas, and he means it. He has been keeping a jar of the good soil back from the trays, to start the new ground off with. In the evening you see him tipping it back in, a spoonful to each.`,
      transmission: `"You can't plant anything in a message," says Tomas. He pats the top of the set all the same, as you would a dog. "Tell them that we've got beans up. I'd like somebody to know about the beans."`,
      endure: `"Tomorrow, then," says Tomas. "And the one after." He'd wanted ground. He looks at the backs of his hands for a bit, and then at the fronts. "Well, there's a breakfast in that," he says. "I can work with a breakfast."` } },
  mira: { order: "endure",
    put: `Mira's says DON'T CUT HER UP.`,
    says: `"Every way of landing her begins with taking something off," says Mira. "I know what, and in what order. I've written it down." She has one hand behind her, on the wall. "She's good at this. I'd let her go on doing it."`,
    other: {
      hold: `"I'd have let her drift," says Mira. "She's good at it. Now she has to be pointed, and somebody has to hold her there, and that's me." She puts her palm on the console, the way that you'd settle a horse. "I've got her," she says.`,
      comfort: `"That's everything she had put by," says Mira. "I'd have left her a little." She turns the heating up herself, by two degrees. "There. You've paid for it. You might as well feel it."`,
      transmission: `"The pumps would have run for nine days on that," says Mira. "You've spent it on a message." She watches the needle all the way down. "I hope it was a good one," she says. She sounds as though she does.` } }
};
const WHERE_ORDER = Object.keys(WHERE_TO);

// observation_nightshift (src/scenes-15.js), the night after Jiro's briefing: one paragraph on the way up to him.
function whereToList() {
  if (!supperBriefed() || WHERE_ORDER.filter(isAlive).length < 3) return "";
  const put = ["jiro", "tomas", "amara", "elias", "lena", "vess", "sela", "mira"].filter(isAlive).map(who => WHERE_TO[who].put); // Elias's leans on Amara's
  return `There's a list by the galley door now, for where the ship ought to go. ${put.join(" ")} There's a space at the bottom, and a pen.\n\n`;
}

// final_choice: whoever is nearest to the Commander, of the people who asked for something else, answers the order. The one
// who has just spoken before the order (beforeLastOrderLine) lets somebody else have the word, if there is anybody.
function orderAnswer(order) {
  const against = WHERE_ORDER.filter(who => isAlive(who) && WHERE_TO[who].order !== order && WHERE_TO[who].other[order]);
  const near = closestLiving(), told = state.flags.home_end === "rule" && homeLastOrderLine(near) ? state.flags.press_who : ""; // SUN-UNDER-PRESSURE-01
  const spoke = against.length > 1 ? told || (near && !near.away ? near.who : "") : "";
  const who = against.filter(one => one !== spoke).sort((a, b) => (state.affinity[b] || 0) - (state.affinity[a] || 0))[0];
  return who ? [{ who, text: WHERE_TO[who].other[order] }] : [];
}

// The answer in faction_split and lastTableOrders that used to be about the planet, once everybody knows about the planet.
function supperTruthOrder(old) {
  if (!supperBriefed()) return old;
  const name = supperOne();
  if (berthUntold()) return { ...old, text: name ? `Tell ${name} whose berth you've got.` : "Tell them what you've really been carrying: whose berth you've got.", next: "reckon_confess", effects: {},
    trust: { elias: 6, tomas: 3, amara: 3 },
    reply: name ? [`You ask ${name} to stay for a minute after supper. There's nowhere else to go, so it comes out sounding like a joke.`]
      : [`You put a note up by the hatch. SUPPER, EVERYBODY. STAY FOR A FEW MINUTES AFTER, PLEASE. People read it, and then they look at you.`] };
  if (nearlyAlone()) return old;
  return { ...old, text: "Ask each of them where they'd go.", next: "reckon_course",
    reply: [`You unpin the list. It leaves a clean square on the wall. By the end of the shift everybody has noticed the square, and nobody is late for supper.`] };
}
// The film in the rebuilt cinema (src/scenes-123.js) goes on to the same place, with a button of its own.
function supperFilmOrder(old) {
  const now = supperTruthOrder(old);
  if (now === old) return old;
  return now.next === "reckon_confess" ? { ...old, next: now.next, trust: now.trust }
    : { ...old, next: now.next, text: "Show them the film. When it runs out, ask them how they'd like this one to end.",
      reply: [old.reply[0], `You stand up in the light. "That's all we've got," you say. "Nobody knows how it ends. I'd like to know how you'd want ours to." It takes them a moment to see that you've stopped talking about the film.`] };
}

const BERTH_ANSWERS = {
  lena: { warm: `"Good," says Lena. "That's been in you like a splinter. I could see you walking round it." She pushes the water jug across. "Drink something."`,
    cold: `"No," says Lena. "You don't get to feel better. That's what saying it is for. I've seen it work on people." She doesn't leave, though.` },
  mira: { warm: `"So two came off, and one went on," says Mira. "I signed for the load. It was always light by one, and I thought that was my scales." She thinks about it. "I'd still have signed."`,
    cold: `"I've brought you every fault on this ship, with the time that I found it," says Mira. "You had that one the whole way."` },
  tomas: { warm: `Tomas gets up and fills your cup, because it's the only one that's empty. "Drink that," he says. "I've never known it to put a thing right. But people do seem to like to have something in their hands."`,
    cold: `"I've put out a plate for you every night," says Tomas. He isn't angry. It would be easier if he were. "I'd have put it out anyway. I'd like to have known who I was doing it for."` },
  amara: { warm: `"They were mine, those two," says Amara. "I'd made out their rota." She wipes her eyes with the back of her wrist, and it leaves soil. "Stay where you are, Commander. I'm not finished with you, and I'll want you there when I am."`,
    cold: `"They were mine," says Amara. "I'd their names inked on two pairs of gloves." She gets up and goes out, and you can hear her in the passage, standing still. Then she comes back in and sits down. "Well, go on with your tea," she says.` },
  jiro: { warm: `"The passenger list never balanced," says Jiro. "I'd put it down to my adding up." He makes a small mark in his book. "Thank you. I prefer it to be you."`,
    cold: `"You had the right list the whole time," says Jiro, "and you let me go on working from the wrong one." He shuts his book. It's the only noise that he makes all evening.` },
  sela: { warm: `"I had wondered why you never sit down first," says Sela. She moves along the bench. "I do not think that it is forgiven. I think that it is known. That is a different thing, but people can sit down with it."`,
    cold: `Sela gets up, and puts two more cups on the table, and does not fill them. "That is all that I have to say," she says.` },
  vess: { warm: `"Logged," says Vess. Half a beat. "That's a joke. I haven't got a pen. When I've found one, it won't be."`,
    cold: `"On Dawnbreak there was nobody left to tell," says Vess. "I told the log everything, every night, in case. You had a whole table."` }
};
// Amara first, because they were hers. Then whoever trusts the Commander least, and whoever does the most.
function berthAnswers(heard) {
  const trust = who => state.trust[who] || 0;
  const rest = Object.keys(BERTH_ANSWERS).filter(who => isAlive(who) && !heard.includes(who)).sort((a, b) => trust(a) - trust(b));
  const first = rest.includes("amara") ? "amara" : rest[0], others = rest.filter(who => who !== first);
  return [...new Set([first, others[0], others.at(-1)])].filter(Boolean).map(who => BERTH_ANSWERS[who][state.romance[who] || trust(who) >= 50 ? "warm" : "cold"]);
}
// Who had it already: Lena, if she was told, and whoever went over to the tug and heard Elias on the radio.
function berthHeard() {
  const f = state.flags, over = tugCompanion();
  return [...new Set([state.past_known_by && state.past_known_by.lena ? "lena" : "", f.tug && f.tug !== "shut" ? over : ""])].filter(who => who && who !== "elias" && isAlive(who));
}

// What the ship looks like afterward, in place of the line about the odds on the wall (buildShipAfterText, src/engine-endings.js).
function supperTruthEndingLine() {
  const f = state.flags, name = supperOne(), alone = nearlyAlone();
  if (f.berth_told && alone) return name ? `${name} knows whose berth you've got. It hasn't been mentioned since, and it hasn't been forgotten either.` : `You said out loud whose berth you've got, while there was somebody to hear it.`;
  if (alone) return "";
  return {
    names: `There are two more names in the list that gets read out at supper. They never came aboard. Nobody skips them.`,
    chair: `You offered them your chair once, and they left you in it. Somebody has moved it round to the long side of the table, in with the others.`,
    said: `Everybody knows whose berth you've got. It comes up less often than you thought that it would, and when it does, nobody lowers their voice.`
  }[f.berth_told] || {
    again: `The list is back up by the galley door. People still add to it. None of it has anything to do with steering anymore.`,
    plain: `The list never went back up by the galley door. There's a clean square on the wall where it was, and people look at it while they're waiting for the kettle.`,
    own: `The list is back up by the galley door, with the bottom of it folded over. Nobody has looked. Somebody will tell you so about once a week.`
  }[f.course_heard] || "";
}

registerScenes({

  // PRE: faction_split, briefed, the berth untold | WRITES: berth_told by choice | DEATH: none
  // IMAGE: REUSE images/after_supper_cold.jpg (people-free)
  reckon_confess: {
    image: "images/after_supper_cold.jpg",
    text: () => {
      const f = state.flags, name = supperOne(), heard = berthHeard(), elias = isAlive("elias");
      let t = f.rooms_supper === "film" ? `"There's one more thing," you say.` : `You wait until the plates have gone, and then you stand up. You'd written it on a card. You don't look at the card.`;
      t += `\n\n"Two people had berths on this ship, and they were struck off, so that the Commander could have one," you say. "I've got it. I've known that for a long time. ${name ? "You never asked me" : "None of you ever asked me"}. I noticed that, and I let it go by."\n\nIt takes about ten seconds. You'd thought that it would be longer.`;
      if (["berthed", "answered"].includes(f.tug) || (f.tug === "stripped" && f.tug_end)) t += name ? `\n\n"The two in the tug," says ${name}. It isn't a question.` : `\n\n"The two in the tug," says somebody. It isn't a question.`;
      if (elias) t += `\n\nElias has the page in his inside pocket. He has carried it there since the ground. He takes it out, and looks at it, and finds that he hasn't got a use for it. "That's all of it," he tells the others. "I've checked."`;
      else if (!heard.length) t += `\n\nThe only other person who knew was Elias. If you'd sat still, nobody would ever have found out. You watch ${name || "them"} work that out.`;
      if (heard.length) t += `\n\n${namesOf(heard)} knew already, and ${heard.length > 1 ? "have" : "has"} been waiting for you to say it ever since.`;
      const said = berthAnswers(heard);
      if (said.length) t += `\n\n${said.join("\n\n")}`;
      return t + (name ? `\n\nNeither of you gets up.` : `\n\nNobody tells you to sit down. Nobody tells you to go, either.`);
    },
    get choices() {
      const elias = isAlive("elias"), name = supperOne();
      return [
        { text: "\"I'd like their names read out at supper, with the others.\"", next: "sun_payoff", effects: { cohesion: 3 }, flag: { berth_told: "names" }, lean: { living: 1 },
          reply: [elias ? `Elias reads them out himself, off the page. He goes slowly, and he looks up after each one, in case.` : `The page is in Elias's locker, under his spare laces. ${name ? `${name} goes` : "Somebody goes"} and gets it, and you read the two names out yourself.`] },
        { text: "\"If you'd sooner that somebody else had the chair, say so now.\"", next: "sun_payoff", effects: { cohesion: 2 }, flag: { berth_told: "chair" },
          reply: [`It's quiet for long enough that you can hear the kettle ticking as it cools.`, name ? `"Who?" says ${name}, and looks round at all the empty chairs. "Sit down."` : `"Oh, sit down," says somebody, and it's quite kindly meant. "You're making the place look untidy."`] },
        { text: "\"That's all there is. I wanted you to have it from me.\"", next: "sun_payoff", flag: { berth_told: "said" },
          reply: [name ? `${name} nods. You wash up together, and you do it properly, right down to the spoons.` : `They go out in ones and twos. Each of them puts a hand on the back of your chair on the way past. You don't think that they know they're doing it.`] }
      ];
    }
  },

  // PRE: faction_split, briefed, the berth no secret | WRITES: course_heard by choice | DEATH: none
  // IMAGE: REUSE images/time_pass.jpg
  reckon_course: {
    image: "images/time_pass.jpg",
    text: () => {
      const here = (toldAgain() ? [...WHERE_ORDER].reverse() : WHERE_ORDER).filter(isAlive);
      // Five at most, and one for every direction first.
      const first = here.filter((who, i) => here.findIndex(one => WHERE_TO[one].order === WHERE_TO[who].order) === i);
      const five = [...first, ...here.filter(who => !first.includes(who))].slice(0, 5);
      let t = state.flags.rooms_supper === "film" ? `You ask them where they think the ship should go. They all start at once, so you fetch the list from by the galley door, and you go down it one at a time.`
        : `Everybody has written down where they think the ship should go. You read the list out. Then you ask them to say it in their own words, one at a time.`;
      t += `\n\n${five.map(who => WHERE_TO[who].says).join("\n\n")}`;
      return `${t}\n\nThen they all look at the space at the bottom of the list. It's for you.`;
    },
    choices: [
      { text: "\"I'll read it again before I decide. All of it.\"", next: "sun_payoff", effects: { cohesion: 2 }, flag: { course_heard: "again" }, lean: { living: 1 },
        reply: [`You pin it up again in front of them. Somebody straightens it.`] },
      { text: "\"One of these is going to win. The rest of you will have to live with it.\"", next: "sun_payoff", effects: { cohesion: 1 }, flag: { course_heard: "plain" },
        reply: [`"We know," says somebody. "We've been living with each other's all week." You put the list in your pocket. You keep finding it there.`] },
      { text: "Write yours in the space, and fold it over.", next: "sun_payoff", effects: { cohesion: 1 }, flag: { course_heard: "own" },
        reply: [`You write it small, and you fold up the bottom of the page and crease it with your thumbnail. "That's cheating," says somebody. Nobody unfolds it.`] }
    ]
  }
});

// ─── SUN-DAYS-LEFT-01: the days until the window, chalked on the galley door. Text only. ───
// After the last alarm nothing pressed on anybody. Three screens that every run shows anyway now have the number on them, and
// the last order has a reason to be given today. Only in a run where Jiro has told everybody the date (day 181, scenes-15).

const DAYS_LEFT = {
  offshift_open: () => {
    const jiro = isAlive("jiro"), chalk = toldAgain() ? `The galley door says 44, in chalk. That's the days until the window.` : `There's a number chalked on the galley door, for the days until the window. Tonight it's 44.`;
    if (nearlyAlone() && !jiro) return `${chalk} You take one off every morning.`;
    return `${chalk} ${jiro ? `Jiro takes one off every morning, before anybody's up.` : `Jiro used to take one off every morning. Somebody else does it now, and they've tried to copy his fours.`}`;
  },
  faction_split: () => nearlyAlone() ? `The number on the galley door is 16.` : inTelling(
    `The number on the galley door is 16. People have stopped saying "when we get there." They say "if," and then they talk about something else.`,
    `The number on the galley door is 16. Somebody has drawn a very small planet next to it. Somebody else has drawn an even smaller ship.${state.flags.planet === "committed" ? `` : ` It's pointing the other way.`}`,
    `It's 16 on the galley door. People used to stand in the kettle queue and say what they'd do when they got there. Nobody has for a week.`),
  final_choice: () => state.flags.form || state.flags.patch ? "" : inTelling(
    `The number on the galley door is 5. If this ship is going to be there for the window, the drive has to be lit by tomorrow.`,
    `It's 5 on the galley door. Tomorrow's the last day for lighting the drive. After that the planet goes by, whatever you've written.`,
    `${nearlyAlone() ? (lastOneName() ? `${lastOneName()} has` : `You've`) : `Somebody has`} gone over the 5 on the galley door until it's twice as thick. It's tomorrow that the drive has to be lit, or not at all.`)
};
// In front of the last paragraph, which is the one that asks for an answer.
function daysLeftText(id, text) {
  const line = supperBriefed() && eventOrderDrawn("act1") && state.crisisPath != null ? daysLeftMoved(id, DAYS_LEFT[id]()) : "", at = text.lastIndexOf("\n\n");
  return line && at > 0 && (id !== "faction_split" || screenHasRoom(text)) ? // SUN-FEWER-TAPS-01: the supper has enough on it
    `${text.slice(0, at)}\n\n${line}${text.slice(at)}` : text;
}
for (const id of Object.keys(DAYS_LEFT)) {
  const scene = scenes[id], told = Object.getOwnPropertyDescriptor(scene, "text");
  Object.defineProperty(scene, "text", { ...told, get() { return daysLeftText(id, told.get.call(scene)); } });
}
// What Remains, under "Also aboard".
function daysLeftEndingLine(title) {
  if (title === "Landfall" || ["count_off", "count_in"].includes(state.flags.both) || !supperBriefed() || !eventOrderDrawn("act1")) return "";
  if (state.flags.final === "hold") return nearlyAlone() ? `The number on the galley door is 3. You go and look at it about once an hour.` : `The number on the galley door is 3. Somebody goes to look at it about once an hour, as if it might have changed.`;
  return `The number on the galley door is 0. It has been for some time. ${nearlyAlone() ? `You haven't liked to wipe it off.` : `Nobody has liked to wipe it off.`}`;
}
