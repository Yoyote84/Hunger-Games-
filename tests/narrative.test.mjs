import assert from "node:assert/strict";
import test from "node:test";
import { advanceSimulation, EVENT_LIBRARY, startSimulation } from "../lib/narrative.ts";

function makeTributes(count = 12) {
  return Array.from({ length: count }, (_, index) => ({
    id: "tribute-" + (index + 1),
    name: "Tribut " + (index + 1),
    age: 18,
    district: index + 1,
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

test("le lancement exige exactement douze tributs nommés", () => {
  assert.throws(() => startSimulation(makeTributes(11)), /exactement 12/);
  assert.throws(() => startSimulation(makeTributes(13)), /exactement 12/);
});
test("le lancement crée douze survivants et un prologue préécrit", () => {
  const state = startSimulation(makeTributes(), new Date("2026-12-08T12:00:00.000Z"));
  assert.equal(state.status, "running");
  assert.equal(state.phase, "bain_de_sang");
  assert.equal(state.roster.filter((entry) => entry.alive).length, 12);
  assert.equal(state.events.length, 1);
  assert.match(state.events[0].text, /douze tributs/);
});
test("la bibliothèque contient des textes préécrits dans chaque phase", () => {
  assert.ok(EVENT_LIBRARY.length >= 20);
  for (const phase of ["bain_de_sang", "jour", "nuit", "ravitaillement", "finale"]) {
    assert.ok(EVENT_LIBRARY.some((entry) => entry.phase === phase), "phase manquante : " + phase);
  }
  for (const entry of EVENT_LIBRARY) {
    assert.ok(entry.title.length > 0);
    assert.ok(entry.template.length > 0);
  }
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
  for (const event of state.events) {
    assert.ok(!event.text.includes("{{actor}}"));
    assert.ok(!event.text.includes("{{target}}"));
  }
});
test("la progression est reproductible avec la même suite de tirages", () => {
  const tributes = makeTributes();
  const play = () => {
    let state = startSimulation(tributes, new Date("2026-12-08T12:00:00.000Z"));
    const random = seededRandom(42);
    for (let index = 0; index < 10 && state.status === "running"; index += 1) {
      state = advanceSimulation(state, tributes, random, new Date("2026-12-08T12:00:00.000Z"));
    }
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
