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
      new URL("../../../content/at-the-historians-table.json", import.meta.url),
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

describe("At the Historians' Table", () => {
  it("validates the single sourced instruction and clearly marks the copyist as invented", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(10);
    expect(episode.historicalContext?.sources).toHaveLength(1);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_10302028_004",
    );
    expect(episode.historicalContext?.summary).toMatch(/records an order/i);
    expect(episode.historicalContext?.summary).toMatch(
      /not whether a banquet took place/i,
    );
    expect(episode.historicalContext?.dramatization).toMatch(
      /fictional junior copyist/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /do not establish that a particular banquet took place/i,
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

  it("keeps the imagined witness question exclusive to the dramatic route", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "cross reference the royal lectures setting",
    });
    expect(first.kind).toBe("commitment");
    expect(first.state.stats.context).toBe(3);
    expect(
      view(episode, first.state).choices.map((choice) => choice.id),
    ).toEqual(["date_the_instruction"]);
    expect(
      turn(episode, first.state, {
        text: "add an imagined question about what historians could witness",
      }).kind,
    ).toBe("clarification");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "cross reference the royal lectures setting",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const question = turn(episode, dramaticFirst.state, {
      text: "add an imagined question about what historians could witness",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("witness_question_marked");
    expect(question.scene.text).toMatch(/no such question is documented/i);
  });
});
