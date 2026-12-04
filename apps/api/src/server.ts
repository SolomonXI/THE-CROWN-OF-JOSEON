import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  validateEpisode,
  explore,
} from "../../../packages/shared/src/engine.js";
import { SessionStore } from "./store.js";
import { createApp } from "./app.js";
const episode = validateEpisode(
  JSON.parse(readFileSync(resolve("content/technical-encounter.json"), "utf8")),
);
for (const route of ["historical", "drama"] as const) explore(episode, route);
mkdirSync("data", { recursive: true });
const store = new SessionStore("data/sessions.sqlite");
const server = createApp(store, [episode]).listen(3001, "127.0.0.1", () =>
  console.log("Conversation API: http://127.0.0.1:3001/api/episodes"),
);
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () =>
    server.close(() => {
      store.close();
      process.exit(0);
    }),
  );
