# Route guidance and full desktop title screen

The title screen now explains the difference between its two story routes before play: the history-inspired route keeps the record grounded in known events while its audience remains fictional; the dramatic route offers an imagined personal ending without changing documented events. The full chapter premise and both descriptions fit alongside the primary action at 1440×900. The title's desktop type was reduced slightly within the existing compact-desktop breakpoint to recover vertical space.

## Verification

At application commit `4e615fd`, the browser flow passed with the live authored chapter data. A new 1440×900 case asserts that all four public chapters, both route descriptions and the complete Begin action fit in the viewport. Existing phone/desktop chapter-selection checks, all story and source flows, save/replay coverage, reduced-motion checks, recovery and narrow-screen geometry also passed.

The following checks passed on this worktree:

- `npm test` (62 tests across 8 files)
- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run validate:content`
- `npm run build`
- `APP_URL=http://127.0.0.1:5192/ npm run test:browser`
- `git diff --check`

The first run of the browser flow caught an outdated assertion that still expected the previous route description. After updating it, the browser flow passed. The first desktop capture showed the real first chapter pushing the Begin button below the viewport, despite the abbreviated fixture passing. A first compact-layout attempt moved the title into the chapter HUD; the final adjustment retained the original top offset and reduced only the title size. The exact final screenshot shows the HUD clear, both descriptions readable and the Begin button fully visible.

The preview used this checkout's API on port 3192 and Vite on port 5192. The default Vite lock detected an already-running preview on this repository; the isolated port was started with `--bypass-lock` and the existing preview was left running.

I captured and inspected these final screenshots. Their manifests identify application revision `4e615fd` and say application files matched that revision:

- `../gameplay/20261212T141743Z-solomonxi-route-guide-phone-final-390x844.png` and its JSON manifest.
- `../gameplay/20261212T141749Z-solomonxi-route-guide-desktop-final-1440x900.png` and its JSON manifest.

The visual iterations that exposed the desktop overflow and HUD collision are retained with their manifests:

- `../gameplay/20261212T141401Z-solomonxi-route-guide-desktop-1440x900.png` shows the clipped Begin action on the initial route-guidance layout.
- `../gameplay/20261212T141625Z-solomonxi-route-guide-desktop-final-1440x900.png` shows the collision caused by moving the entire title block upward; that attempt was discarded.
