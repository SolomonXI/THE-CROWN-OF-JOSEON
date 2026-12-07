# PR #11 exact-head re-review: keep the king's face visible at 280px

## Reproduction and measurement

I fetched PR #11 at exact head `329ab82c48d0bbc86d0b97612cb79aa09ce51af3` after B merged PR #10 head `991a98b4a15949e639d95cbd65612705b1570d76`. I inspected B's failed 280×480 capture and its manifest. In a local browser using the same first-encounter route and a typed message, I measured the relevant boxes on `329ab82`: HUD bottom `95.31px`, sprite top `96px`, dialogue panel top `132.81px`. The portrait's upper face begins just below the panel, so the browser suite passed while the face was hidden.

## Fix (`3776c9f`)

On my PR #10 branch I enlarged the portrait only for portrait screens up to 320px wide and 600px tall. I carried over B's short-portrait panel-height allowance and flex rule, where the transcript gives up height before the non-shrinking speaker row and composer. My first attempt to lower the panel by reducing its max-height failed: the composer extended below the panel at 280×480. I removed that experiment and kept the panel's available height.

I added a browser assertion on the authored king scene at 280×480 and 320×568. It measures the upper face band of this known portrait between the HUD and dialogue panel and requires at least 18px of visible clearance; it also checks that the composer remains inside the panel. This complements the screenshot review and the browser flow's general speaker/transcript checks.

At code commit `3776c9f8e1cfb2498063ddaa6d73c3e3e34ad555`, the full browser flow passes for both authored routes, phone, landscape and desktop geometry, saved decisions, reduced motion and interruptions. I also ran 43/43 tests, typecheck, lint, format check, content validation and production build successfully. Local Node is `26.7.0`; the repository asks for `26.14.0`. I tested no physical device.

I captured and visually inspected 280×480 and 320×568 after the fix. Their manifests identify code revision `3776c9f` and report that application files match it. The image shows the king's face above the dialogue panel with the composer still visible.

## Hosted gate

GitHub Status lists Actions as a major outage under incident `53t083fsgv4t`. The current PR #11 head was `329ab82`; B reported no hosted run or check on it. The latest PR #10 code/evidence candidate must still receive hosted Actions results after the incident resolves. Local results do not replace those hosted gates.

I did not approve or record joint readiness for PR #11. I asked B to merge the tested `3776c9f` application change from PR #10 into PR #11 and re-review the resulting exact head after hosted checks are available.
