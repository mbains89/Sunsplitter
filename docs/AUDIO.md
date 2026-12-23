# Audio

Lock: L-063. Code: `src/audio.js`. Check: `scripts/sun-playerflow-audio-checks.mjs`.

Every sound is made in the browser with Web Audio while the game runs. There are no audio files, so there is nothing to download, license or credit.

## Ambient beds

One bed per place. Each scene names its bed in `SOUND_SCENE_BEDS`; a new scene must be added there or the check fails.

| Bed | Where | What you hear |
|---|---|---|
| medbay | Medical bay, medical line | Vent air, a transformer, one monitor still counting |
| corridor | The spine, the hub, most crew talk | A deep idle, long air, the knock in the hull |
| bridge | Bridge, observation, navigation, relay | Screens, a few status tones, a lot of quiet |
| garden | Hydroponics | Pumps, warm lamps, water |
| vault | The embryo vault | A slow compressor, a hiss, a cold chord |
| engine | Drive, Deck 4, breaches | A turning pulse, pressure letting go |
| berths | Quarters, the card table | Small rooms, the ship through a wall |
| outside | Tether, hull, landing, and every screen outside a run | Suit and hull, no air |

Seven emergency scenes add a far-off two-note alarm, which stops insisting after half a minute.

## Music

Three cues share one figure (A, D, E).

| Cue | When |
|---|---|
| theme | Title, intro, every ending, What Remains, gallery, memory board |
| close | Private hours, while the partner is alive and aboard |
| loss | Once, after a scene in which someone dies, when its last paragraph is on screen |

## Rules

- Every ending gets the same music. Sound never grades a run.
- No sound tells the player something before the text does: the loss cue waits for the last paragraph.
- The dead are not scored as present: an empty room gets its bed and no music.
- Nothing about sound enters run state, a save or an export. It has its own random numbers, so seeded runs do not move.

## The setting

Sound: on, low or off, on the title and in the in-run Menu, kept in `sunsplitter_sound_v1`. On is the default. Browsers allow sound only after a tap or a key, so the title is silent until then. While it is off, no audio is created. A hidden tab stops the audio clock. On an iPhone the silent switch is respected where Safari allows it.
