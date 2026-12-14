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
        "../../../content/five-hundred-for-the-hall.json",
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

describe("Five Hundred for the Hall", () => {
  it("validates the primary source and its limits", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_10803005_001",
    );
    expect(episode.historicalContext?.summary).toMatch(/king approved/i);
    expect(episode.historicalContext?.summary).toMatch(
      /does not claim to show what happened to the workers/i,
    );
  });

  it.each(["historical", "drama"] as const)(
    "accepts all authored aliases at every reachable %s state",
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

  it("keeps the question about unknown worker outcomes dramatic-only", () => {
    const historical = initialState(episode, "historical");
    const first = turn(episode, historical, {
      text: "start with five hundred",
    });
    expect(first.kind).toBe("commitment");
    expect(first.state.stats.candour).toBe(3);
    expect(
      view(episode, first.state).choices.map((choice) => choice.id),
    ).not.toContain("ask_about_workers");
    expect(
      turn(episode, first.state, {
        text: "question what happened to the workers",
      }).kind,
    ).toBe("clarification");

    const dramatic = initialState(episode, "drama");
    const dramaticFirst = turn(episode, dramatic, {
      text: "start with five hundred",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    expect(
      view(episode, dramaticFirst.state).choices.map((choice) => choice.id),
    ).toContain("ask_about_workers");
    expect(
      turn(episode, dramaticFirst.state, {
        text: "question what happened to the workers",
      }).kind,
    ).toBe("commitment");
  });
});
