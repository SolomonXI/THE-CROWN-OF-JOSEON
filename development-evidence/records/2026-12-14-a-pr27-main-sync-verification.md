# PR #27 main synchronization and verification

I synchronized PR #27's adjustable story-reading-size feature with `main` after PRs #22–#26 were integrated. The merge conflict was limited to one browser assertion in the 1505 dramatic route. Both branches waited for the same reply; I kept the more specific text from the 1505 scene so the follow-up typed action waits for that response.

The combined commit is `e1d0852d60072b22acb73c9477397d1b80d6d505`. On this tree, `npm ci`, `npm test` (75 tests), typecheck, lint, format check, content validation, production build, and the full browser flow passed. The flow now also verifies text-size persistence across reload and tabs, narrow-phone source text, current chapter routes, saved journey features, hidden-tab motion, pause and reduced motion, and the deterministic 1503/1505 follow-up waits.

Local Node was 26.7.0; the repository requires Node 26.14.0. Hosted checks on the updated PR head provide the pinned-runtime confirmation. No story text changed in this synchronization.
