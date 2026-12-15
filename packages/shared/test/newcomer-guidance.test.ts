import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { initialState, turn, validateEpisode } from "../src/engine.js";
import { questionBankPhraseCount } from "../src/question-bank.js";

const episode = validateEpisode(
  JSON.parse(
    readFileSync(
      new URL("../../../content/first-encounter.json", import.meta.url),
      "utf8",
    ),
  ),
);

describe("newcomer question guidance", () => {
  it("contains a broad authored question bank rather than a few exact FAQs", () => {
    expect(questionBankPhraseCount).toBeGreaterThanOrEqual(140);
  });

  it("makes typed help explain free text, questions, and safe clarification", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "help" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/no reply options/i);
    expect(result.reply).toMatch(/ask about a person/i);
    expect(result.reply).toMatch(/nothing changes/i);
  });

  it.each([
    "I have never studied Joseon history",
    "I'm completely new to this period",
    "I don't know any of these people",
    "I'm lost, can you orient me?",
    "What background do I need?",
    "I don't understand the context",
  ])("orients a player who asks: %s", (text) => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text });

    expect(result.kind, text).toBe("help");
    expect(result.state, text).toEqual(start);
    expect(result.reply, text).toMatch(
      /do not need prior knowledge|no prior knowledge/i,
    );
    expect(result.reply, text).toMatch(
      /questions? do not advance|does not advance/i,
    );
  });

  it.each([
    "What is happening in this scene?",
    "What is the king asking me to do?",
    "I don't understand what I'm meant to answer",
    "Can you explain what matters here?",
  ])(
    "explains the immediate scene without choosing for the player: %s",
    (text) => {
      const start = initialState(episode, "historical");
      const result = turn(episode, start, { text });

      expect(result.kind, text).toBe("help");
      expect(result.state, text).toEqual(start);
      expect(result.reply, text).toMatch(/question|asking/i);
      expect(result.reply, text).not.toMatch(
        /you should|you must|the right answer/i,
      );
    },
  );

  it("answers a named historical question from this chapter's sourced facts", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "Who was Kim Il-son?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/Kim Il-son/i);
    expect(result.reply).toMatch(/draft records|historian/i);
    expect(result.reply).toMatch(/source|chapter/i);
  });

  it("answers a plain-language question about the object in the current scene", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "What is on your chest?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/wooden plaque/i);
    expect(result.reply).toMatch(/Annals of King Yeonsangun/i);
    expect(result.reply).toMatch(/not a historical quotation/i);
  });

  it.each([
    "KFC",
    "I am nervous",
    "I miss my family",
    "That is a strange thing to wear",
    "I think this is funny",
    "I do not know what to say",
  ])("responds to ordinary free text in the active scene: %s", (text) => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text });

    expect(result.kind).not.toBe("commitment");
    expect(result.state).toEqual(start);
    expect(result.reply).toContain(text);
    expect(result.reply).toMatch(/Palace eunuch|scene|question|court/i);
    expect(result.reply).toMatch(
      /Nothing has changed|been recorded or changed|no decision or standing has changed|question has not changed|no decision (?:has been|was) made|no choice (?:is recorded|yet)|nothing changes/i,
    );
    expect(result.reply).not.toMatch(/could not make out what you mean/i);
  });

  it("answers a conversational question without pretending it is a historical fact", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "Can you hear me?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toContain("Can you hear me?");
    expect(result.reply).toContain("Palace eunuch");
    expect(result.reply).toMatch(/question before you/i);
  });

  it("keeps replies to the maximum-length message concise and unchanged", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "x".repeat(240) });

    expect(result.kind).not.toBe("commitment");
    expect(result.state).toEqual(start);
    expect(result.reply.length).toBeLessThan(220);
  });

  it.each([
    ["What's a historiographer?", /official.*history|state records/i],
    ["What is a eunuch?", /conveying royal orders|palace service/i],
    ["What does the Annals mean?", /chronological records|compiled after/i],
    ["What was Hanseong?", /capital/i],
    ["What is a memorial?", /written submission|petition/i],
  ])("defines a recurring term for a newcomer: %s", (text, detail) => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(detail);
    expect(result.reply).toMatch(/Source: .*https:\/\//);
  });

  it("does not ignore unrelated text after a glossary term", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, {
      text: "What was a eunuch at KFC?",
    });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toContain("KFC");
    expect(result.reply).toMatch(/cannot confirm|does not establish/i);
  });

  it("uses the current scene when a player asks again after advancing", () => {
    const start = initialState(episode, "historical");
    const entered = turn(episode, start, { text: "I will hold my tongue" });
    expect(entered.state.nodeId).toBe("n02_room");

    const question = turn(episode, entered.state, {
      text: "What am I being asked to do?",
    });
    expect(question.kind).toBe("help");
    expect(question.state).toEqual(entered.state);
    expect(question.reply).toContain("A new brush");
  });

  it("handles a term question with a source-backed excerpt", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, {
      text: "What was the wooden plaque?",
    });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/wooden plaque/i);
    expect(result.reply).toMatch(/eunuchs|guard their speech/i);
  });

  it("does not invent an answer for a subject the chapter does not establish", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "What was the palace menu?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/does not establish|cannot confirm/i);
    expect(result.reply).toMatch(/source|record/i);
  });

  it("does not ignore an unrelated term appended to a recognised question", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, {
      text: "What is happening here at KFC?",
    });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/KFC/);
    expect(result.reply).toMatch(/cannot confirm|does not establish/i);
  });

  it("explains source references in plain language without changing the scene", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "What are the annals?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/Veritable Records of the Joseon Dynasty/);
    expect(result.reply).toMatch(/supports|source/i);
  });

  it("makes no change when a newcomer asks about their role", () => {
    const start = initialState(episode, "historical");
    const result = turn(episode, start, { text: "Who am I in this story?" });

    expect(result.kind).toBe("help");
    expect(result.state).toEqual(start);
    expect(result.reply).toMatch(/junior court recorder|invented character/i);
  });

  it("recaps only remembered story decisions and never changes them", () => {
    const start = initialState(episode, "historical");
    const firstQuestion = turn(episode, start, {
      text: "What have I decided so far?",
    });
    expect(firstQuestion.kind).toBe("help");
    expect(firstQuestion.state).toEqual(start);
    expect(firstQuestion.reply).toMatch(/not made a story decision/i);

    const acted = turn(episode, start, { text: "I will hold my tongue" });
    const recap = turn(episode, acted.state, {
      text: "Can you remind me what I did?",
    });
    expect(recap.kind).toBe("help");
    expect(recap.state).toEqual(acted.state);
    expect(recap.reply).toMatch(/hold your tongue/i);
  });
});
