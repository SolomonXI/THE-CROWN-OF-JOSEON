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
      new URL("../../../content/a-mission-not-sent.json", import.meta.url),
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

describe("A Mission Not Sent", () => {
  it("validates both 1518 entries and the recorded outcome", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(16);
    expect(episode.historicalContext?.contentNote).toMatch(
      /proposed military capture/i,
    );
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11308017_001",
      "https://sillok.history.go.kr/id/kka_11308017_002",
    ]);
    expect(episode.help["what is real"]).toMatch(
      /king's decision not to send Yi Jibang/i,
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

  it("keeps the first entry's consultation distinct from the later decision", () => {
    const start = turn(episode, initialState(episode, "historical"), {
      text: "Record that the king ordered another consultation",
    });
    expect(start.kind).toBe("commitment");
    expect(
      view(episode, start.state).choices.map((choice) => choice.id),
    ).toEqual(["link_deliberation_to_outcome"]);
    expect(start.scene.text).toMatch(/Yi Jibang is not to be sent/i);
    const result = turn(episode, start.state, {
      text: "Record the king's decision after the censors' memorial",
    });
    expect(result.kind).toBe("commitment");
    expect(result.scene.ending).toBe("dispatch_not_authorised");

    const dramaticStart = turn(episode, initialState(episode, "drama"), {
      text: "Record that the king ordered another consultation",
    });
    expect(dramaticStart.kind).toBe("commitment");
    const question = turn(episode, dramaticStart.state, {
      text: "Add a fictional margin asking what changed between the two entries",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("interval_question_marked");
    expect(question.scene.text).toMatch(
      /not this question or a complete account of every discussion in between/i,
    );
  });
});
