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
        "../../../content/the-names-under-accusation.json",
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

describe("The Names Under Accusation", () => {
  it("validates the cited sequence and distinguishes the accusation from evidence", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(35);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11610011_002",
      "https://sillok.history.go.kr/id/kka_11610016_001",
      "https://sillok.history.go.kr/id/kka_11610016_005",
      "https://sillok.history.go.kr/id/kka_11610017_008",
      "https://sillok.history.go.kr/id/kka_11610027_002",
    ]);
    expect(episode.historicalContext?.contentNote).toMatch(
      /coercive questioning including beatings, executions and punishment of relatives/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not independently verify the accusation/i,
    );
    expect(
      episode.nodes.find(({ id }) => id === "a-report-enters-the-register")
        ?.text,
    ).toMatch(/alleged plot/i);
  });

  it.each(["historical", "drama"] as const)(
    "resolves every authored choice alias on the %s route",
    (route) => {
      const failures: string[] = [];
      for (const state of reachableStates(route)) {
        const current = episode.nodes.find(({ id }) => id === state.nodeId);
        for (const choice of view(episode, state).choices) {
          const authored = current?.choices?.find(({ id }) => id === choice.id);
          expect(authored).toBeDefined();
          const expected = turn(episode, state, { choiceId: choice.id });
          for (const alias of authored!.aliases) {
            const actual = turn(episode, state, { text: alias });
            if (
              actual.kind !== "commitment" ||
              JSON.stringify(actual.state) !== JSON.stringify(expected.state)
            ) {
              failures.push(`${state.nodeId}/${choice.id}: ${alias}`);
            }
          }
        }
      }
      expect(failures).toEqual([]);
    },
  );

  it("makes the historical route finish on the attributed record and its limits", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "label_the_accusation",
      "name_the_conditions",
      "record_the_consequences",
      "attribute_the_dissent",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("the-record-and-its-limits");
    expect(view(episode, state).text).toMatch(
      /do not independently establish the alleged plot/i,
    );
  });
});
