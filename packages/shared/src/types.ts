/** The authored route rules the deterministic engine can evaluate. */
export type Route = "historical" | "drama";
/** Recursive route-independent and state-dependent conditions for choices. */
export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { stat: string; op: "gte" | "lte" | "eq"; value: number }
  | { flag: string; is: boolean };
/** A bounded stat change or a boolean flag change applied by a committed choice. */
export type Effect =
  | { stat: string; add: number }
  | { stat: string; set: number }
  | { flag: string; set: boolean };
/** A player-facing action with typed aliases and explicit state consequences. */
export interface Choice {
  id: string;
  text: string;
  aliases: string[];
  memory: string;
  targetNodeId: string;
  condition?: Condition;
  effects?: Effect[];
  routes?: Route[];
}
/** One authored scene, including its speaker, optional route gates and choices. */
export interface Node {
  id: string;
  speaker: string;
  text: string;
  choices?: Choice[];
  ending?: string;
  routes?: Route[];
  presentation?: { backgroundImage?: string };
}
/** A concise player-facing citation for a documented episode claim. */
export interface HistoricalSource {
  title: string;
  publisher: string;
  url: string;
  supports: string;
}
/** Separates documented context from invented scenes and dialogue. */
export interface HistoricalContext {
  summary: string;
  dramatization: string;
  /** A visible notice shown before play for sensitive historical subject matter. */
  contentNote?: string;
  sources: HistoricalSource[];
}
/** Player-facing meaning for a chapter-specific standing value. */
export interface StatDefinition {
  min: number;
  max: number;
  initial: number;
  label?: string;
  description?: string;
}
/** A complete deterministic episode, independent of runtime AI services. */
export interface Episode {
  schemaVersion: 1;
  id: string;
  title: string;
  /** Stable chapter order for the player-facing selector. */
  sequence?: number;
  /** Keeps deterministic test content out of the player-facing chapter catalogue. */
  internal?: boolean;
  startNodeId: string;
  speakers: Record<string, string>;
  portraits?: Record<string, string>;
  presentation?: { backgroundImage?: string };
  historicalContext?: HistoricalContext;
  stats: Record<string, StatDefinition>;
  flags: string[];
  help: Record<string, string>;
  nodes: Node[];
}
/** The versioned conversation state saved and checked by the API. */
export interface StoryState {
  route: Route;
  nodeId: string;
  stats: Record<string, number>;
  flags: Record<string, boolean>;
  revision: number;
  memories: string[];
}
/** A read-only player-facing projection of an episode and current state. */
export interface SceneView {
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
}
/** The result returned for a turn, including unchanged state for help and clarification. */
export interface TurnResult {
  kind: "help" | "clarification" | "commitment" | "ended";
  reply: string;
  state: StoryState;
  scene: SceneView;
}
