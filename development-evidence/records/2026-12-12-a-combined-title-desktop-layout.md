# Combined title layout self-review

## Finding

The first combined desktop capture exposed a real regression that the original chapter-picker browser check did not cover: at 1440×900, the title, chapter choices and two route cards pushed the primary “Begin journey” action below the viewport. The diagnostic image is retained at `../gameplay/20261212T112406Z-solomonxi-combined-title-desktop-final-1440x900.png`; its manifest identifies the pre-fix combined tree `c2c68b42b840642a7e111c34f1ce4b4c32f83c6b`.

## Change

Commit `3256a0b66dc396b2645e00921b329d8402f779ce` adds a compact desktop title composition for widths above 820px and heights up to 950px. It trims emblem and heading scale, vertical spacing and route-card height while retaining the current visual language. The browser suite now checks that the primary action is fully inside the viewport at both 320×568 and 1440×900, in addition to the existing chapter selection and submission checks.

## Retest and visual review

`npm run test:browser` passes, including the new desktop geometry assertion and the existing phone, historical-note, recovery, story, viewport, pause and reduced-motion flows. I captured and inspected:

- `../gameplay/20261212T112823Z-solomonxi-title-desktop-combined-final-1440x900.png` and its manifest: the chapter list, route controls, primary action and source link fit within the desktop composition. The manifest identifies code revision `3256a0b66dc396b2645e00921b329d8402f779ce` and confirms application files matched that revision.
- `../gameplay/20261212T112826Z-solomonxi-title-phone-combined-final-320x568.png` and its manifest: the selected chapter, both routes and primary action remain visible on the compact phone. The title can scroll to the history link below the fold.
- `../gameplay/20261212T112827Z-solomonxi-sources-desktop-combined-final-1440x900.png` and its manifest: the sourced historical summary, invented-dialogue disclosure and all four citations are visible in the desktop panel.
- `../gameplay/20261212T112829Z-solomonxi-sources-phone-combined-final-320x568.png` and its manifest: the phone panel opens at its heading and supports scrolling through the citations.

## Checks

On the combined candidate, I ran `npm test` (47/47), `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, `npm run test:browser`, and `git diff --check`; all passed. Local Node is `26.7.0`, while the repository specifies `26.14.0`. The app and browser checks passed on the available local runtime, but this is not a claim that the exact required Node version or hosted GitHub checks have passed.

## Limits

This is my self-review. I did not test on a physical handset, screen reader or a second developer's machine. The screenshots are browser captures, not device photographs. The Korean historical references were checked previously against the cited primary/authoritative pages; no historian or Korean-language editor has reviewed the paraphrases.
