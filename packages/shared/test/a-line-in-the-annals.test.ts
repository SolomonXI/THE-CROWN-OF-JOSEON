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
      new URL("../../../content/a-line-in-the-annals.json", import.meta.url),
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

describe("A Line in the Annals", () => {
  it("validates every node and keeps all three endings reachable", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.nodes.filter((node) => node.ending)).toHaveLength(3);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_10407011_001",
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

  it("keeps the private-copy ending dramatic-only and behind a candour threshold", () => {
    const start = initialState(episode, "historical");
    const first = turn(episode, start, { text: "Record the order" });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Record the objection",
    });
    expect(second.kind).toBe("commitment");
    expect(second.state.stats.candour).toBe(4);

    const historicalChoices = view(episode, second.state).choices;
    expect(historicalChoices.map((choice) => choice.id)).not.toContain(
      "keep_private_copy",
    );
    expect(
      turn(episode, second.state, { text: "keep a private copy" }).kind,
    ).toBe("clarification");

    const dramatic = { ...second.state, route: "drama" as const };
    expect(
      view(episode, dramatic).choices.map((choice) => choice.id),
    ).toContain("keep_private_copy");
    expect(
      turn(episode, dramatic, { text: "keep a private copy" }).state.nodeId,
    ).toBe("ending_private");
  });
});
