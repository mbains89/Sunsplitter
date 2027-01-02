// Sunsplitter — endings-retold.js
// SUN-ENDINGS-RETOLD-01: the parts of an ending that are the same in every run, in three wordings: for a first run, a second and a third (then the
// first again). Text only. An ending is mostly about your run, but whoever got the same one twice read its first words and its last ones again.
// All three must say the same things: a fact in one that isn't in the others is a mistake.

const endingTold = ways => ways[["2", "3"].indexOf(state.flags.round) + 1];

const ENDING_TOLD = {
  // The Living Ship
  living_open: [`You chose the people who were already breathing.`, `You chose the people who were already breathing.`, `You chose the people you could hear through the wall.`],
  living_warm: [`It's warm. You notice it when you come off watch. People have stopped wearing their coats to eat.`, `It's warm. Somebody has hung their washing up in the spine. Nobody has said a word about it.`,
    `It's warm. The frost has gone from the inside of the cabin doors. It left marks, and somebody has drawn round them.`],
  // The last order was the planet, and the ship can't be landed (courseLine, src/engine-endings.js): what became of the course, and of you.
  course_on: [`You set a course for the planet, but you won't land there.`, `You ordered the ship to the planet. She'll get there, and she won't land.`, `You pointed the ship at the planet. There won't be a landing.`],
  course_past: [`You'll go past it, and go on living aboard.`, `You'll see it go by, and this will still be where you live.`, `It'll go by outside the window, and you'll still be living here.`],
  // The Way Back: nothing here may say what they see.
  back_wait: [`It'll be twenty minutes before you can see it. You think about how you got here.`, `There are twenty minutes to go. You spend them on how you got here.`, `"Twenty minutes," somebody says. You've got that long to think about how you got here.`],
  back_open: [`You turned the ship around.`, `You gave the order to go back, and the ship turned.`, `There was a day when the ship stopped going away. That was your order.`],
  back_end: [`The bright edge gets thinner and thinner, and then it's gone. The dark comes up over the bottom of the window with all the stars going out behind it. It's very big. You had forgotten that.\n\n"There," somebody says.\n\nYou look.`,
    `The last of the bright edge goes, from one end to the other. Then there's only the dark, coming up over the bottom of the window, and the stars going out behind it. You had forgotten how big it is.\n\n"Well," somebody says. "There."\n\nYou look.`,
    `Nobody is talking now. The bright edge goes out, like a lamp that somebody has carried round a corner. What's left is dark, and it fills half of the window, and there are no stars in it.\n\nSomebody takes a breath, and holds it.\n\nYou look.`],
  // The Yellow Circle
  yellow_open: [`There's no sun out of the window, and there won't be one for a very long time. Nobody has asked you about it this week.`, `It's dark out of every window, and it'll be dark when you get up. People used to look out first thing. Most of them have stopped.`,
    `The nearest sun is a very long way behind you. There's one on the bread bin, though, and there are two on the way to the pump room.`],
  yellow_count: [`There are four hundred and thirty-one yellow circles on this ship. Twenty-three of them matter, and nobody aboard could tell you which. Sela couldn't. She has tried.`,
    `Somebody has counted the yellow circles. There are four hundred and thirty-one. Twenty-three of them matter, and whoever counted couldn't tell you which. Neither could Sela.`,
    `Sela used to know all twenty-three of the circles that matter. There are four hundred and thirty-one on this ship now, and she has to guess, like everybody else.`],
  yellow_evening: [`She goes round in the evenings with the lamp, to see who has been busy.`, `She still takes the lamp round in the evenings. She says that somebody ought to check the work.`, `In the evenings she takes the lamp round, to look at the new ones.`],
  yellow_living: [`When there was only power for the vault or the people, you gave it to the people. Nobody has ever told you that it was right. Most of them have thanked you for it, one at a time, when there was nobody else in the room.`,
    `There was only power for the vault or the people, and you gave it to the people. It doesn't come up at the table. They tell you in corridors, one at a time, and mostly what they say is thank you.`,
    `Once there was only power for the vault or the people, and you chose the people. Some of them still look the other way when they go past the vault door. They've all thanked you.`],
  yellow_hold: [`The course is still on the board, and there may be a planet at the end of it. People have started to ask how many circles you'd need to lose a planet.`,
    `The course is still on the board, and there may be a planet at the end of it. Somebody has put a yellow circle there, in case.`, `There's still a course on the board, and there may be a planet at the end of it. There's a tin of yellow put by, with PLANET written on the lid.`],
  yellow_endure: [`There's nowhere that you have to be. There's tomorrow, and there's a wall behind the pump room that hasn't got one yet.`, `You aren't going anywhere in particular. Somebody has asked to borrow the ladder tomorrow, and the rest of the yellow.`,
    `There isn't a plan for next week. There's half a tin of yellow left, and an argument about who gets it.`],
  yellow_door: [`Somebody has painted a yellow circle on your door. It's at about the height where you'd put your hand.`, `There's a yellow circle on your door that wasn't there this morning. It's still wet. You put your hand beside it, and it's just the right height.`,
    `You come back to your door, and there's a yellow circle on it. Nobody has said who did it. It's where your hand goes.`],
  // Landfall
  land_open: [`The Sunsplitter is down.`, `The Sunsplitter is on the ground, and she's leaning a little.`, `Nothing is moving under your feet. The Sunsplitter is down, and she won't be going up again.`],
  land_centre: [`She came down the center of the corridor, and the frame carried it. It won't carry anything again, and it doesn't have to.`, `She came straight down the middle of the corridor. The frame took all of it, and it's bent for good, and it doesn't matter now.`],
  land_stores: [`She came down the center of the corridor on stores you will miss. There is only one season here, and it is already winter.`, `You spent the stores to bring her down the middle of the corridor. It's winter here. It'll be winter next year, too.`],
  land_edge: [`She came in by the shallow edge, and the planet chose the ground.`, `She came in by the shallow edge. Nobody picked this place. It was where she stopped.`],
  land_basin: [`There is heat under the ice, and maybe water. The drill hasn't reached anything yet. Someone is always standing beside it.`, `There's heat under the ice, and there may be water. The drill is still on its way down. They take turns to stand beside it and listen.`],
  land_rock: [`The rock holds. It offers nothing else, and it never said it would. The ice has to be hauled.`, `You're on rock. It doesn't move, and that's all you can say for it. Every cup of water has to be dragged here as ice.`],
  land_wall: [`You can't go out without a suit. There's nothing to eat here that you didn't bring. Somebody has already started on a wall.`, `There's no air outside, and there's nothing to eat. Somebody is building a wall, and wants to know where you'd like the door.`,
    `You can't go out without a suit, and nothing grows out there. Everybody has fallen over at least once. Somebody has worked out where a wall could go, and drawn it for you on a plate.`],
  land_cradle: [`No sun is going to rise. You've stopped looking at the place where it would.`, `There isn't going to be a morning here. People have begun to say "good morning" all the same.`],
  land_list: [`Somebody has written TOMORROW at the top of the watch list, and under it they've put all of the names.`, `Tomorrow's list is up by the door. It hasn't got any jobs on it yet, only names. All of you are on it.`],
  // Fracture: still doing what you say, or not
  split_obeys: [`Everyone on this ship does what you say. They have stopped saying anything back.`, `When you come into a room, it goes quiet. Whatever you want is done before you've finished asking for it.`, `You never have to give an order twice. You can't remember when anybody last asked you why.`],
  split_open: [`There are two suppers now, and two sets of watches, and two names for most things.`, `People eat in two lots now, and they leave the galley by different doors.`, `There's a line down the middle of this ship. Nobody has painted it, and everybody knows where it is.`],
  split_obeys_end: [`You're still the Commander, and nobody argues. Nobody brings you anything, either: not the small faults, and not the bad news.\n\nThe ship can run like this. It isn't the same as holding together.`,
    `You're still the Commander. If there's something wrong with the ship, you find it out by looking.\n\nShe can run like this for years. Nobody would call it a crew.`, `You're still the Commander. At supper they wait for you to start.\n\nEverything gets done. You'd give a good deal to hear somebody slam a door.`],
  split_end: [`Nothing out there is trying to kill you. It has never had to.`, `You know how to mend most things on this ship. Nobody has shown you how to mend this.`, `You still say good night to all of them, on both sides. Some of them say it back.`],
  // Still Burning
  burn_mira: [`The ship holds. Mira has been over the figures, and she says that it shouldn't.`, `The ship's still going. Mira has three good reasons why it shouldn't be, and they're written down.`, `The ship creaks, and everybody stops, and then everybody goes on. Mira says to worry when it doesn't creak.`],
  burn_open: [`The ship holds. Nobody can tell you why.`, `The ship's still going. People have stopped asking you how.`, `The ship creaks, and everybody stops, and then everybody goes on with what they were doing.`],
  burn_future: [`They've begun to tell it to each other like a story about bad weather.`, `The ones who complained the most have begun to be proud of it.`, `They bring it up whenever somebody complains about anything else.`],
  burn_living: [`The galley is a good deal louder.`, `They've had to put out a second bench at supper.`, `You can hear them from the spine.`],
  burn_split: [`People have given up asking. Some of them think that it was both.`, `There's a bet on it, and the pot is mostly buttons.`, `Two people have told you, in private, that they know you were on theirs.`],
  burn_endure: [`There's a rota.`, `You're making good time.`, `Somebody has drawn the ship on the galley wall, with an arrow in front of it. The arrow goes off the edge.`],
  burn_end: [`When you walk down the corridor, people look up. Some of them say good morning. It isn't hope, exactly. Each of them would like to see what the others do next.`,
    `There's always a light on in the galley now, whatever the hour is, and somebody under it who ought to be asleep. They push a chair out for you with one foot, and go on talking.`,
    `Nobody has stopped being afraid. They've got busy, and some days it comes to the same thing. There's a kettle on, and somebody is calling down the corridor to ask who wants some.`],
  // The Long Dark
  dark_open: [`You keep them alive`, `Every morning you count heads. It has come to the same number for a good while now`, `Nobody died yesterday. It's the first thing you think of when you wake up`],
  dark_after: [`It has to be done again every morning.`, `Then you start on what it'll take to get the same number tomorrow.`, `Then you get up, and see about today.`],
  dark_end: [`You get up. There's a filter to change, and a rota to argue about, and somebody has used all the hot water.\n\nOne more day, then the next, then the next.`,
    `Somebody has mended the squeak in the galley door, and now everybody misses it.\n\nYou'll do tomorrow the way that you did today. Then you'll do the day after.`,
    `There's going to be a film on Thursday. Everybody has seen it.\n\nThat's as far ahead as anybody is looking. You'll get them to Thursday, and then you'll see.`],
  // The Quiet Ship, with more than one of them left
  quiet_both: [`There aren't enough of you left to run her, and there isn't enough left in the vault to run her for.`, `She needs more hands than you've got, and there's next to nothing left in the vault. You've been through the sums. They don't come out.`,
    `There's a job waiting in every part of the ship, and nobody to do it. There's hardly anybody left in the vault to do it for.`],
  quiet_few: [`There aren't enough of you left to run her.`, `She needs more hands than you've got. You've been through the rota every way there is.`, `There's a job waiting in every part of the ship, and nobody to do it.`],
  quiet_vault: [`There isn't enough left in the vault to run her for. Nobody says so. They've all seen the number.`, `The number outside the vault is too small now to begin anything with. People have stopped walking that way.`, `You could go on running her. There's nothing left in the vault to take anywhere, and everybody knows it.`],
  quiet_open: [`In the end you're all in the observation blister, with the blankets. The stars don't do anything. Nobody expects them to.`, `Nobody decided to meet in the observation blister. Somebody came up with a blanket, and then somebody else did, and now it's all of you.`,
    `You've all brought your blankets up to the observation blister. Somebody has turned the lights down, so that you can see the stars.`],
  quiet_fan: [`When the last fan stops, nobody mentions it. You all go on listening for a while.`, `The last fan slows down. You can all hear it. Then you can't.`, `The last fan stops. Somebody says good night, and then everybody does, one at a time.`],
  // What Remains: what its crew page says of somebody in every run (crewEpilogues, src/state.js)
  remains_rourke: [`He worked on the docks, and he knew the ship better than most; the others had to learn it without him.`, `He worked on the docks; there are doors aboard that only he knew how to open, and the others had to work them out.`,
    `He worked on the docks; the others kept finding out what he knew by needing it.`],
  remains_lena: [`and she knew to the month how long she had.`, `and she had told you how many months she had, because you ought to know.`, `with less time than the rest of you, and she knew it.`],
  remains_elias: [`and still counting the exits.`, `and he had just been round all the doors again.`, `and he still sat where he could see the door.`],
  remains_mira: [`what she rebuilt was still holding`, `what she rebuilt was still up, and she had been to look`, `what she rebuilt hadn't moved, and she had the figures`],
  remains_paste: [`He still eats the paste with everybody else, so that it's a meal.`, `He still won't let anybody eat the paste alone.`, `He still lays the table for it, when all there is to eat is paste.`],
  remains_soil: [`He still tastes the soil before he plants anything; nobody says a word.`, `He still puts a little of the soil on his tongue before he plants anything.`, `He still won't plant anything in soil that he hasn't tasted.`],
  remains_jiro: [`and the ship was where he said it was.`, `and he could tell you where the ship was without looking it up.`, `and he had worked out where the ship was twice that day, and got the same answer.`],
  remains_vess: [`and she still kept the list of everybody who was lost on Dawnbreak, in order.`, `and she could say the name of everybody who was lost on Dawnbreak, in order, without the list.`, `and her list of everybody who was lost on Dawnbreak had nobody left off it.`],
  remains_fuel: [`Getting her aboard used up fuel that the ship still misses.`, `It took fuel to get her aboard, and nobody has said that it wasn't worth it.`, `You burned fuel to fetch her that you'd meant for something else.`],
  remains_lamp: [`She and Elias kept a lamp on. She never found the form for it.`, `There was a lamp that she and Elias kept lit, and neither of them ever wrote down why.`, `She and Elias shared a lamp, and it was always on.`],
  remains_circles: [`She was given twenty-three circles to paint, and she had to find out for herself what they were for.`, `She was painting twenty-three circles because she was asked to, and the people who asked had never told her why.`, `Somebody gave her twenty-three circles to paint, and left her to find the reason.`],
  remains_blessing: [`She has written the blessing a new beginning, and now it says NOT THE LINE TO THE CHILDREN, down the side.`, `She has changed the first lines of the blessing, and down the side she has put NOT THE LINE TO THE CHILDREN.`,
    `The blessing begins her way now, and it says NOT THE LINE TO THE CHILDREN down the side.`],
  remains_hour_hers: [`The last private hour of the run was hers.`, `You spent the last free hour of the run with her.`, `When there was one free hour left, you gave it to her.`],
  remains_hour_his: [`The last private hour of the run was his.`, `You spent the last free hour of the run with him.`, `When there was one free hour left, you gave it to him.`],
  // Every ending
  worst_job: [`There was one job that nobody could do without getting hurt.`, `There was a job that was going to hurt whoever did it.`, `Somebody had to get hurt, once, or the ship would have been lost.`],
  supper_name: [`Somebody still says`, `Every night, somebody says`, `Nobody eats until somebody has said`]
};
// A part of an ending in this run's words. A part with two wordings goes back to its first in a third run.
function toldEnding(part) { const ways = ENDING_TOLD[part]; return endingTold(ways) || ways[0]; }

// The closing image. CLOSING_PARTNER, CLOSING_PARTNER_AGAIN, CLOSING_CLOSE and CLOSING_BACK are in engine-endings.js.
const CLOSING_PARTNER_THIRD = {
  lena: `Lena has stopped going back to her own cabin. Neither of you has mentioned it. There's a bag beside your bunk, packed, in case she's called in the night. Last night she took the socks out of it, and put them in your drawer.`,
  mira: `Mira has mended everything in your quarters, and now she has begun on the things that weren't broken. Your drawer shuts without a sound. "I'll run out soon," she says. "Then I'll just have to be here."`,
  tomas: `Tomas talks in his sleep, and it's all numbers. "Six," he says, and he puts an arm over you. In the morning you tell him that you came to six. Amara says that she has only ever been a four.`,
  amara: `Amara warms her feet on you. She says that it's what you're for. In the morning there's soil in the bed, and she looks at it, and then at you. "Something might come up, love," she says.`,
  sela: `Sela says the names at night, lying down, with her eyes shut. She used to stop at the last of the dead. Now she goes on, and the living come after them, and yours is last. Then she sleeps.`,
  vess: `Vess has been moving in one thing at a time, so that it wouldn't count. There's a mug, and a blanket, and six years of logs in a box. "It's only until I find somewhere," she says. She has stopped looking.`
};
const CLOSING_CLOSE_AGAIN = {
  lena: `Lena has put a second stool in the medbay, beside hers. There's a card on it that says PATIENTS ONLY. You sit down on it. "What's wrong with you?" she says, without looking up. "Nothing," you say. "Good," says Lena, and she goes on writing.`,
  elias: `Elias puts a page under your door every night. It's the day's log, with the dull parts taken out, and there's a line at the bottom for you to sign. You've found out that it doesn't need signing. He likes to know that you've read it.`,
  mira: `Mira talks to you while she works now. It's mostly about valves. If you stay long enough, she says "Hold this," and gives you something. It has never yet been anything that needed holding.`,
  tomas: `Tomas asks you to taste things. You've told him that you can't tell the difference. "I know," he says, and he holds out the spoon.`,
  amara: `Amara has named a bean plant after you. It isn't the best one. "It's stubborn," she says, "and it leans." She stops to look at it every time she goes by.`,
  jiro: `Jiro has started asking you to check his sums. There was never anything wrong with them. Yesterday there was, a small thing, in the third line. He watched you until you found it.`,
  sela: `Sela has given you a brush. It is a small one, and it was hers. She has not told you what it is for. She has told you to keep it dry.`,
  vess: `Vess tells you things over the channel that aren't reports: what she had for breakfast, and who's singing. When you answer, she says "Copy," and you can hear that she's smiling.`
};
const CLOSING_BACK_AGAIN = {
  lena: `Lena has two fingers on your wrist. "One of us ought to have a normal pulse," she says, "and it isn't me." She counts for a while. "It isn't you, either."`,
  elias: `Elias has been standing at the back, where he can see everybody. Now he comes round and stands beside you, where he can see the window.`,
  mira: `Mira has brought a wrench. You look at it. "I wanted something to hold," she says. Then she gives it to somebody else, and takes your hand.`,
  tomas: `Tomas has laid the table. Nobody is going to sit down at it for an hour yet. "It's so that there's something to come back to," he tells you. He has got hold of the back of your jacket.`,
  amara: `Amara is humming, and she doesn't know that she is. You lean against her, and she stops. "Don't mind me, love," she says. "I'm only frightened."`,
  jiro: `Jiro has given somebody else the plot to hold. He hadn't let go of it since the turn. "If it's wrong now, it's only wrong," he says. He moves up, so that you can see too.`,
  sela: `There is yellow paint on two of Sela's fingers, and now there is some on your sleeve. She has left the lamp behind. "I would like to see this one without it," she says.`,
  vess: `Vess has her log open on her knee. She has written down the time, and she has left the next line empty. "You do it," she says, and she gives you the pencil.`
};
const WINTER_CLOSING_AGAIN = {
  lena: `Lena does her rounds in her socks now. She comes to you last, and she sits down to write you up, and she's asleep before the end of the line. It says: "Commander. Well."`,
  elias: `Elias has taken the lock off your door. He shows it to you, on the palm of his hand. "There isn't anybody out there," he says. He sounds surprised every time. He asks if he can keep it.`,
  mira: `Mira has moved her bed up against the outside wall, to listen. "It doesn't make any noise," she tells you. "It's only a wall. I've never had only a wall." She moves over, so that you can hear it too.`,
  tomas: `Tomas has started a new loading sheet. One side is what you've got, and the other is what you'll want. He reads it out to you while he stirs. Halfway down it says: a proper chair, for the Commander.`,
  amara: `Amara has you hold the cup while she counts seeds into it. "That's next year," she says. She folds your hands round it, and she keeps hers there. "Don't you drop that, love."`,
  jiro: `Jiro has begun a map. It has the ship in the middle, and nothing round it. Every night he goes out as far as the lamp reaches, and comes in, and adds a little. Tonight he has put in the place where you like to stand.`,
  sela: `Sela has made one rule for the lamp here. Whoever comes in last brings it to whoever is on watch. Tonight you are on watch, and she was last in. She has not gone to bed.`,
  vess: `Vess has stopped wearing the headset. It's on its hook, with the cord wound up. "If anybody wants me, they can come and get me," she says. She has sat down very close to you to say it.`
};
const OPINION_AFTER_AGAIN = {
  lena: `Lena sees you at the end of her rounds, and she leaves the door open while she does it.`,
  elias: `When you give Elias an order, he asks you to repeat it. He heard it the first time.`,
  mira: `When you come into the workshop, Mira finds something to do under the floor.`,
  tomas: `Tomas calls you Commander. He's the only one who means it that way.`,
  amara: `Amara stops singing when you come in. She waits until you've gone.`,
  jiro: `Jiro answers what you ask him, and not a word more.`,
  sela: `Sela steps aside for you in the corridor. She does it a long way off.`,
  vess: `Vess leaves one chair between you on watch. She puts her logs on it.`
};
