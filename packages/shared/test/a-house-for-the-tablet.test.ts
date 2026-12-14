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
      new URL("../../../content/a-house-for-the-tablet.json", import.meta.url),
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

describe("A House for the Tablet", () => {
  it("validates its primary source and distinguishes an order from an outcome", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(38);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11611015_001",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /records the order, not confirmation that the transfer was completed/i,
    );
    expect(episode.historicalContext?.contentNote).toMatch(
      /official wording is presented as the Annals' wording/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /do not confirm that the house was transferred/i,
    );
    expect(
      episode.nodes.find(({ id }) => id === "the-house-is-ordered-given")?.text,
    ).toMatch(/do not say here that the transfer was completed/i);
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

  it("completes the historical route without claiming the order was carried out", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of ["attribute_the_report", "label_it_as_an_order"]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("the-order-and-the-record");
    expect(view(episode, state).text).toMatch(
      /not confirmation that the transfer occurred/i,
    );
  });
});
