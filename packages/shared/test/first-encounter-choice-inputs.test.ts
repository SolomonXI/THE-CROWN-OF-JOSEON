import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  initialState,
  turn,
  validateEpisode,
  view,
  type Route,
  type StoryState,
} from "../src/engine.js";

const episode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL("../../../content/first-encounter.json", import.meta.url),
      "utf8",
    ),
  ),
);

function reachableStates(route: Route): StoryState[] {
  const queue = [initialState(episode, route)];
  const states: StoryState[] = [];
  const seen = new Set<string>();

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const state = queue[cursor]!;
    const key = JSON.stringify([state.nodeId, state.stats, state.flags]);
    if (seen.has(key)) continue;
    seen.add(key);
    states.push(state);

    const scene = view(episode, state);
    for (const choice of scene.choices) {
      const result = turn(episode, state, { choiceId: choice.id });
      if (result.kind === "commitment") queue.push(result.state);
    }
  }

  return states;
}

describe("first-encounter free-text aliases", () => {
  it.each(["historical", "drama"] as const)(
    "accepts every authored alias on every reachable %s state",
    (route) => {
      let checkedPhrases = 0;
      const failures: string[] = [];

      for (const state of reachableStates(route)) {
        const scene = view(episode, state);
        const node = episode.nodes.find(
          (candidate) => candidate.id === state.nodeId,
        );
        expect(node, `Missing authored node ${state.nodeId}`).toBeDefined();

        for (const available of scene.choices) {
          const authoredChoice = node!.choices?.find(
            (candidate) => candidate.id === available.id,
          );
          expect(
            authoredChoice,
            `Missing choice ${available.id} on ${state.nodeId}`,
          ).toBeDefined();

          const expected = turn(episode, state, {
            choiceId: available.id,
          });
          const phrases = new Set(authoredChoice!.aliases);

          for (const phrase of phrases) {
            const actual = turn(episode, state, { text: phrase });
            if (
              actual.kind !== "commitment" ||
              JSON.stringify(actual.state) !== JSON.stringify(expected.state)
            ) {
              failures.push(
                `${route}/${state.nodeId}/${available.id}: “${phrase}” produced ${actual.kind} at ${actual.state.nodeId}; expected commitment to ${expected.state.nodeId}`,
              );
            }
            checkedPhrases += 1;
          }
        }
      }

      expect(checkedPhrases).toBeGreaterThan(0);
      expect(failures).toEqual([]);
    },
  );
});
