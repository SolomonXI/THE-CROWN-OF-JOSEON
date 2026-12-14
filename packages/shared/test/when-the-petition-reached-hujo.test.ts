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
        "../../../content/when-the-petition-reached-hujo.json",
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

describe("When the Petition Reached the Ministry", () => {
  it("validates the exact March 1521 source and mixed administrative reply", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(26);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11603010_004",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /remitted.*deferred pending a register.*refused/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not show later implementation or effects/i,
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

  it("keeps deferred, refused and granted requests distinct from execution", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Keep the governor's requests separate from the ministry's replies",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Say the debt remission was deferred pending a register",
    });
    expect(second.kind).toBe("commitment");
    const third = turn(episode, second.state, {
      text: "Keep the ministry not the king's assent as the source of this reply",
    });
    expect(third.kind).toBe("commitment");
    const fourth = turn(episode, third.state, {
      text: "Keep green tangerines ox hair and personal tribute distinct",
    });
    expect(fourth.kind).toBe("commitment");
    const ending = turn(episode, fourth.state, {
      text: "Say the entry records decisions but not their later effects",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("a-mixed-answer");
    expect(ending.scene.text).toMatch(
      /entry records the decisions, not their later administration or effects/i,
    );
  });
});
