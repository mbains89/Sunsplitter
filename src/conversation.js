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
  const others = /\b(?:says|asks) (?:the|a|somebody|someone|nobody|another)\b|\b(?:somebody|someone|voice|one|ship|other|it) (?:says|asks)\b/.test(outside);
  const you = /\byou (?:say|ask)\b/i.test(outside), pronoun = [...new Set([...outside.matchAll(/\b(he|she) (?:says|asks)\b/gi)].map(m => m[1].toLowerCase()))];
  let who = null;
  if (others || named.length > 1 || pronoun.length > 1) return null;
  if (named.length) { if (you || pronoun.length && (pronoun[0] === "he") !== SPEAKER_HE.includes(named[0])) return null; who = named[0]; }
  else if (pronoun.length && !you) {
    // The last one named who could be "she", here or above. Nobody, if two of them are in it and neither was named last.
    const fits = name => (pronoun[0] === "he") === SPEAKER_HE.includes(SPEAKERS[name]);
    // "Lena's laying out slings" is Lena. "Lena's list" isn't.
    const named = words => [...words.replace(/"[^"]*"/g, " ").matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b(?!'(?!s (?:[a-z]+ing|on|in|at|got|been|out|up|down|back|there|here|the|a|asleep|awake|still|not|never|already|gone|done|first|last)\\b))`, "g"))].map(m => m[1]).filter(fits);
    let names = named(outside);
    // Two men, or two women, in one paragraph: "he" could be either.
    if (new Set(names).size > 1) return null;
    const above = String(before).split("\n\n");
    while (!names.length && above.length) names = named(above.pop());
    if (new Set(names).size !== 1) return null;
    who = SPEAKERS[names[names.length - 1]];
  } else if (you) { if (new RegExp(`\\b(${SPEAKER_NAMES})\\b`).test(outside)) return null; who = "you"; }
  else {
    // Nobody is said to speak: "Amara has her forehead against the glass. "It's only water."" It's hers if she starts it and nobody else is in it.
    const names = [...new Set([...outside.matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b`, "g"))].map(m => m[1]))];
    if (names.length !== 1 || !outside.startsWith(`${names[0]} `) || /\b(?:somebody|everybody|nobody|they|written|reads|signs?|note|writes|adds|line)\b/i.test(outside)) return null;
    who = SPEAKERS[names[0]];
  }
  if (who !== "you" && !isAlive(who)) return null;
  // Somebody else named between two of the quotes may be the one who speaks next. Then nobody's name is put on it.
  const between = outside.slice(outside.indexOf("\u0001") + 1, outside.lastIndexOf("\u0001"));
  if ([...between.matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b(?!')`, "g"))].some(m => SPEAKERS[m[1]] !== who)) return null;
  // A tag that only says who is speaking has been said by the name.
  const tag = `(?:(?:says|asks) (?:${SPEAKER_NAMES}|he|she)|(?:${SPEAKER_NAMES}|he|she) (?:says|asks)|you (?:say|ask))`;
  const parts = [];
  let goesOn = false; // "Or we stay in," says Mira, "and I take the weight off the frames."
  for (const piece of text.split(/("[^"]*")/)) {
    const open = parts[parts.length - 1], told = open && !open.said;
    // A word or two in quotation marks inside a sentence isn't somebody speaking.
    if (piece.startsWith('"') && /^"[a-z]/.test(piece) && !goesOn && !(told && /,$/.test(open.text))) {
      if (told) open.text += ` ${piece}`; else parts.push({ said: false, text: piece });
    } else if (piece.startsWith('"')) { if (open?.said) open.text += ` ${piece.slice(1, -1)}`; else parts.push({ said: true, text: piece.slice(1, -1) }); goesOn = false; }
    else if (told && /^[.,;:!?]/.test(piece)) open.text += piece;
    else {
      const last = parts[parts.length - 1];
      if (last?.said && new RegExp(`^ ${tag},? $`, "i").test(piece)) { goesOn = true; continue; } // "All of us," you say, "or nobody."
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
    before += `\n\n${text}`;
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
      const added = [...text.querySelectorAll(":scope > p")].slice(-1 - String(ask.answer).split("\n\n").length);
      sayRevealed(added);
      turnAsked(added);
    };
    box.append(btn);
  }
  list.prepend(box);
}
