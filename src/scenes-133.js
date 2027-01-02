// Sunsplitter — scenes-133.js
// SUN-ONE-MORE-01 (L-092): the day that somebody says it out loud. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: child_coming
// SPINE: two places, once a run at most. A run that flies on: aboard_told (src/scenes-132.js) → here → the last scene of the ending
//   that is ahead. A run that has landed: winter_out or winter_cold (src/scenes-131.js, 109) → here → winter_cradle.
//   To take it out: make childWho return "".
// PRECONDITIONS: childComing() (src/engine-endings.js): the Commander told Lena to stock for both outcomes, and somebody it could be
//   has lived. And her promise wasn't broken. No older save meets it in a run that had no last chapter.
// STATE WRITES: flags.child_coming (hand | tell | rota). Read by childLine only. No choice here has an effect, so none can move a run to another ending.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: she is alive (childWho), and so is Lena wherever she speaks. When Lena has died there's
//   her book, and nothing more. The picture follows childWho.
// CANON: which of them it is, when there are several, is whoever is closest. What it will be, what it's called and how it goes are never said.
// IMAGE: images/pregnancy_lena, _mira, _amara, _sela and _vess (Manraj's own, approved for a scene 2026-12-28).
// CHRONOLOGY: some weeks after the evening of stories; on the ground, day thirty-five, between the walk (day thirty-one) and Cahya (day forty).
// ═════════════════════════════════════════════════════════════════

// Whose it is: "lena", "mira", "amara", "sela", "vess", or "". Amara with Tomas is Amara. It's whoever sat on Lena's table (chart_who, src/scenes-36.js), and nobody's if she has gone, or has gone cold.
function childWho() {
  const f = state.flags;
  if (!childComing()) return "";
  const could = landfallPartners().filter(who => who !== "vess" || vessNight()).map(who => who === "amara_tomas" ? "amara" : who);
  return (f.chart_who ? could.find(who => who === f.chart_who) : could.sort((a, b) => (state.trust[b] || 0) - (state.trust[a] || 0))[0]) || "";
}
const childDue = () => !state.flags.child_coming && !!childWho();
const childWithTomas = who => who === "amara" && !state.romance.amara && !!state.romance.amara_tomas && isAlive("tomas");
// Whoever else the Commander is with. Lena is the doctor, and has a line of her own.
function childOthers(who) { return doorPeople().filter(key => key !== who && key !== "lena" && !(childWithTomas(who) && key === "tomas")); }

const CHILD = {
  lena: {
    says: () => `"I'm my own patient," says Lena. "She's terrible. She argues." She has the stethoscope in her ears, and she's holding the other end of it to herself. "A hundred and forty," she says. "That's exactly what it ought to be. I'd like to see anybody else on this ship do the same."${
      state.dying && state.dying.lena ? `\n\nShe takes it out of her ears. "You're going to ask about the other clock," says Lena. "I've checked it three times. This one's shorter."` : ""}`,
    hand: `Nothing happens. "It knows that it's being examined," says Lena. "It gets that from me." Then something turns over, slowly, right under your hand. Lena opens her mouth to say what it was, and she can't, and for about a minute she isn't anybody's doctor.`
  },
  mira: {
    says: () => `"It moves at four in the morning," says Mira. "Eleven minutes, and then it stops. I've got nineteen days of it written down." She shows you. There's a graph. "It isn't regular, and there isn't anything wrong with it. I've never had one of those before."

She looks down at it. "I keep wanting to put my ear on it," says Mira. "I can't reach."`,
    hand: `Mira moves your hand four centimeters to the left. "There," she says. You wait. It kicks you, right in the middle of the palm. "That's off the schedule," says Mira. She writes it down, with the time, and next to the time she writes your name.`
  },
  amara: {
    says: () => `"Don't you dare look at me like that," says Amara, "as if I was a plate that's about to go. I've grown things all my life, love. You keep it warm, and you feed it, and you leave it alone, and it comes up when it's ready."

Then her chin goes. "I've never had one kick me, though," says Amara.`,
    hand: `You get one straight away, hard, in the heel of your hand. "That's hello," says Amara. "Or it's get off. It has my manners, so there'll be no telling until it's older."`
  },
  sela: {
    says: () => `"I was going to wait until I had a good sentence for it," says Sela. "I have been working on one for six weeks. I do not have it."

She looks at her hands, and at what's under them. "There is somebody here," says Sela. "That is as far as I have got."`,
    hand: `Sela puts her own hand on top of yours, and neither of you says anything. It's a good while. Then there's a small knock, from the other side. Sela shuts her eyes. "Present," she says.`
  },
  vess: {
    says: () => `"There's somebody on this channel," says Vess. "No call sign. Won't answer. Kicks." She leaves half a beat for it, and it does.

"All that time on Dawnbreak I was listening out for one other person," says Vess. "I'd no idea that you could just make one."`,
    hand: `Vess holds her breath, so as not to get in the way. You wait, and then there's a knock. "Received," says Vess, and her voice goes in the middle of it. She knocks back, very gently, with one finger.`
  },
  amara_tomas: {
    says: () => `Tomas is here already. He has brought a cushion, and another cushion, and some soup. "He's been like this for a month," says Amara. "I put my hand out for a cup yesterday, and there was a cup in it."

"It's a good cup," says Tomas.

"I'm not going to tell the two of you whose it is," says Amara, "because I don't know, and I don't care, and this way I get both of you."`,
    hand: `Tomas puts his hand there as well, and for a time nobody moves. Then it kicks, and he snatches his hand away, as if the stove had been on. "That's a foot," says Tomas. "That's a whole foot." Amara has to lie down, she's laughing so much.`
  }
};

registerScenes({

  // PRE: childDue(), from aboard_told or from the first winter | WRITES: child_coming by choice | DEATH: none
  // IMAGE: images/pregnancy_<who>.jpg, whoever it is
  child_coming: {
    get image() {
      return { lena: "images/pregnancy_lena.jpg", mira: "images/pregnancy_mira.jpg", amara: "images/pregnancy_amara.jpg", sela: "images/pregnancy_sela.jpg",
        vess: "images/pregnancy_vess.jpg" }[childWho()] || "images/medbay_dim_empty.jpg";
    },
    onEnter: () => childDue() ? undefined : childNext(),
    text: () => {
      const who = childWho();
      if (!who) return `There's nobody in the medbay.`;
      const name = crewFirstName(who), others = childOthers(who), says = CHILD[childWithTomas(who) ? "amara_tomas" : who].says();
      const out = [`${state.flags.landfall_first ? `On the thirty-fifth day there's` : `Some weeks after that, there's`} a note on your hatch. MEDBAY, it says. WHEN YOU'RE NOT BUSY. You aren't busy.`];
      out.push(`Everybody has known about ${name} for a long time. You can't hide a thing like that on a ship this size, and nobody has tried. She gets an extra spoonful every night, and nobody lets her lift anything. But nobody has said it out loud. They're afraid that something might hear.`);
      if (who !== "lena" && isAlive("lena")) out.push(`Lena goes past you in the doorway, with her sleeves rolled up. "Two heartbeats," she says, "and they're both better than yours. I'm going to go and wash my hands for a quarter of an hour."`);
      else if (who !== "lena") out.push(`Nobody has moved any of Lena's things. There's a book of hers open on the counter, with a mug on it to keep the place.`);
      if (others.length) out.push(others.length > 1 ? `You've come past ${whatRemainsJoinNames(others)}, out in the passage. They were looking for something. ${others.length > 2 ? `None` : `Neither`} of them could tell you what it was.`
        : `You've come past ${whatRemainsJoinNames(others)}, out in the passage. She was looking for something. She couldn't tell you what it was.`);
      out.push(`${name} is sitting up on the table, with both hands on her belly, as if it might roll away. The drawer that never had a label on it is open behind her, and it's empty. Everything that was in it has been put out on a clean towel, in a row.`);
      out.push(says);
      return out.join("\n\n");
    },
    get choices() {
      const who = childWho(), next = childNext(), go = (key, text, reply) => ({ text, next, flag: { child_coming: key }, reply });
      const hers = CHILD[childWithTomas(who) ? "amara_tomas" : who || "amara"];
      return [
        go("hand", "Put your hand there, and wait.", [who && !childWithTomas(who) ? { who, text: hers.hand } : hers.hand]),
        go("tell", "Say it at supper, out loud, to everybody.", [`It takes six words. Then they're all talking at once, because they've had months to think of what they'd say.`,
          `Somebody goes out, and comes back in with a crate that has had its corners sanded off. There's a blanket in it already. "It's only a crate," they say.`]),
        go("rota", "Put a line on the rota for it. No name. No watches.", [`You rule it in yourself, at the bottom, and you leave the name empty. You draw a stroke through all of the watches, as far as the page goes.`,
          `By the morning somebody has written next to it, in pencil, NOT BEFORE SIXTEEN. Somebody else has rubbed out the sixteen, and put TWENTY.`])
      ];
    }
  }
});

// Where the scene goes on to.
function childNext() { return state.flags.landfall_first ? "winter_cradle" : lastScene(); }

// In the endings, wherever a child is coming (src/engine-endings.js). What it said before this scene, for a run that didn't meet it.
function childLine() {
  const who = childWho(), how = state.flags.child_coming;
  if (who && state.flags.long_child) return `There's a child under the table, and it's eating somebody's bootlace. ${crewFirstName(who)} says that it's called something. It answers to everything.`; // SUN-PLANET-YEAR-03
  return (who && { hand: `There's going to be one more of you. It kicks at four in the morning, and ${crewFirstName(who)} ${yearAway(who) ? state.flags.lamps_share ? "called you on the radio" : "calls you on the radio" : "wakes you up"} for it every time${yearAway(who) && state.flags.lamps_share ? ", until the radio went" : ""}.`,
    tell: `There's going to be one more of you. You said so out loud, at supper, and ${crewFirstName(who)} has been brought a cushion at every meal since. It has had a dozen names already.`,
    rota: `There's going to be one more of you. There's a line for it on the rota already, with no name in it, and no watches until it's twenty.` }[how]) || ENDING_CHILD_LINE;
}
