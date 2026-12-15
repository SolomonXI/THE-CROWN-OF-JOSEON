import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { initialState, turn, validateEpisode } from "../src/engine.js";

const episode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL("../../../content/first-encounter.json", import.meta.url),
      "utf8",
    ),
  ),
);
const silverEpisode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL(
        "../../../content/the-silver-must-be-measured.json",
        import.meta.url,
      ),
      "utf8",
    ),
  ),
);

describe("The Recorder and the King free-text intent boundary", () => {
  it("challenges irrelevant text, even when it contains a valid phrase", () => {
    const start = initialState(episode, "historical");

    for (const text of [
      "KFC",
      "KFC, I come to report",
      "I come to report about KFC",
      "I come to report. KFC",
      "KFC, I will faithfully record everything that happens at this audience",
    ]) {
      const result = turn(episode, start, { text });
      expect(result.kind, text).toBe("clarification");
      expect(result.state, text).toEqual(start);
      expect(result.reply, text).toMatch(
        /nothing (?:has been )?changed|nothing changes|no choice (?:is recorded|yet)/i,
      );
      if (text.length <= 36) expect(result.reply, text).toContain(text);
      else if (text.length <= 96)
        expect(result.reply, text).toContain(text.slice(0, 20));
      expect(result.reply, text).toMatch(
        /Palace eunuch|question still waiting|court/i,
      );
      expect(result.reply, text).not.toMatch(
        /could not make out what you mean/i,
      );
    }
  });

  it("accepts a supported intention expressed in the player's own words", () => {
    const start = initialState(episode, "historical");
    const report = turn(episode, start, { text: "I come to report" });

    expect(report.kind).toBe("commitment");
    expect(report.state.nodeId).toBe("n02_room");
    expect(report.state.revision).toBe(start.revision + 1);
  });

  it("accepts the chapter's authored response wording as typed text", () => {
    const start = initialState(episode, "historical");
    const report = turn(episode, start, { text: "I come to report" });
    const account = turn(episode, report.state, {
      text: "Say you wrote the hour and who attended",
    });

    expect(account.kind).toBe("commitment");
    expect(account.state.nodeId).toBe("n03_plain");
  });

  it("keeps authored action synonyms while rejecting unrelated concepts", () => {
    const start = initialState(silverEpisode, "historical");
    const supported = turn(silverEpisode, start, {
      text: "separate the observation from the king's explanation",
    });

    expect(supported.kind).toBe("commitment");
    expect(supported.state.nodeId).toBe("an-instruction-not-yet-a-rule");

    const unrelated = turn(silverEpisode, start, {
      text: "KFC, separate the observation from the king's explanation",
    });
    expect(unrelated.kind).toBe("clarification");
    expect(unrelated.state).toEqual(start);
  });
});
