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
      new URL("../../../content/the-straight-brush.json", import.meta.url),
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

describe("The Straight Brush", () => {
  it("validates both 1507 entries and clearly separates the invented apprentice", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(9);
    expect(
      episode.historicalContext?.sources.map((source) => source.url),
    ).toEqual([
      "https://sillok.history.go.kr/id/kka_10204011_005",
      "https://sillok.history.go.kr/id/kka_10206002_006",
    ]);
    expect(episode.historicalContext?.summary).toMatch(/fear or past favour/i);
    expect(episode.historicalContext?.summary).toMatch(/history office/i);
    expect(episode.historicalContext?.dramatization).toMatch(
      /fictional apprentice/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /choices? changes? the historical record/i,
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

  it("keeps the imagined impartiality margin exclusive to the dramatic route", () => {
    const historicalFirst = turn(episode, initialState(episode, "historical"), {
      text: "record the concern about favour and impartiality",
    });
    expect(historicalFirst.kind).toBe("commitment");
    expect(historicalFirst.state.stats.candour).toBe(3);
    expect(
      turn(episode, historicalFirst.state, {
        text: "add a fictional question about fear shaping the record",
      }).kind,
    ).toBe("clarification");

    const dramaticFirst = turn(episode, initialState(episode, "drama"), {
      text: "record the concern about favour and impartiality",
    });
    expect(dramaticFirst.kind).toBe("commitment");
    const margin = turn(episode, dramaticFirst.state, {
      text: "add a fictional question about fear shaping the record",
    });
    expect(margin.kind).toBe("commitment");
    expect(margin.scene.ending).toBe("question_marked");
    expect(margin.scene.text).toMatch(/no such note is documented/i);
  });
});
