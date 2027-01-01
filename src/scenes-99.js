// Sunsplitter — scenes-99.js
// SUN-SMALL-MATTERS-01 (L-067): the third small matter. The Commander has a bad tooth.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: tooth_one, tooth_two, tooth_three
// SPINE, PRECONDITIONS and STATE WRITES: as in src/scenes-97.js, for flags.matter "tooth".
// DEATH EXPOSURE: none. DEAD SPEECH/APPEARANCE: every line and every offer is gated by isAlive.
// THE COMMANDER STAYS FACELESS: a jaw that aches and a tooth, and nothing about what they look like.
// CANON ADDED, true only in runs that draw it: the tooth, and one small bottle of clove oil.
// IMAGE: REUSE of people-free plates only. Wanted: a tooth in a jar, with a label.
// CHRONOLOGY: VC-04, VC-07 and VC-10.
// ═════════════════════════════════════════════════════════════════

// Who may take it out, in the order they are offered: the living, three at most, and always yourself.
const TOOTH_PULLERS = {
  lena: { text: "Lena. It's her job.", trust: { lena: 5 },
    reply: `She puts one knee on your chest. "I once took a man's leg off in a lift," says Lena. "This is worse. Legs don't try to talk to you." There's a noise like somebody stepping on a biscuit. She holds it up to the lamp and she doesn't say anything, and then she puts her forehead down on yours for a second. "All done," she says. "You were very bad."` },
  mira: { text: "Mira. She's built something.", trust: { mira: 5 },
    reply: `She has made a tool for it. It's beautifully clean, and you wish that you hadn't seen it. "It'll take four seconds," says Mira. "I'll count, so that you know which one you're in." It takes four seconds. She's still holding your chin when she gets to nine. "I had some left over," she says.` },
  elias: { text: "Elias. A door and a length of line.", trust: { elias: 5 },
    reply: `He ties the knot himself, and checks it twice. "On three," says Elias. "One." He shuts the door. After a time you're able to ask him what happened to two. "Nobody's ever ready for three," he says. He has picked you up off the deck, and he hasn't quite put you down.` },
  amara: { text: "Amara. She's good with roots.", trust: { amara: 5 },
    reply: `"You don't pull," says Amara. "If you pull, you leave the half of it behind. You've to talk it round." She rocks it, and she sings something under her breath with a great many verses, and there's a warm hand on the back of your neck the whole time. When it comes you don't even notice. She's got it on her palm, and she's telling it that it did very well.` },
  tomas: { text: "Tomas. He did it on the wards.", trust: { tomas: 5 },
    reply: `"I used to do the ones who had nobody," says Tomas. He gives you his free hand to hold. Afterward you find you've broken the skin on it. He says that they always do, and that he's got a whole set. He has a look at the marks, as another man might look at a photograph.` },
  vess: { text: "Vess. She's done her own.", trust: { vess: 5 },
    reply: `"Twice," says Vess. "You have to be a bit cross with it." She's quick, and she isn't gentle, and she shouts louder than you do. Then she shows you the two gaps, one on each side, with her finger in her mouth. "We match," she says. "Nearly."` }
};

// SUN-EMPTY-SHIP-01: the same night when there is one person left to ask, or none.
function toothAloneText() {
  const name = lastOneName(), two = state.flags.matter_two;
  let t = `You can't stand it.

It's the middle of the night. You can't open your mouth properly, and you can't close it. You can feel your own pulse in your ear. ${name ? `${name} has asked you a question about tomorrow, and it was an important one, and what you said was "Out."` : `You've been trying to think about tomorrow, and you've only got as far as "Out."`}`;
  if (two === "returned") t += `\n\nThe bottle's empty. It ran out at noon.`;
  else if (two === "owned") t += `\n\nThe bottle's empty. ${name ? `${name} holds it upside down over a rag and hits the bottom of it, twice, for you.` : `You hold it upside down over a rag and hit the bottom of it, twice, in case.`}`;
  else if (name) t += two === "meant" ? `\n\n${name} has got up. There's a chair, and a lamp, and a bowl.` : `\n\n${name} has had it all ready for weeks. There's a chair, and a lamp, and a bowl.`;
  if (!name) return `${t}\n\nThere's a pair of pliers. You've boiled them. You look at them for some time, and you look round at the door, and then you look at the pliers again.`;
  return `${t}\n\nThere's a pair of pliers. They've been boiled. You look at the pliers, and you look at ${name}.\n\n${TOOTH_PULLERS[lastOne()] ? `"Well?" says ${name}. "Who do you want?"` : `${name} looks at the pliers as well, and then holds out the mirror to you.`}`;
}
function toothAloneReply() {
  const name = lastOneName();
  return `It takes three goes. There's a time in the middle that you won't remember${name ? `, and that ${name} won't ever forget` : ``}. Then it's in the bowl, making a noise that's much too small for it. ${name ? `${name} gets you a wet cloth, and stays until you've stopped shaking.` : `You get yourself a wet cloth. "Well done," you say, as well as you can.`}`;
}

registerScenes({

  // PRE: matter "tooth", in front of transmission | WRITES: matter_one by choice; supplies | DEATH: none
  // IMAGE: REUSE images/corridor_variant.jpg (people-free)
  tooth_one: {
    image: "images/corridor_variant.jpg",
    text: () => `You've got a bad tooth.

It's at the bottom on the left, near the back. It has hurt since the day of the pad. At first there were a good many other things to think about. Now it wakes you at four, and you lie there and listen to it.

You've begun to run the ship round it. You drink on the right. You take reports from the right. You've noticed that you say yes to things if it means that you won't have to go on talking.

There's one bottle of clove oil aboard. It's a small one. It's on the medical shelf, behind the splints, and it's meant for somebody who really needs it.`,
    get choices() {
      return [
        { text: isAlive("lena") ? "Tell Lena." : "Tell somebody.", next: "later_back", effects: { cohesion: 3 }, flag: { matter_one: "told" }, trust: { lena: 5 },
          reply: isAlive("lena") ? [{ who: "lena", text: `"Open," says Lena, before you've got to the end of the word. She has a look. She's so close that you can see yourself in the lamp. "That's coming out," she says. "Not today. I've one dose of anything that would numb it, and I'm keeping that for somebody who's bleeding. Come back when you can't stand it." She pats your good cheek. "I mean can't. I know what you're like."` }]
            : `They make you open your mouth, and four people look in it. The feeling is that it'll have to come out. The feeling is also that nobody wants to be the one to do it. "When you can't stand it," they agree. They all seem rather cheered up.` },
        { text: "Say nothing. Chew on the right.", next: "later_back", effects: { integrity: 2 }, flag: { matter_one: "hid" },
          reply: `You've got a ship to run. You walk the whole spine that night, twice, because it's better when you're moving. You find three loose clamps and a slow leak. Everybody remarks on how thorough you've become.` },
        { text: "Take the clove oil. Put it back exactly as it was.", next: "later_back", requires: { supplies: { min: 2 } }, effects: { supplies: -1, cohesion: 1 }, flag: { matter_one: "oil" },
          reply: `One drop, on a bit of rag. The pain goes away like somebody closing a door on a party. You could cry. You turn the bottle so that the label faces the way it did. You decide that it's just this once.` }
      ];
    }
  },

  // PRE: matter "tooth", matter_one | WRITES: matter_two by choice | DEATH: none
  // Three versions, by the answer given. IMAGE: REUSE of people-free plates
  tooth_two: {
    get image() { return { told: "images/time_pass.jpg", hid: "images/observation_bridge_alt_2.jpg" }[state.flags.matter_one] || "images/corridor_variant_2.jpg"; },
    text: () => {
      const one = state.flags.matter_one;
      if (one === "told") {
        let t = `By lunchtime everybody knew. Now it's the only thing that anybody aboard wants to talk about.

Somebody has mashed your dinner. Nobody will say who. It's been mashed with great care, in the shape of a dinner.`;
        if (isAlive("amara")) t += `\n\nAmara has brought you a leaf. "Tuck it in beside it," she says. "It doesn't do a thing. But you'll be thinking about the leaf."`;
        if (isAlive("elias")) t += `\n\n"I've seen it done with a door," says Elias, in passing. He says it every time he passes.`;
        if (isAlive("mira")) t += `\n\nMira is making something in the drive gallery. She puts a cloth over it when you come in.`;
        if (isAlive("sela")) t += `\n\nSela has asked whether you would like somebody to sit up with you. "It is worst at four," she says. "Everything is. It is not only teeth."`;
        return `${t}

You've got a ship to run, and there's a very small argument going on in the corridor about whether soup should be hot or cold.`;
      }
      if (one === "hid") {
        const who = ["elias", "mira", "sela", "lena", "amara", "tomas", "vess"].find(isAlive);
        return `You haven't slept for more than an hour at a time in ten days.

You called a hull drill at three in the morning, because you were up. You sent somebody out of the galley for humming. You've heard yourself say "I shouldn't have to explain it," in a voice that you've only ever heard used on you.

${who ? `Now ${crewFirstName(who)} has put a sheet of paper down in front of you, and squared it up with the edge of the desk. "Is this what you meant?" says ${crewFirstName(who)}.` : `Now somebody has put a sheet of paper down in front of you. "Is this what you meant?" they say.`}

It's an order. It takes the heat off row B from midnight until six, to save the coils. People sleep in row B. It's signed. It's your name, sloping down to the left, with a hole where the pen went through.

You don't remember it at all.`;
      }
      let t = `The whole ship smells of cloves.

You hadn't noticed. You can't smell it any more. But you stop to talk to somebody by the lock, and they lean back slightly, and it comes to you all at once that they've been doing that for days.`;
      t += isAlive("lena") ? `\n\nAt supper Lena mentions that she's been through the medical shelf. She says it to the salt. "There's a bottle that's gone down," she says. "I expect it's evaporation." She eats a bean. "I've known it to happen."` : `\n\nAt supper somebody mentions that they've been through the medical shelf, and that there's a bottle that has gone down. They say it to the salt. It might be evaporation, somebody else says.`;
      return `${t}

Nobody looks at you. They're all not looking at you so hard that you can feel it on your skin. There's perhaps a third of it left.`;
    },
    get choices() {
      const one = state.flags.matter_one;
      if (one === "told") return [
        { text: "Let them fuss.", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "fuss" },
          get reply() { return `${isAlive("amara") ? `You try the leaf. ` : ``}You have the soup hot, and then you have it cold. You let somebody sit up with you at four in the morning, and neither of you says a thing. It hurts exactly as much as it did. You'd forgotten that it could be anybody else's business.`; } },
        { text: "\"The next person to mention it gets the bilges.\"", next: "later_back", effects: { integrity: 3 }, flag: { matter_two: "hush" }, trust: { mira: 3, elias: 3 },
          reply: `There's perfect silence for a day and a half, and a great deal gets done. In the bilges you find that somebody has already been down there and cleaned them. There's a note. It says "In case. (It's my turn to ask.) How is it?"` }
      ];
      if (one === "hid") return [
        { text: "Tear it up. \"I've got a toothache.\"", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "torn" }, lean: { living: 1 },
          reply: `There's a very long silence. "A toothache," they say. Then they have to go and stand in the corridor. You can hear them out there, trying to tell somebody else, and not being able to get to the end of it. It's the first time that anyone's laughed in ten days.` },
        { text: "\"Yes. It's what I meant.\"", next: "later_back", effects: { integrity: 5 }, flag: { matter_two: "meant" },
          reply: `The coils are better for it. In the morning there's nobody in row B. They've all gone in with the people in row A, two to a bunk, and nobody complains, and nobody says good morning. There's one blanket left over, and somebody has put it outside your door.` }
      ];
      return [
        { text: "Breathe out. \"It was me.\"", next: "later_back", effects: { cohesion: 5 }, flag: { matter_two: "owned" }, trust: { lena: 5, elias: 3 },
          reply: `"No," says everybody. You've never heard anything so badly acted. Then somebody pushes your soup across, and it's lukewarm, and there aren't any lumps in it. It has been made that way since Tuesday. You'd thought it was a coincidence.` },
        { text: "Put back what's left, tonight.", next: "later_back", effects: { cohesion: 2, supplies: 1 }, flag: { matter_two: "returned" },
          reply: `You go in your socks. There's already a gap on the shelf, exactly the right size, with the dust wiped off it. In the morning the bottle has a label tied round its neck. "For the Commander," it says. "Twice a day. Don't swallow."` }
      ];
    }
  },

  // PRE: matter "tooth", matter_two | WRITES: matter_end by choice; small trust | DEATH: none
  // IMAGE: images/chair_four_am.jpg (people-free)
  tooth_three: {
    image: "images/chair_four_am.jpg",
    text: () => {
      if (nearlyAlone()) return toothAloneText();
      let t = `You can't stand it.

It's the middle of the night. You can't open your mouth properly, and you can't close it. You can feel your own pulse in your ear. Somebody has asked you a question about tomorrow, and it was an important one, and what you said was "Out."`;
      t += { fuss: `\n\nThey've had it all ready for weeks. There's a chair, and a lamp, and a bowl. It turns out that there's been a rota.`, hush: `\n\nThey're all up. They've got dressed. None of them has mentioned it, and they're standing round a chair with a lamp on it, looking at the ceiling.`, torn: `\n\nThey're all up. They've promised that they won't laugh. One of them has already had to leave.`, meant: `\n\nYou had thought that you'd have to go and wake somebody. But they're there when you open the hatch, in the corridor, with a chair. They've brought the blanket.`, owned: `\n\nThe bottle's empty. Somebody holds it upside down over a rag and hits the bottom of it, twice, for you.`, returned: `\n\nThe bottle's empty. It ran out at noon, and whoever wrote the label has added, "Come and find us."` }[state.flags.matter_two] || ``;
      return `${t}

There's a pair of pliers. They've been boiled. You look at the pliers, and you look at all of them.

${Object.keys(TOOTH_PULLERS).some(isAlive) ? `"Well?" somebody says. "Who do you want?"` : `Nobody moves. Then somebody holds out a mirror.`}`;
    },
    get choices() {
      const opts = Object.keys(TOOTH_PULLERS).filter(isAlive).slice(0, 3).map(who => ({ text: TOOTH_PULLERS[who].text, next: "later_back", effects: { cohesion: 4 }, flag: { matter_end: who }, trust: TOOTH_PULLERS[who].trust, reply: TOOTH_PULLERS[who].reply }));
      opts.push({ text: visibleLivingCrewCount() ? "\"Give me those. And a mirror.\"" : "Take the pliers, and a mirror.", next: "later_back", effects: { cohesion: 3, integrity: 1 }, flag: { matter_end: "self" },
        reply: nearlyAlone() ? toothAloneReply() : `It takes three goes. There's a time in the middle that you won't remember, and that nobody else will ever forget. Then it's in the bowl, making a noise that's much too small for it. Nobody claps. Somebody gets you a wet cloth. For weeks afterward people get out of your way in the corridors, and say "Morning, Commander," as if you might do it to them.` });
      return opts;
    }
  }
});
