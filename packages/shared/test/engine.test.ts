import { describe, it, expect } from "vitest";
import {
  validateEpisode,
  validateEpisodeGraph,
  findNodesWithoutBackground,
  initialState,
  view,
  turn,
  explore,
} from "../src/engine.js";
import { fixture } from "./fixture.js";
describe("authored engine", () => {
  it("lists scenes that would use the generic fallback instead of authored art", () => {
    const withoutDefault = validateEpisode(fixture());
    expect(findNodesWithoutBackground(withoutDefault)).toEqual([
      "arrival",
      "audience",
      "protected",
      "parting",
    ]);

    const withDefault = validateEpisode({
      ...fixture(),
      presentation: { backgroundImage: "/assets/palace-kitchen.webp" },
    });
    expect(findNodesWithoutBackground(withDefault)).toEqual([]);

    const withOpeningOverride = validateEpisode({
      ...fixture(),
      presentation: { backgroundImage: "/assets/audience-room.webp" },
      nodes: fixture().nodes.map((node, index) =>
        index === 0
          ? {
              ...node,
              presentation: { backgroundImage: "/assets/threshold.webp" },
            }
          : node,
      ),
    });
    expect(findNodesWithoutBackground(withOpeningOverride)).toEqual([]);
  });

  it("uses only validated, content-authored portraits and has no speaker fallback", () => {
    const authored = {
      ...fixture(),
      portraits: { attendant: "/assets/attendant.webp" },
    };
    const withPortrait = validateEpisode(authored);
    expect(
      view(withPortrait, initialState(withPortrait, "historical")).portrait,
    ).toBe("/assets/attendant.webp");

    const withoutPortrait = {
      ...fixture(),
      speakers: { ...fixture().speakers, narrator: "Narrator" },
      nodes: fixture().nodes.map((node, index) =>
        index === 0 ? { ...node, speaker: "narrator" } : node,
      ),
    };
    const noPortrait = validateEpisode(withoutPortrait);
    expect(
      view(noPortrait, initialState(noPortrait, "historical")),
    ).not.toHaveProperty("portrait");

    for (const portraits of [
      { stranger: "/assets/attendant.webp" },
      { attendant: "https://example.com/portrait.png" },
      { attendant: "/assets/../../secret.png" },
    ]) {
      expect(() => validateEpisode({ ...fixture(), portraits })).toThrow();
    }
  });
  it("projects authored stat labels and meaning without exposing mutable episode data", () => {
    const e = validateEpisode({
      ...fixture(),
      stats: {
        favour: {
          ...fixture().stats.favour,
          label: "Royal favour",
          description: "How the king regards your conduct.",
        },
      },
    });
    const scene = view(e, initialState(e, "historical"));
    expect(scene.statDefinitions).toEqual({
      favour: {
        label: "Royal favour",
        description: "How the king regards your conduct.",
        min: 0,
        max: 10,
      },
    });
    scene.statDefinitions!.favour.label = "Changed by the renderer";
    expect(e.stats.favour.label).toBe("Royal favour");

    const plain = validateEpisode(fixture());
    expect(view(plain, initialState(plain, "historical"))).not.toHaveProperty(
      "statDefinitions",
    );
  });
  it("requires stat labels and descriptions as a bounded pair", () => {
    const base = fixture();
    for (const stat of [
      { ...base.stats.favour, label: "Favour" },
      {
        ...base.stats.favour,
        label: "Favour",
        description: "x".repeat(241),
      },
    ]) {
      expect(() =>
        validateEpisode({ ...base, stats: { favour: stat } }),
      ).toThrow();
    }
  });
  it("validates an optional local scene backdrop and exposes it to the renderer", () => {
    const backgroundImage = "/assets/palace-threshold.webp";
    const e = validateEpisode({
      ...fixture(),
      presentation: { backgroundImage },
    });
    expect(view(e, initialState(e, "historical"))).toHaveProperty(
      "backgroundImage",
      backgroundImage,
    );

    const withoutBackdrop = validateEpisode(fixture());
    expect(
      view(withoutBackdrop, initialState(withoutBackdrop, "historical")),
    ).not.toHaveProperty("backgroundImage");

    for (const invalid of [
      "https://example.com/scene.webp",
      "/assets/../../private.png",
      "/assets/scene.svg",
    ]) {
      expect(() =>
        validateEpisode({
          ...fixture(),
          presentation: { backgroundImage: invalid },
        }),
      ).toThrow();
    }
  });
  it("lets a scene override its episode backdrop with local artwork", () => {
    const episodeBackdrop = "/assets/palace-kitchen.webp";
    const sceneBackdrop = "/assets/palace-threshold.webp";
    const base = fixture();
    const source = {
      ...base,
      presentation: { backgroundImage: episodeBackdrop },
      nodes: base.nodes.map((node, index) =>
        index === 0
          ? { ...node, presentation: { backgroundImage: sceneBackdrop } }
          : node,
      ),
    };

    const e = validateEpisode(source);
    const start = initialState(e, "historical");
    expect(view(e, start)).toHaveProperty("backgroundImage", sceneBackdrop);

    const afterLeavingThreshold = turn(e, start, { text: "bring it" });
    expect(afterLeavingThreshold.scene).toHaveProperty(
      "backgroundImage",
      episodeBackdrop,
    );

    for (const invalid of [
      "https://example.com/scene.webp",
      "/assets/../../private.png",
      "/assets/scene.svg",
    ]) {
      const invalidSource = {
        ...fixture(),
        nodes: fixture().nodes.map((node, index) =>
          index === 0
            ? { ...node, presentation: { backgroundImage: invalid } }
            : node,
        ),
      };
      expect(() => validateEpisode(invalidSource)).toThrow();
    }
  });
  it("applies ordered effects, clamps and exposes all reachable endings", () => {
    const e = validateEpisode(fixture());
    const a = turn(e, initialState(e, "historical"), { text: "BRING IT!" });
    expect(a.state.stats.favour).toBe(10);
    expect(a.state.flags.ledger).toBe(true);
    expect(a.state.nodeId).toBe("audience");
    expect(explore(e, "historical").endings.sort()).toEqual([
      "parting",
      "protector",
    ]);
  });
  it("help, unknown input and ambiguous aliases never mutate story", () => {
    const f = fixture();
    f.nodes[0]!.choices![1]!.aliases = ["bring it"];
    const e = validateEpisode(f);
    const s = initialState(e, "drama");
    for (const text of ["who am i?", "unrecognised", "bring it"]) {
      const result = turn(e, s, { text });
      expect(result.state).toEqual(s);
      expect(result.kind).not.toBe("commitment");
    }
  });
  it("does not use substring matching or guess a hidden choice", () => {
    const e = validateEpisode(fixture());
    const s = initialState(e, "historical");
    expect(turn(e, s, { text: "do not take the ledger" }).kind).not.toBe(
      "commitment",
    );
    expect(() => turn(e, s, { choiceId: "show" })).toThrow();
  });
  it("does not let unrelated words hitch a ride on a recognised phrase", () => {
    const e = validateEpisode(fixture());
    const start = initialState(e, "historical");

    for (const text of [
      "KFC",
      "KFC, I can bring the ledger",
      "I can bring the ledger, KFC",
      "KFC I come to report",
    ]) {
      const result = turn(e, start, { text });
      expect(result.kind, text).toBe("clarification");
      expect(result.state, text).toEqual(start);
      expect(result.scene.stats, text).toEqual(view(e, start).stats);
      expect(result.reply, text).toMatch(
        /nothing (?:has been )?changed|nothing changes|no choice (?:is recorded|yet)/i,
      );
    }

    const natural = turn(e, start, {
      text: "I intend to bring the ledger with me.",
    });
    expect(natural.kind).toBe("commitment");
  });
  it("understands varied typed wording, blocks negated guesses and saves a short recap", () => {
    const e = validateEpisode(fixture());
    const start = initialState(e, "historical");
    const understood = turn(e, start, {
      text: "I intend to bring the ledger with me.",
    });
    expect(understood.kind).toBe("commitment");
    expect(understood.state.nodeId).toBe("audience");
    expect(understood.state.memories).toEqual([
      "You brought the ledger. The attendant trusts you with the evidence, and your favour rises.",
    ]);
    expect(understood.scene.memories).toEqual(understood.state.memories);
    const negated = turn(e, start, { text: "Please do not bring the ledger." });
    expect(negated.kind).toBe("clarification");
    expect(negated.state).toEqual(start);
  });
  it.each([
    "don't take the ledger",
    "dont take the ledger",
    "I won't bring the ledger",
    "I refuse to take the ledger",
    "I didn't see who salted it",
    "I don't know who salted it",
    "I wouldn't say I salted it",
    "I won't make it again",
  ])("does not turn negated free text into the opposite action: %s", (text) => {
    const e = validateEpisode(fixture());
    const start = initialState(e, "historical");
    const result = turn(e, start, { text });
    expect(result.kind).not.toBe("commitment");
    expect(result.state).toEqual(start);
  });
  it("matches an authored negative intent without allowing short help words to capture chat", () => {
    const e = validateEpisode(fixture());
    const start = initialState(e, "historical");
    const leave = turn(e, start, {
      text: "I don't want to carry the ledger",
    });
    expect(leave.kind).toBe("commitment");
    expect(leave.state.nodeId).toBe("audience");
    for (const text of ["I am scared", "Is she angry?"]) {
      const result = turn(e, start, { text });
      expect(result.kind).not.toBe("commitment");
      expect(result.state).toEqual(start);
    }
    expect(turn(e, start, { text: "help" }).kind).toBe("help");
  });
  it("accepts clear action framing around question-like authored intents", () => {
    const base = fixture();
    base.nodes[0]!.choices![0]!.aliases.push(
      "which extracts should i copy",
      "add a fictional margin asking what another register might clarify",
    );
    const e = validateEpisode(base);
    const start = initialState(e, "historical");
    const expected = turn(e, start, { choiceId: "take" }).state;

    for (const text of [
      "Please, which extracts should I copy.",
      "I would like to ask which extracts should I copy.",
      "I choose to add a fictional margin asking what another register might clarify.",
      "After considering the matter, I would like to add a fictional margin asking what another register might clarify.",
    ]) {
      const result = turn(e, start, { text });
      expect(result.kind, text).toBe("commitment");
      expect(result.state, text).toEqual(expected);
    }

    const asked = turn(e, start, {
      text: "Please, which extracts should I copy?",
    });
    expect(asked.kind).toBe("clarification");
    expect(asked.state).toEqual(start);

    for (const text of [
      "I might ask which extracts should I copy.",
      "I would like to ask which extracts should I copy, but perhaps I should do something else.",
      "Please should I take the ledger?",
    ]) {
      const result = turn(e, start, { text });
      expect(result.kind, text).not.toBe("commitment");
      expect(result.state, text).toEqual(start);
    }
  });
  it("does not let an added negation cancel the negation inside an authored intent", () => {
    const base = fixture();
    base.nodes[0]!.choices![0]!.aliases.push(
      "show that the court does not resolve every claim",
    );
    const e = validateEpisode(base);
    const start = initialState(e, "historical");

    expect(
      turn(e, start, {
        text: "Show that the court does not resolve every claim.",
      }).kind,
    ).toBe("commitment");

    const reversed = turn(e, start, {
      text: "I do not want to show that the court does not resolve every claim.",
    });
    expect(reversed.kind).toBe("clarification");
    expect(reversed.state).toEqual(start);
  });
  it("does not treat questions or a refusal as a choice, while keeping exact aliases usable", () => {
    const e = validateEpisode(fixture());
    const arrival = initialState(e, "historical");
    for (const text of [
      "I decline to take the ledger",
      "I decline to take the ledger.",
    ]) {
      const result = turn(e, arrival, { text });
      expect(result.kind).not.toBe("commitment");
      expect(result.state).toEqual(arrival);
    }

    const audience = turn(e, arrival, { text: "bring it" }).state;
    for (const text of [
      "Should I show the ledger?",
      "Why would I show the ledger?",
      "I decline to show it",
    ]) {
      const result = turn(e, audience, { text });
      expect(result.kind).not.toBe("commitment");
      expect(result.state).toEqual(audience);
    }

    expect(turn(e, audience, { text: "show the ledger?" }).kind).toBe(
      "commitment",
    );
  });
  it("answers authored paraphrased help before guarding other question forms", () => {
    const base = fixture();
    const e = validateEpisode({
      ...base,
      help: {
        ...base.help,
        "can you help me understand what to do":
          "You can type what you want to do, and I will ask when I am unsure.",
      },
    });
    const start = initialState(e, "historical");
    for (const text of [
      "Can you help me understand?",
      "Could you help me understand this?",
    ]) {
      expect(turn(e, start, { text }).kind).toBe("help");
    }
    for (const text of [
      "Please should I show the ledger",
      "I wonder if I should show the ledger",
      "I wonder if I salted the pot",
      "Tell me why I would show the ledger",
    ]) {
      const audience = turn(e, start, { text: "bring it" }).state;
      expect(turn(e, audience, { text }).kind).not.toBe("commitment");
    }
  });
  it("clarifies hypothetical wording instead of committing an action", () => {
    const e = validateEpisode(fixture());
    const arrival = initialState(e, "historical");
    const audience = turn(e, arrival, { text: "bring it" }).state;
    for (const [state, text] of [
      [audience, "If I show the ledger what happens"],
      [audience, "I am wondering if I should show the ledger"],
      [audience, "Explain why I would show the ledger"],
      [audience, "Maybe I show the ledger"],
      [arrival, "Perhaps I bring the ledger"],
      [arrival, "I wonder if I salted the pot"],
      [arrival, "Maybe I salted the pot"],
      [arrival, "I might have salted the pot"],
      [arrival, "Suppose I salted the pot"],
      [arrival, "Supposing I salted the pot"],
      [arrival, "I suppose I should bring the ledger with me"],
      [arrival, "Possibly I salted the pot"],
      [arrival, "I think I salted the pot"],
      [arrival, "I could have salted the pot"],
      [audience, "Suppose I show the ledger"],
      [audience, "I might show the ledger"],
      [audience, "Possibly I show the ledger"],
    ] as const) {
      const result = turn(e, state, { text });
      expect(result.kind, text).not.toBe("commitment");
      expect(result.state, text).toEqual(state);
    }

    // Deliberate authored commands still work, even if punctuation makes them
    // look like a question.
    expect(turn(e, audience, { text: "show the ledger" }).kind).toBe(
      "commitment",
    );
    expect(turn(e, audience, { text: "show the ledger?" }).kind).toBe(
      "commitment",
    );
  });
  it("respects route restrictions and rejects invalid routes", () => {
    const f: any = fixture();
    f.nodes[1].choices[0].routes = ["drama"];
    const e = validateEpisode(f);
    const a = turn(e, initialState(e, "historical"), { choiceId: "take" });
    expect(() => turn(e, a.state, { choiceId: "show" })).toThrow();
    expect(() => initialState(e, "other" as any)).toThrow();
  });
  it("allows endings to belong to one route and requires every node to be reachable somewhere", () => {
    const f: any = fixture();
    f.nodes[1].choices[0].routes = ["drama"];
    f.nodes[2].routes = ["drama"];
    const e = validateEpisode(f);
    expect(explore(e, "historical").endings).toEqual(["parting"]);
    expect(explore(e, "drama").endings.sort()).toEqual([
      "parting",
      "protector",
    ]);
    expect(() => validateEpisodeGraph(e)).not.toThrow();

    f.nodes.push({
      id: "orphan",
      speaker: "attendant",
      text: "This scene cannot be reached.",
      choices: [
        {
          id: "orphan-exit",
          text: "Leave",
          aliases: ["leave"],
          memory: "You left the audience.",
          targetNodeId: "parting",
        },
      ],
    });
    expect(() => validateEpisodeGraph(validateEpisode(f))).toThrow(
      /Unreachable node: orphan/,
    );
  });
  it("matches canonically equivalent Unicode and reports ended conversations", () => {
    const f: any = fixture();
    f.nodes[0].choices[0].aliases = ["한"];
    const e = validateEpisode(f);
    const first = turn(e, initialState(e, "historical"), { text: "한" });
    expect(first.kind).toBe("commitment");
    const ending = turn(e, first.state, { choiceId: "show" });
    const afterText = turn(e, ending.state, { text: "leave" });
    const afterChoice = turn(e, ending.state, { choiceId: "withdraw" });
    expect(afterText.kind).toBe("ended");
    expect(afterText.reply).toBe("This conversation has ended.");
    expect(afterChoice.kind).toBe("ended");
    expect(afterChoice.state).toEqual(ending.state);
  });
  it("rejects help collisions and duplicate aliases that are active in the same state", () => {
    const helpCollision: any = fixture();
    helpCollision.nodes[0].choices[0].aliases = ["who am I?"];
    expect(() => validateEpisode(helpCollision)).toThrow(/conflicts with help/);

    const duplicates: any = fixture();
    duplicates.nodes[0].choices[1].aliases = ["bring it"];
    const duplicateEpisode = validateEpisode(duplicates);
    expect(() => explore(duplicateEpisode, "historical")).toThrow(
      /share an alias/,
    );

    const disjoint: any = fixture();
    disjoint.nodes[0].choices[0].aliases = ["choose"];
    disjoint.nodes[0].choices[0].condition = {
      stat: "favour",
      op: "gte",
      value: 5,
    };
    disjoint.nodes[0].choices[1].aliases = ["choose"];
    disjoint.nodes[0].choices[1].condition = {
      stat: "favour",
      op: "lte",
      value: 4,
    };
    expect(() =>
      explore(validateEpisode(disjoint), "historical"),
    ).not.toThrow();

    const repeated: any = fixture();
    repeated.nodes[0].choices[0].aliases = ["Bow", "bow!"];
    expect(() => validateEpisode(repeated)).toThrow(/Duplicate alias/);
  });
  it.each([
    "duplicate",
    "target",
    "stat",
    "flag",
    "shape",
    "prototype",
    "speaker",
  ])("rejects malformed %s content", (kind) => {
    const f: any = fixture();
    if (kind === "duplicate") f.nodes.push({ ...f.nodes[0] });
    if (kind === "target") f.nodes[0].choices[0].targetNodeId = "missing";
    if (kind === "stat")
      f.nodes[0].choices[0].effects = [{ stat: "unknown", add: 1 }];
    if (kind === "flag")
      f.nodes[0].choices[0].condition = { flag: "ledger", is: "true" };
    if (kind === "shape")
      f.nodes[0].choices[0].condition = {
        all: [],
        not: { flag: "ledger", is: true },
      };
    if (kind === "prototype")
      f.stats = JSON.parse('{"__proto__":{"min":0,"max":1,"initial":0}}');
    if (kind === "speaker") f.nodes[0].speaker = "missing";
    expect(() => validateEpisode(f)).toThrow();
  });
  it("detects reachable conditional dead ends and exhausted proof budgets", () => {
    const f: any = fixture();
    f.nodes[0].choices = f.nodes[0].choices.slice(1);
    f.nodes[1].choices = f.nodes[1].choices.slice(0, 1);
    const e = validateEpisode(f);
    expect(() => explore(e, "historical")).toThrow(/dead end/);
    expect(() =>
      explore(validateEpisode(fixture()), "historical", {
        maxStates: 1,
        maxTransitions: 10,
      }),
    ).toThrow(/limit/);
  });
  it("rejects deeply nested conditions and choices on ending nodes", () => {
    const f: any = fixture();
    let c: any = { flag: "ledger", is: true };
    for (let i = 0; i < 20; i++) c = { not: c };
    f.nodes[0].choices[0].condition = c;
    expect(() => validateEpisode(f)).toThrow();
    const g: any = fixture();
    g.nodes[2].choices = [];
    expect(() => validateEpisode(g)).toThrow();
  });
});
it("rejects ending-free loops and reachable trap cycles", () => {
  const f: any = fixture();
  f.nodes = [
    {
      id: "arrival",
      speaker: "attendant",
      text: "Loop",
      choices: [
        {
          id: "again",
          text: "Again",
          aliases: ["again"],
          memory: "You chose to remain here.",
          targetNodeId: "arrival",
        },
      ],
    },
  ];
  expect(() => explore(validateEpisode(f), "drama")).toThrow(/ending/);
  const g: any = fixture();
  g.nodes.push({
    id: "trap",
    speaker: "attendant",
    text: "Trap",
    choices: [
      {
        id: "loop",
        text: "Again",
        aliases: ["again"],
        memory: "You remain trapped.",
        targetNodeId: "trap",
      },
    ],
  });
  g.nodes[0].choices.push({
    id: "enter-trap",
    text: "Enter",
    aliases: ["enter"],
    memory: "You entered the trap.",
    targetNodeId: "trap",
  });
  expect(() => explore(validateEpisode(g), "drama")).toThrow(/ending/);
});
