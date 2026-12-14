import express from "express";
import type { ErrorRequestHandler } from "express";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Episode, Route } from "../../../packages/shared/src/types.js";
import { SessionStore, ApiError } from "./store.js";
const invalid = (): never => {
  throw new ApiError(
    400,
    "invalid_request",
    "The request is malformed or has unsupported fields.",
  );
};
const body = (value: unknown, allowed: string[]) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid();
  const v = value as Record<string, unknown>;
  if (Object.keys(v).some((k) => !allowed.includes(k))) invalid();
  return v;
};
const string = (v: unknown, max: number) => {
  if (typeof v !== "string" || !v.trim() || v.length > max) invalid();
  return v as string;
};
/**
 * Creates the Express API for authored episodes and persistent conversations.
 * Session actions are validated here before the store applies them.
 */
export function createApp(store: SessionStore, episodes: Episode[]) {
  const app = express();
  const chapterCatalogue = episodes
    .filter((episode) => !episode.internal)
    .sort(
      (left, right) =>
        (left.sequence ?? Number.MAX_SAFE_INTEGER) -
          (right.sequence ?? Number.MAX_SAFE_INTEGER) ||
        (left.title < right.title ? -1 : left.title > right.title ? 1 : 0),
    );
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/episodes", (_req, res) =>
    res.json(
      chapterCatalogue.map((e) => ({
        id: e.id,
        title: e.title,
        routes: ["historical", "drama"],
        ...(e.historicalContext
          ? { historicalContext: e.historicalContext }
          : {}),
      })),
    ),
  );
  app.post("/api/sessions", (req, res) => {
    const v = body(req.body, ["episodeId", "route"]);
    const id = string(v.episodeId, 64);
    if (v.route !== "historical" && v.route !== "drama") invalid();
    const e = episodes.find((x) => x.id === id);
    if (!e) throw new ApiError(404, "episode_not_found", "Episode not found.");
    res.status(201).json(store.create(e, v.route as Route));
  });
  app.get("/api/sessions/:id", (req, res) =>
    res.json(store.get(req.params.id, episodes)),
  );
  app.delete("/api/sessions/:id", (req, res) => {
    store.delete(req.params.id);
    // DELETE is deliberately idempotent so a retry can clear a local save even
    // if the previous response was lost after the database commit.
    res.json({ deleted: true });
  });
  app.post("/api/sessions/:id/turns", (req, res) => {
    const v = body(req.body, [
      "text",
      "choiceId",
      "expectedRevision",
      "requestId",
    ]);
    if (
      (v.text === undefined) === (v.choiceId === undefined) ||
      !Number.isSafeInteger(v.expectedRevision) ||
      (v.expectedRevision as number) < 0
    )
      invalid();
    const command = {
      requestId: string(v.requestId, 128),
      expectedRevision: v.expectedRevision as number,
      ...(v.text !== undefined
        ? { text: string(v.text, 240) }
        : { choiceId: string(v.choiceId, 64) }),
    };
    const { state: _state, ...response } = store.applyTurn(
      req.params.id,
      episodes,
      command,
    );
    res.json(response);
  });
  const gameBuild = resolve("apps/web/dist");
  if (existsSync(gameBuild)) {
    app.use(express.static(gameBuild, { index: false }));
    app.get("/", (_req, res, next) => {
      const entry = resolve(gameBuild, "index.html");
      if (existsSync(entry)) res.sendFile(entry);
      else next();
    });
  }
  app.use((_req, _res, next) =>
    next(new ApiError(404, "not_found", "Not found.")),
  );
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof ApiError) {
      res
        .status(err.status)
        .json({ error: { code: err.code, message: err.message } });
      return;
    }
    if (err.type === "entity.too.large") {
      res.status(413).json({
        error: {
          code: "body_too_large",
          message: "The request is too large.",
        },
      });
      return;
    }
    if (err.type === "entity.parse.failed") {
      res.status(400).json({
        error: {
          code: "invalid_json",
          message: "The request must contain valid JSON.",
        },
      });
      return;
    }
    res.status(500).json({
      error: {
        code: "internal_error",
        message: "The request could not be completed.",
      },
    });
  };
  app.use(errorHandler);
  return app;
}
