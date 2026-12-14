import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedPath } from "../../scripts/change-scope-utils.mjs";

test("autorise un fichier précisément listé", () => {
  assert.equal(isAllowedPath("components/panem/ArenaBroadcast.tsx", [
    "components/panem/ArenaBroadcast.tsx"
  ]), true);
});

test("autorise les fichiers d'un dossier explicitement ouvert", () => {
  assert.equal(isAllowedPath("components/panem/ArenaBroadcast.tsx", [
    "components/panem/**"
  ]), true);
});

test("refuse les composants voisins non listés", () => {
  assert.equal(isAllowedPath("components/panem/PanemGameMonitor.tsx", [
    "components/panem/ArenaBroadcast.tsx"
  ]), false);
});

test("refuse les dossiers qui ont un préfixe similaire", () => {
  assert.equal(isAllowedPath("components/panem-extra/Control.tsx", [
    "components/panem/**"
  ]), false);
});

test("supporte un motif de fichier simple", () => {
  assert.equal(isAllowedPath("tests/advanced-simulation.test.mjs", [
    "tests/*.test.mjs"
  ]), true);
});

test("refuse les motifs qui sortent du dépôt", () => {
  assert.equal(isAllowedPath("../autre-projet/file.ts", [
    "../autre-projet/**"
  ]), false);
});

test("refuse une autorisation globale qui ouvrirait tout le dépôt", () => {
  assert.equal(isAllowedPath("components/panem/ArenaBroadcast.tsx", ["**"]), false);
  assert.equal(isAllowedPath("components/panem/ArenaBroadcast.tsx", ["**/*"]), false);
});
