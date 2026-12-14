import { it, expect } from "vitest";
import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { SessionStore } from "../src/store.js";
import { validateEpisode } from "../../../packages/shared/src/engine.js";
import { fixture } from "../../../packages/shared/test/fixture.js";
const setup = () => {
  const e = validateEpisode(fixture());
  const store = new SessionStore(":memory:");
  return { store, app: createApp(store, [e]) };
};
it("returns authored historical context and citations with the episode list", async () => {
  const episode = validateEpisode(fixture());
  episode.historicalContext = {
    summary: "The warning plaque is recorded in the Annals.",
    dramatization: "The meeting and dialogue in this episode are invented.",
    contentNote: "This episode discusses a difficult historical event.",
    sources: [
      {
        title: "Annals of King Yeonsangun",
        publisher: "National Institute of Korean History",
        url: "https://sillok.history.go.kr/id/kja_11003013_008",
        supports: "The recorded warning plaque for palace eunuchs.",
      },
    ],
  };
  const store = new SessionStore(":memory:");
  try {
    const response = await request(createApp(store, [episode])).get(
      "/api/episodes",
    );
    expect(response.status).toBe(200);
    expect(response.body[0].historicalContext).toEqual(
      episode.historicalContext,
    );
  } finally {
    store.close();
  }
});
it("keeps internal test episodes out of the player-facing chapter catalogue", async () => {
  const internal = validateEpisode({
    ...fixture(),
    internal: true,
    sequence: 0,
  });
  const laterEpisode = validateEpisode({
    ...fixture(),
    id: "later",
    sequence: 2,
  });
  const earlierEpisode = validateEpisode({
    ...fixture(),
    id: "earlier",
    sequence: 1,
  });
  const store = new SessionStore(":memory:");
  try {
    const response = await request(
      createApp(store, [internal, laterEpisode, earlierEpisode]),
    ).get("/api/episodes");
    expect(response.status).toBe(200);
    expect(response.body.map((episode: { id: string }) => episode.id)).toEqual([
      "earlier",
      "later",
    ]);
  } finally {
    store.close();
  }
});
it("creates a session and applies a replay-safe choice; refuses conflicts and route overrides", async () => {
  const { store, app } = setup();
  try {
    const created = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "historical" });
    expect(created.status).toBe(201);
    const id = created.body.id;
    const command = {
      choiceId: "take",
      expectedRevision: 0,
      requestId: "request-1",
    };
    const first = await request(app)
      .post(`/api/sessions/${id}/turns`)
      .send(command);
    expect(first.status).toBe(200);
    expect(first.body).not.toHaveProperty("state");
    expect(first.body.scene.stats.favour).toBe(10);
    const replay = await request(app)
      .post(`/api/sessions/${id}/turns`)
      .send(command);
    expect(replay.body).toEqual(first.body);
    expect(
      (
        await request(app)
          .post(`/api/sessions/${id}/turns`)
          .send({ ...command, choiceId: "leave" })
      ).status,
    ).toBe(409);
    expect(
      (
        await request(app)
          .post(`/api/sessions/${id}/turns`)
          .send({ ...command, requestId: "request-2" })
      ).status,
    ).toBe(409);
    expect(
      (
        await request(app)
          .post(`/api/sessions/${id}/turns`)
          .send({ ...command, route: "drama" })
      ).status,
    ).toBe(400);
  } finally {
    store.close();
  }
});
it("help and unknown text do not advance story; invalid inputs fail clearly", async () => {
  const { store, app } = setup();
  try {
    const {
      body: { id },
    } = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "drama" });
    for (const text of ["who am i", "unknown request"]) {
      const r = await request(app)
        .post(`/api/sessions/${id}/turns`)
        .send({ text, expectedRevision: 0, requestId: text });
      expect(r.status).toBe(200);
      expect(r.body.scene.revision).toBe(0);
    }
    expect(
      (
        await request(app)
          .post(`/api/sessions/${id}/turns`)
          .send({
            text: "a".repeat(1001),
            requestId: "large",
            expectedRevision: 0,
          })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app).post(`/api/sessions/${id}/turns`).send({
          text: "take",
          choiceId: "take",
          requestId: "both",
          expectedRevision: 0,
        })
      ).status,
    ).toBe(400);
    expect((await request(app).get("/api/sessions/missing")).status).toBe(404);
    expect(
      (
        await request(app)
          .post("/api/sessions")
          .set("Content-Type", "application/json")
          .send("{broken")
      ).status,
    ).toBe(400);
  } finally {
    store.close();
  }
});
it("persists state and exact replay through restart and detects changed content", async () => {
  const folder = mkdtempSync(join(tmpdir(), "joseon-api-"));
  const db = join(folder, "sessions.sqlite");
  let store = new SessionStore(db);
  try {
    const episode = validateEpisode(fixture());
    let app = createApp(store, [episode]);
    const created = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "drama" });
    const id = created.body.id;
    const command = { choiceId: "take", requestId: "r1", expectedRevision: 0 };
    const first = await request(app)
      .post(`/api/sessions/${id}/turns`)
      .send(command);
    store.close();
    store = new SessionStore(db);
    app = createApp(store, [episode]);
    expect(
      (await request(app).get(`/api/sessions/${id}`)).body.scene.nodeId,
    ).toBe("audience");
    expect(
      (await request(app).post(`/api/sessions/${id}/turns`).send(command)).body,
    ).toEqual(first.body);
    episode.nodes[0]!.text = "Updated content";
    app = createApp(store, [episode]);
    expect((await request(app).get(`/api/sessions/${id}`)).status).toBe(409);
  } finally {
    store.close();
    rmSync(folder, { recursive: true });
  }
});
it("deletes a session and its replay receipts atomically with an idempotent API action", async () => {
  const { store, app } = setup();
  try {
    const created = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "historical" });
    const id = created.body.id;
    const command = {
      choiceId: "take",
      expectedRevision: 0,
      requestId: "delete-receipt",
    };
    expect(
      (await request(app).post(`/api/sessions/${id}/turns`).send(command))
        .status,
    ).toBe(200);

    expect((await request(app).delete(`/api/sessions/${id}`)).body).toEqual({
      deleted: true,
    });
    expect((await request(app).delete(`/api/sessions/${id}`)).status).toBe(200);
    expect((await request(app).get(`/api/sessions/${id}`)).status).toBe(404);
    expect(
      (await request(app).post(`/api/sessions/${id}/turns`).send(command))
        .status,
    ).toBe(404);
  } finally {
    store.close();
  }
});
it("idempotency is scoped per session and malformed sessions cannot be created", async () => {
  const { store, app } = setup();
  try {
    for (let i = 0; i < 2; i++) {
      const r = await request(app)
        .post("/api/sessions")
        .send({ episodeId: "technical", route: "drama" });
      expect(
        (
          await request(app)
            .post(`/api/sessions/${r.body.id}/turns`)
            .send({ choiceId: "leave", requestId: "same", expectedRevision: 0 })
        ).status,
      ).toBe(200);
    }
    expect(
      (
        await request(app)
          .post("/api/sessions")
          .send({ episodeId: "technical", route: "bad" })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .post("/api/sessions")
          .send({ episodeId: "missing", route: "drama" })
      ).status,
    ).toBe(404);
  } finally {
    store.close();
  }
});
it("returns a finished scene after an ending and treats corrupt saved state as a server error", async () => {
  const { store, app } = setup();
  try {
    const created = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "historical" });
    const id = created.body.id;
    for (const [choiceId, expectedRevision] of [
      ["take", 0],
      ["show", 1],
    ] as const) {
      const response = await request(app)
        .post(`/api/sessions/${id}/turns`)
        .send({ choiceId, expectedRevision, requestId: choiceId });
      expect(response.status).toBe(200);
    }
    const ended = await request(app)
      .post(`/api/sessions/${id}/turns`)
      .send({ text: "anything", expectedRevision: 2, requestId: "after-end" });
    expect(ended.status).toBe(200);
    expect(ended.body.kind).toBe("ended");
    expect(ended.body.scene.ending).toBe("protector");
    expect(ended.body).not.toHaveProperty("state");

    const corrupt = await request(app)
      .post("/api/sessions")
      .send({ episodeId: "technical", route: "historical" });
    const database = (
      store as unknown as { db: import("node:sqlite").DatabaseSync }
    ).db;
    database.prepare("UPDATE sessions SET state=? WHERE id=?").run(
      JSON.stringify({
        route: "historical",
        nodeId: "missing",
        revision: 0,
        stats: { favour: 5 },
        flags: { ledger: false },
      }),
      corrupt.body.id,
    );
    const failed = await request(app)
      .post(`/api/sessions/${corrupt.body.id}/turns`)
      .send({ text: "who am i", expectedRevision: 0, requestId: "corrupt" });
    expect(failed.status).toBe(500);
    expect(failed.body.error.code).toBe("internal_error");
  } finally {
    store.close();
  }
});
