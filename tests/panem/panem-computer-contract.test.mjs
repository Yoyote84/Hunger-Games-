import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getPanemPcScale } from "../../components/platform/pc/pc-layout.ts";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const computer = readFileSync(new URL("../../components/panem/usePanemComputer.ts", import.meta.url), "utf8");
const pcGame = readFileSync(new URL("../../components/platform/pc/Game.tsx", import.meta.url), "utf8");
const pcLayout = readFileSync(new URL("../../components/platform/pc/pc-layout.ts", import.meta.url), "utf8");
const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");
const osDesktop = readFileSync(new URL("../../components/panem/os/OsDesktop.tsx", import.meta.url), "utf8");
const osRegistry = readFileSync(new URL("../../components/panem/os/apps/registry.ts", import.meta.url), "utf8");
const osWindow = readFileSync(new URL("../../components/panem/os/OsWindow.tsx", import.meta.url), "utf8");
const osStyles = readFileSync(new URL("../../components/panem/os/os.module.css", import.meta.url), "utf8");
const osBridgeTypes = readFileSync(new URL("../../components/panem/os/types.ts", import.meta.url), "utf8");
const osTerminalApp = readFileSync(new URL("../../components/panem/os/apps/Terminal.tsx", import.meta.url), "utf8");
const osExplorerApp = readFileSync(new URL("../../components/panem/os/apps/Explorer.tsx", import.meta.url), "utf8");
const osMediaApp = readFileSync(new URL("../../components/panem/os/apps/Media.tsx", import.meta.url), "utf8");
const osArchivesApp = readFileSync(new URL("../../components/panem/os/apps/Archives.tsx", import.meta.url), "utf8");
const osGameApp = readFileSync(new URL("../../components/panem/os/apps/Game.tsx", import.meta.url), "utf8");
const osEngine = readFileSync(new URL("../../components/panem/os/OsEngine.ts", import.meta.url), "utf8");
const osWallpaper = readFileSync(new URL("../../components/panem/os/OsWallpaper.tsx", import.meta.url), "utf8");
const osSettings = readFileSync(new URL("../../components/panem/os/apps/Settings.tsx", import.meta.url), "utf8");
const osStartMenu = readFileSync(new URL("../../components/panem/os/OsStartMenu.tsx", import.meta.url), "utf8");
const osTaskbar = readFileSync(new URL("../../components/panem/os/OsTaskbar.tsx", import.meta.url), "utf8");
const fileCatalog = readFileSync(new URL("../../docs/architecture/FILE_CATALOG.md", import.meta.url), "utf8");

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

test("le nouveau style PANEM OS reste déclaré dans le catalogue du dépôt", () => {
  assert.match(fileCatalog, /\`components\/panem\/os\/os\.module\.css\`/);
});

test("les fenêtres PANEM OS donnent une hauteur mesurable au canvas Pixi", () => {
  assert.match(osDesktop, /import styles from "\.\/os\.module\.css"/);
  assert.match(osDesktop, /className=.*styles\.root/);
  assert.match(osWindow, /display: win\.minimized \? "none" : "flex"/);
  assert.match(osWindow, /zIndex: win\.zIndex/);
  assert.ok(osDesktop.includes("os-desktop-icons"));
  assert.ok(osDesktop.includes("OsIcon"));
  assert.match(osWindow, /flexDirection: "column"/);
  assert.match(osWindow, /maxHeight: "calc\(100% - 46px\)"/);
  assert.ok(osStyles.includes(".os-window-content"));
  assert.ok(osStyles.includes(".os-game-container"));
  assert.ok(osStyles.includes("display: flex;"));
  assert.ok(osStyles.includes("flex: 1 1 0;"));
  assert.ok(osStyles.includes("min-height: 0;"));
  assert.ok(osStyles.includes("grid-template-columns: repeat(auto-fill, 64px)"));
});

test("PANEM OS reste un système dédié et le jeu occupe directement le bureau", () => {
  assert.equal(osRegistry.includes('id: "game"'), false);
  const desktopStart = osDesktop.indexOf("const desktopApps = [");
  const desktopEnd = osDesktop.indexOf("\n  ];", desktopStart);
  assert.ok(desktopStart >= 0 && desktopEnd > desktopStart, "la liste des applications du bureau doit exister");
  const desktopApps = osDesktop.slice(desktopStart, desktopEnd);
  assert.equal(desktopApps.includes('id: "game"'), false);
  assert.equal(desktopApps.includes("HUNGER GAMES"), false);
  assert.ok(osDesktop.includes("<OsGameWorkspace bridge={bridge} />"));
  assert.ok(osGameWorkspace.includes("data-os-native-module"));
});

test("le workspace de jeu natif conserve toutes les commandes réelles du moteur", () => {
  assert.match(osBridgeTypes, /onAdvance: \(\) => void/);
  assert.match(osBridgeTypes, /onCreateTribute: \(district: number\) => void/);
  assert.match(osBridgeTypes, /onMentorInventoryAction:/);
  assert.ok(osDesktop.includes('import { OsGameWorkspace } from "./OsGameWorkspace";'));
  assert.ok(osDesktop.includes("<OsGameWorkspace bridge={bridge} />"));
  assert.ok(osGameWorkspace.includes('data-os-native-module="game"'));
  assert.ok(osGameWorkspace.includes("<PanemPixiWorkspace"));
  assert.ok(osGameWorkspace.includes("overlay={bridge.overlay}"));
  assert.ok(app.includes("overlay: gameMonitorOverlay"));
  const forwardedCommands = [
    "selectedDistrict={bridge.selectedDistrict}",
    "paused={bridge.paused}",
    "canControlMentorInventory={bridge.canControlMentorInventory}",
    "onMentorInventoryAction={bridge.onMentorInventoryAction}",
    "onCreateTribute={bridge.onCreateTribute}",
    "onEditTribute={bridge.onEditTribute}",
    "onAdvance={bridge.onAdvance}",
    "onTogglePause={bridge.onTogglePause}",
    "onResetCreative={bridge.onResetCreative}",
    "onToggleAutomatic={bridge.onToggleAutomatic}",
    "onCycleEventInterval={bridge.onCycleEventInterval}",
    "onToggleWeather={bridge.onToggleWeather}"
  ];
  for (const command of forwardedCommands) {
    assert.ok(osGameWorkspace.includes(command), "commande moteur absente : " + command);
  }
  assert.doesNotMatch(osGameWorkspace, /on(?:MentorInventoryAction|SelectDistrict|CreateTribute|AddCreativeTribute|EditTribute|Advance|TogglePause|ResetCreative|ToggleAutomatic|CycleEventInterval|ToggleWeather)=\{\([^)]*\) => \{\}\}/);
});

test("le PC utilise un scale séparé X et Y pour remplir le viewport", () => {
  assert.match(pcGame, /ResizeObserver/);
  assert.match(pcGame, /getPanemPcScale\(width, height\)/);
  // Vérifie que les variables --panem-pc-scale-x et --panem-pc-scale-y sont utilisées
  assert.match(pcGame, /--panem-pc-scale-x/);
  assert.match(pcGame, /--panem-pc-scale-y/);
  // L'ancienne variable unique --panem-pc-scale n'est plus utilisée
  assert.doesNotMatch(pcGame, /["\']--panem-pc-scale["\']:\s*scale/);
  // Pas d'ancien scale uniforme scale()
  assert.doesNotMatch(pcGame, /scale\(var\(--panem-pc-scale, 1\)\)/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_WIDTH = 1600/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_HEIGHT = 900/);
  assert.match(pcLayout, /Math\.min\([\s\S]*PANEM_PC_MAX_SCALE[\s\S]*width \/ PANEM_PC_DESIGN_WIDTH[\s\S]*height \/ PANEM_PC_DESIGN_HEIGHT/);
  assert.match(pcStyles, /width: 1600px !important/);
  assert.match(pcStyles, /height: 900px !important/);
  // Ancienne approche centrée avec translate supprimée
  assert.doesNotMatch(pcStyles, /transform: translate\(-50%, -50%\) scale\(var\(--panem-pc-scale, 1\)\)/);
  // Nouvelles règles de transform avec scaleX/scaleY séparés
  assert.match(pcStyles, /transform: scaleX\(var\(--panem-pc-scale-x\)\) scaleY\(var\(--panem-pc-scale-y\)\)/);
  assert.match(pcStyles, /transform-origin: top left/);
  // Ancienne approche centrée avec scale uniforme interdite
  assert.doesNotMatch(pcStyles, /transform: translate\(-50%, -50%\) scale\(var\(--panem-pc-scale, 1\)\)/);
  // Nouvelles règles utilisant scaleX/scaleY séparés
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

test("le châssis est aligné en coin supérieur gauche du viewport PC", () => {
  assert.match(pcStyles, /\.scope\s*\{[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /height:\s*100dvh/);
  assert.match(pcStyles, /\.hg-edition--pc[\s\S]*?position:\s*relative/);
  assert.match(pcStyles, /\.hg-edition--pc[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /left:\s*0/);
  assert.match(pcStyles, /top:\s*0/);
  // Ancienne approche translate(-50%, -50%) supprimée
  assert.doesNotMatch(pcStyles, /translate\(-50%, -50%\)/);
  // Nouvelle origine en coin supérieur gauche
  assert.match(pcStyles, /transform-origin: top left/);
});

test("le facteur d'échelle remplit le viewport sur toutes les résolutions", () => {
  // Canvas 16:9, scaleX et scaleY séparés pour remplir exactement le viewport.
  // Pas de proportion fixe imposée : le chassis s'étend pour remplir l'écran.
  assert.deepEqual(getPanemPcScale(800, 450), { sx: 0.5, sy: 0.5 });
  assert.deepEqual(getPanemPcScale(1366, 768), { sx: 1366 / 1600, sy: 768 / 900 });
  assert.deepEqual(getPanemPcScale(1920, 1080), { sx: 1.2, sy: 1.2 });
  assert.deepEqual(getPanemPcScale(3840, 2160), { sx: 1.5, sy: 1.5 });
  assert.deepEqual(getPanemPcScale(320, 900), { sx: 0.2, sy: 1 });
  assert.deepEqual(getPanemPcScale(0, 900), { sx: 1, sy: 1 });

  // Chromebook typique 1366x768 : scale remplit tout l'écran.
  const chromebookScale = getPanemPcScale(1366, 768);
  assert.ok(chromebookScale.sx > 0 && chromebookScale.sx <= 1.5);
  assert.ok(chromebookScale.sy > 0 && chromebookScale.sy <= 1.5);

  // Android paysage typique 1920x1080 : scale adapte pour remplir l'écran.
  const androidScale = getPanemPcScale(1920, 1080);
  assert.ok(androidScale.sx > 0 && androidScale.sx <= 1.5);
  assert.ok(androidScale.sy > 0 && androidScale.sy <= 1.5);

  // Le scale ne depasse jamais le maximum.
  assert.deepEqual(getPanemPcScale(9999, 9999), { sx: 1.5, sy: 1.5 });

  // Sur un écran 21:9 ultra large, sx et sy diffèrent pour remplir exactement.
  const wide = getPanemPcScale(2560, 1080);
  assert.ok(wide.sx !== wide.sy, "sur un écran 21:9, sx et sy doivent différer pour remplir");

  // Sur un écran portrait (Android vertical), sx et sy diffèrent aussi.
  const portrait = getPanemPcScale(1080, 1920);
  assert.ok(portrait.sx !== portrait.sy, "sur un écran portrait, sx et sy doivent différer pour remplir");

  // Sur un écran 16:9, sx et sy sont égaux (pas d'étirement).
  const sixteenNine = getPanemPcScale(1920, 1080);
  assert.equal(sixteenNine.sx, sixteenNine.sy);
});

test("le calcul d'échelle utilise le conteneur réel comme référence", () => {
  assert.match(pcGame, /stage\.clientWidth\s*\|\|\s*stageRect\.width/);
  assert.match(pcGame, /stage\.clientHeight\s*\|\|\s*stageRect\.height/);
  // Ancienne approche Math.max(...) sur des tableaux supprimée
  assert.doesNotMatch(pcGame, /Math\.max\(\[availableWidths\]/);
  assert.doesNotMatch(pcGame, /Math\.max\(\[availableHeights\]/);
  // Nouvelle approche : Math.max avec spread operator
  assert.match(pcGame, /Math\.max\(...availableWidths\)/);
  assert.match(pcGame, /Math\.max\(...availableHeights\)/);
});

const PANEM_WIDTH = 1600;
const PANEM_HEIGHT = 900;

test("PANEM OS retrouve son bureau 1980s d'origine et ses thèmes historiques", () => {
  assert.match(osBridgeTypes, /"phosphor-green" \| "amber" \| "cyan" \| "orange"/);
  assert.match(osEngine, /theme:\s*"phosphor-green"/);
  for (const theme of ["phosphor-green", "amber", "cyan", "orange"]) {
    assert.ok(osStartMenu.includes('id: "' + theme + '"'), "thème absent du menu : " + theme);
    assert.ok(osSettings.includes('id: "' + theme + '"'), "thème absent des paramètres : " + theme);
  }
  assert.match(osStartMenu, /SYSTÈME EXPÉRIMENTAL v1\.0/);
});

test("le bureau classique conserve les icônes et l'application Hunger Games fenêtrée", () => {
  assert.ok(osDesktop.includes("os-desktop-icons"));
  assert.ok(osDesktop.includes("state.desktopIcons.map"));
  assert.ok(osDesktop.includes("<OsIcon"));
  assert.match(osDesktop, /id: "game", label: "HUNGER GAMES"/);
  assert.ok(osRegistry.includes('id: "game"'));
  assert.ok(osRegistry.includes("component: Game"));
  assert.ok(osDesktop.includes("OsWindowComponent"));
  assert.doesNotMatch(osDesktop, /OsGameWorkspace|os-native-workspace/);
});

test("l'application de jeu fenêtrée transmet les commandes réelles du moteur", () => {
  assert.match(osBridgeTypes, /onAdvance: \(\) => void/);
  assert.match(osBridgeTypes, /onCreateTribute: \(district: number\) => void/);
  assert.match(osBridgeTypes, /onMentorInventoryAction:/);
  const forwardedCommands = [
    "selectedDistrict={bridge.selectedDistrict}",
    "paused={bridge.paused}",
    "canControlMentorInventory={bridge.canControlMentorInventory}",
    "onMentorInventoryAction={bridge.onMentorInventoryAction}",
    "onCreateTribute={bridge.onCreateTribute}",
    "onEditTribute={bridge.onEditTribute}",
    "onAdvance={bridge.onAdvance}",
    "onTogglePause={bridge.onTogglePause}",
    "onResetCreative={bridge.onResetCreative}",
    "onToggleAutomatic={bridge.onToggleAutomatic}",
    "onCycleEventInterval={bridge.onCycleEventInterval}",
    "onToggleWeather={bridge.onToggleWeather}"
  ];
  for (const command of forwardedCommands) {
    assert.ok(osGameApp.includes(command), "commande moteur absente : " + command);
  }
  assert.doesNotMatch(osGameApp, /on(?:MentorInventoryAction|SelectDistrict|CreateTribute|AddCreativeTribute|EditTribute|Advance|TogglePause|ResetCreative|ToggleAutomatic|CycleEventInterval|ToggleWeather)=\{\([^)]*\) => \{\}\}/);
  assert.doesNotMatch(osGameApp, /Application jeu · PANEM OS/);
});

test("le fond et les fenêtres retrouvent le langage visuel 1980s initial", () => {
  assert.match(osWallpaper, /Grille tridimensionnelle en fil de fer/);
  assert.match(osWallpaper, /starCount = 60/);
  assert.match(osTaskbar, /DÉMARRER/);
  assert.match(osStyles, /\.os-game-app/);
  assert.match(osStyles, /\.os-game-container/);
  assert.doesNotMatch(osDesktop, /CAPITOLE DE PANEM · ADMINISTRATION CENTRALE/);
});

test("les sous-applications gardent leurs panneaux et contrôles historiques", () => {
  assert.match(osStyles, /\.os-terminal-screen/);
  assert.match(osStyles, /\.os-explorer-toolbar/);
  assert.match(osStyles, /\.os-archives-header/);
  assert.match(osStyles, /\.os-media-controls/);
  assert.match(osStyles, /\.os-window-content/);
  assert.match(osStyles, /border-radius: 0/);
});
