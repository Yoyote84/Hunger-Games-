import assert from "node:assert/strict";
import test from "node:test";
import { generateCreativeRoster, generateQuickSoloRoster } from "../../lib/tribute-roster.ts";
import { createInitialGame, emptyTribute, getCreativeTributesForDistrict, getSelectedCreativeTributes, getReservedCreativeTributes, normalizeSoloGame, parseGame, removeTributesFromSoloRegistry, retireMultiplayerTributeFromRoster, registerPlayerTribute } from "../../lib/model.ts";
import { startSimulation } from "../../lib/narrative.ts";
import { recordEliminationInMemorial } from "../../lib/memorial.ts";

function sequenceRandom(seed = 0) {
  let index = seed;
  return () => {
    index = (index + 37) % 997;
    return index / 997;
  };
}

function playerTribute() {
  return {
    ...emptyTribute(7),
    id: "solo-player-tribute",
    name: "Personnage du joueur",
    age: 17,
    district: 7,
    pronouns: "elle",
    description: "Une jeune artisane qui connaît les sentiers autour de son district.",
    traits: ["Observatrice"],
    stats: { force: 5, agilite: 7, intelligence: 8, survie: 9, charisme: 4, discretion: 8 }
  };
}

test("23 adversaires donnent 24 participants, deux par district, avec le personnage du joueur", () => {
  const player = playerTribute();
  const roster = generateQuickSoloRoster(player, 23, sequenceRandom());
  assert.equal(roster.length, 24);
  assert.equal(roster.filter((tribute) => tribute.id === player.id).length, 1);
  assert.deepEqual(
    Array.from({ length: 12 }, (_, index) => roster.filter((tribute) => tribute.district === index + 1).length),
    Array.from({ length: 12 }, () => 2)
  );
});

test("47 adversaires donnent 48 participants, quatre par district, avec le personnage du joueur", () => {
  const roster = generateQuickSoloRoster(playerTribute(), 47, sequenceRandom(2));
  assert.equal(roster.length, 48);
  assert.deepEqual(
    Array.from({ length: 12 }, (_, index) => roster.filter((tribute) => tribute.district === index + 1).length),
    Array.from({ length: 12 }, () => 4)
  );
});

test("chaque adversaire généré reçoit une identité complète et des valeurs compatibles avec le moteur", () => {
  const roster = generateQuickSoloRoster(playerTribute(), 23, sequenceRandom(4));
  const generated = roster.filter((tribute) => tribute.id !== "solo-player-tribute");
  assert.equal(new Set(roster.map((tribute) => tribute.id)).size, 24);
  assert.equal(new Set(roster.map((tribute) => tribute.name)).size, 24);
  for (const tribute of generated) {
    assert.ok(tribute.name.trim().length > 2);
    assert.ok(tribute.age >= 12 && tribute.age <= 18);
    assert.ok(tribute.description.trim().length > 20);
    assert.ok(tribute.traits.length > 0);
    assert.ok(tribute.biography?.length >= 10);
    for (const value of Object.values(tribute.stats)) assert.ok(Number.isInteger(value) && value >= 0 && value <= 10);
  }
});

test("le générateur refuse un nombre d'adversaires autre que 23 ou 47", () => {
  assert.throws(() => generateQuickSoloRoster(playerTribute(), 22, sequenceRandom()), /23 ou 47/);
});

test("le personnage personnel conserve son identité et ses caractéristiques dans les deux formats", () => {
  const player = playerTribute();
  for (const count of [23, 47]) {
    const roster = generateQuickSoloRoster(player, count, sequenceRandom(count));
    const savedPlayer = roster.find((tribute) => tribute.id === player.id);
    assert.equal(savedPlayer?.name, player.name);
    assert.equal(savedPlayer?.district, 7);
    assert.deepEqual(savedPlayer?.stats, player.stats);
  }
});


test("une mort en Multijoueur supprime le tribut du registre Solo actif et de la réserve sans toucher au Créatif", () => {
  const active = { ...playerTribute(), id: "retired-active", name: "Tribut affecté" };
  const reserve = { ...playerTribute(), id: "retired-reserve", name: "Tribut en réserve" };
  const creative = { ...playerTribute(), id: "creative-kept", name: "Personnage Créatif" };
  const game = {
    ...createInitialGame(),
    tributes: [active],
    unassignedTributes: [reserve],
    creativeTributes: [creative]
  };
  const updated = removeTributesFromSoloRegistry(game, [active.id, reserve.id]);
  assert.deepEqual(updated.tributes, []);
  assert.deepEqual(updated.unassignedTributes, []);
  assert.deepEqual(updated.creativeTributes.map((tribute) => tribute.id), [creative.id]);
});

test("un tribut éliminé en Multijoueur disparaît du roster jouable et ne peut plus être réinscrit", () => {
  const dead = { ...playerTribute(), id: "dead-in-multiplayer", name: "Tribut éliminé" };
  const living = { ...playerTribute(), id: "living-in-multiplayer", name: "Tribut survivant" };
  const game = { ...createInitialGame(), tributes: [dead, living] };
  const retired = retireMultiplayerTributeFromRoster(game, dead.id);
  assert.deepEqual(retired.tributes.map((tribute) => tribute.id), [living.id]);
  assert.deepEqual(retired.retiredMultiplayerTributeIds, [dead.id]);
  const restored = parseGame(JSON.parse(JSON.stringify(retired)));
  assert.deepEqual(restored.retiredMultiplayerTributeIds, [dead.id]);
  assert.throws(() => registerPlayerTribute(restored, dead), /déjà été éliminé/);
});

test("une ancienne sauvegarde Solo conserve un seul personnage affecté et place les autres en réserve", () => {
  const legacy = {
    ...createInitialGame(),
    tributes: [1, 2, 3].map((district) => ({
      ...emptyTribute(district),
      id: "legacy-" + district,
      name: "Ancien personnage " + district,
      district
    }))
  };
  const migrated = normalizeSoloGame(legacy);
  assert.deepEqual(migrated.tributes.map((tribute) => tribute.id), ["legacy-1"]);
  assert.deepEqual(migrated.unassignedTributes.map((tribute) => tribute.id), ["legacy-2", "legacy-3"]);
});

test("une sauvegarde ancienne reçoit les registres séparés sans perdre les anciennes fiches", () => {
  const parsed = parseGame({
    settings: { tributeLimit: 12 },
    tributes: [{ ...emptyTribute(4), id: "old-player", name: "Ancien personnage" }],
    simulation: null
  });
  assert.equal(parsed.tributes.length, 1);
  assert.deepEqual(parsed.unassignedTributes, []);
  assert.deepEqual(parsed.creativeTributes, []);
  assert.deepEqual(parsed.memorial, []);
  assert.equal(parsed.creativeSimulation, null);
});

test("une simulation conserve les portraits et biographies de ses participants après relecture JSON", () => {
  const player = { ...playerTribute(), biography: ["Biographie personnelle."] };
  const npc = generateQuickSoloRoster(player, 23, sequenceRandom(8))[1];
  const simulation = startSimulation([player, npc], new Date("2026-12-10T12:00:00.000Z"), sequenceRandom(3), false, {
    origin: "solo",
    memorialEligibleTributeIds: [player.id]
  });
  const parsed = parseGame({
    ...createInitialGame(),
    tributes: [player],
    simulation: JSON.parse(JSON.stringify(simulation))
  });
  assert.equal(parsed.simulation?.participantTributes.length, 2);
  assert.equal(parsed.simulation?.participantTributes.find((entry) => entry.id === npc.id)?.portrait, npc.portrait);
  assert.deepEqual(parsed.simulation?.participantTributes.find((entry) => entry.id === player.id)?.biography, player.biography);
  assert.equal(parsed.simulation?.origin, "solo");
});

test("seul le personnage personnel éligible entre dans Commémoration et une élimination n'est jamais dupliquée", () => {
  const player = playerTribute();
  const npc = generateQuickSoloRoster(player, 23, sequenceRandom(9))[1];
  const simulation = startSimulation([player, npc], new Date("2026-12-10T12:00:00.000Z"), sequenceRandom(7), false, {
    origin: "solo",
    memorialEligibleTributeIds: [player.id]
  });
  const event = {
    id: "death-player",
    definitionId: "test-elimination",
    title: "Le canon retentit",
    text: "Le tribut du joueur est éliminé.",
    day: 3,
    phase: "jour",
    sequence: 12,
    participantIds: [npc.id, player.id],
    outcome: "elimination",
    eliminatedTributeId: player.id,
    createdAt: "2026-12-10T12:00:00.000Z"
  };
  const eliminated = {
    ...simulation,
    roster: simulation.roster.map((entry) => entry.tributeId === player.id ? { ...entry, alive: false } : entry),
    events: [...simulation.events, event]
  };
  const memorial = recordEliminationInMemorial([], eliminated, player.id);
  assert.equal(memorial.length, 1);
  assert.equal(memorial[0].tribute.id, player.id);
  assert.equal(memorial[0].district, player.district);
  assert.equal(recordEliminationInMemorial(memorial, eliminated, player.id).length, 1);
  assert.equal(recordEliminationInMemorial([], eliminated, npc.id).length, 0);
});

test("le tribut personnel inscrit en Multijoueur rejoint Commémoration avec sa fiche complète", () => {
  const player = { ...playerTribute(), biography: ["Biographie conservée depuis le registre Solo."], portrait: "portrait-personnel" };
  const opponent = { ...playerTribute(), id: "multiplayer-opponent", name: "Personnage d'un autre joueur", district: 4 };
  const simulation = startSimulation([player, opponent], new Date("2026-12-10T12:00:00.000Z"), sequenceRandom(31), false, {
    origin: "multijoueur"
  });
  const event = {
    id: "multi-death-player",
    definitionId: "test-elimination",
    title: "Le canon retentit",
    text: "Le personnage personnel est éliminé.",
    day: 2,
    phase: "nuit",
    sequence: 5,
    participantIds: [opponent.id, player.id],
    outcome: "elimination",
    eliminatedTributeId: player.id,
    createdAt: "2026-12-10T12:00:00.000Z"
  };
  const eliminated = {
    ...simulation,
    roster: simulation.roster.map((entry) => entry.tributeId === player.id ? { ...entry, alive: false } : entry),
    events: [...simulation.events, event]
  };
  const memorial = recordEliminationInMemorial([], eliminated, player.id, {
    allowMultiplayer: true,
    personalTribute: player
  });
  assert.equal(memorial.length, 1);
  assert.equal(memorial[0].origin, "multijoueur");
  assert.equal(memorial[0].tribute.portrait, "portrait-personnel");
  assert.deepEqual(memorial[0].tribute.biography, player.biography);
  assert.equal(recordEliminationInMemorial(memorial, eliminated, player.id, {
    allowMultiplayer: true,
    personalTribute: player
  }).length, 1);
});

test("une élimination multijoueur ne rejoint pas Commémoration sans preuve que la fiche appartient au compte courant", () => {
  const player = playerTribute();
  const opponent = { ...playerTribute(), id: "other-account-tribute", name: "Autre joueur" };
  const simulation = startSimulation([player, opponent], new Date(), sequenceRandom(33), false, { origin: "multijoueur" });
  const event = {
    id: "multi-death-other",
    definitionId: "test-elimination",
    title: "Le canon retentit",
    text: "Un autre personnage est éliminé.",
    day: 1,
    phase: "bain_de_sang",
    sequence: 2,
    participantIds: [player.id, opponent.id],
    outcome: "elimination",
    eliminatedTributeId: opponent.id,
    createdAt: new Date().toISOString()
  };
  const eliminated = {
    ...simulation,
    roster: simulation.roster.map((entry) => entry.tributeId === opponent.id ? { ...entry, alive: false } : entry),
    events: [...simulation.events, event]
  };
  assert.deepEqual(recordEliminationInMemorial([], eliminated, opponent.id), []);
});

test("l'origine multijoueur d'une commémoration reste conservée après relecture", () => {
  const player = playerTribute();
  const parsed = parseGame({
    ...createInitialGame(),
    tributes: [],
    memorial: [{
      id: "room-1:owned-tribute",
      tribute: player,
      district: player.district,
      simulationId: "room-1",
      origin: "multijoueur",
      day: 4,
      phase: "nuit",
      eventTitle: "Le canon retentit",
      eventText: "Le tribut personnel est éliminé.",
      recordedAt: "2026-12-10T12:00:00.000Z"
    }]
  });
  assert.equal(parsed.memorial[0]?.origin, "multijoueur");
});

test("une simulation Créative ne peut jamais alimenter Commémoration", () => {
  const player = playerTribute();
  const simulation = startSimulation([player, { ...player, id: "creative-copy", name: "Copie Créative" }], new Date(), sequenceRandom(1), false, {
    origin: "creative",
    memorialEligibleTributeIds: []
  });
  const event = {
    id: "creative-death",
    definitionId: "test-elimination",
    title: "Le canon retentit",
    text: "Un personnage Créatif est éliminé.",
    day: 1,
    phase: "bain_de_sang",
    sequence: 2,
    participantIds: [player.id, "creative-copy"],
    outcome: "elimination",
    eliminatedTributeId: player.id,
    createdAt: new Date().toISOString()
  };
  assert.deepEqual(recordEliminationInMemorial([], { ...simulation, events: [...simulation.events, event] }, player.id), []);
});


test("même avec un identifiant éligible explicite, une simulation Créative ne crée jamais de commémoration", () => {
  const player = playerTribute();
  const simulation = startSimulation([player, { ...player, id: "creative-copy-guard", name: "Copie Créative" }], new Date(), sequenceRandom(17), false, {
    origin: "creative",
    memorialEligibleTributeIds: [player.id]
  });
  const event = {
    id: "creative-death-guard",
    definitionId: "test-elimination",
    title: "Le canon retentit",
    text: "Un personnage Créatif est éliminé.",
    day: 1,
    phase: "bain_de_sang",
    sequence: 2,
    participantIds: [player.id, "creative-copy-guard"],
    outcome: "elimination",
    eliminatedTributeId: player.id,
    createdAt: new Date().toISOString()
  };
  assert.deepEqual(recordEliminationInMemorial([], { ...simulation, events: [...simulation.events, event] }, player.id), []);
});


test("l'entrée dans l'arène Créative ne retient que les tributs créés, nommés et cochés", () => {
  const created = {
    ...playerTribute(),
    id: "creative-created-selected",
    name: "Tribut créé retenu",
    selectedForGame: true
  };
  const createdButNotSelected = {
    ...playerTribute(),
    id: "creative-created-unselected",
    name: "Tribut créé écarté",
    selectedForGame: false
  };
  const incomplete = {
    ...playerTribute(),
    id: "creative-created-incomplete",
    name: "   ",
    selectedForGame: true
  };
  const creativeRegistry = [created, createdButNotSelected, incomplete];
  const participants = getSelectedCreativeTributes(creativeRegistry);

  assert.deepEqual(participants.map((tribute) => tribute.id), [created.id]);
  assert.equal(participants.some((tribute) => tribute.id === createdButNotSelected.id), false);
  assert.equal(participants.some((tribute) => tribute.id === incomplete.id), false);
});

test("Commencer les Jeux Créatifs utilise exactement la sélection du registre créé, sans tributs générés", () => {
  const first = { ...playerTribute(), id: "creative-only-one", name: "Création une", selectedForGame: true };
  const second = { ...playerTribute(), id: "creative-only-two", name: "Création deux", district: 9, selectedForGame: true };
  const excluded = { ...playerTribute(), id: "creative-only-excluded", name: "Non retenu", selectedForGame: false };
  const participants = getSelectedCreativeTributes([first, second, excluded]);
  const simulation = startSimulation(
    participants,
    new Date("2026-12-11T12:00:00.000Z"),
    sequenceRandom(23),
    false,
    { origin: "creative" }
  );

  assert.equal(simulation.origin, "creative");
  assert.deepEqual(simulation.participantTributes.map((tribute) => tribute.id), [first.id, second.id]);
  assert.deepEqual(simulation.roster.map((entry) => entry.tributeId), [first.id, second.id]);
  assert.deepEqual(simulation.memorialEligibleTributeIds, []);
});


test("la sélection et la réserve Créatives répartissent les fiches nommées sans doublon", () => {
  const selected = { ...playerTribute(), id: "creative-partition-selected", name: "Personnage retenu", selectedForGame: true };
  const reserved = { ...playerTribute(), id: "creative-partition-reserved", name: "Personnage en réserve", selectedForGame: false };
  const unnamed = { ...playerTribute(), id: "creative-partition-unnamed", name: "", selectedForGame: true };
  const collection = [selected, reserved, unnamed];
  const active = getSelectedCreativeTributes(collection);
  const reserve = getReservedCreativeTributes(collection);

  assert.deepEqual(active.map((tribute) => tribute.id), [selected.id]);
  assert.deepEqual(reserve.map((tribute) => tribute.id), [reserved.id]);
  assert.equal(new Set([...active, ...reserve].map((tribute) => tribute.id)).size, 2);
});

test("le registre Créatif répartit chaque personnage dans le district choisi et accepte plusieurs personnages par district", () => {
  const districtTwoA = { ...playerTribute(), id: "creative-d2-a", name: "Création district deux A", district: 2 };
  const districtTwoB = { ...playerTribute(), id: "creative-d2-b", name: "Création district deux B", district: 2 };
  const districtSeven = { ...playerTribute(), id: "creative-d7", name: "Création district sept", district: 7 };
  const creativeTributes = [districtTwoA, districtTwoB, districtSeven];

  assert.deepEqual(getCreativeTributesForDistrict(creativeTributes, 2).map((tribute) => tribute.id), [
    districtTwoA.id, districtTwoB.id
  ]);
  assert.deepEqual(getCreativeTributesForDistrict(creativeTributes, 7).map((tribute) => tribute.id), [
    districtSeven.id
  ]);
  assert.deepEqual(getCreativeTributesForDistrict(creativeTributes, 1), []);
});


test("quatre tributs Créatifs retenus donnent 20 adversaires pour un total de 24", () => {
  const created = [1, 2, 3, 4].map((district, index) => ({
    ...playerTribute(), id: "creative-four-" + index,
    name: "Personnage Créé " + index, district, selectedForGame: true
  }));
  const roster = generateCreativeRoster(created, 20, sequenceRandom(33));
  assert.equal(roster.length, 24);
  assert.equal(roster.filter((tribute) => created.some((entry) => entry.id === tribute.id)).length, 4);
  assert.equal(roster.length - created.length, 20);
  assert.equal(new Set(roster.map((tribute) => tribute.id)).size, 24);
  assert.equal(new Set(roster.map((tribute) => tribute.name)).size, 24);
});

test("quatre tributs Créatifs retenus donnent 44 adversaires pour un total de 48", () => {
  const created = [1, 2, 3, 4].map((district, index) => ({
    ...playerTribute(), id: "creative-four-large-" + index,
    name: "Création Grande Arène " + index, district, selectedForGame: true
  }));
  const roster = generateCreativeRoster(created, 44, sequenceRandom(37));
  assert.equal(roster.length, 48);
  assert.equal(roster.filter((tribute) => created.some((entry) => entry.id === tribute.id)).length, 4);
  assert.equal(new Set(roster.map((tribute) => tribute.name)).size, 48);
});

test("le générateur Créatif exclut la réserve et refuse de dépasser 48", () => {
  const selected = { ...playerTribute(), id: "creative-selected-a", name: "Création retenue A", selectedForGame: true };
  const selectedTwo = { ...playerTribute(), id: "creative-selected-b", name: "Création retenue B", district: 8, selectedForGame: true };
  const reserve = { ...playerTribute(), id: "creative-reserved", name: "Création en réserve", selectedForGame: false };
  const registry = [selected, selectedTwo, reserve];
  const roster = generateCreativeRoster(registry, 22, sequenceRandom(41));
  assert.equal(roster.length, 24);
  assert.equal(roster.some((tribute) => tribute.id === reserve.id), false);
  assert.equal(registry.length, 3);
  assert.throws(() => generateCreativeRoster(registry, 47, sequenceRandom(42)), /48/);
  assert.throws(() => generateCreativeRoster(registry, -1, sequenceRandom(43)), /48/);
});

test("les adversaires générés complètent les districts les moins peuplés sans déplacer les créations", () => {
  const created = [
    { ...playerTribute(), id: "creative-d1-a", name: "Création A", district: 1, selectedForGame: true },
    { ...playerTribute(), id: "creative-d1-b", name: "Création B", district: 1, selectedForGame: true },
    { ...playerTribute(), id: "creative-d7", name: "Création C", district: 7, selectedForGame: true }
  ];
  const roster = generateCreativeRoster(created, 21, sequenceRandom(47));
  assert.equal(roster.length, 24);
  for (const tribute of created) assert.equal(roster.find((entry) => entry.id === tribute.id)?.district, tribute.district);
  const counts = Array.from({ length: 12 }, (_, index) => roster.filter((entry) => entry.district === index + 1).length);
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 1);
});


test("Commencer les Jeux en Créatif lance exclusivement les tributs créés retenus, sans générer d'adversaires", () => {
  const created = [1, 2, 3].map((district, index) => ({
    ...playerTribute(), id: "creative-only-" + index,
    name: "Création seule " + index, district, selectedForGame: true
  }));
  const participants = generateCreativeRoster(created, 0, sequenceRandom(55));
  assert.equal(participants.length, 3);
  assert.deepEqual(participants.map((tribute) => tribute.id), created.map((tribute) => tribute.id));
});


test("la partie Créative ne récupère ni le personnage ni la réserve du Solo", () => {
  const personal = { ...playerTribute(), id: "solo-personal-separate", name: "Personnage Solo", selectedForGame: true };
  const created = [
    { ...playerTribute(), id: "creative-picked-one", name: "Création retenue 1", selectedForGame: true },
    { ...playerTribute(), id: "creative-picked-two", name: "Création retenue 2", district: 9, selectedForGame: true },
    { ...playerTribute(), id: "creative-reserve-only", name: "Création en réserve", selectedForGame: false }
  ];
  const soloRoster = generateQuickSoloRoster(personal, 23, sequenceRandom(61));
  const creativeRoster = generateCreativeRoster(created, 0, sequenceRandom(67));

  assert.equal(soloRoster.length, 24);
  assert.deepEqual(creativeRoster.map((tribute) => tribute.id), ["creative-picked-one", "creative-picked-two"]);
  assert.equal(creativeRoster.some((tribute) => tribute.id === personal.id), false);
  assert.equal(creativeRoster.some((tribute) => tribute.id === "creative-reserve-only"), false);
});

test("le troisième format Créatif lance exactement les tributs créés retenus affichés, sans génération", () => {
  const selected = [1, 2, 3].map((district, index) => ({
    ...playerTribute(),
    id: "creative-created-only-" + index,
    name: "Personnage créé " + index,
    district,
    selectedForGame: true
  }));
  const reserved = {
    ...playerTribute(),
    id: "creative-created-only-reserve",
    name: "Personnage gardé en réserve",
    selectedForGame: false
  };
  const registry = [...selected, reserved];
  const roster = generateCreativeRoster(registry, 0, sequenceRandom(73));

  assert.equal(roster.length, selected.length);
  assert.deepEqual(roster.map((tribute) => tribute.id), selected.map((tribute) => tribute.id));
  assert.equal(roster.some((tribute) => tribute.id === reserved.id), false);
  assert.equal(new Set(roster.map((tribute) => tribute.id)).size, selected.length);
});



test("chaque personnage Créatif lancé possède une biographie et les biographies enregistrées sont conservées", () => {
  const savedBiography = ["Histoire personnelle déjà enregistrée.", "Un second paragraphe conservé."];
  const saved = {
    ...playerTribute(),
    id: "creative-biography-saved",
    name: "Personnage avec histoire",
    biography: savedBiography
  };
  const legacy = {
    ...playerTribute(),
    id: "creative-biography-legacy",
    name: "Personnage sans ancienne biographie",
    district: 4
  };
  const roster = generateCreativeRoster([saved, legacy], 0, sequenceRandom(79));

  assert.deepEqual(roster.find((tribute) => tribute.id === saved.id)?.biography, savedBiography);
  const completed = roster.find((tribute) => tribute.id === legacy.id);
  assert.ok(Array.isArray(completed?.biography));
  assert.ok((completed?.biography?.length ?? 0) >= 10);
});
