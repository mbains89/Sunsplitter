// Sunsplitter — love-again.js
// SUN-ROMANCE-AGAIN-01: a romance in a second and a third run. Measured, with somebody who falls for the same woman every time: half of the words
// round the nights came back in a second run, and two thirds in a third. The nights and the private hours are as they were. What leads up to them,
// and what comes the day after, can be had another way.
//
// 1. Each scene in LOVE_WAYS has a way or two more: `text` (null means the first way after all), and whatever else differs (`choices`, `image`).
//    A way asks the same question, and its buttons do the same as the first way's, in the same order.
// 2. Which ways you've had is kept from run to run. The first time is always the first way. After that it's one that you haven't had, or the one
//    that you had longest ago. It goes by what you've had, and not by which run it is, so a player who falls for somebody else misses nothing.
// 3. From the second time on she says something about this run first (LOVE_NOW, and HANG_NOW in src/free-time-again.js), where LOVE_SAYS has her.
// 4. love: a way that's only for the two of you, and not when something is broken (loveShut). Those of src/love-again-stories.js.
// 5. Each of the five has a second evening out (date_<name>), with three answers of its own, and a third in src/love-evenings.js. That one comes
//    first, from the second time on (`order`).
// STATE WRITES: flags loves (this run's, "bond_mira.2-date_mira.1.s"; s: she has said something) and loves_was (the runs before, the latest first); hang_now.

const LOVES_KEPT = 80;
function isLoveList(value) { return typeof value === "string" && value.length < 4000 && /^[a-z0-9_]+\.[1-3](\.s)?(-[a-z0-9_]+\.[1-3](\.s)?)*$/.test(value); }
function loveEntry(id) { return flagList("loves").map(entry => entry.split(".")).find(([key]) => key === id); }
function loveWay(id) { return Number(loveEntry(id)?.[1] || 1); }
function loveHad(id) { return flagList("loves_was").some(entry => entry.split(".")[0] === id); }
// The way that it would go now.
function loveNext(id) {
  if (loveEntry(id)) return loveWay(id);
  const ways = LOVE_WAYS[id];
  if (ways.when) return ways.when();
  const had = flagList("loves_was").filter(entry => entry.split(".")[0] === id).map(entry => Number(entry.split(".")[1]));
  const all = ways.order || [1, ...ways.more.map((way, at) => at + 2)], open = all.filter(n => !had.includes(n));
  return open.length ? open[0] : all.reduce((a, b) => had.indexOf(b) > had.indexOf(a) ? b : a);
}
// Once, when it begins (onEnter), so that Continue shows the same.
function loveBegins(id) {
  if (loveEntry(id) || loveShut(id) || stepOn(id)) return; // a step that this run walks through (src/shorter-run.js) hasn't been seen
  const who = LOVE_SAYS[id], says = !!who && loveHad(id) && isAlive(who) && !(state.flags.crisis === "vent" && ventShadow(who)), way = loveNext(id);
  if (says) {
    const row = (LOVE_NOW[who] || []).find(([key, when]) => when() && !flagList("hang_now").includes(`${who}.${key}`));
    if (row) state.flags.hang_now = [...flagList("hang_now"), `${who}.${row[0]}`].join("-");
    else hangSay(who);
  }
  state.flags.loves = [...flagList("loves"), `${id}.${way}${says ? ".s" : ""}`].join("-");
}
function lastLoves(slot) {
  const last = lastRuns(slot).find(flags => isLoveList(flags.loves) || isLoveList(flags.loves_was));
  if (!last) return "";
  const list = key => isLoveList(last[key]) ? last[key].split("-").map(entry => entry.replace(/\.s$/, "")) : [];
  return [...new Set([...list("loves").reverse(), ...list("loves_was")])].slice(0, LOVES_KEPT).join("-");
}

// Who says something about this run, and in which scene: behind its first paragraph, which says where you are.
const LOVE_SAYS = { bond_mira: "mira", bond_amara: "amara", bond_sela: "sela", date_lena: "lena", date_mira: "mira", date_amara: "amara", date_sela: "sela", date_vess: "vess" };

// What only matters between the two of you: [key, when, what]. It comes before what anybody would say to a friend (HANG_NOW).
const gaveWord = (who, how) => () => state.promises[who] === how;
const LOVE_NOW = {
  lena: [
    ["word", gaveWord("lena", "made"), `Lena: You gave me your word about that tube. I've been nicer to people since. It's been noticed.`],
    ["noword", gaveWord("lena", "declined"), `Lena: You wouldn't promise me, about that tube. I was cross for a day. Then I thought, well, at least you don't just say things.`]
  ],
  amara: [
    ["word", gaveWord("amara", "made"), `Amara: You gave me your word about the vents, love. I've been carrying it round with me ever since, like an egg.`],
    ["noword", gaveWord("amara", "declined"), `Amara: You wouldn't promise me, about the vents. I've thought about it, love, and I'd sooner know.`]
  ],
  sela: [
    ["word", gaveWord("sela", "made"), `Sela: You said that you would not let them have me. I have walked past the vault twice since then. I did not hurry.`],
    ["noword", gaveWord("sela", "declined"), `Sela: You told me that you could not promise. I have slept well since then. I do not know why that helped.`]
  ]
};

const fromRourke = (yes, no) => state.flags.rourke ? yes : no;

// ─── What leads up to it ───

const LOVE_WAYS = {
  // Lena's news, in the observation blister. Everybody has this one in every run, so there are three.
  lena_dying: { more: [
    {
      text: () => `You stay.

Lena has brought two cups of tea up to the window. She gives you both of them to hold, because she wants to show you something.

She shuts her eyes, and touches the end of her nose with one finger, and then with the other one. She does it fast.

Lena: That's the test. I do it every morning. On the day that I miss, I put the knife down, and I tell you. You won't have to watch me and wonder.

You ask her whether there's anything that would help.

Lena: There was. ${fromRourke("Rourke had the last of it, and I'd give it to him again.", "It was in the crate that never came aboard. I'd signed for it.")} So now it's tea, and sleep, and I'm bad at sleep.

You put down the cups. She lets you have one of her hands, to see for yourself. It's quite steady. She doesn't take it back.`,
      replies: [
        [{ who: "lena", text: `"It will," says Lena. "I've seen the state of the rest of you."` }],
        [{ who: "lena", text: `"Don't ask me that," says Lena. "I know what a doctor would say, and I know whose treatment it is. You decide. I'll be rude about it either way."` }]
      ]
    },
    {
      text: () => `You stay.

"Good," says Lena. "Then you can be useful." She sits you down on the edge of the window, and gives you a pen, and the back of a chart. "Write this down. I'm only going to say it once."

Lena: One. I work until my hands go. Two. When they go, you hear it from me, the same day. Three. Nobody's to be nice to me at breakfast.

You ask her whether there's something that she could take.

Lena: No. ${fromRourke("There was one course of it, and Rourke had it. I'd do the same tomorrow.", "There was one course of it, and it's in a crate that we left behind.")} You can put that down as four, if you like things even.

She holds out her hand for the pen. You give her the pen, and you keep the hand. She looks down at that. She doesn't say a word about it.`,
      replies: [
        [{ who: "lena", text: `"Then put it on the list," says Lena. "Five. It had better."` }],
        [{ who: "lena", text: `Lena is quiet for a bit. "I'd tell a patient yes," she says. "I don't want to be the one who tells me. That's your job. I'm sorry about it."` }]
      ]
    }
  ] },

  // What she asks of you after that.
  prom_make_lena: { more: [
    {
      text: () => `There's one bed in medbay that nobody's allowed to put a coat on. Lena takes you over to look at it. There's a pump next to it, with one clear tube.

Lena: That's the med-loop. When somebody's going, and nothing else will hold them for an hour, that will hold them for days. We had four. This is the one that works, and it only does one person.

She runs her thumb along the tube, feeling for a crack. She has done that already today. You can see where the dust isn't.

Lena: So think it through, because I have. Somebody's on that. I go over in the corridor. And there's you, with your hand on the clamp.

Lena: You don't take it out of them and give it to me. Will you promise me that?`
    },
    {
      text: () => `Lena has put a strip of tape on the med-loop. ONE PERSON, it says. She's standing next to it with the roll still round her wrist.

Lena: That's so that nobody has to ask. We had four of these, and this one works. It'll hold on to somebody who's going, for as long as we can feed it. It won't hold two.

You ask her who she's worried about.

Lena: You. One day there'll be somebody on it, and I'll be on the floor. You'll be quick, and you'll be very sorry, and you'll swap us over.

She tears off another strip of tape, and then she can't think what to write on it.

Lena: I won't have it. Say that you won't.`
    }
  ] },
  prom_r_lena: { more: [
    {
      text: () => state.promises.lena === "made"
        ? `Lena holds out her hand, and you shake it. Hers is cold, and she doesn't let go at once. "That's two witnesses, then," she says. "You and me. I'll be in no state to remind you." She turns round and starts counting gloves.`
        : `"All right," says Lena. "I'd sooner have that than a nice lie." She checks the clamp on the tube. "Then here it is from the patient. Not for me. Not at that price. You've been told, and I've got it off my chest."`
    }
  ] },

  // The blister, if you stay the night. The night that it leads to is as it was.
  romance_lena_1: { more: [
    {
      text: () => `You keep hold of it.

"You're meant to give that back," says Lena. She doesn't pull. After a while she turns round, so that she's next to you on the edge of the window, and you've both got your backs to the stars.

${ventShadow("lena")}"I'll tell you what I'm like, and then you can decide," she says. "I'm rude in the mornings. I've got cold feet, and that's a symptom. I don't want to be saved, and I don't want to be looked after. I'd like one night with somebody who knows, and isn't being careful." She bumps your shoulder with hers. "If you're being kind, go and be kind to somebody else. I can tell. I do it for a living."

It's cold up here in the blister, and very quiet. She has shut the hatch. She did that before she said any of it.`,
      replies: [
        null,
        [{ who: "lena", text: `So that's what you do. Your hand goes to sleep before either of you does. "That's the circulation," says Lena. "Don't move."` }],
        [{ who: "lena", text: `"I am," says Lena. "I was hoping that you wouldn't mention it." She gives you back your hand. She puts it down on your knee, quite gently, as if it were something that you'd dropped.` }]
      ]
    }
  ] },

  // ─── The first door ───
  // The quiet evening. Once in a run it explains itself; a door that has closed tonight, or a later evening, has the words that it had.
  intimacy_window: { more: [
    { text: () => loveEvening(`Somebody has written TONIGHT on the duty board, and NOTHING next to it. People keep coming back to look.`, {
      living: `It's warm. There's a line of wet socks along the whole of the corridor.`, future: `It's cold. Most of them have gone to bed early, with their hats on.` },
      `The walls are thin, and your boots aren't. They'll all know by breakfast, and it won't please everybody.`) },
    { text: () => loveEvening(`The four o'clock alarm didn't go today. Everybody waited for it. Now there's a whole evening, and nobody knows what to do with one.`, {
      living: `They're warm, at least. There's an argument going on somewhere about whose turn it is to be quiet.`, future: `They're doing it in blankets, two to a bench.` },
      `You'll be seen. It's that sort of corridor. By the morning they'll all have an opinion.`) }
  ] },

  bond_mira: { more: [
    {
      text: () => `There are two chairs at the console in engineering. There's never a second chair. There's a mug in front of it, and it's for you.

Mira: It's the tea that I made at eight. I made it again at nine.

There's a gauge in front of her, and she isn't reading it. She has read it. It's fine.

${ventShadow("mira")}${spoonTogether() ? `"Amara knows that I'm asking you," says Mira. "I told her. She said to use fewer numbers."\n\n` : ``}"I don't know how people do this, so I'll tell you what I've got," says Mira. "I've got one hour, and nothing in it that needs mending. I'd like you to have it with me." She looks at you for four seconds. "I can't test for what happens after. I'm asking anyway. If it's no, say it quickly, please."`,
      replies: [
        null,
        [{ who: "mira", text: `"Understood," says Mira. She moves your mug a centimeter nearer to you. "Then have the tea. There weren't any conditions on the tea." It's dreadful, and you drink all of it, and she gets through her whole list of things that squeak.` }],
        [{ who: "mira", text: `"Received," says Mira. She reads the gauge again, out loud. It's still fine. You're nearly at the hatch when she says, "Thank you for being quick."` }]
      ]
    }
  ] },

  bond_amara: { more: [
    {
      text: () => `Amara has the bay to herself. She has put a plate out on the end of the rack, with a cloth over it, and two forks.

"Sit down there, love," she says. She takes off the cloth. "${bayBare() ? `It's the last of the good beans, out of a jar. I've been hiding it from the whole ship since the launch.` : `It's one tomato. I've been hiding it from the whole ship for nine days.`}"

She gives you the bigger half, and she doesn't touch her own.

"I feed them all," says Amara. "I like it. But there's one of you that I watch, to see do you like it." She's turning the key over on its string. ${spoonTogether() ? `"Mira knows I'm asking. She said to say that she has checked the hatch." ` : hasMark("amara", "privacy_left") && isAlive("tomas") ? `"Tomas knows I'm asking. You left the two of us in peace, and he hasn't forgotten it." ` : ``}"So. Do you want me? I don't mean the dinner. If it's no, eat up, and there's no harm done. If it's yes, then I want it said out loud, because they'll all be counting who gets your evenings."`,
      replies: [
        null,
        [{ who: "amara", text: `"Then you'll get company," says Amara, and she eats her half at last. She tells you that somebody on this ship talks in their sleep, and what about. She won't say who until you've washed the forks.` }],
        [{ who: "amara", text: `"Right so," says Amara. She eats her half, and she takes her time. "That's a good clean no, love. You'd be surprised how few people can do one." She hands you the forks to wash.` }]
      ],
      labels: ["Say yes, out loud.", null, null]
    }
  ] },

  bond_sela: { more: [
    {
      text: () => `Sela's door is open. She's on the floor of her cabin, with a fresh plate of yellow in front of her. On the other side of the plate there's a cushion.

"That is yours," says Sela. "I put it there on Monday. On Monday you walked past."

She has a brush in her hand, and it's dry. She puts it down, very straight.

"People are kind to me," she says. "They bring me soup. I do not want you to bring me soup."

She looks at the cushion, and then at you.

"You may sit there and be my friend. I would be glad of that as well. Or you may say that you want me. If you do, please use those words, so that I do not have to guess."`,
      replies: [
        null,
        [{ who: "sela", text: `Sela nods. "Then that is your cushion," she says, "and you need not knock." She gives you the other brush. You each do a circle. Yours has a corner in it.` }],
        [{ who: "sela", text: `"Thank you," says Sela. "I had a sentence ready for each answer. That one was the shortest." She moves the cushion back against the wall. She does it without any hurry.` }]
      ]
    }
  ] },

  // ─── The day after ───
  // The notes before you go: she has the same thing to ask, and another way of keeping you there.
  prom_make_lena_ag: { more: [
    {
      text: () => `You've got one boot on. Lena has the other one. She's sitting up in the bunk with the blanket round her, and it's in her lap.

"You can have this back in a minute," she says. "There's one medical line on this ship that still works, and it does one person. Someday I'll go over, and somebody else will be on it. You'll want to take it out of them and give it to me. You'll want to more than you did yesterday, and that's my own fault."

She isn't being funny, for once. "Promise me that you won't."`
    }
  ] },
  prom_r_lena_ag: { more: [
    {
      text: () => state.promises.lena === "made"
        ? `Lena looks at you for some time. Then she hands you the boot. "That's all that I wanted," she says. She thinks about it. "It isn't. But it's all that I was going to ask for."`
        : `"Then you've been honest, and I've been told," says Lena. She gives you the boot. "For the record, the patient says no. Not at that price. You can write it on your hand."`,
      labels: ["Put your boot on, and go."]
    }
  ] },
  prom_make_amara_ag: { more: [
    {
      text: () => `"You're not going yet," says Amara. You can't. She's got your jacket on.

"I'll ask you now, while you've no collar to hide in," she says. "Every vent on this ship opens outward, love, and you've the lever. Would you ever pull it, with one of us on the wrong side?"

She does up the top button. "Don't be nice about it. I want something that I can hold you to."`
    }
  ] },
  prom_r_amara_ag: { more: [
    {
      text: () => state.promises.amara === "made"
        ? `"That'll do me," says Amara. She gives you back the jacket, and it's warm. "It's going in the ledger, love. You're in there now for something besides beans."`
        : `"Well, that's straight," says Amara. "I'd sooner have a gap in the ledger than a lie in it." She gives you back the jacket, and puts the collar right for you. She isn't cross.`,
      labels: ["Put your jacket on, and go."]
    }
  ] },

  // The morning. closeMorningLine (src/scenes-89.js) asks loveMorning for what each of them does about it.
  debt_notice: { more: [
    { text: first => loveMorningText(first, `You come to breakfast with your jacket done up wrong. Nobody mentions it. That's how you can tell that they all know.`, `Some of them had thought that you might knock on theirs.`) },
    { text: first => loveMorningText(first, `There's a seat left for you at breakfast, and it's the one that everybody can see. So that's that. They know whose door it was.`, `You had one evening, and they'd each had an idea about it.`) }
  ] },

  // ─── Vess ───
  // Her second request. The first (vess_offer) is told three ways already.
  vess_transmission: { more: [
    {
      text: () => `YES, writes Vess, and the time. She blows on the ink.

"There's another page," she says. "It isn't about us. It's about them." There's a box under her arm, tied up with cable. "It's all six years of the Dawnbreak logs. The big dish has one long message left in it, and then we'll be too far out for anybody. I'm the only person who has read these, and I was there. I'd like somebody else to have them."${isAlive("mira") ? `

Mira is at the dish controls, with one ear of the headset on. She has been trying hard not to listen. She holds up nine fingers. That's how many minutes you've got.` : ``}`,
      replies: [
        null,
        [`Vess reads the names in herself, before the rest, and she doesn't need the list. Then all six years go. It takes four minutes. The dish ticks for a while as it cools.`,
          { who: "vess", text: `"That's gone," says Vess. She looks into the box, in case. "Good night," she says to you. Then she says it again, more slowly, because she liked how it went.` }],
        [{ who: "vess", text: `"Understood," says Vess. She ties up the box again. "They're no trouble. They never were." She puts it under her chair. "I'd still like to be told good night, though. If that's allowed."` }]
      ]
    }
  ] },

  // The beacon comes in every run, and has two tellings of its own (TOLD_AGAIN). This one is the third run's.
  offshift_vess: { when: () => toldThird() ? 2 : 1, more: [
    {
      text: () => {
        const close = lateHour("vess") ? "" : closingPartnerLine();
        return `${lateHour("vess") ? `${lateHourOpener("vess")}, the speaker over your hatch clicks on. "Relay bay," it says, in Vess's voice. "No hurry. It's waited this long."\n\n` : ``}Vess has two headsets out, on one cable. You have to sit close.${state.flags.vess_bunk ? ` There used to be a blanket on her chair. It's on berth fourteen now.` : ``}

Vess: One item. It's from an ark, like this one. It came in forty-one cycles ago, and I've checked it six times. There's nobody on it. It's a machine.

You listen. There's a tone, and a ship's number, and then nothing, for about as long as it takes to say hello. Then there's the tone again.

Vess: You leave the gap so that somebody can answer. I left one in mine. I did it for six years.

Half a beat.

Vess: After a while I answered it myself. I said good evening.

She turns it down, but not off.

Vess: Whoever set that up did it properly. So it's up to you what happens to it, Captain. Commander.${state.romance.vess ? `\n\nVess: Then there's item two. There's one chair in here, and I'm in it. I'd like to know what you're going to do about that.` : ``}${close ? `\n\n${close}` : ``}`;
      }
    }
  ] },
  vess_item_two: { more: [
    {
      text: () => `"Item two," says Vess. She pats the arm of the chair. She's still sitting in it.

"It's a good chair," she says. "I had one just like it for six years. I know everything about it. I've got no information about two people." She has thought this out, and it's coming a bit fast. "${state.flags.vess_intimate ? `I said that I would not ask again. This isn't asking. It's a question about furniture.` : vessNight() ? `This isn't asking. It's a question about furniture.` : `You said yes to me, and then things kept happening. I've got you down as pending. I don't mind pending. I only thought that I'd mention the chair.`} So what do we do, Captain?"

It takes her a second to hear it.

"Commander," says Vess.`
    }
  ] },
  vess_item_two_logged: { more: [
    {
      text: first => {
        const at = first.indexOf("She's a whole second late");
        return at < 0 ? null : (state.flags.vess_item_two === "chair"
          ? `It wasn't built for this. One of the arms goes bang, and neither of you gets up to look at it. Vess ends up half across your lap, with her feet on the rack. She seems surprised by how much of her there is.

Vess: Two in the chair. It's holding.

She reaches over you for the log. She has to do it with the wrong hand.

Vess: Dawnbreak log, personal: over the limit. No alarms.`
          : `You sit on the deck, and lean back against the side of the chair. After a minute a hand comes down over the arm of it. It finds your hair, and it stays there.

Vess: One in the chair. One below. All present.

She does the log with the other hand.

Vess: Dawnbreak log, personal: there was room.`) + `\n\n${first.slice(at)}`;
      }
    }
  ] },

  // ─── Later ───
  amara_rows: { more: [
    {
      text: () => `Amara has the last spare grow lamp, and two plants. She has put them next to each other on the bench, like two children who've been fighting. The number on her hand is 181.

"That's how many days they've to last, love," she says. "One lamp won't do the pair of them.

"That's barley. Nobody aboard will ever eat it. It's so that we don't get there with nothing growing. And that's a pepper, my mother's kind. There's no good in it at all. It'd only make you glad that you'd a tongue."

${hasMark("amara", "plants_matter") ? `"You told me that living things matter," says Amara. "I've held on to that. So which?"` : hasMark("amara", "math_first") ? `"You told me that the math would decide," says Amara. "I've asked it. It's gone very quiet."` : `"I can't pick," says Amara. "I've sung to them both."`}${state.romance.amara ? `

She wipes her hand down your sleeve. Some of the number comes off on you. "Now you're counting as well," she says.` : hasMark("amara", "declined") ? `

"And don't go soft on me because of that time you said no," says Amara. "I only want a lamp hung."` : ``}`,
      replies: [
        [{ who: "amara", text: `"The sensible one," says Amara. She hangs the lamp over the barley. Then she picks up the pepper, and looks about for a window, and remembers. "I'll stand it in the doorway," she says. "It can have what falls off."` }],
        [{ who: "amara", text: `"Oh, I'd hoped that you'd say that," says Amara. She has the lamp up before you can change your mind. "I'd never have said it myself. I'd have been ashamed." She says something in Irish to the barley. It sounds like an apology.` }],
        [{ who: "amara", text: `"The wisdom of Solomon," says Amara. She hangs it up, and stands back, and shuts one eye. "They'll lean. They'll be all over each other by the spring." She doesn't seem to mind.` }]
      ]
    }
  ] },

  the_bunks: { more: [
    {
      text: () => {
        const all = bunksPartners();
        return `There's a notice on your hatch. NO BOOTS, it says, in ${numberWord(all.length)} kinds of handwriting.

There isn't any floor inside. There's a bed. It's every spare bunk on the deck, pushed up together from wall to wall, and strapped at the corners. ${whatRemainsJoinNames(all)} are sitting along the edge of it, like people outside an office.

"We didn't ask you," says ${crew[all[0]].first}, "because you'd have said that it was too much trouble."

${all.map(who => ({
    lena: `"My back's been bad since the launch," says Lena. "I'm prescribing this. It's the only thing left in the cupboard that works."`,
    mira: `Mira bounces, once, and listens. "I put felt in the joints," she says. "If you hear a creak, it's one of us."`,
    amara: `Amara has brought her own pillow. She won't say why it smells of onions. "I'll take the wall, love," she says. "I fall out."`,
    sela: `"I have asked everybody how they sleep," says Sela. "I have drawn a plan. You are in the middle, because you do not kick."`,
    vess: `"I've brought a torch, and a whistle," says Vess. "I didn't know what people needed. It's my first one."`
  })[who]).join("\n\n")}

Then they all look at you.`;
      },
      replies: [
        [`You're the last one in, so you get the gap, and the gap's the wrong shape. Everybody moves up. Now it's a different wrong shape. Somebody starts to laugh, and can't stop, and it goes right along the row and comes back. You're asleep before it's finished.`],
        () => [...bunksPartners().map(who => ({ who, text: {
          lena: `"I mind at breakfast," says Lena. "It's gone by lunch. I've looked it up, and that's about normal."`,
          mira: `"I thought that I would," says Mira. "I left room for it. I've still got the room."`,
          amara: `"I'd mind if anybody was sneaking," says Amara. "I can't abide a sneak. This is only a crowd."`,
          sela: `"I thought that there would be less of you for each of us," says Sela. "I have been keeping count. There is not."`,
          vess: `"I like it," says Vess. "When you're out, there's still somebody to say good night to."`
        }[who] })), `Somebody pats the blanket. It's the gap in the middle.`],
        [`"We've done that," somebody says. It's pinned up over your pillow, in different colors. Every night of the week has a name on it, and every name has been crossed out, and ALL has been written over the top. The night for sleeping has been left as it was.`]
      ]
    }
  ] }
};

function loveEvening(opens, heat, known) {
  const f = state.flags, names = EVENING_WHO.filter(who => eveningFirst(who) || eveningAgain(who)).map(who => crew[who].first).concat(eveningWalkIn() ? ["the hydroponics bay"] : []);
  if (!eveningCounted() || f.evening || f.evening_with || !names.length) return null;
  return `${opens}${heat[f.vault_sacrifice] ? ` ${heat[f.vault_sacrifice]}` : ``}

${names.length > 1 ? `These would open a door to you: ${inWords(names)}. You've time for one of them, and the rest would have to wait for another night.` : `One door would open to you: ${names[0]}.`}

${known}`;
}
function loveMorningText(first, opens, sore) {
  return first.replace(`It's morning. All the doors are on one corridor, so the whole ship knows where you spent the night.`, () => opens)
    .replace(`Not everybody is pleased. You had time for one person, and it wasn't them.`, () => sore);
}
const LOVE_MORNINGS = [
  {
    lena: `Lena sits down next to you, and not across from you, and takes the crust off your plate. "What?" she says to the table. "I'm a doctor. I know where it's been."`,
    mira: `Mira has brought her own mug to your end of the table. It has never been to this end before. She looks at the distance. "It's nearer to the kettle," she says. It isn't.`,
    amara: `Amara gives you the first bowl. Everybody looks at it. "Yes," says Amara, "and there's more in it than in yours, so you can stop counting." Then she kisses the top of your head, and goes on with the line.`,
    sela: `Sela says good morning to everybody, by name, as she always does. When she gets to you she stops. "I have said yours already," she says. "It was earlier." She has gone a slow, even pink.`
  },
  {
    lena: `There's a label on your jacket. Lena has put it there, at some point. PROPERTY OF MEDICAL, it says. "I label everything," says Lena. "You should see the inside of my drawers." She hears that, and she goes on eating.`,
    mira: `"I slept for six hours and ten minutes," says Mira, when somebody asks her how she is. Nobody has ever heard a figure like it. They all turn round and look at you.`,
    amara: `Amara is singing. She has burned the porridge, and she hasn't noticed. "Who's been feeding her?" says somebody. "Ask the Commander," says Amara, and she goes straight on into the next verse.`,
    sela: `Sela has sat down in your place. She doesn't seem to know it. She's looking at the wall, and smiling, and her tea has gone cold. "Good morning," she says, when she sees you. "I was only remembering something."`
  }
];
function loveMorning(who) { return LOVE_MORNINGS[loveWay("debt_notice") - 2]?.[who] || ""; }

// ─── A second evening out with each of them ───
// PRE, STATE WRITES and the rest as for the first ones (src/scenes-128.js): date_<name> by choice, one of three new values.
// door: how it's put in the corridor. page: on her page in free time. kept: on her page afterward. late: her last moment remembers it. ends: the ending.

const LOVE_DATES = {
  lena: {
    image: "images/lena.jpg", head: "Medbay | An hour out with Lena || What do you do about the last line?",
    door: "Let Lena test your eyes. She has made a chart.", page: "Let her test your eyes", kept: "Her eye chart",
    text: `"Stand on the tape," says Lena. "Don't lean."

You've been squinting at the boards for a month, and she has had enough of it. There's a chart up on the far wall of medbay. She has done it herself, with a marker. The letters get smaller as they go down.

She stands behind you, and reaches round, and puts her hand over your left eye. It's warm, and it smells of soap. "From the top," she says.

You: S. T, O. P, S, Q, U. I, N, T, I, N, G.

"Very good," says Lena. "Now do what it says."

There's one more line, right at the bottom. It's tiny. You can see that it's there, and that's all that you can see.

You: What's the last one?

"Nobody has ever passed the last one," says Lena. Nobody else has ever taken the test. She hasn't moved her hand.`,
    answers: [
      ["Walk up to the wall, and read it.", "read", { affinity: 6 }, `You have to get your nose nearly up against it. I LIKE YOUR FACE, it says. TELL NOBODY. When you turn round, Lena has found something to do with her back to you. "You moved," she says. "That's a fail." Her ears are red.`],
      ["\"I can't read it. You'll have to tell me.\"", "told", { trust: 6 }, `"It's Latin," says Lena. You wait. "It's a medical term," says Lena. You go on waiting, and you're good at it. "It says that I like your face," she says, to the chart. "There. Now one of us needs to sit down, and I've been on my feet since six."`],
      ["Cover her eye, and make her do it.", "tested", { trust: 3, affinity: 3 }, `She gets it all right, because she wrote it. So you turn the chart upside down, and then she has to guess, and she guesses very rudely. You've got your hand over her left eye the whole time, and you can feel her eyelashes going on your palm. "We'll have to do the other one," says Lena. "It's procedure."`]
    ],
    late: `There's an eye chart up in medbay. Everybody asks Lena what the last line says, and she tells them all that it's Latin.`,
    ends: { read: ` She made you an eye chart once, and the last line was about your face.`, told: ` She once told you that she liked your face. She said first that it was Latin.`, tested: ` She let you test her eyes once, and she cheated.` },
    shared: () => `The eye chart is still up in medbay. Lena tests you every month, and you never get the last line right, and neither of you wants you to.`
  },
  mira: {
    image: "images/mira.jpg", head: "The drive bay | An hour out with Mira || What do you say to Mira?",
    door: "Go up to the top gantry with Mira. She has something for you to drop.", page: "See what she's built", kept: "Forty-one seconds",
    text: `Mira puts a ball bearing in your hand. It's about the size of a pea.

She has walked you up to the top gantry in the drive bay. There's a length of pipe up here, cut open down one side.

"Let go of it there," says Mira. "Don't push."

You let go. It runs off down the pipe, and round the back of a tank, and you lose it. Then you can hear it. It goes down a flight of steps, one at a time. It goes along a wire, across the whole front of the drive. It rings a spanner. It goes round and round in a funnel, for so long that you think it has stopped. Then it drops into a tin mug, a whole deck down.

"Forty-one seconds," says Mira. "It took me five weeks. I did it in my breaks."

She's holding on to the rail with both hands. She hasn't been watching the ball. She has been watching your face.

"I haven't shown it to anybody," she says. "They'd ask me what it was for."`,
    answers: [
      ["\"Again.\"", "again", { affinity: 6 }, `You do it eleven times. Mira times every one. "Forty-one," she says. "Forty-one. It doesn't wear out." She says it as if that were the nicest thing that you could say about anybody. The twelfth time, she forgets to start the clock.`],
      ["Run down the ladder, and catch it.", "catch", { affinity: 3, trust: 3 }, `You get there with about a second to spare, and it lands in your palm, and it's warm. Mira comes down after you. "Nobody has ever stopped it," she says. You ask her if that's bad. She shuts your fingers over it, and then she puts her own hand round those. "No," says Mira. "It's a better place for it to end. I'll change the drawing."`],
      ["\"It isn't for anything. Is it?\"", "nothing", { trust: 6 }, `"No," says Mira. She has been longing to tell somebody. "I checked. If it broke, nothing would happen. I'd only be sad." She thinks about that. "I've got two things like that now," she says. She looks at you, for four seconds, to see whether you've worked it out.`]
    ],
    late: `There's a ball bearing in your top pocket. Mira puts it back there every time. Most days, on your way past, you go up to the gantry and let it go.`,
    ends: { again: ` She built a run for a ball bearing once, for no reason, and the two of you let it go eleven times.`, catch: ` She built a thing that never stopped anywhere, and then she changed it, so that it stopped with you.`, nothing: ` She had two things aboard that weren't for anything, and you were one of them.` },
    shared: () => `There's a ball bearing in your top pocket. It still takes forty-one seconds, and Mira still comes to watch your face.`
  },
  amara: {
    image: "images/amara.jpg", head: "The wash-down lock | An hour out with Amara || What do you do in the rain?",
    door: "Go down to the wash-down lock. Amara says that it's raining.", page: "Go out in the rain", kept: "Rain, and an umbrella",
    text: `"Mind the puddles, love," says Amara.

It's the lock where you hose down the suits. She has found the one valve that makes the water come out fine, and not hard. It's coming down all over, out of a gray ceiling, and it's running along the floor to the drain. It sounds like a street.

Amara's in the middle of it, under an umbrella. It's a curtain rail and a good many seed sacks.

"I've not been rained on since Lagos," she says. "Come in under. Take my arm. No, the other one. Were you never walked out with in your life?"

It's twelve steps to the far wall, and then you turn round. She has her shoulder against yours, and the key's cold on your wrist. She has taken off her boots, and she's carrying them.

You: Where are we going?

"Home from a dance," says Amara. "It's late. My feet are killing me. I've had a lovely time, if you'd only ask."`,
    answers: [
      ["\"Who were you dancing with?\"", "dance", { trust: 6 }, `"You, you eejit," says Amara. "You'd two left feet, and you stood on my good shoes, and I said that I'd never go out with you again." She walks for a bit, looking at the rain. "Then it turned out that you'd the umbrella," she says. "So I let you see me home."`],
      ["Shut the umbrella.", "wet", { affinity: 6 }, `You're both soaked in about four seconds. She shrieks. They must have heard it on Deck 4. Then she puts her head back, and opens her mouth, and lets it rain in. "It tastes of boots," says Amara. "Oh, it's gorgeous. Don't you dare turn it off."`],
      ["See her to her door, and say good night.", "door", { trust: 3, affinity: 3 }, `The door's the hatch. You stop in front of it, and there's the rain going, and neither of you knows what comes next. "My mother's at the window," says Amara, out of the corner of her mouth. "Shake my hand." So you shake her hand. She keeps hold of it. "All right," says Amara. "She's gone in."`]
    ],
    late: `There's an umbrella on a hook by the growing bay, made out of seed sacks. It has never been needed. Amara shouts at anybody who touches it.`,
    ends: { dance: ` You walked her home once, from a dance that neither of you had been to.`, wet: ` It rained on the two of you once. She said that it tasted of boots.`, door: ` You saw her to her door once, in the rain, and shook her hand, because of her mother.` },
    shared: () => `There's an umbrella by the growing bay, made out of seed sacks. On Sundays it rains in the wash-down lock, and you walk Amara home.`
  },
  sela: {
    image: "images/sela.jpg", head: "Sela's cabin | An hour out with Sela || What do you show Sela?",
    door: "Teach Sela to whistle. She has put out two chairs.", page: "Teach her to whistle", kept: "How to whistle",
    text: `"You can whistle," says Sela. "I have heard you on the ladders. I would like to learn it."

She has got ready. There are two chairs, so close together that your knees touch. There's a glass of water on the floor by each of them, in case it's dry work. She has washed her face.

You tell her to make an O.

"I am good at those," says Sela. She makes one, and she blows. Nothing comes out but air. She frowns, and she does it again. You've never seen anybody look so serious with their mouth like that.

"It is not working," says Sela. "Yours does something that mine does not. Please do it slowly."

She leans in to look. She's about four inches away, and she's looking as hard as she can.

It turns out that you can't whistle at all. It's very difficult, with somebody looking at you like that.`,
    answers: [
      ["Show her with one finger. \"Smaller.\"", "note", { trust: 6 }, `You put a fingertip against the middle of her lips. She goes cross-eyed, trying to see it. You take it away, and she blows, and there's a note. It's thin, and it wobbles, and it's a real one. Sela puts both hands over her mouth. "That was me," she says, from behind them.`],
      ["Kiss her.", "kiss", { affinity: 6 }, `She keeps the shape for about a second, out of politeness. Then she stops being polite. "That was not whistling," says Sela, after a time. She thinks it over, with her hand still on your collar. "I learned something, however," she says. "Again, please. I was not ready."`],
      ["Look at the ceiling, and do the one from the ladders.", "tune", { trust: 3, affinity: 3 }, `It's easier if you don't look at her. It's only four lines. Sela listens with her eyes shut, and her lips move. "It goes up at the end," she says. "I did not know. You have always gone round the corner by then."`]
    ],
    late: `Somebody has been whistling in the corridor all this week, one note at a time. Nobody has complained. Nobody has even said that they know who it is.`,
    ends: { note: ` You taught her to whistle. She only ever had the one note, and she used it.`, kiss: ` You tried to teach her to whistle once. She learned something else, and she said so.`, tune: ` She learned how your tune ended. Until then she had only ever heard you go round the corner with it.` },
    shared: () => `Sela can whistle now. She does it on the ladders, so that you'll know who's coming.`
  },
  vess: {
    image: "images/vess.jpg", head: "Your hatch | An hour out with Vess || What do people do now?",
    door: "Open your hatch. Vess is outside, and she has a blindfold on.", page: "Get lost with her", kept: "Lost, on purpose",
    text: `Vess is outside your hatch with a blindfold on. She had put it on before she knocked, so she has knocked on the wall.

"I knew every meter of Dawnbreak," says Vess. "I couldn't get lost. I did try. I did it backward." She holds out a hand, some way to the left of you. "I don't know all of yours yet. I thought that we'd better do it soon."

You take the hand. You turn her round three times, and then once more, because she was counting.

You go up one ladder and down another. You go through the long store, and twice round the water tanks. She bumps into things, and says "Sorry" to them. She tells you what she thinks each place is. Then she stops telling you, and only holds on.

"I don't know where I am," says Vess. Her voice has gone up. "I really don't. I haven't any idea." She's smiling all over what you can see of her face. "What do people do now?"`,
    answers: [
      ["\"They ask somebody the way.\"", "asked", { trust: 6 }, `"Excuse me," says Vess. "Do you live here?" You tell her that you do. "Is it far?" You say that it depends who you're going with. She thinks about that, under the blindfold. "I'm going with you," says Vess. "So I'd like it to be far."`],
      ["Take off the blindfold.", "found", { affinity: 6 }, `It's the wall outside your hatch. It's where you started. "I've been here before," says Vess. Then she looks at you, and it's a good while before she gets back to the wall. "No," she says. "I don't think that I have."`],
      ["Shut your own eyes. Let her lead.", "led", { trust: 3, affinity: 4 }, `She walks you into a locker. She walks you into a ladder. In ninety seconds you're both completely lost, in a corridor that's forty meters long, and you've got one of her boots. "This is the best one that I've ever been in," says Vess. She means the best lost.`]
    ],
    late: `Vess has a strip of black cloth in her top pocket, and she won't say what it's for. Now and then, off watch, the two of you take the long way round.`,
    ends: { asked: ` You got lost together once, on purpose, and she asked you whether it was far.`, found: ` You took her all over the ship with her eyes shut, and brought her back to your own door.`, led: ` The two of you once got lost in a corridor forty meters long.` },
    shared: () => `About once a week, you and Vess get lost on purpose. It's harder every time, because she knows the ship now.`
  }
};
for (const who of Object.keys(LOVE_DATES)) {
  LOVE_WAYS[`date_${who}`] = { order: [1, 3, 2], more: [LOVE_DATES[who], LOVE_EVENINGS[who]].map(d => ({ image: d.image, text: () => d.text, choices: () => d.answers.map(([text, did, gains, reply]) => ({ text, next: "lives_back", flag: { [`date_${who}`]: did },
    ...Object.fromEntries(Object.entries(gains).map(([key, n]) => [key, { [who]: n }])), reply: [{ who, text: reply }] })) })) };
}
// What is said afterward, if it wasn't the first one; in src/love-evenings.js it goes by your answer.
function secondDate(who) {
  const did = state.flags[`date_${who}`], has = d => !!d && Object.prototype.hasOwnProperty.call(d.ends, did), d = LOVE_EVENINGS[who];
  return has(d) ? { ...d, late: d.late[did], shared: () => d.shared[did] } : has(LOVE_DATES[who]) ? LOVE_DATES[who] : null;
}
// The door, the page, the heading and the history of whichever of the three it is; null for the first.
function loveDate(id) { return /^date_/.test(id) && LOVE_DATES[id.slice(5)] ? { 2: LOVE_DATES, 3: LOVE_EVENINGS }[loveNext(id)]?.[id.slice(5)] || null : null; }
// SUN-QUARREL-AGAIN-01: the same for any way that has a door, a heading or a place in the history of its own (src/love-again-quarrels.js).
function loveOwn(id) { return loveDate(id) || (Object.prototype.hasOwnProperty.call(LOVE_WAYS, id) && !loveShut(id) && LOVE_WAYS[id].more[loveNext(id) - 2]) || null; }

// The longer stories and the third ways: src/love-again-stories.js
Object.assign(LOVE_WAYS, LOVE_STORIES, LOVE_QUARRELS, LOVE_ALMOST); // src/love-again-quarrels.js, src/love-again-almost.js
for (const id of Object.keys(LOVE_THIRDS)) LOVE_WAYS[id].more.push(LOVE_THIRDS[id]);
// Whose scene it is, by its id; "" for one that isn't anybody's in particular.
function loveWhose(id) { return /(^|_)(lena|mira|amara|sela|vess)(_|$)/.exec(id)?.[2] || ""; }
// A way that is only for the two of you, while nothing has been broken.
function loveShut(id) { const who = loveWhose(id); return !!LOVE_WAYS[id].love && (!state.romance[who] || closeCold(who)); }

// ─── How a scene goes another way ───

for (const id of Object.keys(LOVE_WAYS)) {
  const scene = scenes[id], { text, choices, image, onEnter } = Object.getOwnPropertyDescriptors(scene);
  const whose = loveWhose(id), was = prop => prop.get ? prop.get.call(scene) : prop.value, call = value => typeof value === "function" ? value() : value;
  const other = () => whose && !isAlive(whose) || loveShut(id) ? null : LOVE_WAYS[id].more[loveWay(id) - 2]; // whoever isn't there has the first way's empty room
  // A scene keeps the kind of value that it had: words, or something that gives them.
  const instead = (prop, make) => ({ enumerable: true, configurable: true, get() { const value = was(prop), out = () => make(call(value)); return typeof value === "function" ? out : out(); } });
  Object.defineProperty(scene, "text", instead(text, plain => {
    const way = other(), out = way && way.text(plain) || plain;
    return way !== null && loveEntry(id)?.[2] ? withHangNow(LOVE_SAYS[id], out, true) : out;
  }));
  // A way's answers go with the first way's from the last one up: what comes and goes there is at the top.
  Object.defineProperty(scene, "choices", instead(choices, plain => {
    const way = other();
    if (!way || !way.choices && plain.length < Math.max((way.replies || []).length, (way.labels || []).length)) return plain;
    if (way.choices) return way.choices();
    // An order that only this run has (src/other-orders.js) keeps its own words, and isn't counted where it's one more.
    const ours = c => !!(c.flag || {}).others, more = plain.filter(c => ours(c) && plainOrder(c) === c), usual = plain.filter(c => !more.includes(c));
    const at = (list, c) => { const k = usual.indexOf(c); return list && k >= 0 && !ours(c) ? call(list[k - (usual.length - list.length)]) : undefined; };
    return plain.map(c => ({ ...c, ...(at(way.labels, c) ? { text: at(way.labels, c) } : {}), ...(at(way.replies, c) ? { reply: at(way.replies, c) } : {}) }));
  }));
  if (image && LOVE_WAYS[id].more.some(way => way.image)) {
    const field = instead(image, plain => other()?.image || plain);
    field.get.first = image.get || image.value; // the gallery reads the first way's pictures from it (src/ship-gallery.js)
    Object.defineProperty(scene, "image", field);
  }
  scene.onEnter = entry => {
    const to = onEnter && was(onEnter)(entry);
    if (to) return to;
    if (!(entry && entry.resume)) loveBegins(id);
  };
}
