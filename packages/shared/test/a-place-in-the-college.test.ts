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
      new URL("../../../content/a-place-in-the-college.json", import.meta.url),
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

describe("A Place in the College", () => {
  it("validates the August 1515 appointment list and the note's subjects", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(13);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11008029_002",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /Cho Gwangjo to Sungkyunkwan/i,
    );
    expect(episode.historicalContext?.summary).toMatch(
      /comments on Kim Anguk and Cho Bang-eon, but not Cho Gwangjo/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /or explain the appointments/i,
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

  it("keeps the speculative connection exclusive to the dramatic route", () => {
    const historicalFirst = turn(episode, initialState(episode, "historical"), {
      text: "mark the boundary between appointments and comments",
    });
    expect(historicalFirst.kind).toBe("commitment");
    expect(historicalFirst.state.stats.attribution).toBe(3);
    expect(
      view(episode, historicalFirst.state).choices.map((choice) => choice.id),
    ).toEqual(["attribute_only_the_named_comments"]);
    expect(
      turn(episode, historicalFirst.state, {
        text: "ask whether the nearby comment bears on another appointment",
      }).kind,
    ).toBe("clarification");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "mark the boundary between appointments and comments",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const question = turn(episode, dramaticFirst.state, {
      text: "ask whether the nearby comment bears on another appointment",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("juxtaposition_question_marked");
    expect(question.scene.text).toMatch(
      /does not connect the comments to Cho Gwangjo's appointment/i,
    );
  });
});
