# I documented the main engine and API entry points

I audited the exported story-engine and Express/SQLite session APIs against the rubric's request for clear, maintainable code. I added concise JSDoc for episode validation, deterministic text matching, state and scene creation, story turns, route exploration, graph validation, API construction, expected API errors, and session persistence/replay behaviour.

This is a focused pass over core exported functions and session operations, not a claim that every internal helper or React component is fully documented. The React component documentation still needs its own review.

## Verification

After the documentation changes, I ran `npm test` (38 passed), typecheck, lint, format check, content validation, production build and the browser flow. All checks passed. The browser flow confirmed its technical fixture at six viewport sizes and explicitly skipped the Yeonsangun route because that episode is not in this branch.
