# Audio

Locks: L-063, and L-090 for the voices. Code: `src/audio.js`. Check: `scripts/sun-playerflow-audio-checks.mjs`.

Every sound but the spoken lines is made in the browser with Web Audio while the game runs. There are no audio files for them, so there is nothing to download, license or credit.

## Ambient beds

One bed per place. Each scene names its bed in `SOUND_SCENE_BEDS`. One that is in no table yet goes by its heading in `SCENE_HEADS` (`soundBedOf`, `soundMusicOf`): the place gives the bed, "Emergency" the strain cue, a row in `PRIVATE_HOURS` the close cue, and `date_<who>` that partner's tune. So a new scene needs nothing here, and a row of its own only where the heading is wrong. Go by where its words happen, not by its picture. In free time the bed also says which room on the ship the scene's door is in (`shipDoorPlace` in `src/ship-people.js`), so a wrong bed puts somebody in the wrong room.

| Bed | Where | What you hear |
|---|---|---|
| medbay | Medical bay, medical line | Vent air, a transformer, one monitor still counting |
| corridor | The spine, the hub, most crew talk | A deep idle, long air, the knock in the hull |
| bridge | Bridge, observation, navigation, relay | Screens, a few status tones, a lot of quiet |
| garden | Hydroponics | Pumps, warm lamps, water |
| vault | The embryo vault | A slow compressor, a hiss, a cold chord |
| engine | Drive, Deck 4, breaches | A turning pulse, pressure letting go |
| berths | Quarters | Small rooms, the ship through a wall |
| outside | Tether, hull, landing, and every screen outside a run | The hull from outside, no air |
| suit | Out on a line, at a valve, in a cabin with no air | Your own breath, a small fan, the hull through your gloves |
| derelict | Dawnbreak, the barge, the hospital lighter, the customs post | No idle under the floor. Frost ticking, a hollow draft, something loose |
| adrift | The hour without weight, and any hour with the drive shut down | The hum is gone. Soft bumps, small things turning over |
| galley | Meals, cards, the common table | The warm room: a heater with something loose in it, a cold cupboard, a tap |
| duct | Inside the air ducts and trunks | Tin that gives under a knee, a fan a long way down |
| counter | The ship's shop, the diner | Neon, a cooler, a motor with nothing to do |
| baths | The ship's swimming bath | Tiles, water slapping the side, one shower that hasn't been turned off properly |
| cinema | The film | Curtains, and a projector behind the wall |
| relay | Radio scenes and voices from outside | Hiss, a carrier that comes and goes, fragments that spell nothing |

A Commander's past can move one of its own scenes to another place (`SOUND_PAST_BEDS`): the strike turns the pumps off, and the bus driver opens a window at each end.

Fifteen emergency scenes add a far-off two-note alarm, which stops insisting after half a minute. When hull integrity is 30 or less, every bed aboard this ship also rattles, whistles and complains, and at 15 or less it does so louder.

**From one scene to the next (phone).** The answer to an order is read on the old picture, and the old room, its music and its alarm go on until it has been read. Then the new ones come in.

**Looking into a room, in free time.** You hear the room (`soundRoomBed`), and the corridor again when you come out. A room that is still shut has the derelict bed: nothing runs in there. "Open it" puts the lamp on.

**After a death.** Once the loss cue has begun, the small sounds of the ship stop: no drip, no tick, no monitor, only the hum and the air, and quieter. It lasts for the scene of the death and the two after it, and in those nobody plays anything: no company, date, play or far cue. An emergency and a private hour still have their music. Coming back from a saved run ends it.

## Music

The cues share one figure (A, D, E).

| Cue | When |
|---|---|
| theme | Title, intro, gallery, the memory board until the first night is shown; and every ending with its What Remains, where each has a place and a player of its own (below) |
| close | Private hours, while the partner is alive and aboard. Tempo, pitch and lead instrument depend on who it is |
| date | The same tune as close, 3 dB quieter: a date, an hour in the baths, the first time the two of you stand too near |
| company | The crew in one room with nothing on fire, while at least three of them are left. Through a small speaker in `warmth_music` |
| far | Stopped beside something that is not the ship, or looking a very long way. On the memory board, once the first night has been shown. In the cinema it is the film's own music, through a small speaker |
| past | Only in a run where the Commander was given a past: the early event, Elias and his file, the late scene. A judge has a bell, a strike leader a squeezebox, a captain a swell with a knock in it, and the bus driver an engine ticking over |
| play | A puzzle, a joke or a small mystery, with nobody in danger from it: the small games, the cat |
| strain | An order is wanted and every answer costs somebody, or people are out there doing it now. Every emergency that is shown on the ship (`SHIP_ALARMS`) has it. Never on the result. It has three steps (`SOUND_HEAT`): slow and bare when the trouble starts, then as it has always been, then quick and without a rest. It climbs from scene to scene without starting again. When it's over the pulse slows down, five beats, and stops, whoever lived |
| loss | Once, after a scene in which someone dies, when its last paragraph is on screen |

**The endings.** The same tune at the same pace, and as loud, to within 2 dB (the check measures it). What differs is where you hear it and who plays it, and neither says that one ending is better:

| Ending | Where | Who plays |
|---|---|---|
| The Yellow Circle | the corridor | the worn piano, by itself |
| Landfall | outside | the piano, and a glass note that comes back off the ice |
| The Living Ship | the galley | the string from the card table |
| The Quiet Ship | adrift: the hum has gone | the glass |
| Still Burning | the engine | a squeezebox |
| Fracture | the vault | the piano at one end and the string at the other, in turns |
| The Long Dark | the berths | somebody humming |
| The Way Back | the bridge | glass and piano together, the two that play it on the title |

A scene is in one music table at most (`SOUND_CLOSE_SCENES`, `SOUND_COMPANY_SCENES`, `SOUND_DATE_SCENES`, `SOUND_FAR_SCENES`, `SOUND_PAST_SCENES`, `SOUND_PLAY_SCENES`, `SOUND_STRAIN_SCENES`). Most scenes are in none. A scene with the close cue needs a row in `PRIVATE_HOURS`, which is where its partner is read from.

## Named sounds

`SOUND_TOUCHES` pairs a few words of story text with one short sound: a knock, a radio clicking on, the drive winding down. The sound waits until those words are on the screen and there has been time to read as far as them. It plays once, not on a resume, and one at a time. When the page is turned first, it's heard then or not at all. Words that a run does not print make no sound, and the words may be in a reply.

If you edit a line that carries one, the check names it. Update the words in `SOUND_TOUCHES`, or drop the row. Use words with no `${...}` inside them, and none of the quotation marks or "says Vess" of a spoken line, because a conversation is printed without them. A scene told two or three ways (`src/tellings-*.js`) needs a row for each telling that names a sound.

**The handle.** Where you pull something yourself (`HOLDS` in `src/hold-it.js`), it clicks for each 24 pixels that the thumb moves it, and knocks when a line of it is done: a rope, a wheel, a flap, and water under your hands at the leak.

## Rules

- Every ending gets the same tune, as fast and as loud as the others. Sound never grades a run.
- No sound tells the player something before the text does: the loss cue waits for the last paragraph, a named sound waits for its words, and the strain cue does not depend on who will live.
- The dead are not scored as present: an empty room gets its bed and no music, and two survivors do not get the company tune.
- Nothing about sound enters run state, a save or an export. It has its own random numbers, so seeded runs do not move.

## The setting

Sound: on, low or off, on the title and in the in-run Menu, kept in `sunsplitter_sound_v1`. On is the default. Browsers allow sound only after a tap or a key, so the title is silent until then. While it is off, no audio is created. A hidden tab stops the audio clock. On an iPhone the silent switch is respected where Safari allows it.

After a call or another app, Safari can come back saying that sound is running while its clock stands still, or never answer when it's asked to go on. So the player stops and starts the clock when you come back, and watches it after that: two seconds without moving, and it's stopped and started again; four, and the next tap makes a new one.

## Voices

Lock: L-090. Code: `src/voices.js`. Check: `scripts/sun-playerflow-voices-checks.mjs`.

A few chosen lines are spoken: the ship's and the eight crew's. They are recordings made with ElevenLabs, from voices designed for this game out of a written description; no real person's voice was copied. The setting says that they are AI voices. Rourke and the Commander never speak, and the private hours have no voices.

A line has one row in `VOICE_LINES`: who speaks, the name of the file in `voices/`, and the words as the page prints them, without the quotation marks. Where the narrator breaks in ("Good," Lena says. "Don't touch anything."), the line goes on as the next entry in the row. Until there is a row, the setting is hidden and nothing is spoken.

- The words are on the screen before the voice. A line is spoken only if all of it is there, so nobody speaks who isn't in the scene.
- A line waits until there has been time to read as far as it. The next one waits for the one before, and for the reading in between.
- Three lines a screen at most. In the scenes that go round the table (`VOICE_WHOLE_SCENES`) everybody speaks.
- Not on a resume. Moving on cuts a line short. The room and the music drop while somebody speaks.
- A recording is fetched when its words are on the screen. One that is missing, or more than five seconds late, is left out.

Voices: on or off, on the title and in the Menu, kept in `sunsplitter_voices_v1`. Sound: off silences the voices too, and Low makes them quieter.

If you edit a line that is spoken, the check names it: the recording no longer matches the page. Put the words back, or record the new ones. Files are MP3, mono, 64 kbit/s.
