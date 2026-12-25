// Sunsplitter — scenes-108.js
// SUN-GOOD-NEWS-01 (L-067): what a crew that's fond of you leaves out. Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: good_news
// SPINE: an owed scene of laterHandoff (src/scenes-77.js), in front of the crisis, where lull (src/scenes-105.js) stands in a run
//   with less cohesion. A run has one of the two. Leaves by later_back.
// WHY: always giving the kindest order had no cost in the story. The crew gets on so well that nobody will tell you what's wrong.
// PRECONDITIONS: as lull; cohesion 80 or more, hull over 20 and stores over 10, Mira and three others living. Never in an older save. Found in one of two ways, by telling.
// STATE WRITES: said_news ("first" | "night" | "told", src/small-answers.js, which says it again later); declared cohesion and
//   integrity; trust, lean. No memory line.
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: everybody named is gated by isAlive; Mira by the precondition.
// IMAGE: REUSE of a people-free plate. Wanted: the back of a galley door, with a handwritten list taped to it.
// ═════════════════════════════════════════════════════════════════

const FOND_CREW = 80; // cohesion at which nobody wants to be the one to say it
LATER_SCENES.good_news = { due: id => quietBeforeCrisis(id) && state.cohesion >= FOND_CREW && isAlive("mira") && visibleLivingCrewCount() >= 4 &&
  state.integrity > 20 && state.supplies > 10 }; // worse than that, nobody could round it up

// What was left out, found in the reports or on the list. The first three who are living and aboard, in this order.
const NEWS_KEPT = {
  tomas: [`Tomas has put the stores down as "plenty, for now".`, `"Nine tins short on the count. I'm looking." That's Tomas.`],
  lena: [`Lena's sheet has a line at the bottom for herself. It says FINE.`, `"My left hand, some mornings." That's Lena.`],
  jiro: [`Jiro has put down where the ship is. He hasn't put down how sure he is.`, `"The last fix. It's wider than I'd like." That's Jiro.`],
  elias: [`Elias's says QUIET NIGHT. It has said that for nine nights running.`, `"The door by the laundry. I've got a chair against it." That's Elias.`],
  amara: [`Amara's, from the growing bay, is one word long. GRAND, it says.`, `"Mold, second rack. It's only the one corner." That's Amara.`],
  sela: [`Sela has written, "The vault is as it was." She doesn't say when.`, `"One of the lamps in the vault is not well." That's Sela.`],
  vess: [`Vess's log for the night says "Nothing to report", and it's got four lines rubbed out above it.`, `"Relay drops out for a minute most nights. No action taken." That's Vess.`]
};
function newsKept(way) { return Object.keys(NEWS_KEPT).filter(isAlive).slice(0, 3).map(who => NEWS_KEPT[who][way]); }

// What Remains, under "About the ship".
function newsEndingLine() {
  const alone = nearlyAlone();
  return {
    first: alone ? `Nobody brings you the bad news in the mornings now. You go and look at it for yourself, before breakfast.` : `The first thing that anybody says to you in the morning is what's wrong. They've got quite quick at it.`,
    night: alone ? `You still go round with the torch, at three in the morning.` : `You still go round with the torch, at three in the morning. People leave the hatches open for you.`,
    told: `There's a list on the back of the galley door of everything that's wrong. Some of it's in your writing.`
  }[state.flags.said_news] || "";
}

registerScenes({

  // PRE: the late calls are over, the crisis hasn't begun, and the crew is close | WRITES: said_news by choice | DEATH: none
  // IMAGE: REUSE images/corridor_variant_3.jpg (people-free)
  good_news: {
    image: "images/corridor_variant_3.jpg",
    text: () => toldAgain() ? `You only find it because you've pulled the galley door shut behind you, to get at the mop.

There's a sheet of paper taped to the back of the door. NOT FOR THE COMMANDER, it says at the top. Underneath there's a list, and you know all of the handwriting.

"The drip behind the pump. There's a bucket under it, and it holds 9.2 liters." That's Mira.

${newsKept(1).join("\n\n")}

A few of them have been ticked. The last one hasn't. "How late the Commander sits up," it says.

The door opens. It's Mira, with a pencil. She looks at you, and then she looks at the list. "It's only what we thought we could mend without you," she says.`
      : `It has been quiet for three days, and Mira's report says that the hull is "about the same".

You read it again. Mira has never put "about" in a report in her life.

You get the others out of the tray, and lay them next to it.

${newsKept(0).join("\n\n")}

You go and look for yourself. None of it's quite the truth. It has all been rounded, and every time it's been rounded the same way.

Mira's in the hatch when you look up. "You'd slept," she says. "Two nights in a row. Seven hours, and then six and a half. Nobody planned it. We each thought that we'd see how long it could last."`,
    get choices() {
      return [
        { text: "\"Bad news first. Every morning, all of it.\"", next: "later_back", effects: { cohesion: -7, integrity: 4 }, flag: { said_news: "first" }, lean: { future: 1 },
          reply: `The first morning it takes an hour and ten minutes, and nobody will look at you. By the end of the week it's down to twenty. Things get mended, now that they've been said.

Nobody asks you anymore how you slept.` },
        { text: "Tell them what you've been leaving out.", next: "later_back", effects: { cohesion: -3, integrity: 2 }, flag: { said_news: "told" }, trust: { mira: 5 },
          reply: [`You hadn't thought that there was much. It goes on for some time. People come and stand in the hatch, and hear the rest of it from there.`,
            { who: "mira", text: toldAgain() ? `When you've finished, Mira crosses out NOT FOR THE COMMANDER, and gives you the pencil.` : `When you've finished, Mira picks up her report again. She crosses out "about the same", and she writes in the figure. By supper there's a list on the back of the galley door, with a pencil on a string.` }] },
        { text: "Say nothing to the others. Go round at night and look for yourself.", next: "later_back", effects: { cohesion: 2, integrity: -3 }, flag: { said_news: "night" }, lean: { living: 1 },
          reply: `Mira says that she won't tell them. You get to know the ship quite well, at three in the morning, in your socks. You find most of it. You can't very well ask anybody to help you mend it.

At breakfast they ask you how you slept. You say that you slept very well.` }
      ];
    }
  }
});
