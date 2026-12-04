# The Crown of Joseon

A React/Express conversational coursework project, currently at the shared-engine and API slice. Dialogue is authored; no runtime AI calls are used. The React interface and historical campaign are not built yet. The included encounter is explicitly fictional technical test content.

## Run the current slice

Use Node 26.14.0 and npm 11.19.0, then run from the repository root:

```sh
npm ci
npm run dev:api
```

The API listens only on http://127.0.0.1:3001. GET /api/episodes lists content; POST /api/sessions with {"episodeId":"technical","route":"historical"} starts a saved encounter. POST /api/sessions/:id/turns accepts {"text":"bring it","expectedRevision":0,"requestId":"your-unique-id"}. Use a new request ID for each new action. A structured choiceId can replace text. GET /api/sessions/:id resumes. Saves are local in data/sessions.sqlite. Protect session IDs as bearer secrets. No public deployment/authentication system is provided.

```sh
npm test
npm run typecheck
npm run lint
npm run validate:content
npm run build
```

The server owns state and validates every action. Unknown or ambiguous text asks for clarification; help does not advance the story. An identical repeated request returns its stored result, while conflicting reuse and stale revisions return 409. Content changes retain the old save but require a new session. Route selection is immutable. There is no unrestricted natural-language understanding.

The historical/drama routes currently share the same fictional technical fixture. Historical events, character-specific knowledge, final campaign endings, full journal and responsive UI remain future slices. See docs/superpowers/specs and docs/ARCHITECTURE_PROPOSAL.md.
