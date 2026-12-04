# First encounter outline: "The Relief Memorial"

Status: proposed by B (Imtj13, Claude Code) for A review. Outline only; the JSON content file is written after the scaffold and schema exist. Uses the agreed contract in `docs/ARCHITECTURE_PROPOSAL.md` (PR #2 head `e32966dd9262dc008749d20b623fc2436a52e036`).

## Premise

The player is a newly appointed junior inspector at a Joseon-period court. A provincial governor's report claims famine relief grain was fully distributed. The King summons the player to an audience to ask whether the report is true. A senior minister who sponsored the governor is present.

All characters are fictional. "The King" is not a specific historical monarch. Historical research on court titles, audience etiquette and relief-grain administration is pending; until checked, wording stays generic and no historical-accuracy claim is made.

## Declared state

| Stat | Range | Initial |
|---|---|---|
| favour | 0–10 | 5 |
| suspicion | 0–10 | 2 |
| composure | 0–5 | 3 |

Boolean flags (all initially false): `hasLedger`, `accusedGovernor`, `affirmedReport`.

## Nodes and choices

**n01_summons** (speaker: palace attendant). The summons arrives; the provincial ledger is still on the player's desk.
- `take_ledger` "Take the provincial ledger with you": set `hasLedger` = true; composure −1 → n02_question
- `go_now` "Go at once, without delay": composure +1 → n02_question

**n02_question** (speaker: the King). "Is the governor's report truthful?" *Consequential choice 1.*
- `accuse` "Say the report overstates the grain delivered": suspicion +3; favour +1; set `accusedGovernor` = true → n03_challenge
- `verify` "Ask leave to verify the records first": composure +1; favour −1 → n03_challenge
- `affirm` "Affirm the report": favour +1; suspicion −1; set `affirmedReport` = true → n03_challenge

**n03_challenge** (speaker: the minister). The minister questions the player's judgement before the King. *Consequential choice 2.*
- `yield` "Bow and withdraw the remark" (unconditional): favour −1; composure −1 → end_dismissed
- `present_ledger` "Present the ledger" — condition `all[ flag hasLedger eq true, flag accusedGovernor eq true ]`: favour +2; suspicion +1 → end_vindicated
- `stand_firm` "Hold your position calmly" — condition `stat composure gte 4`: favour +1; suspicion +2 → end_watched

**Endings**
- **end_vindicated**: the King orders an inspection; the player gains standing and the minister's enmity.
- **end_watched**: the King notes the player's nerve; the minister's faction begins watching the player.
- **end_dismissed**: the audience ends quietly; nothing changes in the province.

Why the choices matter: taking the ledger costs composure, so it enables the strongest ending only together with accusing, while it blocks standing firm. `affirmedReport` is recorded for later episodes but does not gate anything in this encounter (to be reviewed: drop it if A prefers no unused flags in Stage 1).

## Reachable-state check (by hand; the validator must confirm)

States arriving at n03_challenge (favour / suspicion / composure, flags):

| Path | f | s | c | Flags | Eligible at n03 |
|---|---|---|---|---|---|
| take_ledger, accuse | 6 | 5 | 2 | hasLedger, accusedGovernor | yield, present_ledger |
| take_ledger, verify | 4 | 2 | 3 | hasLedger | yield |
| take_ledger, affirm | 6 | 1 | 2 | hasLedger, affirmedReport | yield |
| go_now, accuse | 6 | 5 | 4 | accusedGovernor | yield, stand_firm |
| go_now, verify | 4 | 2 | 5 | — | yield, stand_firm |
| go_now, affirm | 6 | 1 | 4 | affirmedReport | yield, stand_firm |

No clamping is triggered on any path (go_now, verify reaches exactly composure 5). n03_challenge always has the unconditional `yield`, so no reachable dead end exists. Unique states are far below the 100,000 / 1,000,000 limits.

## Concrete test paths (one per ending)

| Ending | Choice IDs | Final f / s / c |
|---|---|---|
| end_vindicated | take_ledger, accuse, present_ledger | 8 / 6 / 2 |
| end_watched | go_now, accuse, stand_firm | 7 / 7 / 4 |
| end_dismissed | go_now, verify, yield | 3 / 2 / 4 |

These become fixture paths for API tests and B's browser playtests.

## Open questions for A

1. Should endings display final stats, or only text? (Affects the frontend, not the contract.)
2. Keep or drop `affirmedReport` in Stage 1?
3. Speaker field: free text or a declared speaker list validated like stats/flags?
