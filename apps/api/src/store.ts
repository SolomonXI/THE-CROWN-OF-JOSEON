import { DatabaseSync } from "node:sqlite";
import { createHash, randomUUID } from "node:crypto";
import {
  ChoiceUnavailableError,
  initialState,
  view,
  turn,
} from "../../../packages/shared/src/engine.js";
import type {
  Episode,
  Route,
  StoryState,
  TurnResult,
} from "../../../packages/shared/src/types.js";
/** An expected API failure with a safe status and machine-readable code. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
/** One versioned player action; exactly one of text and choiceId is supplied. */
export interface TurnCommand {
  text?: string;
  choiceId?: string;
  expectedRevision: number;
  requestId: string;
}
const hash = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
interface Saved {
  id: string;
  episode: string;
  content_hash: string;
  state: string;
}
/**
 * Persists conversations and idempotency receipts in one SQLite database.
 * A turn and its replay receipt are committed atomically so a retried request
 * cannot apply the same story action twice.
 */
export class SessionStore {
  private db: DatabaseSync;
  /** Opens or creates the database at the supplied local path. */
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(
      "PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,episode TEXT NOT NULL,content_hash TEXT NOT NULL,state TEXT NOT NULL); CREATE TABLE IF NOT EXISTS receipts(session_id TEXT NOT NULL,request_id TEXT NOT NULL,fingerprint TEXT NOT NULL,response TEXT NOT NULL,PRIMARY KEY(session_id,request_id));",
    );
  }
  /** Closes the database connection after the server stops. */
  close() {
    this.db.close();
  }
  /** Starts a saved conversation and returns its first player-facing scene. */
  create(episode: Episode, route: Route) {
    const id = randomUUID();
    const state = initialState(episode, route);
    this.db
      .prepare("INSERT INTO sessions VALUES (?,?,?,?)")
      .run(id, episode.id, hash(episode), JSON.stringify(state));
    return { id, scene: view(episode, state) };
  }
  private load(id: string, episodes: Episode[]) {
    const saved = this.db
      .prepare("SELECT * FROM sessions WHERE id=?")
      .get(id) as unknown as Saved | undefined;
    if (!saved)
      throw new ApiError(404, "session_not_found", "Session not found.");
    const episode = episodes.find((e) => e.id === saved.episode);
    if (!episode || saved.content_hash !== hash(episode))
      throw new ApiError(
        409,
        "content_changed",
        "This story changed. Start a new session; your previous save is retained.",
      );
    return { episode, state: JSON.parse(saved.state) as StoryState };
  }
  /** Loads a conversation, rejecting saves for missing or changed content. */
  get(id: string, episodes: Episode[]) {
    const { episode, state } = this.load(id, episodes);
    return { id, scene: view(episode, state) };
  }
  /** Deletes a saved conversation and its idempotency receipts atomically. */
  delete(id: string) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db.prepare("DELETE FROM receipts WHERE session_id=?").run(id);
      this.db.prepare("DELETE FROM sessions WHERE id=?").run(id);
      this.db.exec("COMMIT");
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }
  /** Applies or replays one turn while protecting against stale or duplicate actions. */
  applyTurn(id: string, episodes: Episode[], command: TurnCommand): TurnResult {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const { episode, state } = this.load(id, episodes);
      const fingerprint = hash({
        text: command.text ?? null,
        choiceId: command.choiceId ?? null,
        expectedRevision: command.expectedRevision,
      });
      const prior = this.db
        .prepare(
          "SELECT fingerprint,response FROM receipts WHERE session_id=? AND request_id=?",
        )
        .get(id, command.requestId) as
        { fingerprint: string; response: string } | undefined;
      if (prior) {
        if (prior.fingerprint !== fingerprint)
          throw new ApiError(
            409,
            "request_conflict",
            "This request ID was already used for a different action.",
          );
        this.db.exec("COMMIT");
        return JSON.parse(prior.response) as TurnResult;
      }
      if (state.revision !== command.expectedRevision)
        throw new ApiError(
          409,
          "stale_revision",
          "The conversation changed. Reload before choosing.",
        );
      let result: TurnResult;
      try {
        result = turn(episode, state, {
          ...(command.text !== undefined
            ? { text: command.text }
            : { choiceId: command.choiceId }),
        });
      } catch (error) {
        if (!(error instanceof ChoiceUnavailableError)) throw error;
        throw new ApiError(
          400,
          "invalid_choice",
          "That choice is not currently available.",
        );
      }
      this.db
        .prepare("UPDATE sessions SET state=? WHERE id=?")
        .run(JSON.stringify(result.state), id);
      this.db
        .prepare("INSERT INTO receipts VALUES (?,?,?,?)")
        .run(id, command.requestId, fingerprint, JSON.stringify(result));
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }
}
