import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const computer = readFileSync(new URL("../../components/panem/usePanemComputer.ts", import.meta.url), "utf8");

test("l'orchestration principale délègue l'alimentation et l'introduction à Panem", () => {
  assert.match(app, /import usePanemComputer from "@\/components\/panem\/usePanemComputer"/);
  assert.match(app, /} = usePanemComputer\(/);
  assert.doesNotMatch(app, /const \[computerPoweredOn, setComputerPoweredOn\]/);
  assert.doesNotMatch(app, /const \[introVisible, setIntroVisible\]/);
  assert.doesNotMatch(app, /function powerOnComputer\(/);
  assert.doesNotMatch(app, /function powerOffComputer\(/);
});

test("le module Panem conserve les délais et le ciblage de l'écran d'ordinateur", () => {
  assert.match(computer, /\.panem-terminal-station \.panem-computer-viewport/);
  assert.match(computer, /setIntroPhase\("broadcast"\), 3000\)/);
  assert.match(computer, /setIntroPhase\("title"\), 5200\)/);
  assert.match(computer, /setIntroVisible\(false\)[\s\S]*setIntroLeaving\(false\)[\s\S]*}, 480\)/);
});

test("l'allumage garde le déverrouillage audio et le démarrage conditionnel de la séquence", () => {
  assert.match(computer, /gameSoundEnabled && gameVolume > 0/);
  assert.match(computer, /unlockGameAudioFromGesture\(true\)/);
  assert.match(computer, /shouldRunComputerStartupIntro\(gameRef\.current\.simulation, introEnabled\)/);
  assert.match(computer, /choosePcLockVideo\(\)/);
});

test("l'extinction remet les références, médias et états de l'introduction dans leur état initial", () => {
  assert.match(computer, /computerPoweredOnRef\.current = false/);
  assert.match(computer, /shouldReturnToHomeAfterPowerOff\(gameRef\.current\.simulation\)/);
  assert.match(computer, /introVideo\.current\?\.pause\(\)/);
  assert.match(computer, /audio\.pause\(\)[\s\S]*audio\.currentTime = 0/);
  assert.match(computer, /setIntroPhase\("blackout"\)/);
});
