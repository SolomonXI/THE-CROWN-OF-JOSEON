# A capture-failure evidence check

I checked that evidence capture preserves failed attempts instead of leaving no trace. The test ran on A's working copy at code revision `f45ddc2bfb585575ec644bdae0017e93c10907a3` with an uncommitted change to `tools/capture-evidence.mjs`.

## What I changed

- Successful captures now mark their manifest as `result: success`.
- Failed captures record the stage, error text, code revision, working-tree state and whether a diagnostic image was saved.
- The capture command still exits unsuccessfully after writing the failure record, so automation cannot mistake a broken capture for a passing one.
- The evidence guide now explains that failures produce a manifest and, when possible, a diagnostic image.

## Checks and evidence

- `npx prettier --write tools/capture-evidence.mjs`: passed.
- `npx eslint tools/capture-evidence.mjs`: passed.
- `node --check tools/capture-evidence.mjs`: passed.
- `git diff --check`: passed before the evidence captures were added.
- `npm test`: passed, 38 tests.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build`: passed.
- `npm run test:browser`: the technical/responsive flow passed. The separate Yeonsangun story flow was skipped because this A checkout does not include B's episode file.
- I served a plain directory listing instead of the game at `http://127.0.0.1:5299/`. Capture exited with code 1 after the `.game-shell` timeout, wrote a failure manifest and diagnostic PNG, and recorded `failedAt: opening the local preview`.
- I also pointed Playwright at an empty browser-install directory. Chromium launch failed, the command exited with code 1, and it still wrote a failure manifest with `failedAt: launching Chromium`. There was no screenshot in this case because no browser process could start.
- I then captured a successful 390×844 phone run from A's local preview after typing `Record what was said and done`. The screen visibly shows the submitted player text and the deterministic clarification, with the 0/240 counter. I labelled it as a clarification case rather than an authored story advance: `../gameplay/20261206T201420Z-solomonxi-typed-chat-clarification-current-preview-390x844.png` and its manifest.
- After pushing the code at `5d0d223`, I repeated that capture from the same local preview with a clean working tree. Its manifest records the exact `5d0d2234447cdde43d1280a881241c815676f0ca` revision and `result: success`: `../gameplay/20261206T201800Z-solomonxi-post-commit-typed-clarification-at-390x844-390x844.png` and its manifest.
- After fixing the Chromium-launch gap at `85f1847`, I captured the same interaction again. The clean manifest records `85f184724dcff6839d9f60dee641197aeecfd94b`, and confirms that the live 390×844 conversation still works: `../gameplay/20261206T202104Z-solomonxi-launch-failure-fix-post-commit-phone-check-390x844.png` and its manifest.

## Result and limit

The failure path is now observable and keeps a useful screenshot when the browser remains available. This proves the capture command on A's Linux environment only. It does not prove B's machine can install Playwright or save evidence; B's local browser setup remains unverified.
