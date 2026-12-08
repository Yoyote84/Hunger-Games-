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
  arenaMode: "random";
  mortality: "normal";
  progression: "organisateur";
  weather: boolean;
  narrative: "prewritten";
  autoSave: boolean;
}

export interface GameState {
  settings: GameSettings;
  tributes: Tribute[];
}

export const DEFAULT_SETTINGS: GameSettings = {
  tributeLimit: 12,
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

export function emptyTribute(slot = 1): Tribute {
  return {
    id: createId(),
    name: "",
    age: 18,
    district: Math.min(12, Math.max(1, slot)),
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

  const tributes = raw.tributes.map((entry, index) => {
    const item = (entry && typeof entry === "object" ? entry : {}) as Partial<Tribute>;
    const stats = (item.stats && typeof item.stats === "object" ? item.stats : {}) as Partial<Record<StatKey, unknown>>;
    return {
      ...emptyTribute(index + 1),
      ...item,
      id: typeof item.id === "string" ? item.id : createId(),
      name: typeof item.name === "string" ? item.name : "",
      age: Number.isFinite(item.age) ? Math.min(99, Math.max(10, Number(item.age))) : 18,
      district: Number.isFinite(item.district) ? Math.min(12, Math.max(1, Number(item.district))) : ((index % 12) + 1),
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

  const settings = raw.settings && typeof raw.settings === "object" ? raw.settings : DEFAULT_SETTINGS;
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      ...settings,
      tributeLimit: 12,
      arenaMode: "random",
      mortality: "normal",
      progression: "organisateur",
      narrative: "prewritten"
    },
    tributes
  };
}

function clampStat(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(10, Math.max(0, Math.round(number))) : 5;
}

function isRelationType(value: unknown): value is RelationType {
  return value === "alliance" || value === "amitie" || value === "rivalite" || value === "famille";
}
