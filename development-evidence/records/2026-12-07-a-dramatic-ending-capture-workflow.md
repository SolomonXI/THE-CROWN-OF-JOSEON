# Full-route ending capture workflow

- Developer: SolomonXI
- Date: 7 December 2026, Europe/London
- Application revision exercised: `a64e5a66d7f408539cfacc2173af4c7d1da82dce`
- Scope: labelled phone and desktop screenshots of the dramatic route's authored conditional ending.

## What I changed

I extended `tools/capture-evidence.mjs` with a named `dramatic-ending` scenario. It types the four authored player messages, waits for each matching authored reply, confirms the route reached its narrator ending, opens and verifies the four-decision recap, and returns to the ending view before capture. Both image files receive JSON manifests with the viewport, why the image matters, exact application revision, scenario name, typed steps and working-tree state. The application-tree field checks app, shared-package, story and asset directories, plus root package and TypeScript configuration files; it does not treat a modified evidence tool or documentation as changed application code.

## Failure and correction

My first preview launch forwarded the Vite `--port` flag incorrectly through the root npm/concurrently command. Vite treated `5182` as a path, then tried other occupied ports; Playwright reached an existing empty endpoint and saved a blank diagnostic image. The capture tool correctly marked the run as failed instead of success. I kept that failure manifest and PNG at `20261207T011737Z-solomonxi-yeonsangun-dramatic-ending-phone-390x844`.

I corrected only the local launch command by starting the API on port 3011 and invoking Vite directly on port 5182 with the API proxy target set. No application defect was found. The same full-route capture then succeeded at both viewports.

**Formatting check:** the first root Prettier check flagged `tools/capture-evidence.mjs`. After formatting the script, the next targeted check flagged the updated acceptance-map table row. I formatted that document too, then reran the root and targeted checks; these were source-format issues, not runtime defects.

## Verified captures

- `../gameplay/20261207T011958Z-solomonxi-yeonsangun-dramatic-ending-phone-390x844.png` shows the typed hand-off, the king's audience, the player's hidden-copy choice and the narrator's conditional ending on a phone. Its manifest names exact application revision `a64e5a66d7f408539cfacc2173af4c7d1da82dce`, lists the four typed steps and confirms that application files match that revision.
- `../gameplay/20261207T012000Z-solomonxi-yeonsangun-dramatic-ending-desktop-1440x900.png` shows the same ending and decision-record control at desktop size. Its paired manifest records the same application revision, typed steps and matching application-tree state.
- The earlier valid scenario captures `20261207T011824Z`/`20261207T011827Z` and `20261207T011930Z`/`20261207T011932Z` are also retained. The first pair has the over-broad application-dirty metadata described above; the second pair records corrected application-tree status but predates the final addition of `scenarioMessages` to the manifest. The `011958Z`/`012000Z` pair is the final recapture with all four typed steps recorded.
- The earlier valid captures `20261207T011824Z` and `20261207T011827Z` are retained. Their first manifest used an overly broad dirty-tree test and incorrectly said uncommitted project files were application changes; no `apps/`, `packages/`, `content/` or `assets/` files had changed. The tool now checks those application directories specifically, and the later manifests are the corrected evidence.

I inspected both images. The phone composition keeps the status controls, speaker, last exchange, ending and return action within the viewport. The wider view retains the setting and enough transcript context to identify the typed ending. These are A-side captures; B still needs to fetch the commit and run the same capture workflow on B's machine.

The new scenario and both captures passed at phone and desktop sizes. The local 43-test suite, typecheck, lint, full format check, four-route content validation and production build also passed after correction. The already-published exact application revision `a64e5a6` has two passing hosted checks and a passing GitGuardian check. This capture-tool change has not yet been pushed or checked by hosted CI.

## Review boundary

This evidence demonstrates a reproducible authored story path and its presentation. It does not establish historical accuracy, Korean-reader approval, or joint merge readiness. The exact-head B review remains pending.
