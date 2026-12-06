# GitHub pull-request verification workflow

- I checked the repository settings and confirmed GitHub Actions is enabled, but the repository had no test workflow. Existing pull requests therefore showed a security check without an automatic build or browser test.
- I added `.github/workflows/verify.yml` for pushes and pull requests. It grants only `contents: read`, installs the declared Node.js 26.14.0 runtime and Chromium, then runs unit/API tests, typecheck, lint, formatting, content/asset validation, production build and the Playwright browser flow.
- I ran `npm ci` and each configured check locally. All passed, including the browser flow on isolated local ports 53273/53274. That local browser run uses the technical episode, so the Yeonsangun-specific branch correctly reports a skip.
- This workstation currently has Node.js 26.7.0 while the package and workflow require 26.14.0. `npm ci` displayed an engine-version warning but completed; the full checks passed on 26.7.0. The GitHub run will verify the declared 26.14.0 runtime.
- The workflow YAML passed Prettier and a YAML parse. The first GitHub Actions run remains the final verification of runner and action compatibility after I push this workflow.
