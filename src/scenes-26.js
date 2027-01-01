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

// SUN-SIX-SCENES-OUT-01: the names of the dead, once, in the answer to the order that lets them be remembered. It was a screen (reckon_memory).
// Only when somebody besides Rourke has died; the list itself is everybody, in order of death.
function reckonNames() {
  const named = (state.dead || []).slice(), reader = isAlive("tomas") ? "Tomas" : "Somebody";
  if (!named.some(who => who !== "rourke")) return [];
  const kept = state.flags.crisis === "vent" ? `They keep Sela's last circle on the bulkhead, and Amara's key on a shelf where she could reach it. ` : ``;
  return [`${kept}At supper ${reader === "Tomas" ? reader : "somebody"} reads out the names, once: ${whatRemainsJoinNames(named)}. ${reader === "Tomas" ? `He takes his time over it.` : `Then the crew list goes back in its drawer.`}${state.flags.crisis === "vent" && state.flags.ring === "fault"
    ? `\n\nIn the morning somebody has crossed out PRESSURE FAILURE in the log, and written what it was. It isn't anybody's handwriting. They have each done a letter.` : ``}`];
}

// SUN-WEAKEST-TEN-02: when it has all been read out, somebody asks the one thing that isn't on the page.
function reckonAsks() {
  const who = ["lena", "amara", "sela", "jiro", "tomas", "vess", "elias", "mira"].find(isAlive);
  return who ? `Nobody gets up yet.\n\n${{
    lena: `Lena: I've one question, and it isn't a medical one. If it was all tomorrow, would you do the same again?`,
    amara: `Amara: I've the one question, and then I'll let you sit down. If you'd it all to do over, would you give the same orders?`,
    sela: `Sela: I would like to ask one thing. If all of it were tomorrow, would you give the same orders?`,
    jiro: `Jiro: One question. If you were given it all again from the beginning, would you give the same orders?`,
    tomas: `Tomas: I'd like to ask you something${nearlyAlone() ? `` : `, in front of everybody`}. If you had it all to do again, would you give the same orders?`,
    vess: `Vess: Query. If it was all to do again. Same orders?`,
    elias: `Elias: One question. Would you give them again? The same orders?`,
    mira: `Mira: One question. If you ran it again from the start, would you give the same orders?`
  }[who]}` : `There's nobody to ask you, so you ask yourself. Would you give the same orders again?`;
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
        t += `"We're still here," she says. "I checked."\n\n`;
      }
      return t + reckonAsks();
    },
    choices: [
      { text: "\"No. I got some of it wrong.\"", flag: { said_room: "wrong" }, next: "sun_payoff", effects: { cohesion: 2 }, reply: [`Somebody asks you which. So you go back to the top of the page, and you say which. It takes longer than the reading did. Nobody leaves until you've got to the end.`] },
      { text: "\"Yes. The same orders.\"", flag: { said_room: "same" }, next: "sun_payoff", reply: [`Nobody likes it. Nobody looks away from you, either. Somebody nods, once, the way you'd nod at a price. Then they go back to work.`] }
    ]
  },
  // SUN-CHANGE-PLACES-01
  // PRE: the supper vote, every third run, Lena and Elias both alive (OTHER_ORDERS, src/other-orders.js): each side argues for the other | WRITES: flags.swap, flags.side, trust by choice
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena and Elias are living, Mira asks only if she is | IMAGE: REUSE images/galley.jpg (nobody in it)
  change_places: {
    image: "images/galley.jpg",
    get text() {
      if (!isAlive("elias") || !isAlive("lena")) return `They've changed places, and nobody wants to start. In the end they only eat.`;
      return `They sit down in each other's places, and nobody wants to start. Then Elias stands up. He has to speak for the living now, and he does it properly, because it's an order.

Elias: I know how each of you takes your tea. I don't know that about anybody in the vault. If it were them or you, I'd shut the hatch. I'd do it for the tea.

He sits down. He looks as if somebody has hit him.

Lena: Right. The vault, then. They can't come and tell me where it hurts. That's all of it. I've been aboard for months, and I've never once gone down there to ask.

Nobody has picked up a spoon.

${isAlive("mira") ? `Mira: Those were both good. I can only build for one of them. Who won?` : `They're all looking at you. Who won?`}`;
    },
    get choices() {
      if (!isAlive("elias") || !isAlive("lena")) return [{ text: "Eat with them.", next: "sun_payoff" }];
      return [
        { text: "Elias won. The living come first.", next: "sun_payoff", flag: { swap: "elias", side: "room" }, lean: { living: 3 }, trust: { lena: 4, elias: 2 },
          reply: [{ who: "elias", text: `"I didn't mean it," says Elias.` }, { who: "lena", text: `"You did," says Lena. "You did it better than I do."` }, `Elias doesn't say anything else until the plates have been washed. He washes them.`] },
        { text: "Lena won. The vault comes first.", next: "sun_payoff", flag: { swap: "lena", side: "vault" }, lean: { future: 3 }, trust: { elias: 4, jiro: 3 },
          reply: [{ who: "lena", text: `"I was only showing him how it's done," says Lena. Then she gets her coat.` }, `She goes down to the vault by herself, and she's there for an hour.`, { who: "lena", text: `"I asked them," says Lena, when she comes back. "I thought that somebody should."` }] },
        { text: "Nobody won. Sit down and eat.", next: "sun_payoff", flag: { swap: "none" }, lean: { living: 1, future: 1 }, trust: { mira: 3, tomas: 3, amara: 3 },
          reply: [`Nobody changes back. The food's getting cold, so there isn't any point. By the end of it Elias has Lena's cup, and Lena has his chair, and they're having an argument about salt.`] }
      ];
    }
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
        if (state.promises.elias === "kept") t += `Elias: Deck Four's record stays whole. I had it from you first. Suppress the rest if you have to. Not that.\n\n`;
        else if (state.promises.elias === "broken") t += `Elias: ${state.flags.prom_deck4_edited ? "You cut a door out of Deck Four's record." : "I had to hear about Deck Four from a wall, and not from you."} I'll make them keep this order. I won't tell them that it's right.\n\n`;
      }
      else t += `Nobody has to enforce it. They do that to each other.\n\n`;
      t += `So they go the long way round. People say "before," and "since," and don't say what.\n\n`;
      const quiet = [
        isAlive("tomas") ? `Tomas has stacked the chairs that he used to put out in the evenings.` : ``,
        isAlive("amara") ? state.flags.breath_answer === "garden" ? `Amara talks to the empty racks, and stops when you come in.` : `Amara talks to the plants, and stops when you come in.` : ``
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
  reckon_truth: {
    // SUN-STILL-BURNING-CORRIDOR-01 / PX6-F02: cite the corridor once Jiro has posted it.
    // SUN-STORY-CALLS-01: his public briefing posts it (position_certain); the months line is for runs without a fix.
    get text() {
      const destination = state.flags.course_briefed || state.flags.position_certain
        ? `There may be water under the ice on that planet, and there may be nothing. There's one pass at it, from day 181 to day 184, and the ship has to be in one piece by then.`
        : `There may be water under the ice on that planet, and there may be nothing. It was fourteen months away when you first heard of it, and the ship has to get there in one piece.`;
      if (nearlyAlone()) { // SUN-STORY-BIBLE-01
        const name = lastOneName();
        return name ? `You tell ${name} what you've been carrying about by yourself.\n\n${destination}\n\nThere isn't any shouting. You had got ready for shouting. So you ask what ${name} wants to do with the time.\n\nIt's a while before you get an answer. It has a hot supper in it, and a window, and somebody else to talk to. You write it all down. It doesn't add up to a course.`
          : `You say it out loud, in the galley, to the chairs.\n\n${destination}\n\nNobody shouts. So you ask yourself what you want to do with the time, and you wait, politely, for as long as you would have waited for anybody else.\n\nYou write it down. It doesn't add up to a course.`;
      }
      return `You tell them what you've been carrying about by yourself.\n\n${destination}\n\nNobody shouts. You had got ready for shouting. So you ask them what they want to do with the time.\n\nSomebody wants the planet, water or no water. Somebody wants the heating on and a proper supper, and says it very quickly, in case it isn't allowed.${state.flags.last_tx_spent || visibleLivingCrewCount() < 3 ? "" : " Somebody wants to send one more message, and when you ask who to, there's a shrug."}\n\nYou write it all down. It doesn't add up to a course.`;
    },
    get choices() { return nearlyAlone() ? [
      { text: "That's enough. Close it there.", next: "sun_payoff", reply: [`You close it there. There was more. It can wait for another evening.`] },
      { text: "Write down what you still want, too.", next: "sun_payoff", effects: { cohesion: 2, supplies: -1 }, reply: [`It's small and specific, and it has nothing to do with the planet. You write it down as carefully as an order.`] }
    ] : [
      { text: "That's enough. Stop there.", flag: { said_room: "enough" }, next: "sun_payoff", reply: [`You close it there. Not everyone was finished. You watch them fold the rest away for later, and you let them.`] },
      { text: "Ask one more person what they still want.", flag: { said_room: "asked" }, next: "sun_payoff", effects: { cohesion: 2, supplies: -1 }, get reply() { return reckonOneMore(); } }
    ]; }
  },
});

// SUN-CHANGE-PLACES-01: one line in an ending, by who won.
function swapEndingLine(vault) {
  return {
    elias: isAlive("elias") && `Elias still says that he didn't mean it. He knows how everybody aboard takes their tea.`,
    lena: vault && isAlive("lena") && `Most evenings Lena goes down to the vault and asks them where it hurts. Then she writes down that nobody complained.`,
    none: `There are still two kettles in the galley. Nobody could tell you anymore which side either of them is on.`
  }[state.flags.swap] || "";
}
