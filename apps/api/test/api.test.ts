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
