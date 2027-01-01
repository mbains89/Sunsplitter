// Sunsplitter — scenes-138.js
// SUN-HER-OWN-STORY-01 (L-097): Mira, Amara and Vess each come and find you, twice in a run, when they aren't your partner.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: tune, hair, tune_left, jar, jar_open, words, words_right
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-136.js, whose places and guards these use.
//   tune, jar          the quiet stretch between the vault order and Jiro's briefing, the vault at night, or the corridor.
//   words              once Vess is aboard: the corridor.
//   hair, jar_open     two corridor hours later at the earliest, or after the late crisis (herLate).
//   tune_left, words_right    after the late crisis has been answered (hisLate).
//   Two of the three have a story in a run (herStories), and a different one sits out in each of three runs. A partner has scenes of her
//   own already, so she gives her place to the next. They don't count as corridor hours, as the men's do:
//   with all four counted the corridor was so short that the late alarms came one on top of the other.
//   To take one out: take its lines out of LIVES_BEATS below.
// PRECONDITIONS: whoever it is alive and aboard, not the Commander's partner when it starts, and no promise to her broken.
// STATE WRITES: flags tune, tune_end, jar, jar_end, words, words_end, her_at (the corridor hour of the last first half); cohesion; trust and affinity for the one person; one memory each.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: each has one speaker, who is its cast. tune_left is for the runs where Mira has died, and nobody speaks for her;
//   the tag is in her writing. Amara and Vess can't die after theirs has started, so they have no such scene.
//   Elias and Amara speak in somebody else's scene only when they're alive.
// CANON: Mira mended a music box when she was nine, and it made her mother cry (src/scenes-58.js). Vess read her dead aloud every night for
//   2,191 nights. New here: whose hair it was; Amara's gran; a woman called Niamh who worked nights on Dawnbreak. How many died there stays unsaid.
// IMAGE: REUSE records_changeorders.jpg, mira_bunk_lamp.jpg, amara_berths_list.jpg, vess_transmission.jpg, and (people-free) corridor_variant_2.jpg and
//   berth_door_ajar.jpg. Wanted: a small music box made of steel strips, with a spoon for a handle; a big glass jar under a
//   bunk with a cloth tied over it; Vess in a hatch with a sheet of paper.
// CHRONOLOGY: a plain day in the middle of the run; a night some weeks later.
// ═════════════════════════════════════════════════════════════════

const HER_ORDER = { 1: ["mira", "vess", "amara"], 2: ["amara", "mira", "vess"], 3: ["vess", "amara", "mira"] };
const HER_FIRST = { mira: "tune", amara: "jar", vess: "words" };
function herShut(who) { return state.dead.includes(who) || !!state.romance[who] || (who === "amara" && !!state.romance.amara_tomas) || state.promises[who] === "broken"; }
function herStories() {
  if (ownStories()) return Object.keys(HER_FIRST).filter(who => ownHas(HER_FIRST[who])); // SUN-OWN-STORY-01, src/scenes-145.js
  return (HER_ORDER[state.flags.round] || HER_ORDER[1]).filter(who => state.flags[HER_FIRST[who]] || !herShut(who)).slice(0, 2);
}
function herDue(who, id) { return hisClear(id) && herStories().includes(who) && !state.flags[HER_FIRST[who]] && !hisJust(who); }
// Mira's and Amara's second halves may come before the crisis as well, when two hours of the corridor have gone by since the last first half.
function herLate(id) { return hisLate(id) || (hisCorridor(id) && hisClear(id) && act3SpineSpent() >= (state.flags.her_at || 0) + 2); }
function herStart(key) { if (!livesCast(key)) return "lives_back"; state.flags.her_at = act3SpineSpent(); }
function herQuiet(id) { return ["act2_spine_next", "act3_reckoning_pattern", "act3_vault_face"].includes(id) && !!state.flags.vault_sacrifice; }

Object.assign(LIVES_BEATS, {
  tune: { cast: ["mira"], due: id => (herQuiet(id) || hisCorridor(id)) && herDue("mira", id) },
  jar: { cast: ["amara"], due: id => (herQuiet(id) || hisCorridor(id)) && herDue("amara", id) },
  words: { cast: ["vess"], due: id => hisCorridor(id) && !nearlyAlone() && herDue("vess", id) },
  words_right: { cast: ["vess"], due: id => hisLate(id) && !!state.flags.words && !state.flags.words_end && !hisJust("vess") },
  hair: { cast: ["mira"], due: id => herLate(id) && !!state.flags.tune && !state.flags.tune_end && !hisJust("mira") },
  tune_left: { cast: [], due: id => hisLate(id) && !!state.flags.tune && !state.flags.tune_end && !isAlive("mira") },
  jar_open: { cast: ["amara"], due: id => herLate(id) && !!state.flags.jar && !state.flags.jar_end && !hisJust("amara") }
});

// ─── The endings and What Remains. Text only. ───
function herEndingLine() {
  const f = state.flags, lines = [];
  lines.push({
    nine: `There's a music box on your shelf. It plays for four seconds. There's a hair shut in the lid, gray at one end, and nobody has taken it out.`,
    dusted: `There's a music box on your shelf. ${isAlive("mira") ? `Mira comes in and dusts it. She doesn't mend it.` : `It plays for four seconds.`}`,
    played: `There's a music box on your shelf, and it plays for four seconds. ${visibleLivingCrewCount() > 1 ? `People have started to sing what comes after that. No two of them agree.` : `You've started to hum what comes after that.`}`,
    wound: `There's a music box on your shelf. You turn the handle most nights. It stops where it always stops.`,
    logged: `The fault log has one entry that isn't a fault. It's under OTHER, and it's about a hair.`
  }[f.tune_end]);
  if (isAlive("amara")) lines.push({
    step: `There's a cup on the deck outside your hatch. It gets filled once a week${nearlyAlone() ? `, for whoever couldn't come in` : `, and it's always empty in the morning, and nobody has ever seen anybody`}.`,
    crowd: `The second jar is under your bunk now. It talks at night. You've got used to the company.`,
    elias: isAlive("elias") ? `Elias inspects the space under your bunk once a week. He brings his own cup.` : `There's a jar under your bunk, and three cups. One of them was Elias's.`
  }[f.jar_end]);
  if (isAlive("vess")) {
    if (f.words === "yours") lines.push(`Aboard this ship, when a thing goes wrong, it has gone aw-ree. It's in the log that way.`);
    if (f.words_end) lines.push(`Vess reads her names out every night. There's one that she says twice, to be sure.`);
  }
  return lines.filter(Boolean).join("\n\n");
}
function herRemains(who) {
  const f = state.flags;
  if (who === "mira" && f.tune_end) return ` She made a music box out of what was in the store. She knew what had been wrong with the first one.`;
  if (who === "amara" && f.jar_end) return ` She hid a jar under your bunk, and swore that she'd never seen it before.`;
  if (who === "vess" && f.words_end) return ` She had one name wrong for six years, and she put it right.`;
  return "";
}

registerScenes({

  // ═══ Mira ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.tune | WRITES: tune by choice | DEATH: none | IMAGE: REUSE images/records_changeorders.jpg
  tune: {
    image: "images/records_changeorders.jpg",
    onEnter: () => herStart("tune"),
    get text() {
      if (toldAgain()) return `"Sit there," says Mira. "Don't look at me. Look at this."

It's a box about as big as a bar of soap. It has a row of steel strips in it, filed to different lengths, and a drum with pins in, and a handle that used to be a spoon.

"I mended one when I was nine," she says. "It had a hair in it. Then it played, for four seconds, and my mother heard it, and she cried. So I took it apart again, to find out what I'd done."

You ask her if she found out.

"No. And it never did more than the four seconds." She turns the box round, so that the handle's toward you. "I've made this one from memory. All the pins are right. But I don't know how fast it went. I was looking at my mother."

She has tried it herself, she says, and all she can hear is somebody turning a handle.

She puts her hands under the table. "I'd like you to do it," says Mira. "I'll know, if it's right."`;
      return `Mira is waiting for you in the records room, with the hatch shut. She has something on the desk in front of her, under a cloth.

"This isn't work," she says. You've never heard her say that before, and from the look of it neither has she.

She takes the cloth off. It's a music box. The comb is a set of steel gauges out of the drive store, filed down, and the handle's a spoon.

"I had a real one when I was nine," says Mira. "It had stopped. There was a hair wound round the shaft. I took it out, and it played for four seconds, and my mother came in and cried. So I took it apart again, to see what I'd done to her."

She has made this one out of her head. She doesn't forget where a pin goes.

"But I've only got the notes," she says. "I haven't got the speed. When I turn it, I count, and then it's just counting." She pushes it across the desk. "It has to be somebody who isn't me."

She shuts her eyes.

"Don't tell me how fast you're going," says Mira.`;
    },
    choices: [
      { text: "Turn it fast.", next: "lives_back", flag: { tune: "fast" }, affinity: { mira: 5 }, trust: { mira: 3 }, remember: "Mira made a music box out of steel gauges, and asked you to turn the handle.",
        reply: [`It's a dance. Neither of you had expected that. It's over almost before it starts.`, { who: "mira", text: `Mira opens her eyes. She's looking at her own foot, which has moved. "That isn't it," she says. "Do it again."` }] },
      { text: "Turn it slowly.", next: "lives_back", flag: { tune: "slow" }, affinity: { mira: 5 }, trust: { mira: 4 }, remember: "Mira made a music box out of steel gauges, and asked you to turn the handle.",
        reply: [`The notes come out one at a time, like somebody going past a door where a child's asleep.`, { who: "mira", text: `Mira has her hand flat on her chest. "Slower than that," she says.` }] },
      { text: "Turn it until it stops, and then hum what comes next.", next: "lives_back", flag: { tune: "hum" }, affinity: { mira: 7 }, trust: { mira: 3 }, remember: "Mira made a music box out of steel gauges. You hummed the part that she never heard.",
        reply: [`It stops in the middle, where it always did, and you go on without it. You don't know the tune. You're making it up, and it isn't very good.`, { who: "mira", text: `"That isn't what comes next," says Mira. She waits. You've stopped. "Go on," she says. "How does it end?"` }] },
      { text: "\"I'm no good at music, Mira.\"", next: "lives_back", flag: { tune: "no" }, trust: { mira: 2 },
        reply: [{ who: "mira", text: `"Neither am I," says Mira. "That's why it takes two." She puts the box in your hands anyway, and shows you how to hold it. "Have it on your shelf. If you turn it by accident, tell me how it went."` }] }
    ]
  },

  // PRE: LIVES_BEATS.hair | WRITES: tune_end by choice | DEATH: none | IMAGE: REUSE images/mira_bunk_lamp.jpg
  hair: {
    image: "images/mira_bunk_lamp.jpg",
    onEnter: () => { if (!livesCast("hair")) return "lives_back"; },
    get text() {
      return `"I've found the fault," says Mira.

She has asked you to come, and to bring the music box. You ask her which deck it's on.

"It isn't on a deck." She's sitting on her bunk with one lamp lit, and she moves over, so that there's room. "I've told people about that box for years. I say that the root cause was a hair, and they laugh. I've never known what was funny about it. I went through it again tonight, to see."

She takes the box from you, and holds it.

"It was a long one," she says. "I got it off the shaft with tweezers. It was gray. I went and fetched my mother, and held it up in front of her, and I said, 'This is what was wrong with it.'"

She turns the handle by about the width of a fingernail. One note comes out.

"My mother's hair was black," says Mira. "She had it short. The box was my grandmother's. She'd died in the spring."

She puts it down on the blanket, very carefully, between the two of you.

"I threw it away," she says. "I washed the tweezers."`;
    },
    choices: [
      { text: "\"You were nine.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { tune_end: "nine" }, affinity: { mira: 6 }, trust: { mira: 6 }, remember: "Mira worked out why the music box had made her mother cry.",
        reply: [{ who: "mira", text: `"I knew what color it was," says Mira. "I was old enough for that." Then she's quiet for some time. "Nine," she says, as if somebody had just read it out to her. She pulls out one of her own hairs. It has gone gray at one end. She shuts it in the lid.` }] },
      { text: "\"What did she say to you?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { tune_end: "dusted" }, affinity: { mira: 5 }, trust: { mira: 7 }, remember: "Mira worked out why the music box had made her mother cry.",
        reply: [{ who: "mira", text: `"She said it was a lovely repair." Mira looks at the box. "It only ever did four seconds, after I'd had it apart. She kept it on a shelf, and she dusted it. I used to ask her why she'd dust a thing that only half worked." It takes her a moment. "She never told me," says Mira. "She let me go on thinking that it was the tune."` }] },
      { text: "Don't say anything. Turn the handle.", next: "lives_back", effects: { cohesion: 1 }, flag: { tune_end: "played" }, affinity: { mira: 8 }, trust: { mira: 4 }, remember: "Mira worked out why the music box had made her mother cry.",
        reply: [`It plays its four seconds, and it stops where it always stops.`, { who: "mira", text: `"That's the speed," says Mira. She has her sleeve over her eyes. "Whatever you did then. Do that." You do it until the lamp goes down.` }] }
    ]
  },

  // PRE: LIVES_BEATS.tune_left | WRITES: tune_end by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  tune_left: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { if (isAlive("mira")) return "lives_back"; },
    get text() {
      return `The music box is on your shelf. You haven't touched it since Mira died.

There's a tag on the back of it, on a loop of wire. She put one on everything that she ever mended, and you'd stopped seeing them. You turn it round to the light.

FAULT, it says, in her capitals. HAIR IN SHAFT. LONG. GRAY. REMOVED.

There's a second line underneath. It's in a different pen, and the letters aren't so straight.

IT WAS MY GRANDMOTHER'S. SO WAS THE BOX. NOT A FAULT.

She'd been going to tell you. She has written your name on the other side, and a time, and it was the day after.`;
    },
    choices: [
      { text: "Copy it into the fault log, and close it for her.", next: "lives_back", flag: { tune_end: "logged" }, remember: "Mira left a tag on the music box, about whose hair it was.",
        reply: [`The log won't take it without a cause. You go all the way down the list, and all the way back up. There's one at the bottom that says OTHER.`] },
      { text: "Turn the handle.", next: "lives_back", flag: { tune_end: "wound" }, remember: "Mira left a tag on the music box, about whose hair it was.",
        reply: [`It plays its four seconds, and it stops where it always stops. You wait for somebody to tell you that you did it too fast.`] }
    ]
  },

  // ═══ Amara ════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.jar | WRITES: jar by choice | DEATH: none | IMAGE: REUSE images/amara_berths_list.jpg
  jar: {
    image: "images/amara_berths_list.jpg",
    onEnter: () => herStart("jar"),
    get text() {
      const where = isAlive("elias") ? `"Where's the one place on this ship that Elias won't look?"` : `"Where's the one place on this ship that nobody would look?"`;
      const why = isAlive("elias") ? `"He'll look at your bunk, love. He'd never look under it. He'd die of the shame."` : `"Under your bunk," she says, before you can think of anywhere. "Who'd dare?"`;
      if (toldAgain()) return `There's somebody under your bunk.

It's Amara. All you can see of her is boots. "Shut the hatch," she says.

You shut it. She comes out backward, with dust in her hair, and she's very pleased with herself. There's a big glass jar in there now, with a cloth tied over the top of it. It goes blip.

"Peelings," says Amara. "Sugar, a bit of yeast, and a few things you'd be happier not knowing. In a couple of weeks that'll be a drink. Or we'll need a new deck."

She comes from a long line of it, she tells you. Her gran had a jar behind the turf, and on the days when the guards came to look for it she'd put it in the pram, with Amara on top.

"I was a great hiding place," she says. "They used to tickle my feet." She sits down on your bunk, and gives the blanket a tug, so that it hangs over the edge. "Everybody aboard has told me the worst thing they ever did. I thought it was time I had one."

The jar goes blip again.

"You'll get used to that," says Amara.`;
      return `Amara catches you by the sleeve, in between the bunks. She has something big rolled up in a blanket, and she's walking like a woman with a stolen goose.

${where} she says.

You don't know. She does.

${why}

It's a glass jar with a cloth tied over the top. There are peelings in it, and sugar, and something gray that she got off the inside of a pipe. She goes down on her knees and pushes it in as far as it'll go. It makes a noise. It goes blip.

"My gran did it in the shed, behind the turf," says Amara. "And the guards came round of a Friday. So on a Friday the jar went in the pram, and I went in on top of it. They'd lean in and say what a good quiet child I was, and me half cut on the fumes."

She sits back on her heels. She has dirt on her chin.

"They all come to me, you know, to own up to things," she says. "Every one of you. I've a head full of what everybody did. I'd love to have done something myself." She pulls the blanket down, so that it hides the jar. "And I'd like it to be something really stupid."

Blip, says the jar.`;
    },
    choices: [
      { text: "\"I'm the Commander. I can't have this under my bunk.\"", next: "lives_back", flag: { jar: "rules" }, affinity: { amara: 5 }, trust: { amara: 2 }, remember: "Amara hid a jar of something under your bunk.",
        reply: [{ who: "amara", text: `"You can't, no," says Amara. "It's a disgrace." She's already at the hatch. "If anybody asks me, I'll say you were very strict."` }] },
      { text: "\"What do I say when somebody hears it?\"", next: "lives_back", flag: { jar: "noise" }, affinity: { amara: 6 }, trust: { amara: 3 }, remember: "Amara hid a jar of something under your bunk.",
        reply: [{ who: "amara", text: `"Tell them it's your stomach," says Amara. She gives you a pat on it. "They'll believe you, love. We've all been worried about your stomach."` }] },
      { text: "Push it in farther, and put your boots in front.", next: "lives_back", flag: { jar: "boots" }, affinity: { amara: 8 }, trust: { amara: 3 }, remember: "Amara hid a jar of something under your bunk, and you helped.",
        reply: [{ who: "amara", text: `"Now you're in it as deep as I am," says Amara. She spits in her palm, and holds it out, and she isn't joking. You shake on it.` }] }
    ]
  },

  // PRE: LIVES_BEATS.jar_open | WRITES: jar_end by choice | DEATH: none | IMAGE: REUSE images/berth_door_ajar.jpg (people-free)
  jar_open: {
    image: "images/berth_door_ajar.jpg",
    onEnter: () => { if (!livesCast("jar_open")) return "lives_back"; },
    get text() {
      const caught = isAlive("elias") ? `Elias is in your hatch before you've got both feet on the deck. He looks at you. He looks at what's running out from under your bunk, and at the cloth, which is on the ceiling. Then he looks at Amara, who has come up behind him in her socks with a mop.

"Condensation," says Elias. He writes it down, and he goes away.` : `You're still looking at the cloth, which is on the ceiling, when Amara comes round the side of the hatch in her socks. She has brought a mop.

"I heard it from the ${bayBare() ? "far end of the bay" : "bean rows"}," she says. "I came as fast as I could without running. You'd never run. It's as good as a confession."`;
      return `At four in the morning something goes bang under your bunk. After that there's a smell.

${caught}

There's half of it left. She pours it into medicine cups, through a sock, and she swears that it's a clean one. You both lean over and breathe in, and it's some time before either of you can talk.

"That's it," says Amara. Her eyes are streaming. "That's it exactly. God, it's desperate."

She has poured three.

"Gran put the first cup of every jar out on the back step," she says. "It was for whoever couldn't come in. She never said who that was, and it was always empty by the morning." She turns the third cup round by the rim. "I was thirty years old before I thought about the dog."`;
    },
    get choices() {
      const list = [
        { text: "\"Who would you put it out for?\"", next: "lives_back", effects: { cohesion: 1 }, flag: { jar_end: "crowd" }, affinity: { amara: 5 }, trust: { amara: 7 }, remember: "The jar under your bunk went off at four in the morning.",
          reply: [{ who: "amara", text: `"There's a crowd of them now, love," says Amara. "They'd want a bucket." She looks into the cup for a while. "My brother would've had the lot, and then been sick on the step." It makes her laugh. She has to sit down on your bunk to do it, and she stays there until the shift bell.` }] },
        { text: "Put it on the deck, outside the hatch.", next: "lives_back", effects: { cohesion: 1 }, flag: { jar_end: "step" }, affinity: { amara: 8 }, trust: { amara: 4 }, remember: "The jar under your bunk went off at four in the morning. You put a cup out, like Amara's gran.",
          reply: [`In the morning it's empty. It has been washed as well, and dried, and put back exactly where it was.`, { who: "amara", text: `Amara turns it over and looks at the bottom. "Well, that was no dog," she says.` }] }
      ];
      if (nearlyAlone()) list.pop(); // somebody else has to have drunk it
      if (isAlive("elias")) list.splice(1, 0, { text: "\"I think that one's Elias's.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { jar_end: "elias" }, affinity: { amara: 6, elias: 3 }, trust: { amara: 4, elias: 2 }, remember: "The jar under your bunk went off at four in the morning. Elias called it condensation.",
        reply: [{ who: "elias", text: `He's at the bend in the corridor, where he can see your hatch. He looks at the cup, and then both ways. He drinks it standing up. "It takes paint off," says Elias, when he can. He holds out the cup.` }] });
      return list;
    }
  },

  // ═══ Vess ═════════════════════════════════════════════════════════

  // PRE: LIVES_BEATS.words | WRITES: words by choice | DEATH: none | IMAGE: REUSE images/vess_transmission.jpg
  words: {
    image: "images/vess_transmission.jpg",
    onEnter: () => herStart("words"),
    get text() {
      if (toldAgain()) return `"Radio check," says Vess, as you go past the relay bay. She means you.

She has a sheet of paper, and she reads from it. "Yatchet," she says. "Choyer. Collo-nell. Aw-ree." She looks up. "How many of those did you receive?"

You tell her that you got one. You think that it was a boat.

"One in four." She writes it down. "I've read a lot, Commander. There wasn't much else on Dawnbreak. But there were only so many people to talk to, and then there was me. So there are words that I've only ever seen." She looks at the paper. "I've been saying them aboard this ship for some time. Nobody reported a fault. Yesterday I said one at supper, and everybody was very kind."

Half a beat.

"There was a gap first," says Vess. "I do radio, Commander. I notice a gap."

She gives you the paper, and stands with her hands behind her back.

"Read them to me," she says. "I'll repeat. Don't be kind."`;
      return `"Request," says Vess. She has put her arm across the door of the relay bay, so that you can't get by. "I need you to say some words."

She gives you a sheet of paper. It's covered on both sides.

YACHT, it says. CHOIR. COLONEL. AWRY. Next to each one she has written down how she's been saying it. You get as far as YATCH-ET.

"I've read all of those," says Vess. "I've never heard them. There weren't many people on Dawnbreak, and they only ever talked about the same things, and then it was me." She has gone pink round the ears, but she doesn't look away. "This ship had been reporting no fault. Then I said one at supper yesterday, and everybody was very kind about it."

You remember that. You'd thought that nobody would tell her.

"So now I don't know how long it's been," she says. "I've been here for weeks. I use a lot of words."

She gets herself a pencil.

"Go down the list," says Vess. "I'll say again after you. If it's bad, say that it's bad."`;
    },
    choices: [
      { text: "\"Say the one from supper again.\"", next: "lives_back", flag: { words: "supper" }, affinity: { vess: 7 }, trust: { vess: 3 }, remember: "Vess gave you a list of words that she'd only ever read, and you said them for her.",
        reply: [{ who: "vess", text: `"I said that the soup was the eppy-tome of soup," says Vess. She waits. You're doing your best. "They all agreed with me," she says, and that's what finishes you, and then it finishes her. She laughs like somebody trying out a door. It's some time before you get to the list.` }] },
      { text: "Read them out, one at a time, and don't laugh.", next: "lives_back", flag: { words: "straight" }, affinity: { vess: 4 }, trust: { vess: 6 }, remember: "Vess gave you a list of words that she'd only ever read, and you said them for her.",
        reply: [{ who: "vess", text: `She gives you each one back until she's got it. It goes well until you get to the colonel. "Say again?" says Vess. You say it again. She looks at the paper, and then she looks at you. "There isn't an R in it," she says. "Who signed that off?"` }] },
      { text: "\"Some of these are better your way.\"", next: "lives_back", flag: { words: "yours" }, affinity: { vess: 6 }, trust: { vess: 4 }, remember: "Vess gave you a list of words that she'd only ever read. You kept some of them her way.",
        reply: [{ who: "vess", text: `You go down the page together, and put a tick by the ones to keep. AW-REE gets two. "Local variant," says Vess, writing. "Approved by the Commander." She reads it over, and she stands up a bit taller. "I'll inform the crew."` }] }
    ]
  },

  // PRE: LIVES_BEATS.words_right | WRITES: words_end by choice | DEATH: none | IMAGE: REUSE images/corridor_variant_2.jpg (people-free)
  words_right: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => { if (!livesCast("words_right")) return "lives_back"; },
    get text() {
      const told = isAlive("amara") ? `"Amara came past tonight while I was reading," she says. "She stopped. She asked if she could see it written down." It takes Vess a moment to go on. "It's Neeve," she says. "It's an Irish name. It's Neeve."` :
        `"I went through the ship's book of names tonight," she says. "Because of the other words. I thought I'd check." It takes Vess a moment to go on. "It's Neeve," she says. "It's an Irish name. It's Neeve."`;
      return `Vess is sitting on the deck, along from your hatch, with a log shut on her knees. She should have been asleep hours ago.

"I've got one more," she says. "It wasn't on the list. I didn't know it was wrong."

You sit down next to her.

She still reads her dead out every night, in order, as she did on Dawnbreak. She'd heard people say all of those names, she tells you, except for one. There was a woman who worked nights in the growing decks. Vess was asleep when she was up. They never met, and nobody she knew ever talked about her. So she had her off the register.

She opens the log, and puts her finger under it. NIAMH, it says.

"I read it the way it's written," says Vess. "Nee-am."

${told}

She shuts the log again. She answers most things before you've finished asking. This time there's a long gap, and it's all hers.

"Two thousand, one hundred and ninety-one nights," says Vess. "I was calling somebody else."`;
    },
    choices: [
      { text: "\"She'd have known who you meant.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { words_end: "known" }, affinity: { vess: 6 }, trust: { vess: 6 }, remember: "Vess had been reading one name wrong for six years.",
        reply: [{ who: "vess", text: `Vess thinks about it. "My mother used to go through five wrong names before she got to mine," she says. Half a beat. "I'd be there by the second one."` }] },
      { text: "\"Say it now.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { words_end: "said" }, affinity: { vess: 5 }, trust: { vess: 7 }, remember: "Vess had been reading one name wrong for six years. She said it right.",
        reply: [{ who: "vess", text: `She doesn't open the log for it. "Niamh," says Vess. It comes out right, and not very loud. Then she holds still with her head on one side, the way she does at the radio. After a while she nods, as if that was all she'd been expecting. "Sent," she says.` }] },
      { text: "\"Then she's the one you looked at.\"", next: "lives_back", effects: { cohesion: 1 }, flag: { words_end: "looked" }, affinity: { vess: 7 }, trust: { vess: 5 }, remember: "Vess had been reading one name wrong for six years.",
        reply: [{ who: "vess", text: `"Confirmed," says Vess slowly. "I had the others by heart. I'd get to hers, and I'd have to open the log and look." She opens it again, and finds the place without trying. The page is worn soft there. "So she had the most time," she says. "Nobody else got looked at."` }] }
    ]
  }
});
