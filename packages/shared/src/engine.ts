import type {
  Episode,
  Condition,
  Route,
  StoryState,
  TurnResult,
  SceneView,
  Choice,
} from "./types.js";
import { matchQuestionIntent } from "./question-bank.js";
import { lookupPeriodTerm } from "./period-glossary.js";
export type { Episode, StoryState, Route } from "./types.js";
const bad = (message: string): never => {
  throw new Error(message);
};
/** Signals that a requested authored choice is not available in the current scene. */
export class ChoiceUnavailableError extends Error {
  constructor() {
    super("Choice is not available");
    this.name = "ChoiceUnavailableError";
  }
}
const object = (v: unknown): Record<string, any> =>
  v !== null && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, any>)
    : bad("Expected object");
const keys = (v: Record<string, any>, allowed: string[]) => {
  if (Object.keys(v).some((k) => !allowed.includes(k)))
    bad("Unknown or ambiguous key");
};
const id = (v: unknown): string =>
  typeof v === "string" &&
  /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(v) &&
  !["constructor", "prototype", "__proto__"].includes(v)
    ? v
    : bad("Invalid identifier");
const text = (v: unknown, max = 4000): string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max
    ? v
    : bad("Invalid text");
const integer = (v: unknown): number =>
  Number.isSafeInteger(v) && Math.abs(v as number) <= 100000
    ? (v as number)
    : bad("Invalid bounded integer");
const array = (v: unknown, max = 1000): any[] =>
  Array.isArray(v) && v.length <= max ? v : bad("Invalid array");
const own = (o: object, k: string) => Object.hasOwn(o, k);
const isLocalAssetPath = (path: unknown): path is string =>
  typeof path === "string" &&
  path.length <= 240 &&
  /^\/assets\/[A-Za-z0-9._/-]+\.(?:png|webp|jpe?g)$/i.test(path) &&
  !path.includes("..");
const isSecureHttpsUrl = (href: string) => {
  try {
    const url = new URL(href);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
};
/**
 * Prepares player text for deterministic matching against authored aliases.
 * It normalises Unicode, expands common English contractions and removes
 * punctuation while preserving meaningful words such as negations.
 */
export const normalise = (v: string) =>
  v
    .normalize("NFKC")
    .toLocaleLowerCase("en-GB")
    // Apostrophes are useful while expanding contractions, then are removed
    // so possessives such as "king's" compare as one word with "kings".
    .replace(/[’']/g, "'")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\bwont\b/g, "will not")
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bcant\b/g, "can not")
    .replace(/\bshan't\b/g, "shall not")
    .replace(/\bain't\b/g, "is not")
    .replace(/\bdont\b/g, "do not")
    .replace(/\bdidnt\b/g, "did not")
    .replace(/\bdoesnt\b/g, "does not")
    .replace(/\bwouldnt\b/g, "would not")
    .replace(/\bcouldnt\b/g, "could not")
    .replace(/\bshouldnt\b/g, "should not")
    .replace(/\bisnt\b/g, "is not")
    .replace(/\barent\b/g, "are not")
    .replace(/\bwasnt\b/g, "was not")
    .replace(/\bwerent\b/g, "were not")
    .replace(/\bhasnt\b/g, "has not")
    .replace(/\bhavent\b/g, "have not")
    .replace(/\bhadnt\b/g, "had not")
    .replace(/\bmustnt\b/g, "must not")
    .replace(/\b([a-z]+)n't\b/g, "$1 not")
    .replace(/'/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const authoredPhrases = (choice: Choice) => [
  ...new Set([choice.text, ...choice.aliases]),
];
const ignoredWords = new Set(
  "a an and are as at be but by can could did do does for from had has have he her here how i in is it its me might my of on or our please should that the their them there they this to was we were what when where which who will with would you your after ask considering matter response choose intend like plan want wish".split(
    " ",
  ),
);
const negationWords = new Set([
  "cant",
  "decline",
  "declined",
  "declines",
  "declining",
  "refuse",
  "refuses",
  "refused",
  "refusing",
  "cannot",
  "dont",
  "never",
  "no",
  "not",
  "without",
  "wont",
]);
const contentWords = (value: string) => [
  ...new Set(
    normalise(value)
      .split(" ")
      .filter((word) => !ignoredWords.has(word) && !negationWords.has(word)),
  ),
];
const actionFamilies = [
  ["record", "write", "note", "mark", "enter", "list", "document"],
  ["combine", "merge", "add", "total", "join", "pool"],
  ["separate", "distinguish", "split", "divide"],
  ["give", "hand", "offer", "provide", "present", "submit"],
  ["withhold", "refuse", "decline", "deny", "reject"],
  ["ask", "request", "seek", "petition"],
  ["send", "dispatch", "deliver"],
  ["bring", "carry", "take"],
  ["accept", "agree", "approve"],
  ["show", "reveal", "display"],
  ["hide", "conceal", "withhold"],
  ["keep", "retain", "preserve"],
  ["omit", "exclude", "leave"],
  ["invent", "fabricate", "make up"],
  ["attribute", "credit", "name"],
];

function contentWordMatches(
  word: string,
  candidates: string[],
  allowActionSynonyms: boolean,
): boolean {
  if (candidates.includes(word)) return true;
  if (!allowActionSynonyms) return false;
  const family = actionFamilies.findIndex((verbs) => verbs.includes(word));
  return (
    family >= 0 &&
    candidates.some((candidate) => actionFamilies[family]?.includes(candidate))
  );
}

/** Returns a small, conservative action family for polarity-sensitive matches. */
function actionFamily(value: string): number | undefined {
  const words = normalise(value)
    .split(" ")
    .filter((word) => !ignoredWords.has(word) && !negationWords.has(word));
  for (let index = 0; index < Math.min(words.length, 5); index += 1) {
    const family = actionFamilies.findIndex((verbs) =>
      verbs.includes(words[index]!),
    );
    if (family >= 0) return family;
  }
  return undefined;
}

/** Prevents a negative utterance from matching a different negative verb by topic alone. */
function contradictsNegatedAction(query: string, phrase: string): boolean {
  const negatedFrame =
    /^(?:i do not want to|i do not wish to|i will not|i can not|i cannot|i refuse to|i decline to|do not|never)\s+(.+)$/;
  const queryAction = normalise(query).match(negatedFrame)?.[1];
  const phraseAction = normalise(phrase).match(negatedFrame)?.[1];
  if (!queryAction || !phraseAction) return false;
  const queryFamily = actionFamily(queryAction);
  const phraseFamily = actionFamily(phraseAction);
  return (
    queryFamily !== undefined &&
    phraseFamily !== undefined &&
    queryFamily !== phraseFamily
  );
}
/**
 * Scores free text against one authored alias using deterministic word overlap.
 * Negation mismatch always rejects a match before overlap is considered.
 */
function intentScore(query: string, phrase: string): number {
  const normalQuery = normalise(query);
  const normalPhrase = normalise(phrase);
  if (!normalQuery || !normalPhrase) return 0;
  if (normalQuery === normalPhrase) return 1;
  if (contradictsNegatedAction(query, phrase)) return 0;
  const queryWords = normalQuery.split(" ");
  const phraseWords = normalPhrase.split(" ");
  // Count negation markers rather than comparing only their presence. A
  // message that adds "I do not want to" before an already-negative alias
  // reverses the authored intent even though both strings contain "not".
  const queryNegations = queryWords.filter((word) =>
    negationWords.has(word),
  ).length;
  const phraseNegations = phraseWords.filter((word) =>
    negationWords.has(word),
  ).length;
  if (queryNegations !== phraseNegations) return 0;
  const allowActionSynonyms = queryNegations === 0;
  const queryContent = contentWords(normalQuery);
  const phraseContent = contentWords(normalPhrase);
  if (!queryContent.length || !phraseContent.length) return 0;
  // Fuzzy overlap must not silently discard meaningful words from the
  // player's message. Variants belong in the authored alias list; unknown
  // concepts are clarified instead of being ignored as noise.
  if (
    queryContent.some(
      (word) => !contentWordMatches(word, phraseContent, allowActionSynonyms),
    )
  )
    return 0;
  const matched = phraseContent.filter((word) =>
    queryContent.some((queryWord) =>
      contentWordMatches(queryWord, [word], allowActionSynonyms),
    ),
  ).length;
  const coverage = matched / phraseContent.length;
  const precision = matched / queryContent.length;
  if (coverage < 0.67 || precision < 1) return 0;
  return coverage * 0.72 + precision * 0.28;
}

const questionMarkers = [
  /\bif\b/g,
  /\bmaybe\b/g,
  /\bperhaps\b/g,
  /\bpossibly\b/g,
  /\bmight\b/g,
  /\bsuppos(?:e|ing)\b/g,
  /\bwonder(?:ing)?\b/g,
  /\bexplain\b/g,
  /\b(?:should|could|would|can|may)\s+i\b/g,
];

/** Counts uncertainty or question markers that must not be introduced by a wrapper. */
function questionMarkerCount(value: string): number {
  const normal = normalise(value);
  return questionMarkers.reduce(
    (count, marker) => count + (normal.match(marker)?.length ?? 0),
    (value.match(/\?/g) ?? []).length,
  );
}

/** Recognises explicit intent framing without treating a question as a choice. */
function hasClearActionFrame(value: string): boolean {
  const normal = normalise(value);
  return (
    /^please\b/.test(normal) ||
    /^kindly\b/.test(normal) ||
    /\b(?:i want to|i would like to|i intend to|i choose to|i choose this response|i choose that|i plan to|i will|let me|my choice is to)\b/.test(
      normal,
    )
  );
}
/** Checks whether a clear, unhedged message contains one complete authored intent. */
function containsFramedAlias(query: string, alias: string): boolean {
  const normalQuery = normalise(query);
  const normalAlias = normalise(alias);
  if (!hasClearActionFrame(query) || !normalAlias) return false;
  const paddedQuery = ` ${normalQuery} `;
  const paddedAlias = ` ${normalAlias} `;
  const queryNegations = normalQuery
    .split(" ")
    .filter((word) => negationWords.has(word)).length;
  const allowActionSynonyms = queryNegations === 0;
  const queryContent = contentWords(normalQuery);
  const aliasContent = contentWords(normalAlias);
  if (
    queryContent.some(
      (word) => !contentWordMatches(word, aliasContent, allowActionSynonyms),
    )
  )
    return false;
  const aliasNegations = normalAlias
    .split(" ")
    .filter((word) => negationWords.has(word)).length;
  return (
    paddedQuery.includes(paddedAlias) &&
    queryNegations === aliasNegations &&
    questionMarkerCount(query) === questionMarkerCount(alias)
  );
}
/** Validates one recursive choice condition and enforces the schema's depth limit. */
function condition(v: unknown, e: Episode, depth = 0): void {
  if (depth > 12) bad("Condition depth limit");
  const c = object(v);
  const names = Object.keys(c);
  if (names.length === 1 && (own(c, "all") || own(c, "any"))) {
    const list = array(c.all ?? c.any, 50);
    if (!list.length) bad("Empty logical condition");
    list.forEach((x) => condition(x, e, depth + 1));
    return;
  }
  if (names.length === 1 && own(c, "not")) {
    condition(c.not, e, depth + 1);
    return;
  }
  if (own(c, "stat")) {
    keys(c, ["stat", "op", "value"]);
    if (
      names.length !== 3 ||
      !own(e.stats, id(c.stat)) ||
      !["gte", "lte", "eq"].includes(c.op)
    )
      bad("Invalid stat condition");
    integer(c.value);
    return;
  }
  keys(c, ["flag", "is"]);
  if (
    names.length !== 2 ||
    !e.flags.includes(id(c.flag)) ||
    typeof c.is !== "boolean"
  )
    bad("Invalid flag condition");
}
/** Validates a state effect, including the target stat or declared flag. */
function effect(v: unknown, e: Episode): void {
  const a = object(v);
  if (Object.keys(a).length !== 2) bad("Ambiguous effect");
  if (own(a, "stat")) {
    keys(a, ["stat", "add", "set"]);
    if (!own(e.stats, id(a.stat))) bad("Undeclared stat");
    integer(own(a, "add") ? a.add : a.set);
  } else {
    keys(a, ["flag", "set"]);
    if (!e.flags.includes(id(a.flag)) || typeof a.set !== "boolean")
      bad("Invalid flag effect");
  }
}
/**
 * Checks untrusted episode JSON against the supported schema and limits.
 * Throws when fields, assets, aliases or story data are invalid.
 */
export function validateEpisode(input: unknown): Episode {
  const size = JSON.stringify(input);
  if (!size || size.length > 500000) bad("Content size limit");
  const e = object(input) as unknown as Episode;
  keys(e as any, [
    "schemaVersion",
    "id",
    "title",
    "sequence",
    "internal",
    "startNodeId",
    "speakers",
    "portraits",
    "presentation",
    "historicalContext",
    "stats",
    "flags",
    "help",
    "nodes",
  ]);
  if (e.schemaVersion !== 1) bad("Unsupported schema");
  id(e.id);
  text(e.title);
  if (own(e, "sequence")) integer(e.sequence);
  if (own(e, "internal") && typeof e.internal !== "boolean")
    bad("Invalid internal flag");
  id(e.startNodeId);
  Object.entries(object(e.speakers)).forEach(([k, v]) => {
    id(k);
    text(v, 100);
  });
  if (!Object.keys(e.speakers).length) bad("No speakers");
  if (own(e, "portraits")) {
    for (const [speakerId, path] of Object.entries(object(e.portraits))) {
      if (!own(e.speakers, speakerId)) bad("Portrait for unknown speaker");
      if (!isLocalAssetPath(path)) bad("Invalid portrait path");
    }
  }
  if (own(e, "presentation")) {
    const presentation = object(e.presentation);
    keys(presentation, ["backgroundImage"]);
    if (
      own(presentation, "backgroundImage") &&
      !isLocalAssetPath(presentation.backgroundImage)
    ) {
      bad("Invalid scene background path");
    }
  }
  if (own(e, "historicalContext")) {
    const context = object(e.historicalContext);
    keys(context, ["summary", "dramatization", "contentNote", "sources"]);
    text(context.summary, 2000);
    text(context.dramatization, 2000);
    if (own(context, "contentNote")) text(context.contentNote, 500);
    const sources = array(context.sources, 12);
    if (!sources.length) bad("Historical context needs at least one source");
    sources.forEach((entry) => {
      const source = object(entry);
      keys(source, ["title", "publisher", "url", "supports"]);
      text(source.title, 180);
      text(source.publisher, 180);
      text(source.supports, 500);
      const href = text(source.url, 500);
      if (!isSecureHttpsUrl(href)) {
        bad("Invalid historical source URL");
      }
    });
  }
  if (Object.keys(object(e.stats)).length > 12) bad("Stat count limit");
  for (const [name, value] of Object.entries(e.stats)) {
    id(name);
    const s = object(value);
    keys(s, ["min", "max", "initial", "label", "description"]);
    integer(s.min);
    integer(s.max);
    integer(s.initial);
    if (own(s, "label")) text(s.label, 48);
    if (own(s, "description")) text(s.description, 240);
    if (own(s, "label") !== own(s, "description"))
      bad("Stat label and description must be provided together");
    if (s.min > s.max || s.initial < s.min || s.initial > s.max)
      bad("Stat range");
  }
  array(e.flags, 24).forEach(id);
  if (new Set(e.flags).size !== e.flags.length) bad("Duplicate flag");
  const helps = new Set<string>();
  for (const [k, v] of Object.entries(object(e.help))) {
    text(k, 1000);
    text(v);
    const n = normalise(k);
    if (!n || helps.has(n)) bad("Duplicate help alias");
    helps.add(n);
  }
  const nodes = array(e.nodes);
  if (!nodes.length) bad("No nodes");
  const ids = new Set<string>();
  const choices = new Set<string>();
  const choiceAliases = new Set<string>();
  for (const n of nodes) {
    object(n);
    keys(n, [
      "id",
      "speaker",
      "text",
      "choices",
      "ending",
      "routes",
      "presentation",
    ]);
    id(n.id);
    if (ids.has(n.id)) bad("Duplicate node");
    ids.add(n.id);
    if (!own(e.speakers, id(n.speaker))) bad("Unknown speaker");
    text(n.text);
    if (own(n, "presentation")) {
      const presentation = object(n.presentation);
      keys(presentation, ["backgroundImage"]);
      if (
        own(presentation, "backgroundImage") &&
        !isLocalAssetPath(presentation.backgroundImage)
      ) {
        bad("Invalid node background path");
      }
    }
    if (own(n, "ending")) {
      id(n.ending);
      if (own(n, "choices")) bad("Ending has choices");
      if (own(n, "routes")) validateRoutes(n.routes);
      continue;
    }
    if (own(n, "routes")) bad("Only endings can be route-scoped");
    const cs = array(n.choices, 50);
    if (!cs.length) bad("Non-ending has no choices");
    for (const c of cs) {
      object(c);
      keys(c, [
        "id",
        "text",
        "aliases",
        "memory",
        "targetNodeId",
        "condition",
        "effects",
        "routes",
      ]);
      id(c.id);
      if (choices.has(c.id)) bad("Duplicate choice");
      choices.add(c.id);
      text(c.text, 500);
      text(c.memory, 240);
      id(c.targetNodeId);
      const aliases = array(c.aliases, 30).map((a) => {
        const normalised = normalise(text(a, 1000));
        if (!normalised) bad("Empty alias");
        if (helps.has(normalised)) bad("Choice alias conflicts with help");
        if (choiceAliases.has(`${c.id}:${normalised}`))
          bad("Duplicate alias in choice");
        choiceAliases.add(`${c.id}:${normalised}`);
        return normalised;
      });
      if (new Set(aliases).size !== aliases.length)
        bad("Duplicate alias in choice");
      if (own(c, "condition")) condition(c.condition, e);
      if (own(c, "effects")) array(c.effects, 30).forEach((x) => effect(x, e));
      if (own(c, "routes")) {
        validateRoutes(c.routes);
      }
    }
  }
  if (!ids.has(e.startNodeId)) bad("Unknown start");
  for (const n of nodes)
    for (const c of n.choices ?? [])
      if (!ids.has(c.targetNodeId)) bad("Unknown target");
  return structuredClone(e);
}

/** Returns nodes that rely on the web app's generic backdrop instead of authored art. */
export function findNodesWithoutBackground(episode: Episode): string[] {
  return episode.nodes
    .filter(
      (node) =>
        !node.presentation?.backgroundImage &&
        !episode.presentation?.backgroundImage,
    )
    .map((node) => node.id);
}

function validateRoutes(value: unknown): asserts value is Route[] {
  const routes = array(value, 2);
  if (
    !routes.length ||
    new Set(routes).size !== routes.length ||
    routes.some((r) => r !== "historical" && r !== "drama")
  )
    bad("Invalid routes");
}
/** Evaluates one already-validated recursive condition against saved state. */
function test(c: Condition, s: StoryState): boolean {
  if ("all" in c) return c.all.every((x) => test(x, s));
  if ("any" in c) return c.any.some((x) => test(x, s));
  if ("not" in c) return !test(c.not, s);
  if ("flag" in c) return s.flags[c.flag] === c.is;
  const v = s.stats[c.stat]!;
  return c.op === "gte"
    ? v >= c.value
    : c.op === "lte"
      ? v <= c.value
      : v === c.value;
}
function node(e: Episode, s: StoryState) {
  return e.nodes.find((n) => n.id === s.nodeId) ?? bad("Unknown saved node");
}
/** Selects actions allowed by route, condition and ending-route constraints. */
function eligible(e: Episode, s: StoryState): Choice[] {
  return (node(e, s).choices ?? []).filter((c) => {
    const target = e.nodes.find((n) => n.id === c.targetNodeId)!;
    return (
      (!c.routes || c.routes.includes(s.route)) &&
      (!c.condition || test(c.condition, s)) &&
      (!target.ending || !target.routes || target.routes.includes(s.route))
    );
  });
}
function assertUnambiguousAliases(choices: Choice[]): void {
  const seen = new Set<string>();
  for (const choice of choices)
    for (const alias of choice.aliases) {
      const normalised = normalise(alias);
      if (seen.has(normalised)) bad("Eligible choices share an alias");
      seen.add(normalised);
    }
}
/** Creates a fresh conversation state for one of the episode's two routes. */
export function initialState(e: Episode, route: Route): StoryState {
  if (route !== "historical" && route !== "drama") bad("Invalid route");
  return {
    route,
    nodeId: e.startNodeId,
    revision: 0,
    stats: Object.fromEntries(
      Object.entries(e.stats).map(([k, v]) => [k, v.initial]),
    ),
    flags: Object.fromEntries(e.flags.map((k) => [k, false])),
    memories: [],
  };
}
/** Builds the player-facing scene without exposing mutable episode data. */
export function view(e: Episode, s: StoryState): SceneView {
  const n = node(e, s);
  const backgroundImage =
    n.presentation?.backgroundImage ?? e.presentation?.backgroundImage;
  return {
    episodeTitle: e.title,
    route: s.route,
    revision: s.revision,
    nodeId: s.nodeId,
    speakerId: n.speaker,
    speaker: e.speakers[n.speaker]!,
    ...(e.portraits?.[n.speaker] ? { portrait: e.portraits[n.speaker] } : {}),
    ...(backgroundImage ? { backgroundImage } : {}),
    text: n.text,
    ...(n.ending ? { ending: n.ending } : {}),
    stats: { ...s.stats },
    ...(Object.values(e.stats).some((stat) => stat.label && stat.description)
      ? {
          statDefinitions: Object.fromEntries(
            Object.entries(e.stats)
              .filter(
                (
                  entry,
                ): entry is [
                  string,
                  (typeof entry)[1] & { label: string; description: string },
                ] => Boolean(entry[1].label && entry[1].description),
              )
              .map(([name, stat]) => [
                name,
                {
                  label: stat.label,
                  description: stat.description,
                  min: stat.min,
                  max: stat.max,
                },
              ]),
          ),
        }
      : {}),
    memories: [...s.memories],
    choices: eligible(e, s).map((c) => ({ id: c.id, text: c.text })),
  };
}
/** Clones state, clamps authored stat effects, records memory and advances revision. */
function apply(e: Episode, s: StoryState, c: Choice): StoryState {
  const next = structuredClone(s);
  for (const a of c.effects ?? []) {
    if ("flag" in a) next.flags[a.flag] = a.set;
    else {
      const range = e.stats[a.stat]!;
      const value = "add" in a ? next.stats[a.stat]! + a.add : a.set;
      next.stats[a.stat] = Math.max(range.min, Math.min(range.max, value));
    }
  }
  next.memories.push(c.memory);
  next.nodeId = c.targetNodeId;
  next.revision++;
  return next;
}

const questionTopicFillers = new Set(
  "happen happens happened happening mean means meant called say says said tell tells told recorded record source sources real really historical history documented know known person people character character is are was were do does did who what when where why how the this that these those a an to me in on at of for about with from does can could should would please explain give show tell happening actually here there".split(
    " ",
  ),
);

function firstQuestion(value: string): string | undefined {
  const questions = value
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => sentence.includes("?"));
  return questions.at(-1)?.trim();
}

/** Keeps an echoed sample legible; the full player message remains in chat. */
function quotePlayerText(value: string, limit = 36): string {
  const clean = value.trim();
  return clean.length > limit
    ? `${clean.slice(0, limit - 1).trimEnd()}…`
    : clean;
}

function factWords(value: string): Set<string> {
  return new Set(
    normalise(value)
      .split(" ")
      .filter(Boolean)
      .map((word) =>
        word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word,
      ),
  );
}

function answerFromChapterSources(
  e: Episode,
  query: string,
  s?: StoryState,
): string {
  const context = e.historicalContext;
  if (!context) {
    return `This chapter has no historical source notes, so I cannot confirm “${query}” as history. I will not invent an answer. Asking has not advanced or changed the scene.`;
  }

  let queryTerms = [...new Set(contentWords(query))].filter(
    (word) => !questionTopicFillers.has(word),
  );
  if (s) queryTerms = sceneGroundedQuestionTerms(e, s, queryTerms);
  const evidence = context.sources.flatMap((source) =>
    source.supports
      .split(/(?<=[.!?])\s+/)
      .map((sentence) => ({ source, sentence })),
  );
  const summaryEvidence = context.summary
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => ({ source: undefined, sentence }));
  const evidenceWithSummary = [...evidence, ...summaryEvidence];
  const matchingEvidence = evidenceWithSummary.find(({ sentence }) => {
    const words = factWords(sentence);
    return queryTerms.length > 0 && queryTerms.every((word) => words.has(word));
  });

  if (matchingEvidence) {
    const attribution = matchingEvidence.source
      ? `The cited source, “${matchingEvidence.source.title},” supports this: `
      : "The chapter's documented context says: ";
    return `${attribution}“${matchingEvidence.sentence}” The sources may not establish more than this; the dramatised dialogue is not a historical quotation.`;
  }

  return `I cannot confirm “${quotePlayerText(query)}” from this chapter's cited material, so I will not guess. The chapter records: ${context.summary} Asking has not advanced or changed the scene.`;
}

/**
 * Resolve a plain-language reference to an object described by the active
 * scene. This is deliberately evidence-led: the alias is usable only when the
 * current scene itself supplies the clue and this chapter's sources name the
 * documented object.
 */
function sceneGroundedQuestionTerms(
  e: Episode,
  s: StoryState,
  queryTerms: string[],
): string[] {
  const sceneText = node(e, s).text;
  const sourceText = [
    e.historicalContext?.summary ?? "",
    ...(e.historicalContext?.sources.map((source) => source.supports) ?? []),
  ].join(" ");
  const aliases: { words: string[]; concept: string }[] = [
    {
      words: ["chest", "hanging", "hangs", "wear", "wearing"],
      concept: "plaque",
    },
  ];
  const result = new Set(queryTerms);
  for (const alias of aliases) {
    if (
      alias.words.some((word) => queryTerms.includes(word)) &&
      alias.words.some((word) => factWords(sceneText).has(word)) &&
      factWords(sourceText).has(alias.concept)
    ) {
      alias.words.forEach((word) => result.delete(word));
      result.add(alias.concept);
    }
  }
  return [...result];
}

function answerUnknownQuestion(
  e: Episode,
  s: StoryState,
  query: string,
): string {
  const scene = node(e, s);
  const prompt = firstQuestion(scene.text);
  const speaker = e.speakers[scene.speaker];
  const normalQuery = normalise(query);
  const quotedQuery = quotePlayerText(query);
  if (
    !query.trim().endsWith("?") &&
    /^(?:i think|i feel|i believe|i am|im|i miss|i want|maybe|perhaps|i might|i could)\b/.test(
      normalQuery,
    )
  )
    return respondToUnmatchedStatement(e, s, query);
  if (!isQuestion(query)) return respondToUnmatchedStatement(e, s, query);
  if (
    /\b(?:can you hear me|are you listening|are you there)\b/.test(normalQuery)
  ) {
    return `The ${speaker} hears “${quotedQuery}”. ${prompt ? `“${prompt}” is still the question before you.` : "The scene remains open."} Nothing changes.`;
  }
  if (
    /\b(?:are you okay|are you all right|how are you feeling|are you afraid|are you scared)\b/.test(
      normalQuery,
    )
  ) {
    return `The chapter does not tell us the ${speaker}'s private feelings. ${prompt ? `“${prompt}” still awaits.` : "The scene remains open."} No choice is made.`;
  }
  const outsideWords = outsideChapterWords(e, query);
  if (outsideWords.length) {
    const unfamiliar = quotePlayerText(outsideWords[0], 20);
    return `The ${speaker} cannot place “${unfamiliar}” in this chapter. ${prompt ? `“${prompt}” still awaits.` : "The scene remains open."} No choice yet.`;
  }
  return `The ${speaker} cannot confirm that from this chapter's sources. ${prompt ? `“${prompt}” still awaits.` : "The scene remains open."} No choice yet.`;
}

function chapterVocabulary(e: Episode): Set<string> {
  const authoredText = [
    e.title,
    ...Object.values(e.speakers),
    ...Object.entries(e.help).flatMap(([alias, reply]) => [alias, reply]),
    ...e.nodes.flatMap((storyNode) => [
      storyNode.text,
      ...(storyNode.choices ?? []).flatMap((choice) => [
        choice.text,
        ...choice.aliases,
      ]),
    ]),
    e.historicalContext?.summary ?? "",
    e.historicalContext?.dramatization ?? "",
    ...(e.historicalContext?.sources.flatMap((source) => [
      source.title,
      source.publisher,
      source.supports,
    ]) ?? []),
  ].join(" ");
  return new Set(contentWords(authoredText));
}

function outsideChapterWords(e: Episode, query: string): string[] {
  const vocabulary = chapterVocabulary(e);
  return contentWords(query).filter(
    (word) => !questionTopicFillers.has(word) && !vocabulary.has(word),
  );
}

/** Gives every unmatched statement a scene-aware reply without treating it as an action. */
function respondToUnmatchedStatement(
  e: Episode,
  s: StoryState,
  query: string,
): string {
  const scene = node(e, s);
  const speaker = e.speakers[scene.speaker];
  const prompt = firstQuestion(scene.text);
  const quotedQuery = quotePlayerText(query);
  const words = normalise(query);

  if (
    /\b(?:nervous|anxious|afraid|scared|worried|uneasy|frightened|fear)\b/.test(
      words,
    )
  ) {
    return `The ${speaker} hears “${quotedQuery}” and gives you a moment. This is not a history test. ${prompt ? `“${prompt}” awaits you.` : "The scene waits."} Nothing changes.`;
  }
  if (
    /\b(?:family|home|homesick|miss|lonely|alone|mother|father|sister|brother|child|children)\b/.test(
      words,
    )
  ) {
    return `The ${speaker} hears “${quotedQuery}”. Your character may speak from what matters; no choice is recorded.`;
  }
  if (
    /\b(?:hello|hi|greetings|good morning|good evening|thank you|thanks)\b/.test(
      words,
    )
  ) {
    return `The ${speaker} returns “${quotedQuery}” with a formal nod. ${prompt ? `“${prompt}” still awaits you.` : "The scene remains open."} Nothing changes.`;
  }
  if (/\b(?:sorry|apologise|apologize|forgive me|my mistake)\b/.test(words)) {
    return `The ${speaker} hears “${quotedQuery}” and lets you finish. ${prompt ? `“${prompt}” awaits you.` : "The scene remains open."} Nothing changes.`;
  }
  if (
    /\b(?:joke|funny|kidding|ridiculous|silly|laugh|laughing)\b/.test(words)
  ) {
    return `The ${speaker} catches “${quotedQuery}”, though the court is serious. ${prompt ? `“${prompt}” awaits you.` : "The scene remains open."} Nothing changes.`;
  }
  if (/\b(?:disagree|wrong|unfair|not true|i object|i protest)\b/.test(words)) {
    return `The ${speaker} hears an objection. Explain what seems wrong or ask what the sources say; no choice was recorded.`;
  }
  if (
    /\b(?:confused|confusing|lost|dont understand|do not understand|dont know what to say|do not know what to say|what do i do|help)\b/.test(
      words,
    )
  ) {
    return `The ${speaker} hears “${quotedQuery}”. This is not a history test; ask about the scene if unsure. No choice is recorded.`;
  }

  if (query.trim().length > 96) {
    return `The ${speaker} waits. What matters most? No choice is recorded until you answer.`;
  }

  const outsideWords = outsideChapterWords(e, query);
  if (outsideWords.length) {
    return `“${quotedQuery}” is unfamiliar in this court. The court waits; no choice yet.`;
  }

  return `The ${speaker} cannot tell what you mean. ${prompt ? `“${prompt}” still awaits.` : "The scene remains open."} Clarify or answer in your own words; no choice yet.`;
}

function answerQuestion(e: Episode, s: StoryState, query: string): string {
  const periodTerm = lookupPeriodTerm(query);
  if (periodTerm)
    return `${periodTerm.explanation} Source: ${periodTerm.source} (${periodTerm.url}). This definition adds context only; it does not change the scene.`;

  const intent = matchQuestionIntent(query);
  const context = e.historicalContext;
  const scene = node(e, s);
  const sourceSummary = context?.summary;

  switch (intent) {
    case "orientation":
      return `You do not need prior knowledge of this period to play. ${sourceSummary ? `The documented starting point is: ${sourceSummary} ` : "This is a fictional practice scene. "}The chapter marks its imagined role and dialogue separately from the history. Ask about a person, place, date, word, or the question in front of you whenever you need context. Questions do not advance the story. When ready, describe what you want to say or do in your own words.`;
    case "role": {
      const authoredRole = Object.entries(e.help).find(([alias]) =>
        /^(who am i|what is my role)/.test(normalise(alias)),
      )?.[1];
      if (authoredRole) return authoredRole;
      return `You are playing the imagined role introduced by this chapter. ${context?.dramatization ?? "The people and dialogue in this practice encounter are fictional."} You do not need to know the period in advance.`;
    }
    case "speaker": {
      const speakerQuery = normalise(query);
      const matchingHelp = Object.entries(e.help).find(([alias]) => {
        const aliasTerms = contentWords(alias);
        const askedTerms = contentWords(query).filter(
          (word) => !questionTopicFillers.has(word),
        );
        return (
          askedTerms.length > 0 &&
          askedTerms.every((word) => aliasTerms.includes(word))
        );
      })?.[1];
      if (matchingHelp) return matchingHelp;
      if (/\b(?:king|queen|ruler|monarch)\b/.test(speakerQuery))
        return answerFromChapterSources(e, query);
      return `The person speaking in this scene is ${e.speakers[scene.speaker]}. That is the name or role the chapter gives them; ask about a specific person if you want to check what the sources say.`;
    }
    case "place":
    case "date": {
      const opening = node(e, { ...s, nodeId: e.startNodeId });
      const setting = opening.text.split(/(?<=[.!?])\s+/)[0];
      return `The chapter introduces its setting this way: “${setting}” ${sourceSummary ? `Its documented context is: ${sourceSummary}` : "The setting is part of a fictional practice encounter."} This is orientation only; the story has not moved.`;
    }
    case "scene": {
      const prompt = firstQuestion(scene.text);
      const immediate = prompt
        ? `The question put to you in this scene is: “${prompt}” `
        : `The scene says: “${scene.text}” `;
      return `${immediate}It is asking for your response as the imagined character, not testing your knowledge of history. You can ask about a person or term before deciding. This explanation leaves the scene unchanged.`;
    }
    case "chapter":
      return context
        ? `${context.summary} ${context.dramatization} The chapter's cited sources are listed in the history panel. Asking about them does not change the recorded events or advance this scene.`
        : `This is a fictional practice chapter rather than a historical claim. Its people and dialogue are not presented as source quotations. Asking for context has not changed the scene.`;
    case "sources":
      return context
        ? `This chapter's cited material includes: ${context.sources
            .slice(0, 3)
            .map(
              (source) =>
                `“${source.title}” (${source.publisher}), which supports ${source.supports}`,
            )
            .join(
              " ",
            )} ${context.sources.length > 3 ? "The history panel lists the remaining references." : "The history panel shows the full reference details."} A source supports only the claim described beside it; it is not a quotation of the dramatised dialogue.`
        : `This practice chapter does not cite a historical source. It is a fictional encounter, not a claim about a documented event.`;
    case "play":
      return "There are no reply options to pick. Ask questions in your own words about the people, setting, terms, events, or sources; I will answer from this chapter's written material or say when it does not establish an answer. To continue the story, describe an action you want to take. The deterministic engine advances only when your meaning matches an action authored for this exact scene. Unclear or unrelated text leaves the story and your standing unchanged.";
    case "consequences": {
      const standings = Object.entries(e.stats)
        .map(([name, definition]) => {
          const label = definition.label ?? name;
          const value = s.stats[name];
          return `${label}${value === undefined ? "" : ` is ${value} of ${definition.max}`}: ${definition.description ?? "a chapter-specific measure of your imagined conduct"}`;
        })
        .join(" ");
      return `Your words change the imagined character's decisions and these chapter-specific standings, not the historical record. ${standings || "This chapter tracks the remembered actions you take."} Asking what a value means does not change it.`;
    }
    case "recap":
      return s.memories.length
        ? `So far in this chapter: ${s.memories.join(" ")} These are the decisions remembered for your imagined character. They do not change the cited historical events, and asking for this recap has not moved the scene.`
        : "You have not made a story decision in this chapter yet. You can ask for context as often as you need; those questions do not move the scene or change your standing.";
    default: {
      const terms = [...new Set(contentWords(query))].filter(
        (word) => !questionTopicFillers.has(word),
      );
      const groundedTerms = sceneGroundedQuestionTerms(e, s, terms);
      const groundedQuery = groundedTerms.join(" ");
      if (groundedQuery && groundedQuery !== terms.join(" "))
        return answerFromChapterSources(e, groundedQuery);
      if (/^(?:who|what|when|where|why|how)\b/.test(normalise(query)))
        return answerFromChapterSources(e, query);
      return answerUnknownQuestion(e, s, query);
    }
  }
}
/**
 * Interprets one player message or authored choice and returns the next scene.
 * Text is matched deterministically against available authored aliases; an
 * uncertain or ambiguous message asks for clarification without changing the
 * conversation state.
 */
export function turn(
  e: Episode,
  s: StoryState,
  input: { text?: string; choiceId?: string },
): TurnResult {
  if ((input.text === undefined) === (input.choiceId === undefined))
    bad("Provide text or choiceId");
  if (node(e, s).ending)
    return {
      kind: "ended",
      reply: "This conversation has ended.",
      state: structuredClone(s),
      scene: view(e, s),
    };
  let choice: Choice | undefined;
  const available = eligible(e, s);
  const result = (
    kind: TurnResult["kind"],
    reply: string,
    state = s,
  ): TurnResult => ({
    kind,
    reply,
    state: structuredClone(state),
    scene: view(e, state),
  });
  if (input.text !== undefined) {
    const query = text(input.text, 240);
    if (normalise(query) === "help")
      return result(
        "help",
        "There are no reply options to choose. Ask about a person, place, term, event, or what is happening; I will answer from this chapter's sources or say when they do not establish something. Questions do not change the scene. To continue, describe the action you want in your own words. Only a clear action written for this scene advances it; if I cannot match your meaning, nothing changes.",
      );
    const exactHelp = Object.entries(e.help).find(
      ([alias]) => normalise(alias) === normalise(query),
    );
    if (exactHelp) return result("help", exactHelp[1]);
    const exactChoices = available.filter((candidate) =>
      authoredPhrases(candidate).some(
        (phrase) => normalise(phrase) === normalise(query),
      ),
    );
    if (exactChoices.length > 1) {
      return result(
        "clarification",
        "I am not sure which action you mean. Could you explain what you intend?",
      );
    }
    if (exactChoices.length === 1) {
      choice = exactChoices[0]!;
    } else {
      const framedChoices = available.filter((candidate) =>
        authoredPhrases(candidate).some((phrase) =>
          containsFramedAlias(query, phrase),
        ),
      );
      if (framedChoices.length > 1) {
        return result(
          "clarification",
          "I am not sure which action you mean. Could you explain what you intend?",
        );
      }
      if (framedChoices.length === 1) choice = framedChoices[0]!;
    }
    // A complete glossary-term question is unambiguous, source-backed help.
    // Resolve it before action-overlap checks so ordinary definitions are not
    // mistaken for hypothetical choices.
    if (!choice && lookupPeriodTerm(query))
      return result("help", answerQuestion(e, s, query));
    if (!choice && !isQuestion(query) && matchQuestionIntent(query))
      return result("help", answerQuestion(e, s, query));
    if (!choice && isQuestion(query)) {
      const rankedChoices = available
        .map((candidate) => ({
          candidate,
          matches: authoredPhrases(candidate)
            .map((phrase) => ({
              alias: phrase,
              score: intentScore(query, phrase),
            }))
            .sort((left, right) => right.score - left.score),
        }))
        .map(({ candidate, matches }) => ({
          candidate,
          ...matches[0]!,
        }))
        .sort((left, right) => right.score - left.score);
      const bestChoice = rankedChoices[0];
      const runnerUp = rankedChoices[1];
      const hasSingleStrongAction = Boolean(
        hasClearActionFrame(query) &&
        bestChoice &&
        bestChoice.score >= 0.63 &&
        (!runnerUp || bestChoice.score - runnerUp.score >= 0.13) &&
        questionMarkerCount(query) <= questionMarkerCount(bestChoice.alias),
      );
      if (hasSingleStrongAction) {
        choice = bestChoice!.candidate;
      }
      if (choice) {
        // A clear action frame may contain words such as "might" or
        // "should I" inside an authored object of the action. Extra markers
        // beyond that alias remain a question and are handled below.
      } else {
        const helpMatches = Object.entries(e.help)
          .filter(
            ([alias]) =>
              normalise(alias)
                .split(" ")
                .filter(
                  (word) => !ignoredWords.has(word) && !negationWords.has(word),
                ).length >= 2,
          )
          .map(([alias, reply]) => ({
            reply,
            score: intentScore(query, alias),
          }))
          .sort((left, right) => right.score - left.score);
        const bestHelp = helpMatches[0];
        const runnerUp = helpMatches[1];
        if (
          bestHelp &&
          bestHelp.score >= 0.63 &&
          (!runnerUp ||
            bestHelp.reply === runnerUp.reply ||
            bestHelp.score - runnerUp.score >= 0.13)
        ) {
          return result("help", bestHelp.reply);
        }
        const questionIntent = matchQuestionIntent(query);
        if (questionIntent) return result("help", answerQuestion(e, s, query));
        // If a question talks about an available action, it is not a request
        // for the guide to choose or interpret that action. Ask the player to
        // state what they intend instead. This also keeps hypotheticals from
        // being mistaken for either a decision or a generic FAQ.
        const overlapsAuthoredAction = available.some((candidate) =>
          authoredPhrases(candidate).some(
            (alias) => intentScore(query, alias) >= 0.63,
          ),
        );
        if (overlapsAuthoredAction)
          return result(
            "clarification",
            "It sounds like you are asking a question about an action. I will not choose it for you. Nothing has changed.",
          );

        // Open factual questions can receive a cited answer or a clear
        // statement that this chapter does not establish the requested fact.
        // Any question can receive a scene-aware answer or a clear statement
        // of what the chapter cannot establish. No question chooses an action.
        if (/^(?:who|what|when|where)\b/.test(normalise(query)))
          return result("help", answerQuestion(e, s, query));
        return result("help", answerUnknownQuestion(e, s, query));
      }
    }
    if (!choice) {
      const ranked = [
        ...available.map((candidate) => ({
          kind: "choice" as const,
          candidate,
          score: Math.max(
            ...authoredPhrases(candidate).map((phrase) =>
              intentScore(query, phrase),
            ),
          ),
        })),
        ...Object.entries(e.help)
          .filter(([alias]) => {
            const contentCount = normalise(alias)
              .split(" ")
              .filter(
                (word) => !ignoredWords.has(word) && !negationWords.has(word),
              ).length;
            return contentCount >= 2;
          })
          .map(([alias, reply]) => ({
            kind: "help" as const,
            reply,
            score: intentScore(query, alias),
          })),
      ].sort((left, right) => right.score - left.score);
      const best = ranked[0];
      const runnerUp = ranked[1];
      if (!best || best.score < 0.63)
        return result(
          "clarification",
          respondToUnmatchedStatement(e, s, query),
        );
      if (runnerUp && best.score - runnerUp.score < 0.13)
        return result(
          "clarification",
          "I am not sure which action you mean. Could you explain what you intend?",
        );
      if (best.kind === "help") return result("help", best.reply);
      choice = best.candidate;
    }
  } else {
    choice = available.find((c) => c.id === input.choiceId);
    if (!choice) throw new ChoiceUnavailableError();
  }
  const next = apply(e, s, choice!);
  return result("commitment", node(e, next).text, next);
}

/** Avoids committing likely questions when the player has not chosen an action. */
function isQuestion(query: string): boolean {
  const normalQuery = normalise(query);
  return (
    // Common uncertainty markers ask for clarification instead of guessing.
    // Exact authored aliases are handled before this guard in turn().
    /\b(?:if|maybe|perhaps|possibly|might|suppos(?:e|ing)|wonder(?:ing)?|explain)\b/.test(
      normalQuery,
    ) ||
    /\?\s*$/.test(query) ||
    /^(who|what|when|where|why|how|am|is|are|was|were|do|does|did|can|could|would|will|should|may|might|have|has|had)\b/.test(
      normalQuery,
    ) ||
    /\b(?:i think|i could|should i|i wonder (?:if|whether)|tell me why|why (?:would|should|do|did|can|could) i)\b/.test(
      normalQuery,
    )
  );
}
/**
 * Walks every reachable state for one route and checks that each can reach an
 * ending. The limits protect validation from unusually large authored graphs.
 */
export function explore(
  e: Episode,
  route: Route,
  limits = { maxStates: 100000, maxTransitions: 1000000 },
): { states: number; transitions: number; endings: string[]; nodes: string[] } {
  const queue = [initialState(e, route)];
  const seen = new Set<string>();
  const endings = new Set<string>();
  const reverse = new Map<string, Set<string>>();
  const terminalKeys: string[] = [];
  let transitions = 0;
  const keyOf = (s: StoryState) => JSON.stringify([s.nodeId, s.stats, s.flags]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const s = queue[cursor]!;
    const key = keyOf(s);
    if (seen.has(key)) continue;
    if (seen.size >= limits.maxStates) bad("State exploration limit");
    seen.add(key);
    const n = node(e, s);
    assertUnambiguousAliases(eligible(e, s));
    if (n.ending) {
      endings.add(n.ending);
      terminalKeys.push(key);
      continue;
    }
    const choices = eligible(e, s);
    if (!choices.length) bad("Reachable dead end: " + n.id);
    for (const c of choices) {
      if (transitions >= limits.maxTransitions)
        bad("Transition exploration limit");
      transitions++;
      const next = apply(e, s, c);
      const target = keyOf(next);
      if (!reverse.has(target)) reverse.set(target, new Set());
      reverse.get(target)!.add(key);
      queue.push(next);
    }
  }
  if (!endings.size) bad("No reachable ending");
  const canFinish = new Set(terminalKeys);
  const frontier = [...terminalKeys];
  for (let i = 0; i < frontier.length; i++)
    for (const parent of reverse.get(frontier[i]!) ?? [])
      if (!canFinish.has(parent)) {
        canFinish.add(parent);
        frontier.push(parent);
      }
  if ([...seen].some((key) => !canFinish.has(key)))
    bad("Reachable state has no path to an ending");
  const declared = e.nodes
    .filter((n) => n.ending && (!n.routes || n.routes.includes(route)))
    .map((n) => n.ending!);
  if (declared.some((x) => !endings.has(x))) bad("Unreachable ending");
  return {
    states: seen.size,
    transitions,
    endings: [...endings],
    nodes: [...new Set(queue.map((s) => s.nodeId))],
  };
}
/** Checks both routes and rejects nodes that cannot be reached in either one. */
export function validateEpisodeGraph(e: Episode): void {
  const routes: Route[] = ["historical", "drama"];
  const reachable = new Set(routes.flatMap((route) => explore(e, route).nodes));
  const orphan = e.nodes.find((n) => !reachable.has(n.id));
  if (orphan) bad("Unreachable node: " + orphan.id);
}
