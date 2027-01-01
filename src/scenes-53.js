// Sunsplitter — scenes-53.js
// 0.28.1c size hygiene. Pure mechanical. exclusive: crisis router + declare + breath onset (word folded into its replies)
// Strict scene shape only: text | choices | onEnter | image

// SUN-WEAKEST-TEN-01: who came aboard last, in the order that they came, and whether there are enough people left for a list on the wall.
function breathLate() {
  const late = state.flags.course === "blister" ? ["jiro", "tomas", "vess"] : ["tomas", "jiro", "vess"];
  return late.filter(who => isAlive(who) && isRecovered(who));
}
function breathList() { return !nearlyAlone() && ["lena", "elias", "mira", "amara", "sela"].some(isAlive); }

registerScenes({

  // SUN-OPEN-PATHS-01: the ship's two failures arrive together, and the Commander says which one is fixed and which one is
  // fought by hand. The order given at the vault fault used to settle it unseen, so almost nobody met the heat.
  // PRE: crisisPath null. WRITES: none here; each onset records its own path. DEATH: none. DEAD SPEECH: every voice is living-gated.
  act3_crisis_router: {
    onEnter: () => "act3_crisis_declare",
    text: () => "",
    choices: []
  },

  act3_crisis_declare: {
    image: "images/crisis_pump.jpg", // SUN-GPT-PICTURES-08: Mira on the last pump; without her, the service passage
    text: () => {
      const told = toldOtherwise("act3_crisis_declare"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-03
      if (told) return told;
      const sac = state.flags.vault_sacrifice;
      let t = `Two alarms go off inside the same hour, at opposite ends of the ship. One is the air. Something is growing in the pipes, and it's eating the filters. The other is the vault. It can't get rid of its heat, and the hatch is getting warm.\n\n`;
      if (sac === "living") t += `The vault has gone short since the fault, because you gave its power to the corridors. Nobody is surprised about the hatch.\n\n`;
      else if (sac === "future") t += `The corridors have gone short since the fault, because you gave their power to the vault. Nobody is surprised about the air.\n\n`;
      else if (sac === "behind") t += `The ring has been frozen since the fault, and you've all been living on the heat that comes out of the back of the vault. Lately there has been more of it.\n\n`; // SUN-BEHIND-VAULT-01
      else t += `They were both hurt in the fault, and neither of them was ever put right.\n\n`;
      t += isAlive("mira") ? `Mira has carried the last spare pump up from engineering, and now she's sitting on it.\n\nMira: Whichever one gets this is fixed. I'll sign that. The other one we do by hand, and I won't sign anything.\n\n`
        : `There's one spare pump left in engineering. Whichever one gets it is fixed. The other one will have to be done by hand.\n\n`;
      if (isAlive("lena") && isAlive("jiro")) t += `Lena: People can't hold their breath while you think about it.\n\nJiro: Nor can the ones in the vault.\n\n`;
      else if (isAlive("lena")) t += `Lena: People can't hold their breath while you think about it.\n\n`;
      else if (isAlive("jiro")) t += `Jiro: The hatch goes up a degree while you think about it. I'm only telling you the rate.\n\n`;
      if (isAlive("tomas") && state.promises.tomas === "made") t += `Tomas doesn't say anything. He asked you once what kind of answer you'd be, on a day like this one.\n\n`;
      else if (closeDeclareLine()) t += `${closeDeclareLine()}\n\n`;
      t += isAlive("mira") ? `Mira: So who gets the pump? The air, or the vault?` : `Who gets the pump: the air, or the vault?`;
      return t;
    },
    choices: [
      { text: "Put the pump on the vault. We'll fight for the air by hand.", next: "breath_onset",
        reply: [{ who: "mira", text: `Mira: On the vault. Then tell everybody to breathe slowly. I mean it. It helps.` }] },
      { text: "Put the pump on the air. We'll save the vault by hand.", next: "prom_price",
        reply: [{ who: "mira", text: `An hour later the corridors smell of nothing at all.\n\nMira: That's the easy one done. Bring gloves.` }] }
    ]
  },

  // ═════════════════════════════════════════════════════════════
  // THE BREATH THEY COST (Living path)
  // ═════════════════════════════════════════════════════════════

  breath_onset: {
    image: "images/breath_onset.jpg",
    onEnter: () => {
      if (state.crisisPath == null) state.crisisPath = "breath";
    },
    text: () => {
      // SUN-DEATH-REACTIONS-01: the load line and the rumor are true only while their people exist.
      let t = deadSinceTether().length
        ? `There's a gray film growing in the air pipes, and it eats filters. There are fewer of you to breathe than there were, and it hasn't helped.\n\n`
        : state.flags.vault_sacrifice === "future" ? `There's a gray film growing in the air pipes, and it eats filters. The scrubbers have run slow since the vault took their power, and now they can't keep up at all.\n\n` // SUN-OPEN-PATHS-01
        : `There's a gray film growing in the air pipes, and it eats filters. The scrubbers can't keep up. They have to do it for everybody you insisted on keeping alive.\n\n`;
      const accusers = ["lena", "elias", "mira", "amara", "sela"].some(isAlive);
      if (breathList()) {
        // SUN-WEAKEST-TEN-01: the talk about whoever came aboard last is a sheet of paper, where everybody can see it.
        const late = breathLate();
        t += `There's a sheet of paper up by the mask locker. It has everybody's name on it, in the order that you came aboard. ${!late.length ? `There's a ruler hanging next to it, on a string. Nobody has drawn the line yet.`
          : `Somebody has ruled a line across it. ${inWords(late.map(crewFirstName))} ${late.length > 1 ? "are" : "is"} under the line.`}`;
        if (isAlive("tomas")) t += `\n\nTomas: That's who stops breathing first. I know the handwriting, and I'm not going to tell you whose it is. It's somebody who's frightened.`;
      } else if (isAlive("tomas")) {
        t += `Tomas has come to find you, and ${nearlyAlone() ? "he shuts the hatch out of habit" : "he has picked a place where people can hear"}.\n\n`;
        t += `"Everybody who's left came in through a rescue hatch, Commander, bar you," he says. "When the air gets short, people draw a line, and I can see where they'd put this one. I'd like to hear you say that nobody's to blame for having been rescued."`;
      }
      if (isAlive("tomas")) {
        // SUN-CALLBACKS-01: who pays, through a present habit. Text only.
        const first = firstAttributableDeath();
        if (first && !diedAtTomasTable().includes(first.who)) t += `\n\n"I count the mouths every night," says Tomas. "Then I count ${state.dead.filter(who => who !== "rourke").length > 1 ? `the others, and it takes longer than it did` : `${crewFirstName(first.who)}, ${leftBehind(first.who) ? `who never got as far as a plate` : `who was gone before I ever sat down here`}`}. Somebody ought to. I'd not like to have to count anybody else."`; // SUN-LEFT-BEHIND-01
        else if (first) t += `\n\n"I still count ${(crew[first.who] && crew[first.who].first) || first.name} when I count the mouths," says Tomas. "I haven't been able to stop. I'd not like to have to do it for anybody else."`;
        if (breathList()) t += `\n\nTomas: I could take it down myself. It wouldn't be the same. They're all waiting to see. Will you do it?`;
      } else if (breathList()) {
        t += `\n\nNobody has signed it. People have stopped in the corridor, to see what you'll do. Do you take it down?`;
      } else {
        t += nearlyAlone() ? `${visibleLivingCrewCount() ? "There are two of you to breathe it. You have each done the sum, and neither of you has said so." : "There's only you left to breathe it. It still isn't enough."}`
          : `Everybody who's left came in through a rescue hatch, except you. When the air gets short that's an easy line to draw, and there's nobody left to stand in front of it.`;
      }
      return t;
    },
    // SUN-DIET-REPLY-FOLD-01 (L-057): the word writes breath_word on the choice (it was the answer
    // screens' only entry write) and its answer is the reply; breath_word_given/_refused retired.
    // SUN-PROMISE-BREATH-01 (decision 27, Hex design A step 5): when Sela's promise is made and she
    // lives, her petition test (prom_price, Breath variant) runs between the word and the hub, and its
    // outcomes return to breath_hub. Otherwise the word goes straight to the hub, as before.
    get choices() {
      const accusers = ["lena", "elias", "mira", "amara", "sela"].some(isAlive);
      const next = state.promises.sela === "made" && isAlive("sela") ? "prom_price" : "breath_hub";
      const list = breathList(), given = isAlive("tomas")
        ? [{ who: "tomas", text: `Tomas nods. ${nearlyAlone() ? "He breathes out." : "He looks round, to see that everybody got that."}` },
           { who: "tomas", text: `Tomas: Then we'll hold to that, the pair of us, and I'll go and see what can be done. You won't like any of it.` }]
        : [accusers ? list ? `You do it slowly, so that everybody sees. Nobody comes and stands next to you while you do.` : `You say it out loud, to the one person there is to say it to.`
             : `You say it out loud. It's very quiet afterward.`,
           `There are still some ways to do this. None of them is a nice one.`];
      return [
        {
          text: list ? breathLate().length ? "Tear it down. Nobody goes short for being rescued." : "Tear it down. Nobody goes under a line." : '"Nobody\'s to blame for still being here."',
          next,
          flag: list ? { breath_word: "given", breath_list: "torn" } : { breath_word: "given" },
          reply: given
        },
        {
          text: list ? "Leave it up. You can't promise anybody air." : '"I can\'t promise that."',
          next,
          flag: list ? { breath_word: "refused", breath_list: "left" } : { breath_word: "refused" },
          reply: [list ? `You walk past it. Everybody has seen you read it.` : nearlyAlone() ? `You haven't promised.${visibleLivingCrewCount() ? " It was heard." : ""}` : accusers || isAlive("tomas") ? `You haven't promised, and everybody heard you not do it.` : `You haven't promised.`,
            { who: "tomas", text: `Tomas doesn't argue. "Then it's your sum, Commander," he says. "I'll not do it for you."` },
            list ? `Behind you somebody straightens it, so that it hangs level.` : `Nobody says anything else. It's not a hard sum.`]
        }
      ];
    }
  },

});
