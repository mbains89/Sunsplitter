# SUN-FIRST-NIGHT-01: a mystery across runs (three proposals, and the one that was chosen)

Status: **ruled 2026-12-25.** Manraj chose the late boat (L-070). The other two are kept here as a record. Written against `44c39fe`.

## The gap

The game says that the breach happened and never says what it was. On the first night the docking ring was torn open, Marcus Rourke of the docking crew was hit by pieces of it, and Tomas's annex and Jiro's blister came off. Nobody aboard knows why, and nobody asks.

That gap is safe to fill:

- It's outside the five accounts of the cascade, which stay plural and unproved (ROADMAP §2).
- `docs/SUN_DAMAGE_CAUSE_PROPOSAL_01.md` listed five causes in general terms and was never ruled.
- What's already written, and used here: eleven strikes logged on the way up and 42 of 61 systems never signed off (the background notes), passengers left behind when the tube shut, a carrier that Vess has logged for eleven months, and Rourke, who "had the key to door six" (the game).

All three truths below leave these alone: who caused the cascade, who was chosen for a berth and why, how the Commander got aboard, and what Rourke was trying to say when he died.

## Three possible truths

### 1. The late boat (recommended, and the one that is built)

Twelve people were left on the wrong side of the tube when it shut. They took a small orange boat that was only meant for crossing the yard, and they caught up with the ship. They called. The ship thanked them for calling and told them that they were first in the queue. Rourke noticed. He lit the lamp outside door six, opened the door and threw them a line. They'd used everything they had to catch up, so they couldn't stop. The log says `DOOR 6. 12.` Everybody took it for the twelfth strike. It was how many there were to let in.

- **How it's found out:** ten clues of three kinds. It came from outside (the strike list, the paint, a slow push that leaned). There was somebody there (half of a seat-belt buckle, a caller on hold, a lamp that flashed, twelve warm bunks). Somebody here went to the door (the key, the lamp, the line).
- **For it:** nobody is to blame, which is what the rest of the game says about hurry. It gives the man who dies in the first ten minutes something that he did. Each clue is an ordinary object.
- **Against it:** it's the saddest of the three. It also shows what Rourke did, though never what he was trying to say. ROADMAP §2 calls his missing account load-bearing, so that needs your yes.

### 2. The ship did it to itself

One of the 42 systems that nobody signed off was the test for coming apart in an emergency. It was booked for the first night, and it ran. The ship logged `RESULT: PASSED`. There may be another one booked.

- **How it would be found out:** cuts that are too clean and point outward, a certificate with nobody's name on it, a calendar entry that repeats, the ship asking how the test went, bolts that were fired and not broken.
- **For it:** it's the funniest, and it makes the ship a character. It could lead to something that can be stopped in a later run.
- **Against it:** it's close to what players will guess first. It also needs a reason why later runs can't simply cancel the next one.

### 3. The other ship

The twin came alongside in the dark. It has the same paint, the same number and the same dent, and it was trying to dock with the only door it knew.

- **How it would be found out:** two sets of scrapes from the same door, a hull number that answers itself, Vess's eleven months of log (longer than this ship has had a crew), a second Rourke on a second list.
- **For it:** it's the strangest, and it ties up with the twin that's already on the course map.
- **Against it:** it leans on two of the five accounts that are locked as never settled. You'd have to reopen that lock.

## What it does

- **In a run:** three things to notice, one in each third of the run. Each is a paragraph at the end of a scene that nearly every run passes, and one more order there, to look closer. Looking is free. It takes the place of another order, so there are no new scenes and no added screens.
- **Between runs:** what was found is kept on the memory board under "The first night". The board asks what tore the ring open and gives four answers. A wrong answer meets something that you've already found. The right one has to be shown, with two clues of each kind. Then the whole account is printed, over an existing picture of the ship.
- **Afterwards:** one line in the first scene of later runs, when you look at Rourke's hands.
- **How long it takes:** someone who always looks can show the answer after three or four runs.
- **Since SUN-LATE-BOAT-PAYS-01 (2027-01-01):** looking is free and takes no order's place, a page after the run asks the question, a player who looks can show the answer after the second run, and the run after that goes by door six. How it works now: `src/first-night.js`.
- **It changes no outcome** (L-054), counts nothing and never says how much is left to find (L-065).

## Small calls, each reversible

1. Clues come in a fixed order, unseen ones first. No clue is given twice.
2. Someone who has died never gives a clue, so a run can hold fewer than three.
3. Today's ship has the same three clues for everybody, so one of them may be a clue that you already have.
4. The answer can be changed as often as you like.
5. A right answer without enough to show for it gets "Perhaps", and one line about what's missing.
6. The twelve aren't named or counted among the dead.
7. "Forget this ship" clears the page. Clues that belong to a saved run come back when a run from that save ends.

## If it ever changes

Changing the truth later means new clue texts and answers in `src/first-night.js`. The clue-keeping, the board page and the checks stay.
