import type {
  ArenaBiomeId,
  ArenaWeatherId,
  PlayableSimulationPhase,
  SimulationAlliance,
  SimulationEventLog,
  SimulationOutcome,
  SimulationPhase,
  SimulationState,
  SimulationOrigin,
  SponsorPresentationState,
  SimulatedTribute,
  StatKey,
  Tribute
} from "./model.ts";
import { advanceArenaWeather, generateArena } from "./arena.ts";
import { getArenaSpawnPositions, moveArenaTribute, seedFromText } from "./arena-map.ts";
import { applyDailySponsorFunding, createSponsorshipState, getSponsorStatBonus } from "./sponsorship.ts";

type EventEffect = "neutre" | "elimination" | "alliance" | "blessure" | "soin" | "ressource";

interface EventDefinition {
  id: string;
  title: string;
  phase: PlayableSimulationPhase;
  weight: number;
  effect: EventEffect;
  template: string;
  actorStat?: StatKey;
  biomeIds?: readonly ArenaBiomeId[];
  weatherIds?: readonly ArenaWeatherId[];
  hazardId?: string;
}

export type RandomSource = () => number;

const PHASE_EVENT_LIMIT: Record<PlayableSimulationPhase, number> = {
  bain_de_sang: 3,
  jour: 2,
  nuit: 2,
  ravitaillement: 1,
  finale: 2
};

export const SIMULATION_PHASE_LABELS: Record<SimulationPhase, string> = {
  bain_de_sang: "Bain de sang",
  jour: "Journée",
  nuit: "Nuit",
  ravitaillement: "Ravitaillement",
  finale: "Finale",
  terminee: "Jeux terminés"
};

/**
 * Bibliothèque narrative fixe : chaque phrase est écrite à l'avance.
 * Le moteur ne fait que sélectionner un texte et remplacer les noms.
 */
export const EVENT_LIBRARY: readonly EventDefinition[] = [
  { id: "cornucopia_loot", title: "La ruée vers la Cornucopia", phase: "bain_de_sang", weight: 24, effect: "neutre", actorStat: "agilite", template: "{{actor}} se précipite vers la Cornucopia, récupère un sac de vivres et s'éloigne avant que le chaos ne l'engloutisse." },
  { id: "cornucopia_duel", title: "Un affrontement brutal", phase: "bain_de_sang", weight: 10, effect: "elimination", actorStat: "force", template: "{{actor}} prend l'avantage sur {{target}} au milieu de la mêlée. {{target}} ne survivra pas à l'affrontement." },
  { id: "cornucopia_escape", title: "La fuite dans les bois", phase: "bain_de_sang", weight: 24, effect: "neutre", actorStat: "survie", template: "{{actor}} abandonne les provisions et s'enfonce dans les bois. La prudence l'emporte sur le butin." },
  { id: "cornucopia_pact", title: "Une alliance inattendue", phase: "bain_de_sang", weight: 12, effect: "alliance", actorStat: "charisme", template: "{{actor}} et {{target}} échangent un regard, puis décident de quitter la Cornucopia côte à côte." },
  { id: "cornucopia_wound", title: "Une blessure dans la mêlée", phase: "bain_de_sang", weight: 12, effect: "blessure", actorStat: "agilite", template: "{{target}} est blessé pendant la ruée. {{actor}} profite de la confusion pour disparaître." },
  { id: "cornucopia_hide", title: "Se mettre à l'abri", phase: "bain_de_sang", weight: 18, effect: "neutre", actorStat: "discretion", template: "{{actor}} trouve un abri à l'écart de la Cornucopia et attend que les premiers affrontements cessent." },
  { id: "day_forage", title: "Trouver de quoi survivre", phase: "jour", weight: 18, effect: "neutre", actorStat: "survie", template: "{{actor}} repère des ressources utiles et parvient à constituer une petite réserve pour la journée." },
  { id: "day_tracks", title: "Des traces dans la poussière", phase: "jour", weight: 15, effect: "neutre", actorStat: "discretion", template: "{{actor}} découvre des traces récentes, mais choisit de ne pas suivre cette piste. Un piège pourrait l'attendre." },
  { id: "day_clash", title: "Une rencontre fatale", phase: "jour", weight: 9, effect: "elimination", actorStat: "force", template: "{{actor}} surprend {{target}} au détour d'un passage. La confrontation est brève et {{target}} est éliminé." },
  { id: "day_injury", title: "Un terrain traître", phase: "jour", weight: 11, effect: "blessure", actorStat: "intelligence", template: "{{target}} se blesse en traversant une zone difficile. {{actor}} entend le cri et s'éloigne sans se retourner." },
  { id: "day_pact", title: "Un accord fragile", phase: "jour", weight: 12, effect: "alliance", actorStat: "charisme", template: "{{actor}} propose à {{target}} de partager les ressources trouvées. Une alliance prudente commence à se former." },
  { id: "day_shelter", title: "Un abri pour la nuit", phase: "jour", weight: 14, effect: "neutre", actorStat: "survie", template: "{{actor}} repère un abri discret et prépare un endroit où passer la nuit sans attirer l'attention." },
  { id: "day_first_aid", title: "Rassembler ses forces", phase: "jour", weight: 8, effect: "soin", template: "{{actor}} utilise les quelques ressources conservées pour soigner ses blessures." },
  { id: "night_ambush", title: "Une attaque dans l'obscurité", phase: "nuit", weight: 8, effect: "elimination", actorStat: "discretion", template: "À la faveur de l'obscurité, {{actor}} surprend {{target}}. L'attaque est décisive : {{target}} est éliminé." },
  { id: "night_hide", title: "Rester invisible", phase: "nuit", weight: 22, effect: "neutre", actorStat: "discretion", template: "{{actor}} reste immobile et silencieux pendant la nuit. Aucun autre tribut ne semble avoir repéré sa cachette." },
  { id: "night_truce", title: "Une trêve nocturne", phase: "nuit", weight: 13, effect: "alliance", actorStat: "charisme", template: "{{actor}} et {{target}} conviennent de ne pas s'attaquer pendant la nuit. Leur trêve pourrait ne pas survivre au matin." },
  { id: "night_injury", title: "Le danger rôde", phase: "nuit", weight: 8, effect: "blessure", actorStat: "force", template: "{{actor}} tombe sur {{target}} dans l'obscurité. Dans la confusion, {{target}} est blessé et parvient à s'enfuir." },
  { id: "night_recovery", title: "Un peu de répit", phase: "nuit", weight: 12, effect: "soin", template: "{{actor}} profite d'un moment de calme pour nettoyer et protéger ses blessures." },
  { id: "night_watch", title: "Une veille interminable", phase: "nuit", weight: 20, effect: "neutre", actorStat: "survie", template: "{{actor}} passe la nuit à surveiller les alentours. Le moindre bruit pourrait annoncer une menace." },
  { id: "supply_drop", title: "Le parachute argenté", phase: "ravitaillement", weight: 38, effect: "soin", template: "Un parachute argenté descend près de {{actor}}. Le colis contient de quoi reprendre des forces et soigner ses blessures." },
  { id: "supply_loot", title: "Un colis convoité", phase: "ravitaillement", weight: 36, effect: "neutre", actorStat: "agilite", template: "{{actor}} récupère un colis de ravitaillement juste avant qu'un autre tribut ne puisse s'en emparer." },
  { id: "supply_attack", title: "La lutte pour les vivres", phase: "ravitaillement", weight: 12, effect: "elimination", actorStat: "force", template: "{{actor}} et {{target}} se disputent un colis. {{actor}} l'emporte et {{target}} est éliminé." },
  { id: "supply_injury", title: "Un colis piégé", phase: "ravitaillement", weight: 14, effect: "blessure", actorStat: "intelligence", template: "{{target}} se blesse en tentant d'ouvrir un colis. {{actor}} observe la scène et poursuit sa route." },
  { id: "finale_duel", title: "Le dernier affrontement", phase: "finale", weight: 72, effect: "elimination", actorStat: "force", template: "{{actor}} affronte {{target}} dans un ultime combat. Après un échange décisif, {{target}} est éliminé." },
  { id: "finale_chase", title: "La dernière course", phase: "finale", weight: 28, effect: "elimination", actorStat: "agilite", template: "{{actor}} rattrape {{target}} après une course éprouvante. {{target}} est éliminé : la victoire est à portée." },
  { id: "arena_resource_day", title: "Une ressource précieuse", phase: "jour", weight: 15, effect: "ressource", actorStat: "survie", template: "Dans la {{biome}}, {{actor}} découvre {{resource}}. Cette trouvaille pourrait faire la différence dans les prochaines heures." },
  { id: "arena_resource_night", title: "Une découverte dans l'obscurité", phase: "nuit", weight: 8, effect: "ressource", actorStat: "discretion", template: "À l'abri des regards, {{actor}} met la main sur {{resource}} dans la {{biome}}." },
  { id: "arena_forest_roots", title: "Le sol se dérobe", phase: "jour", weight: 5, effect: "blessure", actorStat: "survie", biomeIds: ["foret_boreale"], hazardId: "forest_roots", template: "Dans la {{biome}}, {{target}} trébuche sur des {{hazard}} dissimulées sous les feuilles. La chute le blesse." },
  { id: "arena_desert_sand", title: "Le sable engloutissant", phase: "jour", weight: 5, effect: "blessure", actorStat: "survie", biomeIds: ["desert_rouge"], hazardId: "desert_sand", template: "Dans le désert, {{target}} s'enfonce dans les {{hazard}}. {{actor}} lui vient en aide trop tard pour éviter une blessure." },
  { id: "arena_tundra_crevasse", title: "La glace se fissure", phase: "jour", weight: 5, effect: "blessure", actorStat: "agilite", biomeIds: ["toundra"], hazardId: "tundra_crevasse", template: "La neige masque une crevasse. {{target}} tombe près de {{actor}} et ressort blessé de cette zone de {{biome}}." },
  { id: "arena_swamp_bog", title: "Un piège sous les roseaux", phase: "jour", weight: 5, effect: "blessure", actorStat: "intelligence", biomeIds: ["marais"], hazardId: "swamp_bog", template: "Dans le marais, {{target}} s'enfonce dans les {{hazard}}. {{actor}} parvient à rejoindre la terre ferme." },
  { id: "arena_volcan_gas", title: "Les vapeurs du cratère", phase: "nuit", weight: 5, effect: "blessure", actorStat: "survie", biomeIds: ["volcan"], hazardId: "volcanic_gas", template: "Une poche de gaz s'échappe des {{hazard}}. {{target}} est atteint avant que {{actor}} ne puisse l'avertir." },
  { id: "arena_city_collapse", title: "L'immeuble vacille", phase: "jour", weight: 5, effect: "blessure", actorStat: "agilite", biomeIds: ["cite_ruinee"], hazardId: "city_collapse", template: "Un plancher cède dans la cité. {{target}} est blessé par les débris des {{hazard}}." },
  { id: "arena_meadow_thorns", title: "La haie d'épines", phase: "jour", weight: 5, effect: "blessure", actorStat: "discretion", biomeIds: ["prairie_florale"], hazardId: "meadow_thorns", template: "{{target}} traverse les {{hazard}} de la prairie. Des épines déchirent ses vêtements et sa peau." },
  { id: "arena_mountain_rockfall", title: "La montagne gronde", phase: "jour", weight: 5, effect: "blessure", actorStat: "agilite", biomeIds: ["haute_montagne"], hazardId: "mountain_rockfall", template: "Des pierres se détachent des hauteurs. {{target}} est touché par les {{hazard}} dans la montagne." },
  { id: "arena_jungle_venom", title: "La morsure invisible", phase: "nuit", weight: 5, effect: "blessure", actorStat: "survie", biomeIds: ["jungle"], hazardId: "jungle_venom", template: "Dans la jungle, {{target}} dérange des {{hazard}} cachés sous une feuille. La morsure le blesse." },
  { id: "arena_coast_tide", title: "La marée piège les tributs", phase: "nuit", weight: 5, effect: "blessure", actorStat: "agilite", biomeIds: ["littoral"], hazardId: "coast_tide", template: "La mer remonte sans bruit. {{target}} est heurté par les vagues près des {{hazard}}." },
  { id: "arena_canyon_fall", title: "La paroi s'effondre", phase: "jour", weight: 5, effect: "blessure", actorStat: "agilite", biomeIds: ["canyon"], hazardId: "canyon_fall", template: "Un grondement traverse le canyon. {{target}} est blessé par les {{hazard}} qui dévalent la paroi." },
  { id: "arena_salt_dust", title: "Le voile blanc", phase: "nuit", weight: 5, effect: "blessure", actorStat: "survie", biomeIds: ["plaine_salee"], hazardId: "salt_dust", template: "Le vent soulève la {{hazard}}. {{target}} perd ses repères et se blesse dans la plaine salée." },
  { id: "arena_weather_storm", title: "L'orage éclate", phase: "jour", weight: 4, effect: "blessure", actorStat: "survie", weatherIds: ["orage"], template: "Un éclair illumine la {{biome}}. {{target}} est projeté au sol par la violence de l'orage." },
  { id: "arena_weather_heat", title: "La chaleur accablante", phase: "jour", weight: 4, effect: "blessure", actorStat: "survie", weatherIds: ["canicule"], template: "La canicule devient insupportable dans la {{biome}}. {{target}} s'effondre, épuisé par la chaleur." },
  { id: "arena_weather_snow", title: "Le froid s'intensifie", phase: "nuit", weight: 4, effect: "blessure", actorStat: "survie", weatherIds: ["neige", "gel"], template: "Le froid mordant enveloppe la {{biome}}. {{target}} est blessé en cherchant un abri contre le gel." },
  { id: "arena_weather_fog", title: "Des silhouettes dans le brouillard", phase: "nuit", weight: 7, effect: "neutre", actorStat: "discretion", weatherIds: ["brouillard"], template: "Le brouillard recouvre la {{biome}}. {{actor}} distingue des silhouettes, mais personne ne peut être certain de leur identité." }
] as const;

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "simulation-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function safeRandom(random: RandomSource): number {
  const value = random();
  if (!Number.isFinite(value)) return 0;
  return Math.min(0.999999999, Math.max(0, value));
}

function weightedPick<T>(items: readonly T[], random: RandomSource, weightOf: (item: T) => number): T {
  if (items.length === 0) throw new Error("Aucun choix narratif disponible.");
  const weights = items.map((item) => Math.max(0, weightOf(item)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) return items[0];
  let cursor = safeRandom(random) * total;
  for (let index = 0; index < items.length; index += 1) {
    cursor -= weights[index];
    if (cursor < 0) return items[index];
  }
  return items[items.length - 1];
}

function livingRoster(state: SimulationState): SimulatedTribute[] {
  return state.roster.filter((entry) => entry.alive);
}

function hasAlliance(allianceList: readonly SimulationAlliance[], firstId: string, secondId: string): boolean {
  return allianceList.some((alliance) =>
    (alliance.memberIds[0] === firstId && alliance.memberIds[1] === secondId) ||
    (alliance.memberIds[0] === secondId && alliance.memberIds[1] === firstId)
  );
}

function hasOpenAlliancePair(state: SimulationState, living: readonly SimulatedTribute[]): boolean {
  return living.some((first, index) =>
    living.slice(index + 1).some((second) => !hasAlliance(state.alliances, first.tributeId, second.tributeId))
  );
}

function isEventAvailable(definition: EventDefinition, state: SimulationState, living: readonly SimulatedTribute[]): boolean {
  if (definition.phase !== state.phase) return false;
  if ((definition.effect === "elimination" || definition.effect === "alliance" || definition.effect === "blessure") && living.length < 2) return false;
  if (definition.effect === "alliance" && !hasOpenAlliancePair(state, living)) return false;
  if (definition.effect === "blessure" && !living.some((entry) => entry.condition === "indemne")) return false;
  if (definition.effect === "soin" && !living.some((entry) => entry.condition === "blesse")) return false;
  if (definition.biomeIds && !definition.biomeIds.includes(state.arena.biomeId)) return false;
  if (definition.weatherIds && (!state.arena.weatherEnabled || !definition.weatherIds.includes(state.arena.weather.id))) return false;
  if (definition.hazardId && !state.arena.hazards.some((hazard) => hazard.id === definition.hazardId)) return false;
  if (definition.effect === "ressource" && !living.some((entry) => state.arena.resources.some((resource) => !entry.resources.includes(resource.id)))) return false;
  return true;
}

function actorCandidates(definition: EventDefinition, state: SimulationState, living: readonly SimulatedTribute[]): SimulatedTribute[] {
  if (definition.effect === "ressource") return living.filter((entry) => state.arena.resources.some((resource) => !entry.resources.includes(resource.id)));
  if (definition.effect === "soin") return living.filter((entry) => entry.condition === "blesse");
  if (definition.effect === "alliance") {
    return living.filter((entry) =>
      living.some((other) => other.tributeId !== entry.tributeId && !hasAlliance(state.alliances, entry.tributeId, other.tributeId))
    );
  }
  if (definition.effect === "blessure") {
    return living.filter((entry) => living.some((other) => other.tributeId !== entry.tributeId && other.condition === "indemne"));
  }
  return [...living];
}

function chooseTarget(
  definition: EventDefinition,
  state: SimulationState,
  actor: SimulatedTribute,
  living: readonly SimulatedTribute[],
  tributes: readonly Tribute[],
  random: RandomSource
): SimulatedTribute | undefined {
  let candidates = living.filter((entry) => entry.tributeId !== actor.tributeId);
  if (definition.effect === "alliance") candidates = candidates.filter((entry) => !hasAlliance(state.alliances, actor.tributeId, entry.tributeId));
  if (definition.effect === "blessure") candidates = candidates.filter((entry) => entry.condition === "indemne");
  if (candidates.length === 0) return undefined;

  if (definition.effect === "alliance") {
    return weightedPick(candidates, random, (entry) => {
      const tribute = tributes.find((item) => item.id === entry.tributeId);
      return Math.min(10, (tribute?.stats.charisme ?? 5) + getSponsorStatBonus(entry.sponsorItems, "charisme")) + 1;
    });
  }

  return weightedPick(candidates, random, (entry) => {
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    if (!tribute) return 1;
    const defender = state.roster.find((item) => item.tributeId === entry.tributeId);
    const defence = Math.min(10, tribute.stats.agilite + getSponsorStatBonus(defender?.sponsorItems ?? [], "agilite"))
      + Math.min(10, tribute.stats.survie + getSponsorStatBonus(defender?.sponsorItems ?? [], "survie"))
      + Math.min(10, tribute.stats.discretion + getSponsorStatBonus(defender?.sponsorItems ?? [], "discretion"));
    const baseWeight = Math.max(1, 31 - defence + (entry.condition === "blesse" ? 4 : 0));
    const actorTribute = tributes.find((item) => item.id === actor.tributeId);
    const relationTypes = [
      ...(actorTribute?.relations.filter((relation) => relation.targetId === entry.tributeId).map((relation) => relation.type) ?? []),
      ...tribute.relations.filter((relation) => relation.targetId === actor.tributeId).map((relation) => relation.type)
    ];
    // Une rivalité rend une confrontation plus probable ; les liens amicaux et familiaux la rendent moins probable.
    if (relationTypes.includes("rivalite")) return baseWeight * 2.2;
    if (hasAlliance(state.alliances, actor.tributeId, entry.tributeId) || relationTypes.includes("alliance")) return baseWeight * 0.45;
    if (relationTypes.includes("famille")) return baseWeight * 0.35;
    if (relationTypes.includes("amitie")) return baseWeight * 0.65;
    return baseWeight;
  });
}

function interpolate(
  template: string,
  actor: string,
  target: string | undefined,
  state: SimulationState,
  resource?: { label: string },
  hazard?: { label: string }
): string {
  return template
    .replaceAll("{{actor}}", actor)
    .replaceAll("{{target}}", target ?? "son adversaire")
    .replaceAll("{{biome}}", state.arena.biomeName.toLocaleLowerCase("fr"))
    .replaceAll("{{weather}}", state.arena.weather.label.toLocaleLowerCase("fr"))
    .replaceAll("{{resource}}", resource?.label.toLocaleLowerCase("fr") ?? "des provisions")
    .replaceAll("{{hazard}}", hazard?.label.toLocaleLowerCase("fr") ?? "un danger du terrain");
}

function nextPhase(state: SimulationState, aliveCount: number): Pick<SimulationState, "phase" | "day" | "phaseEventCount" | "status" | "winnerTributeId"> {
  if (state.phase === "terminee") {
    return { phase: "terminee", day: state.day, phaseEventCount: 0, status: "finished", winnerTributeId: state.winnerTributeId };
  }
  if (aliveCount <= 1) {
    const winner = state.roster.find((entry) => entry.alive)?.tributeId ?? null;
    return { phase: "terminee", day: state.day, phaseEventCount: 0, status: "finished", winnerTributeId: winner };
  }
  if (aliveCount <= 3 && state.phase !== "finale") {
    return { phase: "finale", day: state.day, phaseEventCount: 0, status: "running", winnerTributeId: null };
  }
  if (state.phase === "finale") {
    return { phase: "finale", day: state.day, phaseEventCount: state.phaseEventCount, status: "running", winnerTributeId: null };
  }
  if (state.phaseEventCount < PHASE_EVENT_LIMIT[state.phase as PlayableSimulationPhase]) {
    return { phase: state.phase, day: state.day, phaseEventCount: state.phaseEventCount, status: "running", winnerTributeId: null };
  }

  switch (state.phase) {
    case "bain_de_sang":
      return { phase: "jour", day: state.day, phaseEventCount: 0, status: "running", winnerTributeId: null };
    case "jour":
      return { phase: "nuit", day: state.day, phaseEventCount: 0, status: "running", winnerTributeId: null };
    case "nuit":
      return state.day % 2 === 0
        ? { phase: "ravitaillement", day: state.day, phaseEventCount: 0, status: "running", winnerTributeId: null }
        : { phase: "jour", day: state.day + 1, phaseEventCount: 0, status: "running", winnerTributeId: null };
    case "ravitaillement":
      return { phase: "jour", day: state.day + 1, phaseEventCount: 0, status: "running", winnerTributeId: null };
  }
  return { phase: "jour", day: state.day + 1, phaseEventCount: 0, status: "running", winnerTributeId: null };
}

export function getPhaseLabel(phase: SimulationPhase): string {
  return SIMULATION_PHASE_LABELS[phase];
}

export interface StartSimulationOptions {
  origin?: SimulationOrigin;
  memorialEligibleTributeIds?: readonly string[];
  sponsorPresentation?: SponsorPresentationState;
}

function snapshotTribute(tribute: Tribute): Tribute {
  return {
    ...tribute,
    stats: { ...tribute.stats },
    traits: [...tribute.traits],
    relations: tribute.relations.map((relation) => ({ ...relation })),
    ...(tribute.biography ? { biography: [...tribute.biography] } : {})
  };
}

export function startSimulation(
  tributes: readonly Tribute[],
  now = new Date(),
  random: RandomSource = Math.random,
  weatherEnabled = true,
  options: StartSimulationOptions = {}
): SimulationState {
  const namedTributes = tributes.filter((tribute) => tribute.name.trim().length > 0);
  if (namedTributes.length !== tributes.length) throw new Error("Tous les tributs retenus doivent avoir un nom.");
  if (namedTributes.length < 2 || namedTributes.length > 48) throw new Error("Une partie doit compter entre 2 et 48 tributs.");
  if (new Set(namedTributes.map((tribute) => tribute.id)).size !== namedTributes.length) throw new Error("Chaque tribut doit posséder un identifiant unique.");

  const timestamp = now.toISOString();
  const origin = options.origin ?? "multijoueur";
  const memorialEligibleTributeIds = origin === "solo"
    ? (options.memorialEligibleTributeIds ?? []).filter((id) => tributes.some((tribute) => tribute.id === id)).slice(0, 1)
    : [];
  const arena=generateArena(random,now,weatherEnabled);
  const spawns=getArenaSpawnPositions(arena.tacticalMap,namedTributes.length);
  const roster:SimulatedTribute[]=namedTributes.map((tribute,index)=>{
    const pos=spawns[index]??{x:Math.floor(arena.tacticalMap.width/2),y:Math.floor(arena.tacticalMap.height/2)};
    return{tributeId:tribute.id,alive:true,condition:"indemne",kills:0,resources:[],sponsorItems:[],mapCellX:pos.x,mapCellY:pos.y,mapX:pos.x/Math.max(1,arena.tacticalMap.width-1)*100,mapY:pos.y/Math.max(1,arena.tacticalMap.height-1)*100};
  });
  const prologue: SimulationEventLog = {
    id: createId(),
    definitionId: "opening_signal",
    title: "Le signal du départ",
    text: `Les ${namedTributes.length} tributs se tiennent sur leurs plaques. Le compte à rebours s'achève ; au signal, les Jeux commencent dans « ${arena.arenaName} », une arène de ${arena.biomeName.toLocaleLowerCase("fr")}.`,
    day: 1,
    phase: "bain_de_sang",
    sequence: 1,
    participantIds: roster.map((entry) => entry.tributeId),
    outcome: "neutre",
    createdAt: timestamp
  };

  const knownIds = new Set(roster.map((entry) => entry.tributeId));
  const initialAlliances: SimulationAlliance[] = [];
  for (const tribute of namedTributes) {
    for (const relation of tribute.relations) {
      if (relation.type !== "alliance" || !knownIds.has(relation.targetId) || relation.targetId === tribute.id) continue;
      const memberIds = [tribute.id, relation.targetId].sort() as [string, string];
      if (!initialAlliances.some((alliance) => alliance.memberIds[0] === memberIds[0] && alliance.memberIds[1] === memberIds[1])) {
        initialAlliances.push({ memberIds, formedAtSequence: 0 });
      }
    }
  }

  return {
    id: createId(), status: "running", phase: "bain_de_sang", day: 1, phaseEventCount: 0,
    sequence: 1,
    startedAt: timestamp,
    updatedAt: timestamp,
    roster,
    participantTributes: namedTributes.map(snapshotTribute),
    origin,
    memorialEligibleTributeIds,
    arena,
    sponsorship: origin === "multijoueur"
      ? { ...createSponsorshipState(namedTributes), fundsByDistrict: {}, legacyReserve: null }
      : createSponsorshipState(namedTributes, options.sponsorPresentation),
    ...(options.sponsorPresentation && origin !== "multijoueur" ? { sponsorPresentation: options.sponsorPresentation } : {}),
    alliances: initialAlliances,
    events: [prologue],
    winnerTributeId: null
  };
}

export function advanceSimulation(
  current: SimulationState,
  tributes: readonly Tribute[],
  random: RandomSource = Math.random,
  now = new Date()
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") return current;
  const living = livingRoster(current);
  if (living.length <= 1) {
    const winner = living[0]?.tributeId ?? null;
    return { ...current, status: "finished", phase: "terminee", winnerTributeId: winner, updatedAt: now.toISOString() };
  }

  const candidates = EVENT_LIBRARY.filter((definition) => isEventAvailable(definition, current, living));
  const selected = weightedPick(candidates, random, (definition) => definition.weight);
  const actors = actorCandidates(selected, current, living);
  const actor = weightedPick(actors, random, (entry) => {
    if (!selected.actorStat) return 1;
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    return Math.min(10, (tribute?.stats[selected.actorStat] ?? 5) + getSponsorStatBonus(entry.sponsorItems, selected.actorStat)) + 1;
  });
  const target = selected.effect === "elimination" || selected.effect === "alliance" || selected.effect === "blessure"
    ? chooseTarget(selected, current, actor, living, tributes, random)
    : undefined;
  const actorBefore = current.roster.find((entry) => entry.tributeId === actor.tributeId);
  const availableResources = current.arena.resources.filter((resource) => !actorBefore?.resources.includes(resource.id));
  const acquiredResource = selected.effect === "ressource" && availableResources.length
    ? weightedPick(availableResources, random, (resource) => resource.abundance === "abondante" ? 3 : resource.abundance === "rare" ? 1 : 2)
    : undefined;
  const selectedHazard = selected.hazardId
    ? current.arena.hazards.find((hazard) => hazard.id === selected.hazardId)
    : undefined;

  const roster = current.roster.map((entry) => ({ ...entry, resources: [...entry.resources] }));
  const actorEntry = roster.find((entry) => entry.tributeId === actor.tributeId);
  const targetEntry = target ? roster.find((entry) => entry.tributeId === target.tributeId) : undefined;
  let outcome: SimulationOutcome = "neutre";
  let alliances = [...current.alliances];
  let eliminatedTributeId: string | undefined;
  let resourceId: string | undefined;

  if (selected.effect === "elimination" && targetEntry) {
    targetEntry.alive = false;
    if (actorEntry) actorEntry.kills += 1;
    outcome = "elimination";
    eliminatedTributeId = targetEntry.tributeId;
  } else if (selected.effect === "alliance" && targetEntry) {
    const pair = [actor.tributeId, targetEntry.tributeId].sort() as [string, string];
    alliances = [...alliances, { memberIds: pair, formedAtSequence: current.sequence + 1 }];
    outcome = "alliance";
  } else if (selected.effect === "blessure" && targetEntry) {
    targetEntry.condition = "blesse";
    outcome = "blessure";
  } else if (selected.effect === "soin" && actorEntry) {
    actorEntry.condition = "indemne";
    outcome = "soin";
  } else if (selected.effect === "ressource" && actorEntry && acquiredResource) {
    actorEntry.resources = [...actorEntry.resources, acquiredResource.id];
    resourceId = acquiredResource.id;
    outcome = "ressource";
  }

  // Chaque événement fait avancer toute l'arène : acteurs, cibles et tributs qui se déplacent hors champ.
  // La graine propre à chaque tribut évite de consommer le hasard narratif pour animer la carte.
  const moveEntry = (entry: SimulatedTribute, budget: number) => {
    if (!entry.alive) return;
    const map = current.arena.tacticalMap;
    const width = map.width;
    const height = map.height;
    const from = {
      x: Number(entry.mapCellX ?? Math.round(Number(entry.mapX ?? 50) / 100 * (width - 1))),
      y: Number(entry.mapCellY ?? Math.round(Number(entry.mapY ?? 50) / 100 * (height - 1)))
    };
    const occupied = roster
      .filter((other) => other.alive && other.tributeId !== entry.tributeId)
      .map((other) => ({
        x: Number(other.mapCellX ?? Math.round(Number(other.mapX ?? 50) / 100 * (width - 1))),
        y: Number(other.mapCellY ?? Math.round(Number(other.mapY ?? 50) / 100 * (height - 1)))
      }));
    const rollSeed = seedFromText(current.id + ":" + (current.sequence + 1) + ":" + entry.tributeId + ":movement");
    const roll = rollSeed / 4294967295;
    let position = moveArenaTribute(map, from, () => roll, occupied, budget);
    if (position.x === from.x && position.y === from.y) {
      const retrySeed = seedFromText(entry.tributeId + ":" + (current.sequence + 1) + ":long-route");
      position = moveArenaTribute(map, from, () => retrySeed / 4294967295, occupied, Math.max(8, budget * 1.8));
    }
    entry.mapCellX = position.x;
    entry.mapCellY = position.y;
    entry.mapX = position.x / Math.max(1, width - 1) * 100;
    entry.mapY = position.y / Math.max(1, height - 1) * 100;
  };
  const movementOrder = [
    ...(actorEntry?.alive ? [actorEntry] : []),
    ...(targetEntry?.alive && targetEntry !== actorEntry ? [targetEntry] : []),
    ...roster.filter((entry) => entry.alive && entry !== actorEntry && entry !== targetEntry)
  ];
  for (const entry of movementOrder) {
    const isInTheEvent = entry === actorEntry || entry === targetEntry;
    moveEntry(entry, isInTheEvent ? 6.2 : 4.8);
  }

  const actorName = tributes.find((item) => item.id === actor.tributeId)?.name ?? "Un tribut";
  const targetName = target ? tributes.find((item) => item.id === target.tributeId)?.name ?? "un autre tribut" : undefined;
  const event: SimulationEventLog = {
    id: createId(),
    definitionId: selected.id,
    title: selected.title,
    text: interpolate(selected.template, actorName, targetName, current, acquiredResource, selectedHazard),
    day: current.day,
    phase: current.phase as PlayableSimulationPhase,
    sequence: current.sequence + 1,
    participantIds: target ? [actor.tributeId, target.tributeId] : [actor.tributeId],
    outcome,
    ...(eliminatedTributeId ? { eliminatedTributeId } : {}),
    ...(resourceId ? { resourceId } : {}),
    ...(selectedHazard ? { hazardId: selectedHazard.id } : {}),
    createdAt: now.toISOString()
  };

  const afterEvent: SimulationState = {
    ...current,
    sequence: current.sequence + 1,
    phaseEventCount: current.phaseEventCount + 1,
    updatedAt: now.toISOString(),
    roster,
    alliances,
    events: [...current.events, event]
  };
  const nextState = { ...afterEvent, ...nextPhase(afterEvent, roster.filter((entry) => entry.alive).length) };
  if (nextState.status === "running" && nextState.day > current.day) {
    const fundedState = nextState.origin === "multijoueur"
      ? nextState
      : applyDailySponsorFunding(nextState, tributes, nextState.day);
    return { ...fundedState, arena: advanceArenaWeather(fundedState.arena, fundedState.day, random) };
  }
  return nextState;
}
