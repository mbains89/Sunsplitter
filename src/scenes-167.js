// Sunsplitter — scenes-167.js
// SUN-SECOND-CHAPTERS-01: Vess's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_vess, two_vess_end
// PRECONDITIONS: two_vess: Vess and Amara alive. two_vess_end: Vess alive, two_vess answered; Amara may have died.
// STATE WRITES: flags two_vess (told, kept, cured) and two_vess_end (heard, sealed, given); cohesion, affinity, trust, memories.
// DEATH EXPOSURE: none.
// DEAD SPEECH: none. In two_vess_end Amara speaks and acts only behind isAlive("amara"); otherwise she is only remembered.
// CANON (new facts): Vess told Amara that she's afraid of the dark, and she isn't. Amara told her a true secret back; what it was stays unsaid.
//   Vess went a whole day, until the names at night, without thinking of Dawnbreak. Only a Commander who asks hears that.
// IMAGE: REUSE vess.jpg (Vess alone).
// CHRONOLOGY: the first at night in the berths; the last some weeks later, in the galley.

registerScenes({
  // PRE: Vess and Amara alive | WRITES: two_vess by choice | DEATH: none | IMAGE: REUSE images/vess.jpg
  two_vess: {
    image: "images/vess.jpg",
    onEnter: () => twoStart("vess"),
    get text() {
      return `Vess pulls you into berth fourteen and shuts the hatch. She wants help with a lie, before Amara gets here.

"I told Amara that I'm afraid of the dark," says Vess. "I'm not. I had six years of dark. I like it."

There's a bright grow lamp clipped to the bunk.

"Everybody has a secret, and I wanted one. She believed me! That lamp's off her seedlings, and they've gone yellow. She sits here every night until I'm asleep. She likes it. Then she told me one back." Vess has stopped smiling. "Hers was real. She'd never told anybody."

Somebody's coming along the corridor, humming.

"That's her," says Vess. "What do I do?"`;
    },
    choices: [
      { text: "\"Tell her now. I'll stay.\" Amara told her a real secret in return.", next: "lives_back", flag: { two_vess: "told" }, effects: { cohesion: -1 }, affinity: { vess: 2, amara: -2 }, trust: { vess: 5, amara: 4 }, remember: "Vess told Amara that she was afraid of the dark. It wasn't true, and you made her say so.",
        reply: [{ who: "vess", text: `"I made it up," says Vess, before Amara has sat down.` }, { who: "amara", text: `Amara unclips the lamp and winds up the cord. "And mine?" she says. "I won't tell anybody," says Vess. "No," says Amara. "You won't." She doesn't call her "love".` }] },
      { text: "\"Say nothing.\" Amara likes sitting with her, and the truth would hurt.", next: "lives_back", flag: { two_vess: "kept" }, effects: { cohesion: 1 }, affinity: { vess: 4, amara: 2 }, trust: { vess: 1, amara: -2 }, remember: "Vess told Amara that she's afraid of the dark. It isn't true, and you're helping her to hide it.",
        reply: [{ who: "amara", text: `"Budge up, love," says Amara. She has brought her knitting, and she's yawning already. Vess lies down under the lamp and shuts her eyes tight. Over Amara's shoulder, she opens one of them and looks at you.` }] },
      { text: "\"Say you're cured.\" It's another lie, but Amara gets her sleep and her lamp back.", next: "lives_back", flag: { two_vess: "cured" }, effects: { cohesion: 1 }, affinity: { vess: 5, amara: 3 }, trust: { vess: -2 }, remember: "Vess told Amara a lie about the dark. You had her tell another one, to end it.",
        reply: [{ who: "vess", text: `"I'm better," says Vess. "It was you. You cured me." She turns off the lamp to prove it.` }, { who: "amara", text: `There's a sniff in the dark. "Oh, you brave girl," says Amara. She's crying. Vess finds your sleeve and holds on to it.` }] }
    ]
  },

  // PRE: two_vess answered, Vess alive | WRITES: two_vess_end by choice | DEATH: none | IMAGE: REUSE images/vess.jpg
  two_vess_end: {
    image: "images/vess.jpg",
    onEnter: () => { if (!livesCast("two_vess_end")) return "lives_back"; },
    get text() {
      const amara = isAlive("amara");
      const open = {
        told: amara ? `Vess is in the galley with you, drying cups. Amara didn't speak to her for nine days. Then she threw a dishcloth at her, and that was the end of it.`
          : `Vess is in the galley with you, drying cups. Amara didn't speak to her for nine days. Then she threw a dishcloth at her, and that was the end of it. That was before she died.`,
        kept: amara ? `Vess is in the galley with you, drying cups. Amara's asleep at the table. She still sits up every night by that lamp, and half her seedlings have died.`
          : `Vess is in the galley with you, drying cups. Amara sat up with her until the week she died, and never knew. Vess still sleeps with the lamp on.`,
        cured: amara ? `Vess is in the galley with you, drying cups. Amara has told everybody how brave she is. Now Vess gets every job that's in the dark.`
          : `Vess is in the galley with you, drying cups. Amara had told everybody how brave she was. She was still telling them the week she died.`
      }[state.flags.two_vess];
      return `${open}

"I've got a real one now," says Vess, very low. "A secret. It happened on Tuesday. I don't like it. I thought they'd be nicer. But if I tell it, I haven't got one any more."

She has dried the same cup three times.

${amara ? `"Amara told me hers, so I owe her one. But she'd be sad, and she'd want to talk about it. You'd only listen."` : `"I owed Amara one, for hers. I've still got hers. I haven't told anybody."`}

She puts down the cup.

"Who do I tell?" says Vess.`;
    },
    choices: [
      { text: "\"Tell me.\" She shouldn't be alone with it.", next: "lives_back", flag: { two_vess_end: "heard" }, affinity: { vess: 6 }, trust: { vess: 5 }, remember: "Vess went a whole day without thinking of Dawnbreak. You're the only one who knows.",
        reply: [{ who: "vess", text: `"I forgot them," says Vess. "Dawnbreak. All day, until I read out their names at night. I was having a nice time."` },
          { get text() { return isAlive("amara") ? `She cries into the dishcloth. Later Amara sees her red eyes, and then sees you. "So you got it, and I didn't," she says.` : `She cries into the dishcloth, and you hold the cup. "Amara would've made me soup," she says.`; } }] },
      { text: "\"Nobody. It's yours.\" She wanted one of her own.", next: "lives_back", flag: { two_vess_end: "sealed" }, affinity: { vess: 3 }, trust: { vess: 7 }, remember: "Vess has a real secret now. You told her that she could keep it, and you don't know what it is.",
        reply: [{ who: "vess", text: `"Not even you?" says Vess. You shake your head. She stands there and tries it. "It's heavy," she says.` },
          { get text() { return isAlive("amara") ? `At supper Amara asks her what's wrong. "Nothing," says Vess. Amara looks hurt, and passes her the bread.` : `At supper she starts to say something, and looks at Amara's chair, and eats her bread.`; } }] },
      { get text() { return isAlive("amara") ? "\"Tell Amara.\" She's owed a true one, even a sad one." : "\"Tell Amara anyway.\" She was owed a true one."; }, next: "lives_back", flag: { two_vess_end: "given" }, effects: { cohesion: 1 }, get affinity() { return isAlive("amara") ? { vess: 4, amara: 5 } : { vess: 4 }; }, trust: { vess: 3 }, remember: "Vess owed Amara a true secret, and you sent her to pay it. You never heard what it was.",
        reply: [{ get text() { return isAlive("amara") ? `They're in the growing bay for two hours with the door shut. Amara comes out first, with her eyes red. "Don't ask me, love," she says. Vess misses her watch, and you do it for her.` : `Vess goes down to the growing bay and shuts the door. You can hear her voice through it, and then nothing for a long time. She misses her watch, and you do it for her.`; } }] }
    ]
  }
});

secondChapter("vess", {
  other: "amara",
  open: ["Ask Vess about the bright light.", "It's coming from under her hatch.", "Dry the cups with Vess."],
  short: ["Why so bright?", "Dry the cups"],
  heads: { two_vess: "Berth fourteen | Something Vess told Amara || What should Vess do?", two_vess_end: "Galley | Vess has a secret || Who should Vess tell?" },
  titles: { two_vess: "The bright lamp", two_vess_end: "A real one" },
  places: { two_vess: "berths", two_vess_end: "galley" },
  mood: {
    heard: `Told you something on washing-up night. Checks that you've still got it.`,
    sealed: `Has a secret. Wants you to know that she isn't telling you.`,
    given: `Has told her secret, and it wasn't to you. Sleeping better.`
  },
  supper: {
    heard: `Vess looks at you across the table and raises her eyebrows. You shake your head. You haven't told anybody.`,
    sealed: `"I've got a secret," says Vess, to the whole table. She's asked what it is. "No," she says, and she takes more bread.`,
    given: `Vess is drying the cups before anybody has finished with them. "I don't owe anybody anything," she tells you. "I checked."`
  },
  ending: {
    heard: `Vess has more days now when she doesn't think of Dawnbreak until night. She comes and tells you about each one, and she cries less.`,
    sealed: `Vess never did tell you what happened on that Tuesday. Once a year she asks if you'd like to guess, and she says no to all of them.`,
    given: `Vess has other secrets now, small ones, and she tells you most of them. That first one she never has. She says that it went to the right person.`
  }
});
