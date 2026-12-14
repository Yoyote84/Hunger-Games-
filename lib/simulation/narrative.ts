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
  Tribute,
  CustomEventConditions,
  CustomSimulationEvent,
  MentorStrategyId,
  RelationshipCondition,
  RelationshipDynamics,
  RelationshipEffect
} from "../tributes/model.ts";
import { advanceArenaWeather, generateArena } from "../arenas/arena.ts";
import { hashString, mulberry32, normalizeSeed, stableSimulationId } from "./random.ts";
import { normalizeCustomEvents } from "./custom-events.ts";
import { addInventoryItem, addWound, advanceTributeNeeds, consumeInventoryItem, createInitialSimulatedTribute, doesWeaponOvercomeProtection, getEffectiveStat, getEquippedProtectionPower, getEquippedToolEventAffinity, hasEquippedTool, healWounds } from "../tributes/tribute-state.ts";
import { applyDailySponsorFunding, createSponsorshipState, getEquippedSponsorStatBonus, SPONSOR_GIFTS } from "./sponsorship.ts";
import { createInitialRelationshipDynamics, getInitialRelationshipDynamics, relationshipPairKey } from "../tributes/relationships.ts";
import { getContextualNarrativeVariants } from "./narrative-library.ts";


type EventEffect = "neutre" | "elimination" | "alliance" | "blessure" | "soin" | "ressource" | "cadeau" | "catastrophe";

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
  targetRequired?: boolean;
  requiresAlliance?: boolean;
  requiresRivalry?: boolean;
  breakAlliance?: boolean;
  catastrophe?: "incendie" | "brouillard" | "mutts" | "crue" | "seisme" | "orage";
  minDay?: number;
  variations?: readonly string[];
  conditions?: CustomEventConditions;
  resourceId?: string;
  resourceLabel?: string;
  requiredToolId?: string;
  relationshipEffect?: RelationshipEffect;
  relationshipCondition?: RelationshipCondition;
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

/** Le nombre de scènes par phase varie : les journées calmes respirent, les derniers jours se resserrent. */
function getPhaseEventLimit(state: SimulationState, aliveCount: number): number {
  if (state.phase === "jour" || state.phase === "nuit") {
    if (aliveCount <= 6 || (state.day >= 3 && state.day % 3 === 0)) return 1;
  }
  return PHASE_EVENT_LIMIT[state.phase as PlayableSimulationPhase] ?? 1;
}

/** Tempo automatique : les conséquences fortes s'enchaînent, les scènes humaines laissent le temps de lire. */
export function getNextEventIntervalSeconds(baseIntervalSeconds: number, state: SimulationState): number {
  const base = Math.max(8, Math.min(60, Math.round(Number.isFinite(baseIntervalSeconds) ? baseIntervalSeconds : 15)));
  const livingCount = state.roster.filter((entry) => entry.alive).length;
  const latest = state.events[state.events.length - 1];
  let multiplier = 1;

  if (state.phase === "finale" || livingCount <= 3) multiplier = 0.62;
  else if (latest?.outcome === "elimination") multiplier = 0.72;
  else if (latest?.definitionId.startsWith("arena_gamemaker_")) multiplier = 0.78;
  else if (latest?.outcome === "blessure") multiplier = 0.88;
  else if (latest?.outcome === "cadeau_sponsor") multiplier = 0.92;
  else if (latest?.outcome === "alliance") multiplier = 1.2;
  else if (latest?.outcome === "ressource") multiplier = 1.12;
  else if (latest?.definitionId.includes("confession") || latest?.definitionId.includes("memory") || latest?.definitionId.includes("truce")) multiplier = 1.25;

  if (state.day >= 5 && state.phase !== "finale") multiplier *= 0.9;
  return Math.max(6, Math.min(60, Math.round(base * multiplier)));
}


/**
 * Bibliothèque narrative fixe : chaque phrase est écrite à l'avance.
 * Le moteur ne fait que sélectionner un texte et remplacer les noms.
 */
export const EVENT_LIBRARY: readonly EventDefinition[] = [
  { id: "cornucopia_loot", title: "La ruée vers la Cornucopia", phase: "bain_de_sang", weight: 24, effect: "ressource", actorStat: "agilite", template: "{{actor}} se précipite vers la Cornucopia, récupère un sac de vivres et s'éloigne avant que le chaos ne l'engloutisse." },
  { id: "cornucopia_duel", title: "Un affrontement brutal", phase: "bain_de_sang", weight: 10, effect: "elimination", actorStat: "force", template: "{{actor}} prend l'avantage sur {{target}} au milieu de la mêlée. {{target}} ne survivra pas à l'affrontement." },
  { id: "cornucopia_escape", title: "La fuite dans les bois", phase: "bain_de_sang", weight: 24, effect: "neutre", actorStat: "survie", template: "{{actor}} abandonne les provisions et s'enfonce dans les bois. La prudence l'emporte sur le butin." },
  { id: "cornucopia_pact", title: "Une alliance inattendue", phase: "bain_de_sang", weight: 12, effect: "alliance", relationshipEffect: "solidarite", actorStat: "charisme", template: "{{actor}} et {{target}} échangent un regard, puis décident de quitter la Cornucopia côte à côte." },
  { id: "cornucopia_wound", title: "Une blessure dans la mêlée", phase: "bain_de_sang", weight: 12, effect: "blessure", actorStat: "agilite", template: "{{target}} est blessé pendant la ruée. {{actor}} profite de la confusion pour disparaître." },
  { id: "cornucopia_hide", title: "Se mettre à l'abri", phase: "bain_de_sang", weight: 18, effect: "neutre", actorStat: "discretion", template: "{{actor}} trouve un abri à l'écart de la Cornucopia et attend que les premiers affrontements cessent." },
  { id: "day_forage", title: "Trouver de quoi survivre", phase: "jour", weight: 18, effect: "ressource", actorStat: "survie", template: "{{actor}} repère des ressources utiles et parvient à constituer une petite réserve pour la journée." },
  { id: "day_tracks", title: "Des traces dans la poussière", phase: "jour", weight: 15, effect: "neutre", actorStat: "discretion", template: "{{actor}} découvre des traces récentes, mais choisit de ne pas suivre cette piste. Un piège pourrait l'attendre." },
  { id: "day_clash", title: "Une rencontre fatale", phase: "jour", weight: 9, effect: "elimination", actorStat: "force", template: "{{actor}} surprend {{target}} au détour d'un passage. La confrontation est brève et {{target}} est éliminé." },
  { id: "day_injury", title: "Un terrain traître", phase: "jour", weight: 11, effect: "blessure", actorStat: "intelligence", template: "{{target}} se blesse en traversant une zone difficile. {{actor}} entend le cri et s'éloigne sans se retourner." },
  { id: "day_pact", title: "Un accord fragile", phase: "jour", weight: 12, effect: "alliance", relationshipEffect: "solidarite", actorStat: "charisme", template: "{{actor}} propose à {{target}} de partager les ressources trouvées. Une alliance prudente commence à se former." },
  { id: "day_shelter", title: "Un abri pour la nuit", phase: "jour", weight: 14, effect: "neutre", actorStat: "survie", template: "{{actor}} repère un abri discret et prépare un endroit où passer la nuit sans attirer l'attention." },
  { id: "day_first_aid", title: "Rassembler ses forces", phase: "jour", weight: 8, effect: "soin", template: "{{actor}} utilise les quelques ressources conservées pour soigner ses blessures." },
  { id: "night_ambush", title: "Une attaque dans l'obscurité", phase: "nuit", weight: 8, effect: "elimination", actorStat: "discretion", template: "À la faveur de l'obscurité, {{actor}} surprend {{target}}. L'attaque est décisive : {{target}} est éliminé." },
  { id: "night_hide", title: "Rester invisible", phase: "nuit", weight: 22, effect: "neutre", actorStat: "discretion", template: "{{actor}} reste immobile et silencieux pendant la nuit. Aucun autre tribut ne semble avoir repéré sa cachette." },
  { id: "night_truce", title: "Une trêve nocturne", phase: "nuit", weight: 13, effect: "alliance", relationshipEffect: "solidarite", actorStat: "charisme", template: "{{actor}} et {{target}} conviennent de ne pas s'attaquer pendant la nuit. Leur trêve pourrait ne pas survivre au matin." },
  { id: "night_injury", title: "Le danger rôde", phase: "nuit", weight: 8, effect: "blessure", actorStat: "force", template: "{{actor}} tombe sur {{target}} dans l'obscurité. Dans la confusion, {{target}} est blessé et parvient à s'enfuir." },
  { id: "night_recovery", title: "Un peu de répit", phase: "nuit", weight: 12, effect: "soin", template: "{{actor}} profite d'un moment de calme pour nettoyer et protéger ses blessures." },
  { id: "night_watch", title: "Une veille interminable", phase: "nuit", weight: 20, effect: "neutre", actorStat: "survie", template: "{{actor}} passe la nuit à surveiller les alentours. Le moindre bruit pourrait annoncer une menace." },
  { id: "supply_loot", title: "Un colis convoité", phase: "ravitaillement", weight: 36, effect: "ressource", actorStat: "agilite", template: "{{actor}} récupère un colis de ravitaillement juste avant qu'un autre tribut ne puisse s'en emparer." },
  { id: "supply_drop", title: "Le parachute des mécènes", phase: "ravitaillement", weight: 38, effect: "cadeau", template: "Un parachute argenté descend près de {{actor}}. Les mécènes du Capitole lui font parvenir {{gift}} : un soutien inattendu pour les jours à venir." },
  { id: "day_sponsor_parachute", title: "Un cadeau inattendu", phase: "jour", weight: 3, effect: "cadeau", minDay: 2, template: "Un petit parachute argenté s'ouvre au-dessus de {{actor}}. Les mécènes ont choisi de lui envoyer {{gift}}. Le Capitole observe sa réaction." },
  { id: "night_sponsor_parachute", title: "Une lumière dans la nuit", phase: "nuit", weight: 4, effect: "cadeau", minDay: 2, template: "Une lueur traverse le ciel noir : un parachute argenté se pose près de {{actor}}. À l'intérieur, {{gift}}, offert par les mécènes du Capitole." },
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
  { id: "arena_weather_fog", title: "Des silhouettes dans le brouillard", phase: "nuit", weight: 7, effect: "neutre", actorStat: "discretion", weatherIds: ["brouillard"], template: "Le brouillard recouvre la {{biome}}. {{actor}} distingue des silhouettes, mais personne ne peut être certain de leur identité." },
  { id: "day_shared_fire", title: "Une confiance fragile", phase: "jour", weight: 9, effect: "neutre", relationshipEffect: "solidarite", targetRequired: true, actorStat: "charisme", variations: ["{{actor}} partage son dernier morceau de nourriture avec {{target}}. Les caméras captent ce geste, et le Capitole commence à s'intéresser à leur lien.", "{{actor}} accepte de faire halte avec {{target}}. Ils échangent quelques mots à voix basse avant de reprendre leur route ensemble."] , template: "{{actor}} partage un moment de répit avec {{target}}." },
  { id: "day_family_memory", title: "Un souvenir du district", phase: "jour", weight: 7, effect: "neutre", relationshipEffect: "confiance", targetRequired: true, actorStat: "charisme", variations: ["{{actor}} raconte à {{target}} un souvenir de son district. Pour quelques instants, l'arène semble loin.", "{{actor}} évoque sa famille devant {{target}}. Le silence qui suit en dit plus long que les mots."] , template: "{{actor}} se confie à {{target}}." },
  { id: "day_hidden_cache", title: "Une cache oubliée", phase: "jour", weight: 10, effect: "ressource", actorStat: "intelligence", variations: ["{{actor}} repère une cache dissimulée dans la {{biome}} et récupère {{resource}} avant que les caméras ne changent d'angle.", "Sous des pierres déplacées, {{actor}} découvre {{resource}}. Une trouvaille qui pourrait prolonger sa présence dans l'arène."] , template: "{{actor}} trouve {{resource}}." },
  { id: "day_spile_water", title: "L'eau cachée dans les arbres", phase: "jour", weight: 7, effect: "ressource", actorStat: "survie", biomeIds: ["foret_boreale", "jungle"], requiredToolId: "spile", resourceId: "spile_water", resourceLabel: "Eau recueillie au robinet d'arbre", conditions: { minThirst: 25 }, template: "{{actor}} installe son robinet d'arbre sur un tronc adapté et recueille une réserve d'eau potable dans la {{biome}}." },
  { id: "day_goblet_rainwater", title: "Recueillir la pluie", phase: "jour", weight: 8, effect: "ressource", actorStat: "survie", weatherIds: ["pluie", "orage"], requiredToolId: "glass_goblet", resourceId: "goblet_rainwater", resourceLabel: "Eau de pluie recueillie dans le gobelet", conditions: { minThirst: 25 }, template: "{{actor}} place son gobelet sous un abri ouvert et recueille de l'eau de pluie pendant l'averse. Le récipient reste intact." },
  { id: "day_wire_trap", title: "Le piège de fil métallique", phase: "jour", weight: 6, effect: "blessure", actorStat: "intelligence", biomeIds: ["foret_boreale", "jungle", "marais", "canyon"], requiredToolId: "wire_coil", template: "{{actor}} tend un piège discret avec sa bobine de fil. {{target}} s'y prend au passage et se blesse en tentant de se dégager." },
  { id: "night_campfire", title: "Un feu au cœur de la nuit", phase: "nuit", weight: 7, effect: "neutre", actorStat: "survie", requiredToolId: "matches", template: "{{actor}} allume un petit feu à l'abri du vent. La chaleur et les flammes lui permettent de reprendre son souffle pendant la nuit." },
  { id: "day_betrayal", title: "La trahison d'un allié", phase: "jour", weight: 6, effect: "elimination", relationshipEffect: "trahison", requiresAlliance: true, breakAlliance: true, actorStat: "force", variations: ["{{actor}} profite d'un instant d'inattention pour se retourner contre {{target}}. Leur alliance se termine dans le sang.", "La promesse ne vaut plus rien. {{actor}} attaque {{target}} et rompt leur alliance devant les caméras du Capitole."] , template: "{{actor}} trahit {{target}}." },
  { id: "night_betrayal", title: "Une promesse brisée dans la nuit", phase: "nuit", weight: 5, effect: "elimination", relationshipEffect: "trahison", requiresAlliance: true, breakAlliance: true, actorStat: "discretion", template: "Alors que {{target}} baisse sa garde, {{actor}} rompt leur alliance et l'attaque dans l'obscurité." },
  { id: "day_rival_attack", title: "Une vieille rancune éclate", phase: "jour", weight: 7, effect: "elimination", relationshipEffect: "agression", relationshipCondition: "hostile", requiresRivalry: true, actorStat: "force", template: "{{actor}} retrouve {{target}}. La rivalité qui les oppose éclate et le duel tourne à l'avantage de {{actor}}." },
  { id: "day_rescue", title: "Un geste risqué", phase: "jour", weight: 8, effect: "soin", actorStat: "survie", variations: ["{{actor}} prend le temps de nettoyer sa blessure malgré le danger. Le moindre bruit pourrait attirer un adversaire.", "{{actor}} improvise un bandage et reprend péniblement ses forces."] , template: "{{actor}} soigne sa blessure." },
  { id: "day_decoy", title: "Une fausse piste", phase: "jour", weight: 12, effect: "neutre", actorStat: "intelligence", template: "{{actor}} laisse volontairement de fausses traces derrière lui. Un autre tribut pourrait bientôt tomber dans le piège." },
  { id: "day_shelter_collapse", title: "L'abri ne tient plus", phase: "jour", weight: 8, effect: "blessure", actorStat: "agilite", template: "L'abri de {{target}} s'effondre brutalement. {{actor}} l'entend appeler à l'aide, mais les caméras ne quittent pas la scène." },
  { id: "night_confession", title: "Une confidence sous les étoiles", phase: "nuit", weight: 10, effect: "neutre", relationshipEffect: "confiance", targetRequired: true, actorStat: "charisme", variations: ["{{actor}} raconte à {{target}} ce qu'il espère retrouver après les Jeux. Aucun des deux ne parvient à dormir ensuite.", "{{actor}} et {{target}} parlent de leur vie d'avant. Pour la première fois depuis le lancement, le silence n'est pas menaçant."] , template: "{{actor}} se confie à {{target}}." },
  { id: "night_watch_rescue", title: "Une veille partagée", phase: "nuit", weight: 9, effect: "alliance", relationshipEffect: "solidarite", actorStat: "survie", template: "{{actor}} propose à {{target}} de monter la garde à tour de rôle. Une alliance prudente se renforce." },
  { id: "night_sabotage", title: "Le camp est saboté", phase: "nuit", weight: 7, effect: "blessure", relationshipEffect: "agression", relationshipCondition: "tendue", actorStat: "discretion", template: "{{actor}} découvre que {{target}} a saboté son abri avant la tombée de la nuit. L'altercation laisse des traces." },
  { id: "arena_gamemaker_fire_wall", title: "Le mur de flammes", phase: "jour", weight: 5, effect: "catastrophe", catastrophe: "incendie", minDay: 2, variations: ["Les maîtres du jeu déclenchent un mur de flammes qui traverse la {{biome}}. {{affected}} tentent d'échapper à la chaleur et aux fumées.", "Une ligne de feu surgit sans prévenir. Le Capitole vient de transformer la {{biome}} en piège pour {{affected}}."] , template: "Les maîtres du jeu embrasent l'arène autour de {{affected}}." },
  { id: "arena_gamemaker_toxic_fog", title: "Le brouillard toxique", phase: "nuit", weight: 6, effect: "catastrophe", catastrophe: "brouillard", minDay: 2, variations: ["Un brouillard corrosif envahit la {{biome}}. {{affected}} cherchent désespérément de quoi protéger leur peau et leurs voies respiratoires.", "Les écrans du Capitole s'allument : les maîtres du jeu libèrent un brouillard toxique sur {{affected}}."] , template: "Un brouillard toxique enveloppe {{affected}}." },
  { id: "arena_gamemaker_mutts", title: "Les créatures du Capitole", phase: "nuit", weight: 7, effect: "catastrophe", catastrophe: "mutts", minDay: 2, variations: ["Des créatures génétiquement modifiées surgissent dans la {{biome}}. {{affected}} sont pris pour cible dans la panique.", "Un grondement mécanique annonce l'arrivée des créatures du Capitole. {{affected}} n'ont que quelques secondes pour réagir."] , template: "Les créatures du Capitole attaquent {{affected}}." },
  { id: "arena_gamemaker_flash_flood", title: "La crue artificielle", phase: "jour", weight: 4, effect: "catastrophe", catastrophe: "crue", minDay: 2, template: "Les maîtres du jeu ouvrent les vannes. Une vague déferle dans la {{biome}} et emporte {{affected}}." },
  { id: "arena_gamemaker_quake", title: "Le sol se fracture", phase: "jour", weight: 4, effect: "catastrophe", catastrophe: "seisme", minDay: 3, template: "Un séisme artificiel secoue la {{biome}}. Les structures et les abris s'effondrent autour de {{affected}}." },
  { id: "arena_gamemaker_storm", title: "La tempête des maîtres du jeu", phase: "nuit", weight: 4, effect: "catastrophe", catastrophe: "orage", minDay: 3, template: "Les maîtres du jeu déchaînent une tempête au-dessus de la {{biome}}. La foudre frappe près de {{affected}}." },
  { id: "needs_find_water", title: "La quête d'une eau potable", phase: "jour", weight: 8, effect: "ressource", actorStat: "survie", resourceId: "water_forage", resourceLabel: "Eau recueillie", conditions: { minThirst: 38 }, template: "{{actor}} concentre ses efforts sur la recherche d'eau. Une réserve devient enfin accessible." },
  { id: "needs_find_food", title: "La faim pousse à la recherche", phase: "jour", weight: 8, effect: "ressource", actorStat: "survie", resourceId: "food_forage", resourceLabel: "Nourriture récoltée", conditions: { minHunger: 38 }, template: "{{actor}} fouille les environs à la recherche de nourriture et parvient à constituer une petite réserve." },
  { id: "needs_heat_exhaustion", title: "La chaleur fait vaciller les forces", phase: "jour", weight: 5, effect: "blessure", actorStat: "survie", weatherIds: ["canicule"], conditions: { minThirst: 78 }, template: "La chaleur devient insoutenable. {{target}} s'effondre et se blesse en cherchant un abri." },
  { id: "needs_cold_exhaustion", title: "Le froid gagne du terrain", phase: "nuit", weight: 5, effect: "blessure", actorStat: "survie", weatherIds: ["neige", "gel"], conditions: { minFatigue: 72 }, template: "Le froid et l'épuisement ont raison de {{target}}. Une chute dans la nuit lui laisse une blessure." },
  { id: "needs_night_recovery", title: "Un repos enfin réparateur", phase: "nuit", weight: 7, effect: "soin", conditions: { requiresWounded: true, minFatigue: 45 }, template: "{{actor}} trouve un abri et profite de quelques heures pour traiter ses blessures." },
  { id: "needs_morale_pact", title: "Ne pas céder au désespoir", phase: "nuit", weight: 5, effect: "alliance", relationshipEffect: "solidarite", actorStat: "charisme", conditions: { minHunger: 55, minThirst: 45 }, template: "{{actor}} propose à {{target}} de s'entraider malgré l'épuisement. Une alliance se forme dans l'adversité." },
  { id: "needs_overwhelmed", title: "Le corps impose une pause", phase: "jour", weight: 5, effect: "neutre", actorStat: "survie", conditions: { minFatigue: 84, maxHealth: 52 }, template: "{{actor}} doit s'arrêter pour reprendre son souffle. La fatigue accumulée transforme chaque décision en effort." },
  { id: "needs_low_morale", title: "Le silence du désespoir", phase: "nuit", weight: 5, effect: "neutre", actorStat: "survie", conditions: { maxMorale: 22 }, template: "{{actor}} reste longtemps sans bouger. Même les bruits familiers de l'arène semblent désormais lointains." },
  { id: "needs_exposure_shelter", title: "Chercher un abri avant l'épuisement", phase: "jour", weight: 6, effect: "neutre", actorStat: "survie", conditions: { minExposure: 72 }, template: "{{actor}} cherche un abri contre les éléments. Rester dehors plus longtemps pourrait aggraver son état." },
  { id: "day_hunger_argument", title: "La faim attise les reproches", phase: "jour", weight: 5, effect: "neutre", targetRequired: true, actorStat: "charisme", relationshipEffect: "agression", relationshipCondition: "tendue", conditions: { minHunger: 58, minFatigue: 42 }, template: "{{actor}} reproche à {{target}} d'avoir gardé une part trop importante des vivres. La faim rend chaque mot plus dur." },
  { id: "night_reconciliation", title: "Une trêve peut-être possible", phase: "nuit", weight: 5, effect: "neutre", targetRequired: true, actorStat: "charisme", relationshipEffect: "reconciliation", relationshipCondition: "tendue", template: "{{actor}} reconnaît devant {{target}} que la méfiance les a presque perdus. Aucun pardon n'est exigé, mais une trêve devient possible." },
  { id: "day_pain_memory", title: "La douleur ramène les souvenirs", phase: "jour", weight: 4, effect: "neutre", actorStat: "survie", conditions: { requiresWounded: true, maxMorale: 42 }, template: "{{actor}} tente de penser à autre chose que la douleur. Un souvenir du district revient avec une netteté inattendue." },
  { id: "night_support_after_injury", title: "Ne pas abandonner un allié blessé", phase: "nuit", weight: 6, effect: "alliance", actorStat: "charisme", relationshipEffect: "solidarite", conditions: { requiresWounded: true, minFatigue: 35 }, template: "{{actor}} propose à {{target}} de rester ensemble malgré les risques. La blessure rend l'entraide plus nécessaire que jamais." },
  { id: "night_old_grudge", title: "Une rancune qui ne dort pas", phase: "nuit", weight: 4, effect: "neutre", targetRequired: true, actorStat: "discretion", relationshipEffect: "agression", relationshipCondition: "hostile", template: "{{actor}} aperçoit {{target}} dans la pénombre. Aucun des deux n'a oublié ce qui les oppose." },
  { id: "day_thirst_judgement", title: "La soif brouille le jugement", phase: "jour", weight: 5, effect: "neutre", actorStat: "intelligence", conditions: { minThirst: 78 }, template: "{{actor}} peine à se concentrer. La soif rend les distances incertaines et les décisions plus risquées." },
  { id: "night_injury_fear", title: "La peur après la blessure", phase: "nuit", weight: 4, effect: "neutre", actorStat: "survie", conditions: { requiresWounded: true, maxHealth: 48, maxMorale: 48 }, template: "{{actor}} vérifie plusieurs fois son bandage. La douleur et l'incertitude rendent le moindre bruit menaçant." },
] as const;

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

function hasRelationship(
  tributes: readonly Tribute[],
  firstId: string,
  secondId: string,
  type: "rivalite" | "amitie" | "famille"
): boolean {
  const first = tributes.find((tribute) => tribute.id === firstId);
  const second = tributes.find((tribute) => tribute.id === secondId);
  return Boolean(
    first?.relations.some((relation) => relation.targetId === secondId && relation.type === type) ||
    second?.relations.some((relation) => relation.targetId === firstId && relation.type === type)
  );
}


export function getRelationshipDynamicsForPair(
  state: SimulationState,
  firstId: string,
  secondId: string
): RelationshipDynamics {
  const key = relationshipPairKey(firstId, secondId);
  return state.relationshipDynamics?.find((entry) =>
    relationshipPairKey(entry.memberIds[0], entry.memberIds[1]) === key
  ) ?? getInitialRelationshipDynamics(state.participantTributes, firstId, secondId);
}

function matchesRelationshipCondition(
  state: SimulationState,
  firstId: string,
  secondId: string,
  condition: RelationshipCondition
): boolean {
  const bond = getRelationshipDynamicsForPair(state, firstId, secondId);
  if (condition === "proche") return bond.trust >= 25 && bond.tension < 70;
  if (condition === "tendue") return bond.tension >= 30;
  return bond.trust <= -20 || bond.tension >= 65;
}

export function applyRelationshipEffect(
  state: SimulationState,
  firstId: string,
  secondId: string,
  effect: RelationshipEffect,
  sequence: number
): { dynamics: RelationshipDynamics[]; change: NonNullable<SimulationEventLog["relationshipChange"]> } {
  const deltas: Record<RelationshipEffect, { trust: number; tension: number; familiarity: number }> = {
    confiance: { trust: 12, tension: -4, familiarity: 12 },
    solidarite: { trust: 18, tension: -10, familiarity: 9 },
    trahison: { trust: -42, tension: 48, familiarity: 5 },
    agression: { trust: -20, tension: 28, familiarity: 4 },
    reconciliation: { trust: 22, tension: -26, familiarity: 8 }
  };
  const key = relationshipPairKey(firstId, secondId);
  const previous = getRelationshipDynamicsForPair(state, firstId, secondId);
  const delta = deltas[effect];
  const next: RelationshipDynamics = {
    ...previous,
    memberIds: [...previous.memberIds].sort() as [string, string],
    trust: Math.max(-100, Math.min(100, previous.trust + delta.trust)),
    tension: Math.max(0, Math.min(100, previous.tension + delta.tension)),
    familiarity: Math.max(0, Math.min(100, previous.familiarity + delta.familiarity)),
    sharedActs: previous.sharedActs + 1,
    lastInteractionSequence: sequence,
    lastEffect: effect
  };
  const base = state.relationshipDynamics ?? createInitialRelationshipDynamics(state.participantTributes);
  const dynamics = [...base.filter((entry) =>
    relationshipPairKey(entry.memberIds[0], entry.memberIds[1]) !== key
  ), next].sort((left, right) =>
    relationshipPairKey(left.memberIds[0], left.memberIds[1]).localeCompare(
      relationshipPairKey(right.memberIds[0], right.memberIds[1])
    )
  );
  return {
    dynamics,
    change: {
      memberIds: next.memberIds,
      effect,
      trustBefore: previous.trust,
      trustAfter: next.trust,
      tensionBefore: previous.tension,
      tensionAfter: next.tension,
      familiarityBefore: previous.familiarity,
      familiarityAfter: next.familiarity
    }
  };
}

function normalizedTraitNames(tribute: Tribute): string[] {
  return tribute.traits.map((trait) =>
    trait.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr")
  );
}

function getTraitEventAffinity(tribute: Tribute, definition: EventDefinition): number {
  const traits = normalizedTraitNames(tribute);
  const has = (...names: string[]) => traits.some((trait) => names.some((name) => trait.includes(name)));
  const id = definition.id.toLocaleLowerCase("fr");
  const social = /(pact|confession|memory|shared|reconcil|watch_rescue|support)/.test(id);
  const discreet = /(hide|escape|shelter|watch|tracks|decoy|confession)/.test(id);
  const aggressive = /(duel|clash|ambush|attack|betrayal|rival|sabotage)/.test(id);
  const inventive = /(cache|resource|decoy|forage|water|food)/.test(id);
  if (social && has("solidaire", "protect", "empath", "diplomat", "loyal")) return 1.18;
  if (social && has("méfiant", "mefiant", "farouche", "indépendant", "independant")) return 0.88;
  if (discreet && has("discret", "observ", "patient", "calme", "prudent")) return 1.16;
  if (aggressive && has("impulsif", "farouche", "fier", "courageux", "obstiné", "obstine")) return 1.14;
  if (aggressive && has("pacif", "empath", "réservé", "reserve")) return 0.88;
  if (inventive && has("inventif", "ingénieux", "ingenieux", "rusé", "ruse", "curieux", "méthodique", "methodique")) return 1.16;
  if (/(recovery|first_aid|rescue)/.test(id) && has("protect", "solidaire", "méthodique", "methodique", "patient")) return 1.12;
  return 1;
}

function getNeedEventAffinity(entry: SimulatedTribute, definition: EventDefinition): number {
  const needs = entry.needs ?? { hunger: 0, thirst: 0, fatigue: 0, health: 100, morale: 65, exposure: 0 };
  const id = definition.id.toLocaleLowerCase("fr");
  let affinity = 1;
  if (/(water|find_water)/.test(id)) affinity *= 1 + needs.thirst / 260;
  if (/(food|find_food)/.test(id)) affinity *= 1 + needs.hunger / 280;
  if (/(recovery|first_aid|rescue|shelter)/.test(id)) {
    affinity *= 1 + Math.max(needs.fatigue, needs.exposure) / 400;
  }
  if (/(confession|memory|pact|support|reconcil)/.test(id) && needs.morale < 55) {
    affinity *= 1 + (55 - needs.morale) / 220;
  }
  if (definition.effect === "soin" && (entry.wounds?.length ?? 0) > 0) affinity *= 1.15;
  return Math.max(0.65, Math.min(1.55, affinity));
}

function isEventAvailable(
  definition: EventDefinition,
  state: SimulationState,
  living: readonly SimulatedTribute[],
  tributes: readonly Tribute[]
): boolean {
  if (definition.phase !== state.phase) return false;
  if (definition.minDay && state.day < definition.minDay) return false;
  if ((definition.effect === "elimination" || definition.effect === "alliance" || definition.effect === "blessure" ||
    definition.effect === "catastrophe" || definition.targetRequired) && living.length < 2) return false;
  if (definition.effect === "alliance" && !hasOpenAlliancePair(state, living)) return false;
  if (definition.requiresAlliance && !living.some((first) =>
    living.some((second) => second.tributeId !== first.tributeId && hasAlliance(state.alliances, first.tributeId, second.tributeId))
  )) return false;
  if (definition.requiresRivalry && !living.some((first) =>
    living.some((second) => second.tributeId !== first.tributeId && hasRelationship(tributes, first.tributeId, second.tributeId, "rivalite"))
  )) return false;
  if (definition.effect === "catastrophe") {
    const previousCatastrophe = [...state.events].reverse().find((event) => event.definitionId.startsWith("arena_gamemaker_"));
    if (previousCatastrophe && state.sequence - previousCatastrophe.sequence < 6) return false;
  }
  if (definition.effect === "blessure" && !living.some((entry) => entry.condition === "indemne")) return false;
  if (definition.effect === "soin" && !living.some((entry) => entry.condition === "blesse")) return false;
  if (definition.requiredToolId && !living.some((entry) => hasEquippedTool(entry, definition.requiredToolId!))) return false;
  if (definition.biomeIds && !definition.biomeIds.includes(state.arena.biomeId)) return false;
  if (definition.weatherIds && (!state.arena.weatherEnabled || !definition.weatherIds.includes(state.arena.weather.id))) return false;
  if (definition.hazardId && !state.arena.hazards.some((hazard) => hazard.id === definition.hazardId)) return false;
  if (definition.effect === "ressource" && !definition.resourceId && state.arena.resources.length === 0) return false;
  if (definition.conditions && !actorCandidates(definition, state, living, tributes).some((entry) => {
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    return tribute ? matchesCustomConditions(definition.conditions, state, entry, tribute, living) : false;
  })) return false;
  if (definition.effect === "cadeau" && (
    state.origin === "multijoueur" ||
    state.mentorDistrict == null ||
    !living.some((entry) => tributes.find((tribute) => tribute.id === entry.tributeId)?.district !== state.mentorDistrict)
  )) return false;
  if (definition.relationshipCondition && !living.some((first, index) =>
    living.slice(index + 1).some((second) =>
      matchesRelationshipCondition(state, first.tributeId, second.tributeId, definition.relationshipCondition!)
    )
  )) return false;
  return true;
}

function actorCandidates(definition: EventDefinition, state: SimulationState, living: readonly SimulatedTribute[], tributes: readonly Tribute[]): SimulatedTribute[] {
  const withRelationshipCondition = (candidates: SimulatedTribute[]) => {
    const toolQualified = definition.requiredToolId
      ? candidates.filter((entry) => hasEquippedTool(entry, definition.requiredToolId!))
      : candidates;
    return definition.relationshipCondition
      ? toolQualified.filter((entry) => living.some((other) =>
          other.tributeId !== entry.tributeId &&
          matchesRelationshipCondition(state, entry.tributeId, other.tributeId, definition.relationshipCondition!)
        ))
      : toolQualified;
  };
  if (definition.effect === "cadeau") {
    return withRelationshipCondition(living.filter((entry) => {
      const district = tributes.find((tribute) => tribute.id === entry.tributeId)?.district;
      return district !== undefined && district !== state.mentorDistrict;
    }));
  }
  if (definition.effect === "ressource") return withRelationshipCondition([...living]);
  if (definition.effect === "soin") return withRelationshipCondition(living.filter((entry) => entry.condition === "blesse"));
  if (definition.requiresAlliance) {
    return withRelationshipCondition(living.filter((entry) =>
      living.some((other) => other.tributeId !== entry.tributeId && hasAlliance(state.alliances, entry.tributeId, other.tributeId))
    ));
  }
  if (definition.requiresRivalry) {
    return withRelationshipCondition(living.filter((entry) =>
      living.some((other) => other.tributeId !== entry.tributeId && hasRelationship(tributes, entry.tributeId, other.tributeId, "rivalite"))
    ));
  }
  if (definition.effect === "alliance") {
    return withRelationshipCondition(living.filter((entry) =>
      living.some((other) => other.tributeId !== entry.tributeId && !hasAlliance(state.alliances, entry.tributeId, other.tributeId))
    ));
  }
  if (definition.effect === "blessure") {
    return withRelationshipCondition(living.filter((entry) => living.some((other) => other.tributeId !== entry.tributeId && other.condition === "indemne")));
  }
  return withRelationshipCondition([...living]);
}

/**
 * Modulateur déterministe de comportement : une doctrine infléchit les probabilités,
 * mais ne donne jamais d'ordre précis et ne garantit aucun résultat.
 */
export function getMentorStrategyAffinity(
  strategy: MentorStrategyId | undefined,
  definitionId: string,
  effect: EventEffect | SimulationOutcome
): number {
  if (!strategy || strategy === "equilibree") return 1;
  const id = definitionId.toLocaleLowerCase("fr");
  const contains = (...tokens: string[]) => tokens.some((token) => id.includes(token));
  const discreet = contains("hide", "escape", "shelter", "watch", "tracks", "decoy");
  const survival = discreet || effect === "soin" || contains("recovery", "first_aid", "rescue", "forage", "find_water", "find_food", "resource");
  const resource = effect === "ressource" || contains("loot", "forage", "cache", "resource", "supply", "find_water", "find_food");
  const social = effect === "alliance" || contains("pact", "shared_fire", "family_memory", "confession", "watch_rescue", "morale_pact");
  const aggressive = effect === "elimination" || contains("duel", "clash", "ambush", "attack", "betrayal", "rival");
  switch (strategy) {
    case "prudente":
      return aggressive ? 0.78 : survival ? 1.22 : 1;
    case "discrete":
      return aggressive ? 0.82 : discreet ? 1.25 : 1;
    case "diplomate":
      return aggressive ? 0.76 : social ? 1.28 : 1;
    case "opportuniste":
      return resource ? 1.28 : aggressive ? 0.94 : 1;
    case "offensive":
      return aggressive ? 1.22 : survival ? 0.86 : 1;
    default:
      return 1;
  }
}

function matchesCustomConditions(
  conditions: CustomEventConditions | undefined,
  state: SimulationState,
  simulated: SimulationState["roster"][number],
  tribute: Tribute,
  living: readonly SimulationState["roster"][number][]
): boolean {
  if (!conditions) return true;
  if (conditions.minDay !== undefined && state.day < conditions.minDay) return false;
  if (conditions.maxDay !== undefined && state.day > conditions.maxDay) return false;
  if (conditions.minLiving !== undefined && living.length < conditions.minLiving) return false;
  if (conditions.maxLiving !== undefined && living.length > conditions.maxLiving) return false;
  if (conditions.biomeIds?.length && !conditions.biomeIds.includes(state.arena.biomeId)) return false;
  if (conditions.weatherIds?.length && (!state.arena.weatherEnabled || !conditions.weatherIds.includes(state.arena.weather.id))) return false;
  if (conditions.requiresWounded !== undefined && (simulated.condition === "blesse") !== conditions.requiresWounded) return false;
  const needs = simulated.needs ?? { hunger: 0, thirst: 0, fatigue: 0, health: 100, morale: 65, exposure: 0 };
  if (conditions.minHunger !== undefined && needs.hunger < conditions.minHunger) return false;
  if (conditions.maxHunger !== undefined && needs.hunger > conditions.maxHunger) return false;
  if (conditions.minThirst !== undefined && needs.thirst < conditions.minThirst) return false;
  if (conditions.maxThirst !== undefined && needs.thirst > conditions.maxThirst) return false;
  if (conditions.minFatigue !== undefined && needs.fatigue < conditions.minFatigue) return false;
  if (conditions.maxFatigue !== undefined && needs.fatigue > conditions.maxFatigue) return false;
  if (conditions.minHealth !== undefined && needs.health < conditions.minHealth) return false;
  if (conditions.maxHealth !== undefined && needs.health > conditions.maxHealth) return false;
  if (conditions.minMorale !== undefined && needs.morale < conditions.minMorale) return false;
  if (conditions.maxMorale !== undefined && needs.morale > conditions.maxMorale) return false;
  if (conditions.minExposure !== undefined && needs.exposure < conditions.minExposure) return false;
  if (conditions.maxExposure !== undefined && needs.exposure > conditions.maxExposure) return false;
  const traits = new Set(tribute.traits.map((trait) => trait.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("fr")));
  if (conditions.requiredTraits?.some((trait) => !traits.has(trait.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("fr")))) return false;
  if (conditions.excludedTraits?.some((trait) => traits.has(trait.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLocaleLowerCase("fr")))) return false;
  const itemIds = new Set([...(simulated.inventory ?? []).map((item) => item.itemId), ...simulated.resources, ...simulated.sponsorItems]);
  if (conditions.requiredItems?.some((item) => !itemIds.has(item))) return false;
  if (conditions.requiresAlliance && !living.some((other) => other.tributeId !== simulated.tributeId && hasAlliance(state.alliances, simulated.tributeId, other.tributeId))) return false;
  if (conditions.requiresRivalry && !living.some((other) => other.tributeId !== simulated.tributeId && hasRelationship(state.participantTributes, simulated.tributeId, other.tributeId, "rivalite"))) return false;
  return true;
}

function customEventDefinition(event: CustomSimulationEvent): EventDefinition {
  return {
    id: event.id,
    title: event.title,
    phase: event.phase,
    weight: event.weight,
    effect: event.effect,
    template: event.template,
    ...(event.actorStat ? { actorStat: event.actorStat } : {}),
    ...(event.targetRequired ? { targetRequired: true } : {}),
    ...(event.resourceId ? { resourceId: event.resourceId } : {}),
    ...(event.resourceLabel ? { resourceLabel: event.resourceLabel } : {}),
    ...(event.conditions ? { conditions: event.conditions } : {}),
    ...(event.relationshipEffect ? { relationshipEffect: event.relationshipEffect } : {}),
    ...(event.relationshipCondition ? { relationshipCondition: event.relationshipCondition } : {})
  };
}

export function resolveCombatOutcome(actor: SimulatedTribute, defender: SimulatedTribute): "elimination" | "blessure" {
  return doesWeaponOvercomeProtection(actor, defender) ? "elimination" : "blessure";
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
  if (definition.requiresAlliance) candidates = candidates.filter((entry) => hasAlliance(state.alliances, actor.tributeId, entry.tributeId));
  if (definition.requiresRivalry) candidates = candidates.filter((entry) => hasRelationship(tributes, actor.tributeId, entry.tributeId, "rivalite"));
  if (definition.relationshipCondition) candidates = candidates.filter((entry) =>
    matchesRelationshipCondition(state, actor.tributeId, entry.tributeId, definition.relationshipCondition!)
  );
  if (candidates.length === 0) return undefined;

  if (definition.effect === "neutre" && definition.targetRequired) {
    return weightedPick(candidates, random, (entry) => {
      const bond = getRelationshipDynamicsForPair(state, actor.tributeId, entry.tributeId);
      const knownAffection = hasRelationship(tributes, actor.tributeId, entry.tributeId, "amitie") ||
        hasRelationship(tributes, actor.tributeId, entry.tributeId, "famille");
      const socialWeight = knownAffection ? 1.35 : 1;
      if (definition.relationshipEffect === "agression") return socialWeight * (1 + bond.tension / 110);
      if (definition.relationshipEffect === "reconciliation") return 1 + bond.tension / 90;
      if (definition.relationshipEffect === "confiance" || definition.relationshipEffect === "solidarite") {
        return socialWeight * Math.max(0.35, 1 + bond.trust / 150);
      }
      return socialWeight * Math.max(0.35, 1 + bond.trust / 200);
    });
  }

  if (definition.effect === "alliance") {
    return weightedPick(candidates, random, (entry) => {
      const tribute = tributes.find((item) => item.id === entry.tributeId);
      return Math.min(10, getEffectiveStat(tribute ?? state.participantTributes[0], entry, "charisme") + getEquippedSponsorStatBonus(entry, "charisme")) + 1;
    });
  }

  return weightedPick(candidates, random, (entry) => {
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    if (!tribute) return 1;
    const defender = state.roster.find((item) => item.tributeId === entry.tributeId);
    const defence = Math.min(10, getEffectiveStat(tribute, defender ?? entry, "agilite") + getEquippedSponsorStatBonus(defender ?? entry, "agilite"))
      + Math.min(10, getEffectiveStat(tribute, defender ?? entry, "survie") + getEquippedSponsorStatBonus(defender ?? entry, "survie"))
      + Math.min(10, getEffectiveStat(tribute, defender ?? entry, "discretion") + getEquippedSponsorStatBonus(defender ?? entry, "discretion"));
    const protection = getEquippedProtectionPower(defender ?? entry);
    const observationBonus = hasEquippedTool(defender ?? entry, "binoculars") ? 1.8 : 0;
    const baseWeight = Math.max(1, 31 - defence - protection * 1.15 - observationBonus + (entry.condition === "blesse" ? 4 : 0));
    const actorTribute = tributes.find((item) => item.id === actor.tributeId);
    const relationTypes = [
      ...(actorTribute?.relations.filter((relation) => relation.targetId === entry.tributeId).map((relation) => relation.type) ?? []),
      ...tribute.relations.filter((relation) => relation.targetId === actor.tributeId).map((relation) => relation.type)
    ];
    // Une rivalité rend une confrontation plus probable ; les liens amicaux et familiaux la rendent moins probable.
    const bond = getRelationshipDynamicsForPair(state, actor.tributeId, entry.tributeId);
    let socialMultiplier = 1;
    if (relationTypes.includes("rivalite")) socialMultiplier *= 2.2;
    else if (hasAlliance(state.alliances, actor.tributeId, entry.tributeId) || relationTypes.includes("alliance")) socialMultiplier *= 0.45;
    else if (relationTypes.includes("famille")) socialMultiplier *= 0.35;
    else if (relationTypes.includes("amitie")) socialMultiplier *= 0.65;
    if (definition.relationshipEffect === "agression") socialMultiplier *= 1 + bond.tension / 100;
    else if (definition.relationshipEffect === "reconciliation") socialMultiplier *= 1 + bond.tension / 120;
    else if (definition.relationshipEffect === "trahison") socialMultiplier *= 1 + Math.max(0, bond.trust) / 80;
    else if (definition.relationshipEffect === "confiance" || definition.relationshipEffect === "solidarite") {
      socialMultiplier *= Math.max(0.35, 1 + bond.trust / 150);
    }
    return baseWeight * socialMultiplier;
  });
}

function interpolate(
  template: string,
  actor: string,
  target: string | undefined,
  state: SimulationState,
  resource?: { label: string },
  hazard?: { label: string },
  affected?: string,
  gift?: string
): string {
  return template
    .replaceAll("{{actor}}", actor)
    .replaceAll("{{target}}", target ?? "son adversaire")
    .replaceAll("{{biome}}", state.arena.biomeName.toLocaleLowerCase("fr"))
    .replaceAll("{{weather}}", state.arena.weather.label.toLocaleLowerCase("fr"))
    .replaceAll("{{resource}}", resource?.label.toLocaleLowerCase("fr") ?? "des provisions")
    .replaceAll("{{hazard}}", hazard?.label.toLocaleLowerCase("fr") ?? "un danger du terrain")
    .replaceAll("{{affected}}", affected ?? actor)
    .replaceAll("{{gift}}", gift ?? "un colis de ravitaillement");
}


function chooseCatastropheVictims(
  actor: SimulatedTribute,
  living: readonly SimulatedTribute[],
  tributes: readonly Tribute[],
  random: RandomSource
): SimulatedTribute[] {
  const wantedCount = Math.min(living.length, safeRandom(random) < 0.28 ? 3 : 2);
  const selected: SimulatedTribute[] = [actor];
  const remaining = living.filter((entry) => entry.tributeId !== actor.tributeId);
  while (selected.length < wantedCount && remaining.length > 0) {
    const victim = weightedPick(remaining, random, (entry) => {
      const tribute = tributes.find((item) => item.id === entry.tributeId);
      const survival = tribute ? getEffectiveStat(tribute, entry, "survie") : 5;
      const agility = tribute ? getEffectiveStat(tribute, entry, "agilite") : 5;
      const equippedSurvivalBonus = getEquippedSponsorStatBonus(entry, "survie");
      const protectionPower = getEquippedProtectionPower(entry);
      return Math.max(1, 17 - survival - agility * 0.35 - equippedSurvivalBonus * 1.8 - protectionPower * 1.25 +
        (entry.condition === "blesse" ? 5 : 0));
    });
    selected.push(victim);
    remaining.splice(remaining.findIndex((entry) => entry.tributeId === victim.tributeId), 1);
  }
  return selected;
}

function chooseAutomaticSponsorGift(recipient: SimulatedTribute, random: RandomSource) {
  return weightedPick(SPONSOR_GIFTS, random, (gift) => {
    if (recipient.condition === "blesse" && gift.effect === "soin") return 10;
    if (gift.effect === "eau" || gift.effect === "vivres") return 3;
    if (gift.effect === "outil" || gift.effect === "protection") return 2;
    return 1;
  });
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
  if (state.phaseEventCount < getPhaseEventLimit(state, aliveCount)) {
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

/**
 * Une santé arrivée à zéro est fatale. Cette résolution est aussi appliquée
 * aux anciennes sauvegardes afin qu'un tribut déjà à zéro ne puisse pas agir
 * ni être soigné après le chargement.
 */
function resolveFatalNeeds(state: SimulationState, tributes: readonly Tribute[], now: Date): SimulationState {
  const fallen = state.roster.filter((entry) => entry.alive && (entry.needs?.health ?? 100) <= 0);
  if (fallen.length === 0) return state;

  let sequence = state.sequence;
  const events: SimulationEventLog[] = fallen.map((entry) => {
    sequence += 1;
    const tribute = tributes.find((person) => person.id === entry.tributeId)
      ?? state.participantTributes.find((person) => person.id === entry.tributeId);
    const needs = entry.needs ?? { hunger: 0, thirst: 0, fatigue: 0, health: 0, morale: 0, exposure: 0 };
    const causes: string[] = [];
    if (needs.hunger >= 78) causes.push("faim");
    if (needs.thirst >= 68) causes.push("déshydratation");
    if (needs.exposure >= 82) causes.push("exposition");
    if (needs.fatigue >= 96) causes.push("épuisement");
    if ((entry.wounds?.length ?? 0) > 0) causes.push("blessures");
    const causeText = causes.length > 0 ? causes.join(", ") : "défaillance physique";
    const needsText = "Faim " + Math.round(needs.hunger) + "/100 · Soif " + Math.round(needs.thirst) +
      "/100 · Fatigue " + Math.round(needs.fatigue) + "/100 · Exposition " + Math.round(needs.exposure) + "/100.";
    const name = tribute?.name?.trim() || "Un tribut";
    return {
      id: stableSimulationId(state.randomSeed ?? 1, "event:" + sequence),
      definitionId: "survival_deprivation",
      title: "Les privations deviennent fatales",
      text: name + " succombe dans l'arène après l'effondrement de son état de santé. Facteurs relevés : " + causeText + ".",
      day: state.day,
      phase: state.phase as PlayableSimulationPhase,
      sequence,
      participantIds: [entry.tributeId],
      outcome: "elimination",
      eliminatedTributeId: entry.tributeId,
      createdAt: now.toISOString(),
      consequences: ["Santé : 0/100. Élimination irréversible.", needsText]
    };
  });

  const fallenIds = new Set(fallen.map((entry) => entry.tributeId));
  return {
    ...state,
    sequence,
    updatedAt: now.toISOString(),
    roster: state.roster.map((entry) => fallenIds.has(entry.tributeId) ? { ...entry, alive: false } : entry),
    events: [...state.events, ...events]
  };
}

function finalizeSimulationStep(
  state: SimulationState,
  previousDay: number,
  tributes: readonly Tribute[],
  random: RandomSource,
  getRandomCursor: () => number
): SimulationState {
  const nextState = { ...state, ...nextPhase(state, livingRoster(state).length) };
  if (nextState.status === "running" && nextState.day > previousDay) {
    const fundedState = nextState.origin === "multijoueur"
      ? nextState
      : applyDailySponsorFunding(nextState, tributes, nextState.day);
    const advancedArena = advanceArenaWeather(fundedState.arena, fundedState.day, random);
    return { ...fundedState, arena: advancedArena, randomCursor: getRandomCursor() };
  }
  return { ...nextState, randomCursor: getRandomCursor() };
}

export function getPhaseLabel(phase: SimulationPhase): string {
  return SIMULATION_PHASE_LABELS[phase];
}

export interface StartSimulationOptions {
  origin?: SimulationOrigin;
  seed?: number;
  customEvents?: readonly CustomSimulationEvent[];
  mentorDistrict?: number | null;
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
  random?: RandomSource,
  weatherEnabled = true,
  options: StartSimulationOptions = {}
): SimulationState {
  const namedTributes = tributes.filter((tribute) => tribute.name.trim().length > 0);
  if (namedTributes.length !== tributes.length) throw new Error("Tous les tributs retenus doivent avoir un nom.");
  if (namedTributes.length < 2 || namedTributes.length > 48) throw new Error("Une partie doit compter entre 2 et 48 tributs.");
  if (new Set(namedTributes.map((tribute) => tribute.id)).size !== namedTributes.length) throw new Error("Chaque tribut doit posséder un identifiant unique.");

  const timestamp = now.toISOString();
  const fallbackSeed = options.seed === undefined
    ? Math.floor(safeRandom(random ?? Math.random) * 4294967296)
    : Number(options.seed);
  const seed = normalizeSeed(options.seed, fallbackSeed);
  const stream = random ? null : mulberry32(seed);
  const rng = random ?? stream!.next;
  const origin = options.origin ?? "multijoueur";
  const memorialEligibleTributeIds = origin === "solo"
    ? (options.memorialEligibleTributeIds ?? []).filter((id) => tributes.some((tribute) => tribute.id === id)).slice(0, 1)
    : [];
  const requestedMentorDistrict = options.mentorDistrict;
  const mentorDistrict = origin === "multijoueur"
    ? null
    : Number.isInteger(requestedMentorDistrict) && Number(requestedMentorDistrict) >= 1 && Number(requestedMentorDistrict) <= 12
      ? Number(requestedMentorDistrict)
      : origin === "solo"
        ? namedTributes.find((tribute) => memorialEligibleTributeIds.includes(tribute.id))?.district ?? null
        : null;
  const arena = generateArena(rng, now, weatherEnabled);
  const roster: SimulatedTribute[] = namedTributes.map((tribute) => createInitialSimulatedTribute(tribute.id));
  const simulationId = stableSimulationId(seed, timestamp + ":" + namedTributes.map((tribute) => tribute.id).join("|"));
  const prologue: SimulationEventLog = {
    id: stableSimulationId(seed, "event:1"),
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
    id: simulationId, status: "running", phase: "bain_de_sang", day: 1, phaseEventCount: 0,
    sequence: 1,
    startedAt: timestamp,
    updatedAt: timestamp,
    roster,
    participantTributes: namedTributes.map(snapshotTribute),
    origin,
    mentorDistrict,
    memorialEligibleTributeIds,
    arena,
    sponsorship: origin === "multijoueur"
      ? { ...createSponsorshipState(namedTributes), fundsByDistrict: {}, legacyReserve: null }
      : createSponsorshipState(namedTributes, options.sponsorPresentation),
    ...(options.sponsorPresentation && origin !== "multijoueur" ? { sponsorPresentation: options.sponsorPresentation } : {}),
    alliances: initialAlliances,
    relationshipDynamics: createInitialRelationshipDynamics(namedTributes),
    events: [prologue],
    winnerTributeId: null,
    randomSeed: seed,
    randomCursor: stream?.cursor ?? 0,
    customEvents: normalizeCustomEvents(options.customEvents),
    mentorStrategies: {}
  };
}

export function advanceSimulation(
  current: SimulationState,
  tributes: readonly Tribute[],
  random?: RandomSource,
  now = new Date()
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") return current;
  const stream = random ? null : mulberry32(current.randomSeed ?? 1, current.randomCursor ?? 0);
  const rng = random ?? stream!.next;
  const previouslyFallen = resolveFatalNeeds(current, tributes, now);
  if (previouslyFallen !== current) {
    return finalizeSimulationStep(
      previouslyFallen,
      current.day,
      tributes,
      rng,
      () => stream?.cursor ?? previouslyFallen.randomCursor ?? 0
    );
  }
  const living = livingRoster(current);
  if (living.length <= 1) {
    const winner = living[0]?.tributeId ?? null;
    return { ...current, status: "finished", phase: "terminee", winnerTributeId: winner, updatedAt: now.toISOString() };
  }

  const definitions = [...EVENT_LIBRARY, ...(current.customEvents ?? []).map(customEventDefinition)];
  const candidates = definitions.filter((definition) => isEventAvailable(definition, current, living, tributes));
  const actorsByDefinition = new Map(candidates.map((definition) => {
    const actors = actorCandidates(definition, current, living, tributes).filter((entry) => {
      if (!definition.conditions) return true;
      const person = tributes.find((item) => item.id === entry.tributeId);
      return person ? matchesCustomConditions(definition.conditions, current, entry, person, living) : false;
    });
    return [definition.id, actors] as const;
  }));
  const recentEventIds = new Set(current.events.slice(-3).map((event) => event.definitionId));
  const selected = weightedPick(candidates, rng, (definition) => {
    let weight = definition.weight;
    if (recentEventIds.has(definition.id)) weight *= 0.22;
    if (definition.effect === "elimination" && living.length <= 8) weight *= 1.45;
    if (definition.effect === "elimination" && living.length <= 4) weight *= 1.65;
    if (definition.effect === "catastrophe") weight *= current.day >= 3 ? 1.45 : 0.65;
    if (definition.effect === "alliance" && living.length <= 5) weight *= 0.55;

    // La doctrine du district participe au choix du comportement, pas seulement au choix de l'acteur.
    // Les autres mentors conservent leur propre doctrine ; les districts sans réglage restent équilibrés.
    const potentialActors = actorsByDefinition.get(definition.id) ?? [];
    if (potentialActors.length > 0) {
      const averageMentorAffinity = potentialActors.reduce((sum, entry) => {
        const person = tributes.find((item) => item.id === entry.tributeId);
        return sum + getMentorStrategyAffinity(
          person ? current.mentorStrategies?.[String(person.district)] : undefined,
          definition.id,
          definition.effect
        );
      }, 0) / potentialActors.length;
      weight *= averageMentorAffinity;
    }
    return weight;
  });
  const actors = actorsByDefinition.get(selected.id) ?? actorCandidates(selected, current, living, tributes);
  const actor = weightedPick(actors, rng, (entry) => {
    const person = tributes.find((item) => item.id === entry.tributeId);
    const aptitudeWeight = selected.actorStat && person
      ? Math.min(10, getEffectiveStat(person, entry, selected.actorStat) +
          getEquippedSponsorStatBonus(entry, selected.actorStat)) + 1
      : 1;
    const strategy = person ? current.mentorStrategies?.[String(person.district)] : undefined;
    return aptitudeWeight *
      getMentorStrategyAffinity(strategy, selected.id, selected.effect) *
      (person ? getTraitEventAffinity(person, selected) : 1) *
      getNeedEventAffinity(entry, selected) *
      getEquippedToolEventAffinity(entry, selected.id);
  });
  const target = selected.targetRequired || selected.effect === "elimination" || selected.effect === "alliance" || selected.effect === "blessure"
    ? chooseTarget(selected, current, actor, living, tributes, rng)
    : undefined;
  const availableResources = current.arena.resources;
  const acquiredResource = selected.effect === "ressource"
    ? selected.resourceId
      ? { id: selected.resourceId, label: selected.resourceLabel ?? selected.resourceId, description: "Ressource définie par l'événement.", abundance: "moderee" as const }
      : availableResources.length
        ? weightedPick(availableResources, rng, (resource) => resource.abundance === "abondante" ? 3 : resource.abundance === "rare" ? 1 : 2)
        : undefined
    : undefined;
  const selectedHazard = selected.hazardId
    ? current.arena.hazards.find((hazard) => hazard.id === selected.hazardId)
    : undefined;
  const acquiredGift = selected.effect === "cadeau" ? chooseAutomaticSponsorGift(actor, rng) : undefined;
  const resourceQuantity = selected.id === "day_spile_water" ? 2 : 1;
  const catastropheVictims = selected.effect === "catastrophe"
    ? chooseCatastropheVictims(actor, living, tributes, rng)
    : [];

  const roster = current.roster.map((entry) => ({
    ...entry,
    resources: [...entry.resources],
    sponsorItems: [...entry.sponsorItems]
  }));
  const actorEntry = roster.find((entry) => entry.tributeId === actor.tributeId);
  const targetEntry = target ? roster.find((entry) => entry.tributeId === target.tributeId) : undefined;
  let outcome: SimulationOutcome = "neutre";
  let alliances = [...current.alliances];
  let eliminatedTributeId: string | undefined;
  let resourceId: string | undefined;
  let protectedByEquipment = false;
  let campfireUsed = false;
  let wireTrapUsed = false;

  let affectedTributeIds: string[] = [];
  if (selected.effect === "elimination" && targetEntry) {
    if (resolveCombatOutcome(actorEntry ?? actor, targetEntry) === "blessure") {
      const protectionPower = getEquippedProtectionPower(targetEntry);
      Object.assign(targetEntry, addWound(
        targetEntry,
        stableSimulationId(current.randomSeed ?? 1, "wound:" + (current.sequence + 1)),
        rng,
        undefined,
        protectionPower
      ));
      protectedByEquipment = true;
      outcome = "blessure";
    } else {
      targetEntry.alive = false;
      if (actorEntry) actorEntry.kills += 1;
      outcome = "elimination";
      eliminatedTributeId = targetEntry.tributeId;
      if (selected.breakAlliance) {
        alliances = alliances.filter((alliance) =>
          !alliance.memberIds.includes(actor.tributeId) || !alliance.memberIds.includes(targetEntry.tributeId)
        );
      }
    }
  } else if (selected.effect === "alliance" && targetEntry) {
    const pair = [actor.tributeId, targetEntry.tributeId].sort() as [string, string];
    alliances = [...alliances, { memberIds: pair, formedAtSequence: current.sequence + 1 }];
    outcome = "alliance";
  } else if (selected.effect === "blessure" && targetEntry) {
    Object.assign(targetEntry, addWound(
      targetEntry,
      stableSimulationId(current.randomSeed ?? 1, "wound:" + (current.sequence + 1)),
      rng,
      undefined,
      getEquippedProtectionPower(targetEntry)
    ));
    if (selected.id === "day_wire_trap" && actorEntry) {
      Object.assign(actorEntry, consumeInventoryItem(actorEntry, "wire_coil"));
      wireTrapUsed = true;
    }
    outcome = "blessure";
  } else if (selected.id === "night_campfire" && actorEntry) {
    const needs = { ...(actorEntry.needs ?? { hunger: 8, thirst: 8, fatigue: 5, health: 100, morale: 65, exposure: 0 }) };
    const roughWeather = current.arena.weather.temperatureC <= 8 ||
      ["pluie", "orage", "neige", "gel", "vent"].includes(current.arena.weather.id);
    needs.fatigue = Math.max(0, needs.fatigue - 14);
    needs.morale = Math.min(100, needs.morale + 8);
    needs.exposure = Math.max(0, needs.exposure - (roughWeather ? 18 : 4));
    Object.assign(actorEntry, { needs });
    Object.assign(actorEntry, consumeInventoryItem(actorEntry, "matches"));
    campfireUsed = true;
  } else if (selected.effect === "soin" && actorEntry) {
    Object.assign(actorEntry, healWounds(actorEntry, 1, 10));
    outcome = "soin";
  } else if (selected.effect === "ressource" && actorEntry && acquiredResource) {
    Object.assign(actorEntry, addInventoryItem(
      actorEntry, acquiredResource.id, acquiredResource.label, resourceQuantity,
      selected.resourceId ? "custom" : "arena", current.sequence + 1
    ));
    resourceId = acquiredResource.id;
    outcome = "ressource";
  } else if (selected.effect === "cadeau" && actorEntry && acquiredGift) {
    Object.assign(actorEntry, addInventoryItem(actorEntry, acquiredGift.id, acquiredGift.name, 1, "sponsor", current.sequence + 1));
    outcome = "cadeau_sponsor";
  } else if (selected.effect === "catastrophe" && catastropheVictims.length > 0) {
    let causedInjury = false;
    for (const victim of catastropheVictims) {
      const victimEntry = roster.find((entry) => entry.tributeId === victim.tributeId);
      if (!victimEntry || !victimEntry.alive) continue;
      const tribute = tributes.find((entry) => entry.id === victim.tributeId);
      const survival = tribute ? getEffectiveStat(tribute, victimEntry, "survie") : 5;
      const protectionPower = getEquippedProtectionPower(victimEntry);
      const fatalRisk = Math.max(0.01, (victimEntry.condition === "blesse" ? 0.34 : 0.06) +
        Math.max(0, 4 - survival) * 0.035 + (selected.catastrophe === "mutts" ? 0.12 : 0) -
        Math.min(0.2, protectionPower * 0.035));
      if (!eliminatedTributeId && safeRandom(rng) < fatalRisk) {
        victimEntry.alive = false;
        eliminatedTributeId = victim.tributeId;
      } else {
        Object.assign(victimEntry, addWound(
          victimEntry,
          stableSimulationId(current.randomSeed ?? 1, "catastrophe-wound:" + (current.sequence + 1) + ":" + victim.tributeId),
          rng,
          undefined,
          protectionPower
        ));
        causedInjury = true;
      }
    }
    affectedTributeIds = catastropheVictims.map((entry) => entry.tributeId);
    outcome = eliminatedTributeId ? "elimination" : causedInjury ? "blessure" : "neutre";
  }

  const actorTribute = tributes.find((item) => item.id === actor.tributeId);
  const targetTribute = target ? tributes.find((item) => item.id === target.tributeId) : undefined;
  const actorName = actorTribute?.name ?? "Un tribut";
  const targetName = targetTribute?.name ?? "un autre tribut";
  const affectedNames = affectedTributeIds
    .map((id) => tributes.find((item) => item.id === id)?.name ?? "un tribut")
    .join(", ");
  const relationshipBefore = target
    ? getRelationshipDynamicsForPair(current, actor.tributeId, target.tributeId)
    : { trust: 0, tension: 0 };
  const narrativeVariants = getContextualNarrativeVariants(
    selected.id,
    selected.variations?.length ? selected.variations : [selected.template],
    {
      day: current.day,
      actorTraits: actorTribute?.traits ?? [],
      actorNeeds: actorEntry?.needs ?? { hunger: 0, thirst: 0, fatigue: 0, health: 100, morale: 65, exposure: 0 },
      actorWoundCount: actorEntry?.wounds?.length ?? 0,
      targetTraits: targetTribute?.traits ?? [],
      targetWoundCount: targetEntry?.wounds?.length ?? 0,
      relationshipTrust: relationshipBefore.trust,
      relationshipTension: relationshipBefore.tension
    }
  );
  // Le choix cosmétique du texte possède son propre flux déterministe. Une nouvelle
  // variante ne doit jamais décaler les prochains tirages mécaniques de l'arène.
  const narrativeSeed = normalizeSeed(
    (current.randomSeed ?? 1) ^ hashString("narrative:" + (current.sequence + 1) + ":" + selected.id)
  );
  const narrativeRandom = mulberry32(narrativeSeed).next;
  const narrativeTemplate = weightedPick(narrativeVariants, narrativeRandom, (variant) => variant.weight).text;
  const relationshipEffect = selected.relationshipEffect ?? (outcome === "alliance" ? "solidarite" : undefined);
  const relationshipUpdate = target && relationshipEffect
    ? applyRelationshipEffect(current, actor.tributeId, target.tributeId, relationshipEffect, current.sequence + 1)
    : null;
  const eventId = stableSimulationId(current.randomSeed ?? 1, "event:" + (current.sequence + 1));
  const eventText = protectedByEquipment
    ? actorName + " attaque " + targetName + ", mais son équipement de protection amortit le coup. " +
      targetName + " est blessé et survit à la confrontation."
    : interpolate(
      narrativeTemplate, actorName, targetName, current, acquiredResource, selectedHazard,
      affectedNames, acquiredGift?.name
    );
  const event: SimulationEventLog = {
    id: eventId,
    definitionId: selected.id,
    title: selected.title,
    text: eventText,
    day: current.day,
    phase: current.phase as PlayableSimulationPhase,
    sequence: current.sequence + 1,
    participantIds: affectedTributeIds.length > 0
      ? affectedTributeIds
      : target ? [actor.tributeId, target.tributeId] : [actor.tributeId],
    outcome,
    ...(relationshipUpdate ? { relationshipChange: relationshipUpdate.change } : {}),
    ...(eliminatedTributeId ? { eliminatedTributeId } : {}),
    ...(resourceId ? { resourceId } : {}),
    ...(selectedHazard ? { hazardId: selectedHazard.id } : {}),
    ...(acquiredGift ? { giftId: acquiredGift.id, giftCost: 0, sponsorName: "Mécènes du Capitole" } : {}),
    createdAt: now.toISOString(),
    consequences: [
      ...(protectedByEquipment ? ["Protection : l'équipement porté bloque le coup fatal ; la blessure est enregistrée."] : []),
      ...(campfireUsed ? ["Feu de camp : fatigue réduite, moral et exposition améliorés ; une boîte d'allumettes est consommée."] : []),
      ...(wireTrapUsed ? ["Piège : une bobine de fil métallique est consommée pour blesser la cible."] : []),
      ...(selected.id === "day_goblet_rainwater" ? ["Gobelet : l'eau de pluie est ajoutée à l'inventaire ; le récipient reste équipé et réutilisable."] : []),
      ...(outcome === "blessure" ? ["Une blessure et ses effets durables sont enregistrés."] : []),
      ...(resourceId ? ["Inventaire : +" + resourceQuantity + " × " + (acquiredResource?.label ?? resourceId) + " (poids pris en compte)."] : []),
      ...(acquiredGift ? ["Colis reçu et conservé ; aucune utilisation automatique."] : [])
    ]
  };

  const afterEvent: SimulationState = {
    ...current,
    sequence: current.sequence + 1,
    phaseEventCount: current.phaseEventCount + 1,
    updatedAt: now.toISOString(),
    roster: roster.map((entry) => {
      const tribute = tributes.find((person) => person.id === entry.tributeId);
      return tribute ? advanceTributeNeeds(entry, tribute, current.phase, current.arena.weather) : entry;
    }),
    alliances,
    ...(relationshipUpdate ? { relationshipDynamics: relationshipUpdate.dynamics } : {}),
    sponsorship: acquiredGift
      ? {
          ...current.sponsorship,
          deliveries: [...current.sponsorship.deliveries, {
            id: event.id,
            tributeId: actor.tributeId,
            giftId: acquiredGift.id,
            giftName: acquiredGift.name,
            mentorName: "Mécènes du Capitole",
            cost: 0,
            day: current.day,
            createdAt: now.toISOString()
          }]
        }
      : current.sponsorship,
    events: [...current.events, event],
    randomCursor: stream?.cursor ?? current.randomCursor ?? 0
  };
  const withFatalities = resolveFatalNeeds(afterEvent, tributes, now);
  return finalizeSimulationStep(
    withFatalities,
    current.day,
    tributes,
    rng,
    () => stream?.cursor ?? withFatalities.randomCursor ?? 0
  );
}
