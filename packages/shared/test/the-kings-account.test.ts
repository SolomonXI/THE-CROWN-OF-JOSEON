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
      new URL("../../../content/the-kings-account.json", import.meta.url),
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

describe("The King's Account", () => {
  it("validates both 1519 entries and attributes the retrospective", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(17);
    expect(episode.historicalContext?.contentNote).toMatch(
      /proposed severe punishments, including execution and exile/i,
    );
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11411016_011",
      "https://sillok.history.go.kr/id/kka_11412014_002",
      "https://sillok.history.go.kr/id/kka_11412027_001",
    ]);
    expect(episode.help["what is real"]).toMatch(
      /the king's account is not a neutral verdict/i,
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

  it("keeps the proposed penalty distinct from the king's later proclamation", () => {
    const firstTurn = turn(episode, initialState(episode, "historical"), {
      text: "Mark the grave penalty as proposed under a legal analogy, not as the outcome recorded here",
    });
    expect(firstTurn.kind).toBe("commitment");
    expect(firstTurn.state.stats.distinction).toBe(3);
    expect(firstTurn.scene.text).toMatch(/On 14 December/i);
    expect(view(episode, firstTurn.state).choices).toHaveLength(2);

    const secondTurn = turn(episode, firstTurn.state, {
      text: "Keep Jungjong's warning against punishing an entire group beside the demand",
    });
    expect(secondTurn.kind).toBe("commitment");
    expect(secondTurn.scene.text).toMatch(/On 27 December/i);

    const result = turn(episode, secondTurn.state, {
      text: "Record the king's later admission about his promotions",
    });
    expect(result.kind).toBe("commitment");
    expect(result.scene.ending).toBe("royal_account_attributed");

    const dramaticStart = turn(episode, initialState(episode, "drama"), {
      text: "Mark the grave penalty as proposed under a legal analogy, not as the outcome recorded here",
    });
    expect(dramaticStart.kind).toBe("commitment");
    expect(view(episode, dramaticStart.state).choices).toHaveLength(2);
    const dramaticMiddle = turn(episode, dramaticStart.state, {
      text: "Attribute the call for wider punishment to Chief Inspector Yi Hang",
    });
    expect(dramaticMiddle.kind).toBe("commitment");
    expect(dramaticMiddle.scene.text).toMatch(/On 27 December/i);
    expect(view(episode, dramaticMiddle.state).choices).toHaveLength(3);
    const question = turn(episode, dramaticMiddle.state, {
      text: "Ask what remains unresolved across the three court records",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("fictional_question_about_regret");
    expect(question.scene.text).toMatch(/Annals do not record this question/i);
  });
});
