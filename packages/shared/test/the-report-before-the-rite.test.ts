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
        "../../../content/the-report-before-the-rite.json",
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

describe("The Report Before the Rite", () => {
  it("validates the dated reports and their limits", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(28);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11604018_004",
      "https://sillok.history.go.kr/id/kka_11604026_001",
      "https://sillok.history.go.kr/id/kka_11604027_002",
    ]);
    expect(episode.historicalContext?.contentNote).toMatch(
      /coercive demand.*not its fulfilment/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not say whether it was fulfilled/i,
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

  it("separates indirect rumour, conflicting testimony and the later rite", () => {
    let state = initialState(episode, "historical");
    let result = turn(episode, state, {
      text: "Keep the emperor's death unconfirmed for now",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Do not choose which reported age is correct",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Document the demand without implying compliance",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Keep the received confirmation beside the royal decision",
    });
    expect(result.kind).toBe("commitment");
    expect(result.scene.ending).toBe("the-rite-is-held");
    expect(result.scene.text).toMatch(
      /conflicting ages and coercive order.*provincial report/i,
    );
    expect(result.scene.text).toMatch(/unrecorded outcome for the order/i);
  });

  it("keeps the fictional ending behind the dramatic route", () => {
    expect(
      reachableStates("historical").some(
        (state) => state.nodeId === "ending_a-margin-for-the-messenger",
      ),
    ).toBe(false);
    expect(
      reachableStates("drama").some(
        (state) => state.nodeId === "ending_a-margin-for-the-messenger",
      ),
    ).toBe(true);
  });
});
