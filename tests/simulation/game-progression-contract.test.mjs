import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const hook = readFileSync(new URL("../../components/simulation/useGameProgression.ts", import.meta.url), "utf8");

test("l'orchestration délègue les horloges solo et créative au module de progression", () => {
  assert.match(app, /import useGameProgression from "@\/components\/simulation\/useGameProgression"/);
  assert.match(app, /useGameProgression\(\{/);
  assert.doesNotMatch(app, /getNextEventIntervalSeconds/);
  assert.doesNotMatch(app, /setTimeout\(\(\) => advanceGame/);
  assert.doesNotMatch(app, /setTimeout\(advanceCreativeGame/);
});

test("la progression solo conserve les règles de rôle, pause et reprise temporelle", () => {
  assert.match(hook, /multiplayerRole !== "organisateur"/);
  assert.match(hook, /!automaticProgression && !soloLive/);
  assert.match(hook, /!soloLive && autoPaused/);
  assert.match(hook, /Date\.parse\(activeSimulation\.updatedAt\)/);
  assert.match(hook, /Math\.max\(0, scheduledAt - Date\.now\(\)\)/);
});

test("la simulation créative garde son onglet, son réglage et sa pause indépendants", () => {
  assert.match(hook, /activeTab !== "creative-simulation"/);
  assert.match(hook, /!automaticProgression \|\| creativeAutoPaused/);
  assert.match(hook, /setTimeout\(advanceCreativeGame, intervalMs\)/);
});
