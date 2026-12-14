# Chapter-specific standing guidance

## Scope

Added authored labels and short explanations for the standing values in each public chapter. The engine validates these optional fields and projects a read-only definition into each scene. The HUD now uses the player-facing label and an accessible value, maximum, and explanation. The existing Help panel explains that standing is an imagined choice-tracking device rather than a historical score, then lists the active chapter's meanings and ranges. Chapters without definitions retain the previous key-based label.

## Verification

- `npm test` passes with 62 tests across eight files, including validation of paired, bounded label/description fields and a check that rendering cannot mutate episode data.
- `APP_URL=http://127.0.0.1:5177/ npm run test:browser` passes the complete Playwright flow. It verifies the chapter-authored Help content and accessible HUD label, saved-session stat labels, the four authored chapter flows, both routes, the responsive matrix, draft and modal behaviour, reduced motion, and failure recovery.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run validate:content`, `npm run build`, and `git diff --check` pass.
- `gameplay/20261212T132939Z-solomonxi-chapter-standing-help-compact-320x568.png` and `gameplay/20261212T132939Z-solomonxi-chapter-standing-help-tall-390x844.png` have paired manifests identifying code revision `a05a0a9e6b7907cf29748341fb1aa3b023cb91c2`, a clean worktree, and application files matching that revision. I inspected both. At 390×844, the panel shows the full standing guidance and the next Help items. At 320×568, the top guidance is legible and the remaining panel is intentionally below the fold; the browser flow verifies that the panel scrolls to both its beginning and return action at 320×568 and 280×480.
- An initial browser attempt used the already-running API process, which predated the content changes, and timed out while looking for the new Help entry. After restarting the API against this checkout, the browser assertions were aligned with the intended styled label (rather than a heading role), and synthetic resume data received explicit definitions. The complete flow then passed. The preview on port 5177 proxies to this worktree's API on port 3102.

## Review

The application slice is committed as `a05a0a9e6b7907cf29748341fb1aa3b023cb91c2` (`feat: explain chapter-specific standing`). I reviewed the schema validation, immutable scene projection, content descriptions, accessible HUD labels, Help panel hierarchy, fallback for older scenes, and browser coverage at that exact commit. No merge was performed.
