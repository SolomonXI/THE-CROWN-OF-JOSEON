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
      new URL("../../../content/a-winter-without-ice.json", import.meta.url),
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

describe("A Winter Without Ice", () => {
  it("validates its two primary entries and identifies the historical cosmology", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(42);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11612014_001",
      "https://sillok.history.go.kr/id/kka_11612014_004",
    ]);
    expect(episode.historicalContext?.contentNote).toMatch(
      /not modern scientific evidence/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /not a modern causal account/i,
    );
    expect(
      episode.nodes.find(({ id }) => id === "from-interpretation-to-inquiry")
        ?.text,
    ).toMatch(/a separate entry records his letter/i);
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

  it("ends at the investigation order without claiming its outcome", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "separate_weather_from_court_response",
      "keep_the_two_responses_separate",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("inquiry-not-causation");
    expect(view(episode, state).text).toMatch(
      /do not say what those inquiries later found/i,
    );
  });
});
