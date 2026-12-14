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
      new URL("../../../content/a-measure-of-mourning.json", import.meta.url),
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

describe("A Measure of Mourning", () => {
  it("validates both dated sources and marks the copyist as invented", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(8);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_10111007_004",
      "https://sillok.history.go.kr/id/kka_10111008_002",
    ]);
    expect(episode.historicalContext?.summary).toMatch(/gravely ill/i);
    expect(episode.historicalContext?.summary).toMatch(
      /died two days earlier/i,
    );
    expect(episode.historicalContext?.dramatization).toMatch(
      /invented copyist/i,
    );
    expect(episode.help["what is real"]).toMatch(/private experience/i);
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

  it("keeps the invented margin exclusive to the dramatic route", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "mark it as a report from Gyodong",
    });
    expect(first.kind).toBe("commitment");
    expect(first.state.stats.precision).toBe(3);
    expect(
      view(episode, first.state).choices.map((choice) => choice.id),
    ).toEqual(["keep_decision_and_debate"]);
    expect(
      turn(episode, first.state, {
        text: "mark the limits of the court account",
      }).kind,
    ).toBe("clarification");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "mark it as a report from Gyodong",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const margin = turn(episode, dramaticFirst.state, {
      text: "mark the limits of the court account",
    });
    expect(margin.kind).toBe("commitment");
    expect(margin.scene.ending).toBe("limits_marked");
    expect(margin.scene.text).toMatch(/no such note is documented/i);
  });
});
