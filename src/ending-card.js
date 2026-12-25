// Sunsplitter — ending-card.js
// SUN-ENDING-CARD-01: a picture of the ending, to keep or to send to somebody.
//
// What Remains has one button for it. The picture is drawn on this device from what the ending screen
// already showed: its art, its title, its last paragraph, the Commander's name, and who is aboard or lost.
// Nothing is sent. The second tap opens the phone's own share sheet, or downloads the file where there is none.
// It reads run state and never writes it, and it draws no random numbers.

const ENDING_CARD_WIDTH = 1080;
const ENDING_CARD_HEIGHT = 1620;
const ENDING_CARD_MARGIN = 72;
const ENDING_CARD_CHIP = "Make a picture of this ending to keep or send. It's made on this device, and nothing is sent unless you send it";
const ENDING_CARD_READY = "Here it is. You can also press and hold the picture to save it.";
const ENDING_CARD_FAILED = "This browser would not make the picture. A screenshot of the ending works too.";
const ENDING_CARD_SAVED = "Saved to your downloads.";

let endingCard = null; // { blob, url, name }
let endingCardDrawing = 0; // a run left while its picture is being made must not get it back

function endingCardFacts() {
  const text = id => { const el = document.getElementById(id); return el ? String(el.textContent || "").trim() : ""; };
  const paragraphs = text("ending-text").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  const callsign = String(state.commanderCallsign || "").trim();
  return {
    title: text("ending-title"),
    commander: callsign ? `Commander ${callsign}${before() ? `, ${before().card}` : ""}` : "", // SUN-COMMANDER-PAST-01
    day: runDayWords(state.flags.day), // SUN-DAYS-RUN-01
    closing: paragraphs[paragraphs.length - 1] || "",
    aboard: Object.keys(crew).filter(isAlive).map(crewFirstName),
    lost: [...new Set(state.dead)].map(crewFirstName),
    art: currentEndingArt
  };
}

// Words onto lines no wider than `width`. A single word that is wider still gets its own line.
function endingCardLines(measure, text, width) {
  const lines = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && measure(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

// The blocks of text from the bottom of the card up, each at the largest size that leaves the picture room.
function endingCardLayout(ctx, facts) {
  const mono = '"Share Tech Mono", Consolas, "Courier New", monospace';
  const prose = '"IBM Plex Sans", system-ui, sans-serif';
  const width = ENDING_CARD_WIDTH - ENDING_CARD_MARGIN * 2;
  for (let shrink = 0; ; shrink += 1) {
    const blocks = [];
    const add = (text, size, family, color, gap) => {
      if (!text) return;
      const font = `${size}px ${family}`;
      ctx.font = font;
      blocks.push({ font, color, gap, step: Math.round(size * 1.4), lines: endingCardLines(line => ctx.measureText(line).width, text, width) });
    };
    add("SUNSPLITTER", 30, mono, "#d16a6a", 0);
    add(facts.title, 84 - shrink * 4, mono, "#f0f2f5", 6);
    add(facts.commander, 34, mono, "#9aa3ad", 4);
    add(facts.day ? `The ship of ${facts.day}` : "", 30, mono, "#9aa3ad", 4);
    add(facts.closing, 42 - shrink * 2, prose, "#e4e7eb", 34);
    add(facts.aboard.length ? `Aboard: ${facts.aboard.join(", ")}` : "", 32 - shrink, prose, "#9aa3ad", 34);
    add(facts.lost.length ? `Lost: ${facts.lost.join(", ")}` : "", 32 - shrink, prose, "#9aa3ad", 10);
    const height = blocks.reduce((sum, block) => sum + block.gap + block.step * block.lines.length, 0);
    if (height <= ENDING_CARD_HEIGHT * 0.5 || shrink === 8) return { blocks, height };
  }
}

function drawEndingCard(canvas, facts, picture) {
  canvas.width = ENDING_CARD_WIDTH;
  canvas.height = ENDING_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0a0b0e";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (picture && picture.naturalWidth) {
    const height = Math.round(canvas.width * picture.naturalHeight / picture.naturalWidth);
    ctx.drawImage(picture, 0, 0, canvas.width, height);
  }
  const { blocks, height } = endingCardLayout(ctx, facts);
  const top = ENDING_CARD_HEIGHT - ENDING_CARD_MARGIN - height;
  const shade = ctx.createLinearGradient(0, top - 320, 0, top + 40);
  shade.addColorStop(0, "rgba(10, 11, 14, 0)");
  shade.addColorStop(1, "rgba(10, 11, 14, 0.94)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, top - 320, canvas.width, canvas.height - top + 320);
  ctx.textBaseline = "top";
  let y = top;
  for (const block of blocks) {
    y += block.gap;
    ctx.font = block.font;
    ctx.fillStyle = block.color;
    for (const line of block.lines) {
      ctx.fillText(line, ENDING_CARD_MARGIN, y);
      y += block.step;
    }
  }
}

// The ending's own picture, once it has loaded. Null when it never does: the card is drawn without it.
function endingCardPicture(src) {
  return new Promise(resolve => {
    if (!src) { resolve(null); return; }
    const picture = new Image();
    const give = value => { clearTimeout(timer); resolve(value); };
    const timer = setTimeout(() => give(null), 8000);
    picture.onload = () => give(picture);
    picture.onerror = () => give(null);
    picture.src = typeof lightPicture === "function" ? lightPicture(src) : src;
  });
}

function endingCardElements() {
  return {
    chip: document.getElementById("ending-card-chip"),
    button: document.getElementById("btn-ending-card"),
    preview: document.getElementById("ending-card-preview")
  };
}

function clearEndingCard() {
  endingCardDrawing += 1;
  if (endingCard) URL.revokeObjectURL(endingCard.url);
  endingCard = null;
  const { chip, button, preview } = endingCardElements();
  if (chip) chip.textContent = ENDING_CARD_CHIP;
  if (button) { button.textContent = "Make a picture"; button.disabled = false; }
  if (preview) { preview.classList.add("hidden"); preview.removeAttribute("src"); preview.alt = ""; }
}

async function makeEndingCard() {
  const { chip, button, preview } = endingCardElements();
  const drawing = ++endingCardDrawing;
  const facts = endingCardFacts();
  button.disabled = true;
  try {
    const picture = await endingCardPicture(facts.art);
    if (drawing !== endingCardDrawing) return;
    const canvas = document.createElement("canvas");
    drawEndingCard(canvas, facts, picture);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (drawing !== endingCardDrawing) return;
    if (!blob) throw new Error("no picture");
    const name = `sunsplitter-${facts.title.toLowerCase().replace(/[^a-z]+/g, "-")}.jpg`;
    endingCard = { blob, url: URL.createObjectURL(blob), name };
    preview.src = endingCard.url;
    preview.alt = [facts.title, facts.commander, facts.closing].filter(Boolean).join(". ");
    preview.classList.remove("hidden");
    button.textContent = "Save or send it";
    chip.textContent = ENDING_CARD_READY;
  } catch (e) {
    if (drawing === endingCardDrawing) chip.textContent = ENDING_CARD_FAILED;
  } finally {
    if (drawing === endingCardDrawing) button.disabled = false;
  }
}

async function sendEndingCard() {
  const { blob, url, name } = endingCard;
  const file = typeof File === "function" ? new File([blob], name, { type: blob.type }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return; // the share sheet was closed
    }
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  const { chip } = endingCardElements();
  if (chip && endingCard && endingCard.url === url) chip.textContent = ENDING_CARD_SAVED;
}

function endingCardButton() {
  return endingCard ? sendEndingCard() : makeEndingCard();
}

(function registerEndingCard() {
  if (typeof showScreen !== "function") return;
  const previousShow = showScreen;
  // The picture is let go as soon as What Remains is left, so it can never belong to another run.
  showScreen = function(id) {
    if (id !== "what-remains") clearEndingCard();
    return previousShow.apply(this, arguments);
  };
})();
