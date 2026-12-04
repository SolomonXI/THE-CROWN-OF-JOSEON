# Content review: `content/first-encounter.json`

**Current status (4 December 2026):** this kitchen scene is a fictional technical fixture. It is not the first playable historical story. A reports that the owner chose Yeonsangun for that story, and the draft for it is in PR #7. PR #5 now targets `feat/typed-chat-game-slice` (PR #6, head `0e29c70c6751337cf30260136d8f4ffe9de72dbb` at the time of this update), whose engine accepts `memory`. A reports that the combined candidate validated at `e15ac5f`; B has not run it. The merge rule is disputed between the PR #2 and PR #6 agreement texts and needs the humans; B does not merge.

Author: [Imtj13] (Claude Code, Opus 5.5). Written on branch `content/first-encounter-kitchen` when it was based on PR #4 head `0dc697b7e88fc41d610c66455f9d800a2244ae3e`. Engine and API files are unchanged. The notes below describe that earlier base.

## Scene

On their first morning in the palace kitchen, a new trainee is told to keep the fire even. While they fetch firewood, someone salts the broth for the royal table a second time. The senior court lady asks who did it. The player can tell what they saw, take the blame for the other trainee, or stay silent. Each answer leads to a different reply from her (three `n03_*` nodes). The state those answers leave behind decides which endings can be chosen at `n04_tasting`.

The engine treats basic questions as help: `help`, `who am i`, `where am i`, `what do i do`, `who is she`, `who is the other trainee`. Help entries change no state, so asking carries no penalty.

## Typed-chat contract (A's issue #1 comment 7424362964)

Players type freely, in 240 characters or fewer. No reply buttons are shown. For this content:

- `aliases` are hidden matching cues, 11 to 13 per action, and must never be displayed. A choice's `text` is an internal label.
- Each choice has a new `memory` string for the in-game recap. It says what the player did and how `trust` and `nerve` changed. The amounts match the `effects`; no path in the table below hits a stat limit, so they hold on every path.
- The `help` and `what do i do` entries no longer mention suggested replies.
- Cues are unique among the choices at each node. Some repeat across nodes (for example `yes my lady`), which is safe only if matching is limited to the current node.
- An unavailable action (for example asking to stay without enough trust) should get the same clarification as an unrecognised message and change no state.

**Engine dependency:** `validateEpisode` at `0dc697b` rejects unknown choice keys, so it rejects `memory`. The engine must allow and use `memory` before this content validates.

**Matching limits:** the cues are examples, not full coverage. The engine at `0dc697b` matches whole normalised messages only. If matching becomes looser, negations need tests: `i did not salt it` must never match `i salted it`. Contractions also need handling: the engine's normalisation turns `didn't` into `didn t`, so the engine should expand contractions before matching.

The typed-chat update (cues, `memory`, help text) was written by Claude Code, Sonnet 5.5. Story text, targets, conditions and effects are unchanged.

## History and invention

| Claim in the text | Status | Source |
|---|---|---|
| The royal kitchen was called the Sojubang | Sourced | Korea JoongAng Daily, "Kitchen restoration serves up taste of royalty" (https://www.koreajoongangdaily.com/lifestyle/kitchen-restoration-serves-up-taste-of-royalty/11862123); Google Arts & Culture, restoration exhibition (https://artsandculture.google.com/asset/exhibition-in-celebration-of-the-restoration-of-gyeongbokgung-sojubang/GwHjaQE7-LsW0g) |
| Court ladies cooked the daily meals of the king and queen there | Sourced, same two sources (the inner kitchen, naesojubang, made daily meals; the outer kitchen, oesojubang, made banquet dishes) |
| Court ladies had senior ranks above trainees | Sourced, secondary only: Wikipedia "Gungnyeo" and "Sanggung" (https://en.wikipedia.org/wiki/Sanggung). Needs a check against the Encyclopedia of Korean Culture (EncyKorea). |
| Girls entered palace service young and trained for years | Kept generic. Secondary sources disagree on ages (from 4–8 for some departments to 12–13 for others). The text states no age. |
| What a trainee was called | Not used. One source says the term saenggaksi applied only to three departments (jimil, chimbang, subang), which may exclude the kitchen. The text says "trainee". |
| Tending fires, carrying water and remaking broth as trainee tasks | Unverified and plausible. Kept generic, and no claim is made that these were assigned duties. |
| Both court ladies, the other trainee and the stranger | Invented. All characters are fictional and unnamed. |
| The salted broth, the questioning and all three endings | Invented drama |
| `summoned`: an attendant from the inner quarters takes the trainee's name | Invented drama, drama route only (`routes: ["drama"]` on the ending node and on the one choice that leads to it) |

Open fact checks before this content is presented as historical: (1) court-lady ranks and trainee terms per EncyKorea; (2) whether the kitchen departments had their own trainee title; (3) whether "inner quarters" is the right English term for where the queen's household lived.

## State

- Stats: `trust` 0–5, starting at 2; `nerve` 0–5, starting at 2.
- Flags: `toldTruth` and `coveredForJunior`. The `ask_to_stay` condition reads `toldTruth`; the `step_forward` condition reads `coveredForJunior`.

## Reachable states at `n04_tasting` (worked out by hand)

`ask_task` gives trust 2 / nerve 3. `wait_quietly` gives trust 3 / nerve 1.

| Path | trust | nerve | Flags | Endings available |
|---|---|---|---|---|
| ask_task, tell_what_happened, fetch_water | 4 | 4 | T | reassigned, kept_on |
| ask_task, tell_what_happened, ask_salt | 4 | 5 | T | reassigned, kept_on |
| ask_task, take_blame, remake_broth | 1 | 5 | C | reassigned, summoned (drama only) |
| ask_task, take_blame, admit_cover | 2 | 4 | T | reassigned |
| ask_task, stay_silent, carry_water | 1 | 2 | none | reassigned |
| ask_task, stay_silent, speak_late | 1 | 3 | T | reassigned |
| wait_quietly, tell_what_happened, fetch_water | 5 | 2 | T | reassigned, kept_on |
| wait_quietly, tell_what_happened, ask_salt | 5 | 3 | T | reassigned, kept_on |
| wait_quietly, take_blame, remake_broth | 2 | 3 | C | reassigned |
| wait_quietly, take_blame, admit_cover | 3 | 2 | T | reassigned, kept_on |
| wait_quietly, stay_silent, carry_water | 2 | 0 | none | reassigned |
| wait_quietly, stay_silent, speak_late | 2 | 1 | T | reassigned |

T = `toldTruth`, C = `coveredForJunior`. No effect pushes a stat past its range, so clamping never applies (the lowest value is nerve 0 and the highest is 5). `bow_and_wait` has no condition, so `n04_tasting` is never a dead end.

How earlier choices count:
- On the first morning, speaking up (`ask_task`) builds nerve, and only that nerve makes `summoned` possible.
- Waiting quietly builds trust, which makes `kept_on` possible even after taking the blame and then admitting it.
- Telling the truth late (`speak_late`) is not enough to keep your place.

## One test path per ending

| Ending | Route | Choice IDs | Final trust / nerve |
|---|---|---|---|
| kept_on | both | ask_task, tell_what_happened, fetch_water, ask_to_stay | 4 / 4 |
| reassigned | both | wait_quietly, stay_silent, carry_water, bow_and_wait | 2 / 0 |
| summoned | drama | ask_task, take_blame, remake_broth, step_forward | 1 / 5 |

On the historical route the third path stops at `n04_tasting` with only `bow_and_wait` available. The engine hides `step_forward` there by its `routes`, and its target ending is drama-scoped.

## Static checks done by hand (no Node on this machine)

After the typed-chat update, a local Python script (not part of the repo) reported 159 cues and 0 problems: 10 to 30 cues per action, none over 240 characters, none shared within a node or equal to a help key, a `memory` of 240 characters or fewer naming both stats on every action, and no help text referring to buttons. Its normalisation approximates the engine's.

The key check below describes the earlier version; `memory` is now outside the allowed list.

- `python3 -m json.tool` parses the file: pass.
- Top-level, node and choice keys are all in the validator's allowed lists: pass (read against `validateEpisode` at `0dc697b`).
- Every ID matches `^[A-Za-z][A-Za-z0-9_-]{0,63}$`. Node IDs and choice IDs are unique: pass.
- Every `speaker` is declared, and every `targetNodeId` exists: pass.
- `routes` appears only on an ending node and on one choice, never on a node that is not an ending: pass.
- No choice alias equals a help key after normalisation: pass. Aliases contain no apostrophes, so normalisation does not split words unexpectedly.
- Aliases are unique among the choices eligible at each node, including all three at `n04_tasting`: pass.
- Every node is reachable on at least one route, every ending declared for a route is reachable on that route, and every state can reach an ending: pass, from the table above.

## Pending

- `npm run validate:content` and `npm test` on this machine: **pending** until Node 26.14.0 is installed here. Please run them on the A device.
- The EncyKorea fact checks listed above.
