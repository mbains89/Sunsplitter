// Sunsplitter — scenes-123.js
// SUN-REBUILD-SHIP-01 (L-073): evenings in the rooms that were opened, and two more ways to end the last supper.
// Strict scene shape only: text | choices | onEnter | image

// ═══ SCENE GROUP DECLARATION ═════════════════════════════════════
// SCENE_IDS: baths_evening, baths_hour, cinema_evening
// SUN-BATHS-ROMANCE-01: a partner has an evening on her own page, and a talk first (src/hangouts-baths.js). baths_hour comes after either.
// SPINE: offered by eveningOffers (src/scenes-16.js) at either corridor stop, once each; they go back to act3_spine_next, baths_hour by way of lives_back.
//   A run with either room isn't offered warmth_laughter, whose picture warmth_music also shows.
//   roomsSupperChoices gives faction_split an answer from the big kitchen, and one from the cinema if the film hasn't been seen.
// PRECONDITIONS: the room was opened; baths_hour needs a partner by landfallPartners: a romance, living, no broken promise.
// STATE WRITES: baths_night (the partner's key, or "all" | "alone"), cinema_end ("rows" | "light" | "stopped"), rooms_supper
//   ("table" | "film") with reckon, as the other answers there write it; declared effects and affinity; one private memory.
// DEATH EXPOSURE: none.
// DEAD SPEECH/APPEARANCE: baths_hour redirects unless the partner is living and aboard. Everybody else is gated by isAlive.
// CONSENT: everyone aboard is an adult, and every hour is asked for or agreed to on the page. Not a reward for a choice.
// IMAGE: REUSE the partner's own shower plate. shower_amara.jpg and shower_vess.jpg are shown here for the first time.
//   baths_evening REUSE room_baths.jpg (Manraj, 2027-01-01), cinema_evening room_cinema.jpg, or time_pass.jpg without Sela (people-free).
// CHRONOLOGY: VC-07 to VC-11, any evening after the vault.
// ═════════════════════════════════════════════════════════════════

const BATHS_NIGHTS = {
  lena: `Lena is under the end shower with her forehead on the tiles, and the water as hot as it goes. She has been there for some time. She's pink all the way down her back.

"I'm not crying," she says, without turning round. "I'm rinsing. It's a different procedure." She puts one arm out behind her, and finds your shirt, and brings you in under the water by the front of it.

She gets it off you as fast as she would in an emergency, and after that she isn't fast at all. She has got soap. She does your shoulders, and your chest, and then she goes down on her knees on the tiles and goes on from there, with the water running off her eyelashes, looking up. Her mouth is hotter than the shower. You have to put a hand on the wall. When you tell her how close you are, she stops, and stands up, and says that it's your turn now, and she'd like you to be thorough.

You're thorough. She has one foot up on the pipe and both her hands in your hair. She gives you directions, and they get shorter, and then there's only one, and it's "There." She says it loudly enough to bring an echo off the beach.

You have to hold her up until her knees remember what they're for. She has left the marks of her teeth in your shoulder. She has a look at them, when she can, with some interest.

"That'll bruise," says Lena. "I'll want to see it on Thursday."`,
  mira: `Mira is standing under the third shower from the end with one hand in her hair, and her eyes shut, and nothing on at all.

"I have done the pressure on this one," she says. She knew it was you by your boots. "Not the others. I did not tell anybody. It is four times what it ought to be." She opens her eyes. "Stand here. No. Here."

It's like being leaned on by a warm wall. You can't hear anything, and you can hardly see her, and she puts your hands where she wants them, one and then the other, the way she'd set two clamps. She has got muscles in her back that you could strike a match on. She turns round and puts both palms flat on the tiles, and looks at you over her shoulder with the water breaking on her neck. "I have checked the wall," says Mira.

The wall holds. She's quiet to begin with, and then she isn't. She says your name, and she says a word that isn't in any of the manuals. She pushes back against you, hard, in time, like somebody driving in a post, and when she goes she goes all at once, with her cheek against the tiles, and laughs out loud, and slaps the wall twice with her hand.

Afterward you both sit on the floor under it with your legs out. She holds up her fingers and looks at them. They've gone wrinkled, and there isn't any oil left in them, anywhere.

"I do not recognize these," she says. She puts them on your face, to see if they still work.`,
  amara: `Amara can't swim. She tells you so from the shallow end, in the dark, up to her waist, with her arms held out over the top of the water as if it might go off.

"I grew up by the sea," she says. "You don't get in it. It's full of fishermen." So you show her how to float. You put one hand under her back and the other under her knees, and she lies there as stiff as a door, with her eyes screwed shut. Then, a bit at a time, she lets go of it all. Her hair comes out round her like something growing. She's got freckles in places that you'd forgotten to look.

"Oh, that's lovely," says Amara. "Don't you dare let go of me." After a moment she says, "You can move that hand, though, love."

You move it. She doesn't open her eyes. She floats there with her knees coming slowly apart, and tells the ceiling exactly how it's going, and there are little waves running off her to both sides of the bath, quicker and quicker. She does go under, at the end. She comes up roaring, with her arms round your neck.

You finish it under the showers, where there's a floor. She has you up against the pipes, with her wet red hair in both your mouths, and she's as strong as a horse, and she isn't a bit sorry for you.

"Well, that's swimming," says Amara, when she can. She wipes her eyes. "I don't know what they all made such a fuss about."`,
  sela: `Sela has put her lamp down at the foot of the painted beach. It lights up the sand, and one end of the sea.

"I have been trying to find where the sun is," she says. "It must be behind the person who took the photograph." She thinks about that. She unties her shift, and it goes down round her feet, and she steps out of it and stands with her back to the wall, so that the painted water comes up to her hips. "Now it is behind you," she says. "You may come here. Bring it with you."

She washes you first, under the shower, with both hands, and she's as careful over it as she is with her brushes. She asks you what each part would like. She waits for the answer. When you ask her the same thing she tells you, in whole sentences, and she doesn't drop her eyes. She wants your mouth, and then she wants the rest of you, and she'd like to be on top of you, please, on the tiles, where she can see the sea.

So that's where you are, on a heap of towels, with the water still running over your feet. She moves as if she's listening to something. She keeps your hand spread out flat between her breasts, so that you can feel it coming, and you do, before she does. She isn't quiet about it. She tells the whole room.

She lies along you until you've both stopped shaking. Then she wets one finger, and draws a circle on your chest.

"That was where it was," says Sela.`,
  vess: `All of the showers are on, all eleven of them, and Vess is standing in the middle in the steam with her arms a little way out from her body.

"I had one," she says, when you're close enough to hear. "On Dawnbreak. It ran for forty seconds. I used to count." She has got her head back, and her hair's stuck to her all the way down like a coat of white paint. "This one doesn't stop. I keep waiting for it to stop. How long do you get?"

"As long as you like," you tell her.

There's the usual half beat. Then she takes hold of you by the wrist and pulls you in under it with her, in all your clothes. She undresses you as though she were reading the instructions, and when she has got to the end of them she puts her arms round you, and holds on, with the whole length of her against you, very warm, and slippery, and not in any hurry at all. She says, "Confirmed," into your neck. She hasn't been asked anything.

She'd like to be picked up. There has never been anybody to do it, she tells you, and she has often wondered. So you do it, with her back against the warm pipes and her legs round you, and she puts her mouth on yours to begin with, and then she needs it for breathing. She keeps her eyes open. She counts under her breath, from habit, and she gets as far as a hundred and nine. Then she loses count. You can see it happen. Her whole face goes.

It's a good while before she'll be put down.

"Again," says Vess. Then, in case that wasn't clear: "Not the counting."`,
  amara_tomas: `You can hear them before you've got the door open. Amara is teaching Tomas to dive.

He's standing on the side with nothing on, and his hands together over his head, like somebody's idea of a saint. "I've done a great many baptisms," he's saying. "I always stayed at this end." Amara is in the water up to her neck. She sees you, and she grins, and she puts a finger to her lips. Then she gets him by the ankle.

By the time you've got your boots off he has come up, and he's wearing her round his neck. After that it's all three of you, and it's hard to say who is being held up by whom. You have her between you, with her back against his chest and her legs round you, and the water slopping up over the side. He's got his mouth on her shoulder and his eyes on yours. She reaches back for him with one hand, and she's got the other one on you, and she says, "Slowly, the pair of you, I'm not going anywhere," and then almost at once she says that they can stop being slow.

It moves to the showers, and then it moves to the towels. Everybody gets their turn at being in the middle. It's a very friendly sort of muddle, and it makes a good deal of noise, and for as long as it lasts there isn't anything else the matter in the world.

Later on, you all lie in a row and look at the painted sea.

"I'd have had it out a bit further," says Tomas.

"That's the tide, love," says Amara.`
};
const BATHS_PLATES = { lena: "images/shower_lena.jpg", mira: "images/shower_mira.jpg", amara: "images/shower_amara.jpg", sela: "images/shower_sela.jpg", vess: "images/shower_vess.jpg", amara_tomas: "images/romance_amara_tomas.jpg" };
const bathsPartners = () => landfallPartners().filter(who => BATHS_NIGHTS[who]);
const bathsWith = () => state.flags.bath_with || state.flags.baths_night; // whose private hour it is

// Read by eveningOffers, once each.
function roomsEvenings() {
  const f = state.flags, opts = [];
  if (!roomsOn()) return opts;
  // SUN-BATHS-ROMANCE-01, src/hangouts-baths.js: while a partner has it on her page, that stands in for the light.
  if (roomFixed("baths") && !f.baths_night && visibleLivingCrewCount() > 0 && !bathsOnAPage() && !(bathsVisits() && spineQuiet(state.crisisPath == null ? SPINE_HOURS : SPINE_HOURS_ALL))) opts.push({ text: "Go in to the baths. There's a light on, and it wasn't on when you went by before.", next: "baths_evening" });
  if (cinemaDue()) opts.push({ text: "Go to the cinema. Somebody has chalked TONIGHT on the door.", next: "cinema_evening" });
  return opts;
}
function cinemaDue() { return roomsOn() && roomFixed("cinema") && !state.flags.cinema_end && LIVING_CREW_KEYS.filter(isAlive).length >= 2; }

// Read by faction_split.
function roomsSupperChoices() {
  const opts = [];
  if (!roomsOn()) return opts;
  if (roomFixed("kitchen")) opts.push({ text: "Everybody to the long table, with a place for each of the dead.", next: "sun_payoff", effects: { supplies: -3, cohesion: 7 }, requires: { supplies: { min: 3 } }, flag: { reckon: "memory", said_room: "open", rooms_supper: "table" }, lean: { living: 1 },
    reply: [`It takes some time to carry it all down there. There's hot bread, and there are more places than there are people. Nobody says who the extra ones are for. They sit down round them, with a gap here and a gap there, and somebody puts bread on those plates as well.`,
      `You never do find out who sat on which side. It's a long table.`, ...reckonNames()] });
  if (cinemaDue()) opts.push(supperFilmOrder({ text: "Show them the film. Then tell them the rest.", next: "reckon_truth", effects: { cohesion: 5 }, flag: { reckon: "truth", rooms_supper: "film", cinema_end: "stopped" }, lean: { living: 1 },
    reply: [`They've all got their feet up when the last can runs out. She's in the boat, in the dark, with one oar. Then the screen goes white, and there's only the noise of the end of the film going round.`,
      `You stand up in the light. "That's all we've got," you say. "Nobody knows how it ends." Then you tell them the rest of it. It takes them a moment to see that you've stopped talking about the film.`] })); // SUN-LAST-SUPPER-01
  return opts;
}

registerScenes({

  // PRE: the baths open, either corridor stop | WRITES: baths_night by choice; declared cohesion | DEATH: none
  // IMAGE: REUSE images/room_baths.jpg (people-free)
  baths_evening: {
    image: "images/room_baths.jpg",
    onEnter: () => { if (state.flags.baths_night) return "act3_spine_next"; },
    text: () => {
      const f = state.flags;
      let t = f.room_baths === "reserve" ? `The key isn't on its hook. The lock's hanging open, very neatly, with a towel folded over it. You gave an order about this door. You stand outside it for a moment, and try to remember what it was for.\n\n` : ``;
      t += `Somebody has turned down the lamps, and the light comes up off the water and goes about on the ceiling. ${f.custody_answer === "steam" ? `There's a third as much of it as there was. You boiled off the rest. There's a line all the way round the tiles, a long way up, to show where it used to come to. The showers are still hot, and there's steam going along the wall as far as the beach.` : f.custody_answer === "bath" ? `It's still warm from the vault. There's a mist lying on it, about as deep as a hand.` : f.breath_answer === "bath" ? `It has been clean again for a week. There's a drawing of a crab on the tiles that nobody will let anybody wash off.` : `It's cold, in the deep end. The showers aren't. Someone has left a few of them running, and there's steam coming along the wall as far as the beach.`}

There's one set of wet footprints going in, and there are none coming out.`;
      return t;
    },
    get choices() {
      const opts = bathsPartners().filter(who => !state.flags[`bath_${who}`]).map(who => ({ text: `Go in to ${suiteName(who)}, and lock the door.`, next: "baths_hour", tag: "private", effects: { cohesion: 1 }, flag: { baths_night: who, bath_with: who } }));
      if (!nearlyAlone()) opts.push({ text: opts.length ? "Knock on some doors on your way. Everybody who's still up." : "It's nobody's birthday. Knock on some doors anyway.", next: "act3_spine_next", effects: { cohesion: 5 }, flag: { baths_night: "all" },
        reply: [`They come down in blankets, saying that they were asleep. Within ten minutes there's a race. Within twenty there's a dispute about the race, and a committee.`,
          isAlive("elias") ? `It's settled by Elias, who wins the next one by a length and a half, and won't discuss it.` : `It's settled by having another one.`] });
      opts.push({ text: nearlyAlone() ? "Leave them to it. Come back later, and have one length to yourself, in the dark." : "Send them to bed. Have one length to yourself, in the dark.", next: "act3_spine_next", effects: { integrity: 1, supplies: 1 }, flag: { baths_night: "alone" },
        reply: [`You do one length, and then you do another one. With your ears under the water you can hear the whole ship: the fans, and the pumps, and somebody's boots a long way off. From in here it sounds like something that's asleep, and not like something that's broken.`] });
      return opts;
    }
  },

  // PRE: baths_evening with a living partner whose promise is not broken | WRITES: one private memory | DEATH: none
  // IMAGE: REUSE the partner's shower plate, gated by PLATE_FACES
  baths_hour: {
    get image() { return bathsPartners().includes(bathsWith()) ? BATHS_PLATES[bathsWith()] : "images/custody_onset.jpg"; },
    onEnter: () => {
      const who = bathsWith();
      if (!bathsPartners().includes(who)) return "lives_back";
      remember(`Spent a night with ${suiteName(who)} in the baths, with the showers running.`);
    },
    text: () => bathsPartners().includes(bathsWith()) ? BATHS_NIGHTS[bathsWith()] : `The showers have been turned off. The water has gone flat again.`,
    get choices() { return [
      { text: "Turn the showers off, one at a time.", next: "lives_back",
        get reply() { return [visibleLivingCrewCount() <= (bathsWith() === "amara_tomas" ? 2 : 1) ? `When the last one stops you can hear it: there's nobody outside, waiting for a turn. You stay where you are until the drains have finished.`
          : `When the last one stops you can hear it: there's somebody outside, waiting for a turn, and whistling so that you'll know.`]; } },
      { text: "Leave them running a bit longer.", next: "lives_back",
        reply: [`It's an unforgivable waste of hot water. In the morning it's on the board, in Commander's hours, under MAINTENANCE.`] },
      ...leadOffer("baths_hour")
    ]; }
  },

  // PRE: the cinema open, two living or more | WRITES: cinema_end by choice; declared cohesion | DEATH: none
  // IMAGE: images/room_cinema.jpg (people-free)
  cinema_evening: {
    get image() { return isAlive("sela") ? "images/room_cinema.jpg" : "images/time_pass.jpg"; }, // the picture has her circle on the screen
    onEnter: () => { if (!cinemaDue()) return "act3_spine_next"; },
    text: () => {
      let t = `${state.flags.room_cinema === "fridays" ? `It's Friday, and everybody has come to see the ship's one film again. The last can of it is still missing, and tonight somebody says that it's time they had an ending.` : `Everybody has come to see the ship's one film. The last can of it is missing, and nobody has told them.`}

It's about a woman who lives in a lighthouse. Her father kept the light, and he's dead, and she hasn't told anyone. She does his voice on the radio. There's a man on a fishing boat who talks to her every night, and thinks that he's talking to the father. He has begun to say things about the daughter.

Then there's a storm. The lamp goes out, and she can hear the boat. She gets into her own little one with a lantern and one oar, and the screen goes white.`;
      const says = [];
      if (isAlive("mira")) says.push(`"She should mend the lamp," says Mira. "It's only the wick. I could see it from here."`);
      if (isAlive("tomas")) says.push(`"He knew," says Tomas. "He'd known since the second can. Nobody's father says 'cheerio.'"`);
      if (isAlive("lena")) says.push(`"They both drown," says Lena. She blows her nose. "I'm not upset. I'm telling you what happens."`);
      if (isAlive("vess")) says.push(`"She did all the voices," says Vess. She hasn't taken her eyes off the screen. "I didn't know that other people did that."`);
      if (isAlive("elias")) says.push(`"No life jacket," says Elias.`);
      if (isAlive("amara")) says.push(`"She'll get there," says Amara. "Of course she will. They wouldn't have given her a name otherwise."`);
      if (isAlive("sela")) says.push(`"I do not think that the last can was lost," says Sela. "I think that somebody could not bear it, and took it home."`);
      if (isAlive("jiro")) says.push(`"With one oar she'd go in a circle," says Jiro. "About forty meters across." Everybody looks at him. "Unless there was a current," he says.`);
      if (says.length) t += `\n\n${says.slice(0, 3).join("\n\n")}`;
      t += `\n\nThen they all turn round in their seats and look at you. How does it end?`;
      return t;
    },
    choices: [
      { text: "\"She gets there. He'd never put his light out.\"", next: "act3_spine_next", effects: { cohesion: 5 }, flag: { cinema_end: "rows" }, lean: { living: 1 },
        reply: [`There's a silence, and then there's a kind of a sigh, all along the row. "What does he say?" somebody asks you. You have to make up the whole of it. It takes until two in the morning. She takes over the fishing.`] },
      { text: "\"She goes back up, and burns the furniture for a light.\"", next: "act3_spine_next", effects: { cohesion: 4 }, flag: { cinema_end: "light" }, lean: { future: 1 },
        reply: [`They think about that. "And he gets in," says somebody, "and he never finds out who it was." "He finds out," says somebody else. They're still at it when you leave. You can hear them in the corridor, burning the furniture, one chair at a time.`] },
      { text: "Turn up the lights. Tell them that it stops there.", next: "act3_spine_next", effects: { cohesion: 3 }, flag: { cinema_end: "stopped" },
        reply: [`They file out without talking. In the morning somebody has drawn a very small boat on the wall by the galley, with a lantern in it. By the evening it has moved about an inch.`] }
    ]
  }

});
