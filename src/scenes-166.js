// Sunsplitter — scenes-166.js
// SUN-SECOND-CHAPTERS-01: Sela's second chapter, for a run after the one that told the first (src/second-chapters.js).
// Strict scene shape only: text | choices | onEnter | image
// SCENE_IDS: two_sela, two_sela_end
// PRECONDITIONS: two_sela: Sela and Lena are alive (twoStart); two_sela_end: some weeks on, Sela is alive (livesCast), Lena may not be.
// STATE WRITES: flags two_sela ("kept" | "quiet" | "out") and two_sela_end ("cut" | "mine" | "left"); cohesion, affinity, trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH: the patient in two_sela is picked with isAlive; two_sela_end has a version without Lena for every opening and reply.
// CANON: new: at home, whatever Sela did badly was taken from her the same day; she asked Lena for work in medbay, and her knots are bad.
// IMAGE: REUSE images/sela.jpg (Sela alone), images/medbay_dim_empty.jpg (nobody in it).
// CHRONOLOGY: a free hour, then some weeks later. Nothing here touches the circles, the card or the list.

// Who walked out on her: somebody who's alive, or you.
function twoSelaPatient() {
  const who = whoElse("tomas", "jiro", "amara");
  if (!who) return `You asked her if the stitches would hurt. She told you how much, and for how long. You left with the needle hanging off your arm.`;
  const she = who === "amara";
  return `${crew[who].first} asked her if the stitches would hurt. She said how much, and for how long. ${crew[who].first} left with the needle hanging off ${she ? "her" : "his"} arm.`;
}

registerScenes({
  two_sela: {
    image: "images/sela.jpg",
    onEnter: () => twoStart("sela"),
    get text() {
      return `Sela is in medbay, in Lena's spare apron. She wants to keep working here, and Lena wants her out.

"She's a disaster," says Lena. "${twoSelaPatient()}"

"It was true," says Sela. "I am also slow, and my knots come undone."

"So why do it?" you ask.

"At home, what I did badly was taken from me the same day," says Sela. "I have never been allowed to be bad at something twice."

"I need people to dare to come in here, Commander," says Lena. "Does she stay?"`;
    },
    choices: [
      { text: "Let her stay. Nobody learns it in a week, even if people stay away.", next: "lives_back", flag: { two_sela: "kept" }, effects: { cohesion: -1 }, affinity: { sela: 6, lena: -2 }, trust: { sela: 5 }, remember: "Sela is bad at medbay, and she wants to go on with it. You let her.",
        reply: [{ who: "lena", text: `Lena throws Sela a needle and a piece of rubber hose. "Forty knots," she says. "Then supper." Sela ties forty, and thirty-eight of them come undone. She asks for more hose.` }, `Nobody else comes in that day.`] },
      { text: "Let her stay, but she keeps quiet. People will come in again, and she'll hate it.", next: "lives_back", flag: { two_sela: "quiet" }, effects: { cohesion: 1 }, affinity: { lena: 2 }, trust: { sela: -2, lena: 3 }, remember: "You let Sela stay in medbay, as long as she didn't tell anybody the truth.",
        reply: [{ who: "lena", text: `The next one in asks Sela if it's bad. She shuts her mouth tight, and she looks at Lena with very big eyes. "That's worse," says Lena. "Look at the floor."` }] },
      { text: "Take the apron back. People who are hurt won't come in while she's here.", next: "lives_back", flag: { two_sela: "out" }, effects: { cohesion: 1 }, affinity: { sela: -3 }, trust: { sela: -4, lena: 4 }, remember: "Sela was bad at medbay, and you took it away from her.",
        reply: [{ who: "sela", text: `"Then it is the same here," says Sela. She folds the apron in four, and she gives it to Lena.` }, `In the morning there's a needle missing from the tray. Lena has seen it, and she doesn't report it.`] }
    ]
  },

  two_sela_end: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => { if (!livesCast("two_sela_end")) return "lives_back"; },
    get text() {
      const was = state.flags.two_sela;
      if (!isAlive("lena")) {
        const open = {
          kept: `Sela is alone in medbay, now that Lena's dead. She's still wearing the apron, and half of her knots hold.`,
          quiet: `Sela is alone in medbay, now that Lena's dead. You told her to keep quiet in here once. She has stopped doing that.`,
          out: `Sela is in medbay, and she's put the apron back on. Lena's dead, and Sela hasn't asked you if she may.`
        }[was];
        return `${open}

You've come because there's a sliver of steel deep in your right hand.

"Will it hurt, if you do it?" you ask.

"Yes," says Sela. "I will be slow, and I may have to cut twice. I would still like to do it. If I slip, you will not close that hand for a month. If we leave it, it may come out by itself, or it may go bad." She holds up the knife. "Who does it, Commander? Or does it stay in?"`;
      }
      const open = {
        kept: `Sela still works in medbay, and she's still bad at it. Half of her knots hold now. Two people have asked Lena, out loud, for somebody else.`,
        quiet: `Sela has worked in medbay for weeks, and she's kept quiet with the patients, as you told her to. People come in again. They look at her face to see how bad it is.`,
        out: `Lena has sent for you and Sela, and you're all in medbay. Since you took the apron away, Sela has practiced her stitches on a torn mattress every night.`
      }[was];
      return `${open}

Today it's Lena who's hurt. There's a sliver of steel deep in her right hand, and she can't cut with her left.

"Will it hurt, if you do it?" Lena asks Sela.

"Yes," says Sela. "I will be slow, and I may have to cut twice. I would still like to do it."

"If she slips, I can't sew for a month," says Lena. "If it stays in, it may come out by itself, or it may go bad." She holds out the knife, halfway between the two of you. "Who does it, Commander? Or does it stay in?"`;
    },
    choices: [
      { text: "Let Sela do it. She's told the truth about what it will cost.", next: "lives_back", flag: { two_sela_end: "cut" }, affinity: { sela: 6 }, trust: { sela: 7 },
        get remember() { return isAlive("lena") ? "Sela cut the steel out of Lena's hand. She did it badly, and she finished it." : "Sela cut the steel out of your hand. She did it badly, and she finished it."; },
        get reply() {
          return [{ who: "sela", text: isAlive("lena")
            ? `It takes thirty minutes, and she does have to cut twice. Lena swears all the way through. Then she looks at the stitches. "Those are terrible," says Lena. "Do the last one again." Sela does it again.`
            : `It takes thirty minutes, and she does have to cut twice. She tells you each time, before it hurts. "Those are the worst stitches that I have seen," says Sela. She pulls at one. "They are holding."` }];
        } },
      { get text() { return isAlive("lena") ? "Do it yourself. Lena needs that hand, and you're quicker." : "Do it yourself, left-handed. You need that hand, and she's slow."; }, next: "lives_back", flag: { two_sela_end: "mine" }, effects: { cohesion: 1 }, affinity: { sela: -2 }, trust: { sela: -3 },
        get remember() { return isAlive("lena") ? "Sela wanted to cut the steel out of Lena's hand. You did it instead." : "Sela wanted to cut the steel out of your hand. You did it yourself."; },
        get reply() {
          return [{ who: "sela", text: isAlive("lena")
            ? `You have it out in four minutes. "Good," says Lena, and she breathes again. Sela has held the bowl for you. "You did that well," she tells you. "I would have liked to do it, even badly."`
            : `You have it out in nine minutes, with your sleeve between your teeth. Sela holds your wrist still. "You did that well," she says. "I would have liked to do it, even badly."` }];
        } },
      { text: "Leave it in for a week. It may work its way out.", next: "lives_back", flag: { two_sela_end: "left" }, effects: { cohesion: -1 }, affinity: { sela: 2 }, trust: { sela: 3 },
        get remember() { return isAlive("lena") ? "Lena couldn't sew for a week, so Sela had to. Lena watched every stitch." : "You left the steel in your hand for a week. Sela told you every day how it looked."; },
        get reply() {
          return [{ who: "sela", text: isAlive("lena")
            ? `It comes out on the eighth day. Until then Lena can't sew, so Sela does all of it. Lena sits next to her with a fat, sore hand. "Tighter," says Lena, every time.`
            : `It comes out on the eighth day. Until then Sela looks at it every morning. "It is worse," she says, seven times. Then she says, "It is better," and you believe her.` }];
        } }
    ]
  }
});

secondChapter("sela", {
  other: "lena",
  open: ["Ask Sela about the apron.", "It's Lena's spare one.", "Look in on Sela in medbay."],
  short: ["Why the apron?", "Look in on Sela"],
  heads: { two_sela: "Medbay | Sela's week with Lena || Does Sela stay?", two_sela_end: "Medbay | A sliver of steel || Who does it?" },
  titles: { two_sela: "The spare apron", two_sela_end: "A sliver of steel" },
  places: { two_sela: "medbay", two_sela_end: "medbay" },
  mood: {
    cut: `Tying knots in a piece of hose. Most of them hold.`,
    mine: `Practicing her stitches. She'd like to be asked next time.`,
    left: `Looking at people's hands, and telling them what she sees.`
  },
  supper: {
    cut: `Sela has found a tear in your sleeve, and she's sewing it up while you eat. It's crooked, and she's very happy.`,
    mine: `Sela has a needle and a piece of hose next to her bowl. She ties a knot between every two spoonfuls, and she doesn't let you help.`,
    left: `Sela looks at everybody's hands before they eat. She tells each of them exactly what's wrong with theirs.`
  },
  ending: {
    cut: `Sela never got good at stitches. She went on doing them, and nobody took the needle away from her.`,
    mine: `Sela never got good at stitches. She asked for the needle every time, and some days she got it.`,
    left: `Anybody who wanted to know how bad it was went to Sela. She told them.`
  }
});
