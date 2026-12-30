// Sunsplitter — scenes-144.js
// SUN-MEN-EARLY-01: time with the men from the first days. The Commander and Elias get a sofa stuck in a corridor, and people start to sit on it.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: sofa, sofa_new, sofa_out
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, like those in scenes-139.js.
//   sofa      among the first alarms, before the ring breaks: Elias wants help to carry a sofa.
//   sofa_new  the first night aboard of whoever comes first, Tomas or Jiro. He's on it.
//   sofa_out  two corridor hours after the last group story at the earliest, or after the late crisis (bandBack): it was never stuck.
//   The three take one of the corridor's hours between them (bandTaken, scenes-139.js).
//   To take them out: take their lines out of LIVES_BEATS below.
// PRECONDITIONS: Elias living, for the first. After that he's in it if he's living and on terms with you, and it waits if he isn't on terms (hisShut).
// STATE WRITES: flags sofa, sofa_new, sofa_end; cohesion; trust and affinity for the men; one memory each. No price.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: every name is read from isAlive or bandMen. If Elias has died, he's only in what he left in his locker.
// CANON: friendship, and nobody is flirting. Elias eats standing up. He wants people to stop somewhere, and he doesn't say so. Tomas had enough of doors
//   in the annex. Jiro wants company, and he offers a seat instead of saying so.
// IMAGE: REUSE elias_waiting_hatch.jpg, tomas.jpg, jiro.jpg, corridor_bunks_music.jpg (people-free). Wanted: a sofa, still in its plastic, jammed across
//   a dark corridor.
// CHRONOLOGY: a night in the first days; the first rescue, or the second; months later.
// ═════════════════════════════════════════════════════════════════

function sofaElias() { return isAlive("elias") && !hisShut("elias"); }
function sofaWaits() { return isAlive("elias") && hisShut("elias"); }
// Whose first night it is, in front of scene `id`: the stop after Tomas's rescue, or Jiro's first watch.
function sofaNewcomer(id) { return { act2_spine_next: "tomas", observation_nightshift: "jiro" }[id]; }

livesAhead({ // scenes-139.js
  sofa: { cast: ["elias"], due: id => Object.values(EVENT_GROUPS.act1.entries).includes(id) && eventsLeft(EVENT_GROUPS.act1).length < 3 && !state.flags.sofa && !hisJust("elias") },
  sofa_new: { cast: [], due: id => { const who = sofaNewcomer(id); return !!who && !!state.flags.sofa && !state.flags.sofa_new && isRecovered(who) && isAlive(who) && !sofaWaits() && hisClear(id); } },
  sofa_out: { cast: [], due: id => bandBack(id) && !!state.flags.sofa && !state.flags.sofa_end && !sofaWaits() && !BAND.some(hisJust) }
});

// ─── The endings and What Remains. Text only. ───
function sofaEndingLine() {
  return { stuck: `There's a sofa across the corridor by the berths, and ${visibleLivingCrewCount() ? "everybody has to climb" : "you have to climb"} over it. If anybody asks, it's stuck.`,
    room: `There's a sofa in the common area. The plastic has gone from the middle of it, where people sit.`,
    legs: `Somewhere behind the ship there are four short wooden legs. They're going the same way that you are.` }[state.flags.sofa_end] || "";
}
function sofaRemains(who) {
  const f = state.flags, first = ["slept", "asked", "pass"].includes(f.sofa_new) ? "tomas" : f.sofa_new ? "jiro" : "";
  if (who === "elias" && f.sofa_end) return ` He told everybody that the sofa was stuck. He'd had the legs off it since the second night.`;
  if (who === "elias" && f.sofa) return ` He got a sofa stuck in a corridor once, and he said that it was a checkpoint.`;
  if (who === first) return who === "tomas" ? ` He shared out his last ration bar on his first night aboard.` : ` He proved that the sofa couldn't have got into the corridor, and then he sat down on it.`;
  return "";
}

registerScenes({

  // PRE: LIVES_BEATS.sofa | WRITES: sofa by choice | DEATH: none | IMAGE: REUSE images/elias_waiting_hatch.jpg
  sofa: {
    image: "images/elias_waiting_hatch.jpg",
    onEnter: () => { if (!isAlive("elias")) return "lives_back"; },
    get text() {
      const n = visibleLivingCrewCount() + 1, word = k => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][k];
      const open = toldAgain() ? `It's midnight, and Elias is walking backward past your hatch with one end of a sofa. Nobody has got the other end. He wants to know if you're busy.`
        : `Elias is at your hatch at midnight. He wants you to help him carry a sofa.`;
      return `${open}

It comes from the passenger lounge on Deck 2. It still has the plastic on, because nobody has ever sat on it. "There are ${word(n)} of us," says Elias, "and ${word(n - 1)} chairs in the common area."

"You eat standing up," you say.

"Yes," says Elias. "There are ${word(n - 1)} chairs."

So you take the other end. He goes first, and he calls out the corners. "Left. Your left. Down. The other down." It goes very well for two decks.

Then you get to the bend by the berths, and it stops. You try it on its side, and you try it on its back. Every time, it goes in a bit further. By one in the morning it's jammed right across the corridor with its feet off the floor, and it won't go forward and it won't go back.

You're on one side of it, and Elias is on the other. You can see him from the eyes up.

"I measured the sofa," says Elias. He has a look at the walls. "I didn't measure this."`;
    },
    choices: [
      { text: "Push it as hard as you can, together, on three.", next: "lives_back", effects: { cohesion: 2 }, flag: { sofa: "push" }, affinity: { elias: 6 }, trust: { elias: 3 }, remember: "You and Elias got a sofa stuck in the corridor by the berths.",
        reply: [{ who: "elias", text: `He goes on two, and you go on three. There's a bang, and the sofa moves about a hand's width, and now you can't get a finger down either side of it. "That's in," says Elias.\n\nIn the morning everybody has to climb over it to get to breakfast. He tells them that it's a checkpoint.` }] },
      { text: "Give up, and sit on it where it is.", next: "lives_back", effects: { cohesion: 2 }, flag: { sofa: "sat" }, affinity: { elias: 5 }, trust: { elias: 4 }, remember: "You and Elias got a sofa stuck in the corridor by the berths.",
        reply: [{ who: "elias", text: `You climb up and sit down. The plastic creaks. After a while Elias climbs up on his side and leans on the arm. "I'm not sitting," he says. You stay there for an hour, and neither of you says one word about the ship.\n\nIn the morning everybody has to climb over it to get to breakfast. He tells them that it's a checkpoint.` }] },
      { text: "Tell him that you'll have to saw it in half.", next: "lives_back", effects: { cohesion: 2 }, flag: { sofa: "saw" }, affinity: { elias: 7 }, trust: { elias: 2 }, remember: "You and Elias got a sofa stuck in the corridor by the berths.",
        reply: [{ who: "elias", text: `"Nobody's sawing it," says Elias. It's the loudest you've ever heard him. He puts his hand on the plastic. "It's new," he says.\n\nIn the morning everybody has to climb over it to get to breakfast. He tells them that it's a checkpoint.` }] }
    ]
  },

  // PRE: LIVES_BEATS.sofa_new | WRITES: sofa_new by choice | DEATH: none | IMAGE: REUSE images/tomas.jpg or images/jiro.jpg, whoever is on it
  sofa_new: {
    get image() { return `images/${sofaNewcomer(state.flags.lives_next) || "tomas"}.jpg`; },
    onEnter: () => { const who = sofaNewcomer(state.flags.lives_next); if (!who || !isAlive(who)) return "lives_back"; },
    get text() {
      const elias = sofaElias();
      if (sofaNewcomer(state.flags.lives_next) === "jiro") return `Jiro is measuring the sofa. It's three in the morning, and he only came aboard yesterday, and he wants to know how it got into the corridor.

"It's two hundred and ten centimeters long," says Jiro. "The corridor's a hundred and eighty, and there's a bend in it. I've drawn it. It isn't possible."

${elias ? `"It got in," says Elias, from the other side. He's on his rounds.

Jiro holds the drawing up, so that Elias can see it over the back.

"I was there," says Elias.` : `"It got in," you say. "There were two of us."

"Who was the other one?" says Jiro.

You tell him about Elias. It takes a while. Jiro listens to all of it, and then he writes something on the drawing, very small, by the end that was carried backward. It says E. KANE.`}

Jiro crosses something out. Then he sits down at one end, very straight, with his ruler on his knee.

"It's a sofa for three," says Jiro. "It's on the label." He looks at the place next to him, and he doesn't look at you. "I'm only saying what's on the label."`;
      return `Tomas is lying on the sofa in the dark, in somebody else's boots. He came aboard yesterday, and he has a berth of his own, and he can't sleep in it.

"It's got a door," says Tomas. "I've had about enough of doors." He sits up, so that there's room for you. "I've been trying to work out what this is doing in the middle of a corridor, and I didn't like to ask, in case it was a custom."

${elias ? `"It's stuck," you say.

"It's a checkpoint," says Elias, out of the dark on the other side. He's on his rounds.

"Then I ought to have something to show you," says Tomas. He goes through all his pockets, one after the other. What he has got is half a ration bar. It's the one that he was keeping for last, when he was out there on his own. He breaks it in three, on his knee, and he holds a piece up over the back of the sofa until a hand comes and takes it.

It tastes of pocket. You all eat it as if it were supper.` : `"It's stuck," you say. "Elias and I were carrying it."

"Which one's Elias?" says Tomas.

You tell him. It takes a while. Tomas goes through his pockets, and what he has got is half a ration bar. It's the one that he was keeping for last, when he was out there on his own. He breaks it in three, and he gives you a piece, and he puts one on the arm of the sofa.

It tastes of pocket. You both eat it as if it were supper.`}`;
    },
    get choices() {
      const elias = sofaElias(), jiro = sofaNewcomer(state.flags.lives_next) === "jiro", who = jiro ? "jiro" : "tomas";
      const pick = (value, text, reply, a, t) => ({ text, next: "lives_back", effects: { cohesion: 2 }, flag: { sofa_new: value }, affinity: elias ? { [who]: a, elias: 3 } : { [who]: a }, trust: { [who]: t },
        remember: jiro ? "On his first night aboard, Jiro proved that the sofa couldn't have got into the corridor." : "On his first night aboard, Tomas couldn't sleep. You sat on the stuck sofa with him.", reply: [{ who, text: reply }] });
      if (jiro) return [
        elias ? pick("sat", "Sit down, and make Elias sit down as well.", `You sit in the middle. Elias climbs over the back and sits on what's left of the edge, with both feet on the floor. "Three," says Jiro, and he ticks it.\n\nElias stays for four minutes. Jiro writes that down too.`, 6, 4)
          : pick("sat", "Sit down next to him.", `You sit in the middle. That leaves one place. "Two," says Jiro, and he puts his ruler down on the empty bit, so that nobody else will take it.`, 6, 4),
        pick("ruler", "Hold the other end of his ruler, and work it out with him.", elias ? `You're at it until five. It's out by thirty centimeters, whichever way you turn it. "How hard did you push?" says Jiro.\n\n"Hard," says Elias.\n\nJiro writes down HARD, and he underlines it. He looks happier than he has since you got him back.` : `You're at it until five. It's out by thirty centimeters, whichever way you turn it. "How hard did you push?" says Jiro.\n\n"Hard," you say.\n\nJiro writes down HARD, and he underlines it. He looks happier than he has since you got him back.`, 5, 6),
        pick("cups", "Tell him that whoever sits here at night has to bring something.", `Jiro nods. He doesn't ask who made the rule. The next night there are three cups along the back of the sofa. He has drawn a circle for each of them to stand in, and one of the circles has your name in it.`, 7, 3)
      ];
      return [
        pick("slept", "Stay until he goes to sleep.", elias ? `He's telling you about beans, and he goes to sleep in the middle of a bean. He goes over sideways, onto Elias, who had only leaned over to hear.\n\nElias doesn't move until six. "He was asleep," says Elias, when anybody asks.` : `He's telling you about beans, and he goes to sleep in the middle of a bean. He goes over sideways, onto your shoulder. You don't move until six. You find that you don't mind.`, 6, 4),
        pick("asked", "Ask him what he did all day, out there on his own.", elias ? `"I gave the bolts names," says Tomas.\n\n"How many bolts?" says Elias.\n\n"A hundred and twelve." He looks round at the dark. "It's a silly thing to miss. There was one called Roger. He was loose."\n\nNobody says anything. Then there's a noise from the other side of the sofa, and it's Elias, trying not to laugh.` : `"I gave the bolts names," says Tomas. "A hundred and twelve of them. There was one called Roger." He thinks about Roger. "He was loose," he says.\n\nYou laugh so much that somebody bangs on the wall.`, 5, 6),
        pick("pass", "Tell him that nobody gets past here at night without a pass.", elias ? `"Quite right," says Tomas, with his hand on his heart.\n\nIn the morning there's a card under his plate, in square capitals. TOMAS. ONE PERSON. ALL HOURS. KANE. He keeps it in his top pocket, and he shows it to everybody, whether they've asked or not.` : `"Quite right," says Tomas, with his hand on his heart.\n\nYou write him one before breakfast, and you put it under his plate. TOMAS. ONE PERSON. ALL HOURS. He keeps it in his top pocket, and he shows it to everybody, whether they've asked or not.`, 7, 3)
      ];
    }
  },

  // PRE: LIVES_BEATS.sofa_out | WRITES: sofa_end by choice | DEATH: none | IMAGE: REUSE images/corridor_bunks_music.jpg (people-free)
  sofa_out: {
    image: "images/corridor_bunks_music.jpg",
    onEnter: () => { if (!state.flags.sofa || sofaWaits()) return "lives_back"; bandMore(); },
    get text() {
      const men = bandMen(), elias = men.includes("elias"), tomas = men.includes("tomas"), jiro = men.includes("jiro"), long = state.flags.months ? "months" : "weeks";
      if (!isAlive("elias")) return `You sit down on the sofa in the corridor by the berths, and it moves.

It has been stuck there for ${long}, since the night that you and Elias tried to carry it. Everybody climbs over it. Now it has slid a whole meter, without a sound, and it has taken you with it.

You get down on the deck with a torch. It hasn't got any legs.

They're in Elias's locker, right at the back, rolled up in a sock. There are four of them, with the screws in a twist of paper. He has put a label on it, in square capitals. LEGS, SOFA. TOOK OFF SECOND NIGHT. LEAVE IT WHERE IT IS. THEY STOP HERE. THEY DON'T STOP ANYWHERE ELSE.${men.length ? `

You read it out to ${bandNames(men)}, sitting there, with your feet up on the wall. Nobody says anything for a while.` : ""}`;
      const why = `"Second night," says Elias. "Four screws."

You ask him why he never told anybody.

"Nobody stopped in the common area," says Elias. "They'd get a cup and go. Here they stop." He finishes his soup. "And I can see both ends of the corridor."`;
      const before = `The sofa has been stuck in the corridor by the berths for ${long}. Everybody climbs over it, and most of them have a favorite end.`;
      if (!tomas && !jiro) return `${before}

Tonight you sit down on it with your soup, and it moves. It slides a whole meter, without a sound, and it takes you with it.

Elias is leaning on the wall across from you, eating his. He doesn't look surprised. You get down on the deck and look underneath. It hasn't got any legs.

${why}`;
      return `${before}

${jiro ? `Tonight Jiro is going to get it out. He has a drawing, with fourteen steps on it, ${tomas ? "and he has brought Tomas to lift" : "and he has brought you to lift"}. Elias has come to watch. He's eating his soup, standing up.

"Step one," Jiro reads. "Take off the legs."` : `Tonight Tomas is going to get it out. He has thought of something, he says, and it's so simple that he's ashamed. Elias has come to watch. He's eating his soup, standing up.

"We take off the legs," says Tomas.`}

${tomas ? `Tomas lies down` : `You lie down`} on the deck with a torch and ${tomas ? "looks" : "look"} up underneath. It takes some time. ${tomas ? `"It hasn't got any legs," says Tomas.` : `"It hasn't got any legs," you say.`}

Everybody looks at Elias. Elias looks at his soup.

${jiro ? `Jiro` : `Tomas`} puts one finger on the arm of the sofa, and he pushes. It slides a whole meter down the corridor, without a sound.

${why}`;
    },
    get choices() {
      const men = bandMen(), elias = men.includes("elias"), jiro = men.includes("jiro"), tomas = men.includes("tomas"), mates = tomas || jiro;
      const say = text => elias ? [{ who: "elias", text }] : [text];
      const pick = (value, text, reply, a, t) => ({ text, next: "lives_back", effects: { cohesion: 2 }, flag: { sofa_end: value }, ...(men.length ? { affinity: Object.fromEntries(men.map(who => [who, a])), trust: Object.fromEntries(men.map(who => [who, t])) } : {}),
        remember: elias ? "The sofa in the corridor was never stuck. Elias had taken the legs off." : "The sofa in the corridor was never stuck. Elias had taken the legs off, and he'd left a label.", reply });
      const list = [
        pick("stuck", "Push it back exactly where it was, and tell nobody.", elias ? say(`${jiro ? `Jiro has already marked the place on the deck, in pencil, to the millimeter. ` : ``}You push it back, and ${mates ? "you all get on it" : "you get back on it"}, and it creaks.\n\n${isAlive("lena") ? `Lena comes along, and climbs over ${mates ? "all of you" : "you both"}. "Is that thing still stuck?" she says.` : `Somebody calls down the corridor to ask if that thing's still stuck.`}\n\n"Yes," says Elias.`)
          : [`You push it back, and you put the sock where you found it. ${visibleLivingCrewCount() ? "Whenever anybody asks after that, it's stuck." : "It's still a sofa for three."}`], 5, 5),
        pick("room", "Put the legs back on, and carry it through to the common area.", elias ? say(`He has the legs under his bunk, wrapped up in a cloth. Nobody measures anything this time. It goes round the bend in one go.\n\nThat night there are people on it with cups in their hands, and none of them goes anywhere. Elias stands behind it. After a while he puts one hand on the back.`)
          : [`It goes round the bend in one go, and there's nobody walking backward in front of you to call out the corners. You say them yourself. Left. Your left.\n\nYou put it where he wanted it. That makes enough places for everybody.`], 5, 4)
      ];
      if (elias && mates) list.push(pick("legs", "Throw the legs out of the airlock, so that nobody can ever move it.", say(`You all go down to the lock together. ${tomas ? `Tomas says a few words. "They were good legs," he says. "They carried a great deal, for one night."` : `Jiro reads out the serial number.`} Elias takes off a hat that he isn't wearing.\n\n${jiro ? `Jiro works out where they'll be in a hundred years. ` : ``}Then you go back up, and you all sit down.`), 7, 3));
      return list;
    }
  }
});
