// Sunsplitter — scenes-05.js
// 0.28.1c size hygiene. Pure mechanical. mid-a: vault_voice
// Strict scene shape only: text | choices | onEnter | image
// SUN-OTHER-QUESTIONS-01 (L-067): in a run told the first way the voice doesn't only read out names. It asks you something, and you
// decide what to tell it. The four orders have the same prices, flags and exits, so all that comes later holds: "off" is a voice
// that has stopped, "on" is one that goes on, "restricted" is one that only you and Mira hear. Never in an older save.
function voiceAsks() { return state.flags.telling === "a"; }
function voiceAsksText() {
  const f = state.flags, vented = f.crisis === "vent" && !isAlive("amara") && !isAlive("sela");
  let t = `The speaker by the vault hatch has started to talk.

It has a small clear voice, and it's reading out the names of the dead. ${vented
    ? `The list ends with Marcus Rourke, Amara Vale and Sela. No one aboard entered them.${f.ring === "fault" ? ` After the last two it gives a cause. ORDERED, it says. That isn't what it says in your log.` : ``}`
    : `The last one is Marcus Rourke. No one aboard entered him.`}${["berthed", "stripped", "answered"].includes(f.tug)
    ? ` Then there is a gap, about as long as a breath, and it reads two more: the names off the tug, each with its berth. You have not told it those, either.` : ``}

Then it says, "Have we arrived?"

It waits for an answer. It waits a good deal longer than you'd expect of a speaker. Then it goes back to the top of the list.`;
  t += isAlive("mira") ? `\n\n"It does that once an hour," says Mira. "It was built to hand the ship over to somebody, when we got there. ${{
    living: `You took power off the vault, and it has read that as landing.`,
    future: `You kept the vault's power on, so it never went to sleep.`
  }[f.vault_priority] || `The power dipped, and it woke up.`} It's a list and a question. It isn't conscious. I checked." Her arms are folded. "I haven't answered it. Last night I noticed that I was going to."`
    : `\n\nIt was built to hand the ship over to somebody, when it got there. It isn't conscious. It's a list and a question. It asks the question once an hour.`;
  if (isAlive("tomas")) t += `\n\nTomas is sitting on the deck across from it. He hasn't told anyone that he comes here.`;
  if (isAlive("amara") || isAlive("elias")) t += `\n\n${isAlive("amara") ? `Amara has left it a plant cutting, on top of the hatch. ` : ``}${isAlive("elias") ? `Elias has left ${isAlive("amara") ? "a pair of pliers next to that" : "a pair of pliers on top of the hatch"}.` : ``}`.trimEnd();
  return `${t}

You've stayed for most of an hour, and it's nearly time for it to ask again. ${nearlyAlone() ? `Nobody else has come to hear what you'll say.` : `People have started to collect at the end of the corridor, to hear what you'll say to it.`}`;
}
// The endings. The other telling cuts it off in the middle of a name.
function voiceToldLine() { return `The vault is quiet. You told the voice that you had arrived. On the hour, people still stop talking for a moment.`; }
function voiceEndingLine(title) {
  if (title !== "Landfall" || !voiceAsks() || !["on", "restricted"].includes(state.flags.vault_voice)) return "";
  return `In the first hour after you were down, the voice in the vault asked whether you had arrived. ${nearlyAlone() ? "You went in, and you told it." : "Everybody who could walk had gone in to hear it told."}`;
}
function voiceAsksChoices() {
  return [
    { text: "Tell it yes, and turn it off.", next: "arc_fork", effects: { cohesion: -3, integrity: 2 }, flag: { vault_voice: "off" }, lean: { future: 2 },
      reply: [`"Yes," you say. "Thank you," says the voice. "Welcome." You turn it off at the switch.`,
        { who: "elias", text: `Elias tags the breaker all the same. "Nobody turns it back on without your order," he says. It's some time before anyone goes back to bed.` }] },
    { text: "Tell it, not yet. It can go on asking.", next: "boarding_stories", effects: { cohesion: 4, supplies: -1 }, flag: { vault_voice: "on" }, lean: { living: 2 }, requires: { cohesion: { min: 30 } },
      reply: `"Not yet," you say. "Thank you," says the voice. "I will ask again." It starts on the names. ${nearlyAlone() ? `You stay for a few of them.` : `Somebody at the end of the corridor says them along with it.`}` },
    { text: "Have it ask you and Mira, and nobody else.", next: "arc_fork", effects: { cohesion: -1, integrity: 1 }, flag: { vault_voice: "restricted" }, requires: { trust: { mira: 40 } }, alive: "mira",
      reply: [{ who: "mira", text: `Mira puts it on a channel with two keys, and gives you one of them. The next night you see her stop in the middle of a sentence, with her hand to her ear. "Not yet," she says, and she goes on from where she was.` }] },
    { text: "Don't answer it. Move on.", next: "arc_fork",
      reply: [`You've got as far as the second hatch when it asks. You don't turn round. Nobody else says anything to it, either, and after a while it goes back to the top of the list.`] }
  ];
}

registerScenes({

  // PRE: post-transmission vault route | WRITES: onEnter may write past_known_by.lena; paid choices affect resources/flag/lean; governed floor writes nothing
  // DEATH: none | DEAD SPEECH/APPEARANCE: Mira/Tomas/Amara/Elias text and Mira choice are living-gated
  // SPEECH TAG: presence-line is Mira if living, else Tomas if living; never unattributed
  // IMAGE: images/vault_panel_speaking.jpg, with the cutting that Amara left; REUSE images/vault.jpg without her
  vault_voice: {
    get image() { return isAlive("amara") ? "images/vault_panel_speaking.jpg" : "images/vault.jpg"; },
    get text() {
      if (toldAgain()) return toldOtherwise("vault_voice"); // SUN-SECOND-TELLING-01, SUN-THIRD-RUN-04
      if (voiceAsks()) return voiceAsksText(); // SUN-OTHER-QUESTIONS-01
      let t = `The vault monitoring panel has begun speaking.

Not an alarm. A voice. Soft, almost childlike, cycling through fragments of the original mission briefing and then, without warning, the names of the dead. ${state.flags.crisis === "vent" && !isAlive("amara") && !isAlive("sela")
        ? `The list ends with Marcus Rourke, Amara Vale and Sela. No one aboard entered them.${state.flags.ring === "fault" ? ` After the last two it gives a cause. ORDERED, it says. That isn't what it says in your log.` : ``}`
        : `The last one is Marcus Rourke. No one aboard entered him.`}${["berthed", "stripped", "answered"].includes(state.flags.tug) // SUN-TUG-BRANCH-01
        ? ` Then there is a gap, about as long as a breath, and it reads two more: the names off the tug, each with its berth. You have not told it those, either.` : ``}

`;
      if (isAlive("mira")) {
        t += `Mira stands in front of it with her arms crossed tightly.

"It's a residual interface. It was built to report status to a living crew at the destination. ${{
          living: `You took power off the vault. It read the loss as a change of status and woke a deeper layer to report it.`,
          future: `You ring-fenced its power, so a deeper layer stayed awake that should have gone down with everything else.`
        }[state.flags.vault_priority] || `Something in the power fluctuations woke a deeper layer.`} It isn't conscious. I checked. It's following an instruction, and it can't be told that there's nobody at the other end."

`;
      } else {
        t += `The residual interface was designed to report status to a living crew at the destination. Power fluctuations woke a deeper layer. It is not conscious. It is obedient to a purpose that no longer has a world.

`;
      }
      if (isAlive("tomas")) {
        t += `Tomas is also there. He has not told anyone else.

`;
      }
      if (isAlive("mira") || isAlive("tomas")) {
        t += isAlive("mira")
          ? `Mira does not look away from the panel.

`
          : `Tomas keeps his voice low.

`;
        t += `"Some of the crew have started treating it as a presence.`;
        if (isAlive("amara")) t += ` Amara left a plant cutting on the hatch.`;
        if (isAlive("elias")) t += ` Elias wants the audio disabled.`;
        t += `"`;
      }
      return t;
    },
    onEnter: () => {
      if (state.flags.past === "lena_only") state.past_known_by.lena = true;
    },
    get choices() { return voiceAsks() ? voiceAsksChoices() : [
      { text: "Turn it off. It's a machine.", next: "arc_fork", effects: { cohesion: -3, integrity: 2 }, flag: { vault_voice: "off" }, lean: { future: 2 }, reply: [`You cut the audio at the panel. The voice stops partway through a name, and nobody in the room finishes it.`, { who: "elias", text: `Elias checks the cutoff himself and tags the breaker. "Off at the panel," he says. "Nobody turns it back on without your order, Commander."` }] },
      { text: "Leave it. Let people hear what they need to hear.", next: "boarding_stories", effects: { cohesion: 4, supplies: -1 }, flag: { vault_voice: "on" }, lean: { living: 2 }, requires: { cohesion: { min: 30 } } },
      { text: "Keep people out. From now on it's only you and Mira.", next: "arc_fork", effects: { cohesion: -1, integrity: 1 }, flag: { vault_voice: "restricted" }, requires: { trust: { mira: 40 } }, alive: "mira", reply: [{ who: "mira", text: `Mira locks the audio to two command keys and hands you one. "Status reports only, routed to us. If it starts reading names again, I find root cause before anyone calls it a ghost."` }] },
      { text: "Don't touch it. Go back to work.", next: "arc_fork", reply: [`You leave the panel as it is. Behind you the voice goes on with the names, fainter at every hatch, until you cannot hear it.`] }
    ]; }
  },

});
