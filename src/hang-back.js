// Sunsplitter — hang-back.js
// SUN-FREE-TIME-RETURNS-01: what you said or did in an hour with one of the crew comes back. Measured over 56 runs, not one of the answers in the
// sixteen things to do with a friend (src/hangouts-men.js, src/hangouts-women.js) was ever felt again. Since then also the eight of src/hangouts-two.js.
//
// - HANG_BACK[scene] has a line for each answer, in the order of the scene's buttons: three for the scene as it's first told, and three for the
//   other way (HANG_AGAIN). A choice writes said_<the first word of the scene>, as in src/small-answers.js.
// - It's said once in a run: by the same person, first thing, when you next spend an hour with them (hangBackSay); otherwise on a later screen that
//   the run shows anyway, as a row of SMALL_ANSWERS behind all the others.
// - HANG_MORE: in the second thing that you do with somebody there's one more button, by how the first one went.
// Lines are `Name: words`. Where a screen isn't a conversation, hangQuoted puts them in quotation marks.
// STATE WRITES: said_<word> by the choices; said_back and hang_now when it's said. All absent in an older save.
// DEATH: none. DEAD SPEECH: only the one whose hour it was, who has to be living, and whom you haven't broken a promise to.

const HANG_BACK = {
  wrestle_elias: {
    now: `Elias: Four minutes, when you arm wrestled me. I said that it was longer than Rourke. My wrist hurt until Thursday. I didn't say that.`,
    hands: `Elias: You used two hands, when we arm wrestled. I've had a look at the rules. There weren't any. I've written one. It's one hand.`,
    let: `Elias: You tried to let me win at arm wrestling. Don't do that. If I'm weaker than I think, I need to know it.`,
    fast: `Elias: I said that it was close, when we arm wrestled left-handed. I've done twenty lifts a night with that arm since. Ask me again.`,
    cloth: `Elias: You moved the cloth to my side, when we arm wrestled. I've left it there. I'll lose one day. It'd be good to have it ready.`,
    uncle: `Elias: You asked who taught me to arm wrestle. I hadn't talked about my uncle for eleven years. I did two of his buttonholes last night, in a rag. Still straight.`
  },
  rounds_elias: {
    doors: `Elias: You said good night to your side of the ship, and you missed a door. I do that one for you now. It's the third on the left.`,
    race: `Elias: You raced me on rounds. I got to the bow forty seconds early. I've moved the rest of the round up by forty seconds. I didn't put down why.`,
    yours: `Elias: I told you that it's your door I worry about. It was shut last night. I tried it twice, to be sure. Thank you.`,
    open: `Elias: You opened a door for me, and the noise was a pipe. It still ticks at four. I walk past it now. I save nine seconds.`,
    leave: `Elias: You told me that it was only a pipe, and I went back and looked. I left one alone last night. I got as far as my bunk. Then I went and looked.`,
    knit: `Elias: You told me that the ticking was knitting. I've been through the lockers. There isn't a needle aboard. I knew that. It still took me an hour.`
  },
  drink_tomas: {
    one: `Tomas: You drank what I made out of beans, all in one. I've given the rest the other week that it wanted. It has eaten the cork. I thought that you ought to know.`,
    first: `Tomas: You had me go first with my own drink, and I told you that it was lovely. I couldn't taste my supper for two days. I'm owning up to it.`,
    what: `Tomas: We drank to not having to drink alone, you and I. I've put a second cup next to the bottle, so that I can't forget. It's chipped, and it's yours.`,
    beet: `Tomas: I've been meaning to ask about your teeth. You drank my beetroot, and I think that you did it to be kind. I've put the rest in a lamp. It burns very well.`,
    three: `Tomas: We shook hands on it that the beetroot was lovely, you and I. Then I was asked for the recipe. I had to pick between two sins, so I wrote it out.`,
    drain: `Tomas: You poured my beetroot down the drain, and the drain has never run better. I've been asked to make some more. Nobody asked me that when it was a drink.`
  },
  ball_tomas: {
    left: `Tomas: You put a ball of socks past me, and I went into the bucket after it. My shoulder has gone three colors. I tell them that it was nearly a save.`,
    swap: `Tomas: You went in goal, and you saved my boot. I think of it every morning when I'm doing up the laces. It's a good way to start, laughing at your own foot.`,
    gentle: `Tomas: You let me save one. I knew it, and you knew that I knew. I've decided to count it. That's one save, for the whole voyage.`,
    straight: `Tomas: You shot straight at me, and I saved it with my stomach. There's a mark, the shape of a sock. I've shown it to the beans. They were the nearest.`,
    told: `Tomas: You told me which way to dive, and I didn't believe you. You weren't lying to me. I've thought about that more than you'd suppose, for a game with socks.`,
    shut: `Tomas: We played with our eyes shut, you and I, and the ship found the ball. It has told me where three times since. I've left it there. It likes to be asked.`
  },
  cards_jiro: {
    beat: `Jiro: You beat me at cards, and I measured the pack. It was one card thin. I'd been sitting on it. It was a two. You'd still have won.`,
    let: `Jiro: You kept back the ace, so that I'd win at cards. I've written that game down as not played. It's the only one in the book without a score.`,
    swap: `Jiro: You swapped hands with me, and I lost with yours as well. So it isn't the cards. I've started a list of what it might be. It has one entry. It's me.`,
    on: `Jiro: You beat me at cards, after I'd ruled a line under my win. I've ruled four more lines since. I'm ahead in the third half.`,
    fold: `Jiro: I bluffed you at cards, and you folded. The best card that I had was a six. I've felt better since I decided to tell you.`,
    stop: `Jiro: You let me stop while I was winning at cards. I've been ahead for three days now. I haven't opened the pack. I don't want to spoil it.`
  },
  noodles_jiro: {
    two: `Jiro: You cut noodles with me for three hours. Yours came out at two point one, on average. Mine were two point nought. I've tried both again. I can't taste the difference.`,
    any: `Jiro: You cut my noodles any old way. I did one like that last night, on purpose. It was four millimeters at one end and nine at the other. I ate it standing up.`,
    packet: `Jiro: I let you read my noodle packet, and you folded it up again along the same lines. I checked. It's back in the same pocket.`,
    slow: `Jiro: You pulled the handle slowly, and we had nine noodles exactly alike. I've taken the machine apart since. I cut them by hand now. None of them match.`,
    fast: `Jiro: You broke my noodle machine. There was one piece of dough still on the ceiling this morning. It comes down by four millimeters a day. I'm letting it.`,
    soup: `Jiro: You did the soup, and I did the noodles. I tried it with one person last night. It took twice as long, and there was soup left over.`
  },
  darts_lena: {
    nose: `Lena: You aimed for that man's nose, and you got him in the ear. I've put a dressing on it. He's the best patient I've got.`,
    handful: `Lena: You threw the whole handful at once, like my interns did. One of them is still stuck in the light. I look up at it when I'm in a bad mood.`,
    poster: `Lena: You asked me who the man on the poster was. So I had him down, and I looked on the back. He's called Brian. It's worse, now that I know.`,
    ear: `Lena: That needle that you got him in the ear with is still in my pocket. I've found it twice, with my hand. I'm not throwing it out.`,
    eye: `Lena: You covered one eye to keep me company, and we both missed the whole door. I've taken my dressing off. I'd like to beat you when you can see.`,
    dream: `Lena: You asked what that man dreams about, and I ended up telling you how I sleep. I got four hours last night, all in one piece. I blame you.`
  },
  trolley_lena: {
    push: `Lena: You lost to me on the trolleys, and you did every one of the bedpans. You did them properly, too. I've had interns cry over less.`,
    grab: `Lena: You grabbed my trolley, and we both went into the wall. One of my wheels squeaks now. Patients can hear me coming. It's ruining me.`,
    should: `Lena: You asked me if I ought to be racing trolleys, and I said no. I've asked myself the same about the stairs since. I went up them anyway.`,
    faster: `Lena: You said 'faster,' so I ran the whole corridor with you on a trolley. My legs hurt for two days. I've written it down as exercise. It was fun.`,
    patient: `Lena: You pushed me down the corridor, and I told you how to steer. You were too wide on the bend. I've been waiting to tell you since.`,
    corner: `Lena: Show me that elbow. I drove you into a corner on a trolley, so it's mine to look at. It's gone yellow. Yellow's good. You can have it back.`
  },
  kettle_mira: {
    job: `Mira: You told me why the kettle never breaks. It has only got one job. So I crossed four things off mine. I've put two of them back.`,
    hold: `Mira: You held that screw for an hour and ten minutes, and it was the one left over. The kettle works without it. I don't like that. Don't lose it.`,
    tea: `Mira: You asked me for tea when the kettle was in nineteen pieces. So I owe you a cup of tea. It's on my list, between a valve and a fan.`,
    alone: `Mira: You told me not to improve the kettle. I timed it again this morning. Four minutes and ten seconds. I'd have got it to four, and then I'd have been sorry.`,
    whistle: `Mira: You asked me to make the kettle whistle. It goes off at five every morning, and I get shouted at. I've said that it was your order. It was.`,
    ask: `Mira: You told me to ask the kettle how it does it. I've tried that on the number two pump. I said please. It stopped rattling. I don't want to talk about it.`
  },
  drop_mira: {
    over: `Mira: You dropped your nuts right over the ring, and they missed. I've been down and measured. Your best one was sixty centimeters out. Mine was ninety. I thought that you should have that.`,
    middle: `Mira: You hit the middle of that ring on your first go. I've dropped ninety-one since, and I've hit it twice. I'm not cross. I'm a bit cross.`,
    sum: `Mira: You guessed that I'd done the sum before we dropped anything. It won't wash off my arm. I've got long sleeves on, and it's twenty-six degrees in the drive bay.`,
    where: `Mira: You hit the plate in the dark, one time in three. I'm at four in sixty. I've made a list of who's best. It has two names on it. You're the top one.`,
    three: `Mira: You dropped three nuts down that shaft, and there were four noises. I said that we wouldn't look into it. I looked. There were three nuts.`,
    show: `Mira: I hit that plate with my eyes shut when you were there. I've tried it again on my own. Nought out of thirty. You could come and stand there. You needn't do anything.`
  },
  song_amara: {
    sing: `Amara: You gave my beans that half a song, love, and then you gave them the same half again. Number six has come up a whole inch. The rest are sulking.`,
    hum: `Amara: You hummed to my beans, love, and I shut up to listen. I've had it in my head ever since. I caught myself at it over the washing.`,
    log: `Amara: You read my beans the maintenance log, the bit about the valve, twice. I can't go past that valve now, love. I had to hold on to the wall.`,
    note: `Amara: You held me one note, love, and for a second we were a choir. I've tried it with the fan since. The fan's flat.`,
    high: `Amara: You took the high part, love, and two of my seedlings have fallen over. I'm putting it down to the draft, for your sake.`,
    conduct: `Amara: You waved your arms, love, and I sang to the beans for an hour. I'd no voice at all the next day. I had to point at things. It was desperate.`
  },
  lies_amara: {
    choir: `Amara: You picked the choir, love. I've been thinking about that lot ever since. They begged me to leave, and then they clapped. I sang the whole way out.`,
    priest: `Amara: You thought that I'd been engaged to a priest, love. I've been adding to him. He's six foot two now, and he's crying at a station.`,
    swan: `Amara: You know that it was a swan, love. I told that story again last night, and it was a shark, and it was bigger. Not a word out of you.`,
    boat: `Amara: You said that I'd stolen a boat. It was a canoe, love, and it was forty years of a man's Sundays, and I've felt bad about it since you brought it up.`,
    candle: `Amara: You knew straight off that I'd eaten a candle, love. I've been looking at you since, trying to work out what it is about my face.`,
    maid: `Amara: You thought that I'd been a bridesmaid, love, eleven times over. It's the nicest thing that I've been wrongly accused of. I went to bed quite pleased.`
  },
  race_sela: {
    race: `Sela: I beat you up the long ladder with my foot. I have thought about whether a foot counts. I have decided that it does. I wanted to tell you in person.`,
    let: `Sela: You let me win on the ladder, and I made you race me again. I have been let off things. I had not been let win before. I did not know what it was.`,
    paint: `Sela: You carried my paint for two days, because you lost to me. I carry it myself now. It is heavier than I remembered. You did not once say so.`,
    bolt: `Sela: I beat you to the bolt, and I rang it three times. I have been asked not to ring it again. I rang it once more, to say that I had heard.`,
    spoon: `Sela: You threw your spoon at the bolt from the ninth rung, and I let it count. I have practiced since. I have hit the bolt once. I have also hit a lamp.`,
    sure: `Sela: You told me that I was very sure of myself. I was sure of something else this morning, and I was wrong. I still liked it better than not being sure.`
  },
  swear_sela: {
    bloody: `Sela: You taught me 'bloody hell.' I have said it to a hatch that had stuck. It opened. I said good evening to it afterward, to be fair.`,
    worst: `Sela: I still have the word that you whispered to me. I nearly used it on Tuesday. I looked at what had happened, and I decided that it was not bad enough.`,
    own: `Sela: You told me to make up a swear word of my own. I hit my thumb yesterday, and I said 'custard.' It helped. I do not think that I could eat any now.`,
    bang: `Sela: You showed me that swearing is in the hand. I have hit the table twice since. The second time there was nothing wrong. I only liked it.`,
    sleeve: `Sela: You taught me to swear into my sleeve. It is very useful at supper. Lately I am asked if I have a cough.`,
    need: `Sela: You told me that I do not have to swear. I have sworn once every day since. I like it best on the days when nothing has gone wrong.`
  },
  run_vess: {
    time: `Vess: You timed me over ninety meters, so you're the witness. I've beaten it since. Nobody saw. I've logged it as a rumor.`,
    with: `Vess: You ran the long corridor with me, and I went past you twice. I'd only ever raced a clock before. The clock never shouted.`,
    bet: `Vess: You said that I wouldn't run it in twelve. Eleven point nine. I've written it on my hatch, under my name. It looks like a rank.`,
    clap: `Vess: You clapped, and I ran into a wall. I've got a bruise. I've logged it as a landing.`,
    wait: `Vess: You made me wait for that clap, and the waiting was the best part. I've tried it with other things since. Soup. Supper. It doesn't work with the bathroom.`,
    chase: `Vess: You chased me into the laundry. I've still got one of your socks. It's down as lost property. You can claim it from 1900.`
  },
  tins_vess: {
    peach: `Vess: You knew that it was peaches, through the tin. I've been testing you since. I put a button under a cup, and you walked right past it. The case is still open.`,
    dog: `Vess: You told me what a dog's like. I've kept a space next to my bunk, the right size. There's nothing in it. I step over it.`,
    keep: `Vess: You said to keep the tin shut. I have. I shake it on Sundays. Last week it was cake. This week I think that it's a clock.`,
    heavy: `Vess: You picked the heavy tin, and I had a whole tomato. I've dreamed about it since, twice. It's just red. I'd have it again.`,
    light: `Vess: You picked the light tin, and there was nothing in it. I keep things in it now. I've got a button, and two screws, and the lid.`,
    noisy: `Vess: You opened the noisy tin. I've washed four times since. I found rice pudding behind my ear yesterday. 1800. Still finding it.`
  },
  plaster_lena: {
    grapes: `Lena: You had me put plaster grapes over that bed. One fell on me in the night. I've stuck it back. My father would've charged for that.`,
    leaf: `Lena: Have you still got that plaster leaf? Don't tell me if you've lost it. I've done six more since. They're in a drawer. It says Dressings on it.`,
    hip: `Lena: You asked me if my father ever forgave me. I've been looking at the ceilings on this ship ever since. He's right. They're all a disgrace.`,
    doctor: `Lena: You'd have told my father to be a doctor. I've been thinking about him on a ward, fainting. He'd have had lovely manners. I don't know where I got mine.`,
    hands: `Lena: You said that my father was scared, when he did my finger. I had something fiddly to do today, and I watched my hands stop shaking. I thought of you. It was very annoying.`,
    rain: `Lena: That finger that you had hold of ached all last night. It thinks that it's going to rain. I haven't the heart to tell it.`
  },
  boots_elias: {
    happy: `Elias: You said that I'd have been happy as a doorman. I oiled the galley hatch last night. It opens with one finger now. I stood there for a bit.`,
    need: `Elias: You said that you need me here. At the hotel I looked at the street. Here I look at who's inside. I like this better.`,
    guest: `Elias: You had me open a hatch for you, like at the hotel. I keep doing it now. I told a crate to mind the step.`,
    kept: `Elias: You'd have kept that dog. I've thought about it. I had a room with one chair. He'd have had the chair.`,
    ten: `Elias: You'd have given that man his ten back, for the dog. It was all that I had on me. I walked home that night. I didn't mind.`,
    sergeant: `Elias: You asked what that dog was called. Nobody had before. I said it out loud on my round last night. Sergeant. It's a good name to say.`
  },
  juggle_mira: {
    quiet: `Mira: You said that juggling keeps my head quiet. I tried it before I went to bed. I slept for five hours and ten minutes. I've written down the cause.`,
    kind: `Mira: You said that the old man with the oranges was being kind. So I've been back over everybody I had down as odd. There are six. I think that four of them were kind.`,
    nine: `Mira: I told you that I'd saved up nine things to tell you. It's eleven now. This is one of them. The other ten can wait.`,
    try: `Mira: You said that people want to see you try. So now I say 'this is difficult' out loud, when it is. I feel stupid. The job goes eight percent faster.`,
    drop: `Mira: You had me drop one on purpose. I can still hear it. I've been practicing. I can nearly do it without minding.`,
    cheat: `Mira: You told me that I'd cheated, outside that station. Nobody else has ever noticed. I've felt much better since. I don't know why that works.`
  },
  hide_tomas: {
    last: `Tomas: You knew what that girl on the ward was up to. I've thought about her all week. She'd be nearly grown by now, and I hope that she still cheats.`,
    boots: `Tomas: You thought that the girl couldn't see my boots. So I tried them behind a curtain this morning. You can see them from the far end of the corridor.`,
    count: `Tomas: You looked straight at my boots, and you said that I wasn't there. Nobody had done that for me since the ward. I find that I'm not tired of it.`,
    pie: `Tomas: You guessed it, about the fellow with the bell, that he sat down with me. I've tried to do as he did ever since. It's easier when you've got a pork pie.`,
    bell: `Tomas: You thought that he'd have rung the bell with me behind it. I remembered that this morning, in the middle of grace, and I had to turn it into a cough.`,
    man: `Tomas: You asked if they'd had the wrong man, the day that I hid behind the bell. I said that I'd sleep on it, and I slept very well. I think that's an answer.`
  },
  leaves_amara: {
    soon: `Amara: You'd have told that man that his wife was coming home, love. So did I, and I was the one who slept badly. I'm glad that there's two of us.`,
    home: `Amara: You'd have sent that man home the first Saturday, love. It took me five. I've been trying it your way. I told myself the truth this morning, about the biscuits.`,
    hers: `Amara: You read my cup, love, and I haven't washed it since. There's a woman in there with a goat, and I look in on her.`,
    sorry: `Amara: You'd have said sorry to that widow, love, the same as I did. I kept every one of her cards. She'd a terrible hand, and she never once mentioned the quarry.`,
    drive: `Amara: You said that the man in the hearse wanted a drive, love. I've been happier about him ever since. I have him looking out of the window the whole way.`,
    quarry: `Amara: You asked me how you'd lose a funeral, love. I've drawn the map again, and it was the third left. The second left was a pond.`
  },
  blind_jiro: {
    sea: `Jiro: You said that the train wasn't a mistake, because I saw the sea. So I've taken it off my list of mistakes. I keep looking at the gap.`,
    year: `Jiro: You said that getting on that train was a mistake. I liked that you said so. I've put it on my list, in ink. Next to it I've put 'would do again.'`,
    told: `Jiro: You said that I could own up about the exam. It's in the log. Nobody has written back. I hadn't expected them to. I do check.`,
    thursday: `Jiro: You'd have let that boy straight in. I've been practicing. There was a knock last night, and I had the door open in four seconds. It was a pipe.`,
    checked: `Jiro: You'd have asked that boy what he thought of my map. I've left a mistake in today's figures. It's a small one. You don't have to look for it.`,
    map: `Jiro: I drew you a map to my bunk, and it's three steps out. I've moved a crate. I've corrected my copy, in case you'd like to bring yours.`
  },
  shirt_sela: {
    taste: `Sela: You said that I have good taste. I have been round the ship again, to use it. I do not like the chairs. I did not know that I could not like a chair.`,
    freckle: `Sela: You said that there is nothing wrong with me. I have found a second freckle. I was not looking for it. I had only gone to say good morning.`,
    like: `Sela: I went back to that steel door, where you asked me who was there. She was still there. She had paint on her chin. I let her keep it.`,
    name: `Sela: You told me to sew my name in that shirt. I have done my coat as well, and my blanket, and a spoon. The spoon was difficult.`,
    letter: `Sela: You asked me for the first letter of that name. I had not told it to anybody. I say good night to R now. I have decided on Ruth.`,
    only: `Sela: You said that it was only a shirt. I have spilled soup on it, and I was not sorry. I have spilled soup before. I was always sorry.`
  },
  tea_vess: {
    five: `Vess: I'm number five. Half milk, far too much sugar. You wrote it down for me. I've had it eleven times since, to be sure. It's still me.`,
    asked: `Vess: You asked me how I take my tea. I made it up. I've stuck to it, though, because it's on a form, in your writing. I think that I'm getting to like it.`,
    tomorrow: `Vess: You said that I needn't pick. Monday was milk. Tuesday was nothing. Wednesday was a mistake. I'm having a very good week.`,
    knew: `Vess: I closed that case, about the salt, because you said that he knew. I keep looking at the page. It says CLOSED. He'd have liked the stamp. I made a stamp.`,
    liked: `Vess: You said that he really did like salt in his tea. I tried it. I lasted one mouthful. He was very kind, or he was very odd. I've logged both.`,
    salt: `Vess: You drank salt tea for me. I watched your face, and your left eye went. So did his. I'd forgotten that, until I saw yours.`
  }
};
const hangWord = id => id.split("_")[0], hangWho = id => id.split("_")[1];
const HANG_WORDS = Object.fromEntries(Object.keys(HANG_BACK).map(id => [hangWord(id), id]));
// The flag of the answer at that place in the scene, as it's told now. The button of HANG_MORE has none: it's what came back.
function hangBackFlag(id, at) { const key = at < 3 && Object.keys(HANG_BACK[id] || {})[at + (hangoutAgain(id) ? 3 : 0)]; return key ? { flag: { [`said_${hangWord(id)}`]: key } } : {}; }
// Somebody who is wary of you says so first, and Amara stops saying "love". A broken promise is another matter: then nobody chats about a game.
const HANG_COLD = {
  lena: `I'm still cross. This is medical.`, elias: `We don't agree, you and I.`, mira: `I'm still angry. Different subject.`, tomas: `Commander. I'm not easy with you yet.`,
  amara: `Commander. This isn't me being nice.`, jiro: `I still don't agree with you. Separately.`, sela: `I have not decided about you.`, vess: `Logged: still cross with you. Next item.`
};
function hangLine(id, line) {
  const who = hangWho(id);
  return isWary(who) ? line.replace(/, love(?=[,.?])/g, "").replace(": ", `: ${HANG_COLD[who]} `) : line;
}
// These speak of the others, so they wait for a ship that has some.
const HANG_HEARD = new Set("ball.left drink.three drink.drain lies.swan kettle.whistle race.bolt swear.sleeve trolley.grab".split(" "));
function hangMaySay(word) {
  const who = hangWho(HANG_WORDS[word]);
  return state.promises[who] !== "broken" && !(nearlyAlone() && HANG_HEARD.has(`${word}.${state.flags[`said_${word}`]}`));
}
// `Lena: One. Two.` as a screen that isn't a conversation has it.
function hangQuoted(line) {
  const [, name, first, rest] = line.match(/^(\w+): (.+?[.?!])(?: (?=[A-Z])(.+))?$/);
  return `"${first.replace(/\.$/, ",")}" says ${name}.${rest ? ` "${rest}"` : ""}`;
}
// The rows of SMALL_ANSWERS. The supper before the last day (faction_split) is a conversation, so there they say it as it's written.
const HANG_ROWS = Object.fromEntries(Object.entries(HANG_BACK).map(([id, lines]) => [hangWord(id), {
  who: [hangWho(id)], at: ["corridor", "act2_spine_next", "course_open", "warmth_meal", "lull", "offshift_open", "reply_ready", "faction_split", "sun_payoff", "final_choice"], place: at => ["lull", "warmth_meal", "offshift_open", "faction_split", "final_choice"].includes(at) ? "last" : "", when: () => hangMaySay(hangWord(id)),
  lines: Object.defineProperties({}, Object.fromEntries(Object.entries(lines).map(([value, line]) => [value, { enumerable: true, get: () => state.scene === "faction_split" ? hangLine(id, line) : hangQuoted(hangLine(id, line)) }])))
}]));
// When an hour with them begins (laterHangSay): what you did the last time, if it hasn't been said. It goes where HANG_NOW would have.
function hangBackNext(who) { return Object.keys(HANG_WORDS).find(key => hangWho(HANG_WORDS[key]) === who && !smallList(state.flags.said_back).includes(key) && smallLine(key) && hangMaySay(key)); }
function hangBackTold(word) { state.flags.said_back = smallJoin([...smallList(state.flags.said_back), word]); }
function hangBackSay(who) {
  const word = hangBackNext(who);
  if (!word) return false;
  hangBackTold(word);
  state.flags.hang_now = [...flagList("hang_now"), `${who}.${word}`].join("-");
  return true;
}
function hangBackLine(word) { const id = HANG_WORDS[word], line = id && HANG_BACK[id][state.flags[`said_${word}`]]; return line ? hangLine(id, line) : ""; }

// The second thing that you do with them: [the first one, how it went, one more answer as in hangoutScene]. It's told the first way then: an
// hour that you've had in an earlier run isn't offered second (friendRows, src/free-time-again.js).
const HANG_MORE = {
  rounds_elias: ["wrestle", ["hands"], [`"Arm wrestle me for the last door."`, `He looks at the door, and then at you, and he rolls up one sleeve.\n\nElias: Put the other one behind your back.\n\nYou last a minute and a half, with the one hand.\n\nElias: That was honest. You can say good night to it.`, 7, 5, "You arm wrestled Elias again, for a door, and you only used one hand."]],
  ball_tomas: ["drink", ["one", "first"], [`"Has your bean drink had its week?"`, `It's in the left bucket. He has been keeping it cool.\n\nTomas: I thought that I'd have something worth saving, for once.\n\nYou have a mouthful each. It's a good deal worse. Neither of you can see the goal after that, so you call it a draw.`, 8, 3, "Tomas kept his bean drink in the goal. It hadn't got any better."]],
  noodles_jiro: ["cards", ["let"], [`"First to ten noodles. I won't let you win."`, `He cuts as fast as you've ever seen him do anything. He puts down his knife, and he counts yours.\n\nJiro: Eleven. I've got ten.\n\nHe counts them again. He isn't cross at all.\n\nJiro: That one goes in the book.`, 6, 6, "You beat Jiro at cutting noodles, and didn't let him win. It went in the book."]],
  trolley_lena: ["darts", ["poster", "dream"], [`Strap the man on the poster to your trolley.`, `You push him off, and he goes the whole way to the galley on his own, smiling. He gets there before she does.\n\nLena: Beaten by a man who's asleep.\n\nShe stands him up next to the bedpans. He doesn't do any of them.`, 8, 3, "You raced the man on the poster against Lena, and he won, asleep."]],
  drop_mira: ["kettle", ["hold"], [`Drop the screw that was left over.`, `You've had it in your pocket since the kettle. It goes straight down the middle.\n\nMira: That's the spare one.\n\nShe looks down the shaft for a while.\n\nMira: So that's what it was for.`, 7, 5, "You dropped the kettle's spare screw down the shaft, and it hit the middle. Mira says that's what it was for."]],
  lies_amara: ["song", ["log"], [`Answer as if you were reading the log.`, `You report one swan, and one elbow, left, and no parts ordered.\n\nAmara can't get her breath. She has to hold on to your sleeve.\n\nAmara: It was the swan. It was the swan, love. Oh, stop. How did you know that it was the left?`, 9, 3, "You answered Amara like the maintenance log, and she couldn't get her breath. It was the swan."]],
  swear_sela: ["race", ["let"], [`"I let you win. Pick one for me."`, `She reads down the list with one finger. She takes her time over it.\n\nSela: You are a centrifugal pump.\n\nShe watches, to see how you take it.\n\nSela: I feel much better about the ladder.`, 8, 4, "Sela called you a centrifugal pump, for letting her win on the ladder."]],
  tins_vess: ["run", ["with", "bet"], [`"Race you for it. Ninety meters."`, `She's gone before you've finished saying it. When you get to the far end, she's sitting on the deck with the tin open. It's peaches.\n\nVess: 1930. Winner's peaches.\n\nShe has left you exactly half.`, 8, 3, "You raced Vess for a tin with no label. She won, and it was peaches, and she left you half."]]
};
function hangMore(id) { const [word, values, answer] = HANG_MORE[id] || []; return word && !hangoutAgain(id) && values.includes(state.flags[`said_${word}`]) ? [answer] : []; }
