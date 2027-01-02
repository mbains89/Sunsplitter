# Sunsplitter — Current Status

`schema_version: 4`
`updated_utc: 2027-01-02`
`work_branch: version/0.30.1-main-reconcile-ci.1`

One short page: what is live, what is frozen, what comes next, and where to look. Process is in `/AGENTS.md`, decisions are in `LOCKS.md`, approved scope and order are in `ROADMAP.md`.

## Live now

- https://sunsplitter.netlify.app shows **close-out .55**: `main` at `2744ae7c` (PR #1084), Netlify deploy `6b382c1c02049d7523ea0ca3`.
- To go back one version: .54, `main` at `e2a4c1aa`, deploy `6b3804aa9d1e9cbe932a890a`.
- The live site changes only on Manraj's typed yes, each time.

## Frozen: the next live update

- **Close-out .56**, PR #1172, head `a89dbe83`: the work branch at `4185f6c9`. Nothing more goes into it. Only a fault that Manraj's own run finds changes it, on a branch from that commit, as the close-out after it.
- It waits for Manraj: a run of their own on the iPhone, a typed yes, and who uploads it.

## Next

1. Manraj's run, then .56 goes live.
2. Three strangers play it. Until they have, no new emergencies, hangouts, dates, side stories or people go in (Manraj, 2027-01-01). Fixes and chapters go on.
3. Waiting for them, as open pull requests: #1159 (love scenes), #1128 and #1145 (hangouts), #1136 and #1139 (emergencies), #1141 (second chapters), #1160 (the living crew), #1137 (Nico and Gabriel, a trial). #1157 (six quiet moments by thumb) waits for Manraj to try it.

## Merged since the frozen version

Finished work goes into the work branch and waits here for the update after .56. One row for each pull request, in one or two sentences. When a close-out is made, its rows go: git keeps them.

| PR | Ticket | Player-visible change |
|---|---|---|
| 1173 | SUN-SHORT-STATUS-01 | **No new lock.** Nothing the player sees. This page is one short page again, and `verify` says so when it grows past 16,000 characters |
| 1174 | SUN-OUTSIDE-FINDINGS-01 | **No new lock.** Seven unclear places that GPT and Gemini found, mended in a few words in every telling: why the lower ring can't be left and where its back hatch is, the way out through a hatch a foot wide, what the restart package is, the day in medbay before "the alarm is over", Mira's "six of us", and the button that asks Elias about his file. Calls 5000 to 5006 |
| 1175 | SUN-FOLD-REPORTS-01 | **No new lock.** On the way to fetch Jiro, "Go now, on the old numbers" and "Hear Tomas out first" no longer open a screen that only reports the burn. The report is the answer to the order, read on that screen's picture (Manraj, board q290). Runs saved before the shorter runs keep both screens. Calls 5020 to 5022 |
| 1177 | SUN-PICKED-PICTURES-01 | **No new lock.** Fifty scenes show a picture of their own that Manraj picked on 2027-01-02, where most borrowed one that didn't fit: Vess and her six mugs, Jiro's noodles, the sofa stuck in the corridor, the lemon tree, Tomas strong again at the garden |
| 1183 | SUN-OUTSIDE-FINDINGS-02 | **No new lock.** Two more batches that Gemini and Claude found by reading the code. The journal shows only its own orders, and names only the dead of the lower ring under it; a shared vault gets the landing warning too; older ship links open; safer saves in rare cases; about thirty lines that had lost their sense when scenes were shortened. Mira tells you the week in which keeping both stops working. Calls 5023 to 5034 |
| 1180 | SUN-PICKED-PICTURES-02 | **No new lock.** Thirty-nine more pictures that Manraj picked on 2027-01-02: Vess telling a joke to Jiro, Amara and her jar, the sofa at night, the children's boots, an engine deck without valve wheels and fire |
| 1182 | SUN-PICKED-PICTURES-03 | **No new lock.** Sixteen more pictures that Manraj picked on 2027-01-02, most of Amara: no old metal key on her, and Rourke's kind of key only where the story has it. The quarrel over the parts cage shows Mira and Elias |
| 1184 | SUN-CAHYA-01 | **No new lock.** The first child in the vault is called Cahya, not Noor (Manraj, the board, q218). Runs that have begun show the new name too |
| this PR | SUN-PICKED-PICTURES-01 | **No new lock.** Fifty scenes show a picture of their own that Manraj picked on 2027-01-02, where most borrowed one that didn't fit: Vess and her six mugs, Jiro's noodles, the sofa stuck in the corridor, the lemon tree, Tomas strong again at the garden |
| this PR | SUN-OUTSIDE-FINDINGS-02 | **No new lock.** Two more batches that Gemini and Claude found by reading the code. The journal shows only its own orders, and names only the dead of the lower ring under it; a shared vault gets the landing warning too; older ship links open; safer saves in rare cases; about thirty lines that had lost their sense when scenes were shortened. Mira tells you the week in which keeping both stops working. Calls 5023 to 5034 |
| this PR | SUN-PICKED-PICTURES-02 | **No new lock.** Thirty-nine more pictures that Manraj picked on 2027-01-02: Vess telling a joke to Jiro, Amara and her jar, the sofa at night, the children's boots, an engine deck without valve wheels and fire |
| this PR | SUN-PICKED-PICTURES-03 | **No new lock.** Sixteen more pictures that Manraj picked on 2027-01-02, most of Amara: no old metal key on her, and Rourke's kind of key only where the story has it. The quarrel over the parts cage shows Mira and Elias |
| this PR | SUN-OUTSIDE-FINDINGS-03 | **No new lock.** Small things that the reviews suggested, on top of SUN-OUTSIDE-FINDINGS-02. Four headlines don't give the scene away, or ask what has one button. Elias at the power fault, and the late crisis, know that the vault had given up power before. Sela remembers whether you spoke to them before you came into the ring. Calls 5035 to 5039 |

## Where to look

- Every row from PR 891 to 1171, the old open points and decisions 1 to 38, word for word: [this page at 4185f6c9](https://github.com/mbains89/sunsplitter/blob/4185f6c97dc683e18b3a3cc4c46da270621fa23a/artifacts/PROJECT_STATUS.md). "STATUS decision 27" in another document means the list there. Questions marked open there are still unruled.
- Rows from PR 434 to 889: [in git's history too](https://github.com/mbains89/sunsplitter/blob/779c000eeda7c6fff19c0af218b0ce8a622b32d8/artifacts/archive/STATUS_ROWS_434_TO_889.md).
- What each close-out brought: the pull requests from `version/0.30.1-main-closeout.*` into `main`.

## Release state

`last_certified_baseline_label: 0.28.1d`
`version_integrity: NOT_CERTIFIED`
`release_state: NO-PUBLISH`
`release_artifact: none authorized`
`deployment: none authorized`
`sequential_gate_closure: none credited from 0.28.2 onward`

- No tag, GitHub Release or certification without Manraj's word. A site update is none of these. `VERSION.md` is paint, not certification.
- Current art is **PRESENT / UNRECONCILED / NO INTEGRATION OR RELEASE CREDIT**: a picture in the repository implies no approval, publication right or release credit.
- **L-025 — LOCKED**, **L-026 — LOCKED**, **L-027 — LOCKED**, **L-028 — DEFERRED**: the words are in `LOCKS.md`. L-020 to L-024 remain ruled.

<!-- STATUS_COMPLETE -->
