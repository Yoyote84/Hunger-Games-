export const STORAGE_KEY = "hunger-games-multiplayer:v1";

export const STAT_DEFINITIONS = [
  { key: "force", label: "Force", icon: "✦" },
  { key: "agilite", label: "Agilite", icon: "➶" },
  { key: "intelligence", label: "Intelligence", icon: "⌘" },
  { key: "survie", label: "Survie", icon: "⌖" },
  { key: "charisme", label: "Charisme", icon: "◇" },
  { key: "discretion", label: "Discretion", icon: "◌" }
] as const;

export type StatKey = (typeof STAT_DEFINITIONS)[number]["key"];
export type RelationType = "alliance" | "amitie" | "rivalite" | "famille";

export interface Relationship {
  targetId: string;
  type: RelationType;
}

export interface Tribute {
  id: string;
  selectedForGame: boolean;
  name: string;
  age: number;
  district: number;
  pronouns: string;
  portrait: string;
  description: string;
  stats: Record<StatKey, number>;
  traits: string[];
  relations: Relationship[];
}

export interface GameSettings {
  tributeLimit: number;
  districtCount: number;
  automaticProgression: boolean;
  eventIntervalSeconds: number;
  arenaMode: "random";
  mortality: "normal";
  progression: "organisateur";
  weather: boolean;
  narrative: "prewritten";
  autoSave: boolean;
}

export type SimulationPhase = "bain_de_sang" | "jour" | "nuit" | "ravitaillement" | "finale" | "terminee";
export type PlayableSimulationPhase = Exclude<SimulationPhase, "terminee">;
export type SimulationCondition = "indemne" | "blesse";
export type SimulationOutcome = "neutre" | "elimination" | "alliance" | "blessure" | "soin";

export interface SimulatedTribute {
  tributeId: string;
  alive: boolean;
  condition: SimulationCondition;
  kills: number;
}

export interface SimulationAlliance {
  memberIds: [string, string];
  formedAtSequence: number;
}

export interface SimulationEventLog {
  id: string;
  definitionId: string;
  title: string;
  text: string;
  day: number;
  phase: PlayableSimulationPhase;
  sequence: number;
  participantIds: string[];
  outcome: SimulationOutcome;
  eliminatedTributeId?: string;
  createdAt: string;
}

export interface SimulationState {
  id: string;
  status: "running" | "finished";
  phase: SimulationPhase;
  day: number;
  phaseEventCount: number;
  sequence: number;
  startedAt: string;
  updatedAt: string;
  roster: SimulatedTribute[];
  alliances: SimulationAlliance[];
  events: SimulationEventLog[];
  winnerTributeId: string | null;
}

export interface GameState {
  settings: GameSettings;
  tributes: Tribute[];
  simulation: SimulationState | null;
}

export const DEFAULT_SETTINGS: GameSettings = {
  tributeLimit: 12,
  districtCount: 12,
  automaticProgression: true,
  eventIntervalSeconds: 4,
  arenaMode: "random",
  mortality: "normal",
  progression: "organisateur",
  weather: true,
  narrative: "prewritten",
  autoSave: true
};

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "tribut-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
}

export function emptyTribute(slot = 1, districtCount = 12): Tribute {
  return {
    id: createId(),
    selectedForGame: true,
    name: "",
    age: 18,
    district: Math.min(districtCount, Math.max(1, slot)),
    pronouns: "il/elle",
    portrait: "",
    description: "",
    stats: { force: 5, agilite: 5, intelligence: 5, survie: 5, charisme: 5, discretion: 5 },
    traits: [],
    relations: []
  };
}

export function createInitialGame(): GameState {
  return {
    settings: { ...DEFAULT_SETTINGS },
    simulation: null,
    tributes: Array.from({ length: 12 }, (_, index) => ({
      ...emptyTribute(index + 1),
      id: "slot-" + String(index + 1).padStart(2, "0")
    }))
  };
}

export function parseGame(value: unknown): GameState {
  const fallback = createInitialGame();
  if (!value || typeof value !== "object") return fallback;
  const raw = value as Partial<GameState>;
  if (!Array.isArray(raw.tributes)) return fallback;

  const rawSettings = raw.settings && typeof raw.settings === "object"
    ? raw.settings as Partial<GameSettings>
    : DEFAULT_SETTINGS;
  const settings: GameSettings = {
    ...DEFAULT_SETTINGS,
    ...rawSettings,
    tributeLimit: clampInteger(rawSettings.tributeLimit, 12, 2, 48),
    districtCount: clampInteger(rawSettings.districtCount, 12, 1, 24),
    automaticProgression: typeof rawSettings.automaticProgression === "boolean" ? rawSettings.automaticProgression : true,
    eventIntervalSeconds: clampInteger(rawSettings.eventIntervalSeconds, 4, 2, 30),
    arenaMode: "random",
    mortality: "normal",
    progression: "organisateur",
    narrative: "prewritten"
  };

  let selectedCount = 0;
  const tributes = raw.tributes.slice(0, 48).map((entry, index) => {
    const item = (entry && typeof entry === "object" ? entry : {}) as Partial<Tribute>;
    const stats = (item.stats && typeof item.stats === "object" ? item.stats : {}) as Partial<Record<StatKey, unknown>>;
    const requestedSelection = typeof item.selectedForGame === "boolean" ? item.selectedForGame : index < settings.tributeLimit;
    const selectedForGame = requestedSelection && selectedCount < settings.tributeLimit;
    if (selectedForGame) selectedCount += 1;
    return {
      ...emptyTribute(index + 1, settings.districtCount),
      ...item,
      id: typeof item.id === "string" ? item.id : createId(),
      selectedForGame,
      name: typeof item.name === "string" ? item.name : "",
      age: Number.isFinite(item.age) ? Math.min(99, Math.max(10, Number(item.age))) : 18,
      district: Number.isFinite(item.district) ? Math.min(settings.districtCount, Math.max(1, Number(item.district))) : ((index % settings.districtCount) + 1),
      pronouns: typeof item.pronouns === "string" ? item.pronouns : "il/elle",
      portrait: typeof item.portrait === "string" ? item.portrait : "",
      description: typeof item.description === "string" ? item.description : "",
      stats: {
        force: clampStat(stats.force),
        agilite: clampStat(stats.agilite),
        intelligence: clampStat(stats.intelligence),
        survie: clampStat(stats.survie),
        charisme: clampStat(stats.charisme),
        discretion: clampStat(stats.discretion)
      },
      traits: Array.isArray(item.traits) ? item.traits.filter((trait): trait is string => typeof trait === "string").slice(0, 3) : [],
      relations: Array.isArray(item.relations) ? item.relations.filter((relation) => relation && typeof relation.targetId === "string" && isRelationType(relation.type)) : []
    } satisfies Tribute;
  });

  return { settings, tributes, simulation: parseSimulation(raw.simulation, tributes) };
}

function clampInteger(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : fallback;
}

function clampStat(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(10, Math.max(0, Math.round(number))) : 5;
}

function isRelationType(value: unknown): value is RelationType {
  return value === "alliance" || value === "amitie" || value === "rivalite" || value === "famille";
}


function parseSimulation(value: unknown, tributes: Tribute[]): SimulationState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<SimulationState>;
  const phases: SimulationPhase[] = ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale", "terminee"];
  if ((raw.status !== "running" && raw.status !== "finished") || !phases.includes(raw.phase as SimulationPhase)) return null;
  if (!Array.isArray(raw.roster)) return null;

  const knownIds = new Set(tributes.map((tribute) => tribute.id));
  const roster = raw.roster.filter((entry) =>
    entry && typeof entry.tributeId === "string" && knownIds.has(entry.tributeId) && typeof entry.alive === "boolean"
  ).map((entry) => ({
    tributeId: entry.tributeId,
    alive: entry.alive,
    condition: entry.condition === "blesse" ? "blesse" as const : "indemne" as const,
    kills: Number.isFinite(entry.kills) ? Math.max(0, Math.floor(Number(entry.kills))) : 0
  }));
  if (roster.length !== raw.roster.length || roster.length === 0) return null;

  const validPlayablePhases: PlayableSimulationPhase[] = ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale"];
  const events = (Array.isArray(raw.events) ? raw.events : []).filter((entry) =>
    entry && typeof entry.id === "string" && typeof entry.definitionId === "string" &&
    typeof entry.title === "string" && typeof entry.text === "string" &&
    validPlayablePhases.includes(entry.phase)
  ).map((entry) => ({
    id: entry.id,
    definitionId: entry.definitionId,
    title: entry.title,
    text: entry.text,
    day: Number.isFinite(entry.day) ? Math.max(1, Math.floor(Number(entry.day))) : 1,
    phase: entry.phase,
    sequence: Number.isFinite(entry.sequence) ? Math.max(1, Math.floor(Number(entry.sequence))) : 1,
    participantIds: Array.isArray(entry.participantIds) ? entry.participantIds.filter((id): id is string => typeof id === "string" && knownIds.has(id)) : [],
    outcome: (["neutre", "elimination", "alliance", "blessure", "soin"] as const).includes(entry.outcome) ? entry.outcome : "neutre",
    ...(typeof entry.eliminatedTributeId === "string" && knownIds.has(entry.eliminatedTributeId) ? { eliminatedTributeId: entry.eliminatedTributeId } : {}),
    createdAt: typeof entry.createdAt === "string" ? entry.createdAt : new Date(0).toISOString()
  }));

  const alliances = (Array.isArray(raw.alliances) ? raw.alliances : []).filter((entry) =>
    entry && Array.isArray(entry.memberIds) && entry.memberIds.length === 2 &&
    typeof entry.memberIds[0] === "string" && typeof entry.memberIds[1] === "string" &&
    entry.memberIds[0] !== entry.memberIds[1] && knownIds.has(entry.memberIds[0]) && knownIds.has(entry.memberIds[1])
  ).map((entry) => ({
    memberIds: [entry.memberIds[0], entry.memberIds[1]] as [string, string],
    formedAtSequence: Number.isFinite(entry.formedAtSequence) ? Math.max(0, Math.floor(Number(entry.formedAtSequence))) : 1
  }));

  const winnerTributeId = typeof raw.winnerTributeId === "string" && knownIds.has(raw.winnerTributeId) ? raw.winnerTributeId : null;
  return {
    id: typeof raw.id === "string" ? raw.id : createId(),
    status: raw.status,
    phase: raw.phase as SimulationPhase,
    day: Number.isFinite(raw.day) ? Math.max(1, Math.floor(Number(raw.day))) : 1,
    phaseEventCount: Number.isFinite(raw.phaseEventCount) ? Math.max(0, Math.floor(Number(raw.phaseEventCount))) : 0,
    sequence: Number.isFinite(raw.sequence) ? Math.max(1, Math.floor(Number(raw.sequence))) : events.length,
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : new Date(0).toISOString(),
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date(0).toISOString(),
    roster,
    alliances,
    events,
    winnerTributeId
  };
}
