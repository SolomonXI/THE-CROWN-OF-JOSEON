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
        "../../../content/the-register-of-the-rain.json",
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

describe("The Register of the Rain", () => {
  it("validates each July report and distinguishes the discussion from a decision", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(31);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11607001_004",
      "https://sillok.history.go.kr/id/kka_11607004_001",
      "https://sillok.history.go.kr/id/kka_11607009_003",
      "https://sillok.history.go.kr/id/kka_11607016_001",
      "https://sillok.history.go.kr/id/kka_11607016_003",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /Yangju and Pocheon.*in Uiju.*Ungcheon/i,
    );
    expect(episode.historicalContext?.summary).toMatch(
      /instruction to discuss remission, not a completed relief decision/i,
    );
    expect(episode.historicalContext?.contentNote).toMatch(
      /does not invent victims' names/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /do not supply one combined count.*or a final remission decision/i,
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

  it("keeps separate regional reports and ends at the remission discussion", () => {
    let state = initialState(episode, "historical");
    for (const choiceId of [
      "keep_each_place_attached",
      "date_the_uiju_report",
      "preserve_unspecified_count",
      "mark_remission_for_discussion",
    ]) {
      const result = turn(episode, state, { choiceId });
      expect(result.kind).toBe("commitment");
      if (result.kind !== "commitment") return;
      state = result.state;
    }
    expect(view(episode, state).ending).toBe("at-the-instruction");
    expect(view(episode, state).text).toMatch(
      /do not supply one total of victims or the result of that discussion/i,
    );
  });

  it("keeps speculation about the decision behind the dramatic route", () => {
    const historicalState = reachableStates("historical").find(
      (state) => state.nodeId === "the-court-considers-the-burden",
    );
    const dramaticState = reachableStates("drama").find(
      (state) => state.nodeId === "the-court-considers-the-burden",
    );
    expect(historicalState).toBeDefined();
    expect(dramaticState).toBeDefined();
    expect(
      view(episode, historicalState!).choices.map((choice) => choice.id),
    ).not.toContain("leave_a_fictional_question");
    expect(
      view(episode, dramaticState!).choices.map((choice) => choice.id),
    ).toContain("leave_a_fictional_question");
  });
});
