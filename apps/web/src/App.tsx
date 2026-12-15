import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  CSSProperties,
  FormEvent,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { HistoricalContext } from "../../../packages/shared/src/types.js";
import { questionBankPhraseCount } from "../../../packages/shared/src/question-bank.js";

type Route = "historical" | "drama";
type Scene = {
  episodeTitle: string;
  route: Route;
  revision: number;
  nodeId: string;
  speakerId: string;
  speaker: string;
  portrait?: string;
  backgroundImage?: string;
  text: string;
  ending?: string;
  stats: Record<string, number>;
  statDefinitions?: Record<
    string,
    { label: string; description: string; min: number; max: number }
  >;
  memories: string[];
  choices: { id: string; text: string }[];
};
type Session = { id: string; scene: Scene };
type Episode = {
  id: string;
  title: string;
  routes: Route[];
  historicalContext?: HistoricalContext;
};
type TurnResult = {
  kind: "help" | "clarification" | "commitment" | "ended";
  reply: string;
  scene: Scene;
};
type TurnCommand = { text: string };

const SAVE_KEY = "joseon-game-session";
const SAVES_KEY = "joseon-game-chapter-sessions";
const COMPLETED_KEY = "joseon-game-completed-journeys";
const DRAFT_KEY = "joseon-game-draft";
const CHAT_KEY = "joseon-game-chat";
const READING_SCALE_KEY = "joseon-game-reading-scale";
const TITLE_SELECTION_KEY = "joseon-game-title-selection";
const EPISODE_CATALOGUE_KEY = "joseon-game-episode-catalogue";
const CAMPAIGN_BACKUP_FORMAT = "the-crown-of-joseon-campaign";
const CAMPAIGN_BACKUP_VERSION = 1;
const CAMPAIGN_BACKUP_LIMIT = 2 * 1024 * 1024;
const MESSAGE_LIMIT = 240;
type ChatLine = {
  speaker: "player" | "character" | "guide";
  name: string;
  text: string;
};
type ReadingScale = "standard" | "large" | "largest";
type TitleSelection = { episodeId: string; route: Route };
type ChapterProgressFilter =
  "all" | "not-started" | "in-progress" | "completed";
type ChapterProgress = Exclude<ChapterProgressFilter, "all">;
type StoredValue = { value: string | null; available: boolean };
type SavedSessions = Record<string, string>;
type CompletedJourneys = Record<string, boolean>;
type SavedJourney = { episodeTitle: string; route: Route; sessionId: string };
type SavedDraft = { text: string; token: string };
type CampaignBackup = {
  format: typeof CAMPAIGN_BACKUP_FORMAT;
  version: typeof CAMPAIGN_BACKUP_VERSION;
  entries: [string, string][];
};

const saveSlotKey = (chapterTitle: string, route: Route) =>
  `${chapterTitle}::${route}`;

/** Groups chapters by saved routes and endings without treating one ending as full completion. */
function chapterProgress(
  episode: Episode,
  sessions: SavedSessions,
  completions: CompletedJourneys,
): ChapterProgress {
  const routeProgress = episode.routes.map((route) => {
    const slot = saveSlotKey(episode.title, route);
    return {
      saved: Boolean(sessions[slot]),
      completed: completions[slot] === true,
    };
  });
  if (routeProgress.every(({ completed }) => completed)) return "completed";
  if (routeProgress.some(({ saved, completed }) => saved || completed))
    return "in-progress";
  return "not-started";
}

/** Reads browser storage without letting privacy settings interrupt the game. */
function readStoredValue(key: string): StoredValue {
  try {
    return { value: localStorage.getItem(key), available: true };
  } catch {
    return { value: null, available: false };
  }
}

/** Saves browser data when allowed, and reports quota or privacy failures. */
function writeStoredValue(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Reads a supported reading-size preference without trusting browser storage. */
function readReadingScale(): ReadingScale {
  const value = readStoredValue(READING_SCALE_KEY).value;
  return value === "large" || value === "largest" ? value : "standard";
}

/** Restores a valid chapter and route choice from the last title-screen visit. */
function readTitleSelection(): TitleSelection | null {
  const stored = readStoredValue(TITLE_SELECTION_KEY).value;
  if (!stored) return null;
  try {
    const parsed: unknown = JSON.parse(stored);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return null;
    const selection = parsed as Record<string, unknown>;
    if (
      typeof selection.episodeId !== "string" ||
      !selection.episodeId ||
      (selection.route !== "historical" && selection.route !== "drama")
    )
      return null;
    return {
      episodeId: selection.episodeId,
      route: selection.route,
    };
  } catch {
    return null;
  }
}

/** Reads a cached public catalogue for chapter and source browsing without a server. */
function readEpisodeCatalogue(): Episode[] {
  const stored = readStoredValue(EPISODE_CATALOGUE_KEY).value;
  if (!stored || stored.length > 1_000_000) return [];
  try {
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Episode =>
        !!item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        item.id.length > 0 &&
        typeof item.title === "string" &&
        item.title.length > 0 &&
        Array.isArray(item.routes) &&
        item.routes.length > 0 &&
        item.routes.every(
          (route: unknown) => route === "historical" || route === "drama",
        ) &&
        (item.historicalContext === undefined ||
          (!!item.historicalContext &&
            typeof item.historicalContext.summary === "string" &&
            typeof item.historicalContext.dramatization === "string" &&
            Array.isArray(item.historicalContext.sources) &&
            item.historicalContext.sources.every(
              (source: unknown) =>
                isRecord(source) &&
                typeof source.title === "string" &&
                typeof source.publisher === "string" &&
                typeof source.url === "string" &&
                source.url.startsWith("https://") &&
                typeof source.supports === "string",
            ))),
    );
  } catch {
    return [];
  }
}

/** Saves the player's latest chapter and route choice on this device. */
function writeTitleSelection(episodeId: string, route: Route): boolean {
  return writeStoredValue(
    TITLE_SELECTION_KEY,
    JSON.stringify({ episodeId, route } satisfies TitleSelection),
  );
}

/** Offers a native, keyboard-friendly choice of story text size. */
function ReadingSettings({
  value,
  onChange,
  children,
}: {
  value: ReadingScale;
  onChange: (scale: ReadingScale) => void;
  children?: ReactNode;
}) {
  return (
    <details className="reader-preferences">
      <summary>Reading preferences</summary>
      <label className="reader-size-setting">
        Reading text size
        <select
          aria-label="Reading text size"
          value={value}
          onChange={(event) => onChange(event.target.value as ReadingScale)}
        >
          <option value="standard">Standard</option>
          <option value="large">Large</option>
          <option value="largest">Largest</option>
        </select>
      </label>
      <p>Applies to dialogue and the historical note on this device.</p>
      {children}
    </details>
  );
}

/** Removes browser data without allowing a storage policy to break navigation. */
function removeStoredValue(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/** Reads the chapter save index, ignoring malformed entries without losing saves. */
function readSavedSessions(): StoredValue & { sessions: SavedSessions } {
  const stored = readStoredValue(SAVES_KEY);
  if (!stored.value) return { ...stored, sessions: {} };
  try {
    const parsed: unknown = JSON.parse(stored.value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return { ...stored, sessions: {} };
    const sessions = Object.fromEntries(
      Object.entries(parsed).filter(
        ([chapter, id]) => chapter.length > 0 && typeof id === "string",
      ),
    );
    return { ...stored, sessions };
  } catch {
    return { ...stored, sessions: {} };
  }
}

/** Persists one resumable session per chapter while leaving other chapters intact. */
function writeSavedSessions(sessions: SavedSessions): boolean {
  return writeStoredValue(SAVES_KEY, JSON.stringify(sessions));
}

/** Reads local completion markers without trusting malformed browser data. */
function readCompletedJourneys(): CompletedJourneys {
  const stored = readStoredValue(COMPLETED_KEY);
  if (!stored.value) return {};
  try {
    const parsed: unknown = JSON.parse(stored.value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([slot, completed]) => slot.length > 0 && completed === true,
      ),
    );
  } catch {
    return {};
  }
}

function writeCompletedJourneys(journeys: CompletedJourneys): boolean {
  return writeStoredValue(COMPLETED_KEY, JSON.stringify(journeys));
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Accepts only this game's versioned browser keys and their expected shapes. */
function validateCampaignBackup(value: unknown): CampaignBackup | null {
  if (
    !isRecord(value) ||
    value.format !== CAMPAIGN_BACKUP_FORMAT ||
    value.version !== CAMPAIGN_BACKUP_VERSION ||
    !Array.isArray(value.entries)
  )
    return null;

  const entries: [string, string][] = [];
  const seen = new Set<string>();
  for (const entry of value.entries) {
    if (
      !Array.isArray(entry) ||
      entry.length !== 2 ||
      typeof entry[0] !== "string" ||
      typeof entry[1] !== "string" ||
      seen.has(entry[0])
    )
      return null;
    const [key, stored] = entry;
    let parsed: unknown;
    if (key === SAVE_KEY) {
      if (!stored || stored.length > 128) return null;
    } else if (key === SAVES_KEY || key === COMPLETED_KEY) {
      try {
        parsed = JSON.parse(stored);
      } catch {
        return null;
      }
      if (!isRecord(parsed)) return null;
      const valid = Object.entries(parsed).every(([slot, item]) => {
        const route = slot.slice(slot.lastIndexOf("::") + 2);
        if (!slot.includes("::") || !slot.slice(0, -route.length - 2))
          return false;
        if (route !== "historical" && route !== "drama") return false;
        return key === SAVES_KEY
          ? typeof item === "string" && item.length > 0 && item.length <= 128
          : item === true;
      });
      if (!valid) return null;
    } else if (key === TITLE_SELECTION_KEY) {
      try {
        parsed = JSON.parse(stored);
      } catch {
        return null;
      }
      if (
        !isRecord(parsed) ||
        typeof parsed.episodeId !== "string" ||
        !parsed.episodeId ||
        (parsed.route !== "historical" && parsed.route !== "drama")
      )
        return null;
    } else if (key === READING_SCALE_KEY) {
      if (stored !== "standard" && stored !== "large" && stored !== "largest")
        return null;
    } else {
      const keyedData = key.match(
        /^(joseon-game-chat|joseon-game-draft):([\w-]{1,128})$/,
      );
      if (!keyedData) return null;
      try {
        parsed = JSON.parse(stored);
      } catch {
        return null;
      }
      if (keyedData[1] === "joseon-game-chat") {
        if (
          !Array.isArray(parsed) ||
          !parsed.every(
            (line) =>
              isRecord(line) &&
              (line.speaker === "player" ||
                line.speaker === "character" ||
                line.speaker === "guide") &&
              typeof line.name === "string" &&
              typeof line.text === "string",
          )
        )
          return null;
      } else if (
        !isRecord(parsed) ||
        typeof parsed.text !== "string" ||
        parsed.text.length > MESSAGE_LIMIT ||
        typeof parsed.token !== "string" ||
        parsed.token.length === 0
      ) {
        return null;
      }
    }
    seen.add(key);
    entries.push([key, stored]);
  }
  return {
    format: CAMPAIGN_BACKUP_FORMAT,
    version: CAMPAIGN_BACKUP_VERSION,
    entries,
  };
}

/** Captures only game-owned browser keys, leaving other applications untouched. */
function readCampaignBackup(): CampaignBackup | null {
  try {
    const entries: [string, string][] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (
        key &&
        (key === SAVE_KEY ||
          key === SAVES_KEY ||
          key === COMPLETED_KEY ||
          key === TITLE_SELECTION_KEY ||
          key === READING_SCALE_KEY ||
          key.startsWith(`${CHAT_KEY}:`) ||
          key.startsWith(`${DRAFT_KEY}:`))
      ) {
        const stored = localStorage.getItem(key);
        if (stored !== null) entries.push([key, stored]);
      }
    }
    return validateCampaignBackup({
      format: CAMPAIGN_BACKUP_FORMAT,
      version: CAMPAIGN_BACKUP_VERSION,
      entries,
    });
  } catch {
    return null;
  }
}

/** Replaces game-owned browser keys transactionally and rolls back quota failures. */
function applyCampaignBackup(backup: CampaignBackup): boolean {
  const isGameKey = (key: string) =>
    key === SAVE_KEY ||
    key === SAVES_KEY ||
    key === COMPLETED_KEY ||
    key === TITLE_SELECTION_KEY ||
    key === READING_SCALE_KEY ||
    key.startsWith(`${CHAT_KEY}:`) ||
    key.startsWith(`${DRAFT_KEY}:`);
  try {
    const previous = new Map<string, string>();
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key && isGameKey(key)) {
        const stored = localStorage.getItem(key);
        if (stored !== null) previous.set(key, stored);
      }
    }
    try {
      for (const key of previous.keys()) localStorage.removeItem(key);
      for (const [key, stored] of backup.entries)
        localStorage.setItem(key, stored);
      return true;
    } catch {
      for (let index = localStorage.length - 1; index >= 0; index -= 1) {
        const key = localStorage.key(index);
        if (key && isGameKey(key)) localStorage.removeItem(key);
      }
      for (const [key, stored] of previous) localStorage.setItem(key, stored);
      return false;
    }
  } catch {
    return false;
  }
}

function campaignBackupSavedJourneyCount(backup: CampaignBackup): number {
  const serialized = backup.entries.find(([key]) => key === SAVES_KEY)?.[1];
  if (!serialized) return 0;
  try {
    const parsed: unknown = JSON.parse(serialized);
    return isRecord(parsed) ? Object.keys(parsed).length : 0;
  } catch {
    return 0;
  }
}

function readSavedDraft(sessionId: string): StoredValue & {
  draft: SavedDraft | null;
} {
  const stored = readStoredValue(`${DRAFT_KEY}:${sessionId}`);
  if (!stored.value) return { ...stored, draft: null };
  try {
    const parsed: unknown = JSON.parse(stored.value);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof (parsed as SavedDraft).text !== "string" ||
      typeof (parsed as SavedDraft).token !== "string"
    ) {
      return { ...stored, draft: null };
    }
    return { ...stored, draft: parsed as SavedDraft };
  } catch {
    return { ...stored, draft: null };
  }
}

function writeSavedDraft(sessionId: string, draft: SavedDraft): boolean {
  return writeStoredValue(`${DRAFT_KEY}:${sessionId}`, JSON.stringify(draft));
}

/** Recovers a usable transcript when browser storage contains stale or edited data. */
function readSavedChat(sessionId: string, openingLine: ChatLine[]): ChatLine[] {
  const stored = readStoredValue(`${CHAT_KEY}:${sessionId}`);
  if (!stored.value) return openingLine;
  try {
    const parsed: unknown = JSON.parse(stored.value);
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (line): line is ChatLine =>
          !!line &&
          typeof line === "object" &&
          !Array.isArray(line) &&
          ((line as ChatLine).speaker === "player" ||
            (line as ChatLine).speaker === "character" ||
            (line as ChatLine).speaker === "guide") &&
          typeof (line as ChatLine).name === "string" &&
          typeof (line as ChatLine).text === "string",
      )
    ) {
      return parsed;
    }
  } catch {
    // Keep the opening scene available if local transcript data is malformed.
  }
  return openingLine;
}

const storageUnavailableMessage =
  "This browser is blocking local storage. You can keep playing, but this device may not remember your journey if you leave or reload.";
const routeNames: Record<Route, string> = {
  historical: "History-inspired fiction",
  drama: "Dramatic retelling",
};

const markdownText = (value: string) =>
  value.replace(/[\\`*_{}\[\]()#+!|>]/g, "\\$&");

const safeFilePart = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("en-GB")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "journey";

function makeJourneyRecord(
  episodeTitle: string,
  route: Route,
  chat: ChatLine[],
  memories: string[],
  historicalContext?: HistoricalContext,
) {
  const lines = [
    "# The Crown of Joseon",
    "",
    `## ${markdownText(episodeTitle)}`,
    "",
    `Route: ${markdownText(routeNames[route])}`,
    "",
    "## Conversation",
    "",
    ...chat.flatMap((line) => [
      `**${markdownText(line.name)}**`,
      ...line.text.split(/\r?\n/).map((part) => `> ${markdownText(part)}`),
      "",
    ]),
    "## Decisions",
    "",
    ...(memories.length
      ? memories.map((memory) => `- ${markdownText(memory)}`)
      : ["No decisions have been recorded yet."]),
  ];

  if (historicalContext) {
    lines.push("", "## Historical context", "", historicalContext.summary);
    lines.push("", historicalContext.dramatization);
    if (historicalContext.sources.length) {
      lines.push("", "## Sources", "");
      for (const source of historicalContext.sources) {
        lines.push(
          `- [${markdownText(source.title)}](${source.url})`,
          `  - ${markdownText(source.publisher)}. ${markdownText(source.supports)}`,
        );
      }
    }
  }

  return {
    filename: `the-crown-of-joseon-${safeFilePart(episodeTitle)}-${route}.md`,
    markdown: `${lines.join("\n").trimEnd()}\n`,
  };
}

/** Sends a typed JSON request and turns API failures into readable game errors. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new GameRequestError(
      "The game server could not be reached. Check your connection and try again.",
      "network_error",
    );
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new GameRequestError(
      response.ok
        ? "The game returned an unreadable response. Please try again."
        : "The story could not be reached. Please try again.",
      "invalid_response",
      response.status,
    );
  }
  if (!response.ok) {
    const apiError =
      payload && typeof payload === "object"
        ? (payload as { error?: { message?: string; code?: string } }).error
        : undefined;
    throw new GameRequestError(
      apiError?.message ?? "The story could not be reached.",
      apiError?.code,
      response.status,
    );
  }
  if (payload === null || typeof payload !== "object") {
    throw new GameRequestError(
      "The game returned an unreadable response. Please try again.",
      "invalid_response",
      response.status,
    );
  }
  return payload as T;
}

/** Keeps an API error's safe message and status available to the interface. */
class GameRequestError extends Error {
  constructor(
    message: string,
    public code?: string,
    public status?: number,
  ) {
    super(message);
    this.name = "GameRequestError";
  }
}

/** Keeps keyboard focus inside an open game dialog and returns it to its trigger. */
function useModalKeyboard(
  open: boolean,
  dialogRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  close: () => void,
  focusDialog = false,
  focusHeading = false,
) {
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const focusable = () => [
      ...(dialog?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ) ?? []),
    ];
    const initialItems = focusable();
    const heading = focusHeading
      ? dialog?.querySelector<HTMLElement>("h1, h2, h3")
      : null;
    const initialFocus =
      heading ?? (focusDialog ? dialog : (initialItems[0] ?? dialog));
    initialFocus?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const focusEscaped = !dialog?.contains(document.activeElement);
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialog ||
          document.activeElement === initialFocus ||
          focusEscaped)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          document.activeElement === dialog ||
          document.activeElement === initialFocus ||
          focusEscaped)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (triggerRef.current?.isConnected) triggerRef.current.focus();
      else previousFocus?.focus();
    };
  }, [close, dialogRef, focusDialog, focusHeading, open, triggerRef]);
}

/** Renders the decorative, screen-reader-hidden game mark. */
function Seal() {
  return (
    <span className="game-seal" aria-hidden="true">
      <svg viewBox="0 0 40 40" fill="none">
        <path className="seal-face" d="M8 4h24l4 4v24l-4 4H8l-4-4V8l4-4Z" />
        <path className="seal-frame" d="M11 10h18v20H11zM14 14h12v12H14z" />
        <path className="seal-mark" d="M16 17h8M16 20h5M16 23h8" />
      </svg>
    </span>
  );
}

function keepLatestChatLineVisible(transcript: HTMLDivElement) {
  const chatLines = transcript.querySelectorAll<HTMLElement>(".chat-line");
  const latestLine = chatLines.item(chatLines.length - 1);
  if (!latestLine) return;

  const transcriptBounds = transcript.getBoundingClientRect();
  const lineBounds = latestLine.getBoundingClientRect();
  if (lineBounds.bottom > transcriptBounds.bottom) {
    transcript.scrollTop += lineBounds.bottom - transcriptBounds.bottom;
  } else if (lineBounds.top < transcriptBounds.top) {
    transcript.scrollTop -= transcriptBounds.top - lineBounds.top;
  }
}

function scrollTranscriptToLatest(transcript: HTMLDivElement) {
  transcript.scrollTop = transcript.scrollHeight;
}

function alignLatestChatLineToTop(transcript: HTMLDivElement) {
  const chatLines = transcript.querySelectorAll<HTMLElement>(".chat-line");
  const latestLine = chatLines.item(chatLines.length - 1);
  if (!latestLine) return;
  transcript.scrollTop +=
    latestLine.getBoundingClientRect().top -
    transcript.getBoundingClientRect().top;
}

function isLatestChatLineVisible(transcript: HTMLDivElement) {
  const chatLines = transcript.querySelectorAll<HTMLElement>(".chat-line");
  const latestLine = chatLines.item(chatLines.length - 1);
  if (!latestLine) return false;
  const transcriptBounds = transcript.getBoundingClientRect();
  const latestBounds = latestLine.getBoundingClientRect();
  return (
    latestBounds.top >= transcriptBounds.top - 1 &&
    latestBounds.bottom <= transcriptBounds.bottom + 1
  );
}

/** Renders the responsive story game and coordinates its saved conversation state. */
function App() {
  const [route, setRoute] = useState<Route>("historical");
  const [episodeId, setEpisodeId] = useState("");
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [handoffBackground, setHandoffBackground] = useState<string | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [showMemory, setShowMemory] = useState(false);
  const [showHistoricalSources, setShowHistoricalSources] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [storageWarning, setStorageWarning] = useState("");
  const [paused, setPaused] = useState(false);
  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === "undefined" || navigator.onLine,
  );
  const [pageVisible, setPageVisible] = useState(
    () =>
      typeof document === "undefined" || document.visibilityState === "visible",
  );
  const [savedSessions, setSavedSessions] = useState<SavedSessions>(
    () => readSavedSessions().sessions,
  );
  const [chapterSearch, setChapterSearch] = useState("");
  const [chapterProgressFilter, setChapterProgressFilter] =
    useState<ChapterProgressFilter>("all");
  const [completedJourneys, setCompletedJourneys] = useState<CompletedJourneys>(
    () => readCompletedJourneys(),
  );
  const [readingScale, setReadingScale] =
    useState<ReadingScale>(readReadingScale);
  const [showLatestTranscript, setShowLatestTranscript] = useState(false);
  const [saveOutdated, setSaveOutdated] = useState(false);
  const [checkingSave, setCheckingSave] = useState(true);
  const [loadingEpisodes, setLoadingEpisodes] = useState(true);
  const [catalogueIsCached, setCatalogueIsCached] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmReplaceSave, setConfirmReplaceSave] = useState(false);
  const [replaceSaveError, setReplaceSaveError] = useState("");
  const [deleteSaveTarget, setDeleteSaveTarget] = useState<SavedJourney | null>(
    null,
  );
  const [deleteSaveError, setDeleteSaveError] = useState("");
  const [pendingCampaignBackup, setPendingCampaignBackup] =
    useState<CampaignBackup | null>(null);
  const [backupStatus, setBackupStatus] = useState("");
  const [backupError, setBackupError] = useState("");
  const reducedMotion = useReducedMotion();
  const transcriptContainer = useRef<HTMLDivElement>(null);
  const previousScene = useRef<Scene | null>(null);

  useEffect(() => {
    const syncSavedCampaign = (event: StorageEvent) => {
      if (event.key === null || event.key === SAVES_KEY)
        setSavedSessions(readSavedSessions().sessions);
      if (event.key === null || event.key === COMPLETED_KEY)
        setCompletedJourneys(readCompletedJourneys());
      if (event.key === null || event.key === READING_SCALE_KEY) {
        const value =
          event.key === null
            ? readStoredValue(READING_SCALE_KEY).value
            : event.newValue;
        setReadingScale(
          value === "large" || value === "largest" ? value : "standard",
        );
      }
      if (
        (event.key === null || event.key === TITLE_SELECTION_KEY) &&
        !session
      ) {
        const selection = readTitleSelection();
        const selectedEpisode = episodes.find(
          (episode) => episode.id === selection?.episodeId,
        );
        if (selection && selectedEpisode?.routes.includes(selection.route)) {
          setEpisodeId(selection.episodeId);
          setRoute(selection.route);
        }
      }
    };
    window.addEventListener("storage", syncSavedCampaign);
    return () => window.removeEventListener("storage", syncSavedCampaign);
  }, [episodes, session]);

  const chooseReadingScale = (scale: ReadingScale) => {
    setReadingScale(scale);
    if (!writeStoredValue(READING_SCALE_KEY, scale))
      setStorageWarning(storageUnavailableMessage);
  };
  const pendingTurn = useRef<{
    sessionId: string;
    expectedRevision: number;
    actionKey: string;
    requestId: string;
  } | null>(null);
  const transcriptWasAtBottom = useRef(true);
  const transcriptResizing = useRef(false);
  const memoryDialog = useRef<HTMLDivElement>(null);
  const helpDialog = useRef<HTMLDivElement>(null);
  const historicalSourcesDialog = useRef<HTMLDivElement>(null);
  const pauseDialog = useRef<HTMLDivElement>(null);
  const replaceSaveDialog = useRef<HTMLDivElement>(null);
  const replaceSaveDialogOpen = useRef(false);
  const deleteSaveDialog = useRef<HTMLDivElement>(null);
  const deleteSaveTrigger = useRef<HTMLButtonElement | null>(null);
  const campaignBackupDialog = useRef<HTMLDivElement>(null);
  const campaignBackupTrigger = useRef<HTMLButtonElement>(null);
  const campaignBackupInput = useRef<HTMLInputElement>(null);
  const phraseInput = useRef<HTMLTextAreaElement>(null);
  const focusComposerAfterRestore = useRef(false);
  const memoryTrigger = useRef<HTMLButtonElement>(null);
  const helpTrigger = useRef<HTMLButtonElement>(null);
  const historicalSourcesTrigger = useRef<HTMLButtonElement>(null);
  const restoreHistoricalSourcesFocus = useRef(false);
  const pauseTrigger = useRef<HTMLButtonElement>(null);
  const beginTrigger = useRef<HTMLButtonElement>(null);
  const revealBeginAfterChapterSelect = useRef(false);

  useEffect(() => {
    const syncPageVisibility = () =>
      setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", syncPageVisibility);
    syncPageVisibility();
    return () =>
      document.removeEventListener("visibilitychange", syncPageVisibility);
  }, []);

  useEffect(() => {
    const markOnline = () => setIsOnline(true);
    const markOffline = () => setIsOnline(false);
    window.addEventListener("online", markOnline);
    window.addEventListener("offline", markOffline);
    return () => {
      window.removeEventListener("online", markOnline);
      window.removeEventListener("offline", markOffline);
    };
  }, []);

  const currentRoute = session?.scene.route ?? route;
  const canReachGameServer = isOnline && !catalogueIsCached;
  const currentEpisode = episodes.find((episode) =>
    session
      ? episode.title === session.scene.episodeTitle
      : episode.id === episodeId,
  );
  const selectedSavedSession = currentEpisode
    ? savedSessions[saveSlotKey(currentEpisode.title, route)]
    : undefined;
  const activeSessionId = readStoredValue(SAVE_KEY).value;
  const legacySavedSession =
    activeSessionId && !Object.values(savedSessions).includes(activeSessionId)
      ? activeSessionId
      : undefined;
  const selectedSaveId = selectedSavedSession ?? legacySavedSession;
  const historicalContext = currentEpisode?.historicalContext;
  const currentChapterIndex = currentEpisode
    ? episodes.findIndex((episode) => episode.id === currentEpisode.id)
    : -1;
  const nextChapter =
    currentChapterIndex >= 0 ? episodes[currentChapterIndex + 1] : undefined;
  const totalJourneys = episodes.reduce(
    (total, episode) => total + episode.routes.length,
    0,
  );
  const matchingEpisodes = episodes.flatMap((episode, index) => {
    const query = chapterSearch.trim().toLocaleLowerCase("en-GB");
    const sources = episode.historicalContext?.sources ?? [];
    const searchableText = [
      episode.title,
      episode.historicalContext?.summary ?? "",
      episode.historicalContext?.dramatization ?? "",
      episode.historicalContext?.contentNote ?? "",
      ...sources.flatMap((source) => [
        source.title,
        source.publisher,
        source.supports,
      ]),
    ]
      .join(" ")
      .toLocaleLowerCase("en-GB");
    const matchesSearch = !query || searchableText.includes(query);
    const matchesProgress =
      chapterProgressFilter === "all" ||
      chapterProgress(episode, savedSessions, completedJourneys) ===
        chapterProgressFilter;
    return matchesSearch && matchesProgress ? [{ episode, index }] : [];
  });
  const selectedChapterMatchesFilters = matchingEpisodes.some(
    ({ episode }) => episode.id === episodeId,
  );
  const completedJourneyCount = episodes.reduce(
    (total, episode) =>
      total +
      episode.routes.filter(
        (episodeRoute) =>
          completedJourneys[saveSlotKey(episode.title, episodeRoute)] === true,
      ).length,
    0,
  );

  useLayoutEffect(() => {
    const currentScene = session?.scene ?? null;
    const priorScene = previousScene.current;
    const changesBackground =
      priorScene?.backgroundImage &&
      currentScene?.backgroundImage &&
      priorScene.backgroundImage !== currentScene.backgroundImage;

    setHandoffBackground(
      changesBackground ? (priorScene?.backgroundImage ?? null) : null,
    );

    previousScene.current = currentScene;
  }, [session]);

  const closeMemory = useCallback(() => setShowMemory(false), []);
  const closeHelp = useCallback(() => setShowHelp(false), []);
  const closeHistoricalSources = useCallback(() => {
    restoreHistoricalSourcesFocus.current = true;
    setShowHistoricalSources(false);
  }, []);
  const closePause = useCallback(() => {
    setPaused(false);
    setConfirmLeave(false);
  }, []);
  const closeReplaceSave = useCallback(() => {
    replaceSaveDialogOpen.current = false;
    setConfirmReplaceSave(false);
    setReplaceSaveError("");
  }, []);
  const closeDeleteSave = useCallback(() => setDeleteSaveTarget(null), []);
  const closeCampaignBackup = useCallback(() => {
    setPendingCampaignBackup(null);
    setBackupError("");
  }, []);
  useModalKeyboard(showMemory, memoryDialog, memoryTrigger, closeMemory);
  useModalKeyboard(showHelp, helpDialog, helpTrigger, closeHelp, true, true);
  useModalKeyboard(
    paused && !showHistoricalSources,
    pauseDialog,
    pauseTrigger,
    closePause,
  );
  useModalKeyboard(
    showHistoricalSources,
    historicalSourcesDialog,
    historicalSourcesTrigger,
    closeHistoricalSources,
    true,
  );
  useEffect(() => {
    if (showHistoricalSources || !restoreHistoricalSourcesFocus.current) return;
    restoreHistoricalSourcesFocus.current = false;
    historicalSourcesTrigger.current?.focus();
  }, [showHistoricalSources]);
  useModalKeyboard(
    confirmReplaceSave,
    replaceSaveDialog,
    beginTrigger,
    closeReplaceSave,
  );
  useModalKeyboard(
    deleteSaveTarget !== null,
    deleteSaveDialog,
    deleteSaveTrigger,
    closeDeleteSave,
  );
  useModalKeyboard(
    pendingCampaignBackup !== null,
    campaignBackupDialog,
    campaignBackupTrigger,
    closeCampaignBackup,
  );

  const restore = useCallback(
    async (
      options: { focusComposer?: boolean; sessionId?: string } = {},
    ): Promise<boolean> => {
      const storedId = options.sessionId
        ? { value: options.sessionId, available: true }
        : readStoredValue(SAVE_KEY);
      const storedSlots = readSavedSessions();
      if (!storedId.available || !storedSlots.available)
        setStorageWarning(storageUnavailableMessage);
      if (!storedId.value) {
        setCheckingSave(false);
        return false;
      }
      const id = storedId.value;
      try {
        const saved = await request<Session>(`/api/sessions/${id}`);
        const chapterSaves = {
          ...storedSlots.sessions,
          [saveSlotKey(saved.scene.episodeTitle, saved.scene.route)]: id,
        };
        setSavedSessions(chapterSaves);
        if (!writeSavedSessions(chapterSaves))
          setStorageWarning(storageUnavailableMessage);
        const slot = saveSlotKey(saved.scene.episodeTitle, saved.scene.route);
        const completions = { ...readCompletedJourneys() };
        if (saved.scene.ending) completions[slot] = true;
        else delete completions[slot];
        setCompletedJourneys(completions);
        if (!writeCompletedJourneys(completions))
          setStorageWarning(storageUnavailableMessage);
        writeStoredValue(SAVE_KEY, id);
        focusComposerAfterRestore.current = options.focusComposer === true;
        setSession(saved);
        setRoute(saved.scene.route);
        const storedDraft = readSavedDraft(id);
        if (!storedDraft.available)
          setStorageWarning(storageUnavailableMessage);
        setMessage(storedDraft.draft?.text ?? "");
        const storedChat = readStoredValue(`${CHAT_KEY}:${id}`);
        if (!storedChat.available) setStorageWarning(storageUnavailableMessage);
        transcriptWasAtBottom.current = true;
        setShowLatestTranscript(false);
        setChat(
          readSavedChat(id, [
            {
              speaker: "character",
              name: saved.scene.speaker,
              text: saved.scene.text,
            },
          ]),
        );
        setSaveOutdated(false);
        setError("");
        setCheckingSave(false);
        replaceSaveDialogOpen.current = false;
        setConfirmReplaceSave(false);
        setReplaceSaveError("");
        return true;
      } catch (caught) {
        let restoreMessage = "";
        if (
          caught instanceof GameRequestError &&
          caught.code === "session_not_found"
        ) {
          const removedSlots = Object.entries(storedSlots.sessions)
            .filter(([, savedId]) => savedId === id)
            .map(([slot]) => slot);
          const remainingSlots = Object.fromEntries(
            Object.entries(storedSlots.sessions).filter(
              ([, savedId]) => savedId !== id,
            ),
          );
          setSavedSessions(remainingSlots);
          if (!writeSavedSessions(remainingSlots))
            setStorageWarning(storageUnavailableMessage);
          const remainingCompletions = { ...readCompletedJourneys() };
          for (const slot of removedSlots) delete remainingCompletions[slot];
          setCompletedJourneys(remainingCompletions);
          const completionsSaved = writeCompletedJourneys(remainingCompletions);
          if (!completionsSaved) setStorageWarning(storageUnavailableMessage);
          const activeId = readStoredValue(SAVE_KEY);
          const activePointerRemoved =
            activeId.value !== id || removeStoredValue(SAVE_KEY);
          const draftRemoved = removeStoredValue(`${DRAFT_KEY}:${id}`);
          if (!activePointerRemoved || !draftRemoved)
            setStorageWarning(storageUnavailableMessage);
          setSaveOutdated(false);
          restoreMessage =
            "This saved journey is no longer available. You can begin a new one.";
        } else if (
          caught instanceof GameRequestError &&
          caught.code === "content_changed"
        ) {
          setSaveOutdated(true);
          restoreMessage = caught.message;
        } else {
          restoreMessage =
            "Your saved journey could not be reached. It is still stored on this device; try again when the connection is available.";
        }
        setError(restoreMessage);
        if (replaceSaveDialogOpen.current) setReplaceSaveError(restoreMessage);
        setCheckingSave(false);
        return false;
      }
    },
    [],
  );

  const setPhraseInput = useCallback((input: HTMLTextAreaElement | null) => {
    phraseInput.current = input;
    if (input && focusComposerAfterRestore.current) {
      focusComposerAfterRestore.current = false;
      input.focus();
    }
  }, []);

  const jumpToLatestTranscript = () => {
    const transcript = transcriptContainer.current;
    if (!transcript) return;
    if (session?.scene.ending) alignLatestChatLineToTop(transcript);
    else scrollTranscriptToLatest(transcript);
    transcriptWasAtBottom.current = true;
    setShowLatestTranscript(false);
  };

  const alignTranscriptAfterSceneEnter = () => {
    if (!transcriptWasAtBottom.current) return;
    const transcript = transcriptContainer.current;
    if (!transcript) return;
    if (session?.scene.ending) alignLatestChatLineToTop(transcript);
    else scrollTranscriptToLatest(transcript);
  };

  useEffect(() => {
    if (!transcriptWasAtBottom.current) return;
    const transcript = transcriptContainer.current;
    if (!transcript) return;
    if (session?.scene.ending) alignLatestChatLineToTop(transcript);
    else scrollTranscriptToLatest(transcript);
  }, [chat, busy, reducedMotion, readingScale, session?.scene.ending]);

  useEffect(() => {
    const keepLatestReplyVisible = () => {
      if (!transcriptContainer.current) return;
      const shouldFollow = transcriptWasAtBottom.current;
      transcriptResizing.current = true;
      requestAnimationFrame(() => {
        if (shouldFollow) {
          const transcript = transcriptContainer.current;
          if (transcript) {
            if (session?.scene.ending) alignLatestChatLineToTop(transcript);
            else keepLatestChatLineVisible(transcript);
          }
        }
        requestAnimationFrame(() => {
          transcriptResizing.current = false;
        });
      });
    };
    window.addEventListener("resize", keepLatestReplyVisible);
    return () => window.removeEventListener("resize", keepLatestReplyVisible);
  }, [session?.id, session?.scene.ending]);

  useEffect(() => {
    void restore();
  }, [restore]);

  const loadEpisodes = useCallback(async () => {
    setLoadingEpisodes(true);
    setError("");
    try {
      const availableEpisodes = await request<Episode[]>("/api/episodes");
      if (!Array.isArray(availableEpisodes) || availableEpisodes.length === 0)
        throw new Error("No story is ready to play yet.");
      setCatalogueIsCached(false);
      if (
        !writeStoredValue(
          EPISODE_CATALOGUE_KEY,
          JSON.stringify(availableEpisodes),
        )
      )
        setStorageWarning(storageUnavailableMessage);
      const preferred = availableEpisodes.find(
        (episode) => episode.id === "first-encounter",
      );
      const savedSelection = readTitleSelection();
      const restoredEpisode = availableEpisodes.find(
        (episode) => episode.id === savedSelection?.episodeId,
      );
      const selectedEpisode =
        restoredEpisode ?? preferred ?? availableEpisodes[0];
      setEpisodes(availableEpisodes);
      setEpisodeId(selectedEpisode?.id ?? "");
      if (
        selectedEpisode &&
        savedSelection &&
        restoredEpisode?.routes.includes(savedSelection.route)
      ) {
        setRoute(savedSelection.route);
      } else {
        setRoute("historical");
        if (selectedEpisode)
          writeTitleSelection(selectedEpisode.id, "historical");
      }
      if (!availableEpisodes.length) setError("No story is ready to play yet.");
    } catch (caught) {
      const cachedEpisodes = readEpisodeCatalogue();
      if (cachedEpisodes.length > 0) {
        const preferred = cachedEpisodes.find(
          (episode) => episode.id === "first-encounter",
        );
        const savedSelection = readTitleSelection();
        const restoredEpisode = cachedEpisodes.find(
          (episode) => episode.id === savedSelection?.episodeId,
        );
        const selectedEpisode =
          restoredEpisode ?? preferred ?? cachedEpisodes[0];
        setEpisodes(cachedEpisodes);
        setEpisodeId(selectedEpisode?.id ?? "");
        if (
          selectedEpisode &&
          savedSelection &&
          restoredEpisode?.routes.includes(savedSelection.route)
        ) {
          setRoute(savedSelection.route);
        } else if (selectedEpisode) {
          setRoute("historical");
          writeTitleSelection(selectedEpisode.id, "historical");
        }
        setCatalogueIsCached(true);
        setError("");
      } else {
        setError(
          caught instanceof Error
            ? caught.message
            : "The game could not connect to its story.",
        );
      }
    } finally {
      setLoadingEpisodes(false);
    }
  }, []);

  const chooseEpisode = (nextEpisodeId: string) => {
    revealBeginAfterChapterSelect.current = true;
    setEpisodeId(nextEpisodeId);
    setSaveOutdated(false);
    if (!writeTitleSelection(nextEpisodeId, route))
      setStorageWarning(storageUnavailableMessage);
  };

  useLayoutEffect(() => {
    if (!revealBeginAfterChapterSelect.current) return;
    revealBeginAfterChapterSelect.current = false;
    const begin = beginTrigger.current;
    if (!begin) return;
    begin.scrollIntoView({
      block: "center",
      behavior: reducedMotion ? "auto" : "smooth",
    });
    begin.focus({ preventScroll: true });
  }, [episodeId, reducedMotion]);

  const chooseRoute = (nextRoute: Route) => {
    setRoute(nextRoute);
    if (episodeId && !writeTitleSelection(episodeId, nextRoute))
      setStorageWarning(storageUnavailableMessage);
  };

  useEffect(() => {
    void loadEpisodes();
  }, [loadEpisodes]);

  const start = async (newRoute: Route) => {
    transcriptWasAtBottom.current = true;
    setShowLatestTranscript(false);
    focusComposerAfterRestore.current = false;
    setBusy(true);
    setError("");
    setChat([]);
    setShowMemory(false);
    try {
      const previousId = currentEpisode
        ? savedSessions[saveSlotKey(currentEpisode.title, newRoute)]
        : undefined;
      const titleSelectionSaved = writeTitleSelection(episodeId, newRoute);
      const created = await request<Session>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({ episodeId, route: newRoute }),
      });
      if (previousId && previousId !== created.id)
        removeStoredValue(`${CHAT_KEY}:${previousId}`);
      if (previousId && previousId !== created.id)
        removeStoredValue(`${DRAFT_KEY}:${previousId}`);
      const savedSession = writeStoredValue(SAVE_KEY, created.id);
      const chapterSaves = {
        ...readSavedSessions().sessions,
        [saveSlotKey(created.scene.episodeTitle, created.scene.route)]:
          created.id,
      };
      setSavedSessions(chapterSaves);
      const savedIndex = writeSavedSessions(chapterSaves);
      const slot = saveSlotKey(created.scene.episodeTitle, created.scene.route);
      const completions = { ...readCompletedJourneys() };
      delete completions[slot];
      setCompletedJourneys(completions);
      const savedCompletions = writeCompletedJourneys(completions);
      setSession(created);
      setMessage("");
      setRoute(newRoute);
      const firstLine: ChatLine = {
        speaker: "character",
        name: created.scene.speaker,
        text: created.scene.text,
      };
      setChat([firstLine]);
      const savedChat = writeStoredValue(
        `${CHAT_KEY}:${created.id}`,
        JSON.stringify([firstLine]),
      );
      if (
        !savedSession ||
        !savedIndex ||
        !savedChat ||
        !savedCompletions ||
        !titleSelectionSaved
      )
        setStorageWarning(storageUnavailableMessage);
      else setStorageWarning("");
      setPaused(false);
      setSaveOutdated(false);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The story could not start.",
      );
    } finally {
      setBusy(false);
    }
  };

  const makeTurn = async (turn: TurnCommand): Promise<boolean> => {
    if (!session || busy) return false;
    setBusy(true);
    setError("");
    const previousTurn = pendingTurn.current;
    const actionKey = `text:${turn.text}`;
    const requestId =
      previousTurn?.sessionId === session.id &&
      previousTurn.expectedRevision === session.scene.revision &&
      previousTurn.actionKey === actionKey
        ? previousTurn.requestId
        : crypto.randomUUID();
    pendingTurn.current = {
      sessionId: session.id,
      expectedRevision: session.scene.revision,
      actionKey,
      requestId,
    };
    try {
      const result = await request<TurnResult>(
        `/api/sessions/${session.id}/turns`,
        {
          method: "POST",
          body: JSON.stringify({
            text: turn.text,
            expectedRevision: session.scene.revision,
            requestId,
          }),
        },
      );
      pendingTurn.current = null;
      setSession({ id: session.id, scene: result.scene });
      if (result.scene.ending) {
        const slot = saveSlotKey(result.scene.episodeTitle, result.scene.route);
        const completions = { ...readCompletedJourneys(), [slot]: true };
        setCompletedJourneys(completions);
        if (!writeCompletedJourneys(completions))
          setStorageWarning(storageUnavailableMessage);
      }
      const playerLine: ChatLine = {
        speaker: "player",
        name: "You",
        text: turn.text,
      };
      const replyLine: ChatLine = {
        speaker: result.kind === "help" ? "guide" : "character",
        name:
          result.kind === "help"
            ? "Chapter guide"
            : result.kind === "commitment"
              ? result.scene.speaker
              : session.scene.speaker,
        text: result.reply,
      };
      const next = [...chat, playerLine, replyLine];
      setChat(next);
      if (
        !writeStoredValue(`${CHAT_KEY}:${session.id}`, JSON.stringify(next))
      ) {
        setStorageWarning(storageUnavailableMessage);
      }
      return true;
    } catch (caught) {
      const message =
        caught instanceof GameRequestError && caught.code === "network_error"
          ? "I couldn't confirm whether that message reached the game. Your last scene and draft are still here. Check your connection, then try again."
          : caught instanceof Error
            ? caught.message
            : "That action could not be recorded.";
      setError(message);
      if (
        caught instanceof GameRequestError &&
        caught.code === "content_changed"
      ) {
        setSaveOutdated(true);
      } else if (caught instanceof GameRequestError && caught.status === 409) {
        const restored = await restore();
        if (restored) setError(message);
      }
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submitPhrase = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    if (text.length > MESSAGE_LIMIT) return;
    const submittedDraft = session ? readSavedDraft(session.id).draft : null;
    const submittedSessionId = session?.id;
    transcriptWasAtBottom.current = true;
    void makeTurn({ text }).then((sent) => {
      if (sent) {
        if (submittedSessionId && submittedDraft) {
          const currentDraft = readSavedDraft(submittedSessionId).draft;
          if (currentDraft?.token === submittedDraft.token)
            removeStoredValue(`${DRAFT_KEY}:${submittedSessionId}`);
        }
        setMessage((current) => (current.trim() === text ? "" : current));
      }
    });
  };

  const backToTitle = () => {
    transcriptWasAtBottom.current = true;
    setShowLatestTranscript(false);
    setPaused(false);
    setConfirmLeave(false);
    if (session) {
      const matchingEpisode = episodes.find(
        (episode) => episode.title === session.scene.episodeTitle,
      );
      if (matchingEpisode) {
        setEpisodeId(matchingEpisode.id);
        if (!writeTitleSelection(matchingEpisode.id, session.scene.route))
          setStorageWarning(storageUnavailableMessage);
      }
    }
    setSession(null);
    setSaveOutdated(false);
  };

  const chooseNextChapter = () => {
    if (!session?.scene.ending || !nextChapter) return;
    const nextChapterId = nextChapter.id;
    const finishedRoute = session.scene.route;
    backToTitle();
    setEpisodeId(nextChapterId);
    setRoute(finishedRoute);
    if (!writeTitleSelection(nextChapterId, finishedRoute))
      setStorageWarning(storageUnavailableMessage);
  };

  /** Offers a safe replay without silently replacing the finished chapter save. */
  const replayCurrentRoute = () => {
    if (!session?.scene.ending) return;
    backToTitle();
    replaceSaveDialogOpen.current = true;
    setReplaceSaveError("");
    setConfirmReplaceSave(true);
  };

  const forgetSavedJourney = (journey: SavedJourney) => {
    const slot = saveSlotKey(journey.episodeTitle, journey.route);
    const remainingSlots = { ...readSavedSessions().sessions };
    delete remainingSlots[slot];
    setSavedSessions(remainingSlots);
    const indexSaved = writeSavedSessions(remainingSlots);
    const remainingCompletions = { ...readCompletedJourneys() };
    delete remainingCompletions[slot];
    setCompletedJourneys(remainingCompletions);
    const completionsSaved = writeCompletedJourneys(remainingCompletions);
    const chatRemoved = removeStoredValue(`${CHAT_KEY}:${journey.sessionId}`);
    const draftRemoved = removeStoredValue(`${DRAFT_KEY}:${journey.sessionId}`);
    const activeId = readStoredValue(SAVE_KEY);
    const activePointerRemoved =
      activeId.value !== journey.sessionId || removeStoredValue(SAVE_KEY);
    if (
      !indexSaved ||
      !completionsSaved ||
      !chatRemoved ||
      !draftRemoved ||
      !activePointerRemoved
    )
      setStorageWarning(storageUnavailableMessage);
    else setStorageWarning("");
  };

  const downloadJourneyRecord = () => {
    if (!session) return;
    const record = makeJourneyRecord(
      session.scene.episodeTitle,
      session.scene.route,
      chat,
      session.scene.memories,
      historicalContext,
    );
    const url = URL.createObjectURL(
      new Blob([record.markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = record.filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadCampaignBackup = () => {
    const backup = readCampaignBackup();
    if (!backup) {
      setBackupError(
        "Campaign data could not be read from this browser. Check storage access and try again.",
      );
      return;
    }
    const content = JSON.stringify(backup, null, 2);
    if (new Blob([content]).size > CAMPAIGN_BACKUP_LIMIT) {
      setBackupError(
        "This campaign backup is larger than 2 MB. Download individual journey records from the pause menu instead.",
      );
      return;
    }
    const url = URL.createObjectURL(
      new Blob([content], { type: "application/json;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `the-crown-of-joseon-campaign-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupError("");
    setBackupStatus(
      `${Object.keys(readSavedSessions().sessions).length} saved journeys included. Keep this file private; it contains your conversation records and unsent drafts.`,
    );
  };

  const readCampaignBackupFile = async (file: File | undefined) => {
    setBackupStatus("");
    setBackupError("");
    setPendingCampaignBackup(null);
    if (campaignBackupInput.current) campaignBackupInput.current.value = "";
    if (!file) return;
    if (file.size > CAMPAIGN_BACKUP_LIMIT) {
      setBackupError("Choose a campaign backup smaller than 2 MB.");
      return;
    }
    try {
      const content = await file.text();
      const backup = validateCampaignBackup(JSON.parse(content) as unknown);
      if (!backup) {
        setBackupError(
          "This file is not a supported Crown of Joseon campaign backup, or some saved data is invalid.",
        );
        return;
      }
      setPendingCampaignBackup(backup);
    } catch {
      setBackupError(
        "The selected file could not be read as a campaign backup.",
      );
    }
  };

  const restoreCampaignBackup = () => {
    if (!pendingCampaignBackup) return;
    if (!applyCampaignBackup(pendingCampaignBackup)) {
      setBackupError(
        "The browser could not finish storing this backup. Check storage access or available space before trying again.",
      );
      return;
    }
    const selection = readTitleSelection();
    const selectedEpisode = episodes.find(
      (episode) => episode.id === selection?.episodeId,
    );
    if (selection && selectedEpisode?.routes.includes(selection.route)) {
      setEpisodeId(selection.episodeId);
      setRoute(selection.route);
    } else if (selectedEpisode) {
      setEpisodeId(selectedEpisode.id);
    }
    setSavedSessions(readSavedSessions().sessions);
    setCompletedJourneys(readCompletedJourneys());
    setReadingScale(readReadingScale());
    setStorageWarning("");
    setPendingCampaignBackup(null);
    setBackupError("");
    setBackupStatus(
      `Restored ${Object.keys(readSavedSessions().sessions).length} saved journeys. Session records remain on the original game server, so use the same game server to resume them.`,
    );
  };

  const removeSavedJourney = async (
    journey: SavedJourney,
  ): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    setDeleteSaveError("");
    try {
      await request<{ deleted: true }>(`/api/sessions/${journey.sessionId}`, {
        method: "DELETE",
      });
      forgetSavedJourney(journey);
      setDeleteSaveTarget(null);
      return true;
    } catch (caught) {
      setDeleteSaveError(
        caught instanceof Error
          ? caught.message
          : "The saved journey could not be removed. Please try again.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const deleteCurrentSave = () => {
    if (!session) return;
    void removeSavedJourney({
      episodeTitle: session.scene.episodeTitle,
      route: session.scene.route,
      sessionId: session.id,
    }).then((removed) => {
      if (removed) backToTitle();
    });
  };

  const deleteSavedJourney = () => {
    if (!deleteSaveTarget) return;
    void removeSavedJourney(deleteSaveTarget);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main
        className={`game-shell ${session ? "is-playing" : "is-title"} ${paused ? "is-paused" : ""} ${pageVisible ? "" : "is-page-hidden"}`}
        data-reading-scale={readingScale}
        style={
          session?.scene.backgroundImage
            ? ({
                "--scene-background-image": `url("${session.scene.backgroundImage}")`,
              } as CSSProperties)
            : undefined
        }
      >
        <div className="world-scene" aria-hidden="true" />
        {handoffBackground && (
          <div
            className="scene-handoff"
            style={{ backgroundImage: `url("${handoffBackground}")` }}
            aria-hidden="true"
          />
        )}
        <div className="world-shade" aria-hidden="true" />
        {session && !session.scene.ending && session.scene.portrait && (
          <motion.img
            className="character-sprite"
            key={session.scene.speakerId}
            src={session.scene.portrait}
            width={1024}
            height={1536}
            alt=""
            style={{ transformOrigin: "bottom center" }}
            initial={reducedMotion ? false : { opacity: 0, x: 28, scale: 0.98 }}
            animate={
              reducedMotion || paused || !pageVisible
                ? { opacity: 1, x: 0, y: 0, scale: 1 }
                : {
                    opacity: 1,
                    x: 0,
                    y: [0, -1.5, 0],
                    scale: [1, 1.006, 1],
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : paused || !pageVisible
                  ? { duration: 0.16, ease: "easeOut" }
                  : {
                      opacity: { duration: 0.42, ease: [0.2, 0.75, 0.25, 1] },
                      x: { duration: 0.42, ease: [0.2, 0.75, 0.25, 1] },
                      y: {
                        duration: 5.2,
                        ease: "easeInOut",
                        repeat: Infinity,
                      },
                      scale: {
                        duration: 5.2,
                        ease: "easeInOut",
                        repeat: Infinity,
                      },
                    }
            }
          />
        )}

        <div
          className={`game-hud${session && historicalContext ? " has-source-control" : ""}`}
          aria-label="Game status"
        >
          <div className="chapter-mark">
            <Seal />
            <div>
              <span className="hud-caption">
                {session
                  ? `CHAPTER ${String(currentChapterIndex + 1).padStart(2, "0")}`
                  : "CHAPTER SELECT"}
              </span>
              <strong>
                {session
                  ? session.scene.episodeTitle
                  : (currentEpisode?.title ?? "Choose a story")}
              </strong>
            </div>
          </div>
          {session && (
            <button
              className="hud-action chapter-button"
              type="button"
              aria-label="Open chapter library"
              onClick={backToTitle}
            >
              <span className="hud-action-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M4 5.5c3.3-.9 6-.2 8 1.5v13c-2-1.7-4.7-2.4-8-1.5zM20 5.5c-3.3-.9-6-.2-8 1.5v13c2-1.7 4.7-2.4 8-1.5z" />
                </svg>
              </span>
              <span className="hud-action-label">Chapters</span>
            </button>
          )}
          {session && historicalContext && (
            <button
              className="hud-action sources-button"
              type="button"
              ref={historicalSourcesTrigger}
              aria-label="Open historical sources"
              onClick={() => setShowHistoricalSources(true)}
            >
              <span className="hud-action-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M5 4.5h14v15H5zM8 8h8M8 11h8M8 14h5" />
                </svg>
              </span>
              <span className="hud-action-label">Sources</span>
            </button>
          )}
          {session && (
            <div
              className="stat-strip"
              aria-label="Character standing"
              aria-live="polite"
            >
              {Object.entries(session.scene.stats).map(([name, value]) => (
                <span
                  className="stat-value"
                  key={name}
                  aria-label={
                    session.scene.statDefinitions?.[name]
                      ? `${session.scene.statDefinitions[name].label}: ${value} out of ${session.scene.statDefinitions[name].max}. ${session.scene.statDefinitions[name].description}`
                      : `${name}: ${value}`
                  }
                >
                  <span className="hud-caption">
                    {(session.scene.statDefinitions?.[name]?.label ?? name)
                      .replaceAll("_", " ")
                      .toUpperCase()}
                  </span>
                  <strong>{String(value).padStart(2, "0")}</strong>
                </span>
              ))}
            </div>
          )}
          {session && (
            <button
              className="memory-button hud-action"
              type="button"
              ref={memoryTrigger}
              aria-label={`Open decision record, ${session.scene.memories.length} decisions`}
              onClick={() => setShowMemory(true)}
            >
              <span className="record-glyph" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M7 3.5h12v17H7zM5 6H4v15h12v-1" />
                  <path d="M10 8h6M10 11h6M10 14h4" />
                  <path className="record-stamp" d="M16.5 16.5h2v2h-2z" />
                </svg>
              </span>
              <span className="hud-action-label">Record</span>
              <strong>
                {String(session.scene.memories.length).padStart(2, "0")}
              </strong>
            </button>
          )}
          {session && (
            <button
              className="pause-button"
              type="button"
              ref={pauseTrigger}
              aria-label={paused ? "Resume game" : "Pause game"}
              title={paused ? "Resume game" : "Pause and open settings"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? (
                <span className="play-glyph" />
              ) : (
                <span className="pause-glyph" />
              )}
              <span className="hud-action-label">Pause</span>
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
                Enter the palace. Speak freely. Change what happens next.
              </p>
              <p className="navigation-hint">
                Choose a chapter to begin, or resume a saved conversation.
              </p>
              <a className="navigation-jump" href="#route-selection">
                Go to route and begin <span aria-hidden="true">↓</span>
              </a>
              <details className="title-play-guide">
                <summary>How your words shape the story</summary>
                <div>
                  <p>
                    Write what you want to say or do in your own words, in 240
                    characters or fewer. The story matches your meaning to
                    actions authored for this chapter; it does not use a
                    conversational AI.
                  </p>
                  <p>
                    If your intent is unclear, the character will ask you to
                    clarify. That reply does not advance the story or change
                    your standing.
                  </p>
                </div>
              </details>
              {episodes.length > 0 && (
                <div
                  className="chapter-picker"
                  role="group"
                  aria-label="Choose a chapter"
                >
                  <p className="chapter-picker-label">
                    <span aria-hidden="true">1 / 3</span> Choose a chapter
                  </p>
                  <div className="campaign-progress">
                    <div className="campaign-progress-copy">
                      <span>Campaign progress</span>
                      <span>
                        {completedJourneyCount} of {totalJourneys} journeys
                        completed
                      </span>
                    </div>
                    <progress
                      aria-label="Campaign journeys completed"
                      max={totalJourneys}
                      value={completedJourneyCount}
                    />
                  </div>
                  <div className="chapter-search">
                    <label htmlFor="chapter-search">Find a chapter</label>
                    <input
                      id="chapter-search"
                      type="search"
                      value={chapterSearch}
                      onChange={(event) => setChapterSearch(event.target.value)}
                      placeholder="Search title, historical note, or source"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    {chapterSearch && (
                      <button
                        type="button"
                        aria-label="Clear chapter search"
                        onClick={() => setChapterSearch("")}
                      >
                        Clear
                      </button>
                    )}
                    <span role="status" aria-live="polite">
                      {matchingEpisodes.length === episodes.length &&
                      chapterProgressFilter === "all"
                        ? `${episodes.length} chapters available`
                        : `${matchingEpisodes.length} of ${episodes.length} chapters shown`}
                    </span>
                  </div>
                  <div className="chapter-progress-filter">
                    <label htmlFor="chapter-progress-filter">
                      Chapter progress
                    </label>
                    <select
                      id="chapter-progress-filter"
                      value={chapterProgressFilter}
                      onChange={(event) =>
                        setChapterProgressFilter(
                          event.target.value as ChapterProgressFilter,
                        )
                      }
                    >
                      <option value="all">All chapters</option>
                      <option value="not-started">Not started</option>
                      <option value="in-progress">In progress</option>
                      <option value="completed">All journeys complete</option>
                    </select>
                  </div>
                  {(chapterSearch || chapterProgressFilter !== "all") &&
                    currentEpisode &&
                    !selectedChapterMatchesFilters && (
                      <p className="chapter-search-selection" role="note">
                        Selected chapter remains{" "}
                        <strong>{currentEpisode.title}</strong>; search results
                        and progress filters do not change your selection.
                      </p>
                    )}
                  {matchingEpisodes.length ? (
                    <div className="chapter-results">
                      {matchingEpisodes.map(({ episode, index }) => {
                        const searchQuery = chapterSearch
                          .trim()
                          .toLocaleLowerCase("en-GB");
                        const matchedSource =
                          searchQuery &&
                          episode.historicalContext?.sources?.find((source) =>
                            [source.title, source.publisher, source.supports]
                              .join(" ")
                              .toLocaleLowerCase("en-GB")
                              .includes(searchQuery),
                          );
                        const selected = episode.id === episodeId;
                        const savedRoutes = episode.routes.flatMap(
                          (savedRoute) => {
                            const sessionId =
                              savedSessions[
                                saveSlotKey(episode.title, savedRoute)
                              ];
                            return sessionId
                              ? [
                                  {
                                    route: savedRoute,
                                    sessionId,
                                    completed:
                                      completedJourneys[
                                        saveSlotKey(episode.title, savedRoute)
                                      ] === true,
                                  },
                                ]
                              : [];
                          },
                        );
                        const completedCount = episode.routes.filter(
                          (episodeRoute) =>
                            completedJourneys[
                              saveSlotKey(episode.title, episodeRoute)
                            ] === true,
                        ).length;
                        return (
                          <div className="chapter-option" key={episode.id}>
                            <button
                              className={`chapter-choice ${selected ? "selected" : ""}`}
                              data-episode-id={episode.id}
                              type="button"
                              onClick={() => chooseEpisode(episode.id)}
                              aria-pressed={selected}
                            >
                              <span
                                className="chapter-index"
                                aria-hidden="true"
                              >
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <strong>{episode.title}</strong>
                              {matchedSource && (
                                <span className="chapter-search-source">
                                  Source match: {matchedSource.title}
                                </span>
                              )}
                              {savedRoutes.length > 0 && (
                                <span className="chapter-saved">
                                  {completedCount === episode.routes.length
                                    ? "Chapter complete"
                                    : completedCount > 0
                                      ? `${completedCount} of ${episode.routes.length} journeys complete`
                                      : savedRoutes.length === 1
                                        ? "Journey saved"
                                        : `${savedRoutes.length} journeys saved`}
                                </span>
                              )}
                              {selected && (
                                <span
                                  className="chapter-selected"
                                  aria-hidden="true"
                                >
                                  Selected
                                </span>
                              )}
                            </button>
                            {savedRoutes.length > 0 && (
                              <div className="chapter-resume-options">
                                {savedRoutes.map(
                                  ({
                                    route: savedRoute,
                                    sessionId,
                                    completed,
                                  }) => (
                                    <span
                                      className="chapter-save-actions"
                                      key={savedRoute}
                                    >
                                      <button
                                        className="chapter-resume"
                                        type="button"
                                        disabled={busy || !canReachGameServer}
                                        aria-label={
                                          completed
                                            ? `Review ending for ${episode.title} · ${routeNames[savedRoute]}`
                                            : `Resume ${routeNames[savedRoute]} journey for ${episode.title}`
                                        }
                                        onClick={() =>
                                          void restore({
                                            focusComposer: true,
                                            sessionId,
                                          })
                                        }
                                      >
                                        {completed ? "Review ending" : "Resume"}{" "}
                                        · {routeNames[savedRoute]}
                                      </button>
                                      <button
                                        className="chapter-remove-save"
                                        type="button"
                                        disabled={busy || !canReachGameServer}
                                        aria-label={`Remove ${routeNames[savedRoute]} saved journey for ${episode.title}`}
                                        onClick={(event) => {
                                          deleteSaveTrigger.current =
                                            event.currentTarget
                                              .closest(".chapter-option")
                                              ?.querySelector<HTMLButtonElement>(
                                                ".chapter-choice",
                                              ) ?? null;
                                          setDeleteSaveError("");
                                          setDeleteSaveTarget({
                                            episodeTitle: episode.title,
                                            route: savedRoute,
                                            sessionId,
                                          });
                                        }}
                                      >
                                        Remove
                                      </button>
                                    </span>
                                  ),
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="chapter-search-empty">
                      No chapters match these filters. Try another search or
                      progress setting.
                    </p>
                  )}
                  {currentEpisode?.historicalContext && (
                    <p className="chapter-summary" aria-live="polite">
                      {
                        currentEpisode.historicalContext.summary.split(
                          /(?<=[.!?])\s+/,
                        )[0]
                      }
                    </p>
                  )}
                  {currentEpisode?.historicalContext?.contentNote && (
                    <p className="chapter-content-note" role="note">
                      <strong>Content note</strong>
                      <span>
                        {currentEpisode.historicalContext.contentNote}
                      </span>
                    </p>
                  )}
                </div>
              )}
              {(!isOnline || catalogueIsCached) && (
                <p className="connection-note" role="status" aria-live="polite">
                  {catalogueIsCached
                    ? "You are browsing the last story catalogue saved on this device. Reconnect and retry to begin or resume a scene."
                    : "You are offline. Your saved journeys remain on this device; reconnect to begin or resume a scene."}
                </p>
              )}
              {catalogueIsCached && (
                <button
                  className="pause-link"
                  type="button"
                  disabled={!isOnline || loadingEpisodes}
                  onClick={() => void loadEpisodes()}
                >
                  {loadingEpisodes
                    ? "Checking connection…"
                    : "Retry connection"}
                </button>
              )}
              <div
                id="route-selection"
                className="route-selection"
                role="group"
                aria-label="Choose a story route"
              >
                <p className="route-selection-label">
                  <span aria-hidden="true">2 / 3</span> Choose a story version
                </p>
                <button
                  className={`route-choice ${route === "historical" ? "selected" : ""}`}
                  type="button"
                  onClick={() => chooseRoute("historical")}
                  aria-pressed={route === "historical"}
                >
                  <span className="route-index">I</span>
                  <span>
                    <strong>History-inspired fiction (prototype)</strong>
                    <small>
                      Keep the record grounded in known history; your audience
                      remains fictional.
                    </small>
                  </span>
                </button>
                <button
                  className={`route-choice ${route === "drama" ? "selected" : ""}`}
                  type="button"
                  onClick={() => chooseRoute("drama")}
                  aria-pressed={route === "drama"}
                >
                  <span className="route-index">II</span>
                  <span>
                    <strong>Dramatic retelling</strong>
                    <small>
                      Shape an imagined personal ending without changing
                      documented events.
                    </small>
                  </span>
                </button>
              </div>
              {(selectedSavedSession || legacySavedSession) &&
                !saveOutdated &&
                !confirmReplaceSave && (
                  <button
                    className="resume-button"
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void restore({
                        focusComposer: true,
                        sessionId: selectedSavedSession ?? legacySavedSession,
                      })
                    }
                  >
                    Resume this chapter
                  </button>
                )}
              <button
                className="begin-button"
                type="button"
                ref={beginTrigger}
                disabled={
                  busy ||
                  checkingSave ||
                  loadingEpisodes ||
                  !episodeId ||
                  !canReachGameServer
                }
                onClick={() => {
                  if (selectedSaveId) {
                    setReplaceSaveError("");
                    replaceSaveDialogOpen.current = true;
                    setConfirmReplaceSave(true);
                  } else void start(route);
                }}
              >
                <span>
                  {busy
                    ? "Preparing the scene…"
                    : checkingSave
                      ? "Checking saved journey…"
                      : loadingEpisodes
                        ? "Loading story…"
                        : !canReachGameServer
                          ? "Reconnect to begin your journey"
                          : episodeId
                            ? "Begin journey"
                            : "Story unavailable"}
                </span>
                <span aria-hidden="true">3 / 3&nbsp; ↗</span>
              </button>
              <p className="route-note">
                {routeNames[route]} · Choices are remembered as you play.
              </p>
              <ReadingSettings
                value={readingScale}
                onChange={chooseReadingScale}
              >
                <details className="campaign-backup">
                  <summary>Back up or restore campaign progress</summary>
                  <p>
                    Keep a private copy of your saved chapters, decisions, and
                    drafts. Journey records stay on the game server, so a backup
                    can resume only when connected to that same server.
                  </p>
                  <div className="campaign-backup-actions">
                    <button type="button" onClick={downloadCampaignBackup}>
                      Download campaign backup
                    </button>
                    <button
                      type="button"
                      ref={campaignBackupTrigger}
                      onClick={() => campaignBackupInput.current?.click()}
                    >
                      Choose backup to restore
                    </button>
                    <input
                      ref={campaignBackupInput}
                      className="campaign-backup-file"
                      type="file"
                      accept="application/json,.json"
                      aria-label="Choose a campaign backup file"
                      tabIndex={-1}
                      onChange={(event) =>
                        void readCampaignBackupFile(
                          event.currentTarget.files?.[0],
                        )
                      }
                    />
                  </div>
                  {backupStatus && (
                    <p
                      className="campaign-backup-status"
                      role="status"
                      aria-live="polite"
                    >
                      {backupStatus}
                    </p>
                  )}
                  {backupError && (
                    <p className="game-error" role="alert">
                      {backupError}
                    </p>
                  )}
                </details>
              </ReadingSettings>
              {historicalContext && (
                <button
                  className="pause-link history-button"
                  type="button"
                  ref={historicalSourcesTrigger}
                  onClick={() => setShowHistoricalSources(true)}
                >
                  History and sources
                </button>
              )}
              {storageWarning && (
                <p className="game-warning" role="status">
                  {storageWarning}
                </p>
              )}
              {error && (
                <p className="game-error" role="alert">
                  {error}
                </p>
              )}
              {!episodeId && !loadingEpisodes && !checkingSave && (
                <button
                  className="resume-button"
                  type="button"
                  disabled={busy || !canReachGameServer}
                  onClick={() => void loadEpisodes()}
                >
                  Retry story connection
                </button>
              )}
            </motion.section>
          ) : (
            <motion.section
              key="dialogue"
              className={`dialogue-scene ${session.scene.ending ? "is-ending" : ""}`}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              onAnimationComplete={alignTranscriptAfterSceneEnter}
              exit={reducedMotion ? undefined : { opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
            >
              <div className="speaker-line">
                <Seal />
                <span className="speaker-context">NOW SPEAKING</span>
                <i aria-hidden="true" />
                <motion.strong
                  key={session.scene.speaker}
                  className="active-speaker"
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.24,
                    ease: "easeOut",
                  }}
                  aria-live="polite"
                >
                  {session.scene.speaker}
                </motion.strong>
                <small>{routeNames[currentRoute]}</small>
              </div>
              <div className="transcript-frame">
                <div
                  ref={transcriptContainer}
                  className="chat-transcript"
                  role="log"
                  aria-label="Conversation history"
                  aria-live="polite"
                  onScroll={(event) => {
                    const transcript = event.currentTarget;
                    if (transcriptResizing.current) return;
                    const endingLatestIsPinned =
                      session.scene.ending &&
                      window.matchMedia(
                        "(max-width: 480px) and (orientation: portrait)",
                      ).matches;
                    const atLatest = endingLatestIsPinned
                      ? isLatestChatLineVisible(transcript)
                      : transcript.scrollHeight -
                          transcript.clientHeight -
                          transcript.scrollTop <=
                        24;
                    transcriptWasAtBottom.current = atLatest;
                    setShowLatestTranscript(!atLatest);
                  }}
                >
                  {chat.map((line, index) => (
                    <motion.div
                      className={`chat-line ${
                        line.speaker === "player"
                          ? "from-player"
                          : line.speaker === "guide"
                            ? "from-guide"
                            : "from-character"
                      }`}
                      key={`${index}-${line.speaker}`}
                      initial={
                        reducedMotion
                          ? false
                          : {
                              opacity: 0,
                              x: line.speaker === "player" ? 8 : -8,
                              y: 4,
                            }
                      }
                      animate={{ opacity: 1, x: 0, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.22,
                        ease: "easeOut",
                      }}
                    >
                      <span className="chat-speaker">{line.name}</span>
                      <p>{line.text}</p>
                    </motion.div>
                  ))}
                  {busy && (
                    <p className="typing-indicator" role="status">
                      The court is considering your words…
                    </p>
                  )}
                </div>
                {showLatestTranscript && (
                  <button
                    className="transcript-latest"
                    type="button"
                    onClick={jumpToLatestTranscript}
                  >
                    Latest exchange <span aria-hidden="true">↓</span>
                  </button>
                )}
              </div>
              {session.scene.ending ? (
                <div className="ending-actions">
                  <p className="ending-title">This chapter has ended.</p>
                  {!canReachGameServer && (
                    <p
                      className="connection-note"
                      role="status"
                      aria-live="polite"
                    >
                      You are offline. Your ending and decisions remain saved;
                      reconnect before replaying this route.
                    </p>
                  )}
                  <button
                    className="game-choice"
                    type="button"
                    disabled={!canReachGameServer}
                    onClick={replayCurrentRoute}
                  >
                    Replay this route
                  </button>
                  <div className="ending-navigation">
                    {nextChapter && (
                      <button
                        className="pause-link"
                        type="button"
                        onClick={chooseNextChapter}
                      >
                        Next chapter: {nextChapter.title}
                      </button>
                    )}
                    <button
                      className="pause-link"
                      type="button"
                      onClick={backToTitle}
                    >
                      Return to chapter selection
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="player-input-row">
                    <button
                      className="help-button"
                      type="button"
                      ref={helpTrigger}
                      aria-label="How to play"
                      onClick={() => setShowHelp(true)}
                    >
                      Help
                    </button>
                    <form className="phrase-form" onSubmit={submitPhrase}>
                      <label className="sr-only" htmlFor="player-phrase">
                        Write your message to {session.scene.speaker}
                      </label>
                      <textarea
                        ref={setPhraseInput}
                        id="player-phrase"
                        value={message}
                        onChange={(event) => {
                          const text = event.target.value;
                          setMessage(text);
                          if (!session) return;
                          const key = `${DRAFT_KEY}:${session.id}`;
                          const saved = text
                            ? writeSavedDraft(session.id, {
                                text,
                                token: crypto.randomUUID(),
                              })
                            : removeStoredValue(key);
                          if (!saved)
                            setStorageWarning(storageUnavailableMessage);
                        }}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing &&
                            event.nativeEvent.keyCode !== 229
                          ) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                          }
                        }}
                        maxLength={MESSAGE_LIMIT}
                        rows={1}
                        placeholder="Ask or reply…"
                        autoComplete="off"
                      />
                      <span className="character-count" aria-live="off">
                        {message.length}/{MESSAGE_LIMIT}
                      </span>
                      <button
                        type="submit"
                        disabled={
                          busy || !canReachGameServer || !message.trim()
                        }
                        aria-label="Send phrase"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="m5 19 1.2-4.1L17.8 3.4l3 3L9.2 18zM14.7 6.5l3 3M5 19l5-.9" />
                        </svg>
                      </button>
                    </form>
                  </div>
                  <p className="composer-guide">
                    Ask about a name, place, term, or source. Questions do not
                    move the scene.
                  </p>
                  {error && (
                    <p className="game-error" role="alert">
                      {error}
                    </p>
                  )}
                  {storageWarning && (
                    <p className="game-warning" role="status">
                      {storageWarning}
                    </p>
                  )}
                  {!canReachGameServer && (
                    <p
                      className="connection-note"
                      role="status"
                      aria-live="polite"
                    >
                      You are offline. Your unsent message stays in the draft;
                      reconnect to send it or write a response in your own
                      words.
                    </p>
                  )}
                </>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {confirmReplaceSave && !session && selectedSaveId && (
          <div
            ref={replaceSaveDialog}
            className="pause-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="replace-save-title"
            tabIndex={-1}
          >
            <div className="pause-menu">
              <Seal />
              <h2 id="replace-save-title">
                {saveOutdated
                  ? "This save is from an earlier story."
                  : "Your last decision in this chapter is still saved."}
              </h2>
              <p>
                {saveOutdated
                  ? "It cannot be resumed. Starting a new journey will replace it on this device."
                  : "Would you like to resume this chapter or begin it again? Your other chapter and route saves will be kept."}
              </p>
              {replaceSaveError && !saveOutdated && (
                <p className="game-error" role="alert">
                  {replaceSaveError}
                </p>
              )}
              {!canReachGameServer && !saveOutdated && (
                <p className="connection-note" role="status" aria-live="polite">
                  You are offline. Reconnect to resume or replace this saved
                  journey; you can still keep it.
                </p>
              )}
              {!saveOutdated &&
                (selectedSavedSession || legacySavedSession) && (
                  <button
                    className="begin-button"
                    type="button"
                    disabled={!canReachGameServer}
                    onClick={() =>
                      void restore({
                        focusComposer: true,
                        sessionId: selectedSavedSession ?? legacySavedSession,
                      })
                    }
                  >
                    Resume this chapter
                  </button>
                )}
              <button
                className="pause-link"
                type="button"
                disabled={!canReachGameServer}
                onClick={() => {
                  closeReplaceSave();
                  void start(route);
                }}
              >
                Replace this chapter's save
              </button>
              <button
                className="pause-link"
                type="button"
                onClick={closeReplaceSave}
              >
                Cancel and keep my save
              </button>
            </div>
          </div>
        )}

        {deleteSaveTarget && !session && (
          <div
            ref={deleteSaveDialog}
            className="pause-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-save-title"
            tabIndex={-1}
          >
            <div className="pause-menu save-removal">
              <Seal />
              <h2 id="delete-save-title">Remove this saved journey?</h2>
              <p>
                Remove the {routeNames[deleteSaveTarget.route]} progress for{" "}
                {deleteSaveTarget.episodeTitle} and its decision record from
                this device? Other chapter and route saves will be kept.
              </p>
              {deleteSaveError && (
                <p className="game-error" role="alert">
                  {deleteSaveError}
                </p>
              )}
              {!canReachGameServer && (
                <p className="connection-note" role="status" aria-live="polite">
                  Reconnect before removing this server-backed journey. You can
                  keep it here for now.
                </p>
              )}
              <button
                className="pause-link"
                type="button"
                disabled={busy}
                onClick={closeDeleteSave}
              >
                Keep this journey
              </button>
              <button
                className="pause-link"
                type="button"
                disabled={busy || !canReachGameServer}
                onClick={deleteSavedJourney}
              >
                Remove saved journey
              </button>
            </div>
          </div>
        )}

        {pendingCampaignBackup && !session && (
          <div
            ref={campaignBackupDialog}
            className="pause-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="campaign-backup-title"
            tabIndex={-1}
          >
            <div className="pause-menu">
              <Seal />
              <h2 id="campaign-backup-title">
                Replace this browser's campaign data?
              </h2>
              <p>
                This backup contains{" "}
                {campaignBackupSavedJourneyCount(pendingCampaignBackup)} saved
                journeys. Restoring it replaces this browser's chapter saves,
                decisions, drafts, and reading preferences. The saved game
                sessions remain on the server that created them.
              </p>
              {backupError && (
                <p className="game-error" role="alert">
                  {backupError}
                </p>
              )}
              <button
                className="pause-link"
                type="button"
                onClick={closeCampaignBackup}
              >
                Cancel and keep current progress
              </button>
              <button
                className="begin-button"
                type="button"
                onClick={restoreCampaignBackup}
              >
                Replace with this backup
              </button>
            </div>
          </div>
        )}

        {paused && session && !showHistoricalSources && (
          <div
            ref={pauseDialog}
            className="pause-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-title"
            tabIndex={-1}
          >
            <div className="pause-menu">
              <Seal />
              <h2 id="pause-title">The court waits.</h2>
              <button
                className="begin-button"
                type="button"
                onClick={closePause}
              >
                Continue story
              </button>
              {historicalContext && (
                <button
                  className="pause-link"
                  type="button"
                  ref={historicalSourcesTrigger}
                  onClick={() => setShowHistoricalSources(true)}
                >
                  History and sources
                </button>
              )}
              <ReadingSettings
                value={readingScale}
                onChange={chooseReadingScale}
              />
              <button
                className="pause-link"
                type="button"
                onClick={downloadJourneyRecord}
              >
                Download journey record
              </button>
              {confirmLeave ? (
                <div
                  className="leave-confirmation"
                  role="group"
                  aria-label="Confirm leaving this journey"
                >
                  {deleteSaveError && (
                    <p className="game-error" role="alert">
                      {deleteSaveError}
                    </p>
                  )}
                  <p>
                    You can return to the chapter list with this save intact, or
                    delete this chapter's save from this device.
                  </p>
                  {!canReachGameServer && (
                    <p
                      className="connection-note"
                      role="status"
                      aria-live="polite"
                    >
                      Reconnect before deleting this server-backed save. You can
                      still leave it intact and return to the chapter list.
                    </p>
                  )}
                  <button
                    className="pause-link"
                    type="button"
                    onClick={() => setConfirmLeave(false)}
                  >
                    Keep playing
                  </button>
                  <button
                    className="pause-link"
                    type="button"
                    onClick={backToTitle}
                  >
                    Return to chapter selection
                  </button>
                  <button
                    className="pause-link"
                    type="button"
                    disabled={!canReachGameServer}
                    onClick={deleteCurrentSave}
                  >
                    Delete this chapter's save
                  </button>
                </div>
              ) : (
                <button
                  className="pause-link"
                  type="button"
                  onClick={() => setConfirmLeave(true)}
                >
                  Leave this journey
                </button>
              )}
            </div>
          </div>
        )}
        {showHistoricalSources && historicalContext && (
          <div
            ref={historicalSourcesDialog}
            className="source-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="historical-sources-title"
            tabIndex={-1}
          >
            <section className="source-panel">
              <div className="memory-book-top">
                <Seal />
                <span>HISTORICAL NOTE</span>
                <button
                  className="drawer-close"
                  type="button"
                  aria-label="Close history and sources"
                  onClick={closeHistoricalSources}
                >
                  <span aria-hidden="true">×</span> Close
                </button>
              </div>
              <h2 id="historical-sources-title">History and sources</h2>
              <p className="source-summary">{historicalContext.summary}</p>
              <p className="source-dramatization">
                <strong>What is invented</strong>
                <span>{historicalContext.dramatization}</span>
              </p>
              <h3>References</h3>
              <ol className="source-list">
                {historicalContext.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.title}
                      <span aria-hidden="true"> ↗</span>
                    </a>
                    <span className="source-publisher">{source.publisher}</span>
                    <p>{source.supports}</p>
                  </li>
                ))}
              </ol>
              <p className="source-translation-note">
                The references provide the documented context. This story
                paraphrases that context; its dialogue is not quoted from the
                records.
              </p>
              <button
                className="begin-button"
                type="button"
                onClick={closeHistoricalSources}
              >
                Return to the game
              </button>
            </section>
          </div>
        )}
        {showMemory && session && (
          <div
            ref={memoryDialog}
            className="memory-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-title"
            tabIndex={-1}
          >
            <section className="memory-book">
              <div className="memory-book-top">
                <Seal />
                <span>THE COURT'S RECORD</span>
                <button
                  className="drawer-close"
                  type="button"
                  aria-label="Close decision record"
                  onClick={closeMemory}
                >
                  <span aria-hidden="true">×</span> Close
                </button>
              </div>
              <h2 id="memory-title">What they remember</h2>
              <p className="memory-intro">
                Your past decisions and the impression they left are kept here.
              </p>
              {session.scene.memories.length ? (
                <ol className="memory-list">
                  {session.scene.memories.map((memory, index) => (
                    <li key={`${index}-${memory}`}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{memory}</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="memory-empty">
                  The court has not yet formed an impression of you.
                </p>
              )}
              <button
                className="begin-button"
                type="button"
                onClick={closeMemory}
              >
                Return to the conversation <span aria-hidden="true">↗</span>
              </button>
            </section>
          </div>
        )}
        {showHelp && session && (
          <div
            ref={helpDialog}
            className="memory-shade"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            tabIndex={-1}
          >
            <section className="memory-book">
              <div className="memory-book-top">
                <Seal />
                <span>HOW TO PLAY</span>
                <button
                  className="drawer-close"
                  type="button"
                  aria-label="Close how to play"
                  onClick={closeHelp}
                >
                  <span aria-hidden="true">×</span> Close
                </button>
              </div>
              <h2 id="help-title" tabIndex={-1}>
                Your words guide the scene.
              </h2>
              <ul className="help-list">
                {session.scene.statDefinitions && (
                  <li>
                    <strong>Your standing</strong>
                    <p>
                      These chapter-specific measures track how your choices
                      shape the imagined record. They are not historical scores.
                    </p>
                    <ul className="standing-list">
                      {Object.entries(session.scene.statDefinitions).map(
                        ([name, definition]) => (
                          <li key={name}>
                            <strong>{definition.label}</strong>
                            <span>
                              {definition.description} Range: {definition.min}–
                              {definition.max}.
                            </span>
                          </li>
                        ),
                      )}
                    </ul>
                  </li>
                )}
                <li>
                  <strong>Write your response</strong>
                  <p>
                    Type what you want to say or do. There are no reply options
                    to select. If the meaning is unclear, the character will ask
                    you to rephrase without changing the story.
                  </p>
                </li>
                <li>
                  <strong>Write naturally</strong>
                  <p>
                    The guide recognises {questionBankPhraseCount} common ways
                    to ask about the story, people, setting, sources, or how to
                    play. It answers from this chapter's material and says when
                    the record does not establish something. It does not call a
                    conversational AI.
                  </p>
                </li>
                <li>
                  <strong>Ask before you act</strong>
                  <p>
                    Try a question such as “Who is speaking?”, “What is
                    happening here?”, or “What does the source say?”. These are
                    questions for the chapter guide, not reply options. You can
                    ask in your own wording; the scene and your standing stay as
                    they are.
                  </p>
                </li>
                <li>
                  <strong>Unclear is safe</strong>
                  <p>
                    If your meaning is uncertain, the character will ask you to
                    clarify. That reply does not advance the story or change
                    your standing.
                  </p>
                </li>
                <li>
                  <strong>Review the record</strong>
                  <p>
                    Open Record to revisit remembered decisions. Pause the game
                    to read this chapter's historical context and sources.
                  </p>
                </li>
              </ul>
              <button
                className="begin-button"
                type="button"
                onClick={closeHelp}
              >
                Return to the conversation <span aria-hidden="true">↗</span>
              </button>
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
