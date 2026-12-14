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
  assert.match(pcStyles, /transform: scaleX\(var\(--panem-pc-scale-x\)\) scaleY\(var\(--panem-pc-scale-y\)\)/);
  assert.match(pcStyles, /transform-origin: top left/);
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
  // Le chassis est positionne en absolute en haut a gauche et remplit le viewport.
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?position:\s*absolute/);
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?left:\s*0/);
  assert.match(pcStyles, /\.panem-terminal-station[\s\S]*?top:\s*0/);
});

test("le chassis conserve son origine de scale sur toutes les resolutions", () => {
  // Le point d'origine du scale est le coin superieur gauche (remplissage plein ecran).
  assert.match(pcStyles, /transform-origin:\s*top\s*left/);
  // Le scale est applique separément sur X et Y pour remplir exactement le viewport.
  assert.match(pcStyles, /scaleX\(var\(--panem-pc-scale-x\)\)/);
  assert.match(pcStyles, /scaleY\(var\(--panem-pc-scale-y\)\)/);
  // Pas de scale uniforme qui laisserait des marges.
  assert.doesNotMatch(pcStyles, /scale\(var\(--panem-pc-scale, 1\)\)/);
});

test("le facteur de scale occupe tout l'ecran sur toutes les resolutions", () => {
  // Canvas 16:9, scaleX et scaleY separes pour remplir exactement le viewport.
  // Pas de proportion fixe imposee : le chassis s'etend pour remplir l'ecran.
  assert.deepEqual(getPanemPcScale(800, 450), { sx: 0.5, sy: 0.5 });
  assert.deepEqual(getPanemPcScale(1366, 768), { sx: 1366 / 1600, sy: 768 / 900 });
  assert.deepEqual(getPanemPcScale(1920, 1080), { sx: 1.2, sy: 1.2 });
  assert.deepEqual(getPanemPcScale(3840, 2160), { sx: 1.5, sy: 1.5 });
  assert.deepEqual(getPanemPcScale(320, 900), { sx: 0.2, sy: 1 });
  assert.deepEqual(getPanemPcScale(0, 900), { sx: 1, sy: 1 });

  // Chromebook typique 1366x768 : chassis remplit tout l'ecran.
  const chromebookScale = getPanemPcScale(1366, 768);
  assert.ok(chromebookScale.sx <= 1 && chromebookScale.sx > 0);
  assert.ok(chromebookScale.sy <= 1 && chromebookScale.sy > 0);

  // Android paysage typique 1920x1080 : scale adapte pour remplir l'ecran.
  const androidScale = getPanemPcScale(1920, 1080);
  assert.ok(androidScale.sx > 0 && androidScale.sx <= 1.5);
  assert.ok(androidScale.sy > 0 && androidScale.sy <= 1.5);

  // Le scale ne depasse jamais le maximum.
  assert.deepEqual(getPanemPcScale(9999, 9999), { sx: 1.5, sy: 1.5 });
});

test("le chassis remplit le viewport sans proportion fixe imposee", () => {
  // Sur un ecran non 16:9 (ex: 21:9), sx et sy diffèrent pour remplir exactement.
  const wide = getPanemPcScale(2560, 1080);
  assert.ok(wide.sx !== wide.sy, "sur un ecran 21:9, sx et sy doivent différer pour remplir");

  // Sur un ecran portrait (Android vertical), sx et sy diffèrent aussi.
  const portrait = getPanemPcScale(1080, 1920);
  assert.ok(portrait.sx !== portrait.sy, "sur un ecran portrait, sx et sy doivent différer pour remplir");
});
