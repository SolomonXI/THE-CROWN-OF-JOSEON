import { expect, it } from "vitest";
import { validateEpisode } from "../src/engine.js";
import type { Episode } from "../src/types.js";
import { fixture } from "./fixture.js";

it("accepts player-facing historical context with secure source links", () => {
  const episode = fixture() as Episode;
  episode.historicalContext = {
    summary: "The warning plaque is documented in the Annals.",
    dramatization: "The meeting and dialogue are invented.",
    sources: [
      {
        title: "Annals of King Yeonsangun",
        publisher: "National Institute of Korean History",
        url: "https://sillok.history.go.kr/id/kja_11003013_008",
        supports: "A wooden warning plaque was ordered for the palace eunuchs.",
      },
    ],
  };

  expect(validateEpisode(episode).historicalContext).toEqual(
    episode.historicalContext,
  );
});

it("rejects unsafe, malformed or credential-bearing source links", () => {
  for (const url of [
    "javascript:alert(1)",
    "http://example.com/source",
    "not a URL",
    "https://reader:secret@example.com/source",
  ]) {
    const episode = fixture() as Episode;
    episode.historicalContext = {
      summary: "A documented fact.",
      dramatization: "An invented scene.",
      sources: [
        {
          title: "Source",
          publisher: "Publisher",
          url,
          supports: "A claim.",
        },
      ],
    };
    expect(() => validateEpisode(episode)).toThrow(
      "Invalid historical source URL",
    );
  }
});

it("requires at least one reference when historical context is supplied", () => {
  const episode = fixture() as Episode;
  episode.historicalContext = {
    summary: "A documented fact.",
    dramatization: "An invented scene.",
    sources: [],
  };

  expect(() => validateEpisode(episode)).toThrow(
    "Historical context needs at least one source",
  );
});
