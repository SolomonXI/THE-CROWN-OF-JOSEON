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
      new URL("../../../content/the-annalists-margin.json", import.meta.url),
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

describe("The Annalist's Margin", () => {
  it("validates the September 1520 entry and its two distinct voices", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(19);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11509030_001",
    );
    expect(episode.help["what is real"]).toMatch(/appended historian's note/i);
    expect(episode.help["what is real"]).toMatch(
      /choices change only the index/i,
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

  it("keeps the court discussion distinct from the historian's retrospective", () => {
    const firstTurn = turn(episode, initialState(episode, "historical"), {
      text: "Name Jungjong as the speaker on faction",
    });
    expect(firstTurn.kind).toBe("commitment");
    expect(firstTurn.scene.text).toMatch(/historian's note/i);
    expect(firstTurn.state.stats.attribution).toBe(3);

    const secondTurn = turn(episode, firstTurn.state, {
      text: "Mark the retrospective note as the historian's judgement",
    });
    expect(secondTurn.kind).toBe("commitment");
    expect(secondTurn.scene.ending).toBe("the-note-keeps-its-voice");

    const dramaticStart = turn(episode, initialState(episode, "drama"), {
      text: "Keep the ministers' appeal to hear frank counsel",
    });
    expect(dramaticStart.kind).toBe("commitment");
    expect(view(episode, dramaticStart.state).choices).toHaveLength(3);
    const question = turn(episode, dramaticStart.state, {
      text: "Ask how to read the historian's later judgement",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-fictional-margin");
    expect(question.scene.text).toMatch(/Annals do not record this margin/i);
  });
});
