import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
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
      new URL("../../../content/silver-for-the-treasury.json", import.meta.url),
      "utf8",
    ),
  ),
);

function reachableStates(route: Route): StoryState[] {
  const states: StoryState[] = [];
  const queue = [initialState(episode, route)];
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

describe("Silver for the Treasury", () => {
  it("validates the August sources and states the limits of the record", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(32);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11608027_001",
      "https://sillok.history.go.kr/id/kka_11608027_002",
      "https://sillok.history.go.kr/id/kka_11608027_003",
      "https://sillok.history.go.kr/id/kka_11608027_005",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /publicly enslaved people.*Jungjong ordered the relevant ministry to deliberate/i,
    );
    expect(episode.historicalContext?.summary).toMatch(
      /warned against drawing innocent townspeople.*without evidence/i,
    );
    expect(episode.historicalContext?.contentNote).toMatch(/coercive labour/i);
    expect(episode.help["what is real"]).toMatch(
      /do not establish implementation.*proof of every allegation/i,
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

  it("keeps proposals, deliberation and investigation conditional", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "keep_trade_as_report",
      "label_coercive_labour",
      "record_ministry_deliberation",
      "separate_the_two_matters",
      "stop_at_the_conditional_instruction",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("at-the-threshold");
    expect(view(episode, state).text).toMatch(
      /do not establish that mining began.*every allegation was proven/i,
    );
  });

  it("keeps speculation about implementation on the dramatic route", () => {
    const historicalState = reachableStates("historical").find(
      (state) => state.nodeId === "a-threshold-for-inquiry",
    );
    const dramaticState = reachableStates("drama").find(
      (state) => state.nodeId === "a-threshold-for-inquiry",
    );
    expect(historicalState).toBeDefined();
    expect(dramaticState).toBeDefined();
    expect(
      view(episode, historicalState!).choices.map((choice) => choice.id),
    ).not.toContain("leave_a_margin_question");
    expect(
      view(episode, dramaticState!).choices.map((choice) => choice.id),
    ).toContain("leave_a_margin_question");
  });
});
