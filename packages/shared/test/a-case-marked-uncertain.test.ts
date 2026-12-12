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
      new URL("../../../content/a-case-marked-uncertain.json", import.meta.url),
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

describe("A Case Marked Uncertain", () => {
  it("validates its December 1520 source and content note", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(22);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11512015_002",
    );
    expect(episode.historicalContext?.contentNote).toMatch(
      /does not repeat the source's personal allegations/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /does not resolve every disputed claim/i,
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

  it("keeps the petition's outcome distinct from the unresolved evidence", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Name Go Hyeongsan as the official proposing military training",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Keep Go's qualified defence beside the censors' objection",
    });
    expect(second.kind).toBe("commitment");
    const end = turn(episode, second.state, {
      text: "Record the rejected petition and leave the disputed conduct open",
    });
    expect(end.kind).toBe("commitment");
    expect(end.scene.ending).toBe("the-petition-was-rejected");

    const dramatic = turn(episode, initialState(episode, "drama"), {
      text: "Keep the question of future readiness beside the proposal",
    });
    expect(dramatic.kind).toBe("commitment");
    const limits = turn(episode, dramatic.state, {
      text: "Do not present the king's decision as proof about Lee's conduct",
    });
    expect(limits.kind).toBe("commitment");
    const question = turn(episode, limits.state, {
      text: "Leave a private question about the missing parts of the case",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-margin-seeks-more-records");
    expect(question.scene.text).toMatch(/question is fiction/i);
  });
});
