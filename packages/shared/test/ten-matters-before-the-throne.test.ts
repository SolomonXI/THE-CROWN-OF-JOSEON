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
        "../../../content/ten-matters-before-the-throne.json",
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

describe("Ten Matters Before the Throne", () => {
  it("validates the 1503 memorial source and does not invent its outcome", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(5);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kja_10902019_006",
    );
    expect(episode.historicalContext?.summary).toMatch(/ten matters/i);
    expect(episode.historicalContext?.summary).toMatch(
      /memorialists' arguments/i,
    );
    expect(episode.historicalContext?.summary).toMatch(
      /does not record a royal answer/i,
    );
    expect(episode.help["what is real"]).toMatch(/not treated as independent/i);
    expect(
      episode.nodes.map((node) => node.ending).filter(Boolean),
    ).toHaveLength(3);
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

  it("keeps the unresolved margin dramatic-only and preserves attribution", () => {
    const historical = initialState(episode, "historical");
    const historicalFirst = turn(episode, historical, {
      text: "lead with remonstrance",
    });
    expect(historicalFirst.kind).toBe("commitment");
    expect(
      view(episode, historicalFirst.state).choices.map((choice) => choice.id),
    ).toEqual(["label_the_arguments", "mark_the_missing_answer"]);
    expect(
      turn(episode, historicalFirst.state, {
        text: "question what happened after submission",
      }).kind,
    ).toBe("clarification");

    const dramatic = initialState(episode, "drama");
    const dramaticFirst = turn(episode, dramatic, {
      text: "lead with remonstrance",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    expect(
      view(episode, dramaticFirst.state).choices.map((choice) => choice.id),
    ).toContain("question_the_record");
    const ending = turn(episode, dramaticFirst.state, {
      text: "question what happened after submission",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("unresolved-margin");
    expect(ending.scene.text).toMatch(/no such note is documented/i);
  });
});
