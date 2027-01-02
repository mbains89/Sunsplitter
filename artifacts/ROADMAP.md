# Sunsplitter — Official Enforceable Roadmap

`SOURCE main@8d23109b · RUNTIME c3626434add931b4a8e164febb5c1c7b46bf9471 · TASK SUN-ROADMAP-TIP-SYNC-04 · MODE proposal`

**Steward:** Lead (Claude, per `AGENTS.md` v2, 2026-11-05). The Grok program-office header below is history; read Grok/Build as Lead.
**Implementation authority:** none. This file authorizes no code, leftover drain, ticket remint, close-out, tag, certify, Netlify, or publication beyond landing this docs PR.
**Close-out ruling (Manraj, 2026-11-05):** close out now. Executed as PR #492 (`version/0.30.1-main-closeout.1` → `main`, merge commit `e5a71fc342f0d4bb151ccee92e989b65e2d0ab5a`, all three `main` gates green). Every "no main close-out" hold below is satisfied for that close-out only; the next close-out again needs Manraj's go. No tag, release, deploy, Netlify or certification came with it.
**Growth ruling (Manraj, 2026-11-05):** the *Sunsplitter Feature Roadmap Proposal* is approved in full, each decision as the lead recommended. Four growth waves now sit between 0.36 and the external review (§14A); the review, cohort, commercial and rehearsal versions move to 0.41–0.44 (§4). The sub-locks it opens are recorded as L-050–L-056 in `LOCKS.md`; their language is in §2 and §14A. This ruling authorizes ticket PRs on the work branch for the waves in order. It mints no version paint, and it is not a close-out, tag, deploy, Netlify or certification go.
**Prepared against GitHub `main`:** `8d23109b63b844e0703fb36643f14b91b8800c90`.
**Candidate planning runtime:** `version/0.30.1-main-reconcile-ci.1@c3626434add931b4a8e164febb5c1c7b46bf9471` (after PR #345 Still Burning).
**Player-facing version paint:** keep honesty with live tip (do not invent mint/certify 0.36). Last certified baseline remains `0.28.1d`.
**Release posture:** `NO-PUBLISH / NOT_CERTIFIED`.

## SUN-ROADMAP-PLAN-01 — Finish 0.36 → plan 0.37 (prose only)

Decision gates (labeled; not OPEN):
1. **0.36 PC Readiness** — close remaining tip-named 0.36 pack/playtest-gate items on the work tip; no invent OPEN; no mint/certify unless owner OPEN names it.
2. **0.37 External Review** — planning target after 0.36 readiness; design/review prose only until owner OPEN. *Superseded 2026-11-05:* External Review now executes at 0.41; 0.37 is Wave 1, Deeper Crew (§14A).

This section does not mint 0.36 or 0.37 and does not authorize Netlify pins.

---

## 1. Authority and change-control law

### Domain authorities

| Question | Authority |
|---|---|
| What is approved next, in what order, and with what exit criteria? | `artifacts/ROADMAP.md` |
| What has actually shipped and what is the active release state? | `artifacts/PROJECT_STATUS.md` |
| What bytes and behavior exist at a revision? | Git at that exact revision |
| What version was released or deployed? | Immutable tag, GitHub Release, artifact digest, and a named deployment record |
| What is character/canon/voice truth? | `CHARACTER_BIBLE.md`, `VOICE_CARDS.md`, `FABLE_BRIEF.md`, and explicitly locked cascade/minted-phrase documents |
| What is art truth? | `ART_RULES.md`, `ART_REQUESTS.md`, the CURRENT portrait manifest, and exact image bytes |
| How is work executed? | `AGENTS.md` and the governed branch/PR law below |

When documents disagree:

1. Code and assets at the pinned runtime are observed behavior; contradictions are reported, not hidden.
2. `PROJECT_STATUS.md` wins for shipped/current `main` state.
3. `ROADMAP.md` wins for approved future scope and order.
4. `LOCKS.md` controls dispositions; this roadmap carries the full approved language.
5. Domain documents control craft detail unless a later recorded lock supersedes them.
6. A newer exact GitHub revision wins over pasted text, memory, a browser observation, or a local ZIP.

### Required session declaration

Every lead or helper-chat deliverable (and, historically, every Grok, Fable, Build, Art, or GPT deliverable) begins with:

`SOURCE main@<sha7> · RUNTIME <sha7> · TASK <id-or-session-type> · MODE <review|proposal|implementation|verification>`

It also states role, files read, and whether implementation is authorized. If the named revisions or required authority files cannot be read, stop rather than substitute memory.

### Who may change the roadmap

- Manraj is the only product, canon, commercial, and unresolved-gate approval authority.
- The lead (Claude, per `AGENTS.md` v2) records owner-approved sequence and lock dispositions; the lead does not self-approve.
- Any approved role may draft a roadmap patch. No AI may directly edit `main` or convert its recommendation into a lock.
- Roadmap changes land through one-concern PR review on the version lane. A documentation merge creates no gameplay, release, certification, publication, or deployment credit.
- GitHub issues, PRs, playtest reports, model reports, and screenshots are evidence and execution records, not competing authorities.

### Write and preview law (2026-09-01)

- Write authority is the version lane `version/0.30.1-main-reconcile-ci.1`, not `main`.
- GitHub merge-commit is the default land path for ticket PRs into that lane.
- Do not promote the lane onto `main` without Manraj's go. (Given 2026-11-05; executed as PR #492, `main` @ `e5a71fc`.)
- Leave PR 45 and draft PR 46 untouched.
- Do not certify this lane. Last certified remains `0.28.1d`.
- Netlify fires only when Manraj names an exact SHA. No auto-Netlify. Observed 2026-11-05: production is deploy `6ab363f139fc952b12339989` at commit `0e7535d`. The live preview at deploy `6a974ce6083c96103110b960` is not certification and is not a close-out.
- Do not leftover-drain. Closed 0.30.1 / 0.31 / 0.32 work is not reopened as a new queue.
- Playtest bugs Manraj reports during 0.33 stay one-PR tickets on 0.33. They do not mint a new version.

### Status vocabulary

| Label | Meaning |
|---|---|
| **OBSERVED** | Present at an exact revision; no shipped/release claim implied |
| **LANDED ON VERSION LANE** | Merge-committed into the candidate lane; not on `main` and not certified |
| **SHIPPED** | Present on `main` and recorded by STATUS; not automatically released or deployed |
| **RELEASED** | Proven by immutable tag and GitHub Release at an exact commit with artifact digest |
| **DEPLOYED** | Proven by deployment record tied to the released commit and digest |
| **LOCKED** | Owner-approved scope/order; implementation may proceed when entry gates pass |
| **DECISION GATE** | Blocked until the named owner choice is recorded |
| **CANDIDATE** | Worth testing or scoping; not promised scope |
| **HUNCH** | Unconfirmed finding; verify on the current authority before ticketing |
| **HELD** | Deliberately unscheduled; do not implement |
| **DEFERRED** | Valid concern assigned to a later gate or version |
| **OUT** | Excluded before 1.0 |

---

## 2. Permanent product, canon, and implementation locks

These rules survive every version unless Manraj explicitly reopens one and Grok records the disposition.

### Product and canon

- Sunsplitter is a short, grim narrative-survival browser game. The player commands a damaged colonization ark after Earth's sudden cascade.
- The ship is a full O'Neill cylinder. Interior art uses rectangular rooms, bays, and straight corridors; no curved-ring interior architecture.
- Named non-player cast is exactly nine: Lena, Elias, Mira, Tomas, Amara, Jiro, Sela, Rourke, and Vess. Rourke dies early; Vess arrives later. No permanent character may be added. **L-051 (2026-11-05):** Story growth II widens the existing Landfall and Yellow Circle endings into full routes with this cast; a new post-ending act with its own cast is rejected.
- **Commander identity (L-025, Option B):** player-shaped, second person, faceless, no portrait, gender assignment, or identity system. Reproductive facts are handled deliberately. Manraj opened one part of this on 2026-12-25: the player may pick what the Commander did before the ship (L-071, §14A). Face, portrait, gender and name stay out. Since 2027-01-01 (Manraj, playing: "arent we trying to not show commander") views from behind count too: outside the romance scenes a new picture shows what the Commander sees, with the Commander's hands at most. The older pictures are replaced as Manraj picks.
- Constants do not drift: `04:19:07`, Tube 3, 214 berths, change orders 4417/4491, 61/19/42 systems, manifest tiers 1–4, nine through the hatch, spoken embryo residue **one hundred forty thousand and six**, and ship name `Sunsplitter`. HUD `embryos` remains a 0–100 pressure meter, not a headcount. Named line remains E-6103 Noor, Jakarta.
- Earth departure remains a colonization mission overtaken by a sudden cascade measured in hours to roughly two days. The official account appears first; contested truths remain plural.
- Fixed event order was an accepted pre-1.0 limitation until Manraj reopened it on 2026-12-24. Two groups of events now come in a different order each run (L-067, §14A).

### Causality and consequence truth

- Resources must gate, kill, or produce an authored consequence. No silent clamps, decorative costs, phantom credits, or unpaid advertised costs.
- Every rendered scene leaves at least one legal enabled exit. A resource gate may not hard-softlock the run.
- Dead or unrecovered characters never speak, act, appear as present, vote, pair, contribute effects, or receive present-tense credit.
- Endings and reflections cite only facts from the current run. No counterfactual, score, moral grade, or invented betrayal.
- Full survival after the opening remains possible, though not necessarily easy or common.
- Delayed consequences cite their cause diegetically when they land.
- Immediate advertised costs and unmet requirements may be shown honestly. Future narrative consequences are never labeled as “important” or scored.
- Future versus Living remains the central ideological tension; leadership and ideology remain separable.

### Romance and adult-content locks

- Romanceable women are Lena, Mira, Amara, Sela, and Vess.
- If alive, eligible, and not declined, she initiates; the player must explicitly reject. First offers have no affinity/trust hard gate.
- Acceptance creates relationship debt and scarce private attention through existing state, not a visible system.
- Sela is fully adult, age 20, with legible high-trust boundaries. Vess remains shorter, uses a different currency, stays asymmetric, and retains power.
- Adult and explicit content is permanent. Distribution constraints do not silently soften canon.
- No exclusivity meter, jealousy system, morality bar, romance score, or relationship dashboard.
- **L-050 (2026-11-05):** a pursued romance runs to a named end state: her offer, the private attention it costs the ship, and a late callback where that debt lands inside a hard decision, with a last scene consistent with the epilogue. Existing flags and trust carry it; no new meter. A dead or unrecovered partner ends the arc where she died, and the epilogue says so.
- **L-040 (2026-11-23), nudity filter:** a reader setting covers nudity in pictures. It is off by default, so the game is unchanged unless the player turns it on.
  - Pictures only. Scene text is not changed. The player chooses the filter, so adult content is still never silently softened.
  - No new art. A covered picture is blurred or swapped for a picture already in the repository. Muse lists the pictures that show nudity before the setting is built.
  - Manraj opened it from his own playtest. This replaces the 2026-11-05 hold (D6), under which the breast-cover/explicit-content toggle waited for the stranger playtest.

### Architecture and data shape

- Pure static site: HTML, CSS, and JavaScript; no backend or required build step. **L-053 (2026-11-05)** opens one exception: an anonymous choice counter behind a serverless function on the existing host. It stores which choice was taken at a scene and nothing about the player, shows its count only after the player has chosen, and the game stays fully playable with the function down or blocked. No accounts, no cloud saves, no other backend.
- Scenes remain pure data registered through JavaScript globals. A scene contains only `text | choices | onEnter | image` plus its registration key.
- `onEnter` is the scene-level write hook. Rendering is side-effect-free.
- **L-057 (2026-11-06), choice replies:** a choice may carry `reply`: one to three short lines shown once at the top of the next screen. Each line is narration or `{ who, text }` for a crew key.
  - It is presentation only: never written to state or the save, not replayed on Continue (but for one that had not been read yet, L-124) or a re-render, and dropped when the choice ends the run.
  - The engine drops a line whose speaker is dead or unrecovered when the screen renders. Narration never names someone who may be absent.
  - No other choice key is added, and a scene still contains only `text | choices | onEnter | image`.
- The engine stays thin. No TypeScript, framework, bundler, or component rewrite before 1.0, and no mechanical split of `src/state.js` before 1.0.
- **L-124 (2027-01-01), an answer that wasn't read is shown again:** if the phone closes the game while the answer to an order is being read, the run opens on it again, with what was chosen and what it moved. It is kept with the run's backlog, beside the save and not in it, only until the reader has gone on. No scene, ending or export reads it.
- **L-043 (2026-11-11, confirmed 2026-11-14), engine split:** `src/engine.js` may be split into several plain script files. `index.html` loads them as classic scripts; there is still no bundler and no build step.
- **L-101 (2026-12-30), a light copy for the live site:** the files that go to the live site may be a copy of the repository's own without the comments and the spaces that lines begin with, made by `scripts/build-live-copy.mjs` with nothing to install. The repository still runs exactly as it is written, and nobody needs the copy to work on the game or to play it. The copy changes no name, string or picture.
- **L-102 (2026-12-30), one script file on the live site:** the same copy may also put the scripts of `src/` one after the other into one file, in the order that `index.html` loads them. That is all it does: no module system, no renaming, nothing left out. In the repository they stay separate files, and "no bundler" stands there.
- **L-123 (2027-01-01), the styles inside the page on the live site:** the same copy may also put the stylesheets of `css/` into `index.html` itself, in loading order. Nothing can be shown before the last stylesheet is there, and that one used to come behind the whole game script: on a slow connection the first screen took seven seconds, and now takes about half a second. No rule changes but the address of a font. In the repository they stay separate files.
  - The tooling reads the engine as `src/engine.js` plus any `src/engine-<part>.js` that `index.html` loads: the headless harness, the checks that read engine text, and the repo guards. Part files take that name.
  - This is the separate approval the §16 register named, and it covers `src/engine.js` only. A split of `src/state.js` stays deferred until after 1.0 or a separate approval.
- No combat loop, mining, inventory, crafting, quest log, skill tree, visible gameplay dashboard, or new management system.
- **L-061 (2026-12-22), hub return key:** one per-run flag, `hub_elias_hour`, is written when the player takes Elias's hour from the post-vault corridor. Only that corridor's text reads it, so its first-visit paragraph prints once a run. His hour stays offered from the first visit. No counter, no meter.
- New state keys require a recorded lock and same-change registry/schema coverage. Never invent keys speculatively.
- Every changed scene declares live preconditions, exhaustive writes, death exposure, dead-speech/appearance checks, and image status.

### UI and save model

- Mobile-first remains the primary composition through 0.35. PC at 0.36 is a second composition of the same build, not a port.
- The picture stays still. On a phone held upright the words stand on it (L-110); elsewhere the text scrolls beside or below it.
- Choices remain stacked, legible, and touch/keyboard safe. There is no platform-specific story branch.
- Primary interface is scene text, context, choices, and minimal utilities—not a conventional HUD, dashboard, notification layer, or quest surface.
- Disabled choices disclose an honest reason. They do not disappear in ways that falsify cost or causality.
- **L-106 (2026-12-30), costs on the button (replaces the default of L-058, 2026-11-06):** every open choice says what it costs and what it gives the ship. Whose trust it moves is told only after the order.
  - A reader setting on the title and in the meta bar takes the tags off.
  - Disabled choices keep their honest reason, and a trust lock names a living, recovered person or no one.
  - Nothing is clamped or hidden after the fact (L-021).
- **L-110 (2026-12-30), the turn (`src/turn.js`, `src/conversation.js`):** on a phone held upright a scene is read on its picture, a line or two to a tap, and its buttons come last. No word of a scene is left out.
  - "Picture only" takes the words off the picture at any time. "Show all" and "Read back" have the whole text.
  - Whoever speaks is named, with their face, wherever that's certain. A name that isn't certain isn't shown.
  - `asks: () => [{ who, say, answer }]` holds up to two questions. They cost nothing, decide nothing, and wait behind one "Ask" button.
  - The top bar shows crew, hull, cohesion and supplies. The embryos show on a choice that costs them, and in the Menu.
  - One typeface, one gold button to a screen, and each reader setting in one place (Settings, from the title or the Menu).
- **L-111 (2026-12-30), free time (`src/free-time.js`):** when nothing needs the Commander, everybody's face is on the screen, all the same size, in the room where they are (L-119). A tap opens somebody's page, with what the two of you can do now. `HANGOUTS` holds what can be done at any time, and `ownReady` brings their own story there.
- **L-112 (2026-12-31), the menus of the top bar (`src/top-bar.js`):** crew, hull, cohesion and supplies each open with a tap, one at a time, and a tap beside the open one only closes it. Hull, cohesion and supplies list what moved them, newest first, and the list always comes to the number. Crew has a row for each person. No menu says what a number does to an ending.
- **L-113 (2026-12-31), their opinion of you (`src/opinions.js`, and the late emergencies in `src/opinion-alarms.js`):** wary of you, not sure about you, trusts you, devoted to you. It comes from trust, closeness, promises and the big orders, and is worked out from the save each time, so an older run has it too.
- **L-115 (2026-12-31), the picture first (`turnPictureFirst` in `src/turn.js`):** on a phone held upright, the first time a run shows a picture it stands alone, and a tap starts the words. The next time the same picture comes, the words are there at once.
- **L-116 (2026-12-31), who dies of a choice (`src/who-dies.js`):** a button that kills somebody says who, in red, and a button that leaves somebody behind says "Risks a life". A new order that kills needs its row in `WHO_DIES`.
- **L-117 (2026-12-31), free time in weeks (`src/weeks.js`):** a new run has the flag `evenings`, and it replaces the one pool of visits (`SPINE_HOURS`). What takes two evenings is in `WEEK_LONG`. The end of a week leaves `week_wait` and `week_cold`, and whoever is in `week_cold` thinks less of you (`WEEK_COLD_BY`, `src/opinions.js`). After the weeks, whoever you're with still has a door open. A run without the flag plays as before.
- **L-118 (2027-01-01), no hull and no food (`src/run-dry.js`):** in a run with big orders `dry_hull` and `dry_food` take the place of `hull_spent` and `stores_bare` (L-067), which stay for older runs. `DRY_AT` and `DRY_WARNS_AT` are the two lines; `dry_told` says which warning has been given; `hull_end` and `stores_end` say how it went, and are read by the endings, the supper and the opinions. An order with a red sign gets it from `dryFate`, never from a field of its own. **SUN-FAIR-NUMBERS-01 (no new lock):** two more warnings live there (`AHEAD`), each said once a run on the same screens and never beside one of those two: the crew will split up (cohesion at 25 or less; under 30 is where the endings part), and, once the vault was kept, the ship or the crew isn't fit to land (`LANDING_TAKES`, which `landfallObstacle` reads too). `told_ahead` says which has been given. The menus of hull and cohesion say the same.
- **L-119 (2027-01-01), the ship you look into (`src/ship-alive.js`, `src/ship-people.js`, `src/moving-light.js`):** it stands in the place of the page with eight faces (L-111) and of the six buttons for the shut rooms (L-073). The scene's own buttons are still the orders: the ship carries copies of them. `shipWhere` says who is where, worked out from the run and never saved. `SHIP_SPOTS` holds who can be where, doing what; `SHIP_TRACES` what a run leaves behind; `SHIP_ALARMS` where an emergency starts, so a new emergency needs its row. Another ship design changes `images/ship_hull.webp` and `SHIP_SHAPE`, and nothing else.
- **L-121 (2027-01-01), a close crew carries the price (`src/ask-the-crew.js`):** while cohesion is `CLOSE_CREW` or more in a run with big orders, a decision with a row in `ASK_THE_CREW` has one more button. It copies one of the scene's own orders (`as`), goes where that one goes and writes the same, at a price of its own, and `crew_carried` counts how often. `who` must be alive and not wary of you; `near` must be alive. A new big decision can have a row: it has to give the ship as much as the hard order does and cost more cohesion. One new thing a screen: it isn't there beside an order of a later run (`src/other-orders.js`), or on a screen that has `ASK_ROOM_FOR` buttons (five) already. In the same way, a habit's button (`src/habits.js`) takes the place of the order that it copies where there are `HABIT_ROOM_FOR` (seven) or more (SUN-LATER-UPDATE-01).
  - A choice may ask for one: `requires: { opinion: { elias: "unsure" } }`. It stays on the screen, shut, with "Elias won't do this for you." under it. There is always another order left.
- **L-114 (2026-12-31), fewer choices that count (`src/big-orders.js`, `src/shorter-run.js`):** a new run has the flag `orders: "big"`. In it only the orders in `BIG_NUMBERS` and `OWN_NUMBERS` move hull, cohesion and supplies; the weighing takes the numbers off every other choice, and trust, closeness and flags stay.
  - Four side stories are drawn with the run (`early_side`, `side_long`, `side_small`, `side_turn`), and `sides_was` remembers who has waited longest. A new side story goes in one of the four lists.
  - A small step around an order is told in a line or two on the next screen (`STEPS`). A run without the flag plays every screen, as before.
  - Nobody dies of a refusal. Landfall needs six who are willing (`willingCount`), where it needed six alive.
- **L-059 (2026-11-06), paced reveal (D15):** scene text arrives one paragraph at a time by default, with Read on kept in view, Show all, and a paced/instant reader setting.
  - Resume, re-render and Continue show the scene whole. Choices appear after the last paragraph.
  - The plate may push in slowly inside its frame, only within the crop Muse has cleared, and never under reduced motion.
  - The setting is per-browser presentation, not save state.
- Autosave/Continue discloses enough metadata to earn trust without exposing hidden consequence state.
- Saves remain local and account-free through 1.0. Cloud saves are out. **L-052 (2026-11-05):** three named local slots plus the existing export; the current single slot becomes slot 1 and legacy saves migrate without loss.
- **L-054 (2026-11-05), cross-run memory:** the ship may carry a small, named set of facts between runs (endings reached, crew lost, plates seen, the memory board, the great forks taken) in its own state namespace. Cross-run facts never change a scene's outcome; a second run is never easier because of a first. They surface only on the title, tone and wake screens, the post-run memory board and the gallery, and as one line at a few named places in a later run (L-065, 2026-12-24), never inside an ending. **L-055:** once a run has ended, the title may offer a start from Act 2 or Act 3 using that run's own state at the act boundary; it grants nothing a fresh run could not reach.

### Art and presentation

- Official character identity is the CURRENT Batch A/tank-top portrait set plus verified locked bytes.
- **L-029:** `images/vess.jpg` is Vess's sole official face; downstream plates must match it. Discarded porcelain/Commander-face plates are not identity-valid.
- **L-030:** Mira has ice-blue irises, dark-brown hair in a messy bun, olive/tan clean skin, and no Amara-style freckles.
- Plate ratio remains 784×1168. No baked names, ship names, production labels, system copy, or ending text.
- Commander depictions are hands, back view, or silhouette only.
- Group plates default roster-ambiguous; at most two identifiable faces unless exact living-roster preconditions make more honest. Unrecovered is treated as dead.
- Lethal plates show the pre-commitment choice; recovery plates carry the cost, not rescue warmth.
- Reuse/rewire is preferred to generation. No art volume before the corresponding scene is written, gated, and version-locked.
- Art is approved in target mobile/desktop composition, not as an isolated full-size image.
- Generation is bounded: one request card and one job per reference; verify references and hashes; generate four bases; triage; allow at most two controlled edits; restart rather than endlessly mutate. Default output budget is six.
- Before wiring, perform identity, lighting, crop, mobile-legibility, roster-honesty, rectangular-interior, and moderation-line QA.
- **ART-R2 remains HELD**, except as opened by Manraj on 2026-11-05 for people-free fallback plates only: the held reserve's empty berths, observation and vault plates stand in when a face-gated plate's crew are dead or absent (SUN-ART-R2-FALLBACKS-01). Any other art-identity audit batch, regen, unwire, or new wiring campaign still waits on his go.

### Cascade and voice locks

- The cascade background spine and its five contested lanes remain plural forever. Artifacts corroborate; no scene or ending proves or collapses a lane. L-075 answers one question inside the security lane, whose order sealed the tube, and nothing else.
- Mira's change orders and Jiro's contingency file are independent projections-lane artifacts and are never presented as mutual confirmation.
- Rourke's missing account remains load-bearing absence. Do not author it after death. **L-070 (2026-12-25):** things he left behind may show what he did on the first night, never what he was trying to say.
- The Commander's boarding remains unspecified in a run with no past picked. A picked past says how that Commander came aboard, in that run only (L-071, §14A).
- Ensemble reflex ownership remains: Lena—who is hurt; Elias—the threat; Mira—what is broken; Jiro—where are we; Vess—what is out there; Tomas—who pays; Amara—who is owed; Sela—what it means.
- Minted phrase ownership is durable: Sela's “I am the hand-off.” and Elias's “Standing question.” are spent, and so is Tomas's “People were tier four.”, in The Living Ship ending only (L-089).

---

## 3. Current authority and source truth

### Controlling revisions

| Surface | Exact state | Meaning |
|---|---|---|
| GitHub `main` | `8d23109b63b844e0703fb36643f14b91b8800c90` | Observed repository authority; not certified |
| Version lane HEAD used for this rebuild | `685d40007d5cae12621d88639bbfb1cd6bdaa3be` | Playtest candidate; player-facing label `0.33` |
| 0.32 Save Trust exit mark | `~7ec5b30` | Owner-accepted 0.32 exit on the lane; not certification |
| Last certified baseline label | `0.28.1d` | Historical certification boundary |
| Live preview | Netlify deploy `6a974ce6083c96103110b960` | Named preview only; `NOT_CERTIFIED` |
| Release posture | `NO-PUBLISH / NOT_CERTIFIED` | No release artifact, tag, publication, or certified deploy |
| Held close-out identities | PR 45 and draft PR 46 | Do not merge, close, or use as release authority |

The version lane has advanced well beyond `main`. Nothing on that lane is **SHIPPED**, **RELEASED**, or **CERTIFIED** under this roadmap's vocabulary.

### Version-lane evidence absorbed (do not reopen as drain)

- **0.30.1 Governed Recovery Integrity:** leftover drain emptied. Still `NOT_CERTIFIED`.
- **0.31 Systemic Truth Closure:** landed on the lane. Remaining C/D items stay hunches, not a queue.
- **0.32 Save Trust and Recovery:** exited ~`7ec5b30`. Early keyboard (PR 84) and widescreen (PR 85) work is evidence for 0.36, not 0.36 closure.
- **0.33 version paint + named playtest:** PR 98 painted the player-facing version to `0.33`. Manraj is playtesting this candidate now. Vess-scene plates were wired on the lane earlier on 2026-09-01.
- Confirmed playtest bugs become one-PR 0.33 tickets. They do not open 0.34 and they do not reopen 0.30.1–0.32.

### Explicitly outside current write authority

- PR 45 / draft PR 46.
- ART-R2 / L-004 art-audit opening.
- Any leftover-drain identity.
- Close-out to `main`, certification, tag, GitHub Release, publication.
- Auto-Netlify or any Netlify action except a SHA Manraj names.
- ET-03 count sweep, issue 24 / REC-02 reopen, and STORY-SURGERY-R1 unless the 0.33 playtest plus owner lock names them.

---

## 4. Locked dependency spine

```text
0.30.1 — Governed Recovery Integrity     DRAIN CLOSED; NOT CERTIFIED
  ↓
0.31 — Systemic Truth Closure            LANDED ON LANE; NOT CERTIFIED
  ↓
0.32 — Save Trust and Recovery           EXITED ~7ec5b30; NOT CERTIFIED
  ↓
0.33 — Named playtest candidate          ACTIVE PLAYTEST; ART-R2 HELD
  ↓
0.34 — Mobile UX, Accessibility, Performance
  ↓
0.35 — Packaging and Private Itch
  ↓
0.36 — PC Readiness                      PAINT ON TIP; pack closed-for-FEED; NOT CERTIFIED
  ↓
0.37 — Wave 1: Deeper Crew               OPEN 2026-11-05 (growth ruling); prose first
  ↓
0.38 — Wave 2: Replay Tools
  ↓
0.39 — Wave 3: Story Growth II and Choice Statistics
  ↓
0.40 — Wave 4: Presentation
  ↓
0.41 — External Review Pilot
  ↓
0.42 — Player Validation Cohort
  ↓
0.43 — Commercial Readiness
  ↓
0.44 — Launch Rehearsal / Release Candidate
  ↓
1.0 — Public Release
```

Renumbered 2026-11-05 (D7, L-056): the four growth waves take 0.37–0.40 and the review path moves up by four. Earlier text that says "0.37" for the review, "0.39" for commercial or "0.40" for rehearsal is history and reads as 0.41, 0.43 and 0.44.

Rules of the spine:

- One concern, one ticket branch, one PR into the version lane. Ticket PRs merge with merge commits.
- A milestone advances only when its acceptance evidence exists. Early implementation receives no later milestone credit.
- Hunches stay hunches until reproduced on current bytes.
- Correctness failures found in the 0.33 playtest are repaired on 0.33. They do not become 0.34–0.37 scope.
- Experience findings from the 0.33 playtest are classified before they become a later version slice. Classification happens after the playtest report, not during it.
- Story, art-audit, and gameplay volume cannot jump the ART-R2 hold.
- Mobile/accessibility work cannot be relabeled PC readiness; PC work cannot create a separate game.
- Independent review is 0.41. PC readiness is 0.36. Public/commercial itch is 0.43. Do not reuse 0.31–0.33 for those jobs.
- The growth waves run in order and each ends at a Manraj gate with named evidence (§14A). A wave's tickets are one-PR tickets on the work branch; a wave does not mint version paint until Manraj names it.
- No milestone authorizes close-out, certification, tag, release, publication, Netlify, itch.io public page, or deployment. Those are separate owner actions at their named gates.

Stable lock identities in `LOCKS.md` keep their section anchors. Historical version labels inside those rows do not override this spine: L-010 executes at 0.41; L-011 at 0.36; L-012 at 0.43; L-013 splits across 0.44 and 1.0.

---

## 5. L-005 — Truth Hotfix foundation

Historical 0.28.2 ten-ticket batch boundary. Not a reopened queue. Current L-020–L-028 dispositions in `LOCKS.md` control.

| # | Locked ticket boundary | Required outcome |
|---|---|---|
| 1 | Dead-speech/credit batch | Guard or truthfully paraphrase confirmed reachable dead/unrecovered credit. Do not erase memorial/history references. |
| 2 | `quiet_tomas` rewind | Both exits route to `act3_spine_next`. |
| 3 | Cost-gate/softlock class | Every rendered scene has an exit; no mandatory downstream spend without honest affordability. |
| 4 | `vault_priority` clobber | Preserve the early Living/Future/both choice. |
| 5 | `offshift_tomas_r` contract line | Contract-class text renders at most twice. |
| 6 | Lena lingerie asset | Real approved JPEG, not a placeholder. |
| 7 | Vess hair canon | Locked long white-silver hair without changing her route. |
| 8 | `pair_shield_cold` | Reachable exactly once after Mira's lethal path under L-020. |
| 9 | Version identity | `src/state.js` `VERSION` is runtime source; verifier/save/visible/manifest surfaces agree. |
| 10 | `pair_turn` registry | Unused runtime flag removed under L-023. |

### Simulation invariants

| ID | Meaning |
|---|---|
| V1 | A legally reached render has zero enabled exits / hard softlock |
| V2 | Literal dead-or-unrecovered name/presence spike; classify editorially, not a zero gate |
| V3 | Promise-state integrity failure at ending |
| V4 | Advertised negative cost executes without being affordable and paid |
| V5 | Ending/reflection contradicts the recorded run |
| V6 | Promise lifecycle violates approved dead/live untested-holder semantics |

Strict candidate simulation remains random, cheapest, and priciest at seed `20260817`, 2,000 runs per policy, unless a later owner-approved lock changes it. Ticket smoke is non-certifying. No simulation-green result certifies the lane.

---

## 6. L-006 — Chain-of-custody and systemic-truth foundation

### Repository and release law

- Freeze direct and per-file API writes to `main`.
- Ticket work targets the protected version lane, not `main`.
- PRs begin as drafts and become reviewable only after local transcript, evidence, declarations, and required CI exist.
- Ticket PRs run inexpensive `version-release-policy`, `version-verify`, and bounded `version-simulation-smoke`. They do not claim the strict candidate matrix unless dispatch escalates it.
- Ticket PRs merge with merge commits. A green check is not merge authority.
- The only route to `main` is one consolidated version close-out PR. That close-out is **not authorized** in this planning window.
- Protect `main` and version branches, including administrators: no direct/force push, branch deletion, or required-check bypass.
- Thresholds are ratchet-only.
- Tag only an exact resulting `main` revision as `sun-vX.Y.Z` after a separately authorized close-out. Never rewrite historical tags.
- Production is opt-in and SHA-named. Never deploy a partial version branch as certified.

### Systemic-truth law

- **L-024:** an untested dead holder remains `made` and is omitted from reflection; never invent a betrayal.
  - **Decision 27 (Manraj, 2026-11-25).** A promise never resolves as broken in the same act that kills its holder; that moment gets an at-stake line instead. Lena's, Elias's and Mira's promise tests run just before their own Act 3 lethal scenes (VC-09/VC-10 follow), and Elias's test also runs on `proper_seal`. The higher Jiro death rate this brings (about 86 in 800 seeded runs, from 16) is accepted.
- **L-026:** Last Off-Shift zero/one routes remain defensive save-recovery guards and preserve `junctionChoice`.
- **L-027:** `vess_course_lost` and its promised downstream course are retired; do not add a consumer.
- V2 stays a classified spike detector. V1, V3, V4, V5, and approved V6 semantics are hard at candidate closure, which this file does not authorize.

---

## 7. L-007 — Player-experience evidence method

Execution map under the owner-accepted spine:

- PX-7 save trust executed at 0.32 and is exited.
- PX-1 through PX-6 evidence is collected from the 0.33 playtest. It does not automatically become 0.34–0.37 work.
- PX-8 mobile accessibility/performance executes at 0.34; desktop revalidation at 0.36.
- PX-9 audience/distribution completes across 0.42–0.43 (0.38–0.39 before the 2026-11-05 renumbering).

No prose, economy, tutorial, video, or interface expansion is justified merely because an internal model predicts it. First identify an observed problem, classify it, and attach evidence.

### PX-1 — Player Experience Baseline

Fixed-seed automated timing plus real first-run and replay playthroughs. Capture elapsed time, major-beat timestamps, truthful route facts, a copyable anonymous run receipt, and notes on clarity, remembered choices, emotional peaks, fatigue, save trust, and replay desire. Separate correctness from experience. Rank P0/P1/P2.

**Exit:** a ranked evidence report exists; no content was changed merely to add volume.

### PX-2 — Run-Length and Macro-Pacing Target

Use PX-1 evidence to set first-run/replay ranges and beat-spacing. The 30–60 minute aspiration remains a hypothesis until measured. Add no player-facing clock.

- **D11, ruled by Manraj 2026-11-06:** the "Deep" option's ~20 prose-minute target is dropped ("We dont have to stick to the 20 min target. dont artificially limit the game due to that"). Cuts remove only slack, repetition, or setups that never pay off; nothing is cut to meet a number. No lock moves: L-008, L-024 and L-050 stand (STATUS decision 19). This bullet does not close PX-2.

### PX-3 — Behavioral Economy and Outcome Envelope

Define acceptable outcome distributions. Change balance only for dominance, misleading choice, impossible/vanishing outcome, or dishonest resource presentation. Do not optimize toward symmetry.

### PX-4 — Commander Identity Implementation Audit

L-025 Option B is not reopened. Audit rendered paths for accidental gendering, portrait drift, and reproductive-fact handling.

### PX-5 — Command Authority and Sexual Power

Audit each romance route for rank, scarcity, consent, initiation, refusal, aftermath, and operational dependency. Preserve adult permanence, Sela's boundaries, and Vess's retained power. No consent meter.

### PX-6 — Voyage Chronology

Private continuity source only. No player-facing chronology UI.

### PX-7 — Mobile Save Trust and Run Portability

Executed at 0.32. Reopen only if the 0.33 playtest proves a save-loss, trap, or silent-replace defect. That repair stays a 0.33 one-PR ticket.

### PX-8 — Accessibility and Real-Device Performance

0.34 primary; 0.36 desktop revalidation.

### PX-9 — Audience, Distribution, and Shareability

0.42–0.43 (was 0.38–0.39). Distribution constraints never soften canonical adult content.

---

## 8. L-008 — What Remains and evidence-backed density

Governing definition, already present on the candidate lane:

- What Remains is skippable, 3–6 lines, selected by significance rather than append order.
- Eligible facts: current-run ideology, deaths with authored causes, crisis/vault outcome, one truthful promise state, optional relational fact.
- No counterfactual, score, moral grade, or invented betrayal.
- Pair residue, debt, pregnancy texture, and additional density remain evidence-gated.
- The six light Cascade Allusive beats remain **PROPOSALS** behind playtest evidence and a later owner open. They are not 0.34–0.37 work.

---

## 9. L-009 — Packaging and presentation foundation

Split across later versions. 0.33 does not absorb this work during playtest.

- Remove production chrome such as raw scene IDs; keep one truthful visible version.
- Preserve completed-save behavior and honest ending actions.
- Strengthen type scale, line length, contrast, touch targets, motion preferences, semantic structure, focus, labels, and announcements at 0.34.
- Keep the content notice revisitable without creating a settings dashboard.
- Opening video, tutorial, and crew portrait/details remain evidence-gated candidates.
- The breast-cover toggle was held here. On 2026-11-23 Manraj opened it as L-040, a pictures-only nudity filter (§2).

| Candidate | Gate |
|---|---|
| Earth-calamity opening video | PX-1 must prove a cold-open comprehension need. Skip/pause, captions or equivalent text, reduced-motion fallback, load budget, no autoplay trap. |
| Skippable first-run tutorial | PX-1 must prove a first-run comprehension failure. Skippable, replayable, touch/keyboard safe; teaches existing interactions only. |
| Clickable crew portrait/details | Existing portrait, bio, and truthful known status only. No numeric stats, affinity values, hidden flags, or management system. |

---

## 10. L-010 — External Review Pilot, executes at 0.41 (was 0.37 before the 2026-11-05 renumbering)

**Entry:** 0.36 passes and the growth waves 0.37–0.40 have exited, or Manraj opens 0.41 by name while 0.40 waits on audio or art.
**Purpose:** fresh-stranger structural and experience audit after systemic truth, the 0.33 playtest response, mobile, private packaging, and PC work.

### Reviewer independence

- At least two reviewers who have not seen code, internal reports, or earlier builds.
- At least one mobile-primary reviewer and one desktop reviewer.
- Review uses the exact private candidate and records device/browser/build identity.

### Scope and evidence

- Full start-to-end runs on phone and desktop.
- First-run clarity, save/resume trust, choice legibility, art/text composition, resource honesty, death continuity, ending specificity, adult-content clarity, and replay desire.
- Findings carry severity, exact scene/UI location, reproduction, device/browser, and evidence.
- Explicit probes cover dead speech, unpaid costs, save loss, softlock, and false ending text.

### Exit

- P0 correctness/save/softlock/false-ending findings are closed and retested.
- P1 is fixed or owner-ranked/deferred; first-run trust and save-integrity P1 blocks 1.0.
- P2 remains polish and cannot be silently inflated into a new system.

---

## 11. L-011 — PC Readiness, executes at 0.36

PC is a second composition of the same static browser build, not a port.

### Scope

- Widescreen portrait plate beside prose, desktop type scale, and line-length caps.
- Full keyboard play, visible focus/order, number-key choices, and unambiguous Enter/Space advance.
- Hover distinct from focus, pressed, disabled, and selected states.
- Fullscreen, resize, zoom, and common desktop viewport sanity.
- Identical scene data, state, saves, consequences, content, and endings across phone and PC.

### Out

- No native wrapper, gamepad, achievements, cloud saves, PC-only narrative branch, or separate settings/game system.

### Acceptance

- Start-to-end keyboard-only run succeeds.
- Mouse, touch, keyboard, zoom, fullscreen, and resize preserve state and choice integrity.
- Desktop composition does not regress phone layout.
- Representative desktop browser/device matrix passes the 0.34 accessibility/performance controls.

PRs 84 and 85 are early landed evidence for keyboard and composition only; they do not close this section.

---

## 12. L-012 — Commercial Readiness, executes at 0.43 (was 0.39)

**Entry:** 0.42 cohort findings are closed or owner-ranked.

- itch.io remains the primary 1.0 storefront direction, subject to submission-time policy recheck.
- Adult classification, AI disclosure, content descriptors, cover-art suitability, payment terms, and current platform rules are verified at submission time.
- Netlify is not the canonical commercial host.
- Audit fonts, third-party code/assets, licenses, and notices.
- Manraj decides price, business/tax setup, public messaging, support posture, and final commercial go/no-go.
- Store copy must describe exact bytes honestly.
- Steam remains a separate post-1.0 decision.

---

## 13. L-013 — 0.44 release rehearsal and 1.0 launch gate (was 0.40)

### 0.44 rehearsal

- Freeze one release-candidate identity from the exact governed lane.
- Run strict verifier and V1–V6 gates at that exact candidate and again at exact merged `main` only if close-out is separately authorized.
- Exercise deterministic packaging, digest, tag/Release draft, rollback, private install, save migration, content descriptors, support, and deployment dry run.
- Rehearsal prepares drafts and private evidence. It does not authorize publication.

### 1.0 public release

1.0 may release only when the authored arc is complete; a stranger can start, save/resume, and finish on phone or PC without developer habits; causality, adult-content, art, architecture, save, and outcome locks hold; no P0 remains; blocking first-run/save P1s are closed and retested; strict gates pass at the exact release revision; the adult-tagged, AI-disclosed commercial package is ready; store copy, known bugs, privacy, support, artifact, digest, tag, Release, and deployment identity agree; and Manraj gives final go/no-go.

Steam, native wrapper, achievements, gamepad, and cloud saves are not 1.0 requirements.

---

## 14. Accepted version program and live work

### 0.30.1 — Governed Recovery Integrity

**State:** drain closed on the version lane; `NOT_CERTIFIED`; no close-out credit.

Do not mint a new leftover identity. PRs 45/46 remain held.

### 0.31 — Systemic Truth Closure / This Run Does Not Lie

**State:** landed on the version lane; `NOT_CERTIFIED`.

Remaining C/D items are parked hunches. They are not 0.34 work. If the 0.33 playtest reproduces one as a correctness defect, repair it as a 0.33 one-PR ticket.

### 0.32 — Save Trust and Recovery

**State:** exited ~`7ec5b30`; `NOT_CERTIFIED`.

Do not reopen the 0.32 queue. If playtest proves a save-loss, trap, silent replace, or version-misread, that is a 0.33 bug ticket.

### 0.33 — Named playtest candidate

**State:** ACTIVE. Player-facing label `0.33` at `685d400`. ART-R2 **HELD**.

**Purpose:** let Manraj play the current candidate and report what is actually wrong.

Work allowed now:

1. Playtest on the named live preview and/or the exact lane SHA.
2. One-PR bug tickets on 0.33 for defects Manraj reports.
3. Capture PX-1 notes when they appear. Do not pre-write the baseline report as scope.
4. Keep ART-R2, STORY-SURGERY-R1, Cascade Allusive proposals, and new art volume closed.

**Entry:** 0.32 exited; version paint landed; owner named this SHA as the playtest.
**Exit:** owner declares the playtest window closed enough to classify findings. Bugs already filed on 0.33 are closed or ranked. No ART-R2. No close-out. No certify.

### 0.34 — Mobile UX, Accessibility, and Performance

**Purpose:** make the already-playtested candidate usable on real phones without changing the story.

**Workstreams**

1. Real-device pass on current iPhone Safari and one representative Android Chrome.
2. Text scaling, contrast, focus visibility, touch targets, and reduced-motion.
3. Screen-reader reading order and honest image alternatives that are not raw scene IDs.
4. Scene-to-scene image decode, memory pressure over a full run, and resume-after-background.
5. Orientation, zoom, and resize without state loss.
6. Retest only the 0.33 playtest defects that were classified as presentation/performance, not new narrative work.

**Entry:** 0.33 playtest window closed; findings classified; remaining 0.33 bug PRs ranked or closed; ART-R2 still held unless separately opened.
**Exit:** ranked device/performance matrix exists; P0 and blocking P1 presentation failures are fixed and retested on phone. No new story. No art batch. No certify.

**Hard holds:** PR 45/46, ART-R2, leftover drain, main close-out, certification, auto-Netlify.

### 0.35 — Packaging and Private Itch

**Purpose:** prove the game can be packaged and handed privately without making a public or commercial claim.

**Workstreams**

1. Deterministic private candidate ZIP from an exact lane SHA, with SHA-256.
2. Font, license, asset-inventory, path, and MIME/cache honesty.
3. Content-notice and adult-classification fields as draft private metadata.
4. Private download → open → save → resume path on phone.
5. Draft non-public store/support/privacy copy. No public page.
6. Record platform/rights issues for 0.43 (commercial readiness). Do not solve commercial policy here.

**Entry:** 0.34 device matrix passed.
**Exit:** reproducible private package and digest exist; private open/save path works; no public itch page; no payment; no publication.

**Hard holds:** PR 45/46, ART-R2 unless opened, main close-out, certification, auto-Netlify, public itch, price, Steam.

### Playtest response (post-0.35, pre-0.36)

Not a version mint. Does **not** open 0.36. Owner Sun Playtest closed 2026-09-03; its follow-ups are done, and the plan, the art audit and the Grok briefs are in git's history. Style bible draft `artifacts/SUN_ART_STYLE_BIBLE.md` must be owner-approved before grok.com event or body_ref chats; generation is offloaded off Grok Bot / Cursor. ART-R2 broad binary campaign remains held; Grok briefs are instructions, not wiring authority.

**Hard holds:** PR 45/46; do not mint 0.36; no certify; last certified `0.28.1d`; NO-PUBLISH; live Netlify pin `a91a26d` (no PIN-02 remint); L-025–L-028 not reopened here.

### 0.36 — PC Readiness

**Purpose:** give the same static browser game a second composition that a keyboard-and-mouse stranger can finish.

**Workstreams**

1. Revalidate PR 84 keyboard controls on the then-current candidate.
2. Revalidate PR 85 widescreen plate-beside-prose without regressing phone layout.
3. Hover versus focus versus pressed versus disabled versus selected.
4. Fullscreen, resize, zoom, and common desktop viewport sanity.
5. One start-to-end keyboard-only run.
6. Desktop browser matrix against the 0.34 accessibility/performance controls.

**Entry:** 0.35 private package exists so PC and phone are tested against the same bytes.
**Exit:** keyboard-only run succeeds; desktop matrix passes; phone layout is not regressed.

**Hard holds:** no Electron/Tauri, no gamepad, no achievements, no cloud saves, no PC-only story branch, no 45/46, no certify, no main close-out.

## 14A. Growth waves (Manraj's ruling of 2026-11-05)

Source: the *Sunsplitter Feature Roadmap Proposal* (lead, 2026-11-05), approved in full. The proposal's reasoning and sources stay in that document; this section carries the approved scope. The brief behind it: grow the game before shipping, for adult-IF phone readers and PC narrative players alike; romance, hard decisions and memorable crew are the heart; the lead writes and lands prose, Manraj reviews in play; no new art and no audio until Wave 4.

Rules that bind every wave:

- Every lock in §2 holds unless a row below names the sub-lock it opens (L-050–L-056). No new named permanent crew. No meters, scores, grades or dashboards. Consequences are never labeled.
- Scenes use only the declarative schema and existing helpers. New state keys get a recorded lock and schema coverage in the same change.
- A wave's tickets are one-PR tickets on the work branch, reviewed by the lead and, for prose, offered to Myth before merge. A wave exits only at its Manraj gate with the named evidence; the next wave does not start early.
- Version paint moves to the wave's number only when Manraj names it. Until then the wave's work carries the current paint.
- Nothing here is a close-out, tag, deploy, Netlify, certification or public-page go.

### 0.37 — Wave 1: Deeper Crew

**Purpose:** make the crew the reason to replay. Prose first; code only where the prose needs a gate.

**Workstreams**

1. **Romance arcs with a middle (L-050).** Each of Lena, Mira, Amara, Sela and Vess gets a three-beat arc: her offer, the private attention it costs the ship, and a late callback where that debt lands inside a hard decision (a lethal, the vault, the final choice), with a last scene consistent with the epilogue. Existing flags and trust carry it. She initiates; the player must decline. Order of tickets: Lena, then Mira, Vess, Amara, Sela.
2. **Consequences that come back.** Twelve to fifteen diegetic callbacks across existing scenes: crew cite a kept or broken promise, an attributable death, or the Commander's ideology when it matters. Uses the promise, mark and `deathCause` state that already exists.
3. **Crew friction.** Three or four pair scenes where crew disagree with each other, not only with the Commander (Elias and Tomas on the seal, Mira and Jiro on the burn, and the like). No new crew.
4. **Per-crew epilogues in What Remains.** One paragraph per crew member, alive or dead, naming what this run did to them: cause of death, promise state, romance, ideology. L-024 holds: untested promises stay omitted.

**Entry:** this ruling. It needs no 0.36 exit credit and grants none.
**Exit (gate 1):** Manraj plays a full run on the tip, and one person who has never seen the game reads a full run. Scene coverage, verify and the browser bot are green at the tip; face exposures stay at zero.

**Hard holds:** ART-R2 beyond people-free fallbacks; audio; any meter or score; new named crew.
**Ruled 2026-11-25 (decision 26):** no cap of one late hour a night for now; #557 stays unmerged.

### 0.38 — Wave 2: Replay Tools

**Purpose:** the baseline a visual-novel reader expects, without a HUD.

**Workstreams**

1. **Text backlog (L-062).** A scrollable history of the run's scenes and choices, from the in-run Menu. Read-only; not a quest log.
2. **Three save slots plus autosave (L-052).** Named slots on the title; slot 1 is the current save; legacy saves migrate without loss; export stays.
3. **Gallery (L-054).** Plates unlock as they are seen, adult plates included; nothing unseen is shown.
4. **Memory board (L-054).** After a run: the eight endings as silhouettes with the ones reached lit, and the five great forks (crisis path, vault, tether, the lethals, the final choice) showing the branch taken and a marker where something else was possible. No scene-level spoilers. Post-run only, so L-047 holds.
5. **The ship remembers (L-054).** On a later run, a handful of lines acknowledge earlier endings: the title, the tone screen, one line in the wake. Never inside an ending.
6. **Reader settings.** Text size, line spacing and a dyslexia-friendly font, beside the existing high-contrast mode and the text-pace and cost-tag settings (L-058, L-059).

**Entry:** opened early by Manraj on 2026-11-25, before gate 1 passed. Gate 1 stays open and is not credited by this, and the version paint does not move until he names it. The design rulings below are the recommendations of the three Wave 2 designs, which he accepted the same day.

**Design rulings (2026-11-25)**

- **Save slots (L-052).** Each slot holds its own run and autosaves. Slots are named `Slot N · callsign`, with no typed names. New run defaults to the first empty slot, and has no default when all three are full. A slot can be deleted after a confirm. When storage is blocked, play is allowed without saving, behind a sticky notice and with no Continue. An in-run Menu holds a way back to the title, which saves first. L-052 covers exactly these storage keys: `sunsplitter_save_v3` (with `_staging` and `_backup`) and `sunsplitter_save_v2` (legacy, read-only) for slot 1; `sunsplitter_save_v3_slot2` and `sunsplitter_save_v3_slot3`, each with `_staging` and `_backup`; and the pointer `sunsplitter_save_current_v1`.
- **Backlog and reader settings.** The backlog is L-062. On phones, Save and Load move from the bar into an in-run Menu; the bar keeps the save line, Text, Costs and Menu. The reading font is OpenDyslexic, named as such, with no claim that it helps. The backlog is in-run only in Wave 2. On 2026-12-24 Manraj opened it once more, after the ending: What Remains can show the finished run from its first screen (SUN-READ-RUN-01). Today's text size stays the default, and the unused larger desktop size rule is deleted.
- **Gallery and memory board (L-054).** The board's crisis path is the Act 3 one, and its tether fork is the catch (slow or hard). A hard call's outcome reads "came back" or "did not come back". The gallery shows no count. It keeps plates of crew who died in a later run, and leaves out the ART-R2 people-free fallbacks. The export does not carry memory. The board offers "Forget this ship" from the title. It shows one unnamed marker per fork. A per-run list of hard-call scene ids (the trail) lives inside the L-054 namespace. The tone-screen line stays. SUN-SHELF-01 (2026-12-25, a design call that Manraj can reverse) adds one fact to the kept set: the small objects that finished runs left behind, shown on the board as a shelf. It is not an inventory: it is never shown or read inside a run. SUN-LOG-LINE-01 (2026-12-25, a design call that Manraj can reverse) adds one more: a line of up to a hundred characters that the player may write on What Remains after a finished run. The next run prints it at the command log, in the place of the written entry (L-065). It is never sent anywhere, and "Forget this ship" clears it. SUN-AFTER-THE-RUN-01 (2026-12-30, after Manraj's "Go") gives these pages the calm look: What Remains is a few short pages with the same words, turned with the bar at the bottom; an ending reached has its picture on the board; and a row of faces in the gallery shows one person's pictures, with a face only for somebody who is in a picture already seen.

**Exit (gate 2):** three to five strangers play; P0 findings closed and retested; P1s triaged. Recruiting is the first tools spend (D8).

**Hard holds:** no cloud saves, no accounts, no HUD, no in-run progress surface.

### 0.39 — Wave 3: Story Growth II and Choice Statistics

**Workstreams**

1. **Story growth II (L-051).** Widen the Landfall and Yellow Circle endings into full routes with the existing cast. Prose lands in one-PR scene tickets with the full scene declaration each time.
2. **Anonymous choice statistics (L-053).** After a run, counts such as how many commanders vented the tank: counts only, no identity, a serverless function on the existing host, and a privacy note in the game. The game plays the same with it down.
3. **Chapter start after a finished run (L-055).** Once a run has ended, the title offers a start from Act 2 or Act 3 using that run's state at the act boundary.

**Entry:** gate 2 passed; the canon ruling for Story growth II is L-051. On 2026-12-22 Manraj opened workstream 1 (Story growth II) ahead of gate 2. Workstreams 2 and 3 still wait for it, and gate 2 itself is still owed.
**Exit (gate 3):** both widened routes reachable in coverage; stats endpoint live and failing closed; chapter start verified by playerflow checks; Manraj plays both routes.

### 0.40 — Wave 4: Presentation

**Workstreams**

1. Six to eight ambient beds by location and two or three music cues, licensed or generated, with a mute that persists. Built 2026-12-23 as eight beds and three cues made in the browser, with no audio files (L-063; `docs/AUDIO.md`). Extended 2026-12-25 for the places and hours added since: seventeen beds, eight cues, and short sounds for things the text names. Spoken lines for the crew and the ship were asked for by Manraj on 2026-12-27 (L-090): the player and its setting are built, and stay hidden until Manraj has approved the script and the lines are recorded.
2. A looping title plate from the Imagine clip prompts on Manraj's Mac, once he gives the art go.
3. The SFW toggle decision (L-040) was taken early: on 2026-11-23 Manraj opened it as a pictures-only nudity filter, a reader setting that is off by default (§2). It no longer waits for the gate-2 playtest evidence.

**Entry:** gate 3 passed, plus Manraj's audio and art go. On 2026-12-23 Manraj opened workstream 1 (audio) ahead of gate 3: "Yes to audio". Workstream 2 still waits for his art go, and gates 1 to 3 are still owed.
**Exit (gate 4):** audio and title land without a layout or performance regression on phone; Manraj signs off in play. If this wave is still waiting on audio or art, Manraj may open 0.41 by name.

### Additions, 2026-12-23 (L-064)

Manraj asked for more to be built, and for fresh ideas of what would be fun. Five optional evenings from the post-vault corridor, each once a run, with no new crew and no new art. They belong to no wave and close no gate.

The corridor shows six offers at a time, and the rest come up as those are taken. Whatever is left of the evenings is offered once more at a quiet stop after the crises, and the hour without weight waits for that stop (SUN-CORRIDOR-PACE-01).

1. **Card night.** Tomas deals. The player picks who to sit across from, up to three times. A bluff is told by breaking the speaker's own voice-card habit, and the winner asks one honest question.
2. **A shift outside.** The player and one companion weld the outer hull. It is an earned way to win back hull or stores before the last orders.
3. **The Book.** The crew has been betting on the Commander's orders. The open bets settle on what the run really does.
4. **Night radio.** Vess plays two of the three recordings she brought from Dawnbreak, and the player chooses what goes on the last blank one. The ending says what became of it, and never plays back anybody who has died.
5. **An hour without weight.** The ship stops turning so that a bearing can be dressed. The crew races the length of the spine, and there is time for one other place.

A question for Manraj, because it changes the core design (L-046): shuffling the order of the big events between runs. Answered yes on 2026-12-24 (L-067, below).

### Reasons to play again, 2026-12-24 (L-065)

Manraj, 2026-12-24: "I need you to continue extra blasting this game. What other cool things can we do with the game?" Claude chose these, for Manraj to reverse.

1. **Read again.** The gallery keeps the private hours and endings a player has reached, as they were printed, to read again. Only what was reached is listed, with no locked rows and no count. It lives in its own key, `sunsplitter_private_hours_v1`, reaches no run and changes no outcome (L-054). "Forget this ship" clears it, and a save that needs the room takes it.
2. **A ship that remembers more.** A later run carries traces of the last one: an old entry in the command log that depends on how that run ended, and one line at the vault, the tether, the crisis, a hard call, the last orders, or the first sight of someone who was lost. Each says what was done before, never which order is better, and changes nothing.
3. **Harder starts.** The Commander panel offers four, and the usual run is the default: a failing hull, short stores, a promise to the crew that nobody else dies, or all three. Hull and stores start low and slip at ten places that every route passes, each with its own line (how much: L-082). The promise pulls the crew together, and the first death after it costs more. What Remains says what was started with and what came of it. Nothing is graded, and nothing is unlocked.
4. **Today's ship.** The Commander panel also offers today's ship: everything that a new run draws comes from the date, so everybody who starts it that day gets the same events, places, stories, small game and secret. It may repeat something from the player's own last run. It works without a connection, keeps no streak and no score, and What Remains and the ending picture say which day it was. The usual run is the default (SUN-DAYS-RUN-01, 2026-12-25).
5. **The last ship, over again.** After a run, the player can fly the same ship again and choose differently: the same early events, places, troubles, stories, small game and secret, told the other way. The Commander panel lists it when there is a last run, and What Remains has a button for it. Nothing is compared or scored (SUN-SAME-SHIP-01, 2026-12-25).
6. **Only what's new waits.** With the text on "paced", a paragraph that this browser has shown before comes up with the one before it, so on a later run the taps go to what is new. Nothing is left out, and nothing on screen says how much has been read. The device keeps a mark for each paragraph, never its words (SUN-READ-BEFORE-01, 2026-12-25).
7. **A ship to send.** What Remains can send the ship that the player had to somebody else, as a link. Whoever opens it is offered the same early events, places, troubles, stories, small game and secret for their next new run, and chooses for themselves. The link holds only what the run drew: no choice, no name and nothing about the player. It stands after the `#`, so no server is sent it. Nothing is compared or scored (SUN-SEND-A-SHIP-01, 2026-12-25).
8. **Two notebooks.** On What Remains, two of the living have left their notebooks out: the one who ended closest to the Commander, and the one who trusts the Commander least. One of them can be read, and then the other is gone. Each tells the same run as that person saw it, from what this run did. Nothing in it is a grade, and reading changes nothing (SUN-NOTEBOOK-01, 2026-12-25). The last one read from each person is kept in the gallery with the private hours and endings, and is cleared with them (SUN-NOTEBOOK-02).

### Additions, 2026-12-24 (L-066): new branches

Branches leave from one existing choice and come back at one existing scene, each in its own file from `src/scenes-70.js` up. A missing picture does not hold a branch back.

1. **The signal you chase.** Turning the ship for it now reaches a pad tug, two people who were asking for their berths, and a lemon tree in a boot. The other two orders are unchanged.
2. **Elias spends the file.** When the crew has come apart, he takes command.
3. **Aboard Dawnbreak.** With Vess, before her ship is cut loose.
4. **Leaving someone behind.** A rescue can be refused.
5. **Turning back for Earth.** An eighth ending. The way back passes the places this run stopped at on the way out, and may stop at one of them again.

SUN-BRANCHES-LATER-01 (2026-12-25, `src/scenes-77.js` and `78`) lets the branches come back: each owes the run one more scene, picked by what was done there, and what was stripped from the tug and from Dawnbreak is a way out of the two disasters that kill Mira and Elias.

SUN-CRISIS-BRANCHES-01 (2026-12-25, `src/scenes-101.js`): a branch opens one more way through the air crisis and the heat crisis. Someone left behind lets the Commander go in person and send nobody; Dawnbreak lends Vess's way of keeping house; the tug lends the way its two people stretched four hours of air into a week. A run is offered two of them at most.

SUN-OPEN-PATHS-01 (2026-12-25): the ship's two failures, the air and the heat of the vault, now come in the same hour with one spare pump, and the Commander says which one gets it (`act3_crisis_declare`). The other one is the crisis. The order at the vault fault used to settle it unseen, and nobody who played for the crew ever met the heat. The order is still felt in what each crisis says. Going after the signal costs less, and going past the lighter, the barge or the customs post pays less than going in. Four one-button answer screens are folded into replies, so a run is no longer.

### The crew secret, 2026-12-24 (L-067)

Manraj answered "Yes to each" on 2026-12-24 to a secret that changes each run: one crew member is hiding something, and it is a different person each time. SUN-CREW-SECRET-01 builds it in `src/scenes-64.js`.

- The holder is one of the five people who are always aboard: Lena, Elias, Mira, Amara or Sela. They are drawn once a run, in `time_pass`, from whoever is alive, and the person who had it last run is passed over. Tomas, Jiro and Vess never hold it, because a run may never bring them aboard.
- What the player sees first is the same every time: forty minutes missing from the power log. Which trunk it leaves by and what the breaker closet was left like fit one person between them. The player may ask one person, wait to see who comes, or leave it. Asking the wrong person costs that person's trust, and there is one guess.
- Every run learns the truth once. A holder nobody asked owns up after the annex is brought in. A holder who has died is found out by what they left behind, and is never heard or pictured.
- Then the player keeps it, tells the crew, or puts a stop to it. Each answer has its own small cost, its own reply, and a line in the endings and What Remains. None is graded.
- Each secret is true only in the run that draws it. No other run asserts or denies it.

### Events in a different order, 2026-12-24 (L-067, reopening L-046)

The same "Yes to each" approved the big events coming in a different order each run. It replaces the accepted limitation L-046. SUN-EVENT-ORDER-01 builds it. SUN-RESCUE-TROUBLE-01 (`src/scenes-69.js`) adds what goes wrong at the two rescues: one of three for Tomas and one of three for Jiro, drawn with the order of events and never last run's. SUN-VESS-ARRIVAL-01 (`src/scenes-76.js`) does the same at the hatch before Vess opens it. SUN-EARLY-EVENTS-01 (`src/scenes-90.js`) adds five events to the group before the lower ring fails; a run draws the Deck 4 seal and three of the other eight, never last run's three. SUN-SMALL-GAMES-01 (`src/scenes-91.js` to 93), SUN-CHESS-01 (`src/scenes-94.js`) and SUN-WAKE-UP-CALL-01 (`src/scenes-102.js`) give a run one of five small games before the vault, never the last run's. SUN-SMALL-MATTERS-01 (`src/scenes-97.js` to `99`) adds a small matter that runs through the whole voyage in three short parts: the ship that waits for 341 people, a dream that everybody shares, or the Commander's bad tooth. One of the three is drawn, never last run's.

- Two groups trade places inside themselves. Before the lower ring fails: the power bus, the private stores, the coolant and the Deck 4 seal. After the corridor: Tomas's warning and the annex, Station B-four, and the phase board. That is 24 orders times 6.
- Both orders are drawn when a run starts and kept in it, so a reload changes nothing. Nothing on screen says that an order was drawn.
- What cannot move stays: the opening, the vault, the lower ring, the vault choice, Vess coming aboard, the last crisis, the Last Off-Shift and the final order.
- A run that is short of hull, stores or Cohesion goes back to the written order, so that no event arrives when nothing on it can be paid for.
- Scenes keep pointing at each other in the written order. `eventHandoff` in `src/state.js` sends the player to this run's next event, so a new scene needs to know nothing about it.
- **Whose emergencies (L-120, 2027-01-01, SUN-OTHER-FOUR-01, `src/whose-alarms.js`).** In a new run the three late events are two of Tomas's, Elias's and Mira's and one of Amara's, Jiro's, Sela's and Vess's, in any order, and another of those four has an emergency earlier, as an own story. The next run has the other two of the four, and whoever was left out of the three. `calls_drawn` and `calls_left` hold the draw, `calls_had` who has had theirs, and `alarms_was` whose last run had. Somebody who can't have theirs gives the place to another. The ship wears at the first two late calls, whoever's they are. When nothing else would stand between one of those four's and the next alarm, its own second half does (`alarmBreath`). A new emergency of one person's needs its key in `CALL_KEYS`, its wear line, and a row in `SHIP_ALARMS`.
- **Date first (L-127, 2027-01-01, SUN-DATE-FIRST-01, `src/date-first.js`, calls 4360 to 4372).** An evening door that used to open on somebody's first night opens on her date while she hasn't had it, and on the night the next time her lamp is on. The night that is owed comes back after one other visit, or at once when the corridor has nothing else left. Vess has a lamp like the other four. Lena's hand in the blister is only her hand on the first day, and the blister is where you go back for it. In 240 whole runs of players who go for one of the five, every first night came after a date and before the crisis. Once a run, when somebody waits for her night after the first rescue, a second quiet evening stands in front of the course map (`secondEvening`, call 4372), so that she can come along as your partner, the honeymoon suite included. Check: `scripts/sun-playerflow-date-first-checks.mjs`.
- **Changing places at supper (L-126, 2027-01-01, SUN-CHANGE-PLACES-01, `change_places` in `src/scenes-26.js`, calls 2344 to 2349).** In every third run "Change places. Argue for the other side." stands in the place of having it out, at 2 hull and 6 supplies for 12 cohesion. Who won (Elias, for the living; Lena, for the vault; or nobody) sets `swap`, and the first two also say which side the Commander took. It's remembered before the last order and in an ending.
- **Other orders in a later run (2027-01-01, SUN-OTHER-ORDERS-01, `src/other-orders.js`, calls 2300 to 2324).** Ten of the big screens that come in every run offer an order that a first run hasn't got: one in every second run (round 2) and another in every third (round 3), in the place of one of the usual ones. Each has a price, an answer and a way on of its own, and writes a flag that the later story already reads, or a value of its own (`priority` sleep and count, `signal` answer and light). `others` keeps which were given. Every second run has two early alarms and no Deck 4 seal (not in today's ship, which is the same for everybody), and who gets out first at the lower ring is asked in both. A first run, and a run saved before this, don't change. The lower ring, the vault order and the last order keep their answers.
- **The screens where you talk, again (2027-01-01, SUN-TALK-AGAIN-01, `src/other-orders.js`, calls 3000 to 3014).** Twelve screens that came back with the same answers in every run each have a new one in every second run and another in every third: the first walk, Lena's news and the hour after it, Elias's folder, the free evening, Tomas's rescue and his confession, the knock from the blister and Jiro coming out of it, Sela's card, Vess at the hatch and the ship's questions. They cost the ship nothing. Most stand in the place of a usual answer; at the free evening (second run) and at Tomas's confession they come over the last button, and everything else stays. Nine of them are heard of again. A Commander with a past of their own keeps that past's answers to Elias. **The second lot (SUN-TALK-AGAIN-02, calls 3015 to 3026)** does the same for eleven more: Jiro's report, Tomas when the calm goes, Sela's letters, Elias at the seal, the second half of Amara's, Jiro's, Sela's and Vess's emergencies, and the sock, the empty list and the birthday of a run that flies on. What you answered comes back later, as the usual answers do (`src/small-answers.js`). **The third lot (SUN-TALK-AGAIN-03, calls 3027 to 3031)** does Lena's key, the voice by the vault, the question after the reckoning, the ship's reply and the winch. **The four emergencies that are somebody's own mistake (SUN-ALARM-AGAIN-01, calls 3032 to 3039)** have a new order in each of those runs too, with a price, a value of its own and a line at the last hour. So do Vess on the radio when you can't take her, and her last long message (SUN-VESS-AGAIN-01, calls 3040 to 3043).
- **Days to the planet (2027-01-01, SUN-DAYS-TO-PLANET-01, `src/weeks.js`, calls 3044 and 3045).** Once Jiro has told everybody the date, free time says how many days it is to the planet. It goes down with the evenings, and it meets the numbers on the galley door. A first run, and a run saved before the big orders, don't change.
- **The lower ring from the other side (L-122, 2027-01-01, SUN-OTHER-SIDE-01, `torchInside` and `other_side` in `src/scenes-02.js`, calls 2325 to 2334).** In every second run the torch is in there with them, and "Give them our air" stands in the place of cutting, at 12 supplies and 2 hull instead of 14 hull. Who sleeps through it (the Commander, Elias or nobody) is remembered the day after and in an ending. Going in, letting the air out and talking to them first stay.
- **Behind the vault (L-125, 2027-01-01, SUN-BEHIND-VAULT-01, `behindOpen` and `behind_vault` in `src/scenes-09.js`, calls 2335 to 2343 and 2613).** In every second run the vault order has a third answer, while Mira is alive: the ring freezes, and everybody sleeps in the gap where the vault's heat comes out. 14 hull and 10 supplies, and no embryo. What comes in there with them (the garden, a curtain or nothing) is remembered at the supper and in an ending. It counts for neither side, so the endings that ask which side you took go by everything else.

### The course map, 2026-12-24 (L-068)

Manraj asked "Would a sector map help in this game? Places to travel to etc?", and then "Yes they should be able to, we can trigger certain events when we go to a certain location." SUN-COURSE-MAP-01 builds it in `src/scenes-65.js`, with the first two places in `src/scenes-66.js`.

- **The map** opens from the Menu and shows the route since Earth, who came aboard where, and what was passed by. It is drawn from the run's own flags and names only what the player has seen. A mark that was never reached stays "Unknown contact". It is not a HUD (L-047): it is a page the player opens, and it holds no numbers.
- **Which light first.** After the private hours, the player picks the green light astern or the fault in the attitude log. That puts either rescue first. The second one finds the first man aboard: Jiro can fly the annex in on half the water, and Tomas can argue the burn for Jiro.
- **Fuel for one.** After each rescue the map offers two marks, described only by what a scope can see, with fuel for one, or the burn can go into easing the hull. Going somewhere starts what happens there.
- **The places.** A fuel tender still trying to deliver to Marcus Rourke, whose fuel buys one more stop, and a mail buoy with letters for the people aboard. SUN-COURSE-STOPS-01 adds two more in `src/scenes-75.js`: a hospital lighter with its beds counted down in paint on the side, and the cargo section of a twin of this ship, with fuel to bring back one crate. With four places, both rescues are followed by a choice of stops, and which pair comes first changes from run to run. SUN-MORE-PLACES-01 adds four in `src/scenes-67.js` and `src/scenes-68.js`: a honeymoon suite, a solo racer on her way home, an empty customs post and a welded door. SUN-MORE-PLACES-02 adds four more in `src/scenes-95.js` and `src/scenes-96.js`: a hive of bees, an all-night diner, the first probe and a mirror. A run draws four of the twelve, and passes over the four that the run before it drew.
- **A place comes back.** SUN-PLACES-BACK-01 (`src/scenes-100.js`): late in the run, one of the places the ship stopped at turns up again, according to what was done there. It takes the slot of the other late scenes and never adds to them.
- The marks are drawn when a run starts and kept in it. A save from before the map plays the route as it was written.
- Not built, and a question for later: a map that spans several sectors, or free travel back and forth. Both would need the story's clock to be rebuilt.

### The first night, 2026-12-25 (L-070)

Manraj was offered three accounts of what tore the docking ring open, and no mystery at all, and chose "The late boat". SUN-FIRST-NIGHT-01 builds it in `src/first-night.js`. The two others are in `docs/SUN_FIRST_NIGHT_PROPOSAL_01.md`.

- **What happened.** Twelve people were left at the tube when it shut. They took the yard's small orange boat, caught up, and called. The ship put them on hold. Marcus Rourke lit the lamp outside door six, opened the door and threw a line. They had nothing left to stop with. The log says `DOOR 6. 12.`, and everybody took that for a twelfth strike.
- **In a run.** Up to three of ten clues, unseen ones first, at the end of scenes that nearly every run passes, each with "Look closer" beside the orders. Looking is free and takes no order's place. What it shows points back at what was noticed before. The dead give no clues. In order, a first run says that somebody was coming, a second says who let them in, and the rest are for whoever missed some (SUN-LATE-BOAT-PAYS-01).
- **Between runs.** What Remains has a page for it, "The first night": what this run found, what it walked past, and the question (SUN-LATE-BOAT-PAYS-01). The memory board lists what was found, asks the question and keeps the answer. A wrong answer meets something already found. The right one is accepted with two clues of each of three kinds, after two or three runs by a player who looks.
- **The run after that** (SUN-LATE-BOAT-PAYS-01, `src/scenes-149.js`; a design call that Manraj can reverse, story calls 2800 to 2811). Nothing is left to notice, and one night the Commander goes down to door six and answers the twelve, who are still on hold. They can be let in, or the crew can be told, or nobody. It is decided by the run's own flags (`night_known`), never by the ship memory, and no number moves. Once only.
- **Limits.** Nothing counts the clues or says that some are left. No outcome changes. The five accounts of the cascade stay plural.

### Crew with lives of their own, 2026-12-24 (L-069)

Manraj picked this from three offers for the next feature area. Friendships, grudges and romances grow between the crew from the Commander's orders, and the crew act on them without asking. It started with a few pairs. On 2026-12-25 Manraj asked for full speed, so more followed without waiting for a playthrough. SUN-CREW-LIVES-01 builds the first set in `src/scenes-80.js`, and SUN-CREW-LIVES-02 to 05 the rest in `src/scenes-81.js` to 88.

- **Lena and Elias** are together in a run where the Commander never shared a bed or a night's company with her. Otherwise he has been mending the pocket of her coat, and says nothing. Split them up, and when her clock runs out he spends the sterile packs without an order, at the price the order would have cost.
- **One refusal a run**, over a death: Mira and Elias after the lower ring is vented, Tomas and Lena when Jiro died for the shared line, Lena and Mira when Elias died at Station B-four. The Commander can take the blame, give the order, or carry things between them.
- **Sela and Vess**, after the last crisis, read Dawnbreak's dead aloud over the ship and paint a circle for each. The text gives no names and no number.
- **Seventeen stories, three to a run** (SUN-CREW-LIVES-02 to 05): Lena and Amara (a tray of poppies), Mira and Sela (the yellow light), Tomas and Sela (the list of what he ate), Elias and Vess (the night rounds), Mira and Jiro (two clocks half a second apart, and a romance if they are let), Elias and Amara (the food he puts back, and what she heard him say on the intercom), Lena and Mira (a night's sleep that nobody asked for), Mira and Vess (a recording cleaned of the wrong noise), Jiro and Sela (which way the sun is), Sela and Vess (a form, and a romance), Elias and Sela (one color of yellow paint), Amara and Mira (a fan that keeps breaking, and why), Amara and Vess (eleven polite greetings), Tomas and Jiro (an obstruction in the corridor), Vess, Tomas and Jiro (a club for people who were left by themselves), and two for the whole crew (a cat that is not there, and a sheet headed IF IT'S ME). A run draws one early story and two late ones, never last run's. In a run where Sela is dead, a late story that needs her gives its place to one that does not. Each opens on an order and is answered later, and a different scene plays when one of the two has died.
- **A way out** (SUN-CREW-LIVES-05): each of the four late orders that would kill Lena, Tomas, Elias or Mira has one more answer when an earlier story made something of the right two people. It costs five hull or supplies at most, both of the two must be living, and it is offered as a plain choice.
- Moments have no fixed place. `livesHandoff` runs after the event order and the map, plays a moment that is due, and sends the player on to the scene it stood in front of. A run from before the event order has none of them.
- There is no meter and no new cast. Elias's guard over Mira stays one-sided, and is not a romance.
- This opens one part of the pair residue that L-041 deferred. The rest of L-041 stays deferred.

### Who the Commander was, 2026-12-25 (L-071, opening part of L-025)

Manraj saw a playable draft and chose "Yes, add all four". The Commander panel asks who you were before the ship. "You'd rather not say" is the default, and plays the game without a past.

- **Four pasts** (SUN-COMMANDER-PAST-01, `src/scenes-110.js` to 114): a judge who heard 611 appeals for a berth and granted three; the strike leader who shut the yard that built the ship; the captain who lost the *Patience*; and nobody, a bus driver who was taken for the Commander at the gate.
- **What a past changes:** the opening, one order at the start, one early event, one way through each of the two failures at the vault, Elias's file, what the crew say, one late talk, a line in the ending and an object for the shelf. Each is true only in the run that picks it.
- **No past is better than another.** Nothing is scored, and the crew's trust moves by a few points at most.
- **No longer runs.** The early event and the late talk each stand in for something else, and one late crew story drops out.
- The two growers who were struck off are people that the Commander had met. They are never named. No new named crew.
- The Commander still has no face, portrait, gender or name.

### One evening at a time, 2026-12-25 (L-072)

The game was played through as five new players. Four questions went to Manraj with a recommendation each, and the answer was "Yes, build all four".

- **One private hour each evening** (SUN-ONE-EVENING-01). Four partners used to fit into one night, back to back. Now the first quiet night has time for one, and the lamp in the corridor is lit again on later evenings, after something else has happened. The second approach by the same person still belongs to the same evening. No scene is cut or changed.
- **The form after the opening.** On a player's first run, Begin goes straight into the story, and the callsign, seal and oath are asked on the way from Lena to Elias. Later runs ask first, because the past, the terms and the choice of ship change the opening.
- **Fewer doors on a first run.** Four at a time, seven hours at the first stop and ten in all. The rest wait for the next run.
- **One limit for every run** (SUN-WARM-MIDDLE-01). Seven and ten hold on later runs too, and a private evening is one of them. The lamp itself is never turned off by the limit: whoever still waits has the second stop. Two other doors come between one evening and the next, and a door that closes ends the evening.
- **Kept as it was:** saving the living at the vault still rules out a landing.

### Without a connection, 2026-12-25 (design call 243)

- **SUN-OFFLINE-01.** A phone that loses its signal in the middle of a run used to lose its pictures, and a reload lost the game. The page now keeps one whole copy of itself, plus each picture once it has been shown. The site always comes first, and a copy is used only when every file in it has arrived. This is a file the browser runs, not a backend or an account: no save is read, written or sent.
- A picture that can't be had closes its space instead of leaving a broken frame.
- Added to an iPhone's Home Screen, the game has an icon and opens without Safari's bars. An iPhone keeps that copy's saves apart from Safari's, so the title says how to bring a run across with Export and Import.

### Eight endings worth reaching, 2026-12-25

What an ending means and what it takes to reach it are unchanged. No new ending.

- **A last scene for each of the five that had none** (SUN-ENDINGS-EARNED-01, `src/scenes-115.js`): The Living Ship, Still Burning, The Quiet Ship, Fracture and The Long Dark. Three answers each, none with a cost, and the ending says what came of it.
- **No longer runs.** The form with the figures on it no longer stands in front of every last order. The player may ask for it.
- **Every ending answers the air or the heat crisis.** Small mementos of the run moved from the ending to What Remains, under "About the ship".
- **Something else was possible.** One line on What Remains says what stood in the way of another way out, without naming it.

### 0.41 — External Review Pilot (was 0.37)

**Purpose:** put the private candidate in front of two strangers who have never seen the code or prior reports.

**Workstreams**

1. Select one mobile-primary and one desktop reviewer with no prior Sunsplitter playthrough.
2. Freeze the exact private candidate identity they will play.
3. Full start-to-end runs plus explicit probes for dead speech, unpaid cost, save loss, softlock, and false ending.
4. Ranked P0/P1/P2 report with scene/UI, device/browser, and reproduction.
5. Retest only after owner-ranked repairs. Repairs are one-concern PRs, not a new mid-version invented here.
6. Feed 0.42 cohort design. Do not start the cohort inside 0.41.

**Entry:** 0.36 passed and the growth waves exited (§14A), or Manraj opens 0.41 by name.
**Exit:** both reviewers finished or their blockers are ranked; P0 closed and retested; first-run-trust and save-integrity P1s are closed or owner-deferred with a named later version.

**Hard holds:** PR 45/46, ART-R2 unless opened, main close-out, certification, auto-Netlify, public page, paying customers.

### 0.42 — Player Validation Cohort (was 0.38)

Bounded cohort on the exact private candidate. Separate correctness, accessibility, experience, and market findings. Define stop/continue thresholds before reading results.

### 0.43 — Commercial Readiness (was 0.39)

Execute §12. Public itch, disclosures, rights, price, and store truth live here — not at 0.33 or 0.35.

### 0.44 — Launch Rehearsal / RC (was 0.40)

Execute §13 rehearsal against one frozen identity.

### 1.0 — Public Release

Execute §13 launch gate. Manraj remains the final and separate go/no-go authority.

### Rebuilding the ship, 2026-12-25 (L-073)

Manraj saw a playable draft and chose "Yes, put it in".

- **Seven shut rooms, five to a run, three repairs** (SUN-REBUILD-SHIP-01, `src/scenes-120.js` to 123): the operating room, the baths, the big kitchen, the cinema, the machine shop, the suit room and the records room. The two that a run lacks are never both missing from the next.
- **Chosen on the ship itself** (L-119), which is in the Menu afterward. A tap on a shut room shows what's behind the door and its order. Opening nothing is allowed.
- **One can be lost.** Frost has got into one of the five, and it is gone if the second repair passes it over.
- **What a room does:** a scene on the day it opens, then one more way out of a deadly order (operating room, suit room, records room, machine shop), an answer to both crises (baths), another way to end the last supper (kitchen, cinema), or an evening (baths, cinema).
- **Remembered to the end:** a line for each room in every ending, for one that stayed shut, in the last order and in What Remains.
- **No longer runs.** It stands in the place of `arc_fork` and the screens behind it. A save from before plays those.
- No meter and no parts to collect. Nothing says which rooms were the right ones.

### A slower build-up, 2026-12-25 (L-080)

Manraj chose this from five ideas for the romances: flirting, near misses and a first date early on, so that the first night is earned.

- **Four notes on the door** (SUN-SLOW-BURN-01, `src/scenes-124.js`), a few screens before the lower ring fails: Lena, Mira, Amara and Sela have each asked for an hour. The Commander answers one, or sleeps.
- **The hour** is a near miss, and it's broken off.
- **The date** comes after the first rescue. It ends in a kiss, in another date, or in a friendship that both of them have said out loud. If she has died, her note is found instead.
- It starts no romance and shuts no door. The private hours open as they did, and none of their words changed.
- It's one of the run's early crew stories, so runs don't get longer by more than a screen. A first run always has it, and later runs a little over half the time, never twice running.

### An hour as somebody else, 2026-12-26 (L-081)

Manraj chose this from four ideas for the next big thing: once a run, you play one of the crew for an hour and see what they think of you.

- **The Commander falls asleep, and somebody else has the chair** (SUN-AN-HOUR-AS-01, `src/scenes-127.js`). It's any one of the eight who is alive and aboard, and never the same one two runs in a row. It comes once in a run, before the late crisis, when Vess has been aboard for a while or has been left.
- **What they think of you** goes by the order at the vault, by a promise broken, by a romance and by how you stand with them.
- **Something small happens,** and they settle it in their own way. The Commander wakes up to one line in the log, and may ask about it or not. Only the player knows the rest. What Remains says what they did.
- **In the place of one late crew story,** so runs stay as long as they were. Nobody can die in it, and no meter is added.
- The Commander stays faceless, and is only ever "they". Nothing in the hour says who the Commander was.

### In on it, 2026-12-28 (L-099)

Manraj, 2026-12-28 23:13 UTC: "we need more guy bonding time I think", and yes to "More story for the thinnest crew: Jiro and Vess still get the least personal time with you."

- **The Commander, Elias, Tomas and Jiro do something stupid together** (SUN-IN-ON-IT-01, `src/scenes-139.js`). They mend a tap that Mira has told them not to touch, and flood the galley. Elias asks to be robbed of his left boot while he's in it. Jiro's secret landing game gets out, and everybody helps. Two of the three in a run, a different one sitting out each time, and each comes back later: the part left over, Elias's revenge, and the landing.
- It takes two of the three men, living and on terms with the Commander. If one of them dies in between, the later scene is about what he hid, wrote down or left running.
- **Vess has a game for two that she played by herself for six years** (`src/scenes-140.js`), in every run where she isn't the partner. After the late crisis she has worked out how the other side cheated.
- They come to the player between other scenes and have no price. Nobody can die, no romance starts or shuts, and no ending's gate, title or meaning changes. A run is about three screens longer out of 156, over 36 whole runs at phone size.
- To take a story out: take its lines out of `LIVES_BEATS` in that file.
- **Earlier** (SUN-MEN-EARLY-01, 2026-12-30). Manraj, from a run past halfway on the live version: "very limited guy bonding time". The second story waits on the way into the corridor, before any door, and three one-screen scenes about a stuck sofa (`src/scenes-147.js`) start in the first days with Elias, go on with Tomas's or Jiro's first night aboard, and end with all of them. They take no corridor hour, because counting one made the rarest private hours rarer. To take them out: take their lines out of `LIVES_BEATS` in `src/scenes-144.js`.

### Tenser numbers, 2026-12-26 (L-082)

Manraj chose this from four ideas for the next big thing: hull, trust and food get tighter late in a run, so more choices hurt, and the harder starts are retuned so that landing is possible on them. Before it, a careful player had full trust a third of the way in and a full hull soon after halfway, and in the second half only one tap in six moved any number.

- **A gain counts for less when a number is already high** (SUN-TENSER-NUMBERS-01, `statChange` in `src/state.js`). From 65 up a point counts for 0.6, and from 80 up for 0.35, never less than one point in all. A loss is always a whole loss, the vault isn't touched, and the button prints what the player really gets.
- **The second half costs something.** At five screens that every route passes once (the vault at night, the pump wall and Deck 4 alarms, the late crisis, and the last supper) the ship loses 6% of the hull and of the food that are left, and at the last of them a quarter of the trust above 55. It's a share, so a poor ship hardly feels it and it can never take the last of anything. Each place says so in one line, told three ways.
- **The harder starts are gentler over time.** They begin as low as they did. The failing hull loses 4 at its ten places (it was 6), short stores 3 (it was 4), and all three together 4 and 2 (they were 5 and 4).
- No ending's title, meaning or rule changes, no meter is added, no death is added, and a run is as many screens as it was. An older save carries on with the numbers it has.

### She comes and finds you, 2026-12-28 (L-097)

The other half of the same audit. When she wasn't the Commander's partner, Mira had 1.3 personal screens a run (and seven about work), Vess had about two, and Amara was hardly seen after the first third.

- **Mira, Amara and Vess each have a story in two halves as a friend, and each of them comes to you** (SUN-HER-OWN-STORY-01, `src/scenes-138.js`). Mira has made a music box and needs somebody else to turn the handle, and later she has found out why the first one made her mother cry. Amara hides a jar under your bunk, and later it goes off. Vess has a list of words that she has only ever read, and later there's one more.
- **Two of the three in a run,** and a different one sits out each time. A partner gives her place to the next. If Mira has died in between, you find the tag that she left on the box.
- They come between other scenes and don't take corridor hours. A run is about two screens longer than before the two sets of stories, out of 150.
- Nobody can die, nothing has a price, and no ending's gate, title or meaning changes. It starts no romance and shuts none. To take a story out: take its lines out of `LIVES_BEATS` in that file.

### He comes and finds you, 2026-12-28 (L-095)

Manraj asked, 2026-12-28 16:29 UTC: "it seems like some crew (especially the guys) dont get much dialogue or interaction with the commander, can we do an audit of crew interactions with the player and see which ones need more backstory, events or dialogue?" 84 played runs were measured. Jiro had 3.3 screens alone with the Commander in a run, and Elias nearly vanished in the middle of it. The men waited behind doors that a player had to pick; the women's stories came to the player.

- **Elias, Tomas and Jiro each have a story in two halves, and each of them comes to you** (SUN-HIS-OWN-STORY-01, `src/scenes-136.js`). Elias measures you with a piece of string, and later there's a coat. Tomas gives you a tin of dirt from the annex, and later something comes up. Jiro shows you the fix that he never took (`jiro_gap`, which was behind a door that nobody opened), and later he runs to tell you about a star.
- **Two of the three in a run,** and a different one sits out each time. If one has died, the third stands in. What you said in the first half changes the second. If he has died in between, you find what he left.
- **A run gets no longer:** each first half takes one of the corridor's seven hours. Jiro's own door in the corridor stands first in a run with his story.
- His last off-shift (`offshift_jiro`) was a page of figures. It's three sentences of them now, and his library book.
- No romance with any of the three, nobody can die, nothing has a price, and no ending's gate, title or meaning changes. To take a story out: take its lines out of `LIVES_BEATS` in that file.

### One picture that shows a brow, 2026-12-28 (L-096)

Manraj made a picture of Vess and the Commander at the observation window, was told that the partner's forehead and brow show above her hair, and said: "ok you can just lock in this image".

- `images/vess_window_night.jpg` (SUN-VESS-WINDOW-01) shows in the private hand of the card night (`cards_private`, `src/scenes-58.js`), with Vess only. That hour showed empty bunks. Two short passages put it on the observation deck. The other partners' hands keep the empty bunks.
- L-025 and L-029 stand for every other picture. The setting that covers nudity covers this one.

### Time passes, and the evening after, 2026-12-28 (L-094)

Manraj asked, 2026-12-28 16:30 UTC, for a review of the whole storyline, plot and dialogue. Whole runs read in order showed two gaps before anything else: the ship hardly stopped when one of the four died, and the months that Lena's illness needs went by without a word.

- **The long middle** (SUN-TIME-PASSES-01, `long_middle` in `src/scenes-135.js`), once a run, in front of Lena's alarm: ninety-one days in which nothing goes wrong. The Commander says who most of them were spent with, or that it was the night watch. That person remembers it at their own alarm, and What Remains does afterward.
- **The evening after** (`night_after`, the same file), after Lena, Tomas, Elias or Mira dies at their alarm: that night, the rest find what they did for everybody and never mentioned. After Mira's death Elias's own evening stays his. A date can't come straight after a death anymore, and the quiet hour before the crisis gives way when the last alarm had one of these.
- Nothing has a price beyond a few points of cohesion or hull, nobody can die, and no ending's gate, title or meaning changes. To take one out: take its line out of `LIVES_BEATS` in `src/scenes-80.js`.

### Love under pressure, 2026-12-28 (L-100)

Manraj picked it as the next build, 2026-12-28 23:13 UTC: "your romances get tested by the big emergencies, and your orders have a cost at home".

- **The hour** (SUN-UNDER-PRESSURE-01, `press_<name>` in `src/scenes-141.js`), once a run, when the air or the heat goes and before anything has been tried. Somebody has to hold a flap or turn a wheel for an hour, and there's a slate for names. The Commander's partner has put hers on it. Leave it there, rub it out and send somebody she minds about, or go. Whoever goes in is hurt, and gets over it.
- **At home** (`home_<name>`), once the crisis has been answered: what that order did to the two of you. Nothing undoes it. There can be a rule from then on (she hears it first), or it's held, or it stays open.
- **She may not ask.** The evening after somebody dies at an alarm (`night_after`) has one more answer: go home with her, and let the rest manage. If the Commander stays with the crew, the next time she goes in first, and says so on the channel.
- **Later**: the corridor after the crisis, her last moment, the last order (with a rule, she's told before the others) and What Remains all know how it went.
- **Length**: it has the place of the quarrel and the making up (L-050) in two runs out of three, and the third keeps those. With several partners, the second one is who goes in the first one's place. No private scene or picture changes, nobody can die of it, and no ending's gate, title or meaning changes. To take it out: make `pressRun` return false.

### Ideas from other games, 2026-12-30 (L-103 to L-105)

Manraj asked what makes similar games fun, and picked eight of nine ideas, 2026-12-30 09:55 UTC: "Build it: Everyone to their posts, What they hold against you, A note while you were away, Let them talk, Hold it shut, Two habits, Who leads tonight, Show me what's new. No: You remember this". Each is its own ticket, and each can come out without the others.

- **Hold it shut** (SUN-HOLD-IT-01, `src/hold-it.js`). Three moments can be held: the winch while somebody rides the line to the annex (`act2_tether_hand_<name>`, every run), Amara's joint (`water_joint`), and the flap or the wheel when the Commander takes the hour themselves (`press_in`, new). A handle follows the thumb, and each time it gets to the end of its way one of four or five short lines goes by, with a move of its own (SUN-HAND-MOVES-01, SUN-PULL-HANDLE-01 after Manraj's "This scroll mechanic is not working well", 2027-01-01): pull down for the winch, and slide across when it swings; slide across and back for the leak; push up for the flap; turn the wheel. Nothing is on a clock: let go halfway and the handle slides back, and what is done stays done. Giving up is one of the scene's own buttons, which are always there as well. Six quiet moments have a pad too (SUN-MORE-HANDS-01, 2027-01-01): doing up Elias's coat (`coat_done`), Mira's music box (`tune`), keeping hold of the rail outside with any of the eight (`outside_dark`), lining up the jump without gravity (`drift_loose`), sending the ball of water along the row (`drift_garden`) and turning the radio on with Vess (`good_night_after`). They bring three more moves: keep hold (each line lasts two seconds of holding, and it waits while the thumb is up), bring a ring onto a cross, and turn a dial until something comes in. Where the button isn't on the screen, neither is the pad. To take one out: take its line out of `HOLDS`.
- **Two habits** (SUN-TWO-HABITS-01, `src/habits.js`, L-104). Six to choose from on the Commander form, two at most: light sleeper, good with your hands, never forgets a name, terrible liar, has to know, jokes at the wrong moment. Thirty buttons in all, each in a scene that was there already, with the habit's name in front. What a button does is copied from the scene's own order (`as`), so no branch changes, and it always gives more (SUN-ABILITIES-PAY-01): `HABIT_WARMTH` trust, and where the order moves the ship, about 4 more of one number in a new run and 2 in an older one (`habitsPay`). What Remains says which two. To take one out: take its line out of `HABITS`, and its row out of the form.
- **Everyone to their posts** (SUN-POSTS-01, `src/scenes-144.js`, L-105). One scene, `posts`, between the answer to the late crisis and the work itself, in a run with four people or more. A slate with four places: the crawl space, the wheel, the count and the door. One or two of the crew have put themselves down already, for the place that they shouldn't have. Tap a place to rub it out, tap a name to send somebody; what they say to it gives them away. An empty place goes to whoever shouts first. Then all four are told at once. Whoever is hurt is seen again when the crisis is over, and in What Remains. It is one more screen in a run. Nobody dies of it: Manraj, 2026-12-30, "No, but they can get hurt" (decision card).

### The crew at the heart of it, 2026-12-30 (L-107)

Manraj, 2026-12-30 11:07 UTC: "What else can we do to make the characters personalities more memorable and make the characters more compelling. I want the characters to be at the heart of the story". Offered a run built around two of the crew, Manraj chose at 11:16 UTC: "No, keep all eight equal".

- **One thing without asking** (SUN-OWN-STORY-01, `src/scenes-145.js` and `146.js`). Each of the eight does something that nobody told them to, and it's about what they want (`src/crew-word.js`, `want`). You answer, and some weeks later you see what your answer did. Seventeen short scenes: at most 80 words before the buttons, and an order first on each button.
- **Equal turns.** Somebody came to you by themselves four times in a run before this, and still does. The draw (`drawOwn`, `src/state.js`) gives a run four people and the next run the other four, so everybody has the same share over any two runs. Whoever has two stories gets the one they haven't had lately. Runs are the same length.
- **To start one by tapping somebody**: `ownReady(who)` says whether somebody has something for you, and which scene it is. It is there for free time (SUN-THE-TURN).
- **Whose alarm it is** (SUN-WHOSE-ALARM-01, L-109, `src/scenes-148.js`). An emergency that is one person's own mistake, and they say so while it's going on. Lena, Elias, Mira and Tomas had one each. Now Amara, Jiro, Sela and Vess do. A run has one of the four at most (two since L-120), in the place of a quieter story of the same person's, so runs are the same length. Some weeks later you see what it did to them. Nobody can die in one.
- **Nobody is left unfinished** (SUN-WHOLE-STORIES-01, 2027-01-01, calls 2450 to 2461, no new lock, `src/last-hour.js`). Measured over 360 runs, Lena, Mira, Tomas and Amara each had nothing with you after the late crisis in about half of them. Now the last free hour (`hourAsks`) is asked for by whoever is owed it, three people at most, or two beside your partners, who always ask. Mira and Amara can ask in any run. Whoever is still owed has one line (`LEFT_LINES`), at the ship's answer or at the supper, and the supper's own line goes to somebody who is owed (`nowAtSupper`). A quiet story of their own goes to Lena, Elias and Sela last, because each of them has a story in every run (`ALWAYS_TOLD_WAIT`). Runs are the same length.

### Sela's circles are a secret map, 2026-12-28 (L-098)

Manraj, 2026-12-28 16:29 UTC: "the yellow circle story arc with sela seems dumb, can we redo that whole arc?" Offered three directions, Manraj answered at 17:45 UTC: "lets go with direction 1, they can also represent location on the sector map".

- **What the circles are** (SUN-SELA-ARC-01, `src/scenes-137.js`). The people who sent Sela gave her a card with a number at each end of every line, and called it a blessing. The numbers in front mark the vault's hidden power line, for a man with a cutter who missed the hatch. The numbers behind mark twenty-three places along the course, where a boat with one seat keeps up with the ship. They are yellow rings on the course map from the moment somebody works it out.
- **Five new scenes**: you hold the string for her (`list_string`); the ship finds out (`list_lines`); the other numbers (`list_chart`), and the boat (`list_boat`, by choice); she asks what your habit at the doors is for (`frame_twice`). All of them come to the player without a door.
- **What the card says** (SUN-SELA-CARD-01). Manraj, 2026-12-29 02:44 UTC, on the picture of the card and the story: "her card is giberish, make this storyline smarter". The card is on the screen as real writing from the first scene. It is a blessing in twenty-three lines, and the first letters spell CUT THE LINE TO THE CHILDREN. The player can see it before anybody in the story does. All twenty-three have to be cut, one a week, because the ship goes round a single cut and would take the rest for wear, and that is why there is a place for the boat every week. Sela knows it by heart and has been saying it to the vault. One new scene, `list_words`. When the card is hers again she writes two new lines, and it says NOT THE LINE TO THE CHILDREN.

- **Rewritten**: `quiet_sela`, `arc_living_2`, `filters_stencil`, `sun_payoff` in its three tellings, and the Yellow Circle route, where the crew hide twenty-three circles among hundreds and Sela has to learn to paint a bad one. The ending says so when the Commander was never any use to her.
- The private scenes and every picture stay as they were. No ending's gate changes, nobody can die of it, and flags from older saves still load.

### Ten pictures that were never shown, 2026-12-28 (L-093)

Manraj asked, 2026-12-28 06:19 UTC: "can you see if any scenes for the unused art make sense. Only if the art is good". Ten were offered on a page, with the scene's words beside each. The answer was yes to all ten: "put them all in".

- **Eight go into scenes that were there already** (SUN-UNUSED-ART-SCENES-01), and four sentences change to match them. Each shows only when everybody in it is alive and aboard. What a scene showed before stays for the runs where somebody is missing.
- **Two get a scene each** (`src/scenes-134.js`). `water_joint`: a joint lets go behind Amara's bean rack, on a plain day in the first half. `vault_count`: Jiro has counted how many times the vault door has been opened. A run has one of the two at most, and every other run has the other one.
- Nothing has a price beyond a point or two of cohesion, nobody can die, and no ending's gate, title or meaning changes. To take one out: take its line out of `LIVES_BEATS` in that file.

### One more of you, 2026-12-28 (L-092)

Manraj, on the art review page, 2026-12-28: yes to a scene for the five pregnancy pictures in the Drive folder.

- **One scene, once a run at most** (SUN-ONE-MORE-01, `src/scenes-133.js`, `child_coming`), in a run where the Commander told Lena to stock for both outcomes and somebody it could be has lived and wasn't wronged. It comes last in the chapter aboard, or on day thirty-five after a landing, before Noor. Everybody has known for months, and it's the day that somebody says it out loud. Each of the five has words and a picture of her own, and so have Amara and Tomas together.
- The Commander puts a hand there, or says it at supper, or rules a line on the rota. The ending says so, in place of the line that was there for a child on the way.
- When there are several partners it is whoever trusts the Commander the most. What the child will be, what it's called and how it goes are never said. Nothing has a price, nobody can die, and no ending's gate, title or meaning changes. To take it out: make `childWho` return "".

### The opening in still pictures, 2026-12-28 (L-091)

Manraj asked whether an opening film or opening pictures would be better, after a film that did not come out well, and then, 2026-12-28 04:30 UTC: "ok opening shots for introducing all the characters on the ship? We can also find out how rourke got hurt".

- Eleven still pictures with a line each, before the first scene: the door, the empty bunks, everybody aboard at what they were doing in the first hour (Elias, Lena, Mira, Amara and Sela, Tomas, Jiro), Rourke, the ring, and the Commander waking (SUN-OPENING-SHOTS-01, `src/engine-opening.js`). Vess is not aboard yet, so she is not in it.
- It shows how Rourke was hurt: there was something at door six, he took his keys and went to look, and the docking ring tore open with him in it. It never says what was out there. That stays the late boat's (L-070).
- A device shows it once. After that, a new run opens with the three short slides. A picked past keeps its own first two and its last, with the crew in between.
- The pictures are ones that the game already had. New ones go in only on Manraj's yes.

### Tomas's reserved line, 2026-12-28 (L-089)

Manraj, on a card that asked whether Tomas may say "People were tier four." in The Living Ship ending, 2026-12-28 03:59 UTC: "Yes, in that ending".

- He says it once, in that ending only, when he is aboard and alive (SUN-TIER-FOUR-01, `buildLivingShipText` in `src/engine-endings.js`). His loading sheet from the launch is pinned up with the back showing, because that is where the people were listed.
- The words are spent now. `scripts/verify/story.mjs` fails if they appear anywhere else.

### More of life aboard, 2026-12-27 (L-088)

Manraj, on the chapter below, 2026-12-27 17:50 UTC: "yeah lets keep it and maybe even expand on it".

- **The planet goes by** (SUN-LIFE-ABOARD-02, `src/scenes-132.js`, `aboard_pass`): first in the chapter, five days after the last order, when everybody has been told about the planet. They watch the place where they didn't stop, and the Commander waves, names it, or has the lamps put out.
- **An evening of stories** (`aboard_told`): last in the chapter, some weeks after the birthday. A partner is telling one that the Commander knows by heart. It is told differently for each partner, for the two together, and for several. If the partner has died, the crew can't remember the end of her story, and the Commander can. With nobody, the crew tell the one about the sock.
- The endings say what came of both. Nothing has a price, and no ending, gate or title changes.

### Life aboard, 2026-12-27 (L-087)

Offered to Manraj as the next big thing, and picked by the project's coordinator while Manraj was away, under the standing instruction to keep building. Kept by Manraj on 2026-12-27.

- **A run that flies on has a last chapter** (SUN-LIFE-ABOARD-01, `src/scenes-132.js`): three short scenes over about a month, between the last order and the last scene of The Living Ship, Still Burning and The Long Dark. Landfall, The Yellow Circle and The Way Back have routes of their own. The Quiet Ship and Fracture are left as they were, and so is a run whose last order was to hold course: the planet is a few days off then, and this takes a month.
- **The alarm** goes off for a sock, and the Commander says what is to become of the alarm. **The list** of what has to be done is empty for the first time, and the Commander says what to do with a day. **A birthday**: they've picked one for the Commander, since the yard left it blank.
- One short paragraph in those endings says what came of the three. Nothing has a price, and no ending, gate or title changes.

### Couples in the first winter, 2026-12-27 (L-086)

Manraj chose this from three ideas for the next big thing: a run that lands shares its first winter with everyone the Commander is with, and the chapter changes with who came down.

- **The only door** (SUN-WINTER-COUPLES-01, `winter_door`, `src/scenes-131.js`), on day fourteen. One piece of plate is left over, and it's a door that the ship can't open. Each partner wants it for a reason of her own; several partners want it together; two of the crew who are a couple may want it too; and where the only partner has died, somebody has chalked her name on it. The Commander gives it to one of them, or to everybody in turns, or leaves it leaning on the wall.
- **The first walk** (`winter_out`), on day thirty-one, for a run with a living partner who wasn't wronged. The top of the sky has come down as snow, so there are stars.
- Each has a line in the ending. A landing with no partner and no couple meets neither scene. Nothing has a price, and a landing still can't be lost.

### The crew can overrule you, 2026-12-27 (L-085)

Manraj chose this from four ideas for the next big thing: once a run, late on, they vote against an order of yours, and you live with it or fight it.

- **The vote** (SUN-OVERRULED-01, `hands_up`, `src/scenes-130.js`), at supper, in front of one of the late alarms. It's about one order that this run really gave: where the power went at the vault, who has the keys, or the rule that an order starts when it's given. A run asks about another than the last one did.
- **Who puts a hand up** goes by what each of them makes of the order and of the Commander. It's always carried. People who trust the Commander keep their hands down, up to just under half of them.
- **Three answers**: carried, four nights and count again, or no. Each has a price that is on the button.
- **Four nights later** (`hands_after`), before the late crisis, something has come of it, and each answer has three ways to end: your name on their list, CARRIED written on a door after all, or your own hand up against yourself.
- It's remembered before the last order and in the ending. It isn't a change of command (that is scenes-71), it undoes no flag that another scene reads, and no ending, death or meter changes. The corridor closes one door earlier for it.

### The ship writes back, 2026-12-27 (L-083)

Manraj chose this from three ideas for the next big thing: once you learn that the ship ordered the launch, it keeps writing to you, and you decide what it may do by itself.

- **It asks** (SUN-SHIP-WRITES-01, `ship_asks`, `src/scenes-129.js`), in front of the last supper or the scene after it, once its reply about Tube 3 has been answered (L-075). It has learned that silence isn't a yes, so now it wants a yes for everything. The Commander says what it may do without asking: the small things, whatever it thinks is right, or nothing.
- **It does something, or doesn't** (`ship_did`), once the last order has been given, on the run's own road: it counts people in at a landing, gets ready to say sorry on the way back, asks for a yellow circle, gives up its half a watt in The Quiet Ship, or meets another draft and another door. What it was allowed decides how it goes.
- In between it leaves a line in one or two late scenes, and what the two of you came to has a line in the ending.
- Nothing after the last order moves a number, so no ending's title, meaning or rule changes. No meter, death or crew member is added. The corridor closes one door earlier, so a run is as long as it was. An older save past those places ends as it did.

### Several partners at once, 2026-12-27 (L-084)

Manraj asked for new romance scenes that Grok can make pictures for, and ruled that the Commander can be with several people in one run, each with a full story. Before it, only one partner a run had her two moments, a quarrel and a making up, and Lena, Mira or Sela could be shut for the run by getting together with somebody else aboard.

- **An hour out with each of them** (SUN-FIRST-DATES-01, `src/scenes-128.js`): Lena cuts your hair, Mira makes a sky out of a filter drum, Amara hangs a swing in the cargo well, Sela draws you, and Vess throws washers at your hatch. It takes one of the corridor's hours.
- **Everybody's whole story.** The first partner's plays by itself, as before. The others' are doors in the corridor and on the late watch, two at a time at most, so only a player who wants them has a longer run.
- **An evening in the baths with each of them** (SUN-BATHS-ROMANCE-01, `src/hangouts-baths.js`), on her own page in free time once the baths are open: a short talk, then the private hour under the showers as it was, a new one, or just company. Each takes one of the corridor's hours.
- **Two people who are together can ask you in,** both of them, to your face. A no closes nothing else.
- **The bed that they built,** for two partners or more; the last night before landing, at the lamp and on the way back can be spent with all of them; and the closing lines of the endings name everybody.
- No private hour is changed, no meter is added, and nobody can die in any of it. The six scenes have pictures from the game until the new ones are made and approved.

### The first winter, 2026-12-25 (L-074)

Manraj chose "The first winter after Landfall" from three ideas for the next big thing.

- **A run that lands plays on for forty days** (SUN-FIRST-WINTER-01, `src/scenes-109.js`): four short scenes between the hatch and the ending. A run that ends any other way never sees them.
- **One building.** There is plate and gas for two doors, a garden or a room. What was built gives another way through the cold, and stands in the ending.
- **A name.** Three of whoever is alive have each chalked a word for the place on the wall. The Commander writes one of them in the log, or none.
- **The cold.** The top of the sky freezes, and snows on the pipe that the ship breathes through. Every answer gets everybody through. Good suits, the cinema and the big kitchen each change how.
- **Noor.** The book that came with the vault says to begin with one. The Commander begins with her, or leaves it to the crew, or waits. She isn't born in the game.
- **The ending changes with it:** what was built, the name, the cold and the vault, and a new last picture of the person the Commander is closest to.
- No order there has a price, and nobody can die, so a landing can't be lost once it's made. The old Landfall text stays for saves that ended before this.

### Who ordered the launch, 2026-12-25 (L-075)

Manraj chose "Yes: the ship did, by mistake" when asked if the game should finally answer it.

- **One scene, late** (SUN-WHOSE-ORDER-01, `src/scenes-118.js`): the ship answers the question that Elias typed in on the first day. If he's dead, the Commander reads it for him.
- **What it says:** there was a draft in the tube. It asked if it could shut the door for a moment, and nobody answered.
- **Three answers:** that it should have waited longer; Elias's own, or his signature; or that nobody else is coming. Each is in the endings.
- **Elias changes his mind.** Once he knows, he doesn't ask to go back.
- It settles whose order he followed. The five accounts of the cascade stay plural in everything else.

---

## 15. Wait for playtest — do not pre-slice

These items stay off 0.34–0.36 and the growth waves until the 0.33 playtest produces a classified finding or Manraj opens the named gate. The 2026-11-05 growth ruling (§14A) opens only what it names; everything in this table still waits.

| Item | Why it waits |
|---|---|
| ART-R2 identity/roster/crop audit | Explicitly HELD |
| STORY-SURGERY-R1 | HELD until evidence names exact prose |
| Cascade Allusive six light beats | Proposals; need host/voice/live-dead confirmation after play |
| Opening video, tutorial, crew dossier | Candidates; PX-1 must prove the failure |
| Ticket 2 / L-028 new-crew indicator | Default RETIRE until pre-registered mobile-PX threshold |
| Pair residue, pregnancy delayed texture, unchosen-debt cascade | Evidence-gated density |
| Economy rebalance / outcome-envelope retune | Needs human play, not another model prediction |
| Ship-exterior damage-cause canon | Fable proposal + owner lock; not a version slice |
| Spoken 140,006 prose sweep | Only if playtest hits the old count as a visible lie and owner wants it now |
| Command-authority/sexual-power tickets | Audit after play notes, not before |
| Voyage chronology bible as blocking work | Useful, not a version |
| New art generation or unwire of discarded Vess plates | ART-R2 still held |
| Any leftover-drain identity from 0.30.1–0.32 | Closed on purpose |

Playtest **bugs** (softlock, dead speech, save loss, unpaid cost, broken image, version label lie) stay on **0.33** as one-PR tickets.

---

## 16. Proposal, deferred, held, and rejected register

| Item | Disposition |
|---|---|
| Cascade Allusive six-beat package | PROPOSAL; wait for 0.33 playtest + owner open |
| Heavy standalone boarding manifest / cascade records scenes | RETIRED in favor of distributed allusion |
| Lena disposition beat | DEFERRED to a late evidence-backed private moment |
| Tomas “People were tier four.” | SPENT in The Living Ship ending, 2026-12-28 (L-089, §14A) |
| Earth-calamity opening video | CANDIDATE only after first-run evidence |
| Skippable tutorial | CANDIDATE only after a measured comprehension failure |
| Clickable crew portrait/details | CANDIDATE; descriptive only |
| Ticket 2 new-crew indicator | DEFERRED / default RETIRE under L-028 |
| Pair residue, debt, pregnancy texture | DEFERRED to evidence-backed narrative scope |
| Breast-cover/explicit-content toggle | LOCKED as L-040 (2026-11-23; §2): a pictures-only nudity filter, a reader setting, off by default, no new art |
| STORY-SURGERY-R1 | HELD |
| ART-R2 | HELD |
| Unrestricted AI roadmap editing | REJECTED; proposal PR only |
| Engine/state mechanical split | Engine: LOCKED as L-043 (2026-11-11, confirmed 2026-11-14; §2 architecture), `src/engine.js` into plain script files, no bundler. State (`src/state.js`): DEFERRED until after 1.0 or separate approval |
| Native wrapper, gamepad, achievements, cloud saves | OUT before 1.0 |
| Steam launch | DEFERRED to separate post-1.0 decision |
| Fixed event-order redesign | ACCEPTED LIMITATION unless explicitly reopened |
| Conventional HUD/dashboard/meters/quest log | REJECTED |
| V2 literal-name lint as zero gate | REJECTED; classified spike detector only |
| Leftover drain reopen | REJECTED unless owner reopens it by name |
| Close-out of this lane to `main` in the current window | DONE: Manraj go 2026-11-05, PR #492, `main` @ `e5a71fc` |
| Certification of 0.33 | HELD; last certified remains 0.28.1d |
| Romance arcs to named end states (D1) | LOCKED 2026-11-05, L-050; Wave 1 |
| Story growth II: widen Landfall and Yellow Circle (D2) | LOCKED 2026-11-05, L-051; a new post-ending cast is REJECTED; Wave 3 |
| Three local save slots plus export (D3) | LOCKED 2026-11-05, L-052; Wave 2 |
| Anonymous choice counter on a serverless function (D4) | LOCKED 2026-11-05, L-053; the only backend exception; Wave 3 |
| Cross-run ship memory: gallery, memory board, remembered endings (D5) | LOCKED 2026-11-05, L-054; never changes an outcome; Wave 2 |
| Text backlog store (2026-11-25) | LOCKED, L-062: a per-run, read-only record beside each slot's save; Wave 2 |
| Chapter start after a finished run | LOCKED 2026-11-05, L-055; Wave 3 |
| Breast-cover/explicit-content toggle (D6) | HELD on 2026-11-05; opened 2026-11-23 as L-040, a pictures-only nudity filter (§2) |
| Version renumbering: waves 0.37–0.40, review path 0.41–0.44 (D7) | LOCKED 2026-11-05, L-056 |
| Tools budget: playtest recruiting first, art and audio at their waves (D8) | LOCKED 2026-11-05, recorded under L-056 |

---

## 17. Agent operating rules

`AGENTS.md` v2 (2026-11-05) controls roles. The Grok program office, Build/GPT-Codex and Art bot lanes are retired; the rules below are their successors.

### Lead (Claude, lead chat)

- Read exact authority and runtime revisions. Record owner-approved locks and prevent out-of-order work.
- Keep confirmed findings, hunches, holds, and landed evidence distinct.
- Implement approved tickets one concern per PR from the work-branch tip; merge ticket PRs into the work branch with a merge commit once CI is green.
- Do not self-approve creative, canon, art, balance or commercial decisions. Do not merge to `main`, tag, release, deploy, repin Netlify, or certify.
- Do not leftover-drain.

### Myth (story helper chat; formerly Fable)

- Propose and review prose only; the lead lands it.
- Every scene declares preconditions, writes, death exposure, dead-speech check, and image status.
- Keep contested cascade lanes plural and phrase ownership exact.

### Hex (balance helper chat)

- Simulations and balance proposals only. Numbers change through a lead-reviewed PR.

### Muse (art helper chat; formerly Art)

- ART-R2 is held. Audit and request only from locked requests after that gate opens; cannot generate images.
- Match CURRENT identity, rectangular interiors, roster honesty, Commander anonymity, and `vess.jpg` as the official Vess face.

### External reviewers

- State exact build, method, coverage, device/browser, and limitations.
- Separate correctness from experience and recommendations from locks.

---

## 18. Quick reference

| Stage | State / exit |
|---|---|
| 0.30.1 | Drain closed on lane; NOT CERTIFIED |
| 0.31 | Systemic truth landed on lane; NOT CERTIFIED |
| 0.32 | Save trust exited ~7ec5b30; NOT CERTIFIED |
| 0.33 | Named playtest active at `685d400`; bugs stay here; ART-R2 held |
| 0.34 | Phone a11y/perf matrix passes |
| 0.35 | Private package + private itch path proven; no publication |
| Playtest response | Post-0.35 / pre-0.36 version-lane follow-ups, done; 0.36 not opened |
| 0.36 | Same browser game works on PC without phone regression; paint on tip, not certified |
| 0.37 | Wave 1 Deeper Crew: romance arcs, callbacks, friction, per-crew epilogues; gate 1 = Manraj's run plus one stranger's full read |
| 0.38 | Wave 2 Replay Tools: backlog, three slots, gallery, memory board, remembered endings, reader settings; gate 2 = 3–5 stranger playtest |
| 0.39 | Wave 3 Story Growth II and Choice Statistics; gate 3 = both routes played, stats fail closed |
| 0.40 | Wave 4 Presentation: audio, animated title, SFW decision; gate 4 = Manraj's sign-off in play |
| 0.41 | Independent pilot findings ranked and retested |
| 0.42 | Cohort evidence supports product and commercial decisions |
| 0.43 | Rights, policy, store, support, privacy, and package truth ready |
| 0.44 | Frozen RC survives rehearsal |
| 1.0 | Owner-authorized public release at exact verified identity |

**Current next action:** Wave 1, 0.37 Deeper Crew (§14A), starting with `SUN-ROMANCE-ARC-01` (Lena). The earlier instruction stands for version paint: the playtest response plan is history, and the paint rule is unchanged. Do not mint or open 0.36 as a certified version; wave paint moves only when Manraj names it.

**Hard holds that survive every later version in this file:** leave PR 45/46; ART-R2 held; no certify; last certified `0.28.1d`; no auto-Netlify; no main close-out; no leftover drain.
