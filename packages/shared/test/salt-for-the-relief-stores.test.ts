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
        "../../../content/salt-for-the-relief-stores.json",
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

describe("Salt for the Relief Stores", () => {
  it("validates the 1521 entry and its narrow evidentiary scope", () => {
    expect(() => validateEpisodeGraph(episode)).not.toThrow();
    expect(episode.sequence).toBe(24);
    expect(episode.historicalContext?.sources[0]?.url).toBe(
      "https://sillok.history.go.kr/id/kka_11602003_003",
    );
    expect(episode.historicalContext?.summary).toMatch(
      /gives no quantity, recipients, delivery or later result/i,
    );
    expect(episode.help["what is real"]).toMatch(
      /gives no quantity, recipients, delivery or later result/i,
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

  it("keeps a petition and royal assent distinct from an undocumented distribution", () => {
    const first = turn(episode, initialState(episode, "historical"), {
      text: "Record that the governor petitioned and the king agreed",
    });
    expect(first.kind).toBe("commitment");
    const second = turn(episode, first.state, {
      text: "Separate the king's agreement from proof of delivery",
    });
    expect(second.kind).toBe("commitment");
    const ending = turn(episode, second.state, {
      text: "Say what the entry records and leave delivery open",
    });
    expect(ending.kind).toBe("commitment");
    expect(ending.scene.ending).toBe("the-order-is-not-the-delivery");
    expect(ending.scene.text).toMatch(
      /no quantities, recipients, delivery account/i,
    );

    const dramatic = turn(episode, initialState(episode, "drama"), {
      text: "Record salt and soy sauce for relief",
    });
    expect(dramatic.kind).toBe("commitment");
    const boundary = turn(episode, dramatic.state, {
      text: "Keep the request within the source's wording",
    });
    expect(boundary.kind).toBe("commitment");
    const question = turn(episode, boundary.state, {
      text: "Ask which households received the supplies",
    });
    expect(question.kind).toBe("commitment");
    expect(question.scene.ending).toBe("a-margin-awaits-another-register");
    expect(question.scene.text).toMatch(/private note is fiction/i);
  });
});
