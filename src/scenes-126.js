// Sunsplitter — scenes-126.js
// SUN-BEING-A-COUPLE-01 (L-050): an ordinary morning with somebody, a real quarrel, and making up or not.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: quarrel_lena, quarrel_mira, quarrel_amara, quarrel_sela, quarrel_vess, and mend_<name> for each
// SPINE: moments in LIVES_BEATS, played by livesHandoff and left by lives_back, as in scenes-89.js. They stand between
//   close_<name> and close_<name>_late.
//   quarrel_<name>  before a call or the late crisis, after close_<name>. The crisis breaks it off.
//   mend_<name>     on a late watch, once the air or the heat has been answered, and before close_<name>_late
// RUNS: one run in three, and any run where it has already begun (pressRun). The others have src/scenes-141.js in its place.
// LENGTH: the two of them take the place of the late crew story that close_<name> had left (quarrelTakes), and share it with the hour
//   as somebody else. If that story has already begun they come all the same: a romance with Vess starts late, and half of hers
//   would have had no quarrel. In a run where the Commander's past has that place, there's none.
// PRECONDITIONS: flags.close and close_did, its partner living, no promise broken to her, and for the quarrel three people or more.
// STATE WRITES: flags quarrel_for (the crew story it stands in for), quarrel ("said" | "sorry" | "left") and mend ("made" |
//   "hers" | "not"); affinity and trust.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: the partner is the only cast, and the only person named.
// CANON: each quarrel is about a small thing at home, and it leans on something that this run did. No private hour is shown.
// IMAGE: mira_bunk_lamp.jpg, quarrel_sela.jpg; REUSE lena.jpg, medbay_dim_empty.jpg, mira.jpg, amara.jpg, hydroponics.jpg, quiet_sela.jpg, corridor_pressure_4.jpg, vess.jpg.
//   Wanted: two bowls on a galley table, and one of them empty; a roster with one name rubbed out and written in again.
// ═════════════════════════════════════════════════════════════════

// The other late crew story, which gives up its place to the quarrel. Told before either has begun, and kept from then on.
function quarrelTakes() {
  if (state.flags.quarrel_for) return state.flags.quarrel_for;
  if (state.flags.close || !closeWho()) return null;
  const first = closeTakes();
  return livesLate().find(key => key !== first && !livesShut(key) && !state.flags[key]) || null;
}
const quarrelOn = who => state.flags.close === who && !closeCold(who);

for (const who of CLOSE_PARTNERS) {
  LIVES_BEATS[`quarrel_${who}`] = { cast: [who], due: id => [...CALL_SCENES, "act3_crisis_declare"].includes(id) && quarrelOn(who) && visibleLivingCrewCount() >= 3 &&
    (!!state.flags.quarrel_for || !before()) && !!state.flags.close_did && !state.flags.quarrel && state.crisisPath == null && !pressRun() };
  // Ahead of her last moment, which is written for two people who are speaking to each other.
  LIVES_BEATS[`mend_${who}`] = { cast: [who], due: id => ["spine_late", ...LATE_WATCH].includes(id) && quarrelOn(who) &&
    !!state.flags.quarrel && !state.flags.mend && !!(state.flags.breath_answer || state.flags.custody_answer) };
  // SUN-UNDER-PRESSURE-01 (src/scenes-141.js, loaded after this): two runs in three have this pair in place of the quarrel and the making up.
  LIVES_BEATS[`press_${who}`] = { cast: [who], due: id => pressDue(who, id) };
  LIVES_BEATS[`home_${who}`] = { cast: [who], due: id => homeDue(who, id) };
  const { due } = LIVES_BEATS[`close_${who}_late`];
  LIVES_BEATS[`close_${who}_late`].due = id => due(id) && (closeCold(who) || (!state.flags.quarrel || !!state.flags.mend) && !homeWaits(who));
}

// What each of them has against you, from this run.
function quarrelFact(who) {
  const f = state.flags;
  if (who === "lena") {
    if (f.said_lena === "power" || f.alarm_lena === "vault") return `"You took ten points off the vault to keep me on my feet, and now you'd like me to lie down."`;
    if (f.said_lena === "sterile" || f.alarm_lena === "taught") return `"You opened nearly every sterile pack we had to keep me standing up, and now you won't let me stand up."`;
    if (f.alarm_lena === "half") return `"I told you that I had to lie down, and I've told nobody else. You gave me half days. You're not getting the other half."`;
    if (f.lena_authority === true) return `"You gave me medbay on the first day. You said that I'd never have to ask. I didn't know that you'd be keeping the rest of me."`;
    if (f.lena_authority === false) return `"On the first day you wanted your name on anything big that I did. I put up with that. This isn't big. It's a chair and a lamp and six hours."`;
    return `"I've sat up with every person on this ship, and you've let me. You only started counting my hours when they got to be yours."`;
  }
  if (who === "mira") return f.burn_unverified
    ? `"You burned on a heading that nobody had checked," says Mira. "I didn't mind that. There wasn't time. Last night there was time. It's forty meters."`
    : `"If it had been the whole ship asking, you'd have gone and looked," says Mira. "It was only me."`;
  if (who === "amara") {
    if (f.secret === "amara" && f.secret_end === "kept") return `"You kept a secret for me, once," says Amara. "So I know what your face does when you're at it."`;
    if (f.secret === "amara" && ["told", "ended"].includes(f.secret_end)) return `"I'd food put by, and you wouldn't let me hide it," says Amara. "You were right. So you don't get to hide where yours went."`;
    if (f.stores === "seize") return `"You had two people's tins out on a table, because everybody was to have the same," says Amara. "Well? You're somebody."`;
    if (f.stores === "vote") return `"We voted on it," says Amara. "One store, and the same for everybody. You're somebody, love."`;
    if (f.priority === "ration") return `"One of the first orders that you ever gave was about the food," says Amara. "What there was, and who got how much. I've kept to it. I thought that we both had."`;
    return `"I weigh it," says Amara. "I weigh it so that nobody has to wonder. And there's you, making a liar of the scales."`;
  }
  if (who === "sela") return {
    future: `"You let the ring go dark," says Sela. "I paint suns on walls. You might have guessed what I would say about the dark."`,
    behind: `"You moved all of us in behind the vault," says Sela. "I like it there. But somebody came and carried out my bed, and that is how I found out."`, // SUN-BEHIND-VAULT-01
    living: `"You kept the lights on," says Sela. "I would have said the same. But you do not know that. I am telling you now, and it is too late for it to have been any use."`
  }[f.vault_sacrifice] || `"You halved it," says Sela, "and both of the halves went bad. I do not know what I would have said. I would have liked to find out."`;
  return {
    chase: `"You turned this ship for a signal once," says Vess. "It's in the log. ${f.tug ? "There was nobody on it who could answer." : "It never got to be anybody."} You turned the ship for that."`,
    ignore: `"There was a signal before mine," says Vess. "It's in the log. You wrote it down, and you held your course. I know what that sounds like from the other end."`,
    answer: `"There was a signal before mine," says Vess. "You answered it. It couldn't hear you, and you gave it the time anyway. I've read that page twice."`,
    light: `"There was a signal before mine," says Vess. "You left it a lamp and a week of food. It's in the log, under losses. I'd have put it under something else."`,
    study: `"There was a signal before mine," says Vess. "It's in the log. You gave it three hours. It never got further than part of a name."`
  }[f.signal] || `"I called for six years, and nobody picked up," says Vess. "I was all right. I'd like that noted."`;
}

const QUARRELS = {
  lena: {
    text: () => `Lena brings you tea in the mornings now. It's terrible. You've told her so, and she says that you're welcome to a second opinion. She sits on the end of the bunk with two fingers on your ankle, and she thinks that you don't know she's counting.

This morning she was asleep, for once, with her mouth open. So you took her name off the early watch, and you did it yourself.

She finds you at the end of it. She's got her coat on inside out.

"Where's my watch?" says Lena.

You tell her that she looked tired.

"I'm ill," says Lena. "It's very tiring. I'd arranged the day around it." She isn't joking. ${quarrelFact("lena")} She has started to do up the coat, and there aren't any buttons on that side. "It starts with a watch. Then it's the stairs. They're always so nice about it. I should know. I've done it to people."`,
    said: ["\"Somebody has to say when you've had enough.\"", `"That's me," says Lena. "I'm somebody. I've got a certificate." Her voice goes up on the last word, and a head comes round the hatch and goes away again. "You don't get to be my commander and my nurse and the other thing," she says. "Pick two."`],
    sorry: ["\"I'm sorry. I'll put your name back.\"", `"That was quick," says Lena. She doesn't look any better for it. "Do you know who gets an apology that quick? Patients do." She takes the pencil off you and puts her name back herself. She presses so hard that it goes through.`],
    left: ["\"I'm not doing this in a corridor.\" Go.", `"No," says Lena, behind you. "You'd want me sitting down for it." You keep walking. When you get back to your bunk, the cup's there, and the tea has a skin on it.`]
  },
  mira: {
    text: () => `Mira sleeps on the outside of the bunk, so that she can get out without climbing over you. She says that it's a safety matter. When you wake up there's a warm place, and a cup with a big washer on top of it to keep the heat in.

Last night you were nearly asleep when she asked you if the aft valve was shut. You said yes.

This morning there's no cup. Mira's standing there in her boots. She has been to look.

"It was shut," she says.

Well, then, you say.

"You didn't know that. Your eyes were closed. You had a guess, and you gave it to me as a yes."

${quarrelFact("mira")}

She's holding the washer. She turns it over, and turns it back.\n\nMira: When you tell me a thing, I stop checking it. I don't do that with anybody else. It was very restful. Now I've got to go back and check all of them.`,
    said: ["\"It was shut, Mira.\"", `"That's luck," says Mira. "I don't build on luck. I've seen what it looks like afterward." She puts the washer in her pocket, with the other washers. It was the only one that didn't have a job, and she'd given it one.`],
    sorry: ["\"I'm sorry. I should've said that I didn't know.\"", `"Yes," says Mira. She gets out her pencil. "How many others were there?" You have to think about it. "About five," you say. She has started to write it down, and she stops. "That's another one," says Mira.`],
    left: ["\"It's six in the morning.\" Turn over.", `"It's eight minutes to," says Mira. Then there's only the wall to look at. She stands there for a while. You know that she's still there, because she hasn't told you that she's going.`]
  },
  amara: {
    text: () => `Amara has sewn the same button on to your jacket three mornings running. She says that it's the thread. You think that she likes to have you stand still.

"What did you have for your supper last night?" she says, with a pin in her mouth.

The same as everybody, you tell her.

"And what was it?"

It was beans. It's always beans.

"There was an onion in it," says Amara. "The one onion. I've been bringing that onion on since before the ring went. There were people crying." She takes the pin out. "You gave yours away, and you told me to my face that you'd eaten."

${quarrelFact("amara")}

She bites the thread, and she doesn't pat the button. "I've known a good few people who'd always just eaten. Lovely people. I was at the funerals."`,
    said: ["\"Somebody else needed it more.\"", `"Then you come to me, and I find it," says Amara. "That's what I'm for. You wanted to be the one who went without. It's a great feeling, love. I know that it is. That's why I don't let people have it." She goes, and she takes the pins with her.`],
    sorry: ["\"I'm sorry. I should have told you.\"", `"Are you sorry, or are you hungry?" says Amara. It's both. She gets you a cold bowl, and she stands over you until it's empty. She doesn't say one word the whole time. You didn't know that she could do that.`],
    left: ["\"I've got a ship to run.\" Go.", `"You have," says Amara. "On what?" You're halfway down the corridor when the button comes off. It rolls for a long way. You can hear her not picking it up.`]
  },
  sela: {
    text: () => `In the mornings Sela says good morning to the yellow circle on the wall, and then to you. Then she folds the blanket in four. She does this whether or not you've got out of it.

Today she says good morning to the circle.

You ask her if something's the matter. People say no to that.

"Yes," says Sela. "I have been angry with you since the vault. I was waiting until it was convenient. I do not think that it is going to be."

It isn't nineteen hundred. She hasn't got any paper.

"There were two things, and you could keep one," she says. "Everybody told you what they wanted, on the intercom. I did not say anything. It went quiet, and I thought, now I will be asked. Then I heard the switch."

${quarrelFact("sela")}

She has folded the blanket so small that it won't go any smaller. "I was on the line the whole time. I would like to have been on it."`,
    said: ["\"You could have said something.\"", `"Yes," says Sela. "Everybody who is not asked could have said something." She's shaking a little. She looks at her hand, to see it do that. "This is not like the other argument," she says. "I do not like this one. I do not want to stop."`],
    sorry: ["\"I'm sorry. I should have asked you.\"", `"I know that you are," says Sela. She waits. You both wait. "I am still angry," she says. She sounds as if she'd put her foot down for a stair that wasn't there. "I had thought that it stopped when the person said it."`],
    left: ["\"It's done, Sela. I can't undo it.\" Go to your watch.", `"I did not ask you to undo it," says Sela. You've got one boot on. She puts the other one next to you, very straight, and goes out ahead of you. The circle looks at you until you've done up the laces.`]
  },
  vess: {
    text: () => `Your headset says good morning to you at six. It gives you the pressure, and the temperature, and what's for breakfast. Then it says, "Personal traffic follows," and there's a gap while Vess tries to think of some.

Last night you switched it off. You wanted to sleep until seven.

At seven you open your hatch, and she's on the floor outside it, with her back against the wall and her own headset still on.

"I called at six," says Vess. "I called at one minute past. I called until ten to seven." It's her log voice, and there's a crack in it. "I know that you were asleep. I worked that out. It's sixty meters, and I could have walked it. I didn't think of that until about the thirtieth call."

You tell her that it was only an hour.

${quarrelFact("vess")} She takes the headset off, and it leaves a mark in her hair. "And you turned me off. There's a switch, and you used it."`,
    said: ["\"I was asleep, Vess. People sleep.\"", `"Confirmed," says Vess. "I'm being unreasonable. I've read about it. I didn't know that you could tell while you were doing it." She gets up, all elbows. "It doesn't help," she says. "Knowing."`],
    sorry: ["\"I'm sorry. I'll never switch it off again.\"", `"Don't say never," says Vess. "You will. You'll be tired. Then it'll be the switch, and it'll be that as well." She holds out your spare battery. She'd brought it in case that was all it was.`],
    left: ["\"I can't be on the air all night. Go to bed.\"", `"Copied," says Vess. You've never heard anybody get so little into a word. The next morning, at six, your headset gives you the pressure and the temperature. It says what's for breakfast. Nothing follows.`]
  }
};

// The first line of the making up: how it was left.
const QUARREL_LEFT = {
  lena: { said: `She has picked two. She hasn't told you which.`, sorry: `Her name is still on the roster, with a hole through it.`, left: `Nobody has brought you any tea.` },
  mira: { said: `The cup has been cold every morning.`, sorry: `You've said "I don't know" to her six times since then. She has thanked you for each of them.`, left: `She has been sleeping on the inside, against the wall, where she can't get out.` },
  amara: { said: `You've had your supper put in front of you every night, and she has stayed until she'd seen you swallow.`, sorry: `You've eaten everything that she gave you. She has watched you do it, and talked to other people.`, left: `The button's on the end of the bean rack, on a saucer. Nobody has said anything about it.` },
  sela: { said: `Neither of you has stopped, exactly. You've only been busy.`, sorry: `Every morning you've asked her if it has stopped. Every morning she has thought about it, and said, "No."`, left: `She has said good morning to the circle, and then, after a while, to your boots.` },
  vess: { said: `The six o'clock report has been very correct.`, sorry: `You've left the headset on every night. She hasn't used it for anything else. Each of you has been lying there listening to the other one not say anything.`, left: `The six o'clock report has been three lines long.` }
};

const MENDS = {
  lena: {
    open: () => `Since that watch, all that Lena has said to you is "hold this" and "breathe out". ${closeCrisis() === "the air" ? "The air" : "The heat"} saw to that. `,
    text: () => `

Now nobody needs anything. She's sitting on the medbay floor with the roster on her knees.

"I've been over it," says Lena. "I was right." She rubs something out. "I'd also have slept through it. I'd have woken up at noon, and somebody would've been standing at that board with nobody behind them. I've been trying to be angry about that part as well. It won't take."

She holds the pencil out in your direction, without looking.

"I don't know how you do this," she says. "I generally don't have them for long enough."`,
    made: ["\"Next time I'll wake you up, and you can tell me to go away.\"", `"I'd do that," says Lena. "I'd do it at length." She writes it across the top of the roster, WAKE FIRST, and she signs it, and she has you sign it. Then she puts her head on your shoulder. It's quite heavy. "This isn't tiredness," she says.`],
    hers: ["Take the pencil, and write her in for all of the early ones.", `She watches you do it. You get as far as Friday. "All right," says Lena. "All right. You've made your point. I'd be dead by Sunday." She takes the pencil back, and gives you Wednesday. She'd been saving Wednesday.`],
    not: ["\"You'd have done the same to me.\"", `"I would," says Lena. "And you'd have let me." She thinks about that, and she doesn't like it. She gets up off the floor by herself, with one hand on the bench, and it takes some time. You don't help. You can both see you not helping.`]
  },
  mira: {
    open: () => `Mira was at your elbow the whole time that ${closeCrisis()} was bad. She read you the numbers, and she read each of them twice. `,
    text: () => `

Tonight she has brought you a list. It has forty-one lines on it.

"It's everything that you've told me," says Mira. "I mean the ones that I didn't check. I've checked them now." There are ticks all the way down. "Thirty-nine of them were right. I'd expected fewer."

You ask her about the other two.

"One's only got a question mark. You said that you slept well, and I can't test that." She puts her finger on the last one. "This one was wrong. I asked if you were cold, and you said that you weren't. I've looked at the thermostat for that night."

She has a blanket under her arm. You'd thought that it was for something else.`,
    made: ["\"From now on, if I don't know, I'll say that I think so.\"", `"'I think so,'" says Mira. She tries it over. "That's got a tolerance in it." She writes it at the bottom of the list. "I'd like that very much," she says. In the morning there's a cup by the bunk, with a washer on it.`],
    hers: ["\"Come on. We'll go and look at that valve.\"", `It's forty meters. You both put your hands on it. "Shut," you say. "Shut," says Mira. You stand there for a good deal longer than it takes to look at a valve. "I'd forgotten that you could do it with two people," she says.`],
    not: ["\"You checked all of them? Mira, that isn't normal.\"", `"No," says Mira. "It's the opposite of what I normally do. I normally check them the first time." She folds up the list. She leaves you the blanket, because you'll be cold. She has the figure for it.`]
  },
  amara: {
    open: () => `The whole time that ${closeCrisis()} was bad, Amara made sure that there was something hot. She did it out of one pot, and she did it standing up. `,
    text: () => `

It's late when you find her. She's got a bowl in front of her, and she's scraping what's in it into yours.

"I've had mine," says Amara.

You ask her what she had.

"The same as everybody."

You ask her what it was.

She opens her mouth. She looks at the pot, and it's on its side on the draining rack, and it's clean. You can see her going back through the day, looking for it.

"Ah, no," says Amara. She sits down on an upturned tray. "Ah, that's terrible. You've me caught with my own hook."`,
    made: ["Put the bowl down between you, with two spoons.", `You go turn about. It's mostly beans. "We'll have to have a rule," says Amara. "Nobody's eaten unless somebody saw." She gives you the last spoonful, and you give it back, and it goes back and forth until it's cold. In the end you cut a bean in half.`],
    hers: ["Sit on her feet until she has finished it.", `"I can't feel my toes," says Amara. You tell her that you'll get up when you can see the bottom of the bowl. She eats it very slowly, on purpose. Halfway down she starts to laugh, and it's a while before she can go on. "I'd have gone to that funeral, too," she says.`],
    not: ["\"So it's all right when you do it.\"", `"It is," says Amara. "It's different when I do it." She hears that. You both do. She puts the bowl up on the shelf, where neither of you has to look at it. "I'm too tired to be wrong tonight, love," she says. "Come back tomorrow, and I'll be wrong then."`]
  },
  sela: {
    open: () => `When ${closeCrisis()} was bad, Sela stood where you put her, and she did what you said. `,
    text: () => `

Tonight she sits down on your side of the table.

"It has stopped," says Sela. "I noticed on the way here. I looked for it, and it was not there. I had it at breakfast."

You tell her that you're glad.

"I am not sure that I am," she says. "I was right. I am still right. I do not know where a person puts that, when they are not angry anymore." She lines up two crumbs. "I have only read as far as the argument. I do not know what comes after it. The page had been used for something."`,
    made: ["\"What would you have said? At the vault?\"", () => ({
      future: `Sela tells you. It takes her some time. She'd have said to keep the lights, and to say every number out loud as it went, so that nobody could be a percentage. You wouldn't have done it, and you tell her so. "No," says Sela. "But you would have had to say no to me." She moves the crumbs over to your side. "That is where I will put it," she says.`,
      behind: `Sela tells you. It takes her some time. She'd have said to ask the ones in the vault, out loud, because all of you were going to lie against their wall. "They would not have answered," says Sela. "But we would have asked." That night, before the lamp goes out, you ask them.`, // SUN-BEHIND-VAULT-01
      living: `Sela tells you. It takes her some time. She'd have said to keep the lights, and then to go down to the vault, and stay there while they went, so that somebody was with them. You never thought of that. "No," says Sela. "I went by myself." You ask her to take you. She gets your jacket.`
    }[state.flags.vault_sacrifice] || `Sela thinks about it for so long that you get up and make her something hot. "I would have said that I did not know," she says, "and that I would stay and not know it with you." She drinks some. "I think that would have been useful," says Sela.`)],
    hers: ["\"I think you get to ask me for something.\"", `She takes this very seriously. "The next time that there is a switch," says Sela, "you will look at me, and you will say, 'Sela?' That is all. I may say that I have nothing to say." You practice it. You look at her. "Sela?" you say. "I have nothing to say," says Sela. She's delighted.`],
    not: ["\"Good. Then it's over.\"", `"It has stopped," says Sela. "I do not think that it is over." She isn't cross. She's only telling you which it is. She brushes the crumbs into her hand, and she carries them all the way to the bin.`]
  },
  vess: {
    open: () => `While ${closeCrisis()} was bad there was a voice in your ear, day and night, and it never once said anything that wasn't about pipes. `,
    text: () => `

It's nearly midnight, and somebody knocks. It's Vess. She has your headset, and she has had the back off it.

"I went through the Dawnbreak procedures," she says. "We had one for this. When you went off the air, you said so. You said, 'Dawnbreak, going quiet.' Somebody said, 'Good night, Dawnbreak.' Then you could turn it off." She holds the headset out. "It's the same switch. It's the same quiet. But it isn't nobody answering. It's somebody who has said good night."

She waits a half beat.

"I stopped doing it," says Vess, "when there was only me."`,
    made: ["Put it on. \"Commander, going quiet.\"", `She's standing right in front of you. She puts her hand up to her own ear. "Good night, Commander," says Vess. It comes out of the air and the headset at the same time. You reach up, and you turn it off, and she watches you do it. Nothing happens. "Oh," she says. "That's all right, then."`],
    hers: ["\"You keep it. If I'm asleep, come and knock.\"", `"At six?" says Vess. At six, you tell her. "With the pressure?" With the pressure. At six there's a knock. She gives you the pressure and the temperature, and what's for breakfast. "Personal traffic follows," says Vess, and she gets in, and her feet are freezing.`],
    not: ["\"I can't ask permission to go to sleep.\"", `"It isn't permission," says Vess. "It's two words." She turns the headset over. She has put a drop of paint on the switch, so that you'd find it in the dark. She hangs it on your hook, and she says good night to it, and she goes.`]
  }
};

// close_<name>_late opens with this, when the two of you never made it up.
function quarrelLateLine(who) {
  if (state.flags.close !== who || state.flags.mend !== "not" || closeCold(who)) return "";
  return {
    lena: `You've never finished the argument about the watch. You've both started being careful on the stairs around it.`,
    mira: `You've never settled the matter of the valve. Every night one of you gets up and looks at it, and doesn't say so.`,
    amara: `Neither of you has brought up the bowl again. It's still on the shelf.`,
    sela: `It hasn't come up again, about the vault. Sela says that it has stopped. She has never told you that it's over.`,
    vess: `There's a drop of paint on the switch of your headset. You've never turned it off, and you've never said the two words.`
  }[who] + `\n\n`;
}
// What Remains: one more sentence. With somebody who has died, the one that hurts is the quarrel that nobody finished.
function quarrelRemainsLine(who) {
  const f = arcOf(who);
  if (!f.quarrel || f.close_end === "cold") return "";
  const how = f.mend === "made" || f.mend === "hers" ? "mended" : isAlive(who) ? "open" : "lost", hers = f.mend === "hers";
  return {
    lena: { mended: ` You quarreled once, about whether you should have let her sleep. ${hers ? `She took the pencil back after that, and gave you Wednesdays.` : `After that you always woke her first.`}`, open: ` You quarreled once, about whether you should have let her sleep. You both still think that you were right.`, lost: ` The last real quarrel that you had was about letting her sleep.` },
    mira: { mended: ` You quarreled once, over a valve that turned out to be shut. She kept the list.`, open: ` You quarreled once, over a valve that turned out to be shut. She has gone back to checking what you tell her.`, lost: ` You never settled the matter of the valve. It was shut. You've been to look at it more than once.` },
    amara: { mended: ` You quarreled once, about an onion. ${hers ? `You sat on her feet until she'd finished her own bowl.` : `There was a rule after that: nobody has eaten unless somebody saw.`}`, open: ` You quarreled once, about an onion. There's a bowl on a high shelf that neither of you will take down.`, lost: ` The last time that she was cross with you, it was because you hadn't eaten. You've eaten everything since.` },
    sela: { mended: ` You quarreled once, about something that you never asked her. ${hers ? `You ask her now, and mostly she has nothing to say.` : `You asked her in the end, and she told you.`}`, open: ` You quarreled once, about something that you never asked her. It stopped. It was never over.`, lost: ` There was a thing that you never asked her. She told you so, and she was right, and you hadn't finished talking about it.` },
    vess: { mended: ` You quarreled once, about a switch. ${hers ? `She kept the headset, and when you were asleep she came and knocked.` : `Now, whoever goes off the air says good night first.`}`, open: ` You quarreled once, about a switch. ${f.mend ? `There's a drop of paint on it, so that you can find it in the dark. You leave it on.` : `Neither of you has said any more about it. You leave the headset on.`}`, lost: ` You quarreled once, about a switch, and you never put it right. You leave the headset on at night. Nothing follows.` }
  }[who][how].replace(/You ask her now, and mostly she has/, isAlive(who) ? "$&" : "You asked her after that, and mostly she had")
    .replace("Now, whoever goes off the air says good night first.", isAlive(who) ? "$&" : "After that, whoever went off the air said good night first.");
}

function quarrelEnter(who) {
  if (!isAlive(who)) return "lives_back";
  arcOpen(who); // SUN-FIRST-DATES-01, src/scenes-128.js
}
function quarrelChoices(who) {
  return ["said", "sorry", "left"].map(how => {
    const [text, reply] = QUARRELS[who][how];
    return { text, next: "lives_back", flag: { quarrel: how },
      ...{ said: { affinity: { [who]: -2 }, trust: { [who]: 1 } }, sorry: { trust: { [who]: 2 } }, left: { affinity: { [who]: -3 } } }[how],
      reply: [{ who, text: reply }] };
  });
}
function mendText(who) { return (arcGuest() ? ARC_MEND_OPEN[who] : MENDS[who].open()) + (QUARREL_LEFT[who][state.flags.quarrel] || "") + MENDS[who].text(); }
function mendChoices(who) {
  return ["made", "hers", "not"].map(how => {
    const [text, reply] = MENDS[who][how];
    return { text, next: "lives_back", flag: { mend: how },
      ...{ made: { trust: { [who]: 5 }, affinity: { [who]: 3 } }, hers: { affinity: { [who]: 6 } }, not: { affinity: { [who]: -3 } } }[how],
      reply: [{ who, text: typeof reply === "function" ? reply() : reply }] };
  });
}

// PRE: quarrelOn(who), who living | WRITES: quarrel, then mend, by choice | DEATH: none | IMAGE: REUSE, as above
registerScenes({
  quarrel_lena: {
    image: "images/lena.jpg",
    onEnter: () => quarrelEnter("lena"),
    text: () => arcMorningText("lena", QUARRELS.lena.text()),
    choices: quarrelChoices("lena")
  },
  mend_lena: {
    image: "images/medbay_dim_empty.jpg",
    onEnter: () => quarrelEnter("lena"),
    text: () => mendText("lena"),
    get choices() { return mendChoices("lena"); }
  },
  quarrel_mira: {
    image: "images/mira.jpg",
    onEnter: () => quarrelEnter("mira"),
    text: () => arcMorningText("mira", QUARRELS.mira.text()),
    choices: quarrelChoices("mira")
  },
  mend_mira: {
    image: "images/mira_bunk_lamp.jpg", // SUN-UNUSED-ART-SCENES-01
    onEnter: () => quarrelEnter("mira"),
    text: () => mendText("mira"),
    get choices() { return mendChoices("mira"); }
  },
  quarrel_amara: {
    image: "images/amara.jpg",
    onEnter: () => quarrelEnter("amara"),
    text: () => arcMorningText("amara", QUARRELS.amara.text()),
    choices: quarrelChoices("amara")
  },
  mend_amara: {
    image: "images/hydroponics.jpg",
    onEnter: () => quarrelEnter("amara"),
    text: () => mendText("amara"),
    get choices() { return mendChoices("amara"); }
  },
  quarrel_sela: {
    image: "images/quarrel_sela.jpg", // SUN-SELA-PICTURES-01
    onEnter: () => quarrelEnter("sela"),
    text: () => arcMorningText("sela", QUARRELS.sela.text()),
    choices: quarrelChoices("sela")
  },
  mend_sela: {
    image: "images/mend_sela.jpg", // SUN-GPT-PICTURES-01
    onEnter: () => quarrelEnter("sela"),
    text: () => mendText("sela"),
    get choices() { return mendChoices("sela"); }
  },
  quarrel_vess: {
    image: "images/corridor_variant_2.jpg",
    onEnter: () => quarrelEnter("vess"),
    text: () => arcMorningText("vess", QUARRELS.vess.text()),
    choices: quarrelChoices("vess")
  },
  mend_vess: {
    image: "images/vess.jpg",
    onEnter: () => quarrelEnter("vess"),
    text: () => mendText("vess"),
    get choices() { return mendChoices("vess"); }
  }
});
