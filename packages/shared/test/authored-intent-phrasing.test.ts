import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  initialState,
  turn,
  validateEpisode,
  view,
  type Episode,
  type Route,
  type StoryState,
} from "../src/engine.js";

const contentDirectory = new URL("../../../content/", import.meta.url);
const episodes = readdirSync(contentDirectory)
  .filter((file) => file.endsWith(".json"))
  .map((file) =>
    validateEpisode(
      JSON.parse(
        readFileSync(new URL(file, contentDirectory), "utf8"),
      ) as unknown,
    ),
  )
  .filter((episode) => !episode.internal);

function reachableStates(episode: Episode, route: Route): StoryState[] {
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
      const next = turn(episode, state, { choiceId: choice.id });
      if (next.kind === "commitment") queue.push(next.state);
    }
  }
  return states;
}

describe("free-text phrasing across the public campaign", () => {
  it.each(
    episodes.flatMap((episode) => [
      [episode, "historical"] as const,
      [episode, "drama"] as const,
    ]),
  )("accepts clear action framing for %s", (episode, route) => {
    const failures: string[] = [];
    for (const state of reachableStates(episode, route)) {
      const current = episode.nodes.find(({ id }) => id === state.nodeId);
      for (const available of view(episode, state).choices) {
        const authored = current?.choices?.find(
          ({ id }) => id === available.id,
        );
        if (!authored) {
          failures.push(
            `${state.nodeId}/${available.id}: missing authored choice`,
          );
          continue;
        }
        const expected = turn(episode, state, { choiceId: available.id }).state;
        for (const alias of authored.aliases) {
          const phrases = [
            `Please, ${alias}.`,
            `I choose this response: ${alias}.`,
            `After considering the matter, I choose this response: ${alias}.`,
          ];
          for (const phrase of phrases) {
            const actual = turn(episode, state, { text: phrase });
            if (
              actual.kind !== "commitment" ||
              JSON.stringify(actual.state) !== JSON.stringify(expected)
            ) {
              failures.push(`${state.nodeId}/${available.id}: ${phrase}`);
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it.each(
    episodes.flatMap((episode) => [
      [episode, "historical"] as const,
      [episode, "drama"] as const,
    ]),
  )(
    "keeps negated and hedged wording non-committal for %s",
    (episode, route) => {
      const failures: string[] = [];
      for (const state of reachableStates(episode, route)) {
        const current = episode.nodes.find(({ id }) => id === state.nodeId);
        for (const available of view(episode, state).choices) {
          const authored = current?.choices?.find(
            ({ id }) => id === available.id,
          );
          if (!authored) continue;
          for (const alias of authored.aliases) {
            for (const phrase of [
              `I do not want to ${alias}.`,
              `I might ${alias}.`,
              `I want to ${alias}, but perhaps I should do something else.`,
            ]) {
              const actual = turn(episode, state, { text: phrase });
              const choosesNegatedAction =
                actual.kind === "commitment" &&
                JSON.stringify(actual.state) ===
                  JSON.stringify(
                    turn(episode, state, { choiceId: available.id }).state,
                  );
              if (choosesNegatedAction) {
                failures.push(`${state.nodeId}/${available.id}: ${phrase}`);
              }
            }
          }
        }
      }
      expect(failures).toEqual([]);
    },
  );
});
