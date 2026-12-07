# I fix the in-game header and composer on narrow screens

## Failure

At `63cd5e3`, on the Yeonsangun story at 280×480, `.chapter-mark` was 13px wide with 74px of content, so the chapter title painted over the FAVOUR and HONESTY stats. The composer ended at y=491 in a panel ending at y=466, and the placeholder was cut off. At 320×568 the header box was 53px wide with the same 74px of content.

I added the assertions to `tools/verify-browser-flow.mjs` before changing the styles and watched the header assertion fail with those numbers. My first placement was on the technical episode, where the header passed because that episode's stats are narrower; I moved the check to the story episode.

- Failure capture: `../gameplay/20261207-imtj13-narrow-header-composer-failure-63cd5e3-280x480.png`

## Fix

Code commit `e15862425119201ac9df2a753293a4e66d46d725`:

- Below 360px wide, the chapter title takes its own header row.
- On portrait screens up to 480px wide and 600px high, the conversation panel is a column, so the transcript gives up height and the composer stays inside. Its height limit leaves room for the header and both safe-area insets.
- Below 320px wide, the message field is tall enough for the two-line placeholder.

- Fixed captures: `../gameplay/20261207-imtj13-narrow-header-composer-fixed-280x480.png` and `../gameplay/20261207-imtj13-narrow-header-composer-fixed-320x568.png`

Capture environment for all three: Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204. They are desktop browser viewports, not physical handsets. I took them with a temporary probe script, the fixed ones from the working tree that became the code commit. Their JSON manifests were written afterwards and say so. The two fixed images are superseded by the captures under "Review correction".

## Verification

Node 26.14.0, on the tree committed as `e158624`:

- Browser flow: pass, including both story routes and the new header, composer and placeholder assertions at 280×480, 320×568 and 360×640.
- `typecheck`, `lint`, `format:check`, `validate:content`, `build`: pass.
- `test`: 43/43 pass.
- Simulated 46px top and 30px bottom insets: the header ended above the conversation panel at 280×480 and 320×568 (probe measurement, not part of the flow).

## Hosted failure and correction

Both hosted `Tests and browser flow` runs failed on head `7620f5b5873690fc773b2407b5f90e4b7ae8497b` (runs `47895666861` and `47895690061`). The log I read, from `47895666861`, shows the placeholder cut off at 320×568: the field needed 55px and had 44px. The same flow had passed on my Mac, so my below-320px rule depended on macOS font widths. I infer that the Linux runner uses a wider fallback font; I did not inspect its fonts.

I added a check that measures the field with 0.06em letter spacing to stand in for wider text, and it failed on my Mac with the same 55px and 44px at 320×568. Commit `545c192b1873b0d8334ec90879bc7ed0e210e225` moves the taller field to all widths below 360px. This replaces the "Below 320px" bullet above.

On Node 26.14.0 with that change: browser flow (same local Chrome environment), `typecheck`, `lint`, `format:check`, `validate:content`, `build` and 43/43 tests pass. I took no new screenshot, so the 320×568 capture above shows the earlier, shorter field.

## Review correction

SolomonXI's review of `35119fa65fa2a02ea8aef8e22889f2fb5f53fbf8` reported the composer ending at y=628.406 in a panel ending at y=626.406 at 360×640, twice. On my Mac the flow passed, with the composer at y=623.406: only 3px to spare. The layout that shrinks the transcript first applied only to screens 600px high or less, so at 640px any taller text pushed the composer out.

I added a check that adds 24px below the speaker line to stand in for taller text. It failed at 360×640 with 21px of overflow. Commit `285f861` applies the column layout to every portrait screen up to 480px wide; the height limit for screens up to 600px is unchanged. The check then passed. I have not reproduced SolomonXI's exact font metrics.

I merged `a-responsive-ui-followup-20261207` at `20acf933bdb87aa176ba345a16c8a0d92c01b084` (merge `dc30b5d`) and kept both sides of the evidence list.

On Node 26.14.0 at `285f861`: browser flow (same local Chrome environment), `typecheck`, `lint`, `format:check`, `validate:content`, `build` and 43/43 tests pass.

Final captures with manifests, made with `tools/capture-evidence.mjs` and visually checked: `../gameplay/20261207T190657Z-imtj13-narrow-composer-final-280x480.png`, `...190703Z...-320x568.png`, `...190708Z...-360x640.png` and `...190737Z...-390x844.png`.

Seen in those captures and not fixed: at 280×480 the "History-inspired fiction" label is clipped on the right, and at 360px and 390px "CHAPTER 01" wraps onto two lines with the two stat names close together.

## Limits

- At 280×480 the story's player line and reply together are taller than the transcript, so after sending a line the player scrolls to re-read it. The flow requires the whole latest reply to be visible at this width, and the whole exchange at 320px and wider. The transcript was no taller than this before the change.
- At 280×480 the speaker portrait is mostly covered by the header and panel.
- Real device safe areas are not tested.
