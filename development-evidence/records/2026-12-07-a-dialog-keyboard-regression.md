# Keyboard operation and dialog return-focus regression

## What I checked and why it matters

The acceptance map asks keyboard users to see focus, move through modal actions, dismiss dialogs with Escape and return focus to the control that opened the dialog. The browser flow already covered a pause interruption and part of a resume flow, but it did not explicitly prove focus wrapping, visible focus styling, or return focus for each dialog.

I expanded `tools/verify-browser-flow.mjs` to exercise the decision record, pause dialog and saved-journey replacement dialog with keyboard input. The checks now verify `:focus-visible`, Escape dismissal, return focus to each opener, and Tab/Shift+Tab wrapping in the pause dialog. The application code did not need a change.

## Verification

- `npm run test:browser` against a separately started API on port 34127 and Vite preview on port 5197: passed. The complete Yeonsangun historical and dramatic flows ran, along with the new dialog assertions and existing responsive, text-input, recap, save-recovery and reduced-motion checks.
- `npm test`: 43 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed after Prettier formatted the browser-flow file.
- `npm run validate:content`: passed for the historical and dramatic story routes and the technical fixture.
- `npm run build`: passed.
- `git diff --check`: passed.

## Failed attempts and correction

The first saved-journey Escape assertion compared the opener's exact visible text with `Begin journey`. It failed because the button also contains a decorative arrow (`Begin journey↗`). That was an overly strict test expectation, not a product defect. I changed the assertion to check that focus returned to `.title-screen .begin-button`, then reran the browser flow successfully.

My first browser attempt used the shared localhost preview, which served a different checkout and skipped the Yeonsangun-specific route. An intermediate attempt on port 5177 also failed the authored chapter-title assertion: I had started Vite with its API proxy pointed at port 3002, which belonged to a different checkout and returned a scene without `episodeTitle`. I checked the listening processes, identified the mismatched API, and stopped using that preview. I then started an isolated API on port 34127 and a strict-port Vite preview on port 5197 from this candidate checkout. The rerun executed both complete Yeonsangun routes successfully. The isolated API loaded `content/first-encounter.json` and `content/technical-encounter.json`; the other checkouts' services were left untouched.

## Scope and remaining limits

This record covers browser automation on A's local candidate. It is not B's independent review, does not confirm an accessibility audit with assistive technology, and does not mark the complete visual-design criterion closed. The browser assertions were added in `2e377ac` on top of `aacefbb`; the evidence correction was committed in `4f00932`. At the time I checked hosted runs, PR #7 pointed to `4f00932d566b83e4ab703275aea47d31a6d85ff3`: both `Tests and browser flow` runs and `GitGuardian Security Checks` completed successfully. B's independent review of that exact head is still pending.
