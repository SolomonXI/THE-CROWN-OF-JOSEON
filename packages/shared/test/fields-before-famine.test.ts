import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  initialState,
  turn,
  validateEpisode,
  validateEpisodeGraph,
  view,
  type Route,
  type StoryState,
} from "../src/engine.js";

const episode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL("../../../content/fields-before-famine.json", import.meta.url),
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
    for (const choice of view(episode, state).choices) {
      const result = turn(episode, state, { choiceId: choice.id });
      if (result.kind === "commitment") queue.push(result.state);
    }
  }
  return states;
}

describe("Fields Before Famine", () => {
  it("validates the March 1521 source and distinguishes the plan from execution", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(25);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11603008_004",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /approval, not that cultivation began or prevented famine/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not say that cultivation began, a harvest was gathered or famine relief succeeded/i,
    );
  });

  it.each(["historical", "drama"] as const)(
    "accepts every authored alias at each reachable %s state",
    (route) => {
      const failures: string[] = [];
      let checkedAliases = 0;
      for (const state of reachableStates(route)) {
        const current = episode.nodes.find((node) => node.id === state.nodeId);
        for (const available of view(episode, state).choices) {
          const authored = current?.choices?.find(
            (choice) => choice.id === available.id,
          );
          expect(authored, `${state.nodeId}/${available.id}`).toBeDefined();
          const expected = turn(episode, state, { choiceId: available.id });
          for (const alias of authored!.aliases) {
            const actual = turn(episode, state, { text: alias });
            if (
              actual.kind !== "commitment" ||
              JSON.stringify(actual.state) !== JSON.stringify(expected.state)
            ) {
              failures.push(`${state.nodeId}/${available.id}: ${alias}`);
            }
            checkedAliases += 1;
          }
        }
      }
      expect(checkedAliases).toBeGreaterThan(0);
      expect(failures).toEqual([]);
    },
  );

  it("keeps approval distinct from cultivation, a harvest and relief", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Record that the governor proposed and the king approved",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Separate royal assent from evidence of planting",
    });
    expect(second.kind).toBe("commitment");
    const ending = turn(episode, second.state, {
      text: "Say that the entry records approval but not cultivation",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("permission-before-proof");
    expect(ending.scene.text).toMatch(
      /does not establish that cultivation began, a harvest followed or relief succeeded/i,
    );
  });
});
