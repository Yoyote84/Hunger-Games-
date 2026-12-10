import assert from "node:assert/strict";
import test from "node:test";
import { generateQuickSoloRoster } from "../lib/tribute-roster.ts";
import { emptyTribute } from "../lib/model.ts";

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
