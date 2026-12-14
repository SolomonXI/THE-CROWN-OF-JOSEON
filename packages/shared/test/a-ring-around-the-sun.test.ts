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
      new URL("../../../content/a-ring-around-the-sun.json", import.meta.url),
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

describe("A Ring Around the Sun", () => {
  it("validates the same-day primary source and its narrow claim", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(48);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11801001_003",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /without giving a cause or interpretation/i,
    );
    expect(episode.historicalContext?.dramatization).toMatch(
      /cannot turn the short notice into a prediction/i,
    );
  });

  it.each(["historical", "drama"] as const)(
    "resolves every authored alias on the %s route",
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

  it("keeps the historical ending to the observation and the dramatic question fictional", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "name_only_the_observation",
      "leave_the_cause_unstated",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("the-halo-notice");
    expect(view(episode, state).text).toMatch(/gives no cause or prediction/i);

    state = initialState(episode, "drama");
    for (const choiceId of [
      "name_only_the_observation",
      "leave_a_fictional_question",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("the-fictional-margin");
    expect(view(episode, state).text).toMatch(/The margin is fiction/i);
  });
});
