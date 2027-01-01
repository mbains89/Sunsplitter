// Sunsplitter — scenes-36.js
// 0.28.1c size hygiene. Pure mechanical. mid-b: history_elias + pregnancy_check + tomas_break
// Strict scene shape only: text | choices | onEnter | image
// SUN-WEAKEST-TEN-01: pregnancy_check is asked by whoever it is about. She is in the room, she decides, and she wants to hear the Commander first.
// Which of several partners: whoever is closest, as in childWho (src/scenes-133.js). "" when none of them is left. Once she has sat on that
// table it stays her (flag chart_who), whoever is closest later on, and nobody else's if she has gone.
function chartWho() {
  const f = state.flags, could = ["lena", "mira", "amara", "sela", "vess"].filter(who => isAlive(who) && (who === "vess" ? f.vess_intimate : state.romance[who] || who === "amara" && state.romance.amara_tomas));
  return (f.chart_who ? could.find(who => who === f.chart_who) : could.sort((a, b) => !!state.pursuit[b] - !!state.pursuit[a] || (state.trust[b] || 0) - (state.trust[a] || 0))[0]) || "";
}
const chartFlag = value => ({ pregnancy_risk: value, ...(chartWho() ? { chart_who: chartWho() } : {}) });
const CHART_ASKS = {
  lena: `Lena: I've got less time left than a pregnancy takes. You can do that sum. I've done it, and the pill's still in my pocket. What do you want?`,
  mira: `Mira: It's eight percent, for any one night. I can carry eight percent. I don't know if you can. What do you want?`,
  amara: `Amara: Everybody who ever called me family is gone, love. So I'm not the one to ask if it's sensible. What do you want?`,
  amara_tomas: `Amara: Tomas is out in the passage with soup. He wants whatever I want, he says, so he's no help at all. What about you, love? What do you want?`,
  sela: `Sela: I was taught that nobody should be born who has not been asked. I cannot ask. I have tried all night to think how. So I am asking you. What do you want?`,
  vess: `Vess: I was born on a ship. It's all right. You don't know what you've missed.\n\nVess: Then the others go, one at a time, and it's you and a radio. So think about it. What do you want?`
};
const CHART_SAYS = {
  lena: { want: `She takes the pill out of her pocket and puts it back in the cabinet. It takes her three goes to lock it.`, not: `Lena takes it with her back to you.\n\nLena: Good. It's what I'd have told you to say.\n\nShe runs the tap for a lot longer than one cup of water needs.`, quiet: `Lena waits. Then she puts her coat on.` },
  mira: { want: `Mira: Noted.\n\nShe has hold of your sleeve. She seems to think that it's the edge of the table.`, not: `Mira swallows it dry, and writes down the time.\n\nMira: I'd have said the same. I think. I don't often say that I think.`, quiet: `Mira waits. Then she puts her boots on.\n\nMira: That's an answer.` },
  amara: { get want() { return `Amara laughs, and then she has to borrow ${isAlive("lena") ? `Lena's` : `a`} towel.`; }, not: `Amara takes it with a mouthful of cold tea.\n\nAmara: That's that, then. I'm grand.`, quiet: `Amara waits. Then she puts her boots on.\n\nAmara: Well, that's an answer, Commander.` },
  sela: { want: `Sela: Then somebody has been asked.\n\nShe puts her boots on again very carefully, as if they were somebody else's.`, not: `Sela: I thought that you would say that.\n\nShe takes it. She holds on to the empty paper cup, as if somebody might want it back.`, quiet: `Sela waits. Then she puts her boots on.\n\nSela: That is an answer.` },
  vess: { want: `Vess looks round at the door, as if there might be somebody there already.\n\nVess: Copied.`, not: `Vess takes it.\n\nVess: Received. I'd got as far as a name. It's all right. It was only my mother's.`, quiet: `Vess waits, for a good deal longer than half a beat. Then she puts her boots on.\n\nVess: Received.` }
};
function chartSays(key) { const who = chartWho(); return who ? [{ who, text: CHART_SAYS[who][key] }] : []; }

// SUN-WEAKEST-TEN-01: somebody asked Tomas if the Commander would come for them, and he said yes without knowing. Who it was is kept in the
// flag tomas_asker when he tells you, and that one person comes back to it (`hatch` in src/small-answers.js). "" when there's only him.
const TOMAS_ASKERS = ["sela", "vess", "amara", "jiro", "mira", "lena", "elias"];
function tomasAskerNow() {
  const living = TOMAS_ASKERS.filter(isAlive), among = living.filter(who => !["lena", "elias"].includes(who));
  return inTelling(among[1], among[0], among[2]) || among[0] || living[0] || "";
}
function tomasAsks(line, alone) { const who = state.flags.tomas_asker ?? tomasAskerNow(); return who ? line(crewFirstName(who)) : alone; }

registerScenes({

  history_elias: {
    // SUN-WEAKEST-TEN-01: not the same account again. Whose pen it was, and what he wants.
    text: `Elias is at the docking ring, where Rourke was hit. This time he has the folder open.

Elias: You asked, so I'll say it once. Two growers. Hydroponics. They were on the list. Then I had word to hold a berth for a commander.

Elias: It was my pen that took them off.

He doesn't look at you.

Elias: I said that I'd keep it quiet. I can. I don't sleep much on it. Who else do I tell?`,
    choices: [
      { text: "\"Nobody. We carry it, you and I.\"", next: "prom_make_elias", flag: { past: "owned" }, affinity: { elias: 4 }, trust: { elias: 6 }, reply: [{ who: "elias", text: `Elias: That's two of us, then. It was one.\n\nHe shuts the folder. He walks back with you, and he doesn't count the doors.` }] },
      { text: "\"Nobody, or you'll answer for it.\"", next: "prom_make_elias", effects: { cohesion: -3 }, affinity: { elias: -2 }, flag: { past: "threatened" }, reply: [{ who: "elias", text: `"Noted, Commander." Elias does not move. "I don't spend things because I'm threatened. I spend them when they buy something." He goes back to watching the ring.` }] },
      { text: "\"Tell Lena, and nobody else.\"", next: "prom_make_elias", flag: { past: "lena_only" }, affinity: { lena: 4 }, trust: { lena: 4 }, alive: "lena", reply: [{ who: "elias", text: `It takes him a moment to agree. "Lena, then," says Elias. "Once, in private, the whole file. After that it's hers to carry too."` }] }
    ],
    onEnter: () => {
      state.past_known = true;
      state.past_known_by.elias = true;
      remember("Elias named the cost of your seat. The file is still his.");
    }
  },

  // PRE: medical route with an existing dead-Lena exit | WRITES: paid choices affect resources/pregnancy_risk/lean; governed floor writes pregnancy_risk="unknown"
  // PREGNANCY-LENA-01: living participant opening reads romance.lena only; entry/render write nothing
  // SUN-CONSENT-WORDING-01 (item 19, ruled 2026-11-25): Lena names termination and pregnancy plainly;
  //   no euphemism in her lines or replies. Choice objects (minus reply) are unchanged.
  // DEATH: none | DEAD SPEECH/APPEARANCE: Lena text and recovered-Tomas routing are guarded
  // IMAGE: unchanged living images/lena.jpg / absent images/corridor_pressure_3.jpg resolver; no art work
  pregnancy_check: {
    get text() {
      if (!isAlive("lena")) {
        return `There's nobody left in medical to ask whether anybody could be pregnant. If somebody is, you'll find out some other way.`;
      }
      const who = chartWho(), hers = who === "lena", name = who && crewFirstName(who);
      const stock = `This ship isn't stocked for an unplanned pregnancy. The only nursery aboard is the vault, and it's frozen. I can offer prevention after the fact, if it's today. After that it's a termination, or a pregnancy carried to term.`;
      if (!who) return `Lena stops you in the corridor. She has her work face on.\n\nLena: If you've been with anyone, we need to talk about the medical reality. ${stock}\n\nLena: A live one breathes the same air as the rest of us, and eats. So tell me what's true.`;
      if (hers) return `Lena has shut the medbay door, and she hasn't got her coat on.\n\nLena: I'm the doctor and I'm the patient, so be quick, before one of us walks out.\n\nLena: ${stock}\n\n${CHART_ASKS.lena}`;
      return `Lena has sent for you. ${name} is sitting on the exam table, with her boots off.\n\nLena: ${stock}\n\nLena: It's her body, so it's her say. She wants to hear you first.\n\n${CHART_ASKS[who === "amara" && !state.romance.amara && isAlive("tomas") ? "amara_tomas" : who]}`;
    },
    get choices() {
      // 0.25: after pregnancy resolve → tomas_break if recovered, else Elias lethal entry
      const after = (isAlive("tomas") && state.recovered && state.recovered.tomas) ? "tomas_break" : "act3_lethal_elias_order";
      if (!isAlive("lena")) {
        return [{ text: "Move on.", next: after }];
      }
      return [
        { text: "\"I'd want it. Let's be ready for either.\"", next: after, effects: { cohesion: -2, supplies: -6, embryos: -3 }, flag: chartFlag(true), requires: { supplies: { min: 12 }, trust: { lena: 40 } }, lean: { living: 3 }, reply: [{ who: "lena", text: `Lena: Then I stock for a pregnancy carried to term, and for a termination if one is asked for. No names on the board.` }, ...chartSays("want")] },
        { text: "\"I don't want it. Not out here.\"", next: after, effects: { supplies: -3, cohesion: 1 }, flag: chartFlag(false), reply: [...chartSays("not"), { who: "lena", text: `Lena: Chart closed. Not because it was small. Because it belongs to the people in it.` }] },
        { text: chartWho() === "lena" ? "\"Ask me when you're off duty.\"" : "\"That's private. We'll talk without a doctor.\"", next: after, effects: { cohesion: -5, integrity: -1 }, flag: chartFlag("unknown"), reply: [{ who: "lena", text: `Lena: ${chartWho() === "lena" ? "I'm never off duty. That's why I asked you now." : "Then talk fast."} Early is a pill. Late is a termination or a birth. That isn't a threat. That's obstetrics.` }] },
        { text: "Say nothing. You don't know.", next: after, flag: chartFlag("unknown"), reply: [...chartSays("quiet"), { who: "lena", text: `Lena: My hatch is open until ten.` }] }
      ];
    }
  },
  // 0.22: reachable only after recovered.tomas (wired in 0.23)
  tomas_break: {
    onEnter: () => {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return "act3_lethal_elias_order";
      }
      if (!hasMark("tomas", "warned")) {
        const [fond, trust] = { living: [8, 10], behind: [4, 5] }[state.flags.vault_sacrifice] || [-5, -8]; // behind: nobody lost by it (SUN-BEHIND-VAULT-01)
        addAffinity("tomas", fond);
        addTrust("tomas", trust);
        mark("tomas", "warned");
        state.flags.tomas_asker = tomasAskerNow();
        remember("Tomas told you he was running out of something quieter than faith.");
      }
    },
    get text() {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return `The space where Tomas would have found you stays empty. Someone else has already taken his quiet shifts. The ship does not offer his warning.`;
      }

      const told = toldOtherwise("tomas_break"); // SUN-SECOND-TELLING-03, SUN-THIRD-RUN-03
      if (told) return told;
      // SUN-LAST-STRETCH-01: the words of this telling, in the way he talks.
      let t = `Tomas is standing in the galley hatch, with his hand on the lever. He hasn't made up his mind to come in, and he hasn't made up his mind to go.\n\nHe has a calm that he puts on in the morning, the way other people put on a shirt. He hasn't got it on.\n\n`;
      t += {
        future: `Tomas: You'd chosen the vault before I was here to argue about it. So I've been round the ring, where there aren't any lights now. ${visibleLivingCrewCount() < 3 ? `It didn't take long. There are a great many beds.` : `I can tell you who sleeps there, and which of them say that they don't mind.`}`,
        living: `Tomas: You chose the living, and I was glad of it. Then I went down and read the gauges, and I was still glad. I'd have liked to find out that I was a man who'd be sorrier than that.`,
        behind: `Tomas: You found a way through that nobody had to lose by. So I told them that you always will. I said it lying down, with my back to a warm wall. It's easy to be sure of somebody in there.`
      }[state.flags.vault_sacrifice] || `Tomas: I tell people what I've always told them. Last night I could hear myself doing it. There's something that I'm running out of, and I don't think it's faith.`;
      t += `\n\n`;
      // SUN-CALLBACKS-01: the ring's dead, through a present habit. Text only.
      // SUN-DEATH-REACTIONS-01: and the dead he ate beside after the tether, in order of death.
      const table = diedAtTomasTable();
      const tableNames = whatRemainsJoinNames(table);
      if (state.flags.crisis === "vent") t += `Tomas: I put a plate out for Amara at supper, and one for Sela. I never got to eat with either of them here.${table.length ? ` I did eat with ${tableNames}.` : ``} My hands do it by themselves.\n\n`;
      else if (table.length) t += `Tomas: I still put ${table.length > 1 ? "plates" : "a plate"} out for ${tableNames} at supper. My hands do it by themselves. If I made them stop, I'd have to think about why.\n\n`;
      t += `Tomas: If I'm told one more time that it couldn't be helped, I'm going to go to pieces. I'd sooner that you heard that from me than came in and found it.

${tomasAsks(name => `Tomas: ${name} can't sleep, and wanted to know why I was so sure that you'd come for us, if it was us or the vault. I said that ${state.promises.tomas === "made" ? "you'd promised me. Then I lay awake as well" : "I knew you. I said it as if I'd asked"}.`,
  `Tomas: There's only me now to lie awake over it. If it was me or the vault, would you come? I've been telling myself that you would.`)}

${leftSignTomasLine()}Tomas: ${state.promises.tomas === "made" ? "So I'm asking again. Is it still true?" : "So I'm asking now. Is it true, what I said?"}`;
      return t;
    },
    get choices() {
      if (!isAlive("tomas") || !state.recovered || !state.recovered.tomas) {
        return [{ text: "Continue without him.", next: "act3_lethal_elias_order" }];
      }
      // Edit A: original/shipped requires only — third choice keeps trust gate; no full resource gates
      return [
        {
          text: "\"It's true. I'd always come for you.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: 5 },
          flag: { tomas: "living" },
          lean: { living: 4 },
          mark: { tomas: "held" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: Always is a long word. I'm going to hold you to every letter of it.\n\nThe calm takes a while to come back, but it does, and this time it stays.` }]
        },
        {
          text: "\"It isn't true. The vault comes first.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: -4, integrity: 2 },
          flag: { tomas: "future" },
          lean: { future: 4 },
          mark: { tomas: "broke" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: Then I know where I am, Commander.\n\nThe calm comes back into his face all at once. You'd liked it better without.${nearlyAlone() ? `` : ` He goes off to take back what he'd said, one bunk at a time.`}` }]
        },
        {
          text: "\"Go on saying it. A little longer.\"",
          next: "act3_lethal_tomas_cost",
          effects: { cohesion: 2, supplies: -1 },
          flag: { tomas: "hold" },
          requires: { trust: { tomas: 45 } },
          mark: { tomas: "held" },
          alive: "tomas",
          reply: [{ who: "tomas", text: `Tomas: That isn't a yes.\n\nHe waits, and you don't say anything else.\n\nTomas: I can do a little longer. I've done it on less. I only wish that you hadn't let me see you think about it.` }]
        }
      ];
    },
    image: "images/tomas_break.jpg"
  },

  // --- 0.22.1 Explicit Art Utilization (one-shot pure-data aftermath variants) ---
  // Gates: romance + isAlive + !done flag. Declining original choices leaves spine identical.
  // Dead characters never speak or appear.

});
