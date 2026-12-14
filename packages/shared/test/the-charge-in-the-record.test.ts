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
        "../../../content/the-charge-in-the-record.json",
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

describe("The Charge in the Record", () => {
  it("validates both October 1520 entries and the appended commentary", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(20);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11510001_001",
    );
    expect(episode.help["what is real"]).toMatch(
      /personal attacks the chapter omits/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /no choice settles the historical dispute/i,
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

  it("keeps speaker claims, commentary and later uncertainty distinct", () => {
    const firstTurn = turn(episode, initialState(episode, "historical"), {
      text: "Name Seohu as the speaker making the allegations",
    });
    expect(firstTurn.kind).toBe("commitment");
    expect(firstTurn.scene.text).toMatch(/historian's note/i);
    expect(firstTurn.state.stats.attribution).toBe(3);

    const secondTurn = turn(episode, firstTurn.state, {
      text: "Label the rebuttal as the historian's note and omit its personal ridicule",
    });
    expect(secondTurn.kind).toBe("commitment");
    expect(secondTurn.scene.nodeId).toBe("a-later-session-fears-the-record");
    const finalTurn = turn(episode, secondTurn.state, {
      text: "Record both fears about how later readers may understand the punishment",
    });
    expect(finalTurn.kind).toBe("commitment");
    expect(finalTurn.scene.ending).toBe("the-charge-remains-contested");

    const dramaticStart = turn(episode, initialState(episode, "drama"), {
      text: "Keep the king's reply beside the allegations",
    });
    expect(dramaticStart.kind).toBe("commitment");
    const commentaryTurn = turn(episode, dramaticStart.state, {
      text: "Mark the historian's disagreement with calling them wicked",
    });
    expect(commentaryTurn.kind).toBe("commitment");
    expect(view(episode, commentaryTurn.state).choices).toHaveLength(3);
    const question = turn(episode, commentaryTurn.state, {
      text: "Ask how later readers should judge these accounts",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-future-readers-question");
    expect(question.scene.text).toMatch(/Annals do not record this question/i);
  });
});
