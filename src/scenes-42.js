// Sunsplitter — scenes-42.js
// 0.28.1c size hygiene. Pure mechanical. early: bond_elias through private_stores
// Strict scene shape only: text | choices | onEnter | image
// SUN-EVENT-ORDER-01 (L-067): the first call of the week is engineering's only when the power comes first.
function act1CallText() {
  return !eventOrderDrawn("act1") || eventNext("act1") === "power" ? "Answer the call from engineering." : "Go and see what needs you first.";
}

// SUN-WEAK-SCENES-01: the two who kept food back. There are five people aboard at this point, so the scene names them:
// the two of these four that the Commander's orders have cost most. Kept in flags.stores_who, so a reload agrees.
// SUN-OTHER-MIDDLE-01 (L-067): in a run told the first way, somebody has asked the question before Elias does, on the window.
// It leads to the same three orders, at the same prices.
function windowText() {
  const under = {
    repairs: `Under it, smaller, somebody else has put: ASK THE HULL.`,
    ration: `Under it, smaller, somebody else has put: HAS IT HAD ITS RATION.`,
    planet: `Under it, somebody else has drawn a small planet, with a face. The face isn't sure either.`
  }[state.flags.priority] || `Next to it, somebody else has put a tick.`;
  return `Elias finds you in the observation blister. He points at the window behind you. There's writing on the glass, in grease pencil, in among the stars.

WHO SAID YOU COULD, it says. ${under}

Elias: It's been there since breakfast. Everybody's been in for a look. Nobody told me about it. I had to find it.

He has a cloth in his hand, and it's clean.

Elias: I haven't rubbed it out. If I do that, it's an answer. They're sitting up in twos, Commander. By the weekend it'll be sides.

He holds out the cloth.

Elias: So who did say you could?`;
}

const STORES_KEPT = {
  lena: { has: `Lena has a tin of mints in the drawer with the death certificates.`, item: `Lena's mints`, gift: `One morning there's a mint on top of your duty sheet.` },
  mira: { has: `Mira has nine ration bars taped up under her console, each with a date on it, for the days that she forgets supper.`, item: `Mira's nine ration bars`, gift: `One night there's half a ration bar on your console, cut very straight.` },
  amara: { has: `Amara has a jar of chilis in oil. It came through the tube inside her coat.`, item: `Amara's chilis`, gift: `One evening your paste tastes of chili, and nobody will say why.` },
  sela: { has: `Sela has a tin of boiled sweets. They were for the children on the congregation's list.`, item: `Sela's tin of sweets`, gift: `One night there's a boiled sweet on your pillow, wrapped twice.` }
};
const STORES_FIRST = { stayed: ["sela", "amara", "mira", "lena"], stopped: ["mira", "amara", "lena", "sela"], tried: ["amara", "sela", "lena", "mira"] };

function drawStoresKeepers() {
  const order = STORES_FIRST[state.flags.rourke] || ["lena", "mira", "sela", "amara"];
  const base = { lena: 40, mira: 45, amara: 40, sela: 30 };
  const warmth = who => (state.trust[who] || 0) - base[who] + (state.affinity[who] || 0);
  const two = order.filter(isAlive).sort((a, b) => warmth(a) - warmth(b)).slice(0, 2);
  if (two.length === 2) state.flags.stores_who = two.join("-");
}
// The living ones. Empty in a run that never had the scene, or that had it before they were named.
function storesKeepers() {
  return flagList("stores_who").filter(who => STORES_KEPT[who] && isAlive(who));
}
// time_pass: what became of it.
function storesPassedText() {
  const who = storesKeepers();
  if (who.length < 2) return "";
  const items = who.map(k => STORES_KEPT[k].item).join(" and ");
  if (state.flags.stores === "seize") return `${items} are in a locked cabinet. ${isAlive("elias") ? "Elias" : "Someone"} checks it twice a cycle. Nobody has asked for them back.`;
  if (state.flags.stores === "ignore") return `${items} are where they were. ${STORES_KEPT[who[0]].gift}`;
  return `${items} are on the galley shelf now, with everything else. People ask before they take one, though nobody has told them to.`;
}

registerScenes({

  // SUN-V035-PLAYTEST-MALE-CREW-01: accepted bond now includes a zero-write follow-through.
  // PRE: living Elias via crew_walk / act3_spine_next. WRITES: existing choice
  // affinity/trust/cohesion/marks/memories only; none added. DEATH: none.
  // DEAD SPEECH/APPEARANCE: original living-gated entry; follow-through guards its own renders.
  // IMAGE: unchanged bond_elias.jpg. CHRONOLOGY: VC-02 / VC-09, same quiet interval.
  bond_elias: {
    onEnter: () => laterHangSay("elias"), // SUN-FREE-TIME-AGAIN-01
    get text() {
      return withHangNow("elias", toldAgain() ? TOLD_AGAIN.bond_elias() : `Elias doesn't do small talk. It turns out that he does do this. He has a sealed bulb of something that the ship never issued to anybody, and he has poured out two.\n\nThere's nobody else in the common area.\n\n"Rourke used to sit there, after docking runs," he says. "He'd ask me to have one with him. I said that I was on duty. I said it nineteen times. I counted them up, after."\n\nHe moves the other cup across to your side, until it's level with the edge.\n\n"You're on duty," says Elias. "I know that. I'm asking."`); // SUN-SECOND-TELLING-03
    },
    get choices() {
      // 0.23.3: early exit stays lead_prompt; post-vault (recovered path) returns to act3_spine_next
      const next = state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt";
      return [
        { text: "Sit down. Drink it with him.", flag: { said_cup: "drank" }, next: "bond_elias_mending", affinity: { elias: 12 }, trust: { elias: 10 }, effects: { cohesion: 2 }, mark: { elias: "bonded" }, remember: "Elias shared a non-regulation drink and Rourke's name without demanding anything back.", get reply() { return [toldAgain() ? `Elias sits down. He looks surprised that the chair's there. It tastes of pears and paint. "He'd have been very loud about this," he says.` : `It tastes of pears and paint. Elias drinks his in two goes, and looks at the bottom of the cup. "Nineteen," he says.`]; } },
        { text: "\"Why did you always say no?\"", flag: { said_cup: "drank" }, next: "bond_elias_mending", affinity: { elias: 8 }, trust: { elias: 8 }, effects: { cohesion: 1 }, mark: { elias: "bonded" }, remember: "Elias admitted he was selection security long before the cascade — the lists were always his language.", reply: [{ who: "elias", text: `Elias turns his cup a quarter turn. "I was security, where they picked people for the ships. I checked names against a list. You don't drink with somebody and then look them up." He drinks. "It's the same job now. The list's shorter. Sit down, Commander."` }] },
        { text: "\"Not tonight. I'm on duty.\"", flag: { said_cup: "duty" }, next, affinity: { elias: 2 }, mark: { elias: "bond_skipped" }, reply: [{ who: "elias", text: `"Yes," says Elias. "That's how it goes." He puts a saucer over your cup, so that it will keep.` }] }
      ];
    },
    image: "images/bond_elias.jpg"
  },

  bond_tomas: {
    onEnter: () => laterHangSay("tomas"),
    text: () => withHangNow("tomas", toldAgain() ? TOLD_AGAIN.bond_tomas() : `Tomas has a thin pack of cards that have survived more washes than sense.\n\nHe deals without sermon. The game is simple enough that neither of you needs to pretend it matters. When he loses a hand he almost smiles.\n\n"Before the ship I sat with people who were dying slower than this," he says. "Different building. Some of them wanted a priest and some of them only wanted a witness, and you had to ask, because it was never the ones you'd think."\n\nHe does not recruit you. He plays the next card.`),
    get choices() {
      return [
        { text: "Play until the deck runs out. Give no orders.", flag: { said_deal: "witness" }, next: "prom_make_tomas", affinity: { tomas: 12 }, trust: { tomas: 10 }, effects: { cohesion: 3 }, mark: { tomas: "bonded" }, lean: { living: 1 }, remember: "Tomas dealt cards and named the difference between a priest and a witness.", reply: [`You play until the deck runs out, and then he shuffles and it runs out again.`, { who: "tomas", text: `At the end Tomas squares the worn cards. "You watched every hand and wanted nothing from any of them," he says. "That's a witness. I'd forgotten what one looks like from this side of the table."` }] },
        { text: "Ask what he still refuses to call lost.", flag: { said_deal: "lost" }, next: "prom_make_tomas", affinity: { tomas: 10 }, trust: { tomas: 8 }, effects: { cohesion: 2 }, mark: { tomas: "bonded" }, remember: "Tomas said he refuses to call the living a preliminary cost for the vault.", reply: [{ who: "tomas", text: `Tomas plays a card before he answers. "Us," he says. "People talk as if the vault's what matters, and we're only the deposit on it. I won't call anyone breathing a deposit."` }] },
        { text: "Fold early. Duty is waiting in the corridor.", flag: { said_deal: "fold" }, next: "prom_make_tomas", effects: { integrity: 2 }, affinity: { tomas: 3 }, mark: { tomas: "bond_skipped" }, reply: [{ who: "tomas", text: `Tomas gathers the cards without complaint. "Duty never runs short on this ship," he says. "Go on. The deck will keep."` }, `The job in the corridor takes you twenty minutes. By the morning it would have taken four people.`] }
      ];
    },
    image: "images/bond_tomas.jpg"
  },

  // SUN-V035-PLAYTEST-MALE-CREW-01: accepted bond now includes a zero-write follow-through.
  // PRE: living, recovered Jiro via existing bond entry. WRITES: existing choice
  // affinity/trust/integrity/cohesion/marks/memories only; none added. DEATH: none.
  // DEAD SPEECH/APPEARANCE: original living-gated entry; follow-through guards its own renders.
  // IMAGE: unchanged bond_jiro.jpg. CHRONOLOGY: VC-09, same quiet interval; recovery ledger applies.
  bond_jiro: {
    onEnter: () => laterHangSay("jiro"),
    text: () => withHangNow("jiro", `Jiro is trying to get the star tracker to agree with the sky. The catalog in it was made for a ship that was going somewhere else.\n\nHe doesn't look up. After a while he hooks his foot round the second stool, and moves it about an inch toward you.\n\n"There were going to be eight of us in the section," he says. "We trained together. We argued about one star for three weeks. Whatever I wrote down, there were seven people to tell me that it was wrong." He writes down a number. "I've done four hundred fixes since we left. Nobody has said a word."\n\nHe turns the page round, so that it faces you. He puts the pencil down on your side of it.`),
    get choices() {
      const next = state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt";
      return [
        { text: "Sit down. Check every line.", flag: { said_check: "checked" }, next: "bond_jiro_distance", affinity: { jiro: 12 }, trust: { jiro: 10 }, effects: { integrity: 2, cohesion: 2 }, mark: { jiro: "bonded" }, remember: "Jiro let you into the dull half of a star fix. He trained for a crew of eight.", reply: [{ who: "jiro", text: `It takes an hour and ten minutes. On the fourth page there's a seven that ought to be a one. Jiro looks at it for a long time. "That's wrong," he says. You haven't seen him so happy since he came aboard.` }] },
        { text: "\"That star's off by a hair.\"", flag: { said_check: "argued" }, next: "bond_jiro_distance", affinity: { jiro: 8 }, trust: { jiro: 8 }, effects: { cohesion: 1 }, mark: { jiro: "bonded" }, remember: "You told Jiro that a star was off. It wasn't.", reply: [{ who: "jiro", text: `You've no idea whether it is. "It isn't," says Jiro. He has the catalog open before you've finished. "Which one? Show me. It isn't." He argues with you for forty minutes. He wins, and he's delighted.` }] },
        { text: "\"I trust you. It'll be right.\"", flag: { said_check: "trusted" }, next, affinity: { jiro: 2 }, mark: { jiro: "bond_skipped" }, reply: [{ who: "jiro", text: `"Yes," says Jiro. "It will." He turns the page back round. You've got as far as the hatch before he picks up the pencil.` }] }
      ];
    },
    image: "images/bond_jiro.jpg"
  },

  // SCENE: bond_elias_mending | TICKET: SUN-V035-PLAYTEST-MALE-CREW-01
  // PRE: either accepting bond_elias choice; isAlive("elias") at render.
  // WRITES: none beyond normal scene/save navigation; no new marks or rewards.
  // DEATH: none. DEAD SPEECH/APPEARANCE: live text + portrait guards; neutral fallback.
  // IMAGE: elias_sews_jacket.jpg, or REUSE quiet_elias.jpg when he can't sew; absent fallback onboarding_background.jpg.
  // CHRONOLOGY: VOYAGE_CHRONOLOGY VC-02 / VC-09 @ fed798c; ends the same quiet interval.
  bond_elias_mending: {
    // SUN-UNUSED-ART-SCENES-01: he sews in the picture, so it isn't there on the night that he can't.
    get image() { return !isAlive("elias") ? "images/onboarding_background.jpg" : !isAlive("mira") && miraDiedByCommanderCall() ? "images/quiet_elias.jpg" : "images/elias_sews_jacket.jpg"; },
    text: () => {
      if (!isAlive("elias")) return "The chair is empty. There is no conversation to finish. The ship's work remains.";
      if (toldAgain()) return TOLD_AGAIN.bond_elias_mending(); // SUN-SECOND-TELLING-05
      // Preserve the already-authored unmended-jacket consequence, not a new reconciliation.
      if (!isAlive("mira") && miraDiedByCommanderCall()) {
        return `There's a work jacket folded up next to Elias. The cuff is torn, and there's a needle in it.\n\nHe sees you looking.\n\n"Not tonight, Commander."\n\nHe folds the jacket over the needle. You leave it there.`;
      }
      return `You're getting up to go when Elias spreads somebody's work jacket out on the table. The cuff has come open along the old stitches.\n\n"Hold that edge, Commander."\n\nYou hold it. He puts the needle back through the same holes. His stitches are very small, and he hides the knot on the inside, where it won't catch on a hatch. Then he pulls at it with both thumbs, to see.\n\n"Do you do everybody's?" you ask him.\n\n"Only the torn ones."\n\nYou look for the list. There's always a list. There isn't one for this.\n\nHe folds the jacket with the good cuff on top. "Leave it on the chair," he says. "They'll know where to look."\n\nIt's the only job that anybody has given you lately that was finished when you'd finished it.`;
    },
    get choices() {
      return [{ text: "Return to the ship's work.", next: state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt" }];
    }
  },

  // SCENE: bond_jiro_distance | TICKET: SUN-V035-PLAYTEST-MALE-CREW-01
  // PRE: either accepting bond_jiro choice; isAlive("jiro") checks recovery and death live.
  // WRITES: none beyond normal scene/save navigation; no new marks or rewards.
  // DEATH: none. DEAD SPEECH/APPEARANCE: live text + portrait guards; neutral fallback.
  // IMAGE: byte-identical jiro.jpg alias; absent fallback onboarding_background.jpg.
  // CHRONOLOGY: VOYAGE_CHRONOLOGY VC-09 + recovery ledger @ fed798c; no new elapsed-time claim.
  bond_jiro_distance: {
    get image() { return isAlive("jiro") ? "images/jiro.jpg" : "images/onboarding_background.jpg"; },
    text: () => {
      if (!isAlive("jiro")) return "The second stool is empty. The chart stays where it was left. There is no conversation to finish.";
      return `As you get up, you ask Jiro how far it is to the common area.\n\n"Forty seconds. Fifty if the hatch sticks."\n\nYou repeat the estimate. He looks up from the chart.\n\n"Most people ask for meters."\n\n"You don't."\n\nHis thumb trembles against the paper. He presses it flat without comment.\n\n"Meters don't tell you whether someone will still be there."\n\nYou leave the second stool pulled out. He reaches to put it away, then stops.\n\n"Forty seconds back," he says. "The hatch only sticks on the way out."\n\nIt's the first time that he has told you the way back as well, without being asked.`;
    },
    get choices() {
      return [{ text: "Leave the second stool out. Go back to work.", next: state.flags.vault_sacrifice ? "act3_spine_next" : "lead_prompt" }];
    }
  },

  lead_prompt: {
    onEnter: () => {
      const hat = state.flags.leadership;
      if (hat === "together") return "lead_together";
      if (hat === "hard") return "lead_hard";
      if (hat === "watch") return isAlive("elias") ? "lead_watch" : "power_crisis";
    },
    // SUN-FLAT-SCREENS-01: he reports what the four of them say, and what they say is the first order given.
    get text() {
      if (!isAlive("elias")) return ABSENT_CAST_TEXT;
      if (toldAgain()) return toldOtherwise("lead_prompt"); // SUN-SECOND-TELLING-05, SUN-THIRD-RUN-04
      if (opensOtherwise()) return windowText(); // SUN-OTHER-MIDDLE-01
      const all = ["lena", "mira", "amara", "sela"].every(isAlive);
      const first = {
        repairs: `One of them says that you'd sooner talk to the hull.`,
        ration: `One of them says that you count well. It wasn't a compliment.`,
        planet: `One of them says that you gave them a planet when they'd asked about the air.`
      }[state.flags.priority] || `One of them says that you listen. She made it sound like a symptom.`;
      return `Elias finds you in the observation blister. He stands with his back to the stars, because they don't line up.

"${all ? `There are four of them, and I've heard five opinions of you.` : `I've been round everybody. I've got more opinions of you than I have people.`} ${first}" He looks at his boots, and then at you. "They're choosing sides, Commander, and they don't know what the sides are. So tell me what kind of ship this is. Today, if you can."`;
    },
    get choices() { return saidOtherwise([
      { text: "Together. Nobody gets ruled by fear.", next: "lead_together", effects: { cohesion: 10, integrity: -2 }, flag: { leadership: "together" } },
      { text: "Hard rules, and no arguing.", next: "lead_hard", effects: { cohesion: -7, integrity: 6, supplies: 2 }, flag: { leadership: "hard" } },
      { text: "\"Who's talking against me? I want names.\"", alive: "elias", next: "lead_watch", effects: { cohesion: -11, integrity: 2 }, flag: { leadership: "watch" } }
    ], [
      { text: "\"Nobody did. It's all of us, or it's nobody.\" Leave it up." },
      { text: "Wipe it off. Put up rules instead." },
      { text: "\"Never mind who said I could. Who's saying that I can't?\"" }
    ]); }
  },
  lead_together: {
    onEnter: () => {
      const hat = state.flags.leadership;
      if (hat === "hard") return "lead_hard";
      if (hat === "watch") return isAlive("elias") ? "lead_watch" : "power_crisis";
    },
    get text() {
      if (!isAlive("elias") || !isAlive("amara")) return `You say it at supper, loud enough to carry. The empty chairs stay empty.`;
      if (toldAgain()) return TOLD_AGAIN.lead_together(); // SUN-SECOND-TELLING-05
      return `You say it at supper, to everybody at once: you're all in this together, and nobody here gets ruled by fear. You say it loud enough to carry. It has to carry a long way. The table was built for forty, and people have been sitting as far apart as they can get.

Nobody claps. You hadn't expected anybody to.

"Together," says Elias. "Is that an order?"

You tell him that it is.

He picks up his plate and his cup, and he moves down three places. It isn't next to anyone. It's only nearer.

"Mind yourself," says Amara. "You'll do somebody an injury, going at it like that." But she has moved her elbow, to make room.`;
    },
    choices: [
      { get text() { return act1CallText(); }, next: "power_crisis" },
      { text: "Spend an evening with the crew first.", next: "competence_watch", effects: { cohesion: 3, supplies: -2 } }
    ]
  },
  lead_hard: {
    onEnter: () => {
      const hat = state.flags.leadership;
      if (hat === "together") return "lead_together";
      if (hat === "watch") return isAlive("elias") ? "lead_watch" : "power_crisis";
    },
    get text() {
      return `You write out the rules and put them up by the galley. There are six. There were going to be ten, but you ran out of things that you could actually take away from anybody.

Rations enforced. Work mandatory. After that they get shorter.${isAlive("elias") ? `

Elias reads them with half a smile. "Number four," he says. "I'd have put that first."` : ``}${isAlive("mira") ? `

Mira asks what you mean in number five by "willful." She isn't being funny. She wants to know the tolerance.` : ``}

By the next shift the rules are being kept, all six of them, and it's very quiet at meals. Somebody has added a seventh, at the bottom, in pencil. It says PLEASE.`;
    },
    choices: [
      { get text() { return act1CallText(); }, next: "power_crisis", effects: { integrity: 1 } },
      { text: "Cut your own food first, where they can see it.", next: "power_crisis", effects: { supplies: 5, cohesion: -5, integrity: 1 }, lean: { future: 2 }, reply: [`You do it at the galley hatch yourself: one ration short for everyone, your own included, the cut marked on the board in your hand.`, { who: "elias", text: `Elias watches you mark it. "Now it's real," he says. "Now they hate the rule instead of me. Thank you, Commander." He might even mean it.` }] },
      { text: "Leave the PLEASE up. It can be the seventh rule.", next: "power_crisis", effects: { cohesion: 2 }, flag: { rules: "please" }, lean: { living: 1 }, reply: [`Nobody mentions it, and nobody rubs it out.`, { who: "elias", text: `"I can find out whose writing that is," Elias says. You tell him that you'd rather he didn't. He looks relieved.` }] }
    ]
  },
  lead_watch: {
    onEnter: () => {
      const hat = state.flags.leadership;
      if (hat === "together") return "lead_together";
      if (hat === "hard") return "lead_hard";
      if (!isAlive("elias")) return "power_crisis";
    },
    get text() {
      if (!["lena", "mira", "amara", "sela"].every(isAlive)) return `Elias gives you the names without hesitation. By the end of the watch everybody knows that you asked.`;
      return `You've asked Elias who's talking against you, and you want names.

"Lena," says Elias. "She'd say it to your face. Amara. Sela, though you'd have to ask her."

He stops. You wait. There are only four people it could be.

"That's three," says Elias.

"There's Mira."

"Mira's busy," he says. He has turned to look at something on the wall. It's the first time that you've known him to leave a name off a list.

By the end of the watch, everybody knows that you asked. Nobody knows which three. So all four of them go about as if it was them, and the corridors get quieter wherever you walk.`;
    },
    choices: [
      { get text() { return act1CallText(); }, next: "power_crisis" },
      { text: "Have Elias keep an eye on those three.", alive: "elias", next: "power_crisis", effects: { cohesion: -2 }, flag: { elias_list: "watched" }, trust: { elias: 8 }, reply: [{ who: "elias", text: `"Quietly," Elias agrees. He does not write the names down. He never needed to.` }] },
      { text: "Tell him to write down the fourth name as well.", aliveAll: ["elias", "mira"], next: "power_crisis", flag: { elias_list: "four" }, trust: { elias: -2, mira: -2 }, reply: [{ who: "elias", text: `Elias gets out a pencil. He looks at the paper for some time. "How are you spelling that, Commander?" he says. It has four letters.` }] }
    ]
  },
  // SUN-EARLY-ALARMS-01: the power asks who tells Sela. Somebody pays for each answer: Sela's morning, Mira's drive, or
  //   Mira's sleep. Costs, gates and flags.power as they were.
  // PRE: early act, before the lower ring fails | WRITES: flags.power, by choice | DEATH: none
  // DEAD SPEECH/APPEARANCE: Mira and Sela behind living guards | IMAGE: existing images/power_stress_2.jpg binding; no art work
  power_crisis: {
    get text() {
      if (!isAlive("mira")) return `The main power is swinging, and it'll drop the whole ship inside a week.

You can turn off everything that people would only miss. Or you can burn the drive capacitors, and nobody goes without anything until the day you need the drive.`;
      return `Mira has the cover off the breakers. The power is swinging, and it'll drop the whole ship inside a week.

"The cure is to turn off eleven percent," she says. "It's the blister, half the lamps, and the daylight panels. I came to do it at six this morning.${isAlive("sela") ? ` The panel was running its sunrise. Sela was in front of it with her eyes shut, and one hand up, to feel whether it was warm." She looks at the breaker. "It isn't. I went away again.` : ` I went away again.`} I'd like it to be an order."

Or she can burn the drive capacitors, and everybody keeps their lights.\n\nMira: Those capacitors are also what I need if we ever want the whole of the drive back.`;
    },
    get choices() {
      return [
        { text: isAlive("sela") ? "Turn off the lamps, and tell Sela yourself." : "Make it an order. Turn it off.", next: "private_stores", effects: { integrity: 9, cohesion: -6, supplies: 3 }, flag: { power: "cut" }, reply: [{ who: "sela", text: `You get there before six, and you tell her. Sela looks at the panel for some time. "I would like to be the one who does it," she says. "It should be somebody who was fond of it." She lets it get as far as noon.` }, `By the next shift, somebody has taped a printed photograph of stars over the dead panel in the blister.`] },
        { text: "Use the drive's spare parts. Everybody keeps their lights.", next: "private_stores", effects: { integrity: -7, supplies: -9, cohesion: 4 }, flag: { power: "burn" }, requires: { supplies: { min: 12 } }, lean: { future: 2 }, reply: [{ who: "mira", text: `Mira puts the capacitors in one at a time, and she writes down the serial number of each one before it goes. "Everything's running," she says. "There's one short burn left in the drive, if I'm lucky. Write down that I told you."` }, { who: "sela", text: `At six the next morning the sun comes up in the corridor, on time.` }] },
        { text: "Ask Mira for another way, even if it's risky.", alive: "mira", next: "private_stores", effects: { integrity: -4, supplies: -5, cohesion: 5 }, flag: { power: "risk" }, requires: { trust: { mira: 45 }, supplies: { min: 8 } }, lean: { future: 1 }, reply: [{ who: "mira", text: `Mira's third way is a cross-tie through the dead relay aft, and it runs hotter than it's meant to. "It carries ninety percent of the load on forty percent of the margin," she says. "Somebody has to look at it every two hours, day and night." There's a list by the door for who does it. She has written MIRA in all the boxes.` }] }
      ];
    }
  },
  // PRE: after power_crisis, before time_pass; the original early living roster
  // WRITES: only the existing stores choice flag/effects; entry only orders events
  // DEATH: none | DEAD SPEECH/APPEARANCE: unchanged early roster, before lethal beats
  // IMAGE: images/hidden_rations.jpg (people-free), by the sceneImages map
  // L-046 reopened narrowly by SUN-V035-PLAYTEST-MIDGAME-VARIETY-01.
  // Roll only before an offer is rendered. state.scene persists the selected
  // offer; sceneEntered resumes it without rolling or replaying a paid choice.
  private_stores: {
    onEnter: (entry = {}) => {
      if (state.flags.stores) return state.flags.coolant ? "seal_or_food" : "coolant_trade";
      // Conservative reversal floor: at most 3 supplies for coolant plus 3
      // for the stores exit; at most 3+9 cohesion spent, leaving 1 for Deck 4's
      // no-supplies patch. Every legal reversed outcome retains an exit.
      // Depleted runs retain their original order. Legacy resumes retain the
      // already offered stores scene even without the sceneEntered marker.
      if (!entry.resume && !eventOrderDrawn("act1") && !state.flags.coolant && state.supplies >= 6 && state.cohesion >= 13) {
        const coolantAvailable = scenes.coolant_trade.choices.some(choiceIsOpen);
        if (coolantAvailable && Math.random() < 0.5) return "coolant_trade";
      }
      if (!entry.resume && !state.flags.stores_who) drawStoresKeepers();
    },
    get text() {
      const f = state.flags, who = storesKeepers();
      // SUN-GRIPPING-ALARMS-01: it's Elias who has walked past it, hungry, every night.
      let t = isAlive("elias") ? `Elias shuts the door behind him before he says it. He has never done that.\n\n"Two people are keeping food back," he says. "I go past both of them on my rounds, every night. I'm hungry then. I haven't touched it. I'd like to know if that was stupid."\n\n` : ``;
      t += who.length === 2 ? `${STORES_KEPT[who[0]].has} ${STORES_KEPT[who[1]].has}` : `Two people have been holding back a little food.`;
      t += ` ${f.priority === "ration" ? `You wrote the notice yourself. No private stores, it says. They've both read it.`
        : f.planet === "committed" ? `They're putting it by for when you get there. Fourteen months is a long time to share a thing.`
          : `It wouldn't feed the ship for a morning.`}`;
      if (isAlive("elias")) t += `\n\n"${f.elias_power === "high" ? "You gave me security. I suppose that this is it. " : f.elias_power === "limited" ? "You said no freelancing, so I'm asking first. " : ""}I can take it, and make an example," says Elias. "Or we didn't notice. Or you can put it to them yourself, all at once."`;
      const last = {
        together: `You said that this crew would hold together. You hadn't thought that it would come down to this.`,
        hard: `There are six rules on the wall, and your name is under them.`,
        watch: who.some(k => k !== "mira") ? `${who.includes("mira") && f.elias_list !== "four" ? "One" : "Each"} of the two was on his list already. He hasn't said so. He has only waited a moment, in case you do.` : ``
      }[f.leadership];
      return last ? `${t}\n\n${last}` : t;
    },
    get choices() {
      const who = storesKeepers();
      const each = n => Object.fromEntries(who.map(k => [k, n]));
      const items = who.map(k => STORES_KEPT[k].item).join(", and ");
      return [
        { text: "Take the food. Nobody keeps their own.", next: "coolant_trade", effects: { supplies: 6, cohesion: -9, integrity: 1 }, flag: { stores: "seize" }, lean: { future: 2 }, trust: each(-6), reply: [`${isAlive("elias") ? "Elias does it" : "It's done"} at the evening meal, in front of everyone, and nobody raises their voice.`, ...(items ? [`${items}. They look very small on the big table. "Ship's stores," says ${isAlive("elias") ? "Elias" : "somebody"}. Nobody touches them for an hour.`] : [])] },
        { text: "Let them keep it, and say nothing.", next: "coolant_trade", effects: { cohesion: 3, supplies: -3 }, flag: { stores: "ignore" }, lean: { living: 1 }, trust: each(4), reply: [{ who: "elias", text: `"Notice what?" says Elias. On his next round he goes past both of the hatches, and he doesn't turn his head. You can hear his stomach from the end of the corridor.` }] },
        { text: "Tell everybody, and let them vote on it.", next: "coolant_trade", effects: { cohesion: 6, supplies: 2, integrity: -1 }, flag: { stores: "vote" }, reply: [`It takes forty minutes and gets louder than you'd expected: rations by need, rations by work, rations by nobody's business. The vote is for one common store. One hand stays down, and nobody looks to see whose.`, { who: "elias", text: `Elias gets his supper that night with everybody else's. Somebody has given him the big spoon. He looks at it for a while, and then he eats every bit of it, standing up.` }] },
        ...talkOffer("stores")
      ];
    }
  }
});
