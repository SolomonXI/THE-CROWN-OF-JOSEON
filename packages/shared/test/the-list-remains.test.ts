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
      new URL("../../../content/the-list-remains.json", import.meta.url),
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

describe("The List Remains", () => {
  it("validates the two dated 1520 records and their attributed claims", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(18);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11501010_001",
      "https://sillok.history.go.kr/id/kka_11501019_002",
    ]);
    expect(episode.help["what is real"]).toMatch(/claims remain attributed/i);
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

  it("keeps the exam-list refusal distinct from the later memorial", () => {
    const firstTurn = turn(episode, initialState(episode, "historical"), {
      text: "Record that the king refused to cancel the list",
    });
    expect(firstTurn.kind).toBe("commitment");
    expect(firstTurn.scene.text).toMatch(/On 19 January/i);
    expect(firstTurn.state.stats.distinction).toBe(3);

    const secondTurn = turn(episode, firstTurn.state, {
      text: "Attribute the broad indictment to Nam Se-jun's memorial",
    });
    expect(secondTurn.kind).toBe("commitment");
    expect(secondTurn.scene.ending).toBe("the-arguments-remain-attributed");

    const dramaticStart = turn(episode, initialState(episode, "drama"), {
      text: "Attribute the fairness claims to the officials",
    });
    expect(dramaticStart.kind).toBe("commitment");
    expect(view(episode, dramaticStart.state).choices).toHaveLength(3);
    const question = turn(episode, dramaticStart.state, {
      text: "Ask what the examination list can prove",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("fictional-question-about-the-list");
    expect(question.scene.text).toMatch(/Annals do not record this question/i);
  });
});
