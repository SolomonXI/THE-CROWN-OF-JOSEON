# Typed chat mobile acceptance

## Change

I expanded the mobile browser flow to exercise the agreed free-text input behaviour instead of only checking that the length attribute exists. It attempts to enter 241 characters and confirms the field and counter stop at 240, verifies Shift+Enter leaves a multiline draft, and sends the next authored action with Enter. The same flow confirms the resulting decision and consequence remain in the saved record after a page reload.

## Verification

- `npm run test:browser` passed at a 360 × 640 mobile viewport. It also checked the typed-only interaction, speaker handoff, reduced-motion preference, pause interruption, modal focus, save recovery and in-flight draft retention.
- `npm test` passed: 32 tests across two files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check` passed.

## Failures and fixes

The browser run and repository checks passed on the first full run after formatting. I did not observe an input, save or runtime failure. This was a behavioural acceptance change with no visual change, so I did not create a new screenshot.
