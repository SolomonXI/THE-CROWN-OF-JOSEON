# Court setting concepts for the Yeonsangun story (issue #8)

Status: proposal for review. No scene art, code or motion is changed by this document.

## What the setting must do

- Replace the kitchen backdrop and kitchen-focused scene copy in the Yeonsangun scene.
- Frame the meeting as an invented encounter. Nothing on screen should present it as a documented event.
- Keep the speaker hand-off from the eunuch to Yeonsangun readable at a glance.
- Leave the current layout and responsive behaviour alone unless the chosen concept needs a reviewed change.

## Concept 1: Palace threshold

- Place: a gate or raised doorsill at the edge of a courtyard, lit from the inner side.
- Staging: the eunuch stands in the foreground and the king's figure appears beyond the threshold. The hand-off is a step from outside the door to inside it.
- Why it suits the story: arrival and permission to enter are the player's first tension, so the doorway carries the meaning.
- Risks: the king reads as distant, so portraits carry more weight. Low visual detail, so it can feel empty at phone size.
- Cost: low. One layered background and one light shift for the hand-off.

## Concept 2: Audience hall

- Place: a columned hall with a raised dais and a screen behind it.
- Staging: the king sits on the dais, the eunuch stands to one side below it. The hand-off is a shift of focus from the lower figure to the dais.
- Why it suits the story: the clearest picture of rank and distance, and it matches the "first audience" title.
- Risks: reads as a formal, documented court scene, so the invented-meeting framing must come from copy and a visible note, not from the art. Most detailed, so the highest phone and short-landscape risk.
- Cost: highest. Depth layers and a tight crop for 844x390.

## Concept 3: Royal archive

- Place: a records room with shelves of scrolls and a low writing table.
- Staging: the eunuch leads the player in and the king arrives or is already seated among the records. The hand-off is the king stepping from shadow into the lamp.
- Why it suits the story: it ties to record-keeping and what gets written down, which fits the fact-versus-invention theme in the content review.
- Risks: archive scenes can imply a private or secret meeting, which is a claim of its own. Least tied to the audience framing issue #8 describes.
- Cost: medium. Small props and one lamp-light effect.

## Comparison

| Check from issue #8                | Threshold | Audience hall      | Archive                  |
| ---------------------------------- | --------- | ------------------ | ------------------------ |
| Fits the court audience            | Partly    | Yes                | Partly                   |
| Avoids implying a documented event | Yes       | Needs copy support | Yes, with its own caveat |
| Speaker hand-off stays clear       | Yes       | Yes                | Yes                      |
| Phone and short-landscape risk     | Low       | High               | Medium                   |
| Cost                               | Low       | High               | Medium                   |

## Recommendation

Concept 1, the palace threshold, as the first build. It removes the kitchen mismatch at the lowest cost and has the lowest risk on small screens. Concept 2 can follow once the browser flow and capture tooling are stable. This is a proposal for @SolomonXI to accept or change before any art work starts.

## Decision (6 December 2026)

SolomonXI accepted Concept 1, the palace threshold, for the first art pass.

- **Where it lives:** the threshold is the opening node inside `content/first-encounter.json`, not a separate episode. That keeps one conversation, one set of state changes and one saved recap. It would become its own episode only if we later want the threshold encounter as a selectable chapter.
- **How it is wired:** the node sets `presentation.backgroundImage` to a local `/assets/` path. The episode-level image stays as the fallback for nodes that do not set one. The contract is in PR #6.
- **Status:** the threshold backdrop and the attendant and king portraits exist and are wired on the opening node `n01_door` in PR #7. That image is the intended opening and is not in question.
- **Audience room:** after the hand-off, the king's audience node `n02_room` and every later node use the episode-level `palace-audience-room.webp`, supplied in PR #6 and wired in PR #7 at `0d83346` (current combined head `a380dcb`). The kitchen fallback no longer shows in this episode. This is a separate scene from the threshold.
- **Evidence captured:** I recorded the audience-room hand-off at 390x844 and 844x390 on story code `0d83346`. The PNGs, JSON manifests and A-side review are in `development-evidence/gameplay/` and `development-evidence/records/2026-12-07-a-independent-review-pr7-0d833.md` on the current PR #7 head `a380dcb`.
- **Still open:** a Korean-reader review of the generated art against the invented-encounter framing.

## Historical-detail limitation

- The audience and the dialogue are fictionalised. No source records this conversation.
- The plaque detail stays tied to the cited Annals entry. Any other threshold detail (gate shape, lighting, courtyard layout) is invented for the scene and must not be described as documented.
- The art and the visible framing must not present the meeting as a recorded event.

## Motion and evidence plan

- Motion: one light or position change per speaker hand-off, paused when the player pauses, replaced by a plain cut under reduced motion.
- Captures to record when a concept is chosen: desktop, phone portrait and 844x390 short landscape, each labelled with what it shows and why it matters.
- Browser flow: rerun and record any visual regression or remaining limitation in development-evidence/records/.

## Open questions for A

1. Should the king's figure appear in the scene art, or stay a portrait only?
2. Is a visible "invented encounter" note acceptable on the scene, or should that stay in the title and credits?
3. Does the short-landscape layout change in PR #6 affect where the backdrop is cropped?
