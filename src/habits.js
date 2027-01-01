// Sunsplitter — habits.js
// SUN-TWO-HABITS-01 (L-104): two habits, ticked on the Commander form, or none. Each one adds a button of its own to five scenes that
// nearly every run has.
//
// - HABITS[key].at[scene] is one more order at the end of that scene's list. It goes where one of the scene's own orders goes (`as` picks
//   it out by its flag) and writes what that one does. What's different is what you say, and what comes of it.
//   The button says which order it is, wherever that matters later. There is no level, and no screen is added.
// - It always gives more than the order that it copies (Manraj 2026-12-31, SUN-ABILITIES-PAY-01): somebody thinks better of you for it (`warms`, or
//   else the first of `who`: HABIT_WARMTH on top of `trust`), and where the order moves the ship, the ship gets more as well (`pays`, or else cohesion).
// - who: everybody that the button or the answer names. The button isn't there without them. when: anything else it needs.
// STATE WRITES: flag habits ("<key>" or "<key>-<key>", in the order of HABITS) at the start; trust, and what the order itself moves.
// The past (L-071) is who you were, and is asked from the second run. This is what you're like, and a first run has it too.
// The Commander still has no face, name or gender (L-025), so nobody here says "he" or "she" of you.

// The reply of the scene's own order, after the habit's.
const habitThen = (...lines) => own => [...lines, ...[].concat(own.reply || [])];
const habitSaid = (who, text) => ({ who, text });

const HABITS = {
  sleeper: { name: "Light sleeper", fact: "You heard most of it through a wall.", at: {
    list_string: { as: c => c.flag.list_held === "string", who: ["sela"], text: `Hold the string. "I've heard you at it. You count out loud, even when you whisper."`,
      reply: habitThen(habitSaid("sela", `"Then somebody has been keeping me company," says Sela. "I did not know that." She gives you the end of the string again.`)) },
    time_pass: { as: c => c.next === "crisis", warms: ["elias", "mira", "lena"], text: `Go. You're up already. You heard it before the alarm did.`,
      reply: () => [`There was a tick in the pipe, about four seconds earlier. By the time that the lights change you've got one boot on. You've stopped wondering how you know. You're the first one there, and it's noticed.`] },
    lamp_on: { as: c => c.flag.lamp === "left", who: ["lena", "elias"], text: `Let him sleep. "He's been snoring since ten past. I can hear it from my bunk."`,
      reply: habitThen(habitSaid("lena", `"From your bunk?" says Lena. She puts the pen down. "What else can you hear from your bunk?" You tell her that you hear most things. "Then you can take the door watch," says Lena, "and forget about the last hour."`)) },
    tap: { as: c => c.flag.tap === "wrench", who: ["elias"], text: `"That's fifteen. It was sixteen on Sunday."`,
      reply: () => [`They all turn round and look at you. "Two weeks," says Elias. You nod. "You could have said," he says. You'd thought that it was only you.`] },
    observation_nightshift: { as: c => c.flag.said_june === "kept", who: ["jiro"], text: `Leave it shut. "I hear you come up here. Ten past, every night."`, trust: { jiro: 3 },
      reply: () => [habitSaid("jiro", `"Twelve past," says Jiro. He looks very pleased. "I'd thought that nobody knew where I was." He moves the lamp along, so that some of it's yours. Neither of you says any more about June.`)] }
  } },
  hands: { name: "Good with your hands", fact: "You mended several things that weren't broken.", at: {
    seal_or_food: { as: c => c.flag.feedstock === "thin", who: ["elias", "amara"], pays: "integrity", text: `Make half of each, and lay the patch yourself.`,
      reply: () => [habitSaid("elias", `You do it on your knees, with the back of a spoon. It's thin, but there isn't a gap in it anywhere. Elias gets down and looks along the edge, with one eye shut. "Neat," says Elias. "That'll hold longer than it should." He sleeps on Deck 4 all the same, every other night.`),
        habitSaid("amara", `Amara has half a bowl. "You've a bit of hull in your hair, love," she says.`)] },
    tap: { as: c => c.flag.tap === "wrench", warms: ["mira", "amara", "lena"], text: `"It only wants a quarter of a turn. Let me."`,
      reply: () => [`Nobody lets you. You're the one person there who has ever mended a tap, so naturally you're given the bucket.`] },
    debt_notice: { as: c => ["panel", "door"].includes(c.flag.said_door), when: () => !state.flags.said_door && visibleLivingCrewCount() >= 3, warms: ["amara", "elias", "lena", "mira", "sela"], text: `Mend the galley door, where everybody can see you. It has stuck since the launch.`,
      reply: () => [`Everybody has their own way of kicking it. By the end of the hour you can open it with one finger. For the rest of the day you can hear people kick it, and then you can hear them fall in.`] },
    tune: { as: c => c.flag.tune === "slow", who: ["mira"], text: `Get your screwdriver out, and have the back off it.`,
      reply: habitThen(habitSaid("mira", `Mira puts her hand flat on the box before you've got the first screw out. "That's what I did," she says. You put the screwdriver down, where you can both see it. "Now turn the handle," says Mira. "Slowly. Like a person."`)) },
    hold_bolts: { as: c => c.flag.said_bolts === "nothing", who: ["tomas"], text: `Take the wrench off him, and do the next one.`, trust: { tomas: 2 },
      reply: () => [habitSaid("tomas", `Tomas watches you do three. "I've had that wrench upside down since the launch, haven't I?" he says. You tell him that it works both ways. "You're very kind," says Tomas. "I'd sooner that you'd said so before the first two hundred."`)] }
  } },
  names: { name: "Never forgets a name", fact: "You never forgot a name.", at: {
    intro_elias: { as: c => c.flag.elias_power === "limited", who: ["elias"], pays: "integrity", text: `Keep the keys yourself. "You'll ask me first, and you'll tell me who it is, by name."`, trust: { elias: 2 },
      reply: () => [habitSaid("elias", `${opensOtherwise() ? `Elias stops, with his pencil on the paper. "I had them down as hours," he says. Then he takes the key to the gun locker off his belt, and gives it to you.`
        : `Elias stops, with his hand on a door. "I had them down as numbers," he says. He shuts the door more quietly than the others.`} "Understood. When somebody won't turn up at three in the morning, I'll ask you first. And I'll tell you who."`)] },
    lead_prompt: { as: c => c.flag.leadership === "watch", who: ["elias"], pays: "integrity", text: `Name everybody who's talking against you, and ask him if you've missed one.`,
      reply: () => [habitSaid("elias", `You get them all, and you get which shift they said it on. "That's everybody," says Elias. ${opensOtherwise() ? "He folds up the cloth." : toldThird() ? "He turns the slate over." : "He puts his cup down."} "I wouldn't do that where they can hear you," he says.`)] },
    dark_named: { as: c => c.flag.secret_end === "kept", who: ["sela"], text: `Leave the lamp on, and learn all their names off the card.`,
      reply: () => [habitSaid("sela", `It takes you a long time. You say all of the names, in order, and for every empty line you leave a gap. Sela follows with her finger. She only stops you once, and it's because she has spelled one wrong. "Now you will not be able to put them down," says Sela. You know. That's how it works. She moves over, and there is room on the step for two.`)] },
    vess_boarding: { as: c => c.flag.said_vess === "answer", who: ["vess"], text: `Welcome her with all of it: her rank, her name, and the name of her ship.`, trust: { vess: 2 },
      reply: () => [habitSaid("vess", `Nobody has said the whole of it for six years. Vess is standing to attention before she can stop herself. "Present," she says. Half a beat. "Sorry," says Vess. "I've always been the one who reads them out."`)] },
    hands_up: { as: c => c.flag.vote_how === "half", warms: ["elias", "lena", "amara", "mira", "sela"], text: `Go round the table, by name, with what each of them said. Then: "Four nights."`,
      reply: habitThen(`You go all the way round. You don't get one of them wrong, and it's that which does it. It's a good deal harder to be angry with somebody who was listening.`) }
  } },
  liar: { name: "Terrible liar", fact: "Nobody ever believed you when you said that you were fine.", at: {
    aftermath: { as: c => c.next === "lena_dying", who: ["lena"], text: `Stay, and tell her that she looks very well. She'll see through it.`,
      reply: () => [habitSaid("lena", `"You're the worst liar that I've ever met," says Lena, "and I've worked with surgeons." She isn't sorry to have heard it. She moves along, so that there's room at the window.`)] },
    past_leak: { as: c => c.flag.past === "owned", who: ["elias"], text: `"I don't know what you're talking about." He'll have it out of you in a minute.`,
      reply: habitThen(habitSaid("elias", `Elias waits. He's very good at it. You can feel it coming up out of your collar. "That's your ears as well, now," says Elias. "Go on. Tell me properly." So you do.`)) },
    act2_tether_manifest: { as: c => c.next === "act2_tether_truth", who: ["tomas"], text: `Offer to lie for him. You'll go red, and then you'll have to tell the crew.`, trust: { tomas: 3 },
      reply: () => [habitSaid("tomas", `"You've gone red," says Tomas. You say that it's the lamps. He has a look at the lamps, and then he has another look at you. "We'd better tell them together," says Tomas.`)] },
    dark_named: { as: c => c.flag.secret_end === "kept", who: ["sela"], text: `Leave the lamp on, and promise to lie about it.`,
      reply: () => [habitSaid("sela", `"I was never here," you tell her. "You have gone the same color as the lamp," says Sela. "Please do not say that to anybody else. They would come straight down here to look." She moves over, and there is room on the step for two.`)] },
    rob: { as: c => c.flag.rob === "laces", who: ["elias", "tomas"], text: `Your plan. You'll keep him talking, while somebody else gets the boot.`,
      reply: () => [habitSaid("tomas", `"God, no," says Tomas. "You'd have told him what we were after before he'd sat down." He pats you on the arm. "We'll put you under the table," he says. "Nobody can see your face from there. You can do the laces."`)] }
  } },
  nosy: { name: "Has to know", fact: "You read a great many things that weren't yours.", at: {
    aftermath: { as: c => c.next === "lena_dying", who: ["lena"], text: `Stay with Lena, and read the rest of her chart.`,
      reply: () => [habitSaid("lena", `"That's private," says Lena. You've got to the third page. It says there that she isn't sleeping, and that she has been told to eat more, and by whom, and what she said to them. "Well, don't stop now," says Lena. "Nobody else has ever read it. How does it end?"`)] },
    past_leak: { as: c => c.flag.past === "owned", who: ["elias"], text: `Take the folder off him and read it. Then own up.`,
      reply: habitThen(habitSaid("elias", `You read all of it, standing up, and you don't skip the bad page. The last sheet isn't about you. It's a very careful drawing of a buttonhole. "That's mine," says Elias, and he takes that one back. "Now you say it," he says. So you do: people were taken off the list, and you're here because of it.`)) },
    debt_notice: { as: c => c.flag.said_door === "data", when: () => !state.flags.said_door && visibleLivingCrewCount() >= 3, warms: ["amara", "lena", "sela", "elias", "mira"], text: `Stop outside the galley, and listen to what they say about you.`,
      reply: () => [`They aren't being unkind. They've got a bet on. You'd have lost it. Then somebody opens the door, and there isn't any way of standing next to a door that looks like something else.`] },
    tap: { as: c => c.flag.tap === "wrench", warms: ["mira", "amara", "lena"], text: `Look in the cupboard underneath, first.`,
      reply: () => [`There's a box of washers in there, and there's another card. IF YOU ARE READING THIS, it says, THEN YOU HAVE TOUCHED IT. MIRA. You shut the cupboard. You tell them that it was only pipes.`] },
    ship_asks: { as: c => c.flag.leave_to === "small", warms: ["sela", "mira", "amara", "lena", "elias", "tomas", "jiro", "vess"], text: `Scroll up first, and read what everybody else has been asked. Then type: THE SMALL THINGS.`,
      reply: habitThen(`REQUEST 61. THE COMMANDER TALKS WHEN ASLEEP. MAY I ANSWER? Somebody has typed NO. Somebody else has typed YES, and that one's later. You go back down to the bottom of the page.`) }
  } },
  joker: { name: "Jokes at the wrong moment", fact: "You were very funny, and never when it would have helped.", at: {
    intro_elias: { as: c => c.flag.elias_power === "limited", who: ["elias"], text: `"Like an egg." Keep the keys yourself, so that he has to ask you first.`,
      reply: () => [habitSaid("elias", `Elias looks at you. "I've boiled one," he says. You can't tell whether he means it. He gives you the keys, one at a time, as if you might drop them. "You keep these," says Elias. "I'll ask you first. I'd like it to be a real answer, when I do."`)] },
    status: { as: c => c.flag.priority === "ration", who: ["mira", "lena"], pays: "supplies", text: `"Lunch." They'll take it as an order to ration the food.`,
      reply: () => [`Nobody laughs. Mira writes it down. Then she looks at the number for food, and she writes a smaller one underneath. "That is what comes first, then," says Lena. You hadn't meant it as an order. It turns out that they all are.`] },
    coat_measure: { as: c => c.flag.coat === "supper", who: ["elias"], text: `"Prison, probably. Or anywhere that I can sit down."`,
      reply: () => [habitSaid("elias", `Elias ties a knot for it. "They take your belt," he says. "So, a good waistband." He does your other wrist. It's some time before he says anything else. "And something that you could sit about in," says Elias. "I'll do it for supper. It's the same cut."`)] },
    vess_boarding: { as: c => c.flag.said_vess === "answer", who: ["vess"], text: `Make a joke of it. "You've missed supper."`,
      reply: () => [habitSaid("vess", `"By six years," says Vess. Then, half a beat later, she laughs. It gives her such a fright that she puts her hand up to her mouth, to find out where it came from. "Received," she says, through her fingers.`)] },
    faction_split: { as: c => c.flag.reckon === "public" && !c.flag.side, when: () => visibleLivingCrewCount() >= 3, warms: ["tomas", "amara", "lena", "elias", "mira", "sela"], text: `"Is it somebody's birthday?" That'll bring all of it out into the open.`,
      reply: () => [`Somebody laughs. It's at the wrong end of the room, and somebody at the other end asks what was funny. Then everybody's on their feet, and it's all out in the open, and you started it.`] }
  } }
};
const HABITS_MAX = 2, HABIT_WARMTH = 3;

function habitList(value) { return Object.keys(HABITS).filter(key => String(value || "").split("-").includes(key)).slice(0, HABITS_MAX); }
// Every value of the flag: one habit, or two in the order of HABITS.
function habitValues() { const keys = Object.keys(HABITS); return keys.flatMap((a, i) => [a, ...keys.slice(i + 1).map(b => `${a}-${b}`)]); }
function setHabits(value) { const list = habitList(value); if (list.length) state.flags.habits = list.join("-"); }

// Where a screen is full already, the habit's button stands in the place of the order that it copies. It does the same, and gives more (SUN-LATER-UPDATE-01).
const HABIT_ROOM_FOR = 7;
function habitChoices(id, list) {
  const full = list.filter(choiceHasItsPeople).length >= HABIT_ROOM_FOR, instead = new Map();
  const added = habitList(state.flags.habits).flatMap(key => {
    const { as, who = [], when, text, reply, trust = {}, warms = who } = HABITS[key].at[id] || {}, own = as && list.map(plainOrder).find(byOrder(as)); // plainOrder: src/other-orders.js
    if (!own || !choiceHasItsPeople(own) || !who.every(isAlive) || when && !when()) return [];
    const { reply: was, ...order } = own, more = { ...own.trust }, first = warms.find(isAlive);
    for (const name of new Set([...Object.keys(trust), ...(first ? [first] : [])])) more[name] = (more[name] || 0) + (trust[name] || 0) + (name === first ? HABIT_WARMTH : 0);
    const made = { ...order, text, reply: reply(own), trust: more, tag: key };
    if (!full) return [made];
    instead.set(own, made); return [];
  });
  return [...list.map(c => instead.get(plainOrder(c)) || c), ...added];
}
// Once the run's own numbers are on the buttons (weighedChoices, src/big-orders.js): where the order moves the ship, the habit's button gives
// more of one thing. How much more depends on the run, and it's always enough to be seen, though a gain counts for less on a ship that's doing well.
function habitsPay(id, list) {
  return list.map(c => {
    const at = c.tag && HABITS[c.tag] && HABITS[c.tag].at[id], effects = c.effects;
    if (!at || !effects || !["integrity", "cohesion", "supplies"].some(k => effects[k])) return c;
    const key = at.pays || "cohesion", was = effects[key] || 0, shown = n => n ? statChange(key, n) : 0;
    let now = was + (bigRun() ? 4 : 2);
    while (shown(now) <= shown(was) && now < was + 12) now++;
    const paid = { ...effects, [key]: now };
    if (!now) delete paid[key];
    return { ...c, effects: paid };
  });
}
function whatRemainsHabitsFact() { return habitList(state.flags.habits).map(key => HABITS[key].fact).join(" "); }

// The form: two at most. The rest can't be ticked until one of them is let go.
function readHabits() { return habitList([...document.querySelectorAll('input[name="commander-habit"]:checked')].map(box => box.value).join("-")).join("-"); }
whenPageReady(() => {
  const boxes = [...document.querySelectorAll('input[name="commander-habit"]')];
  for (const box of boxes) box.addEventListener("change", () => {
    const full = boxes.filter(b => b.checked).length >= HABITS_MAX;
    for (const b of boxes) b.disabled = full && !b.checked;
  });
});
