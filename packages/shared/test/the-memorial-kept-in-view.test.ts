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
        "../../../content/the-memorial-kept-in-view.json",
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

describe("The Memorial Kept in View", () => {
  it("validates the paired entries and keeps the proposals distinct from later action", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(30);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_11606006_006",
      "https://sillok.history.go.kr/id/kka_11606007_001",
    ]);
    expect(episode.historicalContext?.summary).toMatch(
      /sincerity.*long-range planning.*discipline/i,
    );
    const memorial = episode.nodes.find(
      (node) => node.id === "five-points-on-the-desk",
    );
    expect(memorial?.text).toMatch(
      /sincerity.*plan for the long term.*establish discipline.*palace affairs within bounds.*economise public spending/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /do not establish whether the proposals were later carried out/i,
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

  it("preserves the copy order without claiming implementation", () => {
    let state = initialState(episode, "historical");
    let result = turn(episode, state, {
      text: "Keep all five proposals visible",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Separate the general approval from the answers about individual cases",
    });
    expect(result.kind).toBe("commitment");
    state = result.state;
    result = turn(episode, state, {
      text: "Stop at the copying order without claiming a later review",
    });
    expect(result.kind).toBe("commitment");
    expect(result.scene.ending).toBe("the-copy-is-ordered");
    expect(result.scene.text).toMatch(
      /do not establish whether the proposals were later carried out/i,
    );
  });

  it("keeps the imagined later-use question behind the dramatic route", () => {
    expect(
      reachableStates("historical").some(
        (state) => state.nodeId === "ending_a_margin_on_the_copy",
      ),
    ).toBe(false);
    expect(
      reachableStates("drama").some(
        (state) => state.nodeId === "ending_a_margin_on_the_copy",
      ),
    ).toBe(true);
  });
});
