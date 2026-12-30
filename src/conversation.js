// Sunsplitter — conversation.js
// SUN-CONVERSATION-01 (Manraj 2026-12-30): who's speaking stands beside every line, with their face, and what you say is an answer to it.
//
// - A line can be written `Sela: I have finished the wall.`, in a paragraph of its own, without quotation marks. That's the form for new
//   text. Everything else is narration.
// - Older text says it in the prose ("I have finished the wall," says Sela). spokenLine reads that too, where one person speaks in the
//   paragraph and it's clear who. Where it isn't, the paragraph is shown as it was written, and no name is guessed.
// - `asks` on a scene: things you can say without deciding anything yet, two at most: [{ who, say, answer }]. A tap puts your line and
//   the answer into the conversation, and takes the button away. It costs nothing, changes nothing and isn't kept.
// Only how it's shown. The Backlog, the saves and every check have the text as it was written.
// STATE WRITES: none.

const SPEAKERS = { Lena: "lena", Elias: "elias", Mira: "mira", Tomas: "tomas", Amara: "amara", Jiro: "jiro", Sela: "sela", Vess: "vess", Rourke: "rourke", You: "you", Ship: "ship" };
const SPEAKER_MARK = new RegExp(`^(${Object.keys(SPEAKERS).join("|")}): `);
const SPEAKER_NAMES = Object.keys(SPEAKERS).slice(0, 9).join("|");
const SPEAKER_HE = ["elias", "tomas", "jiro", "rourke"];

// Who speaks in a paragraph, and the words with their marks: { who, parts: [{ said: true | false, text }] }, or null.
// `before` is the text of the screen up to here: it tells who "she" is.
function spokenLine(paragraph, before = "") {
  const text = String(paragraph).replace(/\s+/g, " ").trim(), mark = SPEAKER_MARK.exec(text);
  if (mark) return { who: SPEAKERS[mark[1]], parts: [{ said: true, text: text.slice(mark[0].length) }] };
  if (!text.includes('"') || (text.match(/"/g).length % 2)) return null;
  const outside = text.replace(/"[^"]*"/g, "\u0001");
  const named = [...new Set([...outside.matchAll(new RegExp(`(?:says|asks) (${SPEAKER_NAMES})\\b|\\b(${SPEAKER_NAMES}) (?:says|asks)\\b`, "g"))].map(m => SPEAKERS[m[1] || m[2]]))];
  const others = /\b(?:says|asks) (?:the|a|somebody|someone|nobody|another)\b|\b(?:somebody|someone|voice|one|ship|other) (?:says|asks)\b/.test(outside);
  const you = /\byou (?:say|ask)\b/i.test(outside), pronoun = [...new Set([...outside.matchAll(/\b(he|she) (?:says|asks)\b/gi)].map(m => m[1].toLowerCase()))];
  let who = null;
  if (others || named.length > 1 || pronoun.length > 1) return null;
  if (named.length) { if (you || pronoun.length && (pronoun[0] === "he") !== SPEAKER_HE.includes(named[0])) return null; who = named[0]; }
  else if (pronoun.length && !you) {
    // The last one named who could be "she", here or above. Nobody, if two of them are in it and neither was named last.
    const fits = name => (pronoun[0] === "he") === SPEAKER_HE.includes(SPEAKERS[name]);
    const names = [...`${before} ${outside.slice(0, outside.search(/\b(?:he|she) (?:says|asks)\b/i))}`.replace(/"[^"]*"/g, " ").matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b(?!')`, "g"))].map(m => m[1]).filter(fits);
    if (!names.length) return null;
    who = SPEAKERS[names[names.length - 1]];
  } else if (you) who = "you";
  else {
    // Nobody is said to speak: "Amara has her forehead against the glass. "It's only water."" It's hers if she starts it and nobody else is in it.
    const names = [...new Set([...outside.matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b`, "g"))].map(m => m[1]))];
    if (names.length !== 1 || !outside.startsWith(`${names[0]} `) || /\b(?:somebody|everybody|nobody|they|written|reads|sign|note)\b/i.test(outside)) return null;
    who = SPEAKERS[names[0]];
  }
  if (who !== "you" && !isAlive(who)) return null;
  // A tag that only says who is speaking has been said by the name.
  const tag = `(?:(?:says|asks) (?:${SPEAKER_NAMES}|he|she)|(?:${SPEAKER_NAMES}|he|she) (?:says|asks)|you (?:say|ask))`;
  const parts = [];
  for (const piece of text.split(/("[^"]*")/)) {
    const open = parts[parts.length - 1], told = open && !open.said;
    // A word or two in quotation marks inside a sentence isn't somebody speaking.
    if (piece.startsWith('"') && /^"[a-z]/.test(piece) && !(told && /,$/.test(open.text))) {
      if (told) open.text += ` ${piece}`; else parts.push({ said: false, text: piece });
    } else if (piece.startsWith('"')) { if (open?.said) open.text += ` ${piece.slice(1, -1)}`; else parts.push({ said: true, text: piece.slice(1, -1) }); }
    else if (told && /^[.,;:!?]/.test(piece)) open.text += piece;
    else {
      const last = parts[parts.length - 1];
      if (last?.said && new RegExp(`^ ${tag},? $`, "i").test(piece)) continue; // "All of us," you say, "or nobody."
      const rest = last?.said ? piece.replace(new RegExp(`^ ${tag}([.,])`, "i"), (all, stop) => { if (stop === ".") { last.text = last.text.replace(/,$/, "."); return ""; } return all; }) : piece;
      if (rest.trim()) parts.push({ said: false, text: rest.trim() });
    }
  }
  return parts.some(part => part.said) ? { who, parts } : null;
}

function speakerFace(who) { return who === "you" || who === "ship" || who === "rourke" ? "" : `<img src="images/face/${who}.jpg" width="288" height="428" alt="" />`; }
function spokenHtml(line) {
  const name = line.who === "you" ? "You" : line.who === "ship" ? "The ship" : crew[line.who].first;
  return `${speakerFace(line.who)}<b class="speaker">${name}</b><span class="line">${line.parts.map(part => part.said ? escapeHtml(part.text) : `<i>${escapeHtml(part.text)}</i>`).join(" ")}</span>`;
}

// Called when a screen's text is on the page.
function drawConversation() {
  let before = "";
  for (const p of sceneRevealBlocks()) {
    const text = p.innerText === undefined ? p.textContent : p.innerHTML.replace(/<br>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const line = p.children.length && !/<br>/.test(p.innerHTML) ? null : spokenLine(text, before);
    before += ` ${text}`;
    if (!line) continue;
    p.classList.add("spoken");
    p.innerHTML = spokenHtml(line); p.__line = line;
    p.setAttribute("data-who", line.who);
    before += line.who === "you" ? "" : ` ${crew[line.who]?.first || ""} `;
  }
  const list = document.getElementById("choices"), scene = scenes[state.scene];
  if (typeof list.prepend !== "function") return;
  const orders = gameplayChoiceButtons();
  document.getElementById("choice-question")?.remove();
  if (turnOn() && !freeTimeOn() && orders.length > 1) {
    // The question stands right over the answers to it, whatever has been asked in between.
    const title = sceneHead(state.scene)?.title || "", label = document.createElement("p");
    label.id = "choice-question";
    label.textContent = title.endsWith("?") ? title : orders.some(btn => btn.__ssChoice?.text.startsWith('"')) ? "Your answer" : "What do you do?";
    orders[0].before(label);
  }
  document.getElementById("asks")?.remove();
  const asks = typeof scene?.asks === "function" ? scene.asks().filter(a => !a.who || isAlive(a.who)).slice(0, 2) : [];
  const card = turnOn() && document.querySelector("#story .blessing");
  if (!asks.length && !card) return;
  const box = document.createElement("div");
  box.id = "asks";
  if (card) {
    // On a phone what she has written down waits behind a button, so that what she says and your answers stay together.
    const look = document.createElement("button");
    look.type = "button"; look.textContent = "Look at her card"; card.classList.add("card-folded");
    look.onclick = () => { card.classList.remove("card-folded"); look.remove(); card.scrollIntoView({ block: "start" }); };
    box.append(look);
  }
  if (asks.length) box.insertAdjacentHTML("afterbegin", "<p>Ask first. It's free.</p>");
  for (const ask of asks) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = ask.say;
    btn.onclick = event => {
      event.stopPropagation();
      btn.remove();
      if (!box.querySelector("button")) box.remove();
      const text = document.querySelector("#story .scene-text");
      for (const line of [`You: ${ask.say}`, ...String(ask.answer).split("\n\n")]) {
        const p = document.createElement("p"), said = spokenLine(line);
        if (said) { p.className = "spoken"; p.innerHTML = spokenHtml(said); p.setAttribute("data-who", said.who); } else p.textContent = line;
        text.append(p);
      }
      sayRevealed([...text.querySelectorAll("p")].slice(-2));
      turnFits(2);
    };
    box.append(btn);
  }
  list.prepend(box);
}
