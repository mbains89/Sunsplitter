// Sunsplitter — scenes-162.js
// SUN-SECOND-CHAPTERS-01: Mira's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_mira, two_mira_on, two_mira_end
// PRECONDITIONS: Mira and Amara alive at two_mira; only Mira at two_mira_end, which has a version without Amara.
// STATE WRITES: two_mira, two_mira_on, two_mira_end by choice; small cohesion, affinity and trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH: two_mira_on leaves if either has died; Amara speaks and appears in two_mira_end only behind isAlive("amara").
// CANON (new facts): Amara once laughed at Mira's "The soup is safe", and Mira kept a list of nineteen lines on how to make it happen again. Mira tests the pumps on Thursday evenings.
// IMAGE: REUSE images/mira_arms_folded.jpg (Mira alone).
// CHRONOLOGY: two_mira_on directly after two_mira; two_mira_end some weeks later.

registerScenes({
  two_mira: {
    image: "images/mira_arms_folded.jpg",
    onEnter: () => twoStart("mira"),
    get text() {
      return `Mira is in the engine room with her arms folded. Amara is across the bench from her with a sheet of paper.

"Mira's been keeping a list about me, Commander," says Amara. "I found it on her bench."

She reads it out. "Likes gossip: bring some. Hates carrying water: carry it. Asked about brother: she cried. Do not repeat."

"Amara laughed at something I said once," says Mira. "I want it to happen again. I'm writing down what works."

"I thought you came to see me because you liked it," says Amara.

"I do like it," says Mira. "I wanted to get it right as well."

Amara holds the sheet out to you.

"Who gets to keep this?" says Amara.`;
    },
    choices: [
      { text: "Give Amara the list. Nobody asked her before they wrote it.", next: "two_mira_on", flag: { two_mira: "gave" }, affinity: { amara: 4, mira: -2 }, trust: { amara: 4, mira: -2 }, remember: "Mira kept a list on how to make Amara laugh. You gave it to Amara.",
        reply: [{ who: "amara", text: `Amara folds it up small and puts it down her top. "Nineteen lines," she says. "My own mother couldn't have told you nineteen things about me."` }, { who: "mira", text: `"I haven't got a copy," says Mira.` }] },
      { text: "Let Mira keep it. She'd get Amara wrong without it.", next: "two_mira_on", flag: { two_mira: "kept" }, affinity: { mira: 5, amara: -3 }, trust: { mira: 4, amara: -3 }, remember: "Mira kept a list on how to make Amara laugh. You let her keep it.",
        reply: [{ who: "amara", text: `"Grand," says Amara. She puts the sheet down on the bench. "Write this down, so. She left."` }, `Mira has the pencil in her hand. She puts it away again.`] },
      { text: "Mira keeps it, and writes one about herself. Amara gets that one. Mira will hate it.", next: "two_mira_on", effects: { cohesion: 1 }, flag: { two_mira: "swap" }, affinity: { amara: 3, mira: -1 }, trust: { amara: 2, mira: 1 }, remember: "Mira kept a list on how to make Amara laugh. You had her write one about herself, for Amara.",
        reply: [{ who: "mira", text: `It takes Mira twenty minutes, and she gets four lines. She's red to the ears when she hands it over.` }, { who: "amara", text: `"Is that all there is?" says Amara. She isn't teasing. She reads it again on her way out.` }] }
    ]
  },

  two_mira_on: {
    image: "images/mira_arms_folded.jpg",
    onEnter: () => { if (!isAlive("mira") || !isAlive("amara")) return "lives_back"; },
    get text() {
      return `Amara has gone back to work. Mira is still at the bench in the engine room. She wants to know if she should ask Amara about her brother again.

"The time that Amara laughed, I'd told her that the soup was safe," says Mira. "She had to hold on to the table. I'd tested it, and it was safe. I don't know what was funny."

"People thank me when I mend things," says Mira, "and then they go. That night Amara stayed for forty-one minutes, and nothing was broken."

She lines up two spanners.

"Then I asked about her brother, and I made her cry. I haven't asked since. Should I ask her again?"`;
    },
    choices: [
      { text: "\"Ask her again. Nobody else does.\"", next: "lives_back", flag: { two_mira_on: "ask" }, affinity: { mira: 3, amara: 3 }, trust: { mira: 3 }, remember: "You told Mira to ask Amara about her brother again, though it had made her cry.",
        reply: [{ who: "mira", text: `Mira goes straight away, with no coat on. You hear her ask it from the corridor, much too loudly.` }, { who: "amara", text: `"Ah, Mira," says Amara. Her voice has gone already. "Shut the door, at least."` }] },
      { text: "\"Leave it. Let Amara bring him up.\"", next: "lives_back", flag: { two_mira_on: "wait" }, affinity: { amara: 1 }, trust: { mira: 4, amara: 2 }, remember: "You told Mira to wait until Amara spoke about her brother herself.",
        reply: [{ who: "mira", text: `"How long does that take?" says Mira. You don't know. She doesn't like that.` }, { who: "amara", text: `At supper Mira passes Amara the salt and says nothing at all. Amara looks at her twice. "Are you sick?" says Amara.` }] },
      { text: "\"I'll ask her. You've upset her enough.\"", next: "lives_back", flag: { two_mira_on: "yours" }, affinity: { amara: 5, mira: -3 }, trust: { amara: 3, mira: -2 }, remember: "You asked Amara about her brother yourself, and told Mira to keep out of it.",
        reply: [{ who: "mira", text: `"Yes," says Mira. "You'd be better at it." She picks up a spanner, and there's nothing there that needs one.` }, { who: "amara", text: `Amara talks to you until the lamps go down. "Did Mira send you?" she says, at the end.` }] }
    ]
  },

  two_mira_end: {
    image: "images/mira_arms_folded.jpg",
    onEnter: () => { if (!livesCast("two_mira_end")) return "lives_back"; },
    get text() {
      const f = state.flags;
      if (!isAlive("amara")) {
        const open = {
          gave: `Mira found her list in Amara's things. Amara had marked it, like an exam: eleven right out of nineteen.`,
          kept: `Mira still has her list about Amara. It's on the bench, and she has stopped adding to it.`,
          swap: `Mira found the list about herself in Amara's things. Amara had added a fifth line: FUNNY. DOESN'T KNOW.`
        }[f.two_mira] || `Mira has been thinking about Amara.`;
        return `You're in the engine room with Mira, some weeks after the business with the list. She wants an evening off.

${open}

"I want to sit at Amara's bench on Thursday evenings," says Mira. "I don't want to do anything there. I used to go and see her, and I still get up to go."

She looks at the pumps.

"Thursday is when I test these. I've never missed one. Last month I heard a valve going that would have flooded this deck. Somebody else would have to do it, and they'd do it worse."

"Can I have Thursdays?" says Mira.`;
      }
      const open = {
        gave: `Amara marked the list like an exam, eleven right out of nineteen, and gave it back. Mira visits without it now. She has brought the wrong tea twice.`,
        kept: `Amara has done the opposite of the list for weeks, to spite it. The list says milk in her tea, so she takes it black, and hates it. Last night Mira tore the list up in front of her.`,
        swap: `The first line of Mira's own list was LIKES QUIET. Amara kept to it, and they hardly spoke for weeks. Yesterday Mira crossed it out.`
      }[f.two_mira] || `Mira and Amara are speaking again.`;
      const him = {
        ask: ` She asks about the brother most weeks. Amara cries, and goes on talking.`,
        wait: ` Amara hasn't mentioned her brother, and Mira hasn't asked.`,
        yours: ` Amara talks about her brother to you. She doesn't to Mira.`
      }[f.two_mira_on] || ``;
      return `You're in the engine room with Mira, some weeks after the business with the list. She wants an evening off.

${open}${him}

"Amara wants me on Thursday evenings," says Mira. "She says I'm to come with nothing in my hands."

She looks at the pumps.

"Thursday is when I test these. I've never missed one. Last month I heard a valve going that would have flooded this deck. Somebody else would do it worse."

"Can I have Thursdays?" says Mira.`;
    },
    choices: [
      { text: "Give her Thursdays. You'll test the pumps.", next: "lives_back", effects: { cohesion: 1 }, flag: { two_mira_end: "off" }, affinity: { mira: 7 }, trust: { mira: 3 }, remember: "You gave Mira her Thursday evenings, and tested the pumps yourself.",
        get reply() {
          return isAlive("amara")
            ? [{ who: "amara", text: `You miss a bad valve, and Mira finds it on Friday. On Thursday, though, you can hear Amara laughing from two decks away.` }, { who: "mira", text: `"I told her you were adequate," says Mira. "I don't know what was funny."` }]
            : [`You miss a bad valve, and Mira finds it on Friday.`, { who: "mira", text: `"It's only a valve," says Mira, who has never said that before. She sat at Amara's bench for three hours. She doesn't say what it was like. She asks for the next one.` }];
        } },
      { text: "Say no. Nobody else hears a bad pump.", next: "lives_back", flag: { two_mira_end: "work" }, affinity: { mira: -4 }, trust: { mira: 3 }, remember: "Mira asked for her Thursday evenings, and you kept her at the pumps.",
        get reply() {
          return isAlive("amara")
            ? [{ who: "mira", text: `"That's correct," says Mira. On Thursday she hears another valve going, and she gets to it in time.` }, { who: "amara", text: `Amara had put out two cups. She puts Mira's back on the shelf. "Tell her she was right about the pump," she says to you.` }]
            : [{ who: "mira", text: `"That's correct," says Mira. On Thursday she hears another valve going, and she gets to it in time. She tells you about it with her back to you.` }, `Amara's bench has dust on it by the end of the month.`];
        } },
      { text: "Give her the evening, but down here. She'd still hear the pumps.", next: "lives_back", flag: { two_mira_end: "here" }, affinity: { mira: 3 }, trust: { mira: 1 }, remember: "You had Mira spend her Thursday evenings in the engine room, near the pumps.",
        get reply() {
          return isAlive("amara")
            ? [{ who: "amara", text: `Amara comes down with two cups and a cushion. She has to shout over the pumps. By nine she has a headache, and she stays until ten.` }, { who: "mira", text: `Mira gets up six times to listen to something. "I'm sorry," she says, each time.` }]
            : [{ who: "mira", text: `Mira carries Amara's stool down, and puts it by the pumps. She doesn't sit on it. "It was quieter where it was," she says. She gets up six times to listen to something.` }];
        } }
    ]
  }
});

secondChapter("mira", {
  other: "amara",
  open: ["See what Mira has written.", "Amara has found it.", "Look in on Mira."],
  short: ["What has Mira written?", "Look in on her"],
  heads: {
    two_mira: "Engine room | Mira's list || Who keeps the list?",
    two_mira_on: "Engine room | What Mira wants to know || Should she ask again?",
    two_mira_end: "Engine room | Mira's Thursdays || Can she have them?"
  },
  titles: { two_mira: "Nineteen lines", two_mira_on: "The soup was safe", two_mira_end: "Thursdays" },
  places: { two_mira: "engine", two_mira_on: "engine", two_mira_end: "engine" },
  mood: {
    off: `Wants to know what day it is. Hopes it's Thursday.`,
    work: `Testing the pumps. Not talking about Thursday.`,
    here: `Trying to sit still next to a pump.`
  },
  supper: {
    off: `Mira has come to the table with nothing in her hands. She doesn't know where to put them.`,
    work: `Mira has tested the pumps before supper, so that she can sit through it. She gets up once anyway.`,
    here: `Mira has brought a second chair up from the engine room. She says that it's only on loan.`
  },
  ending: {
    off: `Mira still takes Thursday evenings off. Somebody else tests the pumps, and she checks them on Friday.`,
    work: `Mira never missed a Thursday at the pumps. She kept the evening free for years, and worked through it.`,
    here: `Mira kept two seats by the pumps. On Thursdays she sat down in one of them, for as long as she could.`
  }
});
