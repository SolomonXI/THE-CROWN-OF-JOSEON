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
      new URL("../../../content/a-question-in-the-hall.json", import.meta.url),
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

describe("A Question in the Hall", () => {
  it("validates the cited episode and exposes its pre-play content note", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.historicalContext?.contentNote).toMatch(/suicide/i);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_11004009_006",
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

  it("keeps the imagined margin ending dramatic-only and behind its condition", () => {
    const start = initialState(episode, "historical");
    const first = turn(episode, start, { choiceId: "lead_with_report" });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "add a private question",
    });
    expect(second.kind).toBe("clarification");

    const dramaticStart = initialState(episode, "drama");
    const dramaticFirst = turn(episode, dramaticStart, {
      choiceId: "lead_with_report",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    expect(dramaticFirst.state.stats.candour).toBe(3);
    expect(
      view(episode, dramaticFirst.state).choices.map((choice) => choice.id),
    ).toContain("add_imagined_margin");
    expect(
      turn(episode, dramaticFirst.state, {
        choiceId: "add_imagined_margin",
      }).state.nodeId,
    ).toBe("ending_margin");
  });
});
