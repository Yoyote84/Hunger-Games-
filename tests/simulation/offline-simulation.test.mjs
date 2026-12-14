import test from "node:test";
import assert from "node:assert/strict";
import { createInitialGame } from "../../lib/model.ts";
import { advanceSimulation, getNextEventIntervalSeconds, startSimulation } from "../../lib/narrative.ts";
import { catchUpSoloSimulationAfterShutdown } from "../../lib/offline-simulation.ts";
import {
  getHungerGamesProgramDestination,
  isLiveSoloSimulation,
  shouldReturnToHomeAfterPowerOff,
  shouldRunComputerStartupIntro
} from "../../lib/computer-power.ts";

function makeTributes(count = 24) {
  return Array.from({ length: count }, (_, index) => ({
    id: "offline-tribute-" + (index + 1),
    name: "Tribut " + (index + 1),
    selectedForGame: true,
    age: 18,
    district: (index % 12) + 1,
    pronouns: "il/elle",
    portrait: "",
    description: "",
    stats: { force: 5, agilite: 5, intelligence: 5, survie: 5, charisme: 5, discretion: 5 },
    traits: [],
    relations: []
  }));
}

test("une partie Solo rattrape les échéances écoulées au redémarrage", () => {
  const startedAt = new Date("2026-12-10T12:00:00.000Z");
  const participants = makeTributes(24);
  const initial = createInitialGame();
  const simulation = startSimulation(participants, startedAt, () => 0.5, true, {
    origin: "solo",
    memorialEligibleTributeIds: [participants[0].id]
  });
  const game = {
    ...initial,
    settings: { ...initial.settings, eventIntervalSeconds: 15 },
    tributes: [participants[0]],
    simulation
  };
  const random = () => 0.63;
  const firstDelay = getNextEventIntervalSeconds(15, simulation);
  const firstEvent = advanceSimulation(simulation, participants, random, new Date(startedAt.getTime() + firstDelay * 1000));
  assert.equal(firstEvent.events.at(-1)?.outcome, "alliance", "le premier événement doit créer une alliance");
  const secondDelay = getNextEventIntervalSeconds(15, firstEvent);
  assert.ok(secondDelay > firstDelay, "la scène d’alliance doit ralentir la narration");
  const expectedUpdate = startedAt.getTime() + (firstDelay + secondDelay) * 1000;
  const restored = catchUpSoloSimulationAfterShutdown(game, new Date(expectedUpdate), random);
  assert.equal(restored.ticksAdvanced, 2);
  assert.equal(restored.game.simulation.events.length, 3);
  assert.equal(Date.parse(restored.game.simulation.updatedAt), expectedUpdate);
  assert.equal(game.simulation.events.length, 1, "la sauvegarde source ne doit pas être mutée");
});

test("une simulation non Solo n’est pas modifiée par le rattrapage hors ligne", () => {
  const startedAt = new Date("2026-12-10T12:00:00.000Z");
  const participants = makeTributes(12);
  const initial = createInitialGame();
  const simulation = startSimulation(participants, startedAt, () => 0.5, true, { origin: "multijoueur" });
  const game = { ...initial, simulation };
  const restored = catchUpSoloSimulationAfterShutdown(game, new Date(startedAt.getTime() + 60_000), () => 0.5);
  assert.equal(restored.ticksAdvanced, 0);
  assert.equal(restored.game, game);
});

test("le bouton marche/arrêt applique le parcours spécial uniquement à une partie Solo en cours", () => {
  const startedAt = new Date("2026-12-10T12:00:00.000Z");
  const participants = makeTributes(24);
  const solo = startSimulation(participants, startedAt, () => 0.5, true, { origin: "solo" });
  const multiplayer = startSimulation(participants.slice(0, 12), startedAt, () => 0.5, true, { origin: "multijoueur" });
  const finishedSolo = { ...solo, status: "finished" };

  assert.equal(isLiveSoloSimulation(solo), true);
  assert.equal(shouldReturnToHomeAfterPowerOff(solo), true);
  assert.equal(getHungerGamesProgramDestination(solo), "simulation");
  assert.equal(shouldRunComputerStartupIntro(solo, false), true, "une partie en direct impose l'introduction même si le réglage est désactivé");
  assert.equal(shouldRunComputerStartupIntro(solo, true), true);

  for (const inactive of [null, finishedSolo, multiplayer]) {
    assert.equal(isLiveSoloSimulation(inactive), false);
    assert.equal(shouldReturnToHomeAfterPowerOff(inactive), false);
    assert.equal(getHungerGamesProgramDestination(inactive), "dashboard");
    assert.equal(shouldRunComputerStartupIntro(inactive, false), false, "le démarrage de base reste inchangé sans partie Solo en cours");
    assert.equal(shouldRunComputerStartupIntro(inactive, true), true, "le réglage d'introduction standard reste respecté");
  }
});
