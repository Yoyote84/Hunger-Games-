import type {
  EquipmentLoadout,
  InventoryCategory,
  InventorySource,
  InventoryStack,
  SimulationCondition,
  SimulatedTribute,
  StatKey,
  Tribute,
  TributeNeeds,
  TributeWound,
  ArenaWeatherState
} from "../model.ts";

export const DEFAULT_TRIBUTE_NEEDS: TributeNeeds = {
  hunger: 8,
  thirst: 8,
  fatigue: 5,
  health: 100,
  morale: 65,
  exposure: 0
};

export const EMPTY_EQUIPMENT: EquipmentLoadout = {
  backpackItemId: null,
  weaponItemId: null,
  protectionItemId: null,
  toolItemIds: []
};

interface ItemProfile {
  category: InventoryCategory;
  weightKg: number;
  equipmentSlot?: keyof EquipmentLoadout;
  capacityBonusKg?: number;
  combatPower?: number;
  protectionPower?: number;
}

const ITEM_PROFILES: Record<string, ItemProfile> = {
  forest_berries: { category: "nourriture", weightKg: 0.25 },
  forest_water: { category: "eau", weightKg: 0.75 },
  forest_herbs: { category: "medecine", weightKg: 0.2 },
  forest_wood: { category: "materiau", weightKg: 0.9 },
  desert_water: { category: "eau", weightKg: 0.65 },
  desert_cactus: { category: "nourriture", weightKg: 0.45 },
  desert_shelter: { category: "materiau", weightKg: 0 },
  tundra_ice: { category: "eau", weightKg: 0.8 },
  tundra_lichen: { category: "nourriture", weightKg: 0.2 },
  tundra_shelter: { category: "materiau", weightKg: 0 },
  swamp_reeds: { category: "materiau", weightKg: 0.4 },
  swamp_water: { category: "eau", weightKg: 0.7 },
  swamp_medicinal: { category: "medecine", weightKg: 0.2 },
  volcanic_obsidian: { category: "materiau", weightKg: 0.45 },
  volcanic_ore: { category: "materiau", weightKg: 0.7 },
  volcanic_shelter: { category: "materiau", weightKg: 0 },
  city_medkit: { category: "medecine", weightKg: 0.8 },
  city_canned: { category: "nourriture", weightKg: 0.45 },
  city_scrap: { category: "materiau", weightKg: 0.65 },
  meadow_flowers: { category: "nourriture", weightKg: 0.15 },
  meadow_spring: { category: "eau", weightKg: 0.7 },
  meadow_herbs: { category: "medecine", weightKg: 0.2 },
  mountain_spring: { category: "eau", weightKg: 0.7 },
  mountain_cave: { category: "materiau", weightKg: 0 },
  mountain_ore: { category: "materiau", weightKg: 0.7 },
  jungle_fruit: { category: "nourriture", weightKg: 0.3 },
  jungle_vines: { category: "materiau", weightKg: 0.4 },
  jungle_medicinal: { category: "medecine", weightKg: 0.25 },
  coast_shellfish: { category: "nourriture", weightKg: 0.4 },
  coast_water: { category: "eau", weightKg: 0.7 },
  coast_driftwood: { category: "materiau", weightKg: 0.8 },
  canyon_shade: { category: "materiau", weightKg: 0 },
  canyon_water: { category: "eau", weightKg: 0.7 },
  canyon_mineral: { category: "materiau", weightKg: 0.6 },
  salt_crystals: { category: "materiau", weightKg: 0.2 },
  salt_plants: { category: "nourriture", weightKg: 0.2 },
  salt_water: { category: "eau", weightKg: 0.7 },
  water_bottle: { category: "eau", weightKg: 1.1 },
  apple: { category: "nourriture", weightKg: 0.18 },
  bread: { category: "nourriture", weightKg: 0.25 },
  cheese: { category: "nourriture", weightKg: 0.2 },
  grape_juice: { category: "nourriture", weightKg: 0.32 },
  district_11_bread: { category: "nourriture", weightKg: 0.3 },
  district_4_bread: { category: "nourriture", weightKg: 0.3 },
  district_3_rolls: { category: "nourriture", weightKg: 1.8 },
  goat_cheese: { category: "nourriture", weightKg: 0.22 },
  broth: { category: "nourriture", weightKg: 0.45 },
  lamb_stew: { category: "nourriture", weightKg: 0.7 },
  provision_basket: { category: "nourriture", weightKg: 2.4 },
  red_sauce: { category: "nourriture", weightKg: 0.18 },
  pudding: { category: "nourriture", weightKg: 0.2 },
  chocolate: { category: "nourriture", weightKg: 0.08 },
  milk_carafe: { category: "nourriture", weightKg: 1.2 },
  glass_goblet: { category: "outil", weightKg: 0.35, equipmentSlot: "toolItemIds" },
  goblet_rainwater: { category: "eau", weightKg: 0.3 },
  burn_ointment: { category: "medecine", weightKg: 0.15 },
  fog_ointment: { category: "protection", weightKg: 0.18 },
  sleep_syrup: { category: "medecine", weightKg: 0.25 },
  spile: { category: "outil", weightKg: 0.15, equipmentSlot: "toolItemIds" },
  wire_coil: { category: "outil", weightKg: 0.45, equipmentSlot: "toolItemIds" },
  matches: { category: "outil", weightKg: 0.08, equipmentSlot: "toolItemIds" },
  binoculars: { category: "outil", weightKg: 0.65, equipmentSlot: "toolItemIds" },
  knife: { category: "arme", weightKg: 0.35, equipmentSlot: "weaponItemId", combatPower: 3 },
  golden_trident: { category: "arme", weightKg: 1.4, equipmentSlot: "weaponItemId", combatPower: 5 },
  protective_vest: { category: "protection", weightKg: 1.6, equipmentSlot: "protectionItemId", protectionPower: 3.5 },
  armure_legere: { category: "protection", weightKg: 2.2, equipmentSlot: "protectionItemId", protectionPower: 2.5 },
  armure_lourde: { category: "protection", weightKg: 4.5, equipmentSlot: "protectionItemId", protectionPower: 4.5 },
  backpack: { category: "equipement", weightKg: 0.9, equipmentSlot: "backpackItemId", capacityBonusKg: 5 }
};

function normalized(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
}

export function getItemProfile(itemId: string, label = ""): ItemProfile {
  const known = ITEM_PROFILES[itemId];
  if (known) return known;
  const text = normalized(itemId + " " + label);
  if (/eau|water|source|gourde/.test(text)) return { category: "eau", weightKg: 0.7 };
  if (/nourriture|nourrit|fruit|baie|pain|ration|aliment|food|conserve/.test(text)) return { category: "nourriture", weightKg: 0.3 };
  if (/soin|medic|onguent|pommade|trousse|herbe/.test(text)) return { category: "medecine", weightKg: 0.25 };
  if (/arme|couteau|lame|trident|dague|hache|spear|epee|sword/.test(text)) {
    const heavyWeapon = /trident|lance|hache|spear|epee|sword/.test(text);
    return { category: "arme", weightKg: 0.6, equipmentSlot: "weaponItemId", combatPower: heavyWeapon ? 4.5 : 2 };
  }
  if (/protection|armure|gilet|vest|armor/.test(text)) {
    const heavyProtection = /lourd|heavy|pare.?balle/.test(text);
    return { category: "protection", weightKg: 1.2, equipmentSlot: "protectionItemId", protectionPower: heavyProtection ? 4.5 : 2.5 };
  }
  return { category: "materiau", weightKg: 0.4 };
}

function getEquippedItemProfile(simulated: SimulatedTribute, itemId: string | null | undefined): ItemProfile | undefined {
  if (!itemId) return undefined;
  const stack = simulated.inventory?.find((item) => item.itemId === itemId);
  return getItemProfile(itemId, stack?.label ?? "");
}

export function getEquippedWeaponCombatPower(simulated: SimulatedTribute): number {
  return getEquippedItemProfile(simulated, simulated.equipment?.weaponItemId)?.combatPower ?? 0;
}

export function getEquippedProtectionPower(simulated: SimulatedTribute): number {
  return getEquippedItemProfile(simulated, simulated.equipment?.protectionItemId)?.protectionPower ?? 0;
}

export function doesWeaponOvercomeProtection(attacker: SimulatedTribute, defender: SimulatedTribute): boolean {
  return getEquippedWeaponCombatPower(attacker) >= getEquippedProtectionPower(defender);
}

export function hasEquippedTool(simulated: SimulatedTribute, itemId: string): boolean {
  return Boolean(
    simulated.equipment?.toolItemIds?.includes(itemId) &&
    simulated.inventory?.some((item) => item.itemId === itemId && item.quantity > 0)
  );
}

export function getEquippedToolEventAffinity(simulated: SimulatedTribute, eventId: string): number {
  const id = normalized(eventId);
  let affinity = 1;
  if (hasEquippedTool(simulated, "binoculars") && /tracks|hidden_cache|scout|night_hide/.test(id)) affinity *= 1.35;
  if (hasEquippedTool(simulated, "wire_coil") && /trap|sabotage|decoy/.test(id)) affinity *= 1.45;
  if (hasEquippedTool(simulated, "spile") && /water|forage/.test(id)) affinity *= 1.5;
  if (hasEquippedTool(simulated, "matches") && /campfire|night_watch|shelter/.test(id)) affinity *= 1.25;
  if (hasEquippedTool(simulated, "glass_goblet") && /water|forage/.test(id)) affinity *= 1.12;
  return Math.min(1.9, affinity);
}

/** Consomme un objet sans laisser de référence fantôme dans les équipements ou les ressources. */
export function consumeInventoryItem(
  simulated: SimulatedTribute,
  itemId: string,
  quantity = 1
): SimulatedTribute {
  const amount = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
  const inventory = [...(simulated.inventory ?? [])];
  const index = inventory.findIndex((item) => item.itemId === itemId && item.quantity >= amount);
  if (index < 0) return simulated;

  const stack = inventory[index];
  const remaining = stack.quantity - amount;
  if (remaining > 0) inventory[index] = { ...stack, quantity: remaining };
  else inventory.splice(index, 1);

  const removeOccurrences = (entries: string[]) => {
    const next = [...entries];
    for (let count = 0; count < amount; count += 1) {
      const occurrence = next.indexOf(itemId);
      if (occurrence < 0) break;
      next.splice(occurrence, 1);
    }
    return next;
  };
  const resources = stack.source === "arena" || stack.source === "custom"
    ? removeOccurrences(simulated.resources ?? [])
    : simulated.resources;
  const sponsorItems = stack.source === "sponsor"
    ? removeOccurrences(simulated.sponsorItems ?? [])
    : simulated.sponsorItems;
  const equipment = remaining === 0 && simulated.equipment?.toolItemIds.includes(itemId)
    ? { ...simulated.equipment, toolItemIds: simulated.equipment.toolItemIds.filter((id) => id !== itemId) }
    : simulated.equipment;

  return { ...simulated, inventory, resources, sponsorItems, equipment };
}

export function createInitialSimulatedTribute(tributeId: string): SimulatedTribute {
  return {
    tributeId,
    alive: true,
    condition: "indemne",
    kills: 0,
    resources: [],
    sponsorItems: [],
    inventory: [],
    equipment: { ...EMPTY_EQUIPMENT, toolItemIds: [] },
    needs: { ...DEFAULT_TRIBUTE_NEEDS },
    wounds: []
  };
}

export function addInventoryItem(
  simulated: SimulatedTribute,
  itemId: string,
  label: string,
  quantity = 1,
  source: InventorySource = "arena",
  sequence = 0
): SimulatedTribute {
  const amount = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
  const profile = getItemProfile(itemId, label);
  const inventory = [...(simulated.inventory ?? [])];
  const existingIndex = inventory.findIndex((entry) => entry.itemId === itemId && entry.source === source);
  if (existingIndex >= 0) {
    inventory[existingIndex] = { ...inventory[existingIndex], quantity: inventory[existingIndex].quantity + amount };
  } else {
    inventory.push({
      itemId,
      label: label || itemId,
      category: profile.category,
      quantity: amount,
      unitWeightKg: profile.weightKg,
      source,
      acquiredAtSequence: Math.max(0, Math.floor(sequence))
    });
  }
  return {
    ...simulated,
    inventory,
    resources: source === "arena" || source === "custom"
      ? [...(simulated.resources ?? []), ...Array.from({ length: amount }, () => itemId)]
      : simulated.resources,
    sponsorItems: source === "sponsor"
      ? [...(simulated.sponsorItems ?? []), ...Array.from({ length: amount }, () => itemId)]
      : simulated.sponsorItems
  };
}

export function getInventoryWeightKg(simulated: SimulatedTribute): number {
  return (simulated.inventory ?? []).reduce((total, item) =>
    total + Math.max(0, item.unitWeightKg) * Math.max(0, item.quantity), 0);
}

function traitSet(tribute: Tribute): Set<string> {
  return new Set(tribute.traits.map(normalized));
}

export function getCarryCapacityKg(tribute: Tribute, simulated: SimulatedTribute): number {
  const traits = traitSet(tribute);
  const strength = tribute.stats.force ?? 5;
  const survival = tribute.stats.survie ?? 5;
  const backpackId = simulated.equipment?.backpackItemId;
  const backpackBonus = backpackId ? (ITEM_PROFILES[backpackId]?.capacityBonusKg ?? 2.5) : 0;
  const traitBonus =
    (traits.has("endurant") || traits.has("resistant") || traits.has("perseverant") ? 1.25 : 0) +
    (traits.has("fragile") ? -1.5 : 0);
  const injuryPenalty = (simulated.wounds ?? []).reduce((total, wound) =>
    total + (wound.severity === "grave" ? 1.5 : wound.severity === "moderee" ? 0.8 : 0.3), 0);
  return Math.max(2.5, 3.5 + strength * 0.72 + survival * 0.28 + traitBonus + backpackBonus - injuryPenalty);
}

export interface InventoryMetrics {
  weightKg: number;
  capacityKg: number;
  remainingKg: number;
  excessKg: number;
  loadRatio: number;
  overloaded: boolean;
}

export function getInventoryMetrics(tribute: Tribute, simulated: SimulatedTribute): InventoryMetrics {
  const weightKg = getInventoryWeightKg(simulated);
  const capacityKg = getCarryCapacityKg(tribute, simulated);
  const excessKg = Math.max(0, weightKg - capacityKg);
  return {
    weightKg,
    capacityKg,
    remainingKg: Math.max(0, capacityKg - weightKg),
    excessKg,
    loadRatio: capacityKg > 0 ? weightKg / capacityKg : 0,
    overloaded: excessKg > 0.001
  };
}

const TRAIT_STAT_BONUSES: Record<string, Partial<Record<StatKey, number>>> = {
  observateur: { intelligence: 1, discretion: 1 },
  prudent: { survie: 2 },
  loyal: { charisme: 1 },
  inventif: { intelligence: 2 },
  patient: { survie: 1, discretion: 1 },
  impulsif: { force: 1, agilite: 1 },
  solidaire: { charisme: 2 },
  discret: { discretion: 2 },
  determine: { survie: 1, force: 1 },
  methodique: { intelligence: 1, survie: 1 },
  protecteur: { charisme: 1, force: 1 },
  curieux: { intelligence: 1 },
  ruse: { intelligence: 1, discretion: 1 },
  courageux: { force: 2 },
  perseverant: { survie: 2 },
  charismatique: { charisme: 2 },
  empathique: { charisme: 1 },
  stratege: { intelligence: 2 },
  ingenieux: { intelligence: 1, survie: 1 },
  calme: { discretion: 1, survie: 1 },
  adaptable: { survie: 1, agilite: 1 },
  diplomate: { charisme: 2 },
  mefiant: { intelligence: 1, discretion: 2, charisme: -1 },
  reveur: { intelligence: 1, charisme: 1, discretion: -1 },
  reserve: { discretion: 2, charisme: -1 },
  independant: { survie: 1, force: 1 },
  farouche: { force: 1, agilite: 1, charisme: -1 },
  fier: { charisme: 1, force: 1, discretion: -1 },
  obstine: { force: 1, survie: 2, agilite: -1 }
};

export function getTraitStatBonus(tribute: Tribute, stat: StatKey): number {
  return Math.max(-3, Math.min(3, tribute.traits.reduce((total, trait) =>
    total + (TRAIT_STAT_BONUSES[normalized(trait)]?.[stat] ?? 0), 0)));
}

function getWoundSeverityWeight(wound: TributeWound): number {
  return wound.severity === "grave" ? 2 : wound.severity === "moderee" ? 1 : 0.5;
}

export function getEffectiveStat(tribute: Tribute, simulated: SimulatedTribute, stat: StatKey): number {
  const needs = simulated.needs ?? DEFAULT_TRIBUTE_NEEDS;
  const metrics = getInventoryMetrics(tribute, simulated);
  const wounds = simulated.wounds ?? [];
  const totalPain = wounds.reduce((total, wound) => total + Math.max(0, Math.min(100, wound.pain ?? 0)), 0);
  const legLoad = wounds.filter((wound) => wound.location === "jambe")
    .reduce((total, wound) => total + getWoundSeverityWeight(wound), 0);
  const armLoad = wounds.filter((wound) => ["bras", "epaule", "main"].includes(wound.location))
    .reduce((total, wound) => total + getWoundSeverityWeight(wound), 0);
  const torsoLoad = wounds.filter((wound) => wound.location === "torse")
    .reduce((total, wound) => total + getWoundSeverityWeight(wound), 0);
  let value = (tribute.stats[stat] ?? 5) + getTraitStatBonus(tribute, stat);
  if (stat === "survie") {
    value -= Math.floor(Math.max(0, needs.hunger - 60) / 25) + Math.floor(Math.max(0, needs.thirst - 50) / 20);
    value -= Math.min(0.75, torsoLoad * 0.25);
  }
  if (stat === "force") {
    value -= Math.floor(Math.max(0, needs.fatigue - 55) / 25);
    value -= Math.min(0.75, armLoad * 0.25);
  }
  if (stat === "agilite") {
    value -= Math.floor(Math.max(0, metrics.loadRatio - 0.75) * 4);
    value -= Math.min(1.25, legLoad * 0.5 + armLoad * 0.15);
  }
  if (stat === "discretion") {
    value -= Math.floor(Math.max(0, metrics.loadRatio - 0.65) * 3);
    value -= Math.min(1, totalPain / 450);
  }
  if (stat === "intelligence") {
    value -= needs.fatigue >= 90 ? 2 : needs.fatigue >= 75 ? 1 : 0;
    value -= Math.min(1, totalPain / 300);
  }
  if (wounds.length && (stat === "force" || stat === "agilite")) {
    value -= Math.min(3, wounds.reduce((total, wound) => total + getWoundSeverityWeight(wound), 0));
  }
  return Math.min(10, Math.max(0, value));
}

export function addWound(
  simulated: SimulatedTribute,
  id: string,
  random: () => number,
  preferredLocation?: string,
  protectionPower = 0
): SimulatedTribute {
  const mitigation = Math.max(0, Math.min(5, Number.isFinite(protectionPower) ? protectionPower : 0));
  const severityRoll = Math.min(0.999999, Math.max(0, random()) + Math.min(0.22, mitigation * 0.045));
  const severity: TributeWound["severity"] = severityRoll < 0.13 ? "grave" : severityRoll < 0.56 ? "moderee" : "legere";
  const locations = ["bras", "jambe", "torse", "epaule", "main"];
  const location = preferredLocation || locations[Math.floor(Math.min(0.999999, Math.max(0, random())) * locations.length)];
  const wound: TributeWound = {
    id,
    kind: "traumatisme",
    location,
    severity,
    pain: Math.max(8, (severity === "grave" ? 85 : severity === "moderee" ? 55 : 25) - Math.round(mitigation * 4)),
    recovery: 0
  };
  const baseDamage = severity === "grave" ? 28 : severity === "moderee" ? 16 : 7;
  const healthDamage = Math.max(3, baseDamage - Math.round(mitigation * 1.2));
  return syncCondition({ ...simulated, wounds: [...(simulated.wounds ?? []), wound], needs: { ...(simulated.needs ?? DEFAULT_TRIBUTE_NEEDS), health: Math.max(1, (simulated.needs?.health ?? 100) - healthDamage) } });
}

export function healWounds(simulated: SimulatedTribute, amount = 1, healthBonus = 12): SimulatedTribute {
  let remaining = Math.max(0, Math.floor(amount));
  const wounds = (simulated.wounds ?? []).map((wound) => {
    if (remaining <= 0) return wound;
    remaining -= 1;
    return { ...wound, recovery: 100 };
  }).filter((wound) => wound.recovery < 100);
  const needs = { ...(simulated.needs ?? DEFAULT_TRIBUTE_NEEDS), health: Math.min(100, (simulated.needs?.health ?? 100) + healthBonus) };
  return syncCondition({ ...simulated, wounds, needs });
}

export function syncCondition(simulated: SimulatedTribute): SimulatedTribute {
  const needs = simulated.needs ?? DEFAULT_TRIBUTE_NEEDS;
  const condition: SimulationCondition = (simulated.wounds?.length ?? 0) > 0 || needs.health < 70 ? "blesse" : "indemne";
  return { ...simulated, condition, needs };
}

function clampNeed(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export function advanceTributeNeeds(
  simulated: SimulatedTribute,
  tribute: Tribute,
  phase: string,
  weather: ArenaWeatherState
): SimulatedTribute {
  if (!simulated.alive) return simulated;
  const traits = traitSet(tribute);
  const needs = { ...(simulated.needs ?? DEFAULT_TRIBUTE_NEEDS) };
  const metrics = getInventoryMetrics(tribute, simulated);
  const hot = weather.temperatureC >= 30 || weather.id === "canicule";
  const cold = weather.temperatureC <= 2 || weather.id === "gel" || weather.id === "neige";
  const atNight = phase === "nuit";
  const hungerRate = traits.has("patient") ? 1.7 : 2.2;
  const thirstRate = hot ? 4.2 : cold ? 1.8 : 2.8;
  const wounds = [...(simulated.wounds ?? [])];
  const painBurden = Math.min(2, wounds.reduce((total, wound) =>
    total + Math.max(0, Math.min(100, wound.pain ?? 0)) / 100, 0));
  needs.hunger = clampNeed(needs.hunger + hungerRate);
  needs.thirst = clampNeed(needs.thirst + thirstRate);
  needs.fatigue = clampNeed(needs.fatigue + (atNight ? -5 : 3.2) +
    (metrics.loadRatio > 1 ? 2.4 : 0) + painBurden * 0.1);
  needs.exposure = clampNeed(needs.exposure + (hot ? 3.2 : cold ? 3.8 : weather.intensity === "forte" ? 1.4 : -1.2));
  needs.morale = clampNeed(needs.morale -
    (needs.hunger > 75 || needs.thirst > 75 ? 1.3 : 0.35) - painBurden * 0.15);

  if (needs.hunger > 78) needs.health -= 1.2;
  if (needs.thirst > 68) needs.health -= 2.1;
  if (needs.exposure > 82) needs.health -= 1.1;
  if (needs.fatigue > 96) needs.health -= 0.8;

  if (atNight && needs.hunger < 65 && needs.thirst < 65 && needs.health > 30) {
    needs.health = Math.min(100, needs.health + 1);
    const recoveryGain = traits.has("endurant") ? 8 : 5;
    const painRelief = Math.max(1, Math.round(recoveryGain * 1.25));
    const recoveringWounds = wounds.map((wound) => ({
      ...wound,
      recovery: Math.min(100, wound.recovery + recoveryGain),
      pain: Math.max(0, (wound.pain ?? 0) - painRelief)
    }));
    wounds.splice(0, wounds.length, ...recoveringWounds.filter((wound) => wound.recovery < 100));
  }
  if (traits.has("calme")) needs.morale = clampNeed(needs.morale + 0.7);
  needs.health = clampNeed(needs.health);
  return syncCondition({ ...simulated, needs, wounds });
}
