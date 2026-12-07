export type Route = "historical" | "drama";
export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { stat: string; op: "gte" | "lte" | "eq"; value: number }
  | { flag: string; is: boolean };
export type Effect =
  | { stat: string; add: number }
  | { stat: string; set: number }
  | { flag: string; set: boolean };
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
export interface Node {
  id: string;
  speaker: string;
  text: string;
  choices?: Choice[];
  ending?: string;
  routes?: Route[];
  presentation?: { backgroundImage?: string };
}
export interface Episode {
  schemaVersion: 1;
  id: string;
  title: string;
  startNodeId: string;
  speakers: Record<string, string>;
  portraits?: Record<string, string>;
  presentation?: { backgroundImage?: string };
  stats: Record<string, { min: number; max: number; initial: number }>;
  flags: string[];
  help: Record<string, string>;
  nodes: Node[];
}
export interface StoryState {
  route: Route;
  nodeId: string;
  stats: Record<string, number>;
  flags: Record<string, boolean>;
  revision: number;
  memories: string[];
}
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
  memories: string[];
  choices: { id: string; text: string }[];
}
export interface TurnResult {
  kind: "help" | "clarification" | "commitment" | "ended";
  reply: string;
  state: StoryState;
  scene: SceneView;
}
