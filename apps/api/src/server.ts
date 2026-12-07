import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import {
  validateEpisode,
  validateEpisodeGraph,
} from "../../../packages/shared/src/engine.js";
import { SessionStore } from "./store.js";
import { createApp } from "./app.js";
const episodes = readdirSync(resolve("content"))
  .filter((file) => file.endsWith(".json"))
  .map((file) =>
    validateEpisode(JSON.parse(readFileSync(resolve("content", file), "utf8"))),
  );
if (!episodes.length) throw new Error("No story episodes are available.");
episodes.forEach(validateEpisodeGraph);
mkdirSync("data", { recursive: true });
const store = new SessionStore("data/sessions.sqlite");
const port = Number(process.env.PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}
const server = createApp(store, episodes).listen(port, "127.0.0.1", () =>
  console.log(`Conversation API: http://127.0.0.1:${port}/api/episodes`),
);
for (const signal of ["SIGINT", "SIGTERM"] as const)
  process.on(signal, () =>
    server.close(() => {
      store.close();
      process.exit(0);
    }),
  );
