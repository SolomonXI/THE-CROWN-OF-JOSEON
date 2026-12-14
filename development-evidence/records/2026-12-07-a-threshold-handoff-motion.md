# A's threshold-to-audience hand-off

## Change

Following the threshold direction and pause/reduced-motion prototype in `design/yeonsangun-court-setting-direction-20261206.md`, the Yeonsangun opening now carries the threshold image into the audience room for a short crossfade. A restrained warm light moves through the doorway as the king begins speaking. The effect only runs for the authored `n01_door` to `n02_room` hand-off with its expected speakers and backgrounds. It does not run for the technical fixture or unrelated scenes.

Pausing the game freezes both the room crossfade and light movement. A reduced-motion preference makes a direct cut and hides the transition layer. The existing responsive stage layout is unchanged.

## Visual evidence

- `../gameplay/20261207T185322Z-solomonxi-threshold-handoff-phone-mid-transition-390x844.png` shows the transition paused midway at 390×844. I inspected the image: the threshold remains briefly visible as the audience room appears, while the king, speaker line, exchange and composer remain legible.
- `../gameplay/20261207T185322Z-solomonxi-threshold-handoff-desktop-settled-1440x900.png` shows the settled audience-room state at 1440×900. I inspected the image: the transition has cleared and the king's portrait and dialogue remain legible.
- The adjacent JSON manifests identify the preview, base revision, viewport, reduced-motion preference and capture phase. The application files were modified at capture time.

## Verification

On branch `a-threshold-handoff-motion-20261207`, based on PR #10 head `63cd5e3fa000072ce970b40bc6a28ac800c2c836`:

- `APP_URL=http://127.0.0.1:5199/ npm run test:browser`: passed the network recovery checks, both Yeonsangun routes, all responsive cases and the new threshold hand-off checks. The new checks verify the previous and next backgrounds, active light and crossfade animations, pause freezing, reduced-motion direct cut and absence of browser page errors.
- `npm test`: 43 tests passed across 4 files.
- `npm run typecheck`, `npm run lint`, `npm run validate:content`, `npm run build`, `npm run format:check` and `git diff --check`: passed.
- Local Node is `26.7.0`; the repository declares `26.14.0`. These local results have not been rerun on the declared Node version.
- The checked-out app and browser-flow changes were uncommitted when this record was written. Hosted checks and B's review of the final candidate have not yet been checked.

This is an A-side UI implementation and verification record. It does not clear the historical-source or contributor-evidence gates, and it does not record merge readiness.
