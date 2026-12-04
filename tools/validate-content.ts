import { readdirSync, readFileSync } from "node:fs";
import {
  validateEpisode,
  explore,
  validateEpisodeGraph,
} from "../packages/shared/src/engine.js";
for (const file of readdirSync("content").filter((x) => x.endsWith(".json"))) {
  const episode = validateEpisode(
    JSON.parse(readFileSync("content/" + file, "utf8")),
  );
  validateEpisodeGraph(episode);
  for (const route of ["historical", "drama"] as const)
    console.log(JSON.stringify({ file, route, ...explore(episode, route) }));
}
