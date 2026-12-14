import assert from "node:assert/strict";
import test from "node:test";
import { EVENT_LIBRARY, startSimulation, advanceSimulation, getMentorStrategyAffinity, getRelationshipDynamicsForPair, applyRelationshipEffect, resolveCombatOutcome } from "../../lib/narrative.ts";
import { NARRATIVE_SCENE_LIBRARY, getContextualNarrativeVariants } from "../../lib/narrative-library.ts";
import { mulberry32 } from "../../lib/random.ts";
import { addInventoryItem, advanceTributeNeeds, consumeInventoryItem, createInitialSimulatedTribute, getEffectiveStat, getInventoryMetrics, addWound, healWounds, getEquippedWeaponCombatPower, getEquippedProtectionPower, getEquippedToolEventAffinity, hasEquippedTool } from "../../lib/tribute-state.ts";
import { exportCustomEventBundle, importCustomEventBundle, normalizeCustomEvents } from "../../lib/custom-events.ts";
import { useMentorInventoryItem, equipMentorInventoryItem, unequipMentorInventoryItem } from "../../lib/mentor-commands.ts";
import { archiveCompletedEdition, buildEditionChronicle } from "../../lib/edition-archive.ts";
import { createInitialGame, parseGame } from "../../lib/model.ts";

function makeTributes() {
  return [
    { id: "t-1", name: "Ariane", selectedForGame: true, age: 17, district: 1, pronouns: "elle", portrait: "", description: "",
      stats: { force: 5, agilite: 6, intelligence: 7, survie: 6, charisme: 5, discretion: 7 }, traits: ["Observatrice", "Prudente"], relations: [] },
    { id: "t-2", name: "Milo", selectedForGame: true, age: 16, district: 2, pronouns: "il", portrait: "", description: "",
      stats: { force: 8, agilite: 5, intelligence: 4, survie: 6, charisme: 4, discretion: 3 }, traits: ["Impulsif"], relations: [] },
    { id: "t-3", name: "Soline", selectedForGame: true, age: 18, district: 3, pronouns: "elle", portrait: "", description: "",
      stats: { force: 4, agilite: 8, intelligence: 8, survie: 7, charisme: 6, discretion: 8 }, traits: ["Discrète", "Ingénieuse"], relations: [] }
  ];
}

test("les doctrines de mentor infléchissent les probabilités sans imposer une action", () => {
  assert.equal(getMentorStrategyAffinity("equilibree", "day_clash", "elimination"), 1);
  assert.ok(getMentorStrategyAffinity("offensive", "day_clash", "elimination") > 1);
  assert.ok(getMentorStrategyAffinity("prudente", "day_clash", "elimination") < 1);
  assert.ok(getMentorStrategyAffinity("diplomate", "day_pact", "alliance") > 1);
  assert.ok(getMentorStrategyAffinity("discrete", "night_hide", "neutre") > 1);
  assert.ok(getMentorStrategyAffinity("opportuniste", "day_forage", "neutre") > 1);
  assert.ok(getMentorStrategyAffinity("opportuniste", "custom_water_event", "ressource") > 1);
  assert.ok(getMentorStrategyAffinity("prudente", "custom_medical_event", "soin") > 1);
});

test("la doctrine stratégique de chaque district survit à la sauvegarde", () => {
  const tributes = makeTributes();
  const started = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 782
  });
  const saved = { ...started, mentorStrategies: { "1": "prudente", "2": "diplomate" } };
  const restored = parseGame({ ...createInitialGame(), tributes, simulation: saved }).simulation;
  assert.equal(restored.mentorStrategies["1"], "prudente");
  assert.equal(restored.mentorStrategies["2"], "diplomate");
});

test("le générateur aléatoire reprend exactement la séquence après restauration du curseur", () => {
  const full = mulberry32(0x5eed);
  const values = Array.from({ length: 20 }, () => full.next());
  const resumed = mulberry32(0x5eed, 7);
  assert.deepEqual(Array.from({ length: 13 }, () => resumed.next()), values.slice(7));
});

test("une édition avec la même graine produit le même déroulement, même après plusieurs sauvegardes", () => {
  const tributes = makeTributes();
  const date = new Date("2026-12-11T12:00:00.000Z");
  const play = () => {
    let state = startSimulation(tributes, date, undefined, true, { origin: "solo", mentorDistrict: 1, seed: 20261211 });
    for (let index = 0; index < 24 && state.status === "running"; index += 1) {
      state = advanceSimulation(state, tributes, undefined, new Date(date.getTime() + (index + 1) * 1000));
      state = parseGame({ ...createInitialGame(), tributes, simulation: state }).simulation;
    }
    return state;
  };
  assert.deepEqual(play(), play());
});

test("l'inventaire empile les quantités, calcule le poids et conserve la surcharge", () => {
  const tribute = makeTributes()[0];
  let simulated = createInitialSimulatedTribute(tribute.id);
  simulated = addInventoryItem(simulated, "apple", "Pomme fraîche", 60, "sponsor", 2);
  simulated = addInventoryItem(simulated, "apple", "Pomme fraîche", 40, "sponsor", 3);
  assert.equal(simulated.inventory.length, 1);
  assert.equal(simulated.inventory[0].quantity, 100);
  const metrics = getInventoryMetrics(tribute, simulated);
  assert.equal(metrics.weightKg, 18);
  assert.equal(metrics.overloaded, true);
  assert.ok(metrics.excessKg > 0);
  assert.equal(simulated.inventory[0].quantity, 100, "la surcharge ne doit jamais effacer les objets");
});

test("la capacité de portage et les aptitudes dépendent des caractéristiques, traits et blessures", () => {
  const tributes = makeTributes();
  const strong = tributes[1];
  const weak = { ...tributes[0], stats: { ...tributes[0].stats, force: 1 }, traits: [] };
  const clean = createInitialSimulatedTribute(strong.id);
  const injured = addWound(clean, "w-1", () => 0.1, "jambe");
  assert.ok(getInventoryMetrics(strong, clean).capacityKg > getInventoryMetrics(weak, createInitialSimulatedTribute(weak.id)).capacityKg);
  assert.ok(getInventoryMetrics(strong, injured).capacityKg < getInventoryMetrics(strong, clean).capacityKg);
  assert.ok(getEffectiveStat(tributes[2], createInitialSimulatedTribute(tributes[2].id), "discretion") > tributes[2].stats.discretion - 1);
});

test("les armes et protections équipées changent réellement l'issue d'un affrontement", () => {
  const tribute = makeTributes()[0];
  const base = createInitialSimulatedTribute(tribute.id);
  const knifeInventory = addInventoryItem(base, "knife", "Couteau de survie", 1, "sponsor", 1);
  const knife = { ...knifeInventory, equipment: { ...knifeInventory.equipment, weaponItemId: "knife" } };
  const tridentInventory = addInventoryItem(base, "golden_trident", "Trident doré", 1, "sponsor", 2);
  const trident = { ...tridentInventory, equipment: { ...tridentInventory.equipment, weaponItemId: "golden_trident" } };
  const vestInventory = addInventoryItem(base, "protective_vest", "Gilet renforcé", 1, "sponsor", 3);
  const vest = { ...vestInventory, equipment: { ...vestInventory.equipment, protectionItemId: "protective_vest" } };

  assert.equal(getEquippedWeaponCombatPower(knife), 3);
  assert.equal(getEquippedWeaponCombatPower(trident), 5);
  assert.equal(getEquippedProtectionPower(vest), 3.5);
  assert.equal(resolveCombatOutcome(base, vest), "blessure", "une cible protégée doit pouvoir survivre à un assaillant désarmé");
  assert.equal(resolveCombatOutcome(knife, vest), "blessure", "un couteau ne doit pas traverser le gilet renforcé");
  assert.equal(resolveCombatOutcome(trident, vest), "elimination", "une arme plus puissante doit pouvoir vaincre la protection");
});


test("une protection réduit la gravité, la douleur et les dégâts d'une blessure", () => {
  const tribute = makeTributes()[0];
  const base = createInitialSimulatedTribute(tribute.id);
  const unprotected = addWound(base, "wound-unprotected", () => 0.1, "bras");
  const protectedState = addWound(base, "wound-protected", () => 0.1, "bras", 3.5);
  assert.equal(unprotected.wounds[0].severity, "grave");
  assert.equal(protectedState.wounds[0].severity, "moderee");
  assert.ok(protectedState.wounds[0].pain < unprotected.wounds[0].pain);
  assert.ok(protectedState.needs.health > unprotected.needs.health);
});


test("les outils équipés orientent réellement les actions auxquelles ils servent", () => {
  const tribute = makeTributes()[0];
  const base = createInitialSimulatedTribute(tribute.id);
  const items = ["binoculars", "wire_coil", "spile", "matches", "glass_goblet"];
  const equipped = items.reduce((state, itemId, index) => {
    const supplied = addInventoryItem(state, itemId, itemId, 1, "sponsor", index + 1);
    return { ...supplied, equipment: { ...supplied.equipment, toolItemIds: [...supplied.equipment.toolItemIds, itemId] } };
  }, base);

  assert.equal(hasEquippedTool(equipped, "binoculars"), true);
  assert.ok(getEquippedToolEventAffinity(equipped, "day_tracks") > 1);
  assert.ok(getEquippedToolEventAffinity(equipped, "day_wire_trap") > 1);
  assert.ok(getEquippedToolEventAffinity(equipped, "day_spile_water") > 1);
  assert.ok(getEquippedToolEventAffinity(equipped, "night_campfire") > 1);
  assert.equal(getEquippedToolEventAffinity(equipped, "day_clash"), 1);
});

test("consommer un outil retire sa quantité, sa référence de ressource et son équipement vide", () => {
  const tribute = makeTributes()[0];
  const supplied = addInventoryItem(createInitialSimulatedTribute(tribute.id), "matches", "Boîte d'allumettes", 2, "sponsor", 1);
  const equipped = { ...supplied, equipment: { ...supplied.equipment, toolItemIds: ["matches"] } };
  const oneUsed = consumeInventoryItem(equipped, "matches");
  assert.equal(oneUsed.inventory[0].quantity, 1);
  assert.equal(hasEquippedTool(oneUsed, "matches"), true);
  const exhausted = consumeInventoryItem(oneUsed, "matches");
  assert.equal(exhausted.inventory.length, 0);
  assert.equal(hasEquippedTool(exhausted, "matches"), false);
  assert.deepEqual(exhausted.equipment.toolItemIds, []);
  assert.equal(exhausted.sponsorItems.length, 0);
});

function prepareToolEvent(eventId, phase, biomeId, itemId, needs = {}, weatherId) {
  const tributes = makeTributes();
  const date = new Date("2026-12-14T12:00:00.000Z");
  const started = startSimulation(tributes, date, undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 6152026
  });
  const first = started.roster.find((entry) => entry.tributeId === tributes[0].id);
  const supplied = addInventoryItem(first, itemId, itemId, 1, "sponsor", 1);
  const equipped = {
    ...supplied,
    equipment: { ...supplied.equipment, toolItemIds: [...supplied.equipment.toolItemIds, itemId] },
    needs: { ...supplied.needs, hunger: 10, thirst: 10, fatigue: 60, health: 100, morale: 40, exposure: 70, ...needs }
  };
  const state = {
    ...started,
    phase,
    day: 1,
    phaseEventCount: 0,
    arena: {
      ...started.arena,
      biomeId,
      weatherEnabled: true,
      weather: weatherId === "pluie"
        ? { ...started.arena.weather, id: "pluie", label: "Pluie", temperatureC: 14, intensity: "moderee" }
        : phase === "nuit"
          ? { ...started.arena.weather, id: "gel", label: "Gel", temperatureC: -5, intensity: "forte" }
          : { ...started.arena.weather, id: "clair", label: "Temps clair", temperatureC: 18, intensity: "faible" }
    },
    roster: started.roster.map((entry) => entry.tributeId === tributes[0].id ? equipped : entry)
  };
  const originalWeights = EVENT_LIBRARY.map((event) => event.weight);
  EVENT_LIBRARY.forEach((event) => { event.weight = event.id === eventId ? 1 : 0; });
  try {
    const advanced = advanceSimulation(state, tributes, undefined, new Date(date.getTime() + 1000));
    assert.equal(advanced.events.at(-1)?.definitionId, eventId);
    return { advanced, tributes, event: advanced.events.at(-1) };
  } finally {
    EVENT_LIBRARY.forEach((event, index) => { event.weight = originalWeights[index]; });
  }
}

test("les allumettes permettent un feu de camp utile et sont consommées", () => {
  const { advanced, tributes, event } = prepareToolEvent(
    "night_campfire", "nuit", "foret_boreale", "matches"
  );
  const camper = advanced.roster.find((entry) => entry.tributeId === tributes[0].id);
  assert.ok(camper.needs.fatigue < 56, "le feu doit s'ajouter au repos nocturne normal");
  assert.ok(camper.needs.morale > 40);
  assert.ok(camper.needs.exposure < 70);
  assert.equal(camper.inventory.some((item) => item.itemId === "matches"), false);
  assert.equal(hasEquippedTool(camper, "matches"), false);
  assert.ok(event.consequences.some((entry) => entry.includes("allumettes")));
});

test("une bobine de fil permet de piéger un adversaire et disparaît après usage", () => {
  const { advanced, tributes, event } = prepareToolEvent(
    "day_wire_trap", "jour", "foret_boreale", "wire_coil"
  );
  const actor = advanced.roster.find((entry) => entry.tributeId === event.participantIds[0]);
  const target = advanced.roster.find((entry) => entry.tributeId === event.participantIds[1]);
  assert.ok(target.wounds.length > 0);
  assert.equal(actor.inventory.some((item) => item.itemId === "wire_coil"), false);
  assert.equal(hasEquippedTool(actor, "wire_coil"), false);
  assert.ok(event.consequences.some((entry) => entry.includes("bobine")));
  assert.ok(tributes.some((tribute) => tribute.id === target.tributeId));
});

test("le gobelet en verre recueille de l'eau pendant la pluie sans être consommé", () => {
  const { advanced, tributes, event } = prepareToolEvent(
    "day_goblet_rainwater", "jour", "littoral", "glass_goblet", { thirst: 65 }, "pluie"
  );
  const collector = advanced.roster.find((entry) => entry.tributeId === tributes[0].id);
  const water = collector.inventory.find((item) => item.itemId === "goblet_rainwater");
  assert.equal(event.outcome, "ressource");
  assert.equal(event.resourceId, "goblet_rainwater");
  assert.equal(water.quantity, 1);
  assert.equal(water.category, "eau");
  assert.equal(water.unitWeightKg, 0.3);
  assert.equal(hasEquippedTool(collector, "glass_goblet"), true, "le gobelet doit rester équipé");
  assert.ok(collector.inventory.some((item) => item.itemId === "glass_goblet"), "le récipient ne doit pas être consommé");
  assert.ok(event.consequences.some((entry) => entry.includes("réutilisable")));
});


test("le robinet d'arbre rapporte deux unités d'eau dans les biomes boisés", () => {
  const { advanced, tributes, event } = prepareToolEvent(
    "day_spile_water", "jour", "foret_boreale", "spile", { thirst: 65 }
  );
  const collector = advanced.roster.find((entry) => entry.tributeId === tributes[0].id);
  const water = collector.inventory.find((item) => item.itemId === "spile_water");
  assert.equal(event.outcome, "ressource");
  assert.equal(event.resourceId, "spile_water");
  assert.equal(water.quantity, 2);
  assert.equal(collector.resources.filter((item) => item === "spile_water").length, 2);
  assert.equal(hasEquippedTool(collector, "spile"), true, "le robinet d'arbre reste réutilisable");
});


test("les besoins évoluent avec la météo et la récupération nocturne traite progressivement les blessures", () => {
  const tribute = makeTributes()[0];
  const initial = {
    ...createInitialSimulatedTribute(tribute.id),
    needs: { hunger: 72, thirst: 70, fatigue: 45, health: 95, morale: 60, exposure: 10 }
  };
  const hot = { id: "canicule", label: "Canicule", icon: "☀", description: "", temperatureC: 38, intensity: "forte" };
  const day = advanceTributeNeeds(initial, tribute, "jour", hot);
  assert.ok(day.needs.thirst > initial.needs.thirst);
  assert.ok(day.needs.hunger > initial.needs.hunger);
  assert.ok(day.needs.health < initial.needs.health);
  let wounded = addWound(createInitialSimulatedTribute(tribute.id), "wound-test", () => 0.4, "bras");
  wounded = { ...wounded, needs: { hunger: 20, thirst: 20, fatigue: 35, health: 70, morale: 60, exposure: 0 } };
  const recovery = advanceTributeNeeds(wounded, tribute, "nuit", { ...hot, temperatureC: 18, id: "clair" });
  assert.ok(recovery.wounds[0].recovery > wounded.wounds[0].recovery);
  assert.ok(recovery.needs.health >= wounded.needs.health);
  assert.equal(healWounds(recovery).wounds.length, 0);
});

test("la localisation d'une blessure pénalise la bonne aptitude et sa douleur gêne la concentration", () => {
  const tribute = { ...makeTributes()[0], stats: {
    force: 8, agilite: 8, intelligence: 8, survie: 8, charisme: 8, discretion: 8
  }, traits: [] };
  const clean = createInitialSimulatedTribute(tribute.id);
  const wound = (id, location, severity = "moderee", pain = 55) => ({
    id, kind: "traumatisme", location, severity, pain, recovery: 0
  });
  const leg = { ...clean, wounds: [wound("leg", "jambe")] };
  const arm = { ...clean, wounds: [wound("arm", "bras")] };
  const torso = { ...clean, wounds: [wound("torso", "torse")] };
  const painful = { ...clean, wounds: [wound("pain", "bras", "grave", 90)] };

  assert.ok(getEffectiveStat(tribute, leg, "agilite") < getEffectiveStat(tribute, arm, "agilite"),
    "une blessure à la jambe doit davantage gêner les déplacements qu'une blessure au bras");
  assert.ok(getEffectiveStat(tribute, arm, "force") < getEffectiveStat(tribute, leg, "force"),
    "une blessure au bras doit davantage réduire la force utilisable");
  assert.ok(getEffectiveStat(tribute, torso, "survie") < getEffectiveStat(tribute, leg, "survie"),
    "une blessure au torse doit gêner l'endurance et la survie");
  assert.ok(getEffectiveStat(tribute, painful, "intelligence") < getEffectiveStat(tribute, arm, "intelligence"),
    "une douleur aiguë doit réduire la concentration même à gravité comparable");
  assert.ok(getEffectiveStat(tribute, painful, "discretion") < getEffectiveStat(tribute, arm, "discretion"),
    "une douleur aiguë doit aussi rendre plus difficile de rester discret");
});

test("la douleur augmente la fatigue, pèse sur le moral et diminue pendant une vraie récupération", () => {
  const tribute = { ...makeTributes()[0], traits: [] };
  const weather = { id: "clair", label: "Temps clair", icon: "☀", description: "", temperatureC: 18, intensity: "faible" };
  const clean = createInitialSimulatedTribute(tribute.id);
  const painful = {
    ...clean,
    wounds: [{ id: "painful", kind: "traumatisme", location: "torse", severity: "grave", pain: 85, recovery: 0 }]
  };
  const daytimeClean = advanceTributeNeeds(clean, tribute, "jour", weather);
  const daytimePainful = advanceTributeNeeds(painful, tribute, "jour", weather);
  assert.ok(daytimePainful.needs.fatigue > daytimeClean.needs.fatigue);
  assert.ok(daytimePainful.needs.morale < daytimeClean.needs.morale);

  const rested = {
    ...painful,
    needs: { hunger: 20, thirst: 20, fatigue: 40, health: 80, morale: 55, exposure: 0 }
  };
  const recovery = advanceTributeNeeds(rested, tribute, "nuit", weather);
  assert.ok(recovery.wounds[0].recovery > rested.wounds[0].recovery);
  assert.ok(recovery.wounds[0].pain < rested.wounds[0].pain);
  assert.equal(advanceTributeNeeds({
    ...rested, needs: { ...rested.needs, hunger: 90 }
  }, tribute, "nuit", weather).wounds[0].pain, rested.wounds[0].pain,
  "un tribut trop affamé ne récupère pas artificiellement de la douleur");
});

test("les commandes du mentor consomment un objet seulement sur ordre et refusent un autre district", () => {
  const tributes = makeTributes();
  let simulation = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 44
  });
  const first = simulation.roster[0];
  const supplied = addInventoryItem(first, "water_bottle", "Bouteille d'eau potable", 1, "sponsor", 1);
  simulation = { ...simulation, roster: simulation.roster.map((entry) => entry.tributeId === first.tributeId ? supplied : entry) };
  const used = useMentorInventoryItem(simulation, tributes[0], "water_bottle", 1, tributes);
  assert.equal(used.roster[0].inventory.length, 0);
  assert.ok(used.roster[0].needs.thirst < supplied.needs.thirst);
  assert.throws(() => useMentorInventoryItem(simulation, tributes[1], "water_bottle", 1, tributes), /propre district|district choisi/i);
});

test("un mentor peut équiper un objet présent dans l'inventaire sans le supprimer", () => {
  const tributes = makeTributes();
  let simulation = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 45
  });
  const first = simulation.roster[0];
  const bag = addInventoryItem(first, "backpack", "Sac à dos", 1, "custom", 1);
  simulation = { ...simulation, roster: simulation.roster.map((entry) => entry.tributeId === first.tributeId ? bag : entry) };
  const equipped = equipMentorInventoryItem(simulation, tributes[0], "backpack", 1, tributes);
  assert.equal(equipped.roster[0].equipment.backpackItemId, "backpack");
  assert.equal(equipped.roster[0].inventory[0].quantity, 1);
});

test("un mentor peut retirer un équipement sans perdre l'objet de l'inventaire", () => {
  const tributes = makeTributes();
  let simulation = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 46
  });
  const first = simulation.roster[0];
  const bag = addInventoryItem(first, "backpack", "Sac à dos", 1, "custom", 1);
  simulation = { ...simulation, roster: simulation.roster.map((entry) => entry.tributeId === first.tributeId ? bag : entry) };
  const equipped = equipMentorInventoryItem(simulation, tributes[0], "backpack", 1, tributes);
  const removed = unequipMentorInventoryItem(equipped, tributes[0], "backpack", 1, tributes);
  assert.equal(removed.roster[0].equipment.backpackItemId, null);
  assert.equal(removed.roster[0].inventory[0].itemId, "backpack");
  assert.equal(removed.roster[0].inventory[0].quantity, 1);
  assert.throws(() => unequipMentorInventoryItem(removed, tributes[0], "backpack", 1, tributes), /pas actuellement équipé/i);
});

test("les événements personnalisés sont importables, validés et conditionnels", () => {
  const events = normalizeCustomEvents([{
    id: "custom-thirst", title: "L'eau se fait rare", phase: "jour", weight: 15,
    effect: "blessure", template: "{{actor}} vacille sous la chaleur.",
    conditions: { minDay: 2, minThirst: 80, biomeIds: ["desert_rouge"], requiredTraits: ["Prudent"] }
  }]);
  assert.equal(events.length, 1);
  const imported = importCustomEventBundle(exportCustomEventBundle(events));
  assert.deepEqual(imported, events);
  const simulation = startSimulation(makeTributes(), new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 18, customEvents: events
  });
  assert.deepEqual(simulation.customEvents, events);
  assert.throws(() => normalizeCustomEvents([{
    id: "bad-range", title: "Dates inversées", phase: "jour", weight: 1, effect: "neutre",
    template: "Texte", conditions: { minDay: 8, maxDay: 2 }
  }]), /date de fin/i);
});

test("une édition terminée est archivée comme chronologie complète et se relit après sauvegarde", () => {
  const tributes = makeTributes();
  const started = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 51
  });
  const finished = { ...started, status: "finished", phase: "terminee", winnerTributeId: tributes[0].id };
  const archive = archiveCompletedEdition([], finished, new Date("2026-12-11T13:00:00.000Z"));
  assert.equal(archive.length, 1);
  assert.equal(archiveCompletedEdition(archive, finished).length, 1);
  const chronicle = buildEditionChronicle(finished);
  assert.equal(chronicle.winnerName, "Ariane");
  assert.equal(chronicle.days[0].events[0].title, "Le signal du départ");
  const parsed = parseGame({ ...createInitialGame(), tributes, completedEditions: archive });
  assert.equal(parsed.completedEditions.length, 1);
  assert.equal(buildEditionChronicle(parsed.completedEditions[0].simulation).winnerName, "Ariane");
});
test("les anciennes sauvegardes convertissent les objets en piles pondérées sans perdre les quantités", () => {
  const tributes = makeTributes();
  const started = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 777
  });
  const legacy = {
    ...started,
    roster: started.roster.map((entry) => ({
      tributeId: entry.tributeId,
      alive: entry.alive,
      condition: entry.condition,
      kills: entry.kills,
      resources: entry.tributeId === tributes[0].id ? ["apple", "apple"] : [],
      sponsorItems: entry.tributeId === tributes[0].id ? ["burn_ointment"] : []
    }))
  };
  const migrated = parseGame({ ...createInitialGame(), tributes, simulation: legacy }).simulation;
  const inventory = migrated.roster[0].inventory;
  assert.equal(inventory.find((item) => item.itemId === "apple")?.quantity, 2);
  assert.equal(inventory.find((item) => item.itemId === "apple")?.unitWeightKg, 0.18);
  assert.equal(inventory.find((item) => item.itemId === "burn_ointment")?.quantity, 1);
  assert.equal(inventory.find((item) => item.itemId === "burn_ointment")?.category, "medecine");
});
test("les 29 traits du registre ont tous un effet réel sur au moins une aptitude", () => {
  const traitNames = [
    "Observateur", "Prudent", "Loyal", "Méfiant", "Inventif", "Patient", "Impulsif",
    "Solidaire", "Discret", "Déterminé", "Rêveur", "Méthodique", "Protecteur", "Curieux",
    "Rusé", "Courageux", "Réservé", "Persévérant", "Charismatique", "Indépendant",
    "Empathique", "Stratège", "Farouche", "Ingénieux", "Calme", "Fier", "Adaptable",
    "Obstiné", "Diplomate"
  ];
  const stats = ["force", "agilite", "intelligence", "survie", "charisme", "discretion"];
  const template = makeTributes()[0];
  for (const trait of traitNames) {
    const tribute = { ...template, traits: [trait] };
    assert.ok(stats.some((stat) => getEffectiveStat(tribute, createInitialSimulatedTribute(tribute.id), stat) !== tribute.stats[stat]),
      `Le trait ${trait} n'influence aucune aptitude.`);
  }
});


test("les liens initiaux deviennent une mémoire sociale persistante et les trahisons ont un coût", () => {
  const people = makeTributes();
  const first = { ...people[0], relations: [{ targetId: people[1].id, type: "amitie" }] };
  const second = { ...people[1], relations: [{ targetId: people[0].id, type: "amitie" }] };
  const tributes = [first, second, people[2]];
  const started = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 912
  });
  const initial = getRelationshipDynamicsForPair(started, first.id, second.id);
  assert.equal(initial.trust, 48);
  assert.equal(initial.familiarity, 25);
  const betrayal = applyRelationshipEffect(started, first.id, second.id, "trahison", 4);
  assert.equal(betrayal.change.trustBefore, 48);
  assert.equal(betrayal.change.trustAfter, 6);
  assert.equal(betrayal.change.tensionAfter, 53);
  assert.equal(betrayal.dynamics.find((entry) => entry.memberIds.includes(first.id) && entry.memberIds.includes(second.id)).sharedActs, 1);
  const restored = parseGame({
    ...createInitialGame(),
    tributes,
    simulation: { ...started, relationshipDynamics: betrayal.dynamics }
  }).simulation;
  const persisted = getRelationshipDynamicsForPair(restored, first.id, second.id);
  assert.equal(persisted.trust, 6);
  assert.equal(persisted.tension, 53);
  assert.equal(persisted.lastEffect, "trahison");
  const repair = applyRelationshipEffect(restored, first.id, second.id, "reconciliation", 8);
  assert.equal(repair.change.trustAfter, 28);
  assert.equal(repair.change.tensionAfter, 27);
});

test("une relation hostile peut déclencher une réconciliation réelle dans la simulation", () => {
  const base = makeTributes();
  const first = { ...base[0], relations: [{ targetId: base[1].id, type: "rivalite" }] };
  const second = { ...base[1], relations: [{ targetId: base[0].id, type: "rivalite" }] };
  const tributes = [first, second];
  const initial = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 1
  });
  let reconciliation = null;
  for (let seed = 1; seed <= 500 && !reconciliation; seed += 1) {
    const prepared = {
      ...initial,
      phase: "nuit",
      day: 1,
      phaseEventCount: 0,
      randomSeed: seed,
      randomCursor: 0
    };
    const next = advanceSimulation(prepared, tributes, undefined, new Date("2026-12-11T12:00:01.000Z"));
    if (next.events.at(-1)?.definitionId === "night_reconciliation") reconciliation = next;
  }
  assert.ok(reconciliation, "la scène conditionnelle de réconciliation doit être accessible");
  const event = reconciliation.events.at(-1);
  assert.equal(event.relationshipChange.effect, "reconciliation");
  const bond = getRelationshipDynamicsForPair(reconciliation, first.id, second.id);
  assert.ok(bond.trust > -38);
  assert.ok(bond.tension < 72);
  assert.equal(bond.lastEffect, "reconciliation");
});

test("la bibliothèque narrative filtre ses variantes selon les besoins et les blessures", () => {
  const fallback = ["Texte de repli."];
  const exhausted = getContextualNarrativeVariants("needs_low_morale", fallback, {
    day: 4,
    actorTraits: ["Réservé"],
    actorNeeds: { hunger: 70, thirst: 80, fatigue: 90, health: 35, morale: 12, exposure: 20 },
    actorWoundCount: 1,
    targetTraits: [],
    targetWoundCount: 0,
    relationshipTrust: 0,
    relationshipTension: 0
  });
  assert.ok(exhausted.length > 1);
  assert.ok(exhausted.some((variant) => variant.text.includes("détourne le regard") || variant.text.includes("sans bouger")));
  const recovered = getContextualNarrativeVariants("needs_low_morale", fallback, {
    day: 4,
    actorTraits: ["Réservé"],
    actorNeeds: { hunger: 10, thirst: 10, fatigue: 5, health: 100, morale: 90, exposure: 0 },
    actorWoundCount: 0,
    targetTraits: [],
    targetWoundCount: 0,
    relationshipTrust: 0,
    relationshipTension: 0
  });
  assert.ok(recovered.length > 0);
  assert.ok(recovered.every((variant) => !variant.text.includes("reste longtemps sans bouger")),
    "la scène de désespoir doit être exclue quand le moral est bon");
  assert.ok(recovered.some((variant) => variant.text.includes("murmure quelques mots")));
  assert.ok(recovered.some((variant) => variant.text.includes("détourne le regard")),
    "le trait Réservé doit continuer à influencer la narration même avec un bon moral");
});

test("les événements personnalisés conservent leurs conditions physiques et leurs conséquences relationnelles", () => {
  const events = normalizeCustomEvents([{
    id: "custom-reconcile",
    title: "Réparer une promesse",
    phase: "nuit",
    weight: 12,
    effect: "neutre",
    targetRequired: true,
    relationshipCondition: "tendue",
    relationshipEffect: "reconciliation",
    template: "{{actor}} tente de réparer sa relation avec {{target}}.",
    conditions: { minFatigue: 60, maxMorale: 45, minHealth: 20, minExposure: 10 }
  }]);
  assert.equal(events.length, 1);
  assert.equal(events[0].relationshipCondition, "tendue");
  assert.equal(events[0].relationshipEffect, "reconciliation");
  const imported = importCustomEventBundle(exportCustomEventBundle(events));
  assert.deepEqual(imported, events);
  assert.throws(() => normalizeCustomEvents([{
    id: "bad-needs-range",
    title: "Besoins impossibles",
    phase: "jour",
    weight: 1,
    effect: "neutre",
    template: "Texte",
    conditions: { minMorale: 80, maxMorale: 20 }
  }]), /bornes inversées/i);
});

test("une reprise après changement météo conserve exactement le flux aléatoire", () => {
  const base = makeTributes();
  const tributes = Array.from({ length: 12 }, (_, index) => ({
    ...base[index % base.length],
    id: "rng-tribute-" + (index + 1),
    name: "Tribut " + (index + 1),
    district: index + 1,
    relations: []
  }));
  const date = new Date("2026-12-11T12:00:00.000Z");
  const play = (restoreAfterEachEvent) => {
    let state = startSimulation(tributes, date, undefined, true, {
      origin: "solo", mentorDistrict: 1, seed: 0x5eed1234
    });
    for (let index = 0; index < 24 && state.status === "running"; index += 1) {
      state = advanceSimulation(state, tributes, undefined, new Date(date.getTime() + (index + 1) * 1000));
      if (restoreAfterEachEvent) {
        state = parseGame({ ...createInitialGame(), tributes, simulation: state }).simulation;
      }
    }
    return state;
  };
  assert.deepEqual(play(true), play(false));
});


test("les archives intégrales conservent les variations de confiance et de tension", () => {
  const tributes = makeTributes();
  const started = startSimulation(tributes, new Date("2026-12-11T12:00:00.000Z"), undefined, true, {
    origin: "solo", mentorDistrict: 1, seed: 777
  });
  const relationshipChange = {
    memberIds: [tributes[0].id, tributes[1].id].sort(),
    effect: "trahison",
    trustBefore: 48,
    trustAfter: 6,
    tensionBefore: 5,
    tensionAfter: 53,
    familiarityBefore: 25,
    familiarityAfter: 30
  };
  const event = {
    ...started.events[0],
    id: "archive-social-event",
    sequence: 2,
    title: "Une promesse brisée",
    relationshipChange
  };
  const finished = {
    ...started,
    status: "finished",
    phase: "terminee",
    winnerTributeId: tributes[0].id,
    events: [...started.events, event]
  };
  const archive = archiveCompletedEdition([], finished);
  const restored = parseGame({ ...createInitialGame(), tributes, completedEditions: archive });
  const chronicle = buildEditionChronicle(restored.completedEditions[0].simulation);
  const archivedEvent = chronicle.days[0].events.find((entry) => entry.sequence === 2);
  assert.deepEqual(archivedEvent.relationshipChange, relationshipChange);
});


test("la bibliothèque contextuelle couvre les scènes et reste entièrement préécrite", () => {
  const eventIds = new Set(EVENT_LIBRARY.map((event) => event.id));
  const sceneIds = Object.keys(NARRATIVE_SCENE_LIBRARY);
  const orphanScenes = sceneIds.filter((id) => !eventIds.has(id));
  const variantCount = Object.values(NARRATIVE_SCENE_LIBRARY)
    .reduce((sum, variants) => sum + variants.length, 0);
  assert.deepEqual(orphanScenes, [], "chaque banque de texte doit correspondre à un événement réel");
  assert.ok(sceneIds.length >= 50, "la bibliothèque doit couvrir au moins cinquante familles de scènes");
  assert.ok(variantCount >= 200, "la bibliothèque doit offrir plus de deux cents formulations écrites à l'avance");
});

test("changer la formulation d'une scène ne décale pas les tirages mécaniques", () => {
  const tributes = makeTributes();
  const originalVariants = NARRATIVE_SCENE_LIBRARY.day_shared_fire;
  const date = new Date("2026-12-11T12:00:00.000Z");
  let matched = false;
  try {
    for (let seed = 1; seed <= 1200 && !matched; seed += 1) {
      const initial = startSimulation(tributes, date, undefined, true, {
        origin: "solo", mentorDistrict: 1, seed
      });
      const prepared = { ...initial, phase: "jour", day: 1, phaseEventCount: 0 };
      const baseline = advanceSimulation(prepared, tributes, undefined, new Date(date.getTime() + 1000));
      if (baseline.events.at(-1)?.definitionId !== "day_shared_fire") continue;

      NARRATIVE_SCENE_LIBRARY.day_shared_fire = [{ text: "FORMULATION-ISOLEE", weight: 1 }];
      const changed = advanceSimulation(prepared, tributes, undefined, new Date(date.getTime() + 1000));
      NARRATIVE_SCENE_LIBRARY.day_shared_fire = originalVariants;

      const expectedEvent = baseline.events.at(-1);
      const changedEvent = changed.events.at(-1);
      assert.equal(changedEvent.definitionId, expectedEvent.definitionId);
      assert.equal(changedEvent.outcome, expectedEvent.outcome);
      assert.equal(changedEvent.text, "FORMULATION-ISOLEE");
      assert.notEqual(changedEvent.text, expectedEvent.text);
      assert.equal(changed.randomCursor, baseline.randomCursor);
      assert.deepEqual(changed.roster, baseline.roster);
      assert.deepEqual(changed.alliances, baseline.alliances);
      assert.deepEqual(changed.relationshipDynamics, baseline.relationshipDynamics);
      matched = true;
    }
  } finally {
    NARRATIVE_SCENE_LIBRARY.day_shared_fire = originalVariants;
  }
  assert.ok(matched, "une graine doit permettre de vérifier une scène partagée réelle");
});


test("les événements de collecte ajoutent réellement leurs trouvailles à l'inventaire", () => {
  const tributes = makeTributes();
  const date = new Date("2026-12-11T12:00:00.000Z");
  const scenarios = [
    { phase: "bain_de_sang", day: 1, definitionId: "cornucopia_loot" },
    { phase: "jour", day: 1, definitionId: "day_forage" },
    { phase: "ravitaillement", day: 2, definitionId: "supply_loot" }
  ];

  scenarios.forEach((scenario, index) => {
    const started = startSimulation(tributes, date, undefined, true, {
      origin: "solo",
      mentorDistrict: 1,
      seed: 8100 + index
    });
    const prepared = {
      ...started,
      phase: scenario.phase,
      day: scenario.day,
      phaseEventCount: 0
    };
    const advanced = advanceSimulation(
      prepared,
      tributes,
      () => 0,
      new Date(date.getTime() + (index + 1) * 1000)
    );
    const event = advanced.events.at(-1);
    assert.equal(event?.definitionId, scenario.definitionId);
    assert.equal(event?.outcome, "ressource");
    assert.ok(event?.resourceId, "la collecte doit identifier l'objet acquis");
    const collector = advanced.roster.find((entry) => entry.tributeId === event?.participantIds[0]);
    const stack = collector?.inventory?.find((item) =>
      item.itemId === event?.resourceId && item.source === "arena"
    );
    assert.ok(stack, "l'objet annoncé doit être présent dans le sac du tribut");
    assert.equal(stack.quantity, 1);
    assert.ok(event?.consequences.some((consequence) => consequence.includes("Inventaire")));
  });
});


test("une santé déjà nulle dans une sauvegarde entraîne une élimination déterministe et archivée", () => {
  const tributes = makeTributes().slice(0, 2);
  const date = new Date("2026-12-11T12:00:00.000Z");
  const started = startSimulation(tributes, date, undefined, true, {
    origin: "solo",
    mentorDistrict: 1,
    seed: 551
  });
  const victimId = tributes[0].id;
  const legacyState = {
    ...started,
    phase: "jour",
    roster: started.roster.map((entry) => entry.tributeId === victimId
      ? { ...entry, needs: { ...entry.needs, health: 0, hunger: 100, thirst: 100 } }
      : entry)
  };
  const first = advanceSimulation(legacyState, tributes, () => 0, date);
  const repeated = advanceSimulation(legacyState, tributes, () => 0, date);
  assert.deepEqual(first, repeated);
  assert.equal(first.roster.find((entry) => entry.tributeId === victimId)?.alive, false);
  assert.equal(first.events.at(-1)?.definitionId, "survival_deprivation");
  assert.equal(first.events.at(-1)?.outcome, "elimination");
  assert.equal(first.events.at(-1)?.eliminatedTributeId, victimId);
  assert.deepEqual(first.events.at(-1)?.participantIds, [victimId]);
  assert.ok(first.events.at(-1)?.consequences?.some((entry) => entry.includes("Santé : 0/100")));
  assert.equal(first.status, "finished");
  const archive = archiveCompletedEdition([], first, date);
  const chronicle = buildEditionChronicle(archive[0].simulation);
  assert.ok(archive[0].simulation.events.some((entry) => entry.definitionId === "survival_deprivation"));
  assert.ok(chronicle.days.some((day) => day.events.some((entry) => entry.title === "Les privations deviennent fatales")));
});

test("les besoins qui font tomber la santé à zéro éliminent le tribut pendant le même événement", () => {
  const tributes = makeTributes();
  const date = new Date("2026-12-11T12:00:00.000Z");
  const started = startSimulation(tributes, date, undefined, true, {
    origin: "solo",
    mentorDistrict: 1,
    seed: 552
  });
  const victimId = tributes[0].id;
  const critical = {
    ...started,
    roster: started.roster.map((entry) => entry.tributeId === victimId
      ? {
          ...entry,
          needs: { ...entry.needs, hunger: 100, thirst: 100, health: 1 }
        }
      : entry)
  };
  const advanced = advanceSimulation(
    critical,
    tributes,
    () => 0,
    new Date(date.getTime() + 1000)
  );
  const eventIndex = advanced.events.findIndex((entry) =>
    entry.sequence === critical.sequence + 1 && entry.definitionId === "cornucopia_loot"
  );
  const fatalEvent = advanced.events.find((entry) => entry.definitionId === "survival_deprivation");
  assert.ok(eventIndex >= 0, "l'événement de collecte initial doit être conservé");
  assert.ok(fatalEvent, "l'effondrement de santé doit produire un événement d'élimination");
  assert.equal(fatalEvent.eliminatedTributeId, victimId);
  assert.equal(fatalEvent.sequence, critical.sequence + 2);
  assert.equal(advanced.roster.find((entry) => entry.tributeId === victimId)?.alive, false);
});
