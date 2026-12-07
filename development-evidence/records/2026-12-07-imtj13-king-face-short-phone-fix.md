# King's face on short narrow phones

## Failure

On the history-inspired route, the king's face was hidden behind the dialogue panel at 280×480 (`2026-12-07-imtj13-chapter-title-merge-king-hidden-280x480.md`).

I added a browser-flow assertion that the face sits between the header and the panel. Before the CSS change it failed at 280×480 with these measured values: face 138 to 160px, header bottom 93px, panel top 133px.

The assertion estimates the face as 25% to 38% of the portrait's height. I read those fractions from the image, so they apply only to `yeonsangun-king-interpretive.webp`.

## Fix

For portrait screens up to 400px wide and 600px tall, I position that portrait from the top so its face is centred in the gap above the panel. Other portraits keep their previous position, because the full-body test art has its face much higher.

## Checks on `cefef0d`

Node 26.14.0 on my Mac (macOS 13): typecheck, lint, format:check, content validation, 43/43 tests and build pass. The full browser flow passed on the same tree before I committed it, using Google Chrome through my local Playwright channel helper, which answers only `/favicon.ico` with an empty 204. The new assertion covers 280×480, 320×568 and 360×640.

## Visual result

The king's face is visible at both sizes I captured. His hat is partly behind the header, and the pause and decision-record buttons sit beside his head.

- `gameplay/20261207T194944Z-imtj13-king-face-short-phone-280x480.png`
- `gameplay/20261207T194948Z-imtj13-king-face-short-phone-320x568.png`

## Still open

At 320×568 the "History-inspired fiction" label sits very close to the clipped line at the top of the transcript. This change moves only the portrait, so I have left that for a separate fix.
