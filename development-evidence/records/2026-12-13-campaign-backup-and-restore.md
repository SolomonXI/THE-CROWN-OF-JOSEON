# Campaign backup and restore

**Author:** SolomonXI

**Branch:** `solo/title-screen-play-guide-20261212`
**Starting revision:** `8ea601b49b7cf1f2a56c8e352e24e07359b3fe62`

## Change

Players can download a versioned JSON backup of this game's local campaign data and restore it in another browser. Backups include chapter and route selection, saved-session references, completion markers, reading size, conversation records, and unsent drafts. The restore screen validates the format and saved-data shapes, asks before replacing this browser's game data, and leaves unrelated local-storage keys alone. A failed storage write attempts to roll back the previous game data.

Session records remain on the game server. A backup can resume them only while connected to the same server and while each referenced session remains available. The export is private because conversation records and drafts may contain personal text. Exports larger than 2 MB and unsupported or malformed imports are rejected with a visible explanation.

## Verification

- `npm test -- --reporter=dot` passed: 179 tests across 36 files.
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run format:check` passed.
- `npm run build` passed.
- `npm run validate:content` passed.
- `APP_URL=http://127.0.0.1:53432/ npm run test:browser` passed. The browser flow rejected an unsupported backup; verified cancel leaves the route unchanged; restored the selected chapter and route, reading size, conversation, and draft; preserved an unrelated browser preference; then downloaded and inspected the JSON backup to confirm it included the draft but excluded unrelated storage.
- `git diff --check` passed.

## Visual check

Reviewed the expanded backup controls at 390 × 844. They remain inside the existing reading-preferences disclosure and the primary Begin action stays visible when the controls are in view.

![Campaign backup controls on a phone viewport](../gameplay/20261213T015200Z-solomonxi-campaign-backup-390x844.png)
