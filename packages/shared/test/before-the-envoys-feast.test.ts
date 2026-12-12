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
      new URL("../../../content/before-the-envoys-feast.json", import.meta.url),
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

describe("Before the Envoy's Feast", () => {
  it("validates the single dated source and the unresolved outcome", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(29);
    expect(episode.historicalContext?.summary).toMatch(
      /25th day of the fifth lunar month/i,
    );
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual(["https://sillok.history.go.kr/id/kka_11605025_002"]);
    expect(episode.historicalContext?.contentNote).toMatch(
      /coercive demand.*not whether anyone was selected or transferred/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not establish what happened.*eventual result/i,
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

  it("ends at Jungjong's recorded referral instead of inventing the petition's result", () => {
    let state = initialState(episode, "historical");
    let result = turn(episode, state, {
      text: "Say the ten day dispute had no recorded resolution yet",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Keep the release instruction distinct from the eunuch petition",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Stop at the referral to the State Council",
    });
    expect(result.kind).toBe("commitment");
    expect(result.scene.ending).toBe("the-question-remains-open");
    expect(result.scene.text).toMatch(/debate, not a resolution/i);
    expect(result.scene.text).toMatch(
      /does not tell this page what reply came/i,
    );
  });
});
