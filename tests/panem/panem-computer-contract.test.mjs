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
const osWindow = readFileSync(new URL("../../components/panem/os/OsWindow.tsx", import.meta.url), "utf8");
const osGame = readFileSync(new URL("../../components/panem/os/apps/Game.tsx", import.meta.url), "utf8");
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
  assert.match(osWindow, /flexDirection: "column"/);
  assert.match(osWindow, /maxHeight: "calc\(100% - 46px\)"/);
  assert.ok(osStyles.includes(".os-window-content"));
  assert.ok(osStyles.includes(".os-game-container"));
  assert.ok(osStyles.includes("display: flex;"));
  assert.ok(osStyles.includes("flex: 1 1 0;"));
  assert.ok(osStyles.includes("min-height: 0;"));
  assert.ok(osStyles.includes("grid-template-columns: repeat(auto-fill, 64px)"));
});

test("l'application Hunger Games dans PANEM OS utilise les commandes réelles du moteur", () => {
  assert.match(osBridgeTypes, /onAdvance: \(\) => void/);
  assert.match(osBridgeTypes, /onCreateTribute: \(district: number\) => void/);
  assert.match(osBridgeTypes, /onMentorInventoryAction:/);
  assert.match(osGame, /selectedDistrict=\{bridge\.selectedDistrict\}/);
  assert.match(osGame, /paused=\{bridge\.paused\}/);
  assert.match(osGame, /canControlMentorInventory=\{bridge\.canControlMentorInventory\}/);
  assert.match(osGame, /onMentorInventoryAction=\{bridge\.onMentorInventoryAction\}/);
  assert.match(osGame, /onCreateTribute=\{bridge\.onCreateTribute\}/);
  assert.match(osGame, /onEditTribute=\{bridge\.onEditTribute\}/);
  assert.match(osGame, /onAdvance=\{bridge\.onAdvance\}/);
  assert.match(osGame, /onTogglePause=\{bridge\.onTogglePause\}/);
  assert.doesNotMatch(osGame, /on(?:MentorInventoryAction|SelectDistrict|CreateTribute|AddCreativeTribute|EditTribute|Advance|TogglePause|ResetCreative|ToggleAutomatic|CycleEventInterval|ToggleWeather)=\{\([^)]*\) => \{\}\}/);
});

test("le PC conserve un châssis 16:9 avec une échelle unique", () => {
  assert.match(pcGame, /ResizeObserver/);
  assert.match(pcGame, /getPanemPcScale\(width, height\)/);
  assert.match(pcGame, /["\']--panem-pc-scale["\']:\s*scale/);
  assert.doesNotMatch(pcGame, /panem-pc-scale-[xy]|scale\.(sx|sy)/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_WIDTH = 1600/);
  assert.match(pcLayout, /PANEM_PC_DESIGN_HEIGHT = 900/);
  assert.match(pcLayout, /Math\.min\([\s\S]*PANEM_PC_MAX_SCALE[\s\S]*width \/ PANEM_PC_DESIGN_WIDTH[\s\S]*height \/ PANEM_PC_DESIGN_HEIGHT/);
  assert.match(pcStyles, /width: 1600px !important/);
  assert.match(pcStyles, /height: 900px !important/);
  assert.match(pcStyles, /transform: translate\(-50%, -50%\) scale\(var\(--panem-pc-scale, 1\)\)/);
  assert.match(pcStyles, /transform-origin: center center/);
  assert.doesNotMatch(pcStyles, /scaleX|scaleY|panem-pc-scale-[xy]/);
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

test("le châssis est centré géométriquement dans le viewport PC", () => {
  assert.match(pcStyles, /\.scope\s*\{[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /height:\s*100dvh/);
  assert.match(pcStyles, /\.hg-edition--pc[\s\S]*?position:\s*relative/);
  assert.match(pcStyles, /\.hg-edition--pc[\s\S]*?place-items:\s*center/);
  assert.match(pcStyles, /left:\s*50%/);
  assert.match(pcStyles, /top:\s*50%/);
  assert.match(pcStyles, /translate\(-50%, -50%\)/);
  assert.match(pcStyles, /transform-origin:\s*center\s+center/);
});

test("le facteur uniforme adapte plusieurs formats sans déformer le châssis", () => {
  assert.equal(getPanemPcScale(800, 450), 0.5);
  assert.equal(getPanemPcScale(1366, 768), Math.min(1366 / 1600, 768 / 900));
  assert.equal(getPanemPcScale(1920, 1080), 1.2);
  assert.equal(getPanemPcScale(3840, 2160), 1.5);
  assert.equal(getPanemPcScale(320, 900), 0.2);
  assert.equal(getPanemPcScale(0, 900), 1);
  assert.equal(getPanemPcScale(Number.NaN, 900), 1);

  // Écran ultralarge : le châssis garde son ratio et laisse des marges latérales.
  const wideScale = getPanemPcScale(2560, 1080);
  assert.equal(wideScale, 1.2);
  assert.equal(PANEM_WIDTH * wideScale, 1920);
  assert.equal(PANEM_HEIGHT * wideScale, 1080);

  // Portrait : on réduit selon la largeur disponible sans écraser la hauteur.
  const portraitScale = getPanemPcScale(1080, 1920);
  assert.equal(portraitScale, 1080 / 1600);
  assert.equal(PANEM_WIDTH * portraitScale, 1080);
  assert.equal(PANEM_HEIGHT * portraitScale, 607.5);
});

test("le calcul d'échelle utilise le conteneur réel comme référence", () => {
  assert.match(pcGame, /stage\.clientWidth\s*\|\|\s*stageRect\.width/);
  assert.match(pcGame, /stage\.clientHeight\s*\|\|\s*stageRect\.height/);
  assert.doesNotMatch(pcGame, /Math\.max\(\.\.\.availableWidths\)/);
  assert.doesNotMatch(pcGame, /Math\.max\(\.\.\.availableHeights\)/);
});

const PANEM_WIDTH = 1600;
const PANEM_HEIGHT = 900;

test("PANEM OS adopte la charte du Capitole par défaut sans supprimer les thèmes historiques", () => {
  assert.match(osBridgeTypes, /"capitol"/);
  assert.match(osBridgeTypes, /capitol:\s*\{/);
  assert.match(osEngine, /theme:\s*"capitol"/);
  assert.match(osStartMenu, /CAPITOLE · IVOIRE & OR/);
  assert.match(osSettings, /OS_PALETTES\[state\.theme\]/);
  assert.match(osSettings, /CAPITOLE · IVOIRE & OR/);
  assert.match(osSettings, /VERT PHOSPHORE CRT/);
  assert.match(osSettings, /AMBRE MONOCHROME/);
});

test("l’identité du Capitole est confinée au bureau PANEM OS", () => {
  assert.match(osDesktop, /data-os-theme=\{state\.theme\}/);
  assert.match(osDesktop, /CAPITOLE DE PANEM · ADMINISTRATION CENTRALE/);
  assert.match(osDesktop, /DIRECTION DES JEUX/);
  assert.match(osStyles, /\.os-command-header/);
  assert.match(osStyles, /--capitol-gold/);
  assert.match(osStyles, /@media \(max-width: 560px\)/);
  assert.match(osStyles, /prefers-reduced-motion/);
});

test("le fond PANEM OS utilise un cadran orbital discret au lieu de la grille synthwave", () => {
  assert.match(osWallpaper, /ctx\.arc\(0, 0, radius/);
  assert.match(osWallpaper, /prefers-reduced-motion/);
  assert.match(osWallpaper, /pointerEvents: "none"/);
  assert.doesNotMatch(osWallpaper, /Grille tridimensionnelle en fil de fer/);
});

test("la barre des tâches garde un libellé lisible pour la palette du Capitole", () => {
  assert.match(osTaskbar, /themeLabel/);
  assert.match(osTaskbar, /CAPITOLE/);
});

test("toutes les applications PANEM OS lisent la palette centrale du Capitole", () => {
  for (const app of [osTerminalApp, osExplorerApp, osMediaApp, osArchivesApp, osGameApp]) {
    assert.match(app, /OS_PALETTES\[state\.theme\]/);
    assert.doesNotMatch(app, /themes\[state\.theme\]\s*\?\?\s*themes\["phosphor-green"\]/);
  }
  assert.match(osTerminalApp, /"capitol",\s*"phosphor-green"/);
  assert.match(osTerminalApp, /TERMINAL ADMINISTRATIF/);
  assert.match(osTerminalApp, /palette\.border/);
  assert.match(osExplorerApp, /palette\.border/);
  assert.match(osMediaApp, /palette\.border/);
  assert.match(osArchivesApp, /palette\.border/);
  assert.match(osGameApp, /palette\.border/);
});

test("les sous-applications gardent leur apparence dans le langage du Capitole", () => {
  assert.match(osStyles, /\.os-terminal-screen/);
  assert.match(osStyles, /\.os-explorer-toolbar/);
  assert.match(osStyles, /\.os-archives-header/);
  assert.match(osStyles, /\.os-media-controls/);
  assert.match(osStyles, /\.os-game-header/);
  assert.match(osStyles, /border-radius: 0 !important/);
});
