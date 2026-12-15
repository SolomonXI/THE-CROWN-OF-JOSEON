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
        "../../../content/three-names-in-the-register.json",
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

describe("Three Names in the Register", () => {
  it("validates the 1515 recommendation, royal approval and attached note", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(12);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11006008_002",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /Sungkyunkwan had recommended Cho Gwangjo, Kim Sik and Park Hun/i,
    );
    expect(episode.historicalContext?.summary).toMatch(/the king approved/i);
    expect(episode.help["what is real"]).toMatch(
      /does not record a later assessment/i,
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

  it("keeps the reputation question exclusive to the dramatic route", () => {
    const historicalFirst = turn(episode, initialState(episode, "historical"), {
      text: "cross reference the appended assessment",
    });
    expect(historicalFirst.kind).toBe("commitment");
    expect(historicalFirst.state.stats.attribution).toBe(3);
    expect(
      view(episode, historicalFirst.state).choices.map((choice) => choice.id),
    ).toEqual(["label_the_appended_note"]);
    expect(
      turn(episode, historicalFirst.state, {
        text: "ask how the appointment might test their reputation",
      }).kind,
    ).not.toBe("commitment");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "cross reference the appended assessment",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const question = turn(episode, dramaticFirst.state, {
      text: "ask how the appointment might test their reputation",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("reputation_question_marked");
    expect(question.scene.text).toMatch(
      /no such question or later assessment/i,
    );
  });
});
