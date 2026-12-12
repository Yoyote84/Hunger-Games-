import assert from "node:assert/strict";
import test from "node:test";
import { startSimulation, advanceSimulation, getMentorStrategyAffinity } from "../lib/narrative.ts";
import { mulberry32 } from "../lib/random.ts";
import { addInventoryItem, advanceTributeNeeds, createInitialSimulatedTribute, getEffectiveStat, getInventoryMetrics, addWound, healWounds } from "../lib/tribute-state.ts";
import { exportCustomEventBundle, importCustomEventBundle, normalizeCustomEvents } from "../lib/custom-events.ts";
import { useMentorInventoryItem, equipMentorInventoryItem } from "../lib/mentor-commands.ts";
import { archiveCompletedEdition, buildEditionChronicle } from "../lib/edition-archive.ts";
import { createInitialGame, parseGame } from "../lib/model.ts";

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
