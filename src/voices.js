// Sunsplitter — voices.js
// SUN-VOICES-PLAYER-01 (L-090; Manraj 2026-12-27, "let's plan voices for all of them"): spoken lines for the crew and the ship.
//
// A few chosen lines are recordings, made with ElevenLabs from written descriptions of nobody real. Everything else in
// the game's sound is made in src/audio.js, which plays these too: it makes the room and the music step back.
//
// Rules (docs/AUDIO.md):
//   - The words are always on the screen first. A line is spoken only if every word of it that was recorded is there, in
//     order, so a voice can't say anything that the page doesn't, and nobody speaks who isn't in the scene.
//   - Three lines a screen at most, one after another, and only on walking in: never on a resume. Moving on cuts them short.
//   - Nothing is fetched until its line is on the screen. A line that comes too late is left out.
//   - The private hours have no voices. Rourke and the Commander never speak.
//   - Presentation only: nothing here reaches run state, a save or an export.

// [who, file, words...]. The words as the page prints them, without the quotation marks; where the narrator breaks in,
// the line goes on as the next entry. No ${...} inside them. The check names any line whose words have changed.
const VOICE_LINES = [];

// ---------- The Voices setting ----------
// Like Sound, a reader setting of its own. The buttons stay hidden until there is a line to hear.
const VOICES_KEY = "sunsplitter_voices_v1";
const VOICES_CHIPS = {
  on: "On · some lines are spoken, by AI voices made with ElevenLabs",
  off: "Off · nobody speaks aloud"
};
let voicesSession = null;

function readVoices() {
  if (voicesSession) return voicesSession;
  try { return localStorage.getItem(VOICES_KEY) === "off" ? "off" : "on"; } catch (e) { return "on"; }
}

function syncVoicesControls() {
  const voices = readVoices();
  const btn = document.getElementById("btn-voices");
  if (btn) btn.textContent = `Voices: ${voices}`;
  const chip = document.getElementById("voices-chip");
  if (chip) chip.textContent = VOICES_CHIPS[voices];
  for (const id of ["voices-setting", "menu-voices-setting"]) {
    const row = document.getElementById(id);
    if (row) row.classList.toggle("hidden", !VOICE_LINES.length);
  }
}

function toggleVoices() {
  voicesSession = readVoices() === "on" ? "off" : "on";
  try { localStorage.setItem(VOICES_KEY, voicesSession); } catch (e) { /* storage blocked: this session only */ }
  syncVoicesControls();
  shipSoundPlayer.voicesChanged();
  return voicesSession;
}

// Where a line starts and ends in this text, or null unless all of it is there, in order.
function voiceLineAt(text, words) {
  let start = -1, from = 0;
  for (const part of words) {
    const at = text.indexOf(part, from);
    if (at < 0) return null;
    if (start < 0) start = at;
    from = at + part.length;
  }
  return { start, end: from };
}

// The spoken lines in this text, in reading order: { who, file, start, end }. Where two overlap, the longer one speaks.
function voiceLinesIn(text) {
  const found = [];
  for (const [who, file, ...words] of VOICE_LINES) {
    const at = voiceLineAt(text, words);
    if (at) found.push({ who, file, start: at.start, end: at.end });
  }
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  return found.filter((line, i) => !found.slice(0, i).some(before => before.end > line.start));
}

// ---------- The player ----------
// src/audio.js calls tick twice a second while a scene or an ending is on the screen, and leave when it goes.
const VOICES_A_SCREEN = 3;
const VOICE_WHOLE_SCENES = new Set(["dream_one", "ring_channel", "turn_who"]); // everybody in turn: nobody is left out
const VOICE_LATEST = 5; // seconds after its moment that a slow download may still be spoken
const shipVoices = (() => {
  let lines = [], speaking = null, visit = 0, said = 0;
  let place = 0, since = 0, length = 0; // where the reader was in the text, when, and how much text there was

  const reading = (text, from, to) => text.slice(from, Math.max(from, to)).split(/\s+/).filter(Boolean).length / SOUND_READING_PACE;

  async function load(ctx, line, mine) {
    try {
      const answer = await fetch(`voices/${line.file}.mp3`);
      if (!answer.ok) throw new Error(String(answer.status));
      const sound = await ctx.decodeAudioData(await answer.arrayBuffer());
      if (mine === visit) line.sound = sound;
    } catch (e) { line.lost = true; } // no connection, or no file: the page is only read
  }

  return {
    // `shown` reads the words on the screen, or is null where nothing may be spoken.
    tick(ctx, mixer, shown, scene) {
      if (!shown || !VOICE_LINES.length || readVoices() === "off") return;
      const text = shown(), now = ctx.currentTime;
      if (text.length !== length) {
        // More of the page has come up, because somebody tapped to read on: they are at the end of the rest now.
        if (!speaking) { place = Math.max(place, length); since = now; }
        length = text.length;
        const last = lines.length ? lines[lines.length - 1].end : 0;
        const most = VOICE_WHOLE_SCENES.has(scene) ? Infinity : VOICES_A_SCREEN;
        for (const line of voiceLinesIn(text)) {
          if (line.start < last || lines.length >= most) continue;
          lines.push(line);
          load(ctx, line, visit);
        }
      }
      if (speaking) {
        if (mixer.voice) return;
        place = speaking.end; // the reader has listened, and reads on from there
        since = now;
        speaking = null;
      }
      const next = lines[said];
      if (!next) return;
      const due = since + Math.min(SOUND_READING_MOST, reading(text, place, next.start));
      if (next.lost || now > due + VOICE_LATEST) said += 1;
      else if (next.sound && now >= due) { said += 1; speaking = next; mixer.speak(next.sound); }
    },
    leave(mixer) {
      visit += 1;
      lines = [];
      speaking = null;
      said = place = since = length = 0;
      if (mixer) mixer.hush();
    },
    // For the browser checks.
    get waiting() { return lines.slice(said).map(line => line.file); }
  };
})();

whenPageReady(syncVoicesControls);
