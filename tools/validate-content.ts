import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  validateEpisode,
  explore,
  findNodesWithoutBackground,
  validateEpisodeGraph,
} from "../packages/shared/src/engine.js";
for (const file of readdirSync("content").filter((x) => x.endsWith(".json"))) {
  const episode = validateEpisode(
    JSON.parse(readFileSync("content/" + file, "utf8")),
  );
  validateEpisodeGraph(episode);
  const presentationErrors: string[] = [];
  for (const nodeId of findNodesWithoutBackground(episode)) {
    presentationErrors.push(
      `node "${nodeId}" has no scene background of its own or inherited from the episode`,
    );
  }
  for (const speakerId of new Set(
    episode.nodes
      .map((node) => node.speaker)
      .filter((speakerId) => speakerId !== "narrator"),
  )) {
    if (!episode.portraits?.[speakerId]) {
      presentationErrors.push(
        `active speaker "${speakerId}" is missing a portrait`,
      );
    }
  }
  const imagePaths = [
    ...Object.values(episode.portraits ?? {}),
    episode.presentation?.backgroundImage,
    ...episode.nodes.map((node) => node.presentation?.backgroundImage),
  ].filter((path): path is string => Boolean(path));
  for (const imagePath of new Set(imagePaths)) {
    if (!existsSync(join("apps/web/public", imagePath.slice(1)))) {
      presentationErrors.push(`image asset "${imagePath}" does not exist`);
    }
  }
  if (presentationErrors.length) {
    throw new Error(`${file}: ${presentationErrors.join("; ")}.`);
  }
  for (const route of ["historical", "drama"] as const)
    console.log(JSON.stringify({ file, route, ...explore(episode, route) }));
}
