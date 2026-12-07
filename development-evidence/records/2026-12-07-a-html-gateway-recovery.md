# Unreadable API gateway response recovery

## Finding

I found that the shared request helper parsed every response as JSON before checking its HTTP status. A gateway or proxy can return an HTML 502 page, which made the interface risk displaying a raw JSON parser exception instead of useful recovery guidance.

## Change

I now handle unreadable response bodies safely. A non-JSON error response produces a plain story-unavailable message and preserves the retry path; malformed successful responses produce a separate readable message. Structured API errors continue to use their authored message and code.

## Verification

- The browser regression returns an HTML 502 page for both initial `/api/episodes` requests, confirms the interface says `The story could not be reached. Please try again.`, then restores the endpoint and confirms the retry starts the story.
- The complete two-route browser flow passed, including the initial network-failure retry and HTML-gateway regressions.
- `npm test`: 43 tests passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build` passed.
- The labelled phone capture and JSON manifest are `../gameplay/20261207T0254Z-solomonxi-gateway-error-recovery-phone-390x844.png` and its adjacent `.json` file.
- Application code is commit `ce51300992afaf6475b49828b10b26afbf16cf2d`.

## Review boundary

These are A-side checks on the shared PR #7 candidate. They are not B's independent review. The hosted checks and B's review of the resulting exact PR head must be checked separately before readiness is considered.
