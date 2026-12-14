# The Crown of Joseon

A responsive React and Express conversational game prototype. The conversation is authored in JSON and resolved by deterministic intent matching; it does not call an AI model at runtime. The player types free-form messages, and story decisions are saved in a local journal. The technical encounter is fictional test content. Yeonsangun story content lives on the separate content pull request until it is integrated.

## Run the game locally

Use Node 26.14.0 and npm 11.19.0. From the repository root:

```sh
npm ci
npm run dev
```

The React game is at http://127.0.0.1:5173 and the Express API listens on http://127.0.0.1:3001. The API stores saves in `data/sessions.sqlite` on that device. Treat session IDs as bearer secrets. The development server binds to localhost; this prototype does not provide a public deployment or authentication system.

## Run a second local preview

These overrides let two checked-out branches run side by side on one development machine. Choose different free ports if these examples are already in use:

```sh
PORT=3002 npm run dev:api
API_PROXY_TARGET=http://127.0.0.1:3002 npm run dev --workspace=@joseon/web -- --port 5174
```

The second preview is at http://127.0.0.1:5174. The API port and Vite proxy target must match. Each checkout keeps its own local save database.

## Capture labelled evidence

With the intended preview running, capture a screen and a JSON manifest that records the viewport, local URL, code revision, author, and why the image matters:

```sh
npm run evidence:capture -- --author SolomonXI --name yeonsangun-opening --why "Check the typed speaker hand-off on a short phone screen" --flow play --message "Your Majesty, I come to report." --width 375 --height 667
```

Use `--url http://127.0.0.1:5174/` for the second preview. Screenshots and manifests are saved under `development-evidence/gameplay/`.

## Verify changes

```sh
npm test
npm run typecheck
npm run lint
npm run format:check
npm run validate:content
npm run build
npm run test:browser
```

The browser test needs the API and web preview running. It exercises the technical encounter and runs the Yeonsangun story flow when `first-encounter.json` is present in the API's checkout. A story-flow skip means the story file was unavailable; it is not a pass for that story.
