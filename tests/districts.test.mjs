import assert from "node:assert/strict";
import test from "node:test";
import { DISTRICT_PROFILES, getDistrictProfile } from "../lib/districts.ts";

test("les douze districts disposent d'une identité complète et ordonnée", () => {
  assert.equal(DISTRICT_PROFILES.length, 12);
  assert.deepEqual(DISTRICT_PROFILES.map((profile) => profile.district), Array.from({ length: 12 }, (_, index) => index + 1));
  for (const profile of DISTRICT_PROFILES) {
    assert.ok(profile.industry.length > 3);
    assert.ok(profile.landscape.length > 3);
    assert.ok(profile.description.length > 40);
    assert.match(profile.accent, /^#[0-9a-f]{6}$/i);
    assert.match(profile.deep, /^#[0-9a-f]{6}$/i);
    assert.ok(profile.signal.length > 1);
    assert.ok(profile.symbol.length > 0);
  }
});

test("chaque secteur conserve une couleur d'accent distincte", () => {
  assert.equal(new Set(DISTRICT_PROFILES.map((profile) => profile.accent)).size, 12);
});

test("les douze numéros ouvrent leur propre fiche et les valeurs invalides retombent sur le District 12", () => {
  for (let district = 1; district <= 12; district += 1) assert.equal(getDistrictProfile(district).district, district);
  assert.equal(getDistrictProfile(0).district, 12);
  assert.equal(getDistrictProfile(13).district, 12);
});
