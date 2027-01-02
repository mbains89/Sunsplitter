// Sunsplitter — keepsakes.js
// SUN-SHELF-01 (L-054): the shelf. A run can leave one small object behind for each thing that happened in it, and the memory
// board keeps them from run to run. Outside a run only: nothing here is shown, counted or read while a run is being played,
// so it is not an inventory. Nobody is told what else could be on it, or how much there is.
//
// KEEPSAKES: id, whether this finished run leaves it (its flags), and what the shelf says. The ids go into the ship memory
// store (src/ship-memory.js, `kept`) when a run ends; the words stay here. No crew member is named on it, because it outlives them.

const KEEPSAKES = [
  // SUN-EARLY-EVENTS-01, src/scenes-90.js
  ["blanket", f => f.mouse === "berthed", "A blanket, two inches by three."],
  ["bean", f => f.mouse === "free", "One bean, with tooth marks in it."],
  ["certificate", f => f.course_done === "all", "A certificate for lifting a box."],
  ["screws", f => f.course_done === "broken", "Two screws from a door that wouldn't open."],
  ["fuse", f => f.birthday === "cake", "A birthday candle. It's really a fuse."],
  ["pipe", f => f.hum === "kept", "A length of pipe that plays one note."],
  // SUN-COMMANDER-PAST-01, src/scenes-111.js to 114
  ["bell", f => f.before === "bench" && !!f.before_did && f.before_did !== "none", "A bell off a galley timer, on a folded cloth."],
  ["flask", f => f.before === "yard" && !!f.before_did, "A flask with a dent in it, about the size of a forehead."],
  ["stopwatch", f => f.before === "boat" && !!f.before_did, "A stopwatch. It smells of the middle of the night."],
  ["biscuit", f => f.before === "coat" && !!f.before_did, "A brass disc off a collar. It says BISCUIT."],
  // SUN-SMALL-GAMES-01, src/scenes-91.js to 94
  ["tag", f => ["straight", "red"].includes(f.locker_end) || (f.locker === "cut" && ["supper", "berth", "shared"].includes(f.locker_end)), "A steel locker tag, number 16."],
  ["letter", f => f.locker_end === "supper" && f.locker !== "cut", "A letter that starts COMMANDER and ends SORRY."],
  ["bottle", f => f.locker_end === "poured", "An empty bottle. The skull on the label is smiling."],
  ["parcel", f => ["berth", "shared"].includes(f.locker_end) && f.locker !== "cut", "A very small parcel, in paper with stars on it. It says JUNIE, 18."],
  ["flag", f => ["one", "early", "last"].includes(f.shop), "The flag off a crate of beans."],
  ["badge", f => f.shop === "worked", "A badge that says HELLO! I'M NEW HERE!"],
  ["bill", f => f.shop === "owed", "A bill for four hundred and eleven dollars and sixty cents."],
  ["brush", f => f.duct === "free" || f.duct === "job", "A worn-out little brush."],
  ["switch", f => f.duct === "parts", "A switch, with a label that says THANK YOU."],
  ["saucer", f => f.duct === "stuck", "A very clean saucer."],
  ["pawn", f => ["finished", "galley", "helped"].includes(f.chess), "A black pawn, worn smooth."],
  ["tape", f => f.wakeup === "kept" || f.wakeup === "plain", "A loop of tape. It's your voice, first thing in the morning."],
  ["sock", f => f.wakeup === "knock", "A gray sock, with the shape of a speaker still in it."],
  // SUN-LOST-PROPERTY-01, src/scenes-103.js
  ["postcard", f => f.lost_end === "pinned" || f.lost_end === "pocket", "A postcard of this ship, seen from the outside. WISH YOU WERE HERE."],
  ["lid", f => f.lost_end === "swap", "A lid that says LOST PROPERTY. The LOST has been crossed out."],
  ["king", f => f.chess === "quiet" || f.chess === "resigned", "A white king with a magnet in him. He won't lie down."],
  // L-066, the new branches
  ["leaf", f => !!f.tug_tree, "A leaf from a lemon tree. It still smells."],
  ["complaint", f => f.dawn_box === "kept", "A complaint about the soup, with an answer."],
  // SUN-COURSE-MAP-01 and the places on the map
  ["receipt", f => f.tender === "signed" || f.tender === "rourke", "A delivery receipt. It hopes that you'll have a good weekend."],
  ["mail", f => f.relay === "given" || f.relay === "opened", "A printed letter. The folds have gone soft."],
  ["boot", f => f.barge === "boots", "One small boot. It has never been worn."],
  ["robe", f => f.suite === "bath", "A white robe with a heart on the pocket."],
  ["prices", f => f.suite === "bar", "A price list from a very small fridge."],
  ["seven", f => f.sail === "told" || f.sail === "won", "A number 7, drawn from memory."],
  ["form", f => f.customs === "signed" || f.customs === "all", "A customs form for one hundred forty thousand and six children, stamped."],
  ["comb", f => f.hive === "aboard", "A piece of wax with nothing in it. Every hole has six sides."],
  ["jar", f => f.hive === "honey", "A honey jar, washed. It still smells of honey."],
  ["cup", f => f.diner_end === "open", "A paper cup from an all-night diner."],
  ["mirror", f => f.mirror === "cut", "A piece of mirror, no thicker than a hair."],
  // SUN-CREW-LIVES (L-069), src/scenes-81.js to 88
  ["poppy", f => f.poppies === "kept", "A dried poppy head. It rattles."],
  ["rye", f => f.eaten_row === "crossed" || f.eaten_row === "added", "A twist of paper with one grain of rye in it."],
  ["clocks", f => f.half === "signed" || f.half === "told", "Two clocks. One of them is wrong by half a second."],
  ["fan", f => !!f.spoon && f.way_mira !== "amara", "A wooden spoon. There are fan marks all down one side."],
  ["burnt", f => f.way_mira === "amara", "A wooden spoon, burned black as far as the bowl."],
  ["green", f => !!f.phrases_end, "A card with eleven greetings on it, in green ink. Don't read them out."],
  ["hairs", f => !!f.cat_end, "Three gray hairs. They're off a brush."],
  ["pencil", f => !!f.ifme_end && f.ifme_end !== "burned", "A pencil on a string, very short."],
  // SUN-PLACES-BACK-01, src/scenes-100.js: a place that came back
  ["survey", f => f.place_back === "tender" && f.place_did === "first", "A customer survey, filled in. Everything is a five."],
  ["kettle", f => f.place_back === "relay", "A note that says the kettle is off."],
  ["spoon", f => f.place_back === "knock", "A teaspoon. It's very clean."],
  ["tin", f => f.place_back === "diner", "A pie tin, as big as a hatch cover."],
  // SUN-SMALL-MATTERS-01, src/scenes-97.js to 99
  ["roll", f => f.matter === "roll" && f.matter_end === "here", "A very long list of names. Somebody has said \"Here\" next to all of them."],
  ["house", f => f.matter === "dream" && f.matter_one === "drawn" && !!f.matter_end, "Some old charts that fit together into a house. There's one gap."],
  ["tooth", f => f.matter === "tooth" && !!f.matter_end, "A tooth in a jar. The label says COMMAND."],
  // SUN-SHIP-MIND-TRIAL-01, src/ship-mind.js, and SUN-PAWS-TRIAL-01, src/paws.js
  ["panel", f => !!f.mind_three && f.mind_three !== "cut", "A strip of paper from the panel by your bed. It says GOOD MORNING, and then your name."],
  ["cutters", f => f.mind_three === "cut", "A pair of cutters, and ten centimeters of blue cable."],
  ["collar", f => !!f.paws_name, "A very small collar. The tag says BERTH 212."],
  // SUN-NICO-TRIAL-01, src/nico.js
  ["spoonful", f => !!f.nico_end && f.nico_end !== "lost", "An empty peach tin, scraped very clean."],
  ["peaches", f => f.nico_end === "lost", "A tin of peaches. Nobody has opened it."],
  // SUN-GABRIEL-TRIAL-01, src/gabriel.js
  ["lockup", f => !!f.gabriel_end && f.gabriel_end !== "dead", "The key to the lockup. Nobody has used it for months."],
  ["bowl", f => f.gabriel_end === "dead", "A clean bowl, with one edge scraped by a slot in a door."],
  // SUN-CRISIS-BRANCHES-01, src/scenes-101.js
  ["scraper", f => f.breath_answer === "alone", "A scraper made out of a tray rail. It's worn down on one side."],
  ["rules", f => f.breath_answer === "oneroom", "A strip of tape. It says ONE LAMP. NO RUNNING."],
  ["rota", f => f.breath_answer === "bled", "A rota for six days, with every hour ticked."],
  ["glove", f => f.custody_answer === "alone", "A left-hand glove, burned white at the fingertips."],
  ["line", f => f.custody_answer === "steam", "A cup with a line drawn on it, a long way down."],
  ["warm", f => f.custody_answer === "shares", "A door sign that says 39 degrees."]
];
const KEEPSAKE_IDS = KEEPSAKES.map(([id]) => id);
const KEEPSAKE_WORDS = Object.fromEntries(KEEPSAKES.map(([id, , words]) => [id, words]));

// What a finished run leaves behind, by its flags.
function keepsakesOf(flags) {
  return KEEPSAKES.filter(([, left]) => left(flags || {})).map(([id]) => id);
}
