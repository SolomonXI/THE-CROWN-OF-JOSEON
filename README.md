# The Crown of Joseon

A responsive React and Express conversational game. Its six public Yeonsangun chapters and two routes are authored in JSON and resolved by deterministic intent matching; the game does not call an AI model at runtime. Players type free-form messages, can inspect historical sources and story notes, and can review saved decisions in a local journal. Chapter-authored standing labels and explanations appear in the HUD and Help panel, so the game makes its choice tracking explicit. Documented context and invented dialogue are distinguished in the game, with pre-play content notes where a chapter discusses a royal death sentence and suicide.

**Five Hundred for the Hall** follows an invented junior clerk's abstract of a 1502 request for soldiers to help repaint Injeongjeon. The primary source records the request and approval, not the later work or soldiers' experience. The chapter keeps that limit visible in its source note and endings.

**Ten Matters Before the Throne** follows an invented copyist indexing a 1503 memorial. It attributes the petition's claims to its authors and does not invent a royal answer or implementation.

**The Last Entry** concludes the sequence with the _Daily Records of King Yeonsangun_ entry for the second day of the ninth lunar month of 1506. It records Jungjong's enthronement and Yeonsangun's transfer to Gyodong; its invented copyist and private margin do not change that record.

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

# Capture the player-facing historical note and source links
npm run evidence:capture -- --author SolomonXI --name history-and-sources --why "Check the scrollable citations on a short phone screen" --flow sources --width 320 --height 568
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

The browser test needs the API and web preview running. It exercises source links and keyboard focus, the technical test fixture, and all six public Yeonsangun chapters across their historical and dramatic routes. A story-flow skip means the story file was unavailable; it is not a pass for that story.

The completed-ending replay flow and its phone/short-landscape screenshots are recorded in [`development-evidence/records/2026-12-12-a-ending-replay.md`](development-evidence/records/2026-12-12-a-ending-replay.md).
