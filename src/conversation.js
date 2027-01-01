// Sunsplitter — conversation.js
// SUN-CONVERSATION-01 (Manraj 2026-12-30): who's speaking stands beside every line, with their face, and what you say is an answer to it.
//
// - A line can be written `Sela: I have finished the wall.`, in a paragraph of its own, without quotation marks. That's the form for new
//   text. Everything else is narration.
// - Older text says it in the prose ("I have finished the wall," says Sela). spokenLine reads that too, where one person speaks in the
//   paragraph and it's clear who. Where it isn't, the paragraph is shown as it was written, and no name is guessed.
// - `asks` on a scene: things you can say without deciding anything yet, three at most: [{ who, say, answer }]. A tap puts your line and
//   the answer into the conversation, and turns the button gray. It costs nothing, changes nothing and isn't kept.
// Only how it's shown. The Backlog, the saves and every check have the text as it was written.
// STATE WRITES: none.

const SPEAKERS = { Lena: "lena", Elias: "elias", Mira: "mira", Tomas: "tomas", Amara: "amara", Jiro: "jiro", Sela: "sela", Vess: "vess", Rourke: "rourke", You: "you", Ship: "ship", Nico: "nico", Gabriel: "gabriel" };
const SPEAKER_MARK = new RegExp(`^(${Object.keys(SPEAKERS).join("|")}): `);
const SPEAKER_NAMES = Object.keys(SPEAKERS).slice(0, 9).join("|");
const SPEAKER_HE = ["elias", "tomas", "jiro", "rourke"];

// Who speaks in a paragraph, and the words with their marks: { who, parts: [{ said: true | false, text }] }, or null.
// `before` is the text of the screen up to here: it tells who "she" is.
// `host` is whoever the whole screen is with (sceneHost). Their words need no "she says" while nobody else is in the paragraph.
function spokenLine(paragraph, before = "", host = null) {
  const text = String(paragraph).replace(/\s+/g, " ").trim(), mark = SPEAKER_MARK.exec(text);
  if (mark) return { who: SPEAKERS[mark[1]], parts: [{ said: true, text: text.slice(mark[0].length) }] };
  if (!text.includes('"') || (text.match(/"/g).length % 2)) return null;
  const outside = text.replace(/"[^"]*"/g, "\u0001");
  const named = [...new Set([...outside.matchAll(new RegExp(`(?:says|asks) (${SPEAKER_NAMES})\\b|\\b(${SPEAKER_NAMES}) (?:says|asks)\\b|\\u0001 (${SPEAKER_NAMES}) (?:calls|tells|reports|agrees)\\b`, "g"))].map(m => SPEAKERS[m[1] || m[2] || m[3]]))];
  const others = /\b(?:says|asks) (?:the|a|somebody|someone|nobody|another)\b|\b(?:somebody|someone|voice|one|ship|other|it) (?:says|asks)\b/.test(outside);
  const you = /\byou (?:say|ask)\b/i.test(outside), pronoun = [...new Set([...outside.matchAll(/\b(he|she) (?:says|asks)\b/gi)].map(m => m[1].toLowerCase()))];
  // "Closed." She draws a line under the last entry. What somebody does right behind their own words says whose words they are.
  const doing = !others && !you && !named.length && !pronoun.length && /^\u0001 (He|She|[A-Z][a-z]+) (?:[a-z]+ly )?[a-z]+s\b/.exec(outside);
  if (doing && /^(?:He|She)$/.test(doing[1])) pronoun.push(doing[1].toLowerCase());
  else if (doing && SPEAKERS[doing[1]] && crew[SPEAKERS[doing[1]]]) named.push(SPEAKERS[doing[1]]);
  let who = null;
  if (others || named.length > 1 || pronoun.length > 1) return null;
  if (named.length) { if (you || pronoun.length && (pronoun[0] === "he") !== SPEAKER_HE.includes(named[0])) return null; who = named[0]; }
  else if (pronoun.length && !you) {
    // The last one named who could be "she", here or above. Nobody, if two of them are in it and neither was named last.
    const fits = name => (pronoun[0] === "he") === SPEAKER_HE.includes(SPEAKERS[name]);
    // "Lena's laying out slings" is Lena. "Lena's list" isn't.
    const named = words => [...words.replace(/"[^"]*"/g, " ").matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b(?!'(?!s (?:[a-z]+ing|on|in|at|got|been|out|up|down|back|there|here|the|a|asleep|awake|still|not|never|already|gone|done|first|last)\\b))`, "g"))].map(m => m[1]).filter(fits);
    let names = named(outside);
    if (!names.length && host && fits(crew[host].first)) names = [crew[host].first];
    // Two men, or two women, in one paragraph: "he" could be either.
    if (new Set(names).size > 1) return null;
    const above = String(before).split("\n\n");
    const here = names.length;
    while (!names.length && above.length) names = named(above.pop());
    if (new Set(names).size !== 1) return null;
    // "Amara's in the duct. "That's grand," she says." The name above isn't the speaker if this paragraph has somebody else's name in it, even as an owner.
    if (!here && [...outside.matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b`, "g"))].some(m => m[1] !== names[names.length - 1] && fits(m[1]))) return null;
    who = SPEAKERS[names[names.length - 1]];
  } else if (you) { if (new RegExp(`\\b(${SPEAKER_NAMES})\\b`).test(outside)) return null; who = "you"; }
  else {
    // Nobody is said to speak: "Amara has her forehead against the glass. "It's only water."" It's hers if she starts it and nobody else is in it.
    const names = [...new Set([...outside.matchAll(new RegExp(`\\b(${SPEAKER_NAMES})\\b`, "g"))].map(m => m[1]))];
    const theirs = host && !names.length && !new RegExp(`\\b${SPEAKER_HE.includes(host) ? "[Ss]he" : "[Hh]e"}\\b`).test(outside) && new RegExp(`^(?:${SPEAKER_HE.includes(host) ? "He" : "She"} [^\u0001]*)?\u0001`).test(outside) && !/\b(?:somebody|everybody|nobody|they|written|reads|signs?|note|writes|adds|line|radio|door|voice|you (?:tell|answer|read))\b/i.test(outside);
    if (theirs) names.push(crew[host].first);
    else if (names.length !== 1 || !outside.startsWith(`${names[0]} `) || /\b(?:somebody|everybody|nobody|they|written|reads|signs?|note|writes|adds|line)\b/i.test(outside)) return null;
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
      const rest = last?.said ? piece.replace(new RegExp(`^ ${tag}([.,])`, "i"), (all, stop) => { if (stop === ".") { last.text = last.text.replace(/,('?)$/, ".$1"); return ""; } return all; }) : piece;
      if (rest.trim()) parts.push({ said: false, text: rest.trim() });
    }
  }
  return parts.some(part => part.said) ? { who, parts } : null;
}

// Somebody who is in the picture over their words is named, and that's enough: a second face beside the line can differ from the first.
let speakersSeen = ""; // the words for that picture
// SUN-SCREENS-01: the small pictures are whole people, and dark. In a small place only the face is shown (.face-crop, css/crew-sheet.css).
function faceCrop(who) { return `<span class="face-crop face-of-${who}"><img src="images/face/${who}.jpg" width="288" height="428" alt="" /></span>`; }
function speakerFace(who) { return who === "you" || who === "ship" || who === "rourke" || who === "nico" || who === "gabriel" || new RegExp(`\\b${crew[who].first}\\b`).test(speakersSeen) ? "" : faceCrop(who); }
function spokenHtml(line) {
  const name = line.who === "you" ? "You" : line.who === "ship" ? "The ship" : line.who === "nico" ? "Nico" : line.who === "gabriel" ? "Gabriel" : crew[line.who].first;
  return `${speakerFace(line.who)}<b class="speaker">${name}</b><span class="line">${line.parts.map(part => part.said ? escapeHtml(part.text) : `<i>${escapeHtml(part.text)}</i>`).join(" ")}</span>`;
}

// The one person that a screen is with, by its name: offshift_lena, home_sela. Null if it's with nobody or with several.
function sceneHost(id) {
  const names = String(id).split("_").filter(part => crew[part]);
  return names.length === 1 ? names[0] : null;
}

// Called when a screen's text is on the page. `still` is the picture that the last order was given under: the answer to it stands on that one.
function drawConversation(still) {
  const host = sceneHost(state.scene);
  let before = "", met = false; // the answer to the last order is from the screen before: whoever this one is with isn't "she" in it
  const now = turnPicture() ? document.getElementById("scene-image").alt : "";
  for (const p of sceneRevealBlocks()) {
    if (!met && !p.classList.contains("choice-reply")) { met = true; before = host ? `\n\n${crew[host].first}` : ""; } // nobody in that answer is "she" on this screen
    const text = p.innerText === undefined ? p.textContent : p.innerHTML.replace(/<br>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    const line = p.children.length && !/<br>/.test(p.innerHTML) ? null : spokenLine(text, before, p.classList.contains("choice-reply") ? null : host);
    before += `\n\n${text}`;
    if (!line) continue;
    speakersSeen = p.classList.contains("choice-reply") && still ? still.alt : now;
    p.classList.add("spoken");
    p.innerHTML = spokenHtml(line); p.__line = line;
    p.setAttribute("data-who", line.who);
    before += line.who === "you" ? "" : ` ${crew[line.who]?.first || ""} `;
  }
  speakersSeen = now;
  const list = document.getElementById("choices"), scene = scenes[state.scene];
  if (typeof list.prepend !== "function") return;
  const orders = gameplayChoiceButtons(), ask = sceneHead(state.scene)?.ask, last = sceneRevealBlocks().pop();
  document.getElementById("choice-question")?.remove();
  if (turnOn() && !freeTimeOn() && orders.length > 1 && ask && last && !last.textContent.includes("?")) {
    // The heading asks it, and the last lines don't: it stands right over the answers.
    const label = document.createElement("p");
    label.id = "choice-question";
    label.textContent = ask;
    orders[0].before(label);
  }
  document.getElementById("asks")?.remove();
  // SUN-LATE-BOAT-PAYS-01: what there is to notice about the first night stands first, over the scene's own questions.
  const closer = nightAsks(state.scene), asks = [...closer, ...(typeof scene?.asks === "function" ? scene.asks().filter(a => !a.who || isAlive(a.who)).slice(0, 3) : [])];
  const card = turnOn() && document.querySelector("#story .blessing");
  if (!asks.length && !card) return;
  const box = document.createElement("div"), own = asks.slice(closer.length), whose = [...new Set(own.map(ask => ask.who))];
  box.id = "asks";
  // The words on the button in the bar that brings the list up (turnBar, src/turn.js).
  box.setAttribute("data-label", own.length === 1 && !card && own[0].say.length <= 16 ? own[0].say : card && !own.length ? "Look at her card" : !own.length ? "Look closer" : own.every(ask => /^Ship: /.test(ask.answer)) ? "Ask the ship" : whose.length === 1 && crew[whose[0]] ? `Ask ${crew[whose[0]].first}` : "Ask them");
  box.innerHTML = own.length || card ? "<p>Ask as much as you like before you decide.</p>" : "";
  if (card) {
    // On a phone what she has written down waits behind a button, and opens as a page of its own.
    const look = document.createElement("button");
    look.type = "button"; look.textContent = "Look at her card"; look.setAttribute("data-card", "");
    look.onclick = () => { look.classList.add("asked"); document.getElementById("app").classList.add("turn-card"); turnBar(); document.getElementById("main").scrollTop = 0; };
    box.append(look);
  }
  for (const ask of asks) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = ask.say;
    if (ask.asked) btn.setAttribute("data-closer", "");
    btn.onclick = event => {
      event.stopPropagation();
      if (!btn.__els) {
        // Asked once, it turns gray, and stays there to be read again.
        btn.classList.add("asked"); btn.insertAdjacentHTML("beforeend", '<span class="sr-only"> (asked)</span>');
        const text = document.querySelector("#story .scene-text"), last = text.lastElementChild;
        btn.__els = [...(ask.does ? [] : [`You: ${ask.say}`]), ...String(ask.answer).split("\n\n")].map(line => {
          const p = document.createElement("p"), said = spokenLine(line);
          if (said) { p.className = "spoken"; p.innerHTML = spokenHtml(said); p.setAttribute("data-who", said.who); } else p.textContent = line;
          if (turnOn()) last.before(p); else text.append(p);
          return p;
        });
        if (ask.asked) ask.asked();
      }
      sayRevealed(btn.__els);
      turnAsked(btn.__els);
    };
    box.append(btn);
  }
  list.prepend(box);
}
