import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const preparation = readFileSync(new URL("../../components/panem/useArenaPreparation.ts", import.meta.url), "utf8");

test("l'orchestrateur utilise le propriétaire unique de la préparation locale", () => {
  assert.match(app, /import useArenaPreparation, \{ type PreparedLocalArenaLaunch \} from "@\/components\/panem\/useArenaPreparation"/);
  assert.match(app, /useArenaPreparation\(\{ onNotice: setNotice \}\)/);
  assert.doesNotMatch(app, /setPreparedLocalArenaLaunch/);
  assert.doesNotMatch(app, /const \[localArenaPreparation, setLocalArenaPreparationState\]/);
});

test("la préparation Solo conserve la génération du roster et la présentation aux sponsors", () => {
  assert.match(preparation, /generateQuickSoloRoster\(player, generatedTributes\)/);
  assert.match(preparation, /createSponsorPresentation\(participants\)/);
  assert.match(preparation, /target: \{ kind: "solo", generatedTributes \}/);
  assert.match(preparation, /Le chrono ne commencera qu’après ta validation/);
});

test("la préparation Créative conserve les limites, identités uniques et le nombre exact de tributs", () => {
  assert.match(preparation, /getSelectedCreativeTributes\(creativeTributes\)/);
  assert.match(preparation, /createdParticipants\.length > 48/);
  assert.match(preparation, /new Set\(createdParticipants\.map\(\(tribute\) => tribute\.id\)\)/);
  assert.match(preparation, /participants\.length !== expectedTotal/);
  assert.match(preparation, /generateCreativeRoster\(creativeTributes, generatedCount\)/);
});

test("le district mentor, le tribut représentant et la présentation sponsor restent cohérents", () => {
  assert.match(preparation, /tribute\.district === district/);
  assert.match(preparation, /tribute\.id === tributeId && tribute\.district === current\.mentorDistrict/);
  assert.match(preparation, /current\.mentorDistrict === null \|\| current\.mentorDistrict === undefined/);
  assert.match(preparation, /createSponsorPresentation\(current\.participants\)/);
  assert.match(preparation, /setPrepared\(\{ \.\.\.current, sponsorPresentation \}\)/);
});
