import { normalizeCustomEvents } from "../simulation/custom-events.ts";
import { normalizeRelationshipDynamics } from "./relationships.ts";
import { getItemProfile } from "./tribute-state.ts";
export const STORAGE_KEY = "hunger-games-multiplayer:v1";
export const DISTRICT_COUNT = 12;

export type GameMode = "solo" | "multijoueur";

/** Retourne une clé de sauvegarde propre au mode et, en ligne, au salon. */
export function getGameStorageKey(mode: GameMode, roomId?: string | null): string | null {
  if (mode === "solo") return STORAGE_KEY;
  return roomId ? STORAGE_KEY + ":room:" + roomId : null;
}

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

export type ArenaBiomeId =
  | "foret_boreale" | "desert_rouge" | "toundra" | "marais"
  | "volcan" | "cite_ruinee" | "prairie_florale" | "haute_montagne"
  | "jungle" | "littoral" | "canyon" | "plaine_salee";
export type ArenaWeatherId = "clair" | "pluie" | "orage" | "brouillard" | "neige" | "canicule" | "vent" | "cendres" | "grele" | "gel";

export interface ArenaWeatherState {
  id: ArenaWeatherId;
  label: string;
  icon: string;
  description: string;
  temperatureC: number;
  intensity: "faible" | "moderee" | "forte";
}
export interface ArenaWeatherHistoryEntry { day: number; weather: ArenaWeatherState; }
export interface ArenaResource {
  id: string;
  label: string;
  description: string;
  abundance: "rare" | "moderee" | "abondante";
}
export interface ArenaHazard {
  id: string;
  label: string;
  description: string;
  severity: "moderee" | "elevee" | "extreme";
}
export interface ArenaState {
  biomeId: ArenaBiomeId;
  biomeName: string;
  arenaName: string;
  description: string;
  climate: string;
  weatherEnabled: boolean;
  weather: ArenaWeatherState;
  weatherHistory: ArenaWeatherHistoryEntry[];
  generatedAt: string;
  resources: ArenaResource[];
  hazards: ArenaHazard[];
}

export interface Relationship {
  targetId: string;
  type: RelationType;
}

export type RelationshipEffect = "confiance" | "solidarite" | "trahison" | "agression" | "reconciliation";
export type RelationshipCondition = "proche" | "tendue" | "hostile";

export interface RelationshipDynamics {
  memberIds: [string, string];
  trust: number;
  tension: number;
  familiarity: number;
  sharedActs: number;
  lastInteractionSequence: number;
  lastEffect: RelationshipEffect | null;
}

export interface RelationshipChange {
  memberIds: [string, string];
  effect: RelationshipEffect;
  trustBefore: number;
  trustAfter: number;
  tensionBefore: number;
  tensionAfter: number;
  familiarityBefore: number;
  familiarityAfter: number;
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
  biography?: string[];
}

export interface GameSettings {
  tributeLimit: number;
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
export type InventoryCategory = "eau" | "nourriture" | "medecine" | "outil" | "arme" | "protection" | "materiau" | "equipement" | "autre";
export type InventorySource = "arena" | "sponsor" | "starter" | "custom" | "transfert";
export interface InventoryStack { itemId: string; label: string; category: InventoryCategory; quantity: number; unitWeightKg: number; source: InventorySource; acquiredAtSequence: number; }
export interface EquipmentLoadout { backpackItemId: string | null; weaponItemId: string | null; protectionItemId: string | null; toolItemIds: string[]; }
export interface TributeNeeds { hunger: number; thirst: number; fatigue: number; health: number; morale: number; exposure: number; }
export interface TributeWound { id: string; kind: string; location: string; severity: "legere" | "moderee" | "grave"; pain: number; recovery: number; }
export interface CustomEventConditions {
  minDay?: number; maxDay?: number; minLiving?: number; maxLiving?: number;
  biomeIds?: ArenaBiomeId[]; weatherIds?: ArenaWeatherId[];
  requiresWounded?: boolean; requiresAlliance?: boolean; requiresRivalry?: boolean;
  minHunger?: number; maxHunger?: number;
  minThirst?: number; maxThirst?: number;
  minFatigue?: number; maxFatigue?: number;
  minHealth?: number; maxHealth?: number;
  minMorale?: number; maxMorale?: number;
  minExposure?: number; maxExposure?: number;
  requiredTraits?: string[]; excludedTraits?: string[]; requiredItems?: string[];
}
export interface CustomSimulationEvent {
  id: string; title: string; phase: PlayableSimulationPhase; weight: number;
  effect: "neutre" | "elimination" | "alliance" | "blessure" | "soin" | "ressource";
  template: string; actorStat?: StatKey; targetRequired?: boolean;
  resourceId?: string; resourceLabel?: string; conditions?: CustomEventConditions;
  relationshipEffect?: RelationshipEffect;
  relationshipCondition?: RelationshipCondition;
}
export type SimulationOutcome = "neutre" | "elimination" | "alliance" | "blessure" | "soin" | "ressource" | "cadeau_sponsor";

export interface SimulatedTribute {
  tributeId: string;
  alive: boolean;
  condition: SimulationCondition;
  kills: number;
  resources: string[];
  sponsorItems: string[];
  inventory?: InventoryStack[];
  equipment?: EquipmentLoadout;
  needs?: TributeNeeds;
  wounds?: TributeWound[];
}

export interface SponsorDeliveryRecord {
  id: string;
  tributeId: string;
  giftId: string;
  giftName: string;
  mentorName: string;
  cost: number;
  day: number;
  createdAt: string;
}

export interface SponsorDistrictFund {
  balance: number;
  totalReceived: number;
  totalSpent: number;
  transferredIn: number;
  transferredOut: number;
  lastFundingDay: number;
}

export interface SponsorCreditTransfer {
  id: string;
  fromDistrict: number;
  toDistrict: number;
  amount: number;
  day: number;
  createdAt: string;
}

export interface SponsorCampaignState {
  fundsByDistrict: Record<string, SponsorDistrictFund>;
  legacyReserve: SponsorDistrictFund | null;
  deliveries: SponsorDeliveryRecord[];
  transfers: SponsorCreditTransfer[];
}

export interface SponsorPresentationFavorite {
  tributeId: string;
  name: string;
  district: number;
  votes: number;
  percentage: number;
}

export interface SponsorPresentationDecision {
  sponsorName: string;
  focus: string;
  tributeId: string | null;
  tributeName: string | null;
  district: number | null;
  allocatedCredits: number;
}

export interface SponsorPresentationState {
  preparedAt: string;
  totalVotes: number;
  favorites: SponsorPresentationFavorite[];
  decisions: SponsorPresentationDecision[];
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
  resourceId?: string;
  hazardId?: string;
  giftId?: string;
  giftCost?: number;
  mentorName?: string;
  sponsorName?: string;
  createdAt: string;
  consequences?: string[];
  relationshipChange?: RelationshipChange;
}

export type MentorStrategyId = "equilibree" | "prudente" | "discrete" | "diplomate" | "opportuniste" | "offensive";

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
  /** Instantané complet pour retrouver les participants même s'ils ne sont pas dans un registre. */
  participantTributes: Tribute[];
  origin: SimulationOrigin;
  /** District contrôlé par le joueur mentor ; null en Multijoueur où chaque district a son mentor joueur. */
  mentorDistrict?: number | null;
  memorialEligibleTributeIds: string[];
  arena: ArenaState;
  sponsorship: SponsorCampaignState;
  sponsorPresentation?: SponsorPresentationState;
  alliances: SimulationAlliance[];
  relationshipDynamics?: RelationshipDynamics[];
  events: SimulationEventLog[];
  winnerTributeId: string | null;
  randomSeed?: number;
  randomCursor?: number;
  customEvents?: CustomSimulationEvent[];
  /** Doctrine comportementale choisie par chaque mentor ; elle pondère les décisions autonomes sans imposer d'action. */
  mentorStrategies?: Record<string, MentorStrategyId>;
}
export interface EditionArchiveRecord { id: string; archivedAt: string; simulation: SimulationState; }

export type SimulationOrigin = "solo" | "creative" | "multijoueur";

export interface MemorialRecord {
  id: string;
  tribute: Tribute;
  district: number;
  simulationId: string;
  origin: "solo" | "multijoueur";
  day: number;
  phase: PlayableSimulationPhase;
  eventTitle: string;
  eventText: string;
  recordedAt: string;
}

export interface GameState {
  settings: GameSettings;
  /** Personnage personnel affecté au district en Solo ; roster partagé en Multi. */
  tributes: Tribute[];
  /** Fiches personnelles en attente d'affectation à un district Solo. */
  unassignedTributes: Tribute[];
  /** Collection persistante et indépendante du mode Créatif. */
  creativeTributes: Tribute[];
  /** Registre commémoratif local en Solo ; les identifiants retirés protègent le roster partagé en Multi. */
  memorial: MemorialRecord[];
  /** Identifiants éliminés dans une édition multijoueur, interdits de réinscription dans cette salle. */
  retiredMultiplayerTributeIds: string[];
  simulation: SimulationState | null;
  creativeSimulation: SimulationState | null;
  completedEditions?: EditionArchiveRecord[];
}

/** Retourne uniquement les fiches nommées et cochées du registre Créatif transmis. */
export function getSelectedCreativeTributes(creativeTributes: readonly Tribute[]): Tribute[] {
  return creativeTributes.filter((tribute) =>
    tribute.selectedForGame && typeof tribute.name === "string" && tribute.name.trim().length > 0
  );
}

/** Retourne uniquement les fiches nommées conservées en réserve dans le registre Créatif. */
export function getReservedCreativeTributes(creativeTributes: readonly Tribute[]): Tribute[] {
  return creativeTributes.filter((tribute) =>
    !tribute.selectedForGame && typeof tribute.name === "string" && tribute.name.trim().length > 0
  );
}

/** Retourne toutes les fiches Créatives nommées d'un district, sans limite à un seul personnage. */
export function getCreativeTributesForDistrict(creativeTributes: readonly Tribute[], district: number): Tribute[] {
  return creativeTributes.filter((tribute) =>
    tribute.district === district && typeof tribute.name === "string" && tribute.name.trim().length > 0
  );
}

export const DEFAULT_SETTINGS: GameSettings = {
  tributeLimit: 12,
  automaticProgression: true,
  eventIntervalSeconds: 15,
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
    selectedForGame: true,
    name: "",
    age: 18,
    district: Math.min(DISTRICT_COUNT, Math.max(1, slot)),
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
    creativeSimulation: null,
    completedEditions: [],
    tributes: [],
    unassignedTributes: [],
    creativeTributes: [],
    memorial: [],
    retiredMultiplayerTributeIds: []
  };
}

/**
 * Une nouvelle salle en ligne ne récupère jamais le roster local de l'organisateur.
 * Elle démarre sans tribut, avec deux participants minimum ; le nombre total
 * grandit uniquement lorsque des mentors inscrivent leurs propres tributs.
 */
export function createMultiplayerRoomGame(): GameState {
  return {
    settings: { ...DEFAULT_SETTINGS, tributeLimit: 2 },
    tributes: [],
    unassignedTributes: [],
    creativeTributes: [],
    memorial: [],
    retiredMultiplayerTributeIds: [],
    simulation: null,
    creativeSimulation: null,
    completedEditions: []
  };
}

/**
 * Inscrit un tribut venant d'un compte joueur dans le roster commun.
 * Le tribut du mentor rejoint le registre commun. La capacité augmente avec
 * les participants inscrits, sans créer de tributs artificiels.
 */
export function registerPlayerTribute(game: GameState, tribute: Tribute): GameState {
  if (game.retiredMultiplayerTributeIds.includes(tribute.id)) {
    throw new Error("Ce tribut a déjà été éliminé dans cette édition et ne peut plus être inscrit.");
  }
  if (!tribute.name.trim()) throw new Error("Le tribut doit avoir un nom avant son inscription.");
  const tributes = [...game.tributes];
  const existingIndex = tributes.findIndex((entry) => entry.id === tribute.id);

  if (existingIndex >= 0) {
    tributes[existingIndex] = { ...tribute, selectedForGame: true };
  } else {
    let emptyIndex = tributes.findIndex((entry) => entry.selectedForGame && !entry.name.trim());
    if (emptyIndex < 0) emptyIndex = tributes.findIndex((entry) => !entry.name.trim());

    if (emptyIndex >= 0) {
      tributes[emptyIndex] = { ...tribute, selectedForGame: true };
    } else if (tributes.length < 48) {
      tributes.push({ ...tribute, selectedForGame: true });
    } else {
      throw new Error("La partie contient déjà 48 tributs. Il faut libérer une place avant une nouvelle inscription.");
    }
  }

  const selectedCount = tributes.filter((entry) => entry.selectedForGame).length;
  if (selectedCount > 48) throw new Error("La partie ne peut pas dépasser 48 tributs.");
  return {
    ...game,
    settings: {
      ...game.settings,
      tributeLimit: Math.max(game.settings.tributeLimit, selectedCount)
    },
    tributes
  };
}

/** Retire définitivement du registre Solo les fiches touchées par une mort en Multijoueur. */
export function removeTributesFromSoloRegistry(game: GameState, tributeIds: readonly string[]): GameState {
  const retiredIds = new Set(tributeIds.filter((id) => typeof id === "string" && id.trim().length > 0));
  if (retiredIds.size === 0) return game;
  const remove = (records: Tribute[]) => records
    .filter((tribute) => !retiredIds.has(tribute.id))
    .map((tribute) => ({
      ...tribute,
      relations: tribute.relations.filter((relation) => !retiredIds.has(relation.targetId))
    }));
  return {
    ...game,
    tributes: remove(game.tributes),
    unassignedTributes: remove(game.unassignedTributes)
  };
}

/** Retire un tribut éliminé du roster jouable, tout en gardant son instantané dans la simulation. */
export function retireMultiplayerTributeFromRoster(game: GameState, tributeId: string): GameState {
  if (!tributeId.trim()) return game;
  const retiredIds = new Set(game.retiredMultiplayerTributeIds);
  retiredIds.add(tributeId);
  return {
    ...game,
    tributes: game.tributes.filter((tribute) => tribute.id !== tributeId),
    retiredMultiplayerTributeIds: Array.from(retiredIds).slice(-500)
  };
}

function parseTributeRecords(value: unknown, selectionLimit: number, defaultSelected: boolean): Tribute[] {
  const records = Array.isArray(value)
    ? value.filter((entry) => entry && typeof entry.name === "string" && entry.name.trim().length > 0).slice(0, 48)
    : [];
  let selectedCount = 0;
  return records.map((entry, index) => {
    const item = (entry && typeof entry === "object" ? entry : {}) as Partial<Tribute>;
    const stats = (item.stats && typeof item.stats === "object" ? item.stats : {}) as Partial<Record<StatKey, unknown>>;
    const requestedSelection = typeof item.selectedForGame === "boolean"
      ? item.selectedForGame
      : defaultSelected && index < selectionLimit;
    const selectedForGame = requestedSelection && selectedCount < selectionLimit;
    if (selectedForGame) selectedCount += 1;
    return {
      ...emptyTribute(index + 1),
      ...item,
      id: typeof item.id === "string" ? item.id : createId(),
      selectedForGame,
      name: typeof item.name === "string" ? item.name : "",
      age: Number.isFinite(item.age) ? Math.min(99, Math.max(10, Number(item.age))) : 18,
      district: Number.isFinite(item.district) ? Math.min(DISTRICT_COUNT, Math.max(1, Number(item.district))) : ((index % DISTRICT_COUNT) + 1),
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
      relations: Array.isArray(item.relations) ? item.relations.filter((relation) => relation && typeof relation.targetId === "string" && isRelationType(relation.type)) : [],
      ...(Array.isArray(item.biography) ? {
        biography: item.biography.filter((paragraph): paragraph is string => typeof paragraph === "string").slice(0, 32)
      } : {})
    } satisfies Tribute;
  });
}

function parseMemorialRecords(value: unknown): MemorialRecord[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry, index) => {
    if (!entry || typeof entry !== "object") return [];
    const raw = entry as Partial<MemorialRecord>;
    const tribute = parseTributeRecords([raw.tribute], 48, false)[0];
    const validPhase = raw.phase === "bain_de_sang" || raw.phase === "jour" || raw.phase === "nuit" || raw.phase === "ravitaillement" || raw.phase === "finale";
    if (!tribute || !validPhase) return [];
    return [{
      id: typeof raw.id === "string" ? raw.id : "memorial-" + index,
      tribute,
      district: tribute.district,
      simulationId: typeof raw.simulationId === "string" ? raw.simulationId : "ancienne-edition",
      origin: raw.origin === "multijoueur" ? "multijoueur" as const : "solo" as const,
      day: Number.isFinite(raw.day) ? Math.max(1, Math.floor(Number(raw.day))) : 1,
      phase: raw.phase as PlayableSimulationPhase,
      eventTitle: typeof raw.eventTitle === "string" ? raw.eventTitle.slice(0, 120) : "Élimination",
      eventText: typeof raw.eventText === "string" ? raw.eventText.slice(0, 1200) : "",
      recordedAt: typeof raw.recordedAt === "string" ? raw.recordedAt : new Date(0).toISOString()
    }];
  }).slice(-500);
}

/** Migration utilisée uniquement pour une sauvegarde Solo : un seul personnage reste affecté. */
export function normalizeSoloGame(game: GameState): GameState {
  if (game.tributes.length <= 1) return game;
  const [player, ...extras] = game.tributes;
  const known = new Set(game.unassignedTributes.map((tribute) => tribute.id));
  const migrated = extras.filter((tribute) => !known.has(tribute.id)).map((tribute) => ({
    ...tribute,
    selectedForGame: false
  }));
  return {
    ...game,
    tributes: player ? [player] : [],
    unassignedTributes: [...game.unassignedTributes, ...migrated]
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
    automaticProgression: typeof rawSettings.automaticProgression === "boolean" ? rawSettings.automaticProgression : true,
    eventIntervalSeconds: clampInteger(rawSettings.eventIntervalSeconds, 15, 8, 60),
    arenaMode: "random",
    mortality: "normal",
    progression: "organisateur",
    narrative: "prewritten",
    weather: typeof rawSettings.weather === "boolean" ? rawSettings.weather : true
  };

  const tributes = parseTributeRecords(raw.tributes, settings.tributeLimit, true);
  const unassignedTributes = parseTributeRecords(raw.unassignedTributes, 0, false);
  const creativeTributes = parseTributeRecords(raw.creativeTributes, 48, false);
  const memorial = parseMemorialRecords(raw.memorial);
  const retiredMultiplayerTributeIds = Array.isArray(raw.retiredMultiplayerTributeIds)
    ? Array.from(new Set(raw.retiredMultiplayerTributeIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))).slice(-500)
    : [];
  const allSavedTributes = [...tributes, ...unassignedTributes, ...creativeTributes];

  return {
    settings,
    tributes,
    unassignedTributes,
    creativeTributes,
    memorial,
    retiredMultiplayerTributeIds,
    simulation: parseSimulation(raw.simulation, allSavedTributes),
    creativeSimulation: parseSimulation(raw.creativeSimulation, allSavedTributes),
    completedEditions: parseEditionArchives(raw.completedEditions, allSavedTributes)
  };
}


function clampNeedValue(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : fallback;
}

function parseEditionArchives(value: unknown, savedTributes: Tribute[]): EditionArchiveRecord[] {
  if (!Array.isArray(value)) return [];
  const records: EditionArchiveRecord[] = [];
  const seen = new Set<string>();
  for (const rawEntry of value) {
    if (!rawEntry || typeof rawEntry !== "object") continue;
    const entry = rawEntry as Partial<EditionArchiveRecord>;
    const simulation = parseSimulation(entry.simulation, savedTributes);
    if (!simulation || simulation.status !== "finished" || seen.has(simulation.id)) continue;
    seen.add(simulation.id);
    records.push({ id: simulation.id, archivedAt: typeof entry.archivedAt === "string" ? entry.archivedAt : simulation.updatedAt, simulation });
  }
  return records.slice(-500);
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

const ARENA_BIOME_IDS: ArenaBiomeId[] = [
  "foret_boreale", "desert_rouge", "toundra", "marais", "volcan", "cite_ruinee",
  "prairie_florale", "haute_montagne", "jungle", "littoral", "canyon", "plaine_salee"
];
const ARENA_WEATHER_IDS: ArenaWeatherId[] = ["clair", "pluie", "orage", "brouillard", "neige", "canicule", "vent", "cendres", "grele", "gel"];

export function createLegacyArena(): ArenaState {
  const weather: ArenaWeatherState = {
    id: "clair", label: "Ciel calme", icon: "☀",
    description: "La météo dynamique n'était pas enregistrée dans cette ancienne sauvegarde.",
    temperatureC: 18, intensity: "faible"
  };
  return {
    biomeId: "foret_boreale", biomeName: "Forêt boréale",
    arenaName: "Arène d'une partie existante",
    description: "Cette partie a été créée avant le générateur d'arènes. Son historique est conservé ; cette arène de transition n'est pas un nouveau tirage.",
    climate: "Tempéré", weatherEnabled: false, weather,
    weatherHistory: [{ day: 1, weather }], generatedAt: new Date(0).toISOString(),
    resources: [
      { id: "forest_berries", label: "Baies sauvages", description: "Quelques fruits comestibles.", abundance: "moderee" },
      { id: "forest_water", label: "Eau de source", description: "Une réserve d'eau potable.", abundance: "moderee" },
      { id: "forest_herbs", label: "Plantes médicinales", description: "De quoi nettoyer une blessure.", abundance: "rare" }
    ],
    hazards: [
      { id: "forest_roots", label: "Racines traîtresses", description: "Des racines cachées sous les feuilles.", severity: "moderee" },
      { id: "forest_predators", label: "Prédateurs", description: "Des animaux rôdent à la lisière.", severity: "elevee" }
    ],

  };
}

function parseArenaWeather(value: unknown, fallback: ArenaWeatherState): ArenaWeatherState {
  if (!value || typeof value !== "object") return fallback;
  const raw = value as Partial<ArenaWeatherState>;
  const validIntensity = raw.intensity === "faible" || raw.intensity === "moderee" || raw.intensity === "forte";
  return {
    id: ARENA_WEATHER_IDS.includes(raw.id as ArenaWeatherId) ? raw.id as ArenaWeatherId : fallback.id,
    label: typeof raw.label === "string" ? raw.label.slice(0, 80) : fallback.label,
    icon: typeof raw.icon === "string" ? raw.icon.slice(0, 8) : fallback.icon,
    description: typeof raw.description === "string" ? raw.description.slice(0, 240) : fallback.description,
    temperatureC: Number.isFinite(raw.temperatureC) ? Math.min(60, Math.max(-60, Math.round(Number(raw.temperatureC)))) : fallback.temperatureC,
    intensity: validIntensity ? raw.intensity as ArenaWeatherState["intensity"] : fallback.intensity
  };
}

function parseArena(value: unknown): ArenaState {
  const fallback = createLegacyArena();
  if (!value || typeof value !== "object") return fallback;
  const raw = value as Partial<ArenaState>;
  const weather = parseArenaWeather(raw.weather, fallback.weather);
  const resources = Array.isArray(raw.resources)
    ? raw.resources.filter((entry) => entry && typeof entry.id === "string" && typeof entry.label === "string")
      .slice(0, 20).map((entry): ArenaResource => ({
        id: entry.id.slice(0, 80), label: entry.label.slice(0, 80),
        description: typeof entry.description === "string" ? entry.description.slice(0, 240) : "",
        abundance: entry.abundance === "rare" || entry.abundance === "abondante" ? entry.abundance : "moderee"
      }))
    : fallback.resources;
  const hazards = Array.isArray(raw.hazards)
    ? raw.hazards.filter((entry) => entry && typeof entry.id === "string" && typeof entry.label === "string")
      .slice(0, 20).map((entry): ArenaHazard => ({
        id: entry.id.slice(0, 80), label: entry.label.slice(0, 80),
        description: typeof entry.description === "string" ? entry.description.slice(0, 240) : "",
        severity: entry.severity === "elevee" || entry.severity === "extreme" ? entry.severity : "moderee"
      }))
    : fallback.hazards;
  const weatherHistory = Array.isArray(raw.weatherHistory)
    ? raw.weatherHistory.filter((entry) => entry && Number.isFinite(entry.day) && entry.day >= 1)
      .slice(-30).map((entry) => ({ day: Math.floor(entry.day), weather: parseArenaWeather(entry.weather, weather) }))
    : [{ day: 1, weather }];
  return {
    biomeId: ARENA_BIOME_IDS.includes(raw.biomeId as ArenaBiomeId) ? raw.biomeId as ArenaBiomeId : fallback.biomeId,
    biomeName: typeof raw.biomeName === "string" ? raw.biomeName.slice(0, 80) : fallback.biomeName,
    arenaName: typeof raw.arenaName === "string" ? raw.arenaName.slice(0, 100) : fallback.arenaName,
    description: typeof raw.description === "string" ? raw.description.slice(0, 500) : fallback.description,
    climate: typeof raw.climate === "string" ? raw.climate.slice(0, 80) : fallback.climate,
    weatherEnabled: typeof raw.weatherEnabled === "boolean" ? raw.weatherEnabled : false,
    weather,
    weatherHistory: weatherHistory.length ? weatherHistory : [{ day: 1, weather }],
    generatedAt: typeof raw.generatedAt === "string" ? raw.generatedAt : fallback.generatedAt,
    resources: resources.length ? resources : fallback.resources,
    hazards: hazards.length ? hazards : fallback.hazards
  };
}


function parseSimulation(value: unknown, savedTributes: Tribute[]): SimulationState | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<SimulationState>;
  const phases: SimulationPhase[] = ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale", "terminee"];
  const simulationId=typeof raw.id==="string"&&raw.id.trim()?raw.id:createId();
  const arena=parseArena(raw.arena);
  if ((raw.status !== "running" && raw.status !== "finished") || !phases.includes(raw.phase as SimulationPhase)) return null;
  if (!Array.isArray(raw.roster)) return null;

  const snapshotTributes = parseTributeRecords(raw.participantTributes, 48, false);
  const participantTributes = snapshotTributes.length
    ? snapshotTributes
    : savedTributes.filter((tribute) => raw.roster?.some((entry) => entry?.tributeId === tribute.id));
  const allTributes = [...savedTributes, ...participantTributes];
  const knownIds = new Set(allTributes.map((tribute) => tribute.id));
  const roster = raw.roster.filter((entry) =>
    entry && typeof entry.tributeId === "string" && knownIds.has(entry.tributeId) && typeof entry.alive === "boolean"
  ).map((entry) => {
    const resources = Array.isArray(entry.resources) ? entry.resources.filter((item): item is string => typeof item === "string") : [];
    const sponsorItems = Array.isArray(entry.sponsorItems) ? entry.sponsorItems.filter((item): item is string => typeof item === "string") : [];
    const rawInventory = Array.isArray(entry.inventory) ? entry.inventory : [];
    const inventory: InventoryStack[] = rawInventory.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const stack = item as Partial<InventoryStack>;
      if (typeof stack.itemId !== "string" || !stack.itemId.trim()) return [];
      const categories: InventoryCategory[] = ["eau", "nourriture", "medecine", "outil", "arme", "protection", "materiau", "equipement", "autre"];
      const sources: InventorySource[] = ["arena", "sponsor", "starter", "custom", "transfert"];
      const quantity = Number(stack.quantity);
      const weight = Number(stack.unitWeightKg);
      return [{
        itemId: stack.itemId.slice(0, 100),
        label: typeof stack.label === "string" ? stack.label.slice(0, 120) : stack.itemId.slice(0, 100),
        category: categories.includes(stack.category as InventoryCategory) ? stack.category as InventoryCategory : "autre",
        quantity: Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 1,
        unitWeightKg: Number.isFinite(weight) ? Math.min(10000, Math.max(0, weight)) : 0.4,
        source: sources.includes(stack.source as InventorySource) ? stack.source as InventorySource : "arena",
        acquiredAtSequence: Number.isFinite(stack.acquiredAtSequence) ? Math.max(0, Math.floor(Number(stack.acquiredAtSequence))) : 0
      }];
    });
    const legacy = new Map<string, { quantity: number; source: InventorySource }>();
    if (inventory.length === 0) {
      for (const id of resources) {
        const previous = legacy.get(id) ?? { quantity: 0, source: "arena" as InventorySource };
        legacy.set(id, { quantity: previous.quantity + 1, source: previous.source });
      }
      for (const id of sponsorItems) {
        const key = "sponsor:" + id;
        const previous = legacy.get(key) ?? { quantity: 0, source: "sponsor" as InventorySource };
        legacy.set(key, { quantity: previous.quantity + 1, source: previous.source });
      }
    }
    const migratedInventory: InventoryStack[] = [...inventory];
    for (const [key, value] of legacy) {
      const sponsor = key.startsWith("sponsor:");
      const itemId = sponsor ? key.slice(8) : key;
      const profile = getItemProfile(itemId);
      migratedInventory.push({
        itemId, label: itemId, category: profile.category,
        quantity: value.quantity, unitWeightKg: profile.weightKg, source: value.source, acquiredAtSequence: 0
      });
    }
    const rawNeeds = entry.needs && typeof entry.needs === "object" ? entry.needs as Partial<TributeNeeds> : {};
    const needs: TributeNeeds = {
      hunger: clampNeedValue(rawNeeds.hunger, 8),
      thirst: clampNeedValue(rawNeeds.thirst, 8),
      fatigue: clampNeedValue(rawNeeds.fatigue, 5),
      health: clampNeedValue(rawNeeds.health, entry.condition === "blesse" ? 60 : 100),
      morale: clampNeedValue(rawNeeds.morale, 65),
      exposure: clampNeedValue(rawNeeds.exposure, 0)
    };
    const equipmentRaw = entry.equipment && typeof entry.equipment === "object" ? entry.equipment as Partial<EquipmentLoadout> : {};
    const equipment: EquipmentLoadout = {
      backpackItemId: typeof equipmentRaw.backpackItemId === "string" ? equipmentRaw.backpackItemId : null,
      weaponItemId: typeof equipmentRaw.weaponItemId === "string" ? equipmentRaw.weaponItemId : null,
      protectionItemId: typeof equipmentRaw.protectionItemId === "string" ? equipmentRaw.protectionItemId : null,
      toolItemIds: Array.isArray(equipmentRaw.toolItemIds) ? equipmentRaw.toolItemIds.filter((id): id is string => typeof id === "string") : []
    };
    const wounds: TributeWound[] = Array.isArray(entry.wounds) ? entry.wounds.flatMap((wound, index) => {
      if (!wound || typeof wound !== "object") return [];
      const item = wound as Partial<TributeWound>;
      const severities: TributeWound["severity"][] = ["legere", "moderee", "grave"];
      return [{
        id: typeof item.id === "string" ? item.id : entry.tributeId + ":wound:" + index,
        kind: typeof item.kind === "string" ? item.kind.slice(0, 80) : "traumatisme",
        location: typeof item.location === "string" ? item.location.slice(0, 80) : "indeterminee",
        severity: severities.includes(item.severity as TributeWound["severity"]) ? item.severity as TributeWound["severity"] : "moderee",
        pain: clampNeedValue(item.pain, 25),
        recovery: clampNeedValue(item.recovery, 0)
      }];
    }) : entry.condition === "blesse" ? [{
      id: entry.tributeId + ":blessure-ancienne", kind: "blessure héritée", location: "indeterminee",
      severity: "moderee", pain: 45, recovery: 0
    }] : [];
    return {
      tributeId: entry.tributeId,
      alive: entry.alive,
      condition: entry.condition === "blesse" || wounds.length > 0 || needs.health < 70 ? "blesse" as const : "indemne" as const,
      kills: Number.isFinite(entry.kills) ? Math.max(0, Math.floor(Number(entry.kills))) : 0,
      resources, sponsorItems, inventory: migratedInventory, equipment, needs, wounds
    };
  });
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
    outcome: (["neutre", "elimination", "alliance", "blessure", "soin", "ressource", "cadeau_sponsor"] as const).includes(entry.outcome) ? entry.outcome : "neutre",
    ...(Array.isArray(entry.consequences) ? { consequences: entry.consequences.filter((item): item is string => typeof item === "string").slice(0, 20).map((item) => item.slice(0, 240)) } : {}),
    ...(entry.relationshipChange && typeof entry.relationshipChange === "object" &&
      Array.isArray(entry.relationshipChange.memberIds) && entry.relationshipChange.memberIds.length === 2 &&
      entry.relationshipChange.memberIds.every((id) => typeof id === "string" && knownIds.has(id)) &&
      entry.relationshipChange.memberIds[0] !== entry.relationshipChange.memberIds[1] &&
      ["confiance", "solidarite", "trahison", "agression", "reconciliation"].includes(String(entry.relationshipChange.effect))
      ? { relationshipChange: {
          memberIds: [...entry.relationshipChange.memberIds].sort() as [string, string],
          effect: entry.relationshipChange.effect as RelationshipEffect,
          trustBefore: Number.isFinite(entry.relationshipChange.trustBefore) ? Math.max(-100, Math.min(100, Number(entry.relationshipChange.trustBefore))) : 0,
          trustAfter: Number.isFinite(entry.relationshipChange.trustAfter) ? Math.max(-100, Math.min(100, Number(entry.relationshipChange.trustAfter))) : 0,
          tensionBefore: clampNeedValue(entry.relationshipChange.tensionBefore, 0),
          tensionAfter: clampNeedValue(entry.relationshipChange.tensionAfter, 0),
          familiarityBefore: clampNeedValue(entry.relationshipChange.familiarityBefore, 0),
          familiarityAfter: clampNeedValue(entry.relationshipChange.familiarityAfter, 0)
        } } : {}),
    ...(typeof entry.eliminatedTributeId === "string" && knownIds.has(entry.eliminatedTributeId) ? { eliminatedTributeId: entry.eliminatedTributeId } : {}),
    ...(typeof entry.resourceId === "string" ? { resourceId: entry.resourceId.slice(0, 80) } : {}),
    ...(typeof entry.hazardId === "string" ? { hazardId: entry.hazardId.slice(0, 80) } : {}),
    ...(typeof entry.giftId === "string" ? { giftId: entry.giftId.slice(0, 80) } : {}),
    ...(Number.isFinite(entry.giftCost) && Number(entry.giftCost) >= 0 ? { giftCost: Math.floor(Number(entry.giftCost)) } : {}),
    ...(typeof entry.mentorName === "string" ? { mentorName: entry.mentorName.slice(0, 48) } : {}),
    ...(typeof entry.sponsorName === "string" ? { sponsorName: entry.sponsorName.slice(0, 48) } : {}),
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
  const rawSponsorship = raw.sponsorship && typeof raw.sponsorship === "object"
    ? raw.sponsorship as Partial<SponsorCampaignState> & {
        deliveries?: unknown[];
        transfers?: unknown[];
        contributions?: unknown[];
        fundsByTribute?: unknown;
        mentors?: unknown;
        balance?: unknown;
        totalReceived?: unknown;
        totalSpent?: unknown;
        lastFundingDay?: unknown;
      }
    : {};
  const simulationDay = Number.isFinite(raw.day) ? Math.max(1, Math.floor(Number(raw.day))) : 1;
  const representedDistricts = [...new Set(roster
    .map((entry) => allTributes.find((tribute) => tribute.id === entry.tributeId)?.district)
    .filter((district): district is number => typeof district === "number" && Number.isInteger(district) && district >= 1 && district <= 12))];
  const rawFundsByDistrict = rawSponsorship.fundsByDistrict && typeof rawSponsorship.fundsByDistrict === "object"
    ? rawSponsorship.fundsByDistrict as Record<string, unknown>
    : null;
  const parseFund = (value: unknown, fallbackDay: number): SponsorDistrictFund => {
    const entry = value && typeof value === "object" ? value as Partial<SponsorDistrictFund> : {};
    const balance = Number.isFinite(entry.balance) ? Math.min(1_000_000_000, Math.max(0, Math.floor(Number(entry.balance)))) : 0;
    return {
      balance,
      totalReceived: Number.isFinite(entry.totalReceived) ? Math.min(1_000_000_000, Math.max(balance, Math.floor(Number(entry.totalReceived)))) : balance,
      totalSpent: Number.isFinite(entry.totalSpent) ? Math.min(1_000_000_000, Math.max(0, Math.floor(Number(entry.totalSpent)))) : 0,
      transferredIn: Number.isFinite(entry.transferredIn) ? Math.min(1_000_000_000, Math.max(0, Math.floor(Number(entry.transferredIn)))) : 0,
      transferredOut: Number.isFinite(entry.transferredOut) ? Math.min(1_000_000_000, Math.max(0, Math.floor(Number(entry.transferredOut)))) : 0,
      lastFundingDay: Number.isFinite(entry.lastFundingDay) ? Math.min(simulationDay, Math.max(1, Math.floor(Number(entry.lastFundingDay)))) : fallbackDay
    };
  };
  const fundsByDistrict: Record<string, SponsorDistrictFund> = {};
  for (const district of representedDistricts) {
    const key = String(district);
    fundsByDistrict[key] = rawFundsByDistrict && key in rawFundsByDistrict
      ? parseFund(rawFundsByDistrict[key], simulationDay)
      : { balance: 2_000, totalReceived: 2_000, totalSpent: 0, transferredIn: 0, transferredOut: 0, lastFundingDay: simulationDay };
  }
  // Les sauvegardes 0.6.2 avaient une réserve unique : elle sera affectée au district choisi par le mentor.
  const legacyReserve = rawSponsorship.legacyReserve && typeof rawSponsorship.legacyReserve === "object"
    ? parseFund(rawSponsorship.legacyReserve, simulationDay)
    : !rawFundsByDistrict && Number.isFinite(rawSponsorship.balance)
      ? parseFund({
          balance: rawSponsorship.balance,
          totalReceived: rawSponsorship.totalReceived,
          totalSpent: rawSponsorship.totalSpent,
          lastFundingDay: rawSponsorship.lastFundingDay
        }, simulationDay)
      : null;
  const deliveries = Array.isArray(rawSponsorship.deliveries)
    ? rawSponsorship.deliveries.filter((entry) => entry && typeof entry.tributeId === "string" && knownIds.has(entry.tributeId) && typeof entry.giftId === "string" && typeof entry.giftName === "string" && Number.isFinite(entry.cost) && entry.cost >= 0)
      .map((entry) => ({
        id: typeof entry.id === "string" ? entry.id : createId(),
        tributeId: entry.tributeId,
        giftId: entry.giftId.slice(0, 80),
        giftName: entry.giftName.slice(0, 100),
        mentorName: typeof entry.mentorName === "string" ? entry.mentorName.slice(0, 48) : "Mentor du District " + (allTributes.find((tribute) => tribute.id === entry.tributeId)?.district ?? ""),
        cost: Math.min(1_000_000_000, Math.floor(Number(entry.cost))),
        day: Number.isFinite(entry.day) ? Math.max(1, Math.floor(Number(entry.day))) : 1,
        createdAt: typeof entry.createdAt === "string" ? entry.createdAt : new Date(0).toISOString()
      }))
    : [];
  const transfers = Array.isArray(rawSponsorship.transfers)
    ? rawSponsorship.transfers.filter((entry) =>
        entry && Number.isInteger(entry.fromDistrict) && entry.fromDistrict >= 1 && entry.fromDistrict <= 12 &&
        Number.isInteger(entry.toDistrict) && entry.toDistrict >= 1 && entry.toDistrict <= 12 &&
        entry.fromDistrict !== entry.toDistrict && Number.isFinite(entry.amount) && entry.amount > 0
      ).map((entry) => ({
        id: typeof entry.id === "string" ? entry.id : createId(),
        fromDistrict: entry.fromDistrict,
        toDistrict: entry.toDistrict,
        amount: Math.min(1_000_000_000, Math.floor(Number(entry.amount))),
        day: Number.isFinite(entry.day) ? Math.max(1, Math.floor(Number(entry.day))) : 1,
        createdAt: typeof entry.createdAt === "string" ? entry.createdAt : new Date(0).toISOString()
      }))
    : [];
  const sponsorship: SponsorCampaignState = { fundsByDistrict, legacyReserve, deliveries, transfers };
  const rawPresentation = raw.sponsorPresentation && typeof raw.sponsorPresentation === "object"
    ? raw.sponsorPresentation as Partial<SponsorPresentationState>
    : null;
  const sponsorPresentation: SponsorPresentationState | null = rawPresentation
    ? {
        preparedAt: typeof rawPresentation.preparedAt === "string" ? rawPresentation.preparedAt : new Date(0).toISOString(),
        totalVotes: Number.isFinite(rawPresentation.totalVotes) ? Math.max(0, Math.floor(Number(rawPresentation.totalVotes))) : 0,
        favorites: Array.isArray(rawPresentation.favorites)
          ? rawPresentation.favorites.filter((entry) =>
              entry && typeof entry.tributeId === "string" && knownIds.has(entry.tributeId) &&
              typeof entry.name === "string" && Number.isInteger(entry.district) && entry.district >= 1 && entry.district <= 12
            ).map((entry) => ({
              tributeId: entry.tributeId,
              name: entry.name.slice(0, 100),
              district: entry.district,
              votes: Number.isFinite(entry.votes) ? Math.max(0, Math.floor(Number(entry.votes))) : 0,
              percentage: Number.isFinite(entry.percentage) ? Math.max(0, Math.min(100, Number(entry.percentage))) : 0
            })).slice(0, 48)
          : [],
        decisions: Array.isArray(rawPresentation.decisions)
          ? rawPresentation.decisions.filter((entry) =>
              entry && typeof entry.sponsorName === "string" && typeof entry.focus === "string" &&
              Number.isFinite(entry.allocatedCredits) && entry.allocatedCredits >= 0
            ).map((entry) => {
              const tribute = typeof entry.tributeId === "string"
                ? allTributes.find((candidate) => candidate.id === entry.tributeId)
                : undefined;
              return {
                sponsorName: entry.sponsorName.slice(0, 100),
                focus: entry.focus.slice(0, 120),
                tributeId: tribute?.id ?? null,
                tributeName: tribute?.name ?? null,
                district: tribute?.district ?? null,
                allocatedCredits: Math.min(1_000_000_000, Math.floor(Number(entry.allocatedCredits)))
              };
            }).slice(0, 20)
          : []
      }
    : null;
  return {
    id: simulationId,
    status: raw.status,
    phase: raw.phase as SimulationPhase,
    day: simulationDay,
    phaseEventCount: Number.isFinite(raw.phaseEventCount) ? Math.max(0, Math.floor(Number(raw.phaseEventCount))) : 0,
    sequence: Number.isFinite(raw.sequence) ? Math.max(1, Math.floor(Number(raw.sequence))) : events.length,
    startedAt: typeof raw.startedAt === "string" ? raw.startedAt : new Date(0).toISOString(),
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date(0).toISOString(),
    roster,
    participantTributes,
    origin: raw.origin === "solo" || raw.origin === "creative" || raw.origin === "multijoueur" ? raw.origin : "multijoueur",
    mentorDistrict: raw.origin === "multijoueur"
      ? null
      : Number.isInteger(raw.mentorDistrict) && Number(raw.mentorDistrict) >= 1 && Number(raw.mentorDistrict) <= 12
        ? Number(raw.mentorDistrict)
        : raw.origin === "solo"
          ? participantTributes.find((tribute) =>
              Array.isArray(raw.memorialEligibleTributeIds) && raw.memorialEligibleTributeIds.includes(tribute.id)
            )?.district ?? null
          : null,
    memorialEligibleTributeIds: Array.isArray(raw.memorialEligibleTributeIds)
      ? raw.memorialEligibleTributeIds.filter((id): id is string => typeof id === "string" && participantTributes.some((tribute) => tribute.id === id)).slice(0, 1)
      : [],
    arena,
    sponsorship,
    ...(sponsorPresentation ? { sponsorPresentation } : {}),
    alliances,
    relationshipDynamics: normalizeRelationshipDynamics(raw.relationshipDynamics, participantTributes),
    events,
    winnerTributeId,
    randomSeed: Number.isFinite(raw.randomSeed) ? Number(raw.randomSeed) >>> 0 : 1,
    randomCursor: Number.isFinite(raw.randomCursor) ? Math.max(0, Math.floor(Number(raw.randomCursor))) : 0,
    customEvents: normalizeCustomEvents(raw.customEvents),
    mentorStrategies: Object.fromEntries(
      Object.entries(raw.mentorStrategies ?? {}).filter(([district, strategy]) =>
        /^[1-9]$|^1[0-2]$/.test(district) &&
        ["equilibree", "prudente", "discrete", "diplomate", "opportuniste", "offensive"].includes(String(strategy))
      ).map(([district, strategy]) => [district, strategy as MentorStrategyId])
    )
  };
}
