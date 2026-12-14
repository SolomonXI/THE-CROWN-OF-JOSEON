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
      new URL(
        "../../../content/when-the-court-read-the-sky.json",
        import.meta.url,
      ),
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

describe("When the Court Read the Sky", () => {
  it("validates the exact dated source and its attribution boundary", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(27);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11603012_001",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /record a solar anomaly and an earthquake.*not a causal account/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not establish a modern causal relationship/i,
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

  it("keeps events, court interpretation and royal response distinct", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Keep the same-day reports but do not infer causation",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Keep the councillors' interpretation in their own voice",
    });
    expect(second.kind).toBe("commitment");
    const third = turn(episode, second.state, {
      text: "Keep the offer and royal response in separate voices",
    });
    expect(third.kind).toBe("commitment");
    const ending = turn(episode, third.state, {
      text: "Say the entry records the events and court response but proves no cause",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("reports-and-interpretation");
    expect(ending.scene.text).toMatch(
      /does not establish a modern cause for the natural events/i,
    );
  });
});
