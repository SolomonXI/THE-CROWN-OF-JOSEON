# A save from a changed story still offered Resume

Date: 2026-12-07 UTC
Author: Imtj13
Branch: `b/changed-story-save-dialog-20261207`, based on PR #7 head `c3f15953505c5d63c443ac4d68c67f17e1af96bc`

## Failure

When the server answered `409 content_changed`, the title screen still offered "Resume your saved journey" and the saved-journey dialog still offered "Resume my saved journey". Pressing it repeated the same error.

The browser flow did not catch this because it mocked the 409 and then let the retry succeed.

I changed the assertion first. It failed with "A save from a changed story must not be offered for resume" (1 button, expected 0).

## Fix

The app now remembers that the save is out of date. For such a save the title screen has no Resume button, and the dialog says "This save is from an earlier story. It cannot be resumed. Starting a new journey will replace it on this device." with only replace and cancel.

The two older tests that relied on resuming after `content_changed` now use a 503 for the retryable failure, so the failed-then-successful resume path is still covered.

## Dialog clipping at 280x480

I saw the saved-journey dialog clipped on PR #4's tree. On this branch I could scroll to its heading and last button, so I changed no CSS.

- My first version of the check used one scroll gesture and failed (last button at y=562 in a 480px viewport). With three gestures it passes. My inference is that two nested scroll areas each take a gesture; I did not confirm that on a device.
- To confirm the check can fail, I temporarily made the dialog layer `position: fixed; overflow: hidden`. The check failed. I then removed that change.

## Checks on the committed code

- typecheck, lint, format check, content validation and build: pass
- tests: 43/43 pass
- browser flow: pass (Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204)
- I looked at the new dialog at 390x844 in the Claude desktop built-in browser, with a real `content_changed` response. I saved no image.

## Limits

No physical device or screen reader was tested. The title screen still shows the server's sentence "your previous save is retained", which is true until the player chooses to replace it.
