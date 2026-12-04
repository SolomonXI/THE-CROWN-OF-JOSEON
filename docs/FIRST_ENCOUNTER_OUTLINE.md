# First encounter outline: "The Relief Memorial"

Status: earlier planning outline, kept for its worked state checks. It is not the content being built: the current candidate for the first encounter is the Yeonsangun recorder scene in PR #7 (`content/first-encounter.json`), which supersedes the kitchen scene in PR #5. Uses the agreed contract in [`docs/ARCHITECTURE_PROPOSAL.md` at `61ce011`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/blob/61ce011206c9bd9fef0030f123999b3641779035/docs/ARCHITECTURE_PROPOSAL.md) (PR #2, open).

**Interaction:** the action labels and IDs below are internal authored intents. They are not displayed as selectable replies. The player types their own message, up to 240 characters.

## Premise

The player is a newly appointed junior inspector at a Joseon-period court. A provincial governor's report claims famine relief grain was fully distributed. The King summons the player to an audience to ask whether the report is true. A senior minister who sponsored the governor is present.

All characters in this technical-slice fixture are fictional. "The King" is not a specific historical monarch. This is a provisional framing for the first technical slice only, not the final campaign setting: the supplied reference proposes Yeonsangun, and the final historical framing will be decided after research (court titles, audience etiquette, relief-grain administration). Until then wording stays generic and no historical-accuracy claim is made.

## Declared state

| Stat | Range | Initial |
|---|---|---|
| favour | 0–10 | 5 |
| suspicion | 0–10 | 2 |
| composure | 0–5 | 3 |

Boolean flags (all initially false): `hasLedger`, `accusedGovernor`. (`affirmedReport` was dropped per A review: no unused flags until a consequence reads them.)

Speakers are declared centrally by stable ID with a display name; every node references a declared ID and undeclared references fail validation:

| Speaker ID | Display name |
|---|---|
| `attendant` | Palace attendant |
| `king` | The King |
| `minister` | The Minister |

## Nodes and choices

**n01_summons** (speaker: `attendant`). The summons arrives; the provincial ledger is still on the player's desk.
- `take_ledger` "Take the provincial ledger with you": set `hasLedger` = true; composure −1 → n02_question
- `go_now` "Go at once, without delay": composure +1 → n02_question

**n02_question** (speaker: `king`). "Is the governor's report truthful?" *Consequential choice 1.*
- `accuse` "Say the report overstates the grain delivered": suspicion +3; favour +1; set `accusedGovernor` = true → n03_challenge
- `verify` "Ask leave to verify the records first": composure +1; favour −1 → n03_challenge
- `affirm` "Affirm the report": favour +1; suspicion −1 → n03_challenge

**n03_challenge** (speaker: `minister`). The minister questions the player's judgement before the King. *Consequential choice 2.*
- `yield` "Bow and withdraw the remark" (unconditional): favour −1; composure −1 → end_dismissed
- `present_ledger` "Present the ledger" — condition `{"all":[{"flag":"hasLedger","is":true},{"flag":"accusedGovernor","is":true}]}`: favour +2; suspicion +1 → end_vindicated
- `stand_firm` "Hold your position calmly" — condition: stat `composure` gte 4 (stat comparison; exact JSON shape follows the schema A defines): favour +1; suspicion +2 → end_watched

**Endings**
- **end_vindicated**: the King orders an inspection; the player gains standing and the minister's enmity.
- **end_watched**: the King notes the player's nerve; the minister's faction begins watching the player.
- **end_dismissed**: the audience ends quietly; nothing changes in the province.

Why the choices matter: taking the ledger costs composure, so it enables the strongest ending only together with accusing, while it blocks standing firm.

## Reachable-state check (by hand; the validator must confirm)

States arriving at n03_challenge (favour / suspicion / composure, flags):

| Path | f | s | c | Flags | Eligible at n03 |
|---|---|---|---|---|---|
| take_ledger, accuse | 6 | 5 | 2 | hasLedger, accusedGovernor | yield, present_ledger |
| take_ledger, verify | 4 | 2 | 3 | hasLedger | yield |
| take_ledger, affirm | 6 | 1 | 2 | hasLedger | yield |
| go_now, accuse | 6 | 5 | 4 | accusedGovernor | yield, stand_firm |
| go_now, verify | 4 | 2 | 5 | — | yield, stand_firm |
| go_now, affirm | 6 | 1 | 4 | — | yield, stand_firm |

No clamping is triggered on any path (go_now, verify reaches exactly composure 5). n03_challenge always has the unconditional `yield`, so no reachable dead end exists. Unique states are far below the 100,000 / 1,000,000 limits.

## Concrete test paths (one per ending)

| Ending | Choice IDs | Final f / s / c |
|---|---|---|
| end_vindicated | take_ledger, accuse, present_ledger | 8 / 6 / 2 |
| end_watched | go_now, accuse, stand_firm | 7 / 7 / 4 |
| end_dismissed | go_now, verify, yield | 3 / 2 / 4 |

These become fixture paths for API tests and B's browser playtests. The technical slice's ending screen shows the final favour / suspicion / composure values so effects are observable; tests assert the totals above.

## Decisions from A review (515e571)

1. Endings show final stats on the technical slice's ending screen.
2. `affirmedReport` is omitted until a consequence uses it.
3. Speakers are declared centrally by stable ID with display names, and references are validated.
