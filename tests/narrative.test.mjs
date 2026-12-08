import assert from "node:assert/strict";
import test from "node:test";
import { advanceSimulation, EVENT_LIBRARY, startSimulation } from "../lib/narrative.ts";
import { createInitialGame, DEFAULT_SETTINGS, DISTRICT_COUNT, parseGame } from "../lib/model.ts";

function makeTributes(count = 12) {
  return Array.from({ length: count }, (_, index) => ({
    id: "tribute-" + (index + 1),
    name: "Tribut " + (index + 1),
    selectedForGame: true,
    age: 18,
    district: (index % 12) + 1,
    pronouns: "il/elle",
    portrait: "",
    description: "",
    stats: {
      force: 4 + (index % 7), agilite: 5 + (index % 5), intelligence: 5,
      survie: 6 + (index % 4), charisme: 3 + (index % 8), discretion: 4 + (index % 7)
    },
    traits: [],
    relations: []
  }));
}
function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

test("le moteur accepte de 2 à 48 tributs et refuse les groupes hors limites", () => {
  assert.throws(() => startSimulation(makeTributes(1)), /entre 2 et 48/);
  assert.throws(() => startSimulation(makeTributes(49)), /entre 2 et 48/);
  assert.equal(startSimulation(makeTributes(2)).roster.length, 2);
  assert.equal(startSimulation(makeTributes(48)).roster.length, 48);
});
test("le lancement crée le nombre exact de survivants et un prologue préécrit", () => {
  for (const count of [2, 4, 12, 24, 48]) {
    const state = startSimulation(makeTributes(count), new Date("2026-12-08T12:00:00.000Z"));
    assert.equal(state.status, "running");
    assert.equal(state.phase, "bain_de_sang");
    assert.equal(state.roster.filter((entry) => entry.alive).length, count);
    assert.equal(state.events.length, 1);
    assert.match(state.events[0].text, new RegExp(String(count) + " tributs"));
  }
});
test("le moteur refuse un participant sélectionné sans nom", () => {
  const tributes = makeTributes(3);
  tributes[1].name = "  ";
  assert.throws(() => startSimulation(tributes), /doivent avoir un nom/);
});
test("la bibliothèque contient des textes préécrits dans chaque phase", () => {
  assert.ok(EVENT_LIBRARY.length >= 20);
  for (const phase of ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale"]) {
    assert.ok(EVENT_LIBRARY.some((entry) => entry.phase === phase), "phase manquante : " + phase);
  }
  for (const entry of EVENT_LIBRARY) { assert.ok(entry.title.length > 0); assert.ok(entry.template.length > 0); }
});
test("trois événements du bain de sang font passer à la journée", () => {
  const tributes = makeTributes();
  let state = startSimulation(tributes);
  const calmDraw = () => 0.999999;
  for (let index = 0; index < 3; index += 1) state = advanceSimulation(state, tributes, calmDraw);
  assert.equal(state.phase, "jour");
  assert.equal(state.day, 1);
  assert.equal(state.events.length, 4);
});
test("une simulation aléatoire complète se termine avec un seul vainqueur", () => {
  const tributes = makeTributes();
  let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"));
  const random = seededRandom(20261208);
  let advances = 0;
  while (state.status === "running" && advances < 150) {
    state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
    advances += 1;
  }
  assert.equal(state.status, "finished");
  assert.equal(state.phase, "terminee");
  assert.ok(state.winnerTributeId);
  assert.equal(state.roster.filter((entry) => entry.alive).length, 1);
  assert.ok(state.events.length > 12);
  for (const event of state.events) { assert.ok(!event.text.includes("{{actor}}")); assert.ok(!event.text.includes("{{target}}")); }
});
test("la progression est reproductible avec la même suite de tirages", () => {
  const tributes = makeTributes();
  const play = () => {
    let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"));
    const random = seededRandom(42);
    for (let index = 0; index < 10 && state.status === "running"; index += 1) state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
    return state.events.map((event) => event.title + "|" + event.text);
  };
  assert.deepEqual(play(), play());
});
test("les alliances déclarées sur les fiches sont actives dès le départ", () => {
  const tributes = makeTributes();
  tributes[0].relations.push({ targetId: tributes[1].id, type: "alliance" });
  tributes[2].relations.push({ targetId: tributes[1].id, type: "alliance" });
  const state = startSimulation(tributes);
  assert.equal(state.alliances.length, 2);
  assert.ok(state.alliances.some((entry) => entry.memberIds.includes(tributes[0].id) && entry.memberIds.includes(tributes[1].id)));
  assert.ok(state.alliances.every((entry) => entry.formedAtSequence === 0));
});


test("les 12 districts restent fixes et tous les tributs peuvent choisir le même district", () => {
  const legacyGame = createInitialGame();
  const legacy = {
    ...legacyGame,
    settings: { ...legacyGame.settings, districtCount: 24 },
    tributes: makeTributes(48).map((tribute, index) => ({
      ...tribute,
      district: index < 12 ? index + 1 : 24
    }))
  };
  const parsed = parseGame(legacy);
  assert.equal(DISTRICT_COUNT, 12);
  assert.equal(parsed.tributes.length, 48);
  assert.ok(parsed.tributes.every((tribute) => tribute.district >= 1 && tribute.district <= 12));
  assert.equal(parsed.tributes[47].district, 12);

  const sameDistrict = makeTributes(48).map((tribute) => ({ ...tribute, district: 12 }));
  const simulation = startSimulation(sameDistrict);
  assert.equal(simulation.roster.length, 48);
  assert.ok(sameDistrict.every((tribute) => tribute.district === 12));
});


test("la narration laisse au moins huit secondes pour lire chaque événement", () => {
  assert.equal(DEFAULT_SETTINGS.eventIntervalSeconds, 15);
  const legacyGame = createInitialGame();
  const oldSavedGame = parseGame({
    ...legacyGame,
    settings: { ...legacyGame.settings, eventIntervalSeconds: 4 }
  });
  assert.equal(oldSavedGame.settings.eventIntervalSeconds, 8);
  const slowerGame = parseGame({
    ...legacyGame,
    settings: { ...legacyGame.settings, eventIntervalSeconds: 45 }
  });
  assert.equal(slowerGame.settings.eventIntervalSeconds, 45);
});
