import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getPanemPcScale } from "../../components/platform/pc/pc-layout.ts";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const computer = readFileSync(new URL("../../components/panem/usePanemComputer.ts", import.meta.url), "utf8");
const pcGame = readFileSync(new URL("../../components/platform/pc/Game.tsx", import.meta.url), "utf8");
const pcLayout = readFileSync(new URL("../../components/platform/pc/pc-layout.ts", import.meta.url), "utf8");
const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");

test("l'orchestration principale delegue l'environnement a Panem OS", () => {
  // L'alimentation et l'intro sont deleguees au hook usePanemComputer.
  assert.match(app, /import usePanemComputer from "@\/components\/panem\/usePanemComputer"/);
  // L'environnement OS est rendue via PanemOsDesktop.
  assert.match(app, /import \{ PanemOsDesktop \} from "@\/components\/panem\/os\/PanemOsDesktop"/);
  assert.match(app, /PanemOsDesktop/);
  // Le pont GameBridge relie le moteur de jeu aux applications Panem OS.
  assert.match(app, /import type \{ GameBridge \} from "@\/components\/panem\/os\/types"/);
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
  assert.match(pcStyles, /transform: translate\(-50%,\s*-50%\)\s*scale\(var\(--panem-pc-scale, 1\)\)/);
  assert.match(pcStyles, /transform-origin: center center/);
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

test("le scope centre le PC horizontalement et verticalement dans le viewport", () => {
  // Le conteneur racine prend toute la hauteur du viewport et centre son contenu.
  assert.match(pcStyles, /\.scope\s*\{[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /height:\s*100dvh/);
  assert.doesNotMatch(pcStyles, /\.scope\s*\{[\s\S]*?min-height:\s*100dvh/);
  // L'edition PC est un conteneur de positionnement pour le chassis centre.
  assert.match(pcStyles, /\.scope\s*:\s*global\([\s\S]*?\.hg-edition--pc[\s\S]*?\)\s*\{[\s\S]*?position:\s*relative/);
  assert.match(pcStyles, /\.scope\s*:\s*global\([\s\S]*?\.hg-edition--pc[\s\S]*?\)\s*\{[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /\.scope\s*:\s*global\([\s\S]*?\.hg-edition--pc[\s\S]*?\)\s*\{[\s\S]*?height:\s*100%/);
  // Le chassis est positionne en absolute et centre par translate(-50%,-50%).
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?position:\s*absolute/);
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?left:\s*50%/);
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?top:\s*50%/);
});

test("le chassis conserve son origine de centrage pour le scale sur toutes les resolutions", () => {
  // Le point d'origine du scale est le centre geometrique du chassis.
  assert.match(pcStyles, /transform-origin:\s*center\s*center/);
  // Le scale est uniforme (un seul facteur pour largeur et hauteur).
  assert.match(pcStyles, /scale\(var\(--panem-pc-scale, 1\)\)/);
  // Pas de scale differencie sur X et Y.
  assert.doesNotMatch(pcStyles, /scaleX\(/);
  assert.doesNotMatch(pcStyles, /scaleY\(/);
});

test("le facteur de scale conserve les proportions sur plusieurs resolutions", () => {
  // 16:9 design canvas, scale uniforme pour ne jamais etirer.
  // Marge visible : 96% de la largeur et 90% de la hauteur du viewport sont utilises.
  assert.equal(getPanemPcScale(800, 450), 0.45);
  assert.equal(getPanemPcScale(1366, 768), 768 * 0.9 / 900);
  assert.equal(getPanemPcScale(1920, 1080), 1080 * 0.9 / 900);
  assert.equal(getPanemPcScale(3840, 2160), 1.25);
  assert.equal(getPanemPcScale(320, 900), 320 * 0.96 / 1600);
  assert.equal(getPanemPcScale(0, 900), 1);
  // Chromebook typique 1366x768 : scale <= 1, chassis reduit mais proportionnel avec marge.
  const chromebookScale = getPanemPcScale(1366, 768);
  assert.ok(chromebookScale <= 1 && chromebookScale > 0);
  // Android paysage typique 1920x1080 : scale adapte avec marge visible.
  const androidScale = getPanemPcScale(1920, 1080);
  assert.ok(androidScale > 0 && androidScale <= 1.25);
  // Le scale ne depasse jamais le maximum.
  assert.ok(getPanemPcScale(9999, 9999) === 1.25);
});

test("la réduction du PC conserve les proportions du châssis et de chaque périphérique", () => {
  // Marge visible : 96% de la largeur et 90% de la hauteur du viewport sont utilisés.
  assert.equal(getPanemPcScale(800, 450), 0.45);
  assert.equal(getPanemPcScale(1366, 768), 768 * 0.9 / 900);
  assert.equal(getPanemPcScale(1920, 1080), 1080 * 0.9 / 900);
  assert.equal(getPanemPcScale(3840, 2160), 1.25);
  assert.equal(getPanemPcScale(320, 900), 320 * 0.96 / 1600);
  assert.equal(getPanemPcScale(0, 900), 1);
});
