import type { ArenaBiomeId, ArenaWeatherId, CustomEventConditions, CustomSimulationEvent, RelationshipCondition, RelationshipEffect } from "../tributes/model.ts";

const BIOMES: ArenaBiomeId[] = [
  "foret_boreale", "desert_rouge", "toundra", "marais", "volcan", "cite_ruinee",
  "prairie_florale", "haute_montagne", "jungle", "littoral", "canyon", "plaine_salee"
];
const WEATHER: ArenaWeatherId[] = ["clair", "pluie", "orage", "brouillard", "neige", "canicule", "vent", "cendres", "grele", "gel"];
const PHASES = ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale"] as const;
const EFFECTS = ["neutre", "elimination", "alliance", "blessure", "soin", "ressource"] as const;

function boundedNumber(value: unknown, min: number, max: number): number | undefined {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.floor(number))) : undefined;
}

function cleanStringArray(value: unknown, maximum = 30): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((entry): entry is string => typeof entry === "string")
      .map((entry) => entry.trim().slice(0, 80)).filter(Boolean))].slice(0, maximum)
    : [];
}

export function normalizeCustomEventConditions(value: unknown): CustomEventConditions | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const conditions: CustomEventConditions = {
    ...(boundedNumber(raw.minDay, 1, 999) !== undefined ? { minDay: boundedNumber(raw.minDay, 1, 999) } : {}),
    ...(boundedNumber(raw.maxDay, 1, 999) !== undefined ? { maxDay: boundedNumber(raw.maxDay, 1, 999) } : {}),
    ...(boundedNumber(raw.minLiving, 1, 48) !== undefined ? { minLiving: boundedNumber(raw.minLiving, 1, 48) } : {}),
    ...(boundedNumber(raw.maxLiving, 1, 48) !== undefined ? { maxLiving: boundedNumber(raw.maxLiving, 1, 48) } : {}),
    ...(Array.isArray(raw.biomeIds) ? { biomeIds: raw.biomeIds.filter((entry): entry is ArenaBiomeId => BIOMES.includes(entry as ArenaBiomeId)).slice(0, 12) } : {}),
    ...(Array.isArray(raw.weatherIds) ? { weatherIds: raw.weatherIds.filter((entry): entry is ArenaWeatherId => WEATHER.includes(entry as ArenaWeatherId)).slice(0, 10) } : {}),
    ...(typeof raw.requiresWounded === "boolean" ? { requiresWounded: raw.requiresWounded } : {}),
    ...(typeof raw.requiresAlliance === "boolean" ? { requiresAlliance: raw.requiresAlliance } : {}),
    ...(typeof raw.requiresRivalry === "boolean" ? { requiresRivalry: raw.requiresRivalry } : {}),
    ...(boundedNumber(raw.minHunger, 0, 100) !== undefined ? { minHunger: boundedNumber(raw.minHunger, 0, 100) } : {}),
    ...(boundedNumber(raw.maxHunger, 0, 100) !== undefined ? { maxHunger: boundedNumber(raw.maxHunger, 0, 100) } : {}),
    ...(boundedNumber(raw.minThirst, 0, 100) !== undefined ? { minThirst: boundedNumber(raw.minThirst, 0, 100) } : {}),
    ...(boundedNumber(raw.maxThirst, 0, 100) !== undefined ? { maxThirst: boundedNumber(raw.maxThirst, 0, 100) } : {}),
    ...(boundedNumber(raw.minFatigue, 0, 100) !== undefined ? { minFatigue: boundedNumber(raw.minFatigue, 0, 100) } : {}),
    ...(boundedNumber(raw.maxFatigue, 0, 100) !== undefined ? { maxFatigue: boundedNumber(raw.maxFatigue, 0, 100) } : {}),
    ...(boundedNumber(raw.minHealth, 0, 100) !== undefined ? { minHealth: boundedNumber(raw.minHealth, 0, 100) } : {}),
    ...(boundedNumber(raw.maxHealth, 0, 100) !== undefined ? { maxHealth: boundedNumber(raw.maxHealth, 0, 100) } : {}),
    ...(boundedNumber(raw.minMorale, 0, 100) !== undefined ? { minMorale: boundedNumber(raw.minMorale, 0, 100) } : {}),
    ...(boundedNumber(raw.maxMorale, 0, 100) !== undefined ? { maxMorale: boundedNumber(raw.maxMorale, 0, 100) } : {}),
    ...(boundedNumber(raw.minExposure, 0, 100) !== undefined ? { minExposure: boundedNumber(raw.minExposure, 0, 100) } : {}),
    ...(boundedNumber(raw.maxExposure, 0, 100) !== undefined ? { maxExposure: boundedNumber(raw.maxExposure, 0, 100) } : {}),
    requiredTraits: cleanStringArray(raw.requiredTraits),
    excludedTraits: cleanStringArray(raw.excludedTraits),
    requiredItems: cleanStringArray(raw.requiredItems)
  };
  if (conditions.minDay !== undefined && conditions.maxDay !== undefined && conditions.minDay > conditions.maxDay) {
    throw new Error("Un événement personnalisé ne peut pas commencer après sa date de fin.");
  }
  if (conditions.minLiving !== undefined && conditions.maxLiving !== undefined && conditions.minLiving > conditions.maxLiving) {
    throw new Error("Le nombre minimal de survivants dépasse le maximum.");
  }
  const ranges = [
    ["minHunger", "maxHunger"], ["minThirst", "maxThirst"], ["minFatigue", "maxFatigue"],
    ["minHealth", "maxHealth"], ["minMorale", "maxMorale"], ["minExposure", "maxExposure"]
  ] as const;
  for (const [minimum, maximum] of ranges) {
    const min = conditions[minimum];
    const max = conditions[maximum];
    if (min !== undefined && max !== undefined && min > max) {
      throw new Error("Une condition de besoin possède des bornes inversées : " + minimum + " / " + maximum + ".");
    }
  }
  return conditions;
}

export function normalizeCustomEvents(value: unknown): CustomSimulationEvent[] {
  if (!Array.isArray(value)) return [];
  const result: CustomSimulationEvent[] = [];
  const ids = new Set<string>();
  for (const candidate of value.slice(0, 100)) {
    if (!candidate || typeof candidate !== "object") continue;
    const raw = candidate as Record<string, unknown>;
    const id = typeof raw.id === "string" ? raw.id.trim().slice(0, 80) : "";
    const title = typeof raw.title === "string" ? raw.title.trim().slice(0, 120) : "";
    const template = typeof raw.template === "string" ? raw.template.trim().slice(0, 1200) : "";
    if (!id || !title || !template || ids.has(id)) continue;
    if (!PHASES.includes(raw.phase as (typeof PHASES)[number])) continue;
    if (!EFFECTS.includes(raw.effect as (typeof EFFECTS)[number])) continue;
    const weight = Number(raw.weight);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) continue;
    const conditions = normalizeCustomEventConditions(raw.conditions);
    result.push({
      id,
      title,
      phase: raw.phase as CustomSimulationEvent["phase"],
      weight,
      effect: raw.effect as CustomSimulationEvent["effect"],
      template,
      ...(typeof raw.actorStat === "string" && ["force", "agilite", "intelligence", "survie", "charisme", "discretion"].includes(raw.actorStat)
        ? { actorStat: raw.actorStat as CustomSimulationEvent["actorStat"] } : {}),
      ...(typeof raw.targetRequired === "boolean" ? { targetRequired: raw.targetRequired } : {}),
      ...(typeof raw.resourceId === "string" ? { resourceId: raw.resourceId.slice(0, 80) } : {}),
      ...(typeof raw.resourceLabel === "string" ? { resourceLabel: raw.resourceLabel.slice(0, 100) } : {}),
      ...(conditions ? { conditions } : {}),
      ...(typeof raw.relationshipEffect === "string" && ["confiance", "solidarite", "trahison", "agression", "reconciliation"].includes(raw.relationshipEffect)
        ? { relationshipEffect: raw.relationshipEffect as RelationshipEffect } : {}),
      ...(typeof raw.relationshipCondition === "string" && ["proche", "tendue", "hostile"].includes(raw.relationshipCondition)
        ? { relationshipCondition: raw.relationshipCondition as RelationshipCondition } : {})
    });
    ids.add(id);
  }
  return result;
}

export function exportCustomEventBundle(events: readonly CustomSimulationEvent[]): string {
  return JSON.stringify({ format: "expiation-events-v1", events: normalizeCustomEvents(events) }, null, 2);
}

export function importCustomEventBundle(value: string): CustomSimulationEvent[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("Le fichier d'événements n'est pas un JSON valide.");
  }
  if (!parsed || typeof parsed !== "object" || (parsed as Record<string, unknown>).format !== "expiation-events-v1") {
    throw new Error("Ce fichier n'est pas un paquet d'événements L’Expiation reconnu.");
  }
  return normalizeCustomEvents((parsed as Record<string, unknown>).events);
}
