// Sunsplitter — scenes-147.js
// SUN-MEN-EARLY-01: time with the men from the first days. The Commander and Elias get a sofa stuck in a corridor, and people start to sit on it.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: sofa, sofa_new, sofa_out
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, like those in scenes-139.js.
//   sofa      among the first alarms, before the ring breaks: Elias wants help to carry a sofa.
//   sofa_new  the first night aboard of whoever comes first, Tomas or Jiro. He's on it.
//   sofa_out  two corridor hours after the last group story at the earliest, or after the late crisis (bandBack): it was never stuck.
//   They don't take an hour of the corridor's: counting one made the rarest private hours rarer, and the run no shorter.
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
function sofaFirst() { const how = state.flags.sofa_new; return ["slept", "asked", "pass"].includes(how) ? "tomas" : how ? "jiro" : ""; }
function sofaRemains(who) {
  const f = state.flags, first = sofaFirst();
  if (who === "elias" && f.sofa_end) return ` He told everybody that the sofa was stuck. He'd had the legs off it since the second night.`;
  if (who === "elias" && f.sofa) return ` He got a sofa stuck in a corridor once, and he said that it was a checkpoint.`;
  if (who === first) return who === "tomas" ? ` He shared out his last ration bar on his first night aboard.` : ` He proved that the sofa couldn't have got into the corridor, and then he sat down on it.`;
  return "";
}

// The longest is about 80 words before the buttons and 40 in an answer: the measure of the new turn (2026-12-30).
registerScenes({

  // PRE: LIVES_BEATS.sofa | WRITES: sofa by choice | DEATH: none | IMAGE: images/sofa.jpg
  sofa: {
    image: "images/sofa.jpg",
    onEnter: () => { if (!isAlive("elias")) return "lives_back"; },
    get text() {
      const n = visibleLivingCrewCount() + 1, word = k => ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][k];
      return `${toldAgain() ? `It's midnight. Elias is going backward past your hatch with one end of a sofa, and he wants you on the other.` : `Elias is at your hatch at midnight. He wants help to carry a sofa to the common area.`} "There are ${word(n)} of us," he says, "and ${word(n - 1)} chairs."

It goes well as far as the bend by the berths. There it jams, right across the corridor. You're on one side of it, and Elias is on the other.

"I measured the sofa," he says. "I didn't measure this." It won't move either way.`;
    },
    get choices() {
      const breakfast = `\n\nIn the morning everybody climbs over it to get to breakfast. He tells them that it's a checkpoint.`;
      const pick = (sofa, text, reply, a, t) => ({ text, next: "lives_back", effects: { cohesion: 2 }, flag: { sofa }, affinity: { elias: a }, trust: { elias: t }, remember: "You and Elias got a sofa stuck in the corridor by the berths.", reply: [{ who: "elias", text: reply + breakfast }] });
      return [
        pick("push", "Push it together. On three, as hard as you can.", `He goes on two, and you go on three. There's a bang. "That's in," says Elias.`, 6, 3),
        pick("sat", "Sit on it where it is.", `The plastic creaks. Elias leans on the arm. "I'm not sitting," he says. You stay there for an hour.`, 5, 4),
        pick("saw", "Saw it in half.", `"Nobody's sawing it," says Elias, much too loudly. He puts his hand on the plastic. "It's new," he says.`, 7, 2)
      ];
    }
  },

  // PRE: LIVES_BEATS.sofa_new | WRITES: sofa_new by choice | DEATH: none | IMAGE: images/sofa_new.jpg, or REUSE images/tomas.jpg or images/jiro.jpg when it isn't those two
  sofa_new: {
    get image() { const who = sofaNewcomer(state.flags.lives_next) || "tomas"; return who === "tomas" && sofaElias() ? "images/sofa_new.jpg" : `images/${who}.jpg`; },
    onEnter: () => { const who = sofaNewcomer(state.flags.lives_next); if (!who || !isAlive(who)) return "lives_back"; },
    get text() {
      const elias = sofaElias();
      if (sofaNewcomer(state.flags.lives_next) === "jiro") return `It's long after lights out, and Jiro is measuring the sofa in the corridor. He came aboard yesterday. "It's thirty centimeters too long," he says. "It can't have got in here."

${elias ? `"I was there," says Elias, who's on his rounds.` : `You tell him that there were two of you, and who the other one was. It takes a while. He writes E. KANE on his drawing, very small.`}

Jiro sits down at one end. "It's a sofa for three," he says. He looks at the place next to him, and not at you.`;
      return `Tomas is lying on the sofa in the corridor, in the dark. He came aboard yesterday, and he can't sleep in his berth. "It's got a door," he says. "I've had enough of doors."

${elias ? `"This is a checkpoint," says Elias, who's on his rounds. Tomas looks for something to show him. He has half a ration bar, his last one from out there. He breaks it in three, and he makes room for you.`
    : `You tell him how the sofa got here, and about Elias. It takes a while. He has half a ration bar, his last one from out there. He breaks it in three, and he puts one piece on the arm.`}`;
    },
    get choices() {
      const elias = sofaElias(), jiro = sofaNewcomer(state.flags.lives_next) === "jiro", who = jiro ? "jiro" : "tomas";
      const pick = (value, text, reply, a, t) => ({ text, next: "lives_back", effects: { cohesion: 2 }, flag: { sofa_new: value }, affinity: elias ? { [who]: a, elias: 3 } : { [who]: a }, trust: { [who]: t },
        remember: jiro ? "On his first night aboard, Jiro proved that the sofa couldn't have got into the corridor." : "On his first night aboard, Tomas couldn't sleep. You sat on the stuck sofa with him.", reply: [{ who, text: reply }] });
      if (jiro) return [
        elias ? pick("sat", "Sit down with him. Elias has to sit as well.", `Elias sits on the edge, with both feet on the floor. "Three," says Jiro, and he ticks it.\n\nElias stays for four minutes. Jiro writes that down too.`, 6, 4)
          : pick("sat", "Sit down with him.", `"Two," says Jiro. He puts his ruler down on the empty place, so that nobody else will take it.`, 6, 4),
        pick("ruler", "Hold the ruler. Work it out together.", `You're at it until five. "How hard did you push?" says Jiro.\n\n"Hard," ${elias ? "says Elias" : "you say"}.\n\nJiro writes down HARD, and he underlines it. He looks happier than he has since you got him back.`, 5, 6),
        pick("cups", "Make it a rule. Whoever sits here at night brings something.", `The next night there are three cups along the back of the sofa. Jiro has drawn a circle for each of them to stand in. One of the circles has your name in it.`, 7, 3)
      ];
      return [
        pick("slept", "Stay until he falls asleep.", elias ? `He goes to sleep in the middle of a story about beans, and he falls over sideways onto Elias.\n\nElias doesn't move until six. "He was asleep," says Elias, when anybody asks.` : `He goes to sleep in the middle of a story about beans, and he falls over sideways onto your shoulder. You don't move until six.`, 6, 4),
        pick("asked", "Ask about his days out there.", elias ? `"I gave the bolts names," says Tomas.\n\n"How many?" says Elias.\n\n"A hundred and twelve. There was one called Roger. He was loose."\n\nThere's a noise in the dark. It's Elias, trying not to laugh.` : `"I gave the bolts names," says Tomas. "There was one called Roger. He was loose."\n\nYou laugh so much that somebody bangs on the wall.`, 5, 6),
        pick("pass", "Write him a pass. Nobody gets by here at night without one.", `He finds it under his plate at breakfast. TOMAS. ONE PERSON. ALL HOURS. ${elias ? "Elias has signed it. " : ""}He keeps it in his top pocket, and he shows it to everybody, whether they've asked or not.`, 7, 3)
      ];
    }
  },

  // PRE: LIVES_BEATS.sofa_out | WRITES: sofa_end by choice | DEATH: none | IMAGE: images/sofa_out.jpg with Elias, Tomas and Jiro aboard, or else images/corridor_bunks_music.jpg (people-free)
  sofa_out: {
    image: "images/sofa_out.jpg", // SUN-GPT-PICTURES-08
    onEnter: () => { if (!state.flags.sofa || sofaWaits()) return "lives_back"; bandMore(); },
    get text() {
      const men = bandMen(), tomas = men.includes("tomas"), jiro = men.includes("jiro"), long = state.flags.months ? "months" : "weeks";
      if (!isAlive("elias")) return `The sofa has been stuck in the corridor for ${long}. Tonight you sit down on it, and it slides a whole meter. You look underneath. It hasn't got any legs.

They're in Elias's locker, rolled up in a sock, with a label. LEGS, SOFA. TOOK OFF SECOND NIGHT. LEAVE IT WHERE IT IS. PEOPLE STOP HERE.${men.length ? `

You read it out to ${bandNames(men)}. Nobody says anything for a while.` : ""}`;
      const why = `"Second night," says Elias. "Four screws. Nobody stopped in the common area. They'd get a cup and go. Here they stop."`;
      if (!tomas && !jiro) return `The sofa has been stuck in the corridor for ${long}. Tonight you sit down on it with your soup, and it slides a whole meter. You look underneath. It hasn't got any legs.

Elias is leaning on the wall, eating his.

${why}`;
      return `The sofa has been stuck in the corridor for ${long}. Tonight ${jiro ? `Jiro is going to get it out. He has a plan with fourteen steps. "Step one," he reads. "Take off the legs."` : `Tomas is going to get it out. "We take off the legs," he says.`}

${tomas ? `Tomas looks underneath, and it hasn't got any.` : `You look underneath. It hasn't got any.`} ${jiro ? "Jiro" : "Tomas"} pushes the sofa with one finger, and it slides a whole meter. Everybody looks at Elias.

${why}`;
    },
    get choices() {
      const men = bandMen(), elias = men.includes("elias"), tomas = men.includes("tomas"), mates = tomas || men.includes("jiro");
      const pick = (value, text, reply, a, t) => ({ text, next: "lives_back", effects: { cohesion: 2 }, flag: { sofa_end: value }, ...(men.length ? { affinity: Object.fromEntries(men.map(who => [who, a])), trust: Object.fromEntries(men.map(who => [who, t])) } : {}),
        remember: elias ? "The sofa in the corridor was never stuck. Elias had taken the legs off." : "The sofa in the corridor was never stuck. Elias had taken the legs off, and he'd left a label.", reply: elias ? [{ who: "elias", text: reply }] : [reply] });
      const list = [
        pick("stuck", "Push it back. If anybody asks, it's stuck.", elias ? `${mates ? "You all get" : "You get"} back on it.\n\n${isAlive("lena") ? `"Is that thing still stuck?" says Lena, climbing over ${mates ? "all of you" : "you"}.` : visibleLivingCrewCount() > men.length ? `Somebody calls down the corridor to ask if that thing's still stuck.` : `"So is it stuck?" you ask him.`}\n\n"Yes," says Elias.`
          : `You put the sock back where you found it. ${visibleLivingCrewCount() ? "Whenever anybody asks after that, it's stuck." : "It's still a sofa for three."}`, 5, 5),
        pick("room", "Move it to the common area. Put its legs back on.", !elias ? `It goes round the bend in one go. Nobody's walking backward in front of you, calling out the corners. You put it where he wanted it.`
          : `It goes round the bend in one go. That night ${visibleLivingCrewCount() > 2 ? "there are people on it with cups in their hands, and none of them goes anywhere" : "you sit on it with your soup, and you don't go anywhere"}. Elias stands behind it, with one hand on the back.`, 5, 4)
      ];
      if (elias && mates) list.push(pick("legs", "Throw the legs out. They go through the airlock, and it stays here.", `You all go down to the lock together. ${tomas ? `Tomas says a few words. "They were good legs," he says.` : `Jiro reads out the serial number.`} Elias takes off a hat that he isn't wearing. Then you go back up, and you all sit down.`, 7, 3));
      return list;
    }
  }
});
