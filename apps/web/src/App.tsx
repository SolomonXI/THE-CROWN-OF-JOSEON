import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type Route = "historical" | "drama";
type Scene = {
  route: Route;
  revision: number;
  nodeId: string;
  speaker: string;
  text: string;
  ending?: string;
  stats: Record<string, number>;
  memories: string[];
  choices: { id: string; text: string }[];
};
type Session = { id: string; scene: Scene };
type Episode = { id: string; title: string; routes: Route[] };
type TurnResult = {
  kind: "help" | "clarification" | "commitment" | "ended";
  reply: string;
  scene: Scene;
};

const SAVE_KEY = "joseon-game-session";
const CHAT_KEY = "joseon-game-chat";
const MESSAGE_LIMIT = 240;
type ChatLine = { speaker: "player" | "character"; name: string; text: string };
const routeNames: Record<Route, string> = {
  historical: "Historical record",
  drama: "Dramatic retelling",
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(
      payload.error?.message ?? "The story could not be reached.",
    );
  }
  return payload as T;
}

function Seal() {
  return (
    <span className="game-seal" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path d="M20 4 24 13 34 9 30 19 38 24 28 27 29 37 20 31 11 37 12 27 2 24 10 19 6 9 16 13 20 4Z" />
        <circle cx="20" cy="21" r="4" />
      </svg>
    </span>
  );
}

function App() {
  const [route, setRoute] = useState<Route>("historical");
  const [episodeId, setEpisodeId] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [showMemory, setShowMemory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paused, setPaused] = useState(false);
  const [hasSave, setHasSave] = useState(false);
  const reducedMotion = useReducedMotion();
  const transcriptEnd = useRef<HTMLDivElement>(null);

  const currentRoute = session?.scene.route ?? route;
  const favour = session?.scene.stats.favour ?? 5;

  const restore = useCallback(async () => {
    const id = localStorage.getItem(SAVE_KEY);
    if (!id) return;
    try {
      const saved = await request<Session>(`/api/sessions/${id}`);
      setSession(saved);
      setRoute(saved.scene.route);
      const savedChat = localStorage.getItem(`${CHAT_KEY}:${id}`);
      if (savedChat) {
        try {
          setChat(JSON.parse(savedChat) as ChatLine[]);
        } catch {
          const firstLine = { speaker: "character" as const, name: saved.scene.speaker, text: saved.scene.text };
          setChat([firstLine]);
        }
      } else {
        setChat([{ speaker: "character", name: saved.scene.speaker, text: saved.scene.text }]);
      }
      setHasSave(true);
    } catch {
      localStorage.removeItem(SAVE_KEY);
      setHasSave(false);
    }
  }, []);

  useEffect(() => {
    transcriptEnd.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "end" });
  }, [chat, busy, reducedMotion]);

  useEffect(() => {
    void restore();
  }, [restore]);

  useEffect(() => {
    void request<Episode[]>("/api/episodes")
      .then((episodes) => {
        const preferred = episodes.find(
          (episode) => episode.id === "first-encounter",
        );
        setEpisodeId(preferred?.id ?? episodes[0]?.id ?? "");
        if (!episodes.length) setError("No story is ready to play yet.");
      })
      .catch((caught) => {
        setError(
          caught instanceof Error
            ? caught.message
            : "The game could not connect to its story.",
        );
      });
  }, []);

  const start = async (newRoute: Route) => {
    setBusy(true);
    setError("");
    setChat([]);
    setShowMemory(false);
    try {
      const created = await request<Session>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({ episodeId, route: newRoute }),
      });
      localStorage.setItem(SAVE_KEY, created.id);
      setSession(created);
      setRoute(newRoute);
      const firstLine: ChatLine = { speaker: "character", name: created.scene.speaker, text: created.scene.text };
      setChat([firstLine]);
      localStorage.setItem(`${CHAT_KEY}:${created.id}`, JSON.stringify([firstLine]));
      setPaused(false);
      setHasSave(true);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The story could not start.",
      );
    } finally {
      setBusy(false);
    }
  };

  const makeTurn = async (
    turn: { text: string },
  ) => {
    if (!session || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await request<TurnResult>(
        `/api/sessions/${session.id}/turns`,
        {
          method: "POST",
          body: JSON.stringify({
            ...turn,
            expectedRevision: session.scene.revision,
            requestId: crypto.randomUUID(),
          }),
        },
      );
      setSession({ id: session.id, scene: result.scene });
      const playerLine: ChatLine = { speaker: "player", name: "You", text: turn.text };
      const replyLine: ChatLine = {
        speaker: "character",
        name: result.kind === "commitment" ? result.scene.speaker : session.scene.speaker,
        text: result.reply,
      };
      setChat((previous) => {
        const next = [...previous, playerLine, replyLine];
        localStorage.setItem(`${CHAT_KEY}:${session.id}`, JSON.stringify(next));
        return next;
      });
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "That action could not be recorded.",
      );
      await restore();
    } finally {
      setBusy(false);
    }
  };

  const submitPhrase = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    if (text.length > MESSAGE_LIMIT) return;
    setMessage("");
    void makeTurn({ text });
  };

  const backToTitle = () => {
    setPaused(false);
    setSession(null);
    localStorage.removeItem(SAVE_KEY);
    if (session) localStorage.removeItem(`${CHAT_KEY}:${session.id}`);
    setHasSave(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className={`game-shell ${session ? "is-playing" : "is-title"}`}>
        <div className="world-scene" aria-hidden="true" />
        <div className="world-shade" aria-hidden="true" />
        {session && !session.scene.ending && (
          <motion.img
            className="matron-sprite"
            src="/assets/kitchen-matron.webp"
            alt=""
            initial={reducedMotion ? false : { opacity: 0, x: 28, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.42, ease: [0.2, 0.75, 0.25, 1] }}
          />
        )}

        <div className="game-hud" aria-label="Game status">
          <div className="chapter-mark">
            <Seal />
            <div>
              <span className="hud-caption">CHAPTER 01</span>
              <strong>
                {session ? "The First Audience" : "A Court Divided"}
              </strong>
            </div>
          </div>
          {session && (
            <div
              className="favour-meter"
              aria-label={`Favour ${favour} out of 10`}
            >
              <span className="hud-caption">FAVOUR</span>
              <div className="favour-track" aria-hidden="true">
                <motion.span
                  animate={{
                    width: `${Math.max(0, Math.min(100, favour * 10))}%`,
                  }}
                  transition={{ duration: reducedMotion ? 0 : 0.42 }}
                />
              </div>
              <strong>{favour.toString().padStart(2, "0")}</strong>
            </div>
          )}
          {session && (
            <button
              className="memory-button"
              type="button"
              aria-label={`Open decision record, ${session.scene.memories.length} decisions`}
              onClick={() => setShowMemory(true)}
            >
              <span aria-hidden="true">▤</span>
              <span>RECORD</span>
              <strong>{String(session.scene.memories.length).padStart(2, "0")}</strong>
            </button>
          )}
          {session && (
            <button
              className="pause-button"
              type="button"
              aria-label={paused ? "Resume game" : "Pause game"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? (
                <span className="play-glyph" />
              ) : (
                <span className="pause-glyph" />
              )}
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!session ? (
            <motion.section
              key="title"
              className="title-screen"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              aria-labelledby="game-title"
            >
              <div className="title-emblem">
                <Seal />
              </div>
              <h1 id="game-title">
                The Crown
                <br />
                of Joseon
              </h1>
              <p className="title-line">
                A story shaped by the choices you make.
              </p>
              <div
                className="route-selection"
                role="group"
                aria-label="Choose a story route"
              >
                <button
                  className={`route-choice ${route === "historical" ? "selected" : ""}`}
                  type="button"
                  onClick={() => setRoute("historical")}
                  aria-pressed={route === "historical"}
                >
                  <span className="route-index">I</span>
                  <span>
                    <strong>Historical record</strong>
                    <small>Follow the documented course of events.</small>
                  </span>
                </button>
                <button
                  className={`route-choice ${route === "drama" ? "selected" : ""}`}
                  type="button"
                  onClick={() => setRoute("drama")}
                  aria-pressed={route === "drama"}
                >
                  <span className="route-index">II</span>
                  <span>
                    <strong>Dramatic retelling</strong>
                    <small>Enter an imagined path through the court.</small>
                  </span>
                </button>
              </div>
              {hasSave && (
                <button
                  className="resume-button"
                  type="button"
                  disabled={busy}
                  onClick={() => void restore()}
                >
                  Resume your saved journey
                </button>
              )}
              <button
                className="begin-button"
                type="button"
                disabled={busy || !episodeId}
                onClick={() => void start(route)}
              >
                <span>
                  {busy
                    ? "Preparing the scene…"
                    : episodeId
                      ? "Begin journey"
                      : "Loading story…"}
                </span>
                <span aria-hidden="true">↗</span>
              </button>
              <p className="route-note">
                {routeNames[route]} · Choices are remembered as you play.
              </p>
              {error && (
                <p className="game-error" role="alert">
                  {error}
                </p>
              )}
            </motion.section>
          ) : (
            <motion.section
              key={`scene-${session.scene.nodeId}-${session.scene.revision}`}
              className={`dialogue-scene ${session.scene.ending ? "is-ending" : ""}`}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              aria-live="polite"
            >
              <div className="speaker-line">
                <Seal />
                <span>COURT CONVERSATION</span>
                <i aria-hidden="true" />
                <small>{routeNames[currentRoute]}</small>
              </div>
              <div className="chat-transcript" role="log" aria-label="Conversation history" aria-live="polite">
                {chat.map((line, index) => (
                  <div className={`chat-line ${line.speaker === "player" ? "from-player" : "from-character"}`} key={`${index}-${line.speaker}`}>
                    <span className="chat-speaker">{line.name}</span>
                    <p>{line.text}</p>
                  </div>
                ))}
                {busy && <p className="typing-indicator" role="status">The court is considering your words…</p>}
                <div ref={transcriptEnd} />
              </div>
              {session.scene.ending ? (
                <div className="ending-actions">
                  <p className="ending-title">This chapter has ended.</p>
                  <button
                    className="game-choice"
                    type="button"
                    onClick={backToTitle}
                  >
                    Return to the title screen
                  </button>
                </div>
              ) : (
                <>
                  <div className="player-input-row">
                    <form className="phrase-form" onSubmit={submitPhrase}>
                      <label className="sr-only" htmlFor="player-phrase">
                        Write your message to {session.scene.speaker}
                      </label>
                      <textarea
                        id="player-phrase"
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                          }
                        }}
                        maxLength={MESSAGE_LIMIT}
                        rows={1}
                        placeholder="Write what you want to say…"
                        autoComplete="off"
                        disabled={busy}
                      />
                      <span className="character-count" aria-live="off">{message.length}/{MESSAGE_LIMIT}</span>
                      <button
                        type="submit"
                        disabled={busy || !message.trim()}
                        aria-label="Send phrase"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M4 12h15M13 5l7 7-7 7" />
                        </svg>
                      </button>
                    </form>
                  </div>
                  {error && (
                    <p className="game-error" role="alert">
                      {error}
                    </p>
                  )}
                </>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {paused && session && (
          <div
            className="pause-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-title"
          >
            <div className="pause-menu">
              <Seal />
              <h2 id="pause-title">The court waits.</h2>
              <button
                className="begin-button"
                type="button"
                onClick={() => setPaused(false)}
              >
                Continue story
              </button>
              <button
                className="pause-link"
                type="button"
                onClick={backToTitle}
              >
                Leave this journey
              </button>
            </div>
          </div>
        )}
        {showMemory && session && (
          <div className="memory-shade" role="dialog" aria-modal="true" aria-labelledby="memory-title">
            <section className="memory-book">
              <div className="memory-book-top"><Seal /><span>THE COURT'S RECORD</span></div>
              <h2 id="memory-title">What they remember</h2>
              <p className="memory-intro">Your past decisions and the impression they left are kept here.</p>
              {session.scene.memories.length ? (
                <ol className="memory-list">
                  {session.scene.memories.map((memory, index) => (
                    <li key={`${index}-${memory}`}><span>{String(index + 1).padStart(2, "0")}</span><p>{memory}</p></li>
                  ))}
                </ol>
              ) : (
                <p className="memory-empty">The court has not yet formed an impression of you.</p>
              )}
              <button className="begin-button" type="button" onClick={() => setShowMemory(false)}>Return to the conversation <span aria-hidden="true">↗</span></button>
            </section>
          </div>
        )}
        <div className="game-version" aria-hidden="true">
          A STORY IN TWO RECORDS
        </div>
      </main>
    </MotionConfig>
  );
}

export { App };
