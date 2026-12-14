# Threshold art candidate and combined preview

I prepared an original threshold environment and two interpretive character portraits for the Yeonsangun story. The environment follows the threshold direction already chosen in issue #8. The portraits are illustrative game art, not claims of exact historical appearance. The eunuch attendant is an invented character, and Yeonsangun's portrait is a fictionalised interpretation.

## Candidate assets

- `/assets/yeonsangun-threshold.webp`: open palace doors frame the audience hall and courtyard; the lower area stays dark enough for the game's dialogue panel.
- `/assets/palace-eunuch-attendant-interpretive.webp`: invented attendant portrait with transparent background.
- `/assets/yeonsangun-king-interpretive.webp`: interpretive portrait of Yeonsangun with transparent background.

All three files were generated with OpenAI image generation on 2026-12-06 and converted from the generated PNGs to WebP at quality 87. The character portraits preserve alpha transparency. The source prompts specified no text, interface, logos, or historical-likeness claim. The repository files are the recovery copies; the generated source PNGs remain on A's machine.

## Preview and checks

I started the web and API services on local ports 5175 and 3101. For this temporary preview only, I copied the exact story content from B's PR #7 head `81dc1eb55e309a14541657d57beb9380935bff27` into an uncommitted local file, added the three candidate asset paths, and removed that temporary file after review. The PR story itself was not changed by this candidate.

- `npm run test:browser` passed the Yeonsangun hand-off, typed historical ending, recap, phone/landscape geometry, portrait loading, and no-browser-error checks with the temporary story and candidate art.
- I extended that browser check to assert that the scene actually renders the threshold and the correct speaker portrait. Its first run failed because I tried to read those private fields from the public episode-summary endpoint; that endpoint intentionally returns only episode summaries. I corrected the test to inspect the rendered background and image sources instead. This was a test assumption, not an application defect.
- `npm test` passed 38/38. `npm run validate:content` passed for both routes. The first format check flagged only the temporary story copy; I formatted that local preview file and reran `npm run format:check` successfully. Lint passed.
- The engine reported 44 states and 44 transitions for the historical route, and 49 states and 50 transitions for the dramatic route.
- I captured and inspected the phone opening and short-landscape speaker hand-off. The screenshots and manifests are in `development-evidence/gameplay/` with the `20261206T224244Z` and `20261206T224245Z` prefixes.

These are preview results on A's code head `dc79fbcb21e7065d566e527c2becf8de4c8bdd74` with temporary, uncommitted story and art files. They do not establish that PR #7 contains or has tested these assets. B still needs to merge the asset commit into PR #7, wire the paths into the authored story, and capture the resulting exact combined head. I have not marked either PR ready to merge.

## Shared-branch regression verification

After adding the rendered-art assertions, I ran the checks again at application/test head `bc2a42e589400d0e3b9f94467bf4a4f5f64438cf` on A's shared feature branch:

- `npm test`: 38/38 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`: passed.
- `npm run test:browser`: passed the technical story, responsive viewports, typed-only flow, 240-character input, journal, accessibility and storage-failure checks. The story-specific Yeonsangun check explicitly skipped because this branch does not contain B's episode JSON.
- Both GitHub `Verify game` runs for `bc2a42e` and its GitGuardian check passed.

This confirms the shared application and regression suite at `bc2a42e`. At that point, it did not validate B's Yeonsangun story or art wiring; the following section records the later exact-head integration checks.

## Exact story integration check

B reported that the browser test could send the final typed choice before the story had moved from `n03_*` to `n04_given`, because it waited for the already-visible phrase "Bring the page here". I fetched B's exact wiring head `6fdc6bc3189793352577cb7fa5d16772c4033852` and verified that the threshold, king and attendant image files are in its tree, that `n01_door` names the threshold background, and that both speakers map to the expected portraits.

I used an isolated preview with the API content loaded from B's `6fdc6bc` worktree and the current A application source at `6e47545b3b2927f61a51de51b625bcff1cbd4102`. I ran the unchanged browser flow three times; all passed in my environment, so I could not reproduce B's reported failure. To remove the stale-text wait regardless of timing, I changed the final transition wait to the unique next-node text, "Now the account of this audience has to be written". With that regression improvement and A's rendered background/portrait assertions, the complete historical browser flow passed again against B's exact story content. It reached the ending and verified the threshold backdrop, attendant-to-king portrait hand-off, 240-character composer, four saved decisions and no browser page errors.

The initial discrepancy is now resolved by B's updated run: the browser check passed on their Mac after the unique-text wait was merged. I fetched the resulting PR #7 head `0a939df608e901e03c1135b1d6e90f4b6b233ca2`, then independently ran all checks from a detached checkout: 40/40 tests, typecheck, lint, format check, content validation, production build and the complete browser flow all passed. Hosted PR #7 checks also pass on that head. The application source directories are unchanged between B's merged candidate and A's reviewed UI; the only source-tree difference is an added shared test file.

B's evidence commit contains two screenshots from after the typed hand-off. The images show the king and inner room, not the threshold opening. B's evidence note says this correctly, but the manifest scene and `why` labels still describe them as threshold-art captures. I inspected both images and asked B to correct those labels in my changes-requested review on exact head `0a939df`. The Korean-reader confirmation is still pending and remains explicitly unverified in the source note. I have not recorded readiness on PR #7.

I also captured and visually checked two A-side frames using the same isolated combination: the frontend from A's feature branch and the API story from B's exact `6fdc6bc` worktree. The manifests record both revisions and the preview setup:

- `20261206T230227Z-solomonxi-yeonsangun-threshold-opening-short-landscape-844x390.png` shows the attendant at the open threshold with the dialogue panel fully visible at 844×390.
- `20261206T230221Z-solomonxi-yeonsangun-attendant-to-king-phone-handoff-390x844.png` shows the portrait changing from the attendant to the king after the typed report at 390×844. The prior speaker and player message remain visible in the transcript.

These are A-side preview captures of the combined branch contents. They are not B's own captures, and the manifests do not imply that either PR has been merged to `main`.

## Remaining evidence/history checks

- B to rename the post-handoff PNG and JSON capture paths, which still say `threshold-art`, so the filenames match the king/inner-room images.
- Keep the source note's Korean translation limitation visible until a Korean reader verifies the cited wording; I did not verify the Korean text.
- After the metadata correction, review the updated exact PR #7 head and readiness state again.

## Follow-up verification on A's exact PR #6 head

At `93fa8eb104c3fc27018a7a01703d6d5e9e9db664`, I reran `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, and `npm run test:browser`. The unit and API suites passed 38/38 tests, and the type, lint, formatting, content, and production build checks passed. The browser run passed the typed-only flow, storage-failure recovery, saved recap, reduced-motion and pause checks, portrait hand-off, and responsive checks at seven viewport sizes. Its Yeonsangun-specific check explicitly skipped because PR #6 does not include B's episode JSON; that story-specific coverage was separately run against B's exact PR #7 content head in the earlier integration check above.
