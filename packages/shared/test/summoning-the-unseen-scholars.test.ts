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
        "../../../content/summoning-the-unseen-scholars.json",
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

describe("Summoning the Unseen Scholars", () => {
  it("validates the 1517 proposal, agreement and separate historian's note", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(15);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11208020_001",
    );
    expect(episode.help["what is real"]).toMatch(
      /does not say the examination or summons took place/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /no choice changes the historical record/i,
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

  it("keeps the proposal distinct from its completion", () => {
    const state = initialState(episode, "historical");
    const proposal = turn(episode, state, {
      text: "mark that Cho proposed an examination",
    });
    expect(proposal.kind).toBe("commitment");
    const close = turn(episode, proposal.state, {
      text: "record that Shin proposed an order and the king agreed",
    });
    expect(close.kind).toBe("commitment");
    expect(close.scene.ending).toBe("proposal_and_historian_note_separated");
    expect(close.scene.text).toMatch(
      /does not turn either proposal into a completed examination or summons/i,
    );
  });
});
