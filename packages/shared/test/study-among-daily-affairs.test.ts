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
        "../../../content/study-among-daily-affairs.json",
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

describe("Study Among the Daily Affairs", () => {
  it("validates both 1516 entries and the king's recorded qualification", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(14);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11112012_003",
      "https://sillok.history.go.kr/id/kka_11112012_004",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /learning while warning that decrees must not be neglected/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /no choice changes the historical record/i,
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

  it("keeps the balance question exclusive to the dramatic route", () => {
    const historicalFirst = turn(episode, initialState(episode, "historical"), {
      text: "link learning and public affairs",
    });
    expect(historicalFirst.kind).toBe("commitment");
    expect(historicalFirst.state.stats.scope).toBe(3);
    expect(
      view(episode, historicalFirst.state).choices.map((choice) => choice.id),
    ).toEqual(["preserve_the_clarification"]);
    expect(
      turn(episode, historicalFirst.state, {
        text: "ask how quiet study fits an active court",
      }).kind,
    ).toBe("clarification");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "link learning and public affairs",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const question = turn(episode, dramaticFirst.state, {
      text: "ask how quiet study fits an active court",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("study_question_marked");
    expect(question.scene.text).toMatch(
      /not this question or a claim that one displaced the other/i,
    );
  });
});
