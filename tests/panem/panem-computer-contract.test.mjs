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

test("le PC utilise toute la zone de viewport disponible sans dépasser les écrans", () => {
  for (const token of [
    "ResizeObserver",
    "document.documentElement",
    "window.innerWidth",
    "window.innerHeight",
    "window.visualViewport",
    "orientationchange",
    "getPanemPcScale(width, height)",
    "--panem-pc-scale"
  ]) assert.ok(pcGame.includes(token), "Mesure viewport manquante : " + token);

  assert.ok(pcLayout.includes("PANEM_PC_DESIGN_WIDTH = 1600"));
  assert.ok(pcLayout.includes("PANEM_PC_DESIGN_HEIGHT = 900"));
  assert.ok(pcStyles.includes("position: fixed"));
  assert.ok(pcStyles.includes("inset: 0"));
  assert.ok(pcStyles.includes("width: 100vw"));
  assert.ok(pcStyles.includes("height: 100dvh"));
  assert.ok(pcStyles.includes("width: 1600px !important"));
  assert.ok(pcStyles.includes("height: 900px !important"));
  assert.ok(pcStyles.includes("transform: scale(var(--panem-pc-scale, 1))"));
  assert.ok(pcStyles.includes("transform: scale(var(--panem-pc-scale, 1))"));
  assert.ok(pcStyles.includes('"masthead masthead masthead"'));
  assert.ok(pcStyles.includes('"side display expansion"'));
  assert.ok(pcStyles.includes('"controls controls controls"'));
  assert.ok(pcStyles.includes("grid-template-columns: repeat(2, minmax(0, 1fr)) !important"));
  assert.ok(pcStyles.includes("grid-template-rows: repeat(4, minmax(0, 1fr)) !important"));
  assert.ok(pcStyles.includes("panem-sponsor-hardware-grid"));
  assert.ok(pcStyles.includes("panem-mentor-expansion-modules"));
  assert.ok(!pcStyles.includes("@media"));
});

test("l'échelle uniforme garantit une marge sur des écrans de tailles et de formats différents", () => {
  const viewports = [
    [320, 900],
    [800, 450],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1920, 1080],
    [2560, 1440],
    [3840, 2160]
  ];

  for (const [width, height] of viewports) {
    const scale = getPanemPcScale(width, height);
    assert.ok(scale > 0 && scale <= 1.25, "Échelle invalide pour " + width + "×" + height);
    assert.ok(1600 * scale <= width * 0.96 + 0.001, "Débordement horizontal pour " + width + "×" + height);
    assert.ok(900 * scale <= height * 0.90 + 0.001, "Débordement vertical pour " + width + "×" + height);
  }
});

test("les rapports restent uniformes et les dimensions invalides sont gérées", () => {
  assert.equal(getPanemPcScale(800, 450), 0.45);
  assert.equal(getPanemPcScale(1366, 768), (768 * 0.9) / 900);
  assert.equal(getPanemPcScale(1920, 1080), 1.08);
  assert.equal(getPanemPcScale(3840, 2160), 1.25);
  assert.equal(getPanemPcScale(320, 900), (320 * 0.96) / 1600);
  assert.equal(getPanemPcScale(0, 900), 1);
});
