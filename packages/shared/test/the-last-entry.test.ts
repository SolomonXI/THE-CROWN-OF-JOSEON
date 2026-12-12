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
      new URL("../../../content/the-last-entry.json", import.meta.url),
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

describe("The Last Entry", () => {
  it("validates the 1506 source and separates the court record from fiction", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(5);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_11209002_001",
    );
    expect(episode.historicalContext?.summary).toMatch(/enthronement/i);
    expect(episode.historicalContext?.summary).toMatch(
      /ninth lunar month of 1506/i,
    );
    expect(episode.historicalContext?.summary).toMatch(/transfer to Gyodong/i);
    expect(episode.historicalContext?.dramatization).toMatch(/fictional/i);
    expect(episode.help["what is real"]).toMatch(
      /retrospective official narrative/i,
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

  it("keeps the imagined margin exclusive to the dramatic route", () => {
    const historical = initialState(episode, "historical");
    const first = turn(episode, historical, {
      text: "begin with the former king",
    });
    expect(first.kind).toBe("commitment");
    expect(first.state.stats.candour).toBe(3);
    expect(
      view(episode, first.state).choices.map((choice) => choice.id),
    ).toEqual(["keep_sequence_visible"]);
    expect(
      turn(episode, first.state, {
        text: "mark this as the court's account",
      }).kind,
    ).toBe("clarification");

    const dramatic = initialState(episode, "drama");
    const dramaticFirst = turn(episode, dramatic, {
      text: "begin with the former king",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    expect(
      view(episode, dramaticFirst.state).choices.map((choice) => choice.id),
    ).toContain("mark_the_narrative");
    const ending = turn(episode, dramaticFirst.state, {
      text: "mark this as the court's account",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("margin_written");
    expect(ending.scene.text).toMatch(/no such note is documented/i);
  });
});
