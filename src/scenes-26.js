// Sunsplitter — scenes-26.js
// 0.28.1c size hygiene. Pure mechanical. late: reckon public + suppress + memory + truth
// Strict scene shape only: text | choices | onEnter | image
// SUN-REVIEW-GPT-STORY-01: the one more answer, in the words of whoever gives it. Whoever is first here and living.
const RECKON_WANTS = {
  amara: `You ask Amara last. She's rubbing at a mark on the table with her sleeve. "A morning off," says Amara. You write it down. "Put which morning, love. I've had a great many of those on paper." You put down tomorrow. She leans across, to see that you've done it.`,
  jiro: `You ask Jiro last. "I'd like to be late for something," says Jiro. He looks rather shocked. "Only once. And not by much."`,
  mira: `You ask Mira last. "A door that shuts by itself," says Mira. "I've mended eleven of them. I'd like one that I haven't." She watches you write it down. "It needn't be a big door."`,
  tomas: `You ask Tomas last. "An egg," says Tomas. He hasn't had to think about it. "Boiled. I'd sit down to it." He watches you write. "You might put 'salt,'" he says.`,
  vess: `You ask Vess last. "I'd like somebody to borrow something of mine, and forget to give it back," says Vess. She waits while you write. "You can't ask them to. It's got to be an accident."`,
  elias: `You ask Elias last. He says that he's all right. You wait. "A chair with its back to the wall," says Elias, "and somebody else on the hatch. An hour would do."`,
  lena: `You ask Lena last. "I'd like somebody to come and see me with nothing the matter with them," says Lena. She thinks about it. "They could stay for ten minutes."`,
  sela: `You ask Sela last. "I would like to be wrong about a color," says Sela. "I mix them from memory. I would like to hold one up beside the real thing, and be wrong, and see by how much."`
};
function reckonOneMore() {
  const who = Object.keys(RECKON_WANTS).find(isAlive);
  return [who ? { who, text: RECKON_WANTS[who] } : `You ask one more, and you write it down as carefully as an order.`];
}

registerScenes({

  reckon_public: {
    get text() {
      let t = `You get the living together and read it out: what was done, who gave the order, who died, who didn't, and what it cost in food and hull and days. You'd written a sentence at the end to make it easier to hear. You leave it out.\n\nSomebody is crying. Nobody turns round to see who.`;
      // SUN-CASCADE-SECOND-FLAG-PAYOFF-01: late pay of midgame manifest write.
      if (state.flags.manifest === "read") {
        t += isAlive("tomas")
          ? ` Tomas does not ask for the boarding list. Two hundred fourteen confirmed berths are already in the accounting.`
          : ` The boarding list is already in the accounting. Two hundred fourteen confirmed berths. No one has to open the tablet.`;
      } else if (state.flags.manifest === "declined") {
        t += isAlive("tomas")
          ? ` Tomas asks once for the names. You let the manifest stay closed; he counts the estimates and does not nod.`
          : ` The accounting uses estimates. You let the manifest stay closed.`;
      } else if (isAlive("tomas")) {
        t += ` Tomas nods through the entire accounting.`;
      }
      // SUN-CALLBACKS-01: a tested promise and a vented pocket, cited where the accounting is public. Text only.
      if (isAlive("amara") && isAlive("tomas") && state.promises.amara === "broken") {
        t += ` Amara has not set a plate for you since the pocket was vented. Tomas sets it and says nothing.`;
      }
      t += `\n\n`;
      if (isAlive("mira")) {
        t += `When it's finished, Mira stands up.\n\n`;
        if (state.promises.mira === "kept") t += `"The old rules were refused. The living kept the vote. I check that against the drive every watch. It holds."\n\n`;
        else if (state.promises.mira === "broken") t += `"The hull fails eleven percent less often now," she says. "And nobody gets a vote. I still can't put those two into the same units."\n\n`;
        t += `"We're still here," she says. "I checked."\n\nThe others get up after her, not all at once.`;
      } else {
        t += `When it's finished, nobody makes a speech. They get up, not all at once.`;
      }
      return t;
    },
    choices: [
      { text: "Hold the room a moment longer.", flag: { said_room: "held" }, next: "sun_payoff", effects: { cohesion: 2 }, reply: [`You hold the room. Someone passes water down the row, cup by cup, and nobody leaves until you do.`] },
      { text: "End it. Send them back to work.", flag: { said_room: "ended" }, next: "sun_payoff", reply: [`You end it there. The room empties fast, the way rooms do when people have heard the costs said plainly and have work to get back to.`] }
    ]
  },
  reckon_suppress: {
    get text() {
      if (nearlyAlone()) { // SUN-STORY-BIBLE-01
        const name = lastOneName();
        return name ? `You don't talk about it, and neither does ${name}. It's an easy order to keep, with two of you. You say "before," and "since," and you don't say what.\n\nThere's a place at the table that ${name} always walks round. You've started doing it as well.\n\nThe order holds. You can hear it holding.`
          : `You don't talk about it. There's nobody to talk about it to. You keep the order anyway, and once or twice you catch yourself about to break it.\n\nThe order holds. You can hear it holding.`;
      }
      let t = `You give the order at supper: nobody is to discuss the crisis. Then there's the rest of supper to get through.\n\n`;
      if (isAlive("elias")) {
        t += `Elias enforces it. He only has to clear his throat.\n\n`;
        // SUN-CALLBACKS-01: Deck Four's record, kept or edited, cited by its holder. Text only.
        if (state.promises.elias === "kept") t += `He adds one thing. "Deck Four's record stays whole. I had it from you first. Suppress the rest if you have to. Not that."\n\n`;
        else if (state.promises.elias === "broken") t += `He adds one thing. "${state.flags.prom_deck4_edited ? "You cut a door out of Deck Four." : "Deck Four came out of a buffer, not from you."} This is an order. I enforce orders. I tell the room less than I used to."\n\n`;
      }
      else t += `Nobody has to enforce it. They do that to each other.\n\n`;
      t += `So they go the long way round. People say "before," and "since," and don't say what.\n\n`;
      const quiet = [
        isAlive("tomas") ? `Tomas has stacked the chairs that he used to put out in the evenings.` : ``,
        isAlive("amara") ? `Amara talks to the plants, and stops when you come in.` : ``
      ].filter(Boolean).join(" ");
      if (quiet) t += `${quiet}\n\n`;
      t += `The order holds. You can hear it holding.`;
      return t;
    },
    choices: [
      { text: "Let the silence stand.", flag: { said_room: "stands" }, next: "sun_payoff", effects: { cohesion: -2 }, reply: [`The silence stands. Over the next few shifts it sets into something that no longer needs enforcing. Nobody mistakes that for agreement.`] },
      { text: "Break it once. Say one thing that it cost.", flag: { said_room: "named" }, next: "sun_payoff", effects: { cohesion: 1 }, reply: [`You break it once, at the evening meal: one cost, named out loud, by you. Then you let the silence close again. It closes a little looser than before.`] }
    ]
  },
  reckon_memory: {
    get text() {
      if (nearlyAlone()) { // SUN-STORY-BIBLE-01
        const name = lastOneName(), list = whatRemainsJoinNames((state.dead || []).slice());
        return name ? `You and ${name} decide how they're remembered. You take turns to read a name, ${list}, and after each one somebody says something. Some of the things are very small. ${name} writes them all down.\n\nThen the page goes up on the wall, where the whole ship passes it. The whole ship is the two of you.`
          : `You read the names, ${list}, and after each one you say something. Some of the things are very small. You write them all down.\n\nThen you put the page up on the wall, where the whole ship passes it. That's you.`;
      }
      if (state.flags.crisis === "vent") {
        let t = `You leave it to the people who are left.\n\nThey keep Sela's last circle on the bulkhead. They keep Amara's key on a shelf in the common area, where she could reach it.`;
        // SUN-DEATH-REACTIONS-01: every crew death, in order of death. Tomas knows the ones before his
        // recovery from the casualty board (pair_triage_chart: Rourke "goes in the count. A name, not an
        // entry."); the rest died after he came aboard.
        const named = (state.dead || []).slice();
        const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
        const nameWord = `${words[named.length] || named.length} name${named.length === 1 ? "" : "s"}`;
        const list = whatRemainsJoinNames(named);
        t += isAlive("tomas")
          ? ` Tomas reads out the ${nameWord}, once: ${list}. He takes his time over it.`
          : ` Somebody reads out the ${nameWord}, once: ${list}. Then the crew list goes back in its drawer.`;
        if (state.flags.ring === "fault") t += `\n\nIn the morning somebody has crossed out PRESSURE FAILURE in the log, and written what it was. You know everybody's handwriting by now. It isn't anybody's. They have each done a letter.`;
        t += `\n\nAfter that people say their names at meals, sometimes, in the ordinary way, about ordinary things.`;
        return t;
      }
      // Only when someone besides Rourke has died; the list itself is the whole count, Rourke first.
      const named = (state.dead || []).slice();
      let dead = "";
      if (named.some(k => k !== "rourke")) {
        dead = isAlive("tomas")
          ? ` Tomas reads out the names of the dead, once: ${whatRemainsJoinNames(named)}. He takes his time over it.`
          : ` Somebody reads out the names of the dead, once: ${whatRemainsJoinNames(named)}. Then the crew list goes back in its drawer.`;
      }
      return `You leave it to them to say how ${dead ? "it's all" : "the near thing is"} going to be remembered.\n\nThey don't hold a ceremony. Nobody wants one. They'd only like it not to be a thing that people stop talking about when you come in.${dead}\n\n${isAlive("sela") ? `The yellow circle over the vault hatch` : `Sela's last yellow circle`} stays where it is. Nobody has asked for it to be taken down.`;
    },
    choices: [
      { text: "Let the memory stand.", get flag() { return nearlyAlone() ? {} : { said_room: "open" }; }, next: "sun_payoff", effects: { cohesion: 2 }, get reply() { return [nearlyAlone() ? `You let it stand, all of it. Over the next few shifts you find that you're going the long way round, to pass it.` : `You let it stand, all of it. Nobody takes anything down, and over the next shifts people start choosing the corridors that pass it.`]; } },
      { text: "Close it. The mission still needs a decision.", get flag() { return nearlyAlone() ? {} : { said_room: "closed" }; }, next: "sun_payoff", reply: [`You close it with one sentence and the next duty roster. Nothing is taken down, and nobody adds to it while you are watching.`] }
    ]
  },
  reckon_truth: {
    // SUN-STILL-BURNING-CORRIDOR-01 / PX6-F02: cite the corridor once Jiro has posted it.
    // SUN-STORY-CALLS-01: his public briefing posts it (position_certain); the months line is for runs without a fix.
    get text() {
      const destination = state.flags.course_briefed || state.flags.position_certain
        ? `There may be water under the ice on that planet, and there may be nothing. There's one pass at it, from day 181 to day 184, and the ship has to be in one piece by then.`
        : `There may be water under the ice on that planet, and there may be nothing. It's fourteen months away, and the ship has to last that long in one piece.`;
      if (nearlyAlone()) { // SUN-STORY-BIBLE-01
        const name = lastOneName();
        return name ? `You tell ${name} what you've been carrying about by yourself.\n\n${destination}\n\nThere isn't any shouting. You had got ready for shouting. So you ask what ${name} wants to do with the time.\n\nIt's a while before you get an answer. It has a hot supper in it, and a window, and somebody else to talk to. You write it all down. It doesn't add up to a course.`
          : `You say it out loud, in the galley, to the chairs.\n\n${destination}\n\nNobody shouts. So you ask yourself what you want to do with the time, and you wait, politely, for as long as you would have waited for anybody else.\n\nYou write it down. It doesn't add up to a course.`;
      }
      return `You tell them what you've been carrying about by yourself.\n\n${destination}\n\nNobody shouts. You had got ready for shouting. So you ask them what they want to do with the time.\n\nSomebody wants the planet, water or no water. Somebody wants the heating on and a proper supper, and says it very quickly, in case it isn't allowed. Somebody wants to send one more message, and when you ask who to, there's a shrug.\n\nYou write it all down. It doesn't add up to a course.`;
    },
    get choices() { return nearlyAlone() ? [
      { text: "That's enough. Close it there.", next: "sun_payoff", reply: [`You close it there. There was more. It can wait for another evening.`] },
      { text: "Write down what you still want, too.", next: "sun_payoff", effects: { cohesion: 2, supplies: -1 }, reply: [`It's small and specific, and it has nothing to do with the planet. You write it down as carefully as an order.`] }
    ] : [
      { text: "You have heard enough. Close it there.", flag: { said_room: "enough" }, next: "sun_payoff", reply: [`You close it there. Not everyone was finished. You watch them fold the rest away for later, and you let them.`] },
      { text: "Ask one more person what they still want.", flag: { said_room: "asked" }, next: "sun_payoff", effects: { cohesion: 2, supplies: -1 }, get reply() { return reckonOneMore(); } }
    ]; }
  },
});
