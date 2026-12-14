import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getPanemPcScale } from "../../components/platform/pc/pc-layout.ts";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const computer = readFileSync(new URL("../../components/panem/usePanemComputer.ts", import.meta.url), "utf8");
const pcGame = readFileSync(new URL("../../components/platform/pc/Game.tsx", import.meta.url), "utf8");
const pcLayout = readFileSync(new URL("../../components/platform/pc/pc-layout.ts", import.meta.url), "utf8");
const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");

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

test("le PC est un châssis 16:9 unique réduit avec un seul facteur uniforme", () => {
  assert.match(pcGame, /ResizeObserver/);
  assert.match(pcGame, /getPanemPcScale\(width, height\)/);
  assert.match(pcGame, /--panem-pc-scale/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_WIDTH = 1600/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_HEIGHT = 900/);
  assert.match(pcStyles, /width: 1600px !important/);
  assert.match(pcStyles, /height: 900px !important/);
  assert.match(pcStyles, /transform: scale\(var\(--panem-pc-scale, 1\)\)/);
  assert.match(pcStyles, /"masthead masthead masthead"/);
  assert.match(pcStyles, /"side display expansion"/);
  assert.match(pcStyles, /"controls controls controls"/);
  assert.ok(pcStyles.includes("grid-template-columns: repeat(2, minmax(0, 1fr)) !important"));
  assert.ok(pcStyles.includes("grid-template-rows: repeat(4, minmax(0, 1fr)) !important"));
  assert.match(pcStyles, /panem-sponsor-hardware-grid/);
  assert.match(pcStyles, /panem-mentor-expansion-modules/);
  assert.doesNotMatch(pcStyles, /clamp\([^)]*(?:vw|vh)/);
  assert.doesNotMatch(pcStyles, /@media/);
});

test("la réduction du PC conserve les proportions du châssis et de chaque périphérique", () => {
  assert.equal(getPanemPcScale(800, 450), 0.45);
  assert.equal(getPanemPcScale(1366, 768), (768 * 0.9) / 900);
  assert.equal(getPanemPcScale(1920, 1080), 0.96);
  assert.equal(getPanemPcScale(3840, 2160), 1.25);
  assert.equal(getPanemPcScale(320, 900), (320 * 0.96) / 1600);
  assert.equal(getPanemPcScale(0, 900), 1);
});
