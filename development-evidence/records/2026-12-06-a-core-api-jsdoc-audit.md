# I documented the main engine and API entry points

I audited the exported story-engine, Express/SQLite session APIs and main React entry points against the rubric's request for clear, maintainable code. I added concise JSDoc for episode validation, deterministic text matching, state and scene creation, story turns, route exploration, graph validation, API construction, expected API errors, session persistence/replay behaviour, JSON request handling, and the main game component.

This is a focused pass over core entry points, not a claim that every internal helper or component is fully documented.

## Verification

After the documentation changes, I ran `npm test` (38 passed), typecheck, lint, format check, content validation, production build and the browser flow. All checks passed. The browser flow confirmed its technical fixture at six viewport sizes and explicitly skipped the Yeonsangun route because that episode is not in this branch.
