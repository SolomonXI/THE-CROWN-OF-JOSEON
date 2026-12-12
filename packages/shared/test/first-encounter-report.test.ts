import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { validateEpisode, initialState, turn } from "../src/engine.js";

const episode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL("../../../content/first-encounter.json", import.meta.url),
      "utf8",
    ),
  ),
);

describe("first-encounter final report choice", () => {
  it.each(["historical", "drama"] as const)(
    "commits the full report when the player types the choice wording on the %s route",
    (route) => {
      const start = {
        ...initialState(episode, route),
        nodeId: "n04_given",
      };
      for (const text of [
        "Record what was said and done",
        "I record what was said and done",
        "write what was said and done",
      ]) {
        const result = turn(episode, start, { text });
        expect(result.kind).toBe("commitment");
        expect(result.state.nodeId).toBe(
          `end_full_${route === "drama" ? "drama" : "history"}`,
        );
      }
    },
  );
});
