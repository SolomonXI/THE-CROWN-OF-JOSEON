# Short-landscape player message visibility

## Finding

At the exact PR #7 head `81dc1eb55e309a14541657d57beb9380935bff27`, I typed “Your Majesty, I come to report” at 844×390. The authored reply appeared, but the player's own message had scrolled above the visible transcript. The landscape screenshot and manifest preserve that state. The existing geometry test checked only the character's latest reply, so it missed the missing half of the exchange.

## Fix

On A's branch, I increased the short-landscape transcript's maximum height from `min(24vh, 150px)` to `min(44vh, 170px)`. I extended `assertSpeakerAndReplyFit` to check that the latest player message and latest character reply both fit inside the visible transcript. The adjustment preserves the existing layout and gives the recent exchange enough room at 844×390.

## Verification

At A's exact code head `00482cd`, I ran:

- `npm test`: 38 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5176/ npm run test:browser`: passed for the technical fixture across its viewport and interaction checks. The Yeonsangun-specific check skipped because that episode is not in A's branch.

For a local integration review, I merged A's `00482cd` tree with PR #7's `81dc1eb` tree in an isolated temporary worktree, producing local review commit `eb9a6135370a7bc0095d946d84af169d357c5644`. All unit tests (40), typecheck, lint, format check, content validation and build passed. The updated browser flow passed the player/reply geometry check at phone, short-phone and 844×390 landscape, then failed at its separate portrait assertion: the story node changes to King Yeonsangun but `first-encounter.json` has no episode portrait map. This remains a content/art integration blocker for B. The temporary merge was not pushed.

## Captures

- `gameplay/20261206T210835Z-solomonxi-yeonsangun-report-alias-phone-390x844.png` shows the authored report phrase reaching the king at phone size.
- `gameplay/20261206T210835Z-solomonxi-yeonsangun-report-alias-landscape-844x390.png` preserves the short-landscape visibility failure before the fix.
- `gameplay/20261206T211359Z-solomonxi-landscape-exchange-visible-after-fix-844x390.png` shows the player's message and the king's reply together after the fix.
- `gameplay/20261206T211359Z-solomonxi-phone-exchange-after-landscape-fix-390x844.png` confirms the phone layout remains intact.

The two earlier story captures were produced from the exact PR #7 head. Their manifests note local API and Vite port overrides used to keep the open local preview untouched.
