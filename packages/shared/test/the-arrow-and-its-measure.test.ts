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
        "../../../content/the-arrow-and-its-measure.json",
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

describe("The Arrow and Its Measure", () => {
  it("validates its January 1521 source and distinction between order and outcome", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(23);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11601016_003",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /not the result of a trial or combat use/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not report a trial or combat result/i,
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

  it("keeps reported measurements, royal directions and later tests distinct", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Keep the 300-geun order apart from the 120-geun crossbow",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Attribute the 70-step account to Seo Hu and training rules to the king",
    });
    expect(second.kind).toBe("commitment");
    const ending = turn(episode, second.state, {
      text: "Say what was ordered but not whether the weapons worked",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("the-order-is-not-the-outcome");
    expect(ending.scene.text).toMatch(/does not document a later trial/i);

    const dramatic = turn(episode, initialState(episode, "drama"), {
      text: "Name the lack of suitable bowwood as Seo Hu's explanation",
    });
    expect(dramatic.kind).toBe("commitment");
    const reports = turn(episode, dramatic.state, {
      text: "Leave the weapons' practical results unconfirmed",
    });
    expect(reports.kind).toBe("commitment");
    const question = turn(episode, reports.state, {
      text: "Leave a private question about the reported 70 steps",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-margin-asks-about-the-test");
    expect(question.scene.text).toMatch(/private question is fiction/i);
  });
});
