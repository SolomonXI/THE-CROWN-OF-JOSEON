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
      new URL("../../../content/the-day-was-kept.json", import.meta.url),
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

describe("The Day Was Kept", () => {
  it("validates its 1505 source and distinguishes the order from the later note", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(6);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_11104013_003",
    );
    expect(episode.historicalContext?.summary).toMatch(/1505/i);
    expect(episode.historicalContext?.summary).toMatch(/officials approved/i);
    expect(episode.historicalContext?.summary).toMatch(/retrospective note/i);
    expect(episode.historicalContext?.summary).toMatch(/does not explain why/i);
    expect(episode.historicalContext?.dramatization).toMatch(/fictional/i);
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

  it("keeps the imagined assent question dramatic-only", () => {
    const historical = initialState(episode, "historical");
    const first = turn(episode, historical, {
      text: "lead with the question of virtue",
    });
    expect(first.kind).toBe("commitment");
    const historicalChoices = view(episode, first.state).choices;
    expect(historicalChoices.map((choice) => choice.id)).toEqual([
      "keep_the_sequence",
      "cross_reference_the_later_note",
    ]);
    expect(
      turn(episode, first.state, { text: "ask what the assent leaves unsaid" })
        .kind,
    ).toBe("clarification");

    const dramatic = initialState(episode, "drama");
    const dramaticFirst = turn(episode, dramatic, {
      text: "lead with the question of virtue",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    expect(
      view(episode, dramaticFirst.state).choices.map((choice) => choice.id),
    ).toContain("question_the_assent");
    const ending = turn(episode, dramaticFirst.state, {
      text: "ask what the assent leaves unsaid",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("assent-questioned");
    expect(ending.scene.text).toMatch(/no such question is recorded/i);
  });
});
