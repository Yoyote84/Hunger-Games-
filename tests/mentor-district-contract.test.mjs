import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const hook = readFileSync(new URL("../components/simulation/useMentorDistrict.ts", import.meta.url), "utf8");

test("l'application délègue la réconciliation du mentor au hook dédié", () => {
  assert.ok(app.includes('import useMentorDistrict from "@/components/simulation/useMentorDistrict";'));
  assert.ok(app.includes("useMentorDistrict({ ready, activeTab, game, multiplayerSession, setMentorDistrict, setGame });"));
  assert.equal(app.includes("hunger-games-mentor-district:"), false);
  assert.equal(app.includes("currentMentorSimulation"), false);
  assert.ok(app.includes("claimLegacySponsorReserve(currentSimulation, district)"));
});

test("une session multijoueur conserve la priorité du district du membre", () => {
  assert.ok(hook.includes("if (!ready) return;"));
  assert.ok(hook.includes("if (multiplayerSession) {"));
  assert.ok(hook.includes("setMentorDistrict(multiplayerSession.mentorDistrict);"));
});

test("le mode Solo conserve le tribut personnel et sa réserve historique", () => {
  assert.ok(hook.includes('currentMentorSimulation.origin === "solo"'));
  assert.ok(hook.includes("memorialEligibleTributeIds[0]"));
  assert.ok(hook.includes("currentMentorSimulation.participantTributes.some"));
  assert.ok(hook.includes("claimLegacySponsorReserve(current.simulation, district)"));
});

test("les autres éditions restaurent le district local uniquement s'il est représenté", () => {
  assert.ok(hook.includes('hunger-games-mentor-district:'));
  assert.ok(hook.includes("represented.has(district)"));
  assert.ok(hook.includes("creativeSimulationActive"));
  assert.ok(hook.includes("creativeSimulation: claimed"));
});
