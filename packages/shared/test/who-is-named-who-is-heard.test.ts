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
        "../../../content/who-is-named-who-is-heard.json",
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

describe("Who Is Named, Who Is Heard", () => {
  it("validates its date, primary source and uncertainty about the allegations", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(36);
    expect(episode.historicalContext?.sources.map(({ url }) => url)).toEqual([
      "https://sillok.history.go.kr/id/kka_11611001_002",
    ]);
    expect(episode.help["what is real"]).toMatch(
      /do not independently establish the claims/i,
    );
    expect(episode.historicalContext?.summary).toMatch(/separately records/i);
    expect(
      episode.nodes.find(({ id }) => id === "a_separate_report")?.text,
    ).toMatch(/hearsay alone would go too far/i);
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

  it("completes the historical route while keeping the cases and claims distinct", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "separate_the_proceedings",
      "do_not_infer_participation",
      "preserve_the_conditional_response",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("two-proceedings-kept-apart");
    expect(view(episode, state).text).toMatch(
      /not independent proof of guilt in either case/i,
    );
  });
});
