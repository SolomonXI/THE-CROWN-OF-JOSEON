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
      new URL("../../../content/a-meal-in-the-courtyard.json", import.meta.url),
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

describe("A Meal in the Courtyard", () => {
  it("validates the one-line 1523 source without adding particulars", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(47);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11801001_001",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /does not specify their number, names, ages, the menu or the occasion/i,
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

  it("keeps the historical route within the single dated notice", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "keep_the_act_and_place",
      "leave_unrecorded_details_open",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("the-recorded-meal");
    expect(view(episode, state).text).toMatch(
      /supplies no names, numbers, ages/i,
    );
  });

  it("offers only an unanswered fictional margin on the dramatic route", () => {
    let state = initialState(episode, "drama");
    const first = turn(episode, state, {
      choiceId: "mark_the_notice_as_brief",
    });
    expect(first.kind).toBe("commitment");
    if (first.kind !== "commitment") return;
    state = first.state;
    const margin = turn(episode, state, {
      choiceId: "ask_a_fictional_margin_question",
    });
    expect(margin.kind).toBe("commitment");
    if (margin.kind !== "commitment") return;
    expect(view(episode, margin.state).ending).toBe("a-question-in-the-margin");
    expect(view(episode, margin.state).text).toMatch(/The margin is fiction/i);
  });
});
