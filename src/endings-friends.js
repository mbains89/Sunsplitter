// Sunsplitter — endings-friends.js
// SUN-ENDINGS-FRIENDS-01: the last picture of an ending, when whoever you ended closest to is a friend, is of something that the two of you did in this
// run. It stands in the place of the general one (CLOSING_CLOSE, src/engine-endings.js), so no ending gets longer. Text only; it reads said_<word>,
// which the answers of src/hangouts-men.js, hangouts-women.js and hangouts-two.js write (src/hang-back.js). Without one, the general line stands.
// Every line has to be true whatever you answered, and in either telling of the scene. The living only, and nobody else aboard is named.

const FRIEND_CLOSING = {
  // src/hangouts-two.js (SUN-NEW-HANGOUTS-01)
  plaster: `Lena asked for a cast of your hand, in the end. It's on her desk, and it holds her cup. When you come in after the watch, she takes the cup out of it, and she fills it, and she gives it to you.`,
  boots: `Elias does your boots at night. You've never once heard him. Last night you did his, and you left them outside his door with the toes together. He's wearing them today, and he hasn't said a word. He keeps looking down.`,
  juggle: `Mira has put a steel nut on your desk. It's for when she comes in. You throw it, and she puts out her hand without looking, and it's there. Then she sits down, and tells you things.`,
  hide: `Some evenings Tomas isn't where he ought to be, and there's a pair of very big boots under a curtain. You look everywhere else first. It can take you half an hour. You can hear him trying not to laugh.`,
  leaves: `Amara still reads your cup. She turns it three times, and she holds it up to the light, and she tells you that you want an early night. It's always that you want an early night. She's always right.`,
  blind: `Jiro can find your door with his eyes shut now. He did it again last night, with the tea towel on. He knocked, and when you opened the door he was talking to the wall next to it. "Nearly," said Jiro.`,
  shirt: `Sela has a different shirt for every day now. She comes to your door in the morning, and she turns round once, so that you can see the back. She does not ask what you think. She waits until you have said it.`,
  tea: `Vess brings your tea at the end of every watch. You never have to tell her how you like it. She sits down with hers, and you ask her how it is, and she thinks about that for a long time.`,
  // src/hangouts-men.js
  rounds: `Most nights you walk the four o'clock round with Elias. He does the doors on the left, and you do the ones on the right. He always leaves yours until last, and he waits until he has heard the lock.`,
  wrestle: `When Elias sits down across from you, he rolls up one sleeve. Neither of you says anything. You put your elbow on the table, and so does he. You've never counted who's ahead. He has.`,
  ball: `There's a goal chalked on the wall outside your door. Tomas says that he can't think how it got there. Most evenings there's a thump, about knee high, and it's a ball made of socks, and he'd like to know if you're busy.`,
  drink: `Tomas has another bottle on the go. He won't touch it until you come. You both agree that it's lovely, and after that neither of you can feel your teeth.`,
  noodles: `On Thursdays Jiro makes noodles. He measures his, and he has given up measuring yours. They all go into the same pot. He has stopped trying to tell which is which.`,
  cards: `Jiro has a book with all of your games in it. He says that it's too early to tell who's winning. He's losing. He's at the table now, with a clean page, and he has dealt you in.`,
  // src/hangouts-women.js
  trolley: `Every so often, late at night, there's a knock at your door, and it's Lena with two trolleys. She says that it's a test of the wheels. She's sitting on one of them already, and it's pointing the right way.`,
  darts: `Lena keeps a box of old needles for you, with your name on the lid. When it has been a bad day, she doesn't ask about it. She draws a line on the deck with her foot, and she gives you the box.`,
  drop: `There's a ring painted at the bottom of the long shaft, with marks all round it, yours and hers. Mira climbs down on Sundays to measure them. She shouts the numbers up to you, and you both pretend not to mind.`,
  kettle: `Mira has made you a kettle, out of four other things. She comes every evening to see if it's still working. There has never been anything wrong with it, and she always stays for the tea.`,
  lies: `Amara still tells you three things at the end of the day, and only one of them is true. You've got quite good at it. Last night you got it wrong on purpose, to hear her laugh, and she knew.`,
  song: `Amara sings to the beans at the end of the day, and she leaves a gap in the second line. It's yours. If you're late, the gap gets longer, and the beans have to wait.`,
  swear: `Sela has learned to swear. She does it very clearly, and always at the same pump. Then she looks round for you, to see if that was right.`,
  race: `Sela races you up the long ladder in the mornings. She used to count the rungs. Now she looks back, about halfway up, to see where you are, and then she goes faster.`,
  tins: `Vess has one tin left with no label on it. She brings it to your door, and you both shake it, and you both guess. Then she takes it away again. Neither of you wants to know yet.`,
  run: `Vess runs the long corridor at the end of every watch, and you stand at the far end with your hand out. She has stopped asking for her time. She'd like to know if it looked fast.`
};
// The newest first: what each of them can have done with you, in the order in which it's looked for.
const FRIEND_DID = {
  lena: ["plaster", "trolley", "darts"], elias: ["boots", "rounds", "wrestle"], mira: ["juggle", "drop", "kettle"], tomas: ["hide", "ball", "drink"],
  amara: ["leaves", "lies", "song"], jiro: ["blind", "noodles", "cards"], sela: ["shirt", "swear", "race"], vess: ["tea", "tins", "run"]
};
function friendClosing(who) {
  const did = !isWary(who) && (FRIEND_DID[who] || []).find(word => state.flags[`said_${word}`]);
  return did ? FRIEND_CLOSING[did] : "";
}
