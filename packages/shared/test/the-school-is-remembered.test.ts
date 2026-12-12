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
        "../../../content/the-school-is-remembered.json",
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

describe("The School Is Remembered", () => {
  it("validates the November 1520 schedule and its source limits", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(21);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11511016_003",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /not whether every visit took place/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /records assent to a schedule, not its later execution/i,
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

  it("preserves the distinction between an agreement and later execution", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Name Pak Ho as the official who raises the concern",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Note that Jungjong agrees to monthly visits",
    });
    expect(second.kind).toBe("commitment");
    const end = turn(episode, second.state, {
      text: "Keep the decision without claiming the councillors all attended",
    });
    expect(end.kind).toBe("commitment");
    expect(end.scene.ending).toBe("the-entry-preserves-the-commitment");

    const dramatic = turn(episode, initialState(episode, "drama"), {
      text: "Keep the attendance schedule beside the students' possible interpretation",
    });
    expect(dramatic.kind).toBe("commitment");
    const agreed = turn(episode, dramatic.state, {
      text: "Mark what this entry cannot tell us about the following months",
    });
    expect(agreed.kind).toBe("commitment");
    const question = turn(episode, agreed.state, {
      text: "Leave a private question about the later visits",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-margin-asks-about-practice");
    expect(question.scene.text).toMatch(/not in the Annals entry/i);
  });
});
