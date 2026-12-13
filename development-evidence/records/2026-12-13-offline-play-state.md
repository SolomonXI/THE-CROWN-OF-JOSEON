# Offline play-state guidance

**Author:** SolomonXI

**Branch:** `solo/title-screen-play-guide-20261212`
**Starting revision:** `e67276a58c0a03cd4e851580d5a9dbd7e31ad2f0`

## Change

The title and conversation screens now listen for the browser's online/offline events. When the browser reports offline, the title explains that saved journeys remain on-device and holds server-backed Begin, resume, deletion and retry actions. In a scene, the game explains that an unsent message remains in its local draft and holds message, authored-choice and save-deletion requests until connectivity returns. Chapter browsing, reading and typing into the draft remain available. Connectivity restoration re-enables the existing actions without discarding the draft.

## Verification

- `npm test -- --reporter=dot` passed: 179 tests across 36 files.
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run format:check` passed.
- `npm run build` passed.
- `npm run validate:content` passed.
- `git diff --check` passed.
- `APP_URL=http://127.0.0.1:53902/ npm run test:browser` passed. The browser flow explicitly toggled offline/online in the title, saved-session confirmation and active scene, checked that starting, resuming, replacing, replying, and save deletion are held until reconnect, and verified the typed message remained in local storage as a draft.

The first browser attempt used the default port 5173, whose already-running API exposed only two chapter IDs and did not match the current branch's full-catalogue flow. The test failed at the chapter-selection assertion. I started this branch's API and Vite servers on isolated ports 53901 and 53902, then reran the entire browser suite successfully.
