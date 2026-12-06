# GitHub pull-request verification workflow

- I checked the repository settings and confirmed GitHub Actions is enabled, but the repository had no test workflow. Existing pull requests therefore showed a security check without an automatic build or browser test.
- I added `.github/workflows/verify.yml` for pushes and pull requests. It grants only `contents: read`, installs the declared Node.js 26.14.0 runtime and Chromium, then runs unit/API tests, typecheck, lint, formatting, content/asset validation, production build and the Playwright browser flow.
- I ran `npm ci` and each configured check locally. All passed, including the browser flow on isolated local ports 53273/53274. That local browser run uses the technical episode, so the Yeonsangun-specific branch correctly reports a skip.
- My workstation has Node.js 26.7.0, so the local `npm ci` displayed an engine-version warning but completed and all checks passed. GitHub Actions run [47708780643](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/47708780643) verified the declared Node.js 26.14.0 runtime and completed every configured step, including Chromium setup and the Playwright browser flow.
- The workflow YAML passed Prettier and a YAML parse. The hosted run used the exact workflow and application head `b607e35954f101a23b5b921e6576021cfe1e5a3b`.
