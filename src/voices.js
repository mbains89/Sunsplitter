// Sunsplitter — voices.js
// SUN-VOICES-PLAYER-01 (L-089; Manraj 2026-12-27, "let's plan voices for all of them"): spoken lines for the crew and the ship.
//
// A few chosen lines are recordings, made with ElevenLabs from written descriptions of nobody real. Everything else in
// the game's sound is made in src/audio.js, which plays these too: it makes the room and the music step back.
//
// Rules (docs/AUDIO.md):
//   - The words are always on the screen first. A line is spoken only if every word of it that was recorded is there, in
//     order, so a voice can't say anything that the page doesn't, and nobody speaks who isn't in the scene.
//   - One voice a screen at most, and only on walking in: never on a resume. Moving on cuts it short.
//   - Nothing is fetched until its line is on the screen. If it comes too late, that screen is silent.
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

// Where a line starts in this text, or -1 unless all of it is there, in order.
function voiceLineAt(text, words) {
  let start = -1, from = 0;
  for (const part of words) {
    const at = text.indexOf(part, from);
    if (at < 0) return -1;
    if (start < 0) start = at;
    from = at + part.length;
  }
  return start;
}

// The first spoken line in this text: { who, file, at }, or null.
function voiceLineIn(text) {
  let first = null;
  for (const [who, file, ...words] of VOICE_LINES) {
    const at = voiceLineAt(text, words);
    if (at >= 0 && (!first || at < first.at)) first = { who, file, at };
  }
  return first;
}

// ---------- The player ----------
// src/audio.js calls tick twice a second while a scene is on the screen, and leave when it goes.
const VOICE_LATEST = 5; // seconds after its moment that a slow download may still be spoken
const shipVoices = (() => {
  let seen = 0, due = 0, line = null, buffer = null, done = false, visit = 0;

  async function load(ctx, file, mine) {
    try {
      const answer = await fetch(`voices/${file}.mp3`);
      if (!answer.ok) throw new Error(String(answer.status));
      const sound = await ctx.decodeAudioData(await answer.arrayBuffer());
      if (mine === visit) buffer = sound;
    } catch (e) { if (mine === visit) done = true; } // no connection, or no file: the page is only read
  }

  return {
    // `shown` reads the words on the screen, or is null where nothing may be spoken.
    tick(ctx, mixer, shown) {
      if (done || !shown || !VOICE_LINES.length || readVoices() === "off") return;
      if (!line) {
        const text = shown();
        if (text.length === seen) return;
        line = voiceLineIn(text);
        if (line) {
          // Time to read as far as the line, from wherever the page had got to when it was last looked at.
          const before = text.slice(Math.min(seen, line.at), line.at).split(/\s+/).length;
          due = ctx.currentTime + Math.min(SOUND_READING_MOST, before / SOUND_READING_PACE);
          load(ctx, line.file, visit);
        }
        seen = text.length;
        return;
      }
      if (ctx.currentTime > due + VOICE_LATEST) done = true;
      else if (buffer && ctx.currentTime >= due) { done = true; mixer.speak(buffer); }
    },
    leave(mixer) {
      visit += 1;
      seen = due = 0;
      line = buffer = null;
      done = false;
      if (mixer) mixer.hush();
    }
  };
})();

whenPageReady(syncVoicesControls);
