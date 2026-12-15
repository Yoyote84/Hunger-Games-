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
const osStartMenu = readFileSync(new URL("../../components/panem/os/OsStartMenu.tsx", import.meta.url), "utf8");
const osRegistry = readFileSync(new URL("../../components/panem/os/apps/registry.ts", import.meta.url), "utf8");
const osWindow = readFileSync(new URL("../../components/panem/os/OsWindow.tsx", import.meta.url), "utf8");
const osStyles = readFileSync(new URL("../../components/panem/os/os.module.css", import.meta.url), "utf8");
const osBridgeTypes = readFileSync(new URL("../../components/panem/os/types.ts", import.meta.url), "utf8");
const osTerminalApp = readFileSync(new URL("../../components/panem/os/apps/Terminal.tsx", import.meta.url), "utf8");
const osExplorerApp = readFileSync(new URL("../../components/panem/os/apps/Explorer.tsx", import.meta.url), "utf8");
const osMediaApp = readFileSync(new URL("../../components/panem/os/apps/Media.tsx", import.meta.url), "utf8");
const osArchivesApp = readFileSync(new URL("../../components/panem/os/apps/Archives.tsx", import.meta.url), "utf8");
const osGameWorkspace = readFileSync(new URL("../../components/panem/os/OsGameWorkspace.tsx", import.meta.url), "utf8");
const commandCenter = readFileSync(new URL("../../components/panem/os/PanemCommandCenter.tsx", import.meta.url), "utf8");
const mentorDesk = readFileSync(new URL("../../components/panem/os/PanemMentorDesk.tsx", import.meta.url), "utf8");
const mentorMonitor = readFileSync(new URL("../../components/panem/PanemGameMonitor.tsx", import.meta.url), "utf8");
const arenaControlRoom = readFileSync(new URL("../../components/panem/os/PanemArenaControlRoom.tsx", import.meta.url), "utf8");
const navigation = readFileSync(new URL("../../components/navigation/usePanemNavigation.ts", import.meta.url), "utf8");
const arenaAtlas = readFileSync(new URL("../../components/panem/os/PanemArenaAtlas.tsx", import.meta.url), "utf8");
const sponsorOffice = readFileSync(new URL("../../components/panem/os/PanemSponsorOffice.tsx", import.meta.url), "utf8");
const archiveOffice = readFileSync(new URL("../../components/panem/os/PanemArchiveOffice.tsx", import.meta.url), "utf8");
const creativeWorkshop = readFileSync(new URL("../../components/panem/os/PanemCreativeWorkshop.tsx", import.meta.url), "utf8");
const districtAtlas = readFileSync(new URL("../../components/panem/os/PanemDistrictAtlas.tsx", import.meta.url), "utf8");
const memorialOffice = readFileSync(new URL("../../components/panem/os/PanemMemorialOffice.tsx", import.meta.url), "utf8");
const rulesLibrary = readFileSync(new URL("../../components/panem/os/PanemRulesLibrary.tsx", import.meta.url), "utf8");
const systemAdministration = readFileSync(new URL("../../components/panem/os/PanemSystemAdministration.tsx", import.meta.url), "utf8");
const mentorNetwork = readFileSync(new URL("../../components/panem/os/PanemMentorNetwork.tsx", import.meta.url), "utf8");
const arenaPreparation = readFileSync(new URL("../../components/panem/os/PanemArenaPreparation.tsx", import.meta.url), "utf8");
const tributeDossierEditor = readFileSync(new URL("../../components/panem/TributeDossierEditor.tsx", import.meta.url), "utf8");
const arenaLaunchTerminal = readFileSync(new URL("../../components/panem/ArenaLaunchTerminal.tsx", import.meta.url), "utf8");
const editionOffice = readFileSync(new URL("../../components/panem/os/PanemEditionOffice.tsx", import.meta.url), "utf8");
const districtAdministration = readFileSync(new URL("../../components/panem/os/PanemDistrictAdministration.tsx", import.meta.url), "utf8");
const tributeRegistry = readFileSync(new URL("../../components/panem/os/PanemTributeRegistry.tsx", import.meta.url), "utf8");
const osVisuals = readFileSync(new URL("../../components/panem/os/PanemOsVisuals.tsx", import.meta.url), "utf8");
const pixiWorkspaceScene = readFileSync(new URL("../../components/pixi/scenes/PixiWorkspaceScene.tsx", import.meta.url), "utf8");
const pixiMobileScene = readFileSync(new URL("../../components/pixi/scenes/PixiMobileWorkspaceScene.tsx", import.meta.url), "utf8");
const pixiSharedControls = readFileSync(new URL("../../components/pixi/scenes/PixiWorkspaceShared.tsx", import.meta.url), "utf8");
const appLayout = readFileSync(new URL("../../app/layout.tsx", import.meta.url), "utf8");
const appManifest = readFileSync(new URL("../../app/manifest.ts", import.meta.url), "utf8");
const osEngine = readFileSync(new URL("../../components/panem/os/OsEngine.ts", import.meta.url), "utf8");
const osWallpaper = readFileSync(new URL("../../components/panem/os/OsWallpaper.tsx", import.meta.url), "utf8");
const osSettings = readFileSync(new URL("../../components/panem/os/apps/Settings.tsx", import.meta.url), "utf8");

const osTaskbar = readFileSync(new URL("../../components/panem/os/OsTaskbar.tsx", import.meta.url), "utf8");
const fileCatalog = readFileSync(new URL("../../docs/architecture/FILE_CATALOG.md", import.meta.url), "utf8");

test("l'orchestration principale delegue l'environnement a Panem OS", () => {
  // L'alimentation et l'intro sont deleguees au hook usePanemComputer.
  assert.match(app, /import usePanemComputer from "@\/components\/panem\/usePanemComputer"/);
  // L'environnement OS est rendue via PanemOsDesktop.
  assert.match(app, /import \{ PanemOsDesktop \} from "@\/components\/panem\/os\/PanemOsDesktop"/);
  assert.match(app, /PanemOsDesktop/);
  // Le pont GameBridge relie le moteur de jeu aux applications Panem OS.
    assert.ok(app.includes('import type { GameBridge, MentorMonitorView, SponsorOfficeControl } from "@/components/panem/os/types"'));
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
  assert.ok(osDesktop.includes('className="os-native-workspace"'));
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

test("PANEM OS est l'interface complète des Jeux, sans programme séparé à ouvrir", () => {
  assert.ok(osDesktop.includes("SYSTÈME CENTRAL D’ADMINISTRATION DES JEUX"));
  assert.ok(osDesktop.includes('className="os-native-workspace"'));
  assert.ok(osStartMenu.includes("OUTILS INTÉGRÉS"));
  assert.ok(osStartMenu.includes("RÉGLAGES RAPIDES"));
  assert.doesNotMatch(osStartMenu, />APPLICATIONS<\/div>/);

  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "home")') && pixiWorkspaceScene.includes("<PanemCommandCenter"));
  assert.ok(pixiMobileScene.includes('activeTab === "home" &&') && pixiMobileScene.includes("<PanemCommandCenter"));
  assert.match(commandCenter, /CENTRE DE COMMANDEMENT/);
  for (const moduleName of [
    "REGISTRE DES TRIBUTS",
    "ADMINISTRATION DES DISTRICTS",
    "POSTE DU MENTOR",
    "RÉGIE DES ARÈNES",
    "ATLAS DES ARÈNES",
    "RÉSEAU DES MENTORS",
    "ARCHIVES NATIONALES",
    "ATELIER DE CRÉATION",
    "BUREAU DES SPONSORS"
  ]) {
    assert.ok(commandCenter.includes(moduleName), "module natif absent du centre : " + moduleName);
  }
  assert.match(commandCenter, /moduleStart = nav/);
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "dashboard")') && pixiWorkspaceScene.includes("<PanemEditionOffice"));
  assert.ok(pixiWorkspaceScene.includes('activeTab === "simulation" || activeTab === "creative-simulation"') && pixiWorkspaceScene.includes("<PanemArenaControlRoom"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "mentor")') && pixiWorkspaceScene.includes("<PanemMentorDesk"));
  assert.ok(navigation.includes('"mentor"') && navigation.includes('"creative-simulation"'));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "tributes")') && pixiWorkspaceScene.includes("<PanemDistrictAdministration"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "districts")') && pixiWorkspaceScene.includes("<PanemTributeRegistry"));
  assert.match(editionOffice, /onSwitchMode\("solo", "tributes"\)/);
  assert.match(editionOffice, /onSwitchMode\("multijoueur", "multiplayer"\)/);
  assert.match(editionOffice, /onSwitchMode\("solo", "creative"\)/);
  assert.match(districtAdministration, /onCreateTribute\(district\)/);
  assert.match(tributeRegistry, /onEditTribute\(tribute\)/);
  assert.match(osVisuals, /drawPanemOsFrame/);
  assert.match(pixiWorkspaceScene, /PANEM OS  \/  STATION CENTRALE DES JEUX/);
  assert.match(pixiMobileScene, /PANEM OS · STATION CENTRALE/);
  assert.match(appLayout, /title: "PANEM OS — Station des Jeux de Panem"/);
  assert.match(appLayout, /applicationName: "PANEM OS"/);
  assert.match(appManifest, /name: "PANEM OS — Station Panem"/);
  assert.doesNotMatch(appLayout, /L’Expiation/);
  assert.doesNotMatch(appManifest, /L’Expiation/);
});

test("tous les modules natifs PANEM OS sont raccordés aux fonctions existantes", () => {
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "arena-guide")') && pixiWorkspaceScene.includes("<PanemArenaAtlas"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "sponsors-guide")') && pixiWorkspaceScene.includes("<PanemSponsorOffice"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "foundation")') && pixiWorkspaceScene.includes("<PanemArchiveOffice"));
  assert.ok(pixiWorkspaceScene.includes('activeTab === "creative" || activeTab === "creative-records"') && pixiWorkspaceScene.includes("<PanemCreativeWorkshop"));
  assert.ok(arenaAtlas.includes("BIOME_LIBRARY") && arenaAtlas.includes("onOpenArena"));
  assert.ok(arenaControlRoom.includes("onToggleAutomatic") && arenaControlRoom.includes("onCycleEventInterval") && arenaControlRoom.includes("onToggleWeather"));
  assert.ok(arenaControlRoom.includes("event.participantIds.some") && arenaControlRoom.includes("visibleRoster"));
  assert.ok(sponsorOffice.includes("sponsorOffice.onSelectGift") && sponsorOffice.includes("sponsorOffice.onSelectRecipient") && sponsorOffice.includes("sponsorOffice.onDispatch"));
  assert.ok(archiveOffice.includes("game.completedEditions") && archiveOffice.includes("winner?.name"));
  assert.ok(creativeWorkshop.includes("game.creativeTributes") && creativeWorkshop.includes("onAddCreativeTribute(district)"));
  assert.ok(app.includes("sponsorOfficeControl") && app.includes("dispatchSponsorGift") && app.includes("request_hg_sponsor_action"));
});

test("les écrans de référence, mémorial et administration sont des modules natifs PANEM OS", () => {
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "rules")') && pixiWorkspaceScene.includes("<PanemRulesLibrary"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "district-guide")') && pixiWorkspaceScene.includes("<PanemDistrictAtlas"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "memorial")') && pixiWorkspaceScene.includes("<PanemMemorialOffice"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "settings")') && pixiWorkspaceScene.includes("<PanemSystemAdministration"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "multiplayer")') && pixiWorkspaceScene.includes("<PanemMentorNetwork"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "creative-arena")') && pixiWorkspaceScene.includes("<PanemArenaPreparation"));
  assert.ok(districtAtlas.includes("DISTRICT_ENCYCLOPEDIA") && districtAtlas.includes("DISTRICT_GUIDE_SECTIONS"));
  assert.ok(memorialOffice.includes("game.memorial") && memorialOffice.includes("eventTitle"));
  assert.ok(rulesLibrary.includes("CONSTITUTION D'UNE ÉDITION") && rulesLibrary.includes("OBSERVATION DU MENTOR"));
  assert.ok(systemAdministration.includes("onToggleGameSound") && systemAdministration.includes("onChangeGameVolume"));
  assert.ok(systemAdministration.includes("onToggleAutomatic") && systemAdministration.includes("onCycleEventInterval") && systemAdministration.includes("onToggleWeather"));
  assert.ok(mentorNetwork.includes("présence proviennent de la salle réellement connectée") && mentorNetwork.includes("onNavigate("));
  assert.ok(arenaPreparation.includes("selectedForGame") && arenaPreparation.includes("onOpenArena"));
  assert.ok(pixiWorkspaceScene.includes("gameSoundEnabled={gameSoundEnabled}") && pixiWorkspaceScene.includes("onChangeGameVolume={onChangeGameVolume}"));
});

test("les formulaires de tribut sont des dossiers administratifs natifs de PANEM OS", () => {
  assert.ok(tributeDossierEditor.includes("PANEM OS · REGISTRE CENTRAL DES TRIBUTS"));
  assert.ok(tributeDossierEditor.includes("DOSSIER DE TRIBUT"));
  assert.ok(tributeDossierEditor.includes("INSCRIPTION AU REGISTRE"));
  assert.ok(!tributeDossierEditor.includes("ORDINATEUR PERSONNEL"));
});

test("le compte à rebours et la présentation des sponsors appartiennent à la régie PANEM OS", () => {
  assert.ok(arenaLaunchTerminal.includes("PANEM OS · RÉGIE CENTRALE DU CAPITOLE"));
  assert.ok(arenaLaunchTerminal.includes("PROCÉDURE OFFICIELLE AVANT LE DÉPART"));
  assert.ok(arenaLaunchTerminal.includes("LANCER LE COMPTE À REBOURS"));
  assert.ok(arenaLaunchTerminal.includes("onStartCountdown"));
  assert.ok(!arenaLaunchTerminal.includes("PANEM · ARÈNE CENTRALE"));
  assert.ok(!arenaLaunchTerminal.includes("RETOUR AUX FORMATS"));
});

test("le poste mentor ouvre le moniteur et ses dix modules restent navigables sur mobile", () => {
  assert.ok(pixiWorkspaceScene.includes("onOpenMentorMonitor={onOpenMentorMonitor}"));
  assert.ok(mentorDesk.includes('onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")'));
  assert.ok(mentorMonitor.includes('aria-label="Modules de consultation du mentor"'));
  for (const view of ["tributes", "live", "observation", "health", "equipment", "strategy", "arena", "events", "journal", "archive"]) {
    assert.ok(mentorMonitor.includes('["' + view + '"'), "vue du moniteur absente : " + view);
  }
  assert.ok(mentorMonitor.includes('onChangeView(target)'));
  assert.ok(mentorMonitor.includes('onChangeView: (view: MentorMonitorView) => void'));
  assert.ok(app.includes("openMentorMonitor: (view: MentorMonitorView) => setGameMonitorView(view)"));
  assert.ok(app.includes("onChangeView={setGameMonitorView}"));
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

test("PANEM OS adopte la charte du Capitole par défaut sans supprimer les thèmes historiques", () => {
  assert.match(osBridgeTypes, /"capitol"/);
  assert.match(osBridgeTypes, /capitol:\s*\{/);
  for (const theme of ["midnight", "ivory", "pearl", "gold", "chrome"]) {
    assert.equal(osBridgeTypes.includes(theme + ": {"), true);
    assert.equal(osSettings.includes('id: "' + theme + '"'), true);
    assert.equal(osStartMenu.includes('id: "' + theme + '"'), true);
  }
  assert.match(osEngine, /theme:\s*"capitol"/);
  assert.match(osStartMenu, /CAPITOLE · PHOSPHORE & AMBRE/);
  assert.match(osSettings, /OS_PALETTES\[state\.theme\]/);
  assert.match(osSettings, /CAPITOLE · PHOSPHORE & AMBRE/);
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

test("la barre des tâches et le menu PANEM OS exposent leurs commandes aux lecteurs d’écran", () => {
  assert.match(osTaskbar, /aria-expanded=\{startMenuOpen\}/);
  assert.match(osTaskbar, /aria-controls="panem-os-start-menu"/);
  assert.match(osTaskbar, /aria-label="Menu des outils intégrés de PANEM OS"/);
  assert.ok(osTaskbar.includes("aria-label={`${w.title}"));
  assert.match(osStartMenu, /id="panem-os-start-menu"/);
  assert.match(osStartMenu, /role="region"/);
  assert.match(osStartMenu, /aria-label="Thème visuel de PANEM OS"/);
  assert.match(osStartMenu, /aria-pressed=\{soundEnabled\}/);
  assert.match(osStartMenu, /aria-label="Volume audio de la station"/);
  assert.ok(osStartMenu.includes("aria-valuetext={`${volume}%`"));
});

test("toutes les applications PANEM OS lisent la palette centrale du Capitole", () => {
  for (const app of [osTerminalApp, osExplorerApp, osMediaApp, osArchivesApp]) {
    assert.match(app, /OS_PALETTES\[state\.theme\]/);
    assert.doesNotMatch(app, /themes\[state\.theme\]\s*\?\?\s*themes\["phosphor-green"\]/);
  }
  assert.match(osTerminalApp, /"capitol",\s*"phosphor-green"/);
  assert.match(osTerminalApp, /TERMINAL ADMINISTRATIF/);
  assert.match(osTerminalApp, /palette\.border/);
  assert.match(osExplorerApp, /palette\.border/);
  assert.match(osMediaApp, /palette\.border/);
  assert.match(osArchivesApp, /palette\.border/);
  assert.ok(osGameWorkspace.includes('background: "#20291f"'));
});

test("les sous-applications gardent leur apparence dans le langage du Capitole", () => {
  assert.match(osStyles, /\.os-terminal-screen/);
  assert.match(osStyles, /\.os-explorer-toolbar/);
  assert.match(osStyles, /\.os-archives-header/);
  assert.match(osStyles, /\.os-media-controls/);
  assert.match(osStyles, /\.os-native-workspace/);
  assert.match(osStyles, /\.os-game-container/);
  assert.match(osStyles, /border-radius: 0 !important/);
});


test("les commandes Pixi exposent des noms accessibles indépendants des glyphes", () => {
  assert.ok(pixiSharedControls.includes("accessibilityLabel?: string"));
  assert.ok(pixiSharedControls.includes("node.accessibleTitle = accessibilityLabel ?? label"));
  for (const label of [
    "Tribut précédent", "Tribut suivant", "Objet précédent", "Objet suivant",
    "District précédent", "District suivant", "Dossier de tribut précédent",
    "Dossier de tribut suivant", "Personnage créatif précédent",
    "Personnage créatif suivant", "Événement d’archive précédent",
    "Événement d’archive suivant", "Édition archivée précédente",
    "Édition archivée suivante", "Dossier commémoratif précédent",
    "Dossier commémoratif suivant", "Biome d’arène précédent",
    "Biome d’arène suivant", "Article sponsor précédent", "Article sponsor suivant"
  ]) {
    assert.ok(pixiMobileScene.includes('accessibilityLabel="' + label + '"'), "libellé mobile absent : " + label);
  }
  assert.ok(pixiWorkspaceScene.includes('accessibilityLabel="Objet précédent"'));
  assert.ok(pixiWorkspaceScene.includes('accessibilityLabel="Objet suivant"'));
  const mobileCanvasButtons = pixiMobileScene.split("<CanvasButton").slice(1).map((source) => source.split("/>")[0]);
  const desktopCanvasButtons = pixiWorkspaceScene.split("<CanvasButton").slice(1).map((source) => source.split("/>")[0]);
  const unlabelledMobileArrows = mobileCanvasButtons.filter((source) =>
    (source.includes('label="‹"') || source.includes('label="›"')) && !source.includes("accessibilityLabel=")
  );
  const unlabelledDesktopArrows = desktopCanvasButtons.filter((source) =>
    (source.includes('label="‹"') || source.includes('label="›"')) && !source.includes("accessibilityLabel=")
  );
  assert.deepEqual(unlabelledMobileArrows, [], "un bouton fléché mobile doit porter un libellé descriptif");
  assert.deepEqual(unlabelledDesktopArrows, [], "un bouton fléché PC doit porter un libellé descriptif");
});


test("la direction artistique PANEM OS reprend les références de terminaux CRT", () => {
  assert.ok(osStyles.includes("#d9ffe9"));
  assert.ok(osStyles.includes("repeating-linear-gradient(0deg"));
  assert.ok(osStyles.includes("rgba(85,220,161"));
  assert.ok(commandCenter.includes("TACTICAL GRID / ARENA TELEMETRY"));
  assert.ok(commandCenter.includes("SYSTEM INFORMATION"));
  assert.ok(commandCenter.includes("NATIVE SYSTEM MODULES"));
  assert.ok(osVisuals.includes("0x02060b"));
  assert.ok(osVisuals.includes("0x59d9f2"));
  assert.ok(pixiSharedControls.includes("oliveDeep: 0x02060b"));
  assert.ok(osWallpaper.includes("Sol filaire en perspective"));
});


test("le centre de commande mobile répartit les modules sur trois colonnes pour éviter le débordement vertical", () => {
  assert.match(commandCenter, /const columns=3,rows=Math\.ceil\(nav\.length\/columns\)/);
  assert.match(commandCenter, /column=index%3,row=Math\.floor\(index\/3\)/);
  assert.match(commandCenter, /Math\.max\(24,Math\.min\(42/);
});


test("l'atlas des arènes affiche un relief filaire et conserve une sélection de biome stable sur mobile", () => {
  assert.ok(osVisuals.includes("export function PanemTerrainPreview"));
  assert.ok(osVisuals.includes("const columns = 19"));
  assert.ok(osVisuals.includes("const rows = 10"));
  assert.ok(arenaAtlas.includes("PanemTerrainPreview"));
  assert.ok(arenaAtlas.includes("label={biome.name}"));
  assert.ok(arenaAtlas.includes("seed={selectedBiomeIndex}"));
  assert.match(arenaAtlas, /const absoluteIndex = index/);
});


test("le registre des tributs utilise un index de dossiers de type explorateur rétro", () => {
  assert.ok(osVisuals.includes("export function PanemFileRow"));
  assert.ok(tributeRegistry.includes("<PanemFileRow"));
  assert.ok(tributeRegistry.includes("INDEX DES DOSSIERS"));
  assert.ok(tributeRegistry.includes("FICHE DU TRIBUT"));
  assert.match(tributeRegistry, /onEditTribute\(tribute\)/);
});


test("le poste du mentor adopte une composition dossier, journal et inventaire", () => {
  assert.ok(mentorDesk.includes("<PanemFileRow"));
  assert.ok(mentorDesk.includes("INDEX DU DISTRICT"));
  assert.ok(mentorDesk.includes("JOURNAL DES TRANSMISSIONS"));
  assert.ok(mentorDesk.includes("SAC ET ÉQUIPEMENT"));
  assert.ok(mentorDesk.includes("onMentorInventoryAction"));
  assert.ok(mentorDesk.includes('onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")'));
});

test("la console réseau représente la topologie des services sans inventer des participants", () => {
  assert.ok(mentorNetwork.includes("TOPOLOGIE DES SERVICES PANEM"));
  assert.ok(mentorNetwork.includes("La liste des mentors et leur présence proviennent de la salle réellement connectée."));
  assert.ok(mentorNetwork.includes("Aucun participant fictif"));
  assert.ok(mentorNetwork.includes('onNavigate("dashboard")'));
  assert.ok(mentorNetwork.includes('onNavigate("mentor")'));
});

test("les archives sont présentées comme un explorateur d'éditions et de chronologies", () => {
  assert.ok(archiveOffice.includes("<PanemFileRow"));
  assert.ok(archiveOffice.includes("INDEX DES DOSSIERS"));
  assert.ok(archiveOffice.includes("FICHE DE CLÔTURE"));
  assert.ok(archiveOffice.includes("CHRONOLOGIE RÉCENTE"));
  assert.ok(archiveOffice.includes("winner?.name"));
});

test("le bureau des sponsors distingue le compte, le catalogue, le destinataire et la transmission", () => {
  assert.ok(sponsorOffice.includes("<PanemFileRow"));
  assert.ok(sponsorOffice.includes("INDEX DES COLIS"));
  assert.ok(sponsorOffice.includes("COMPTE ET DISPONIBILITÉ DU DISTRICT"));
  assert.ok(sponsorOffice.includes("JOURNAL DES LIVRAISONS"));
  assert.ok(sponsorOffice.includes("preparedGiftLabel"));
  assert.ok(sponsorOffice.includes("sponsorOffice.onSelectGift"));
  assert.ok(sponsorOffice.includes("sponsorOffice.onSelectRecipient"));
  assert.ok(sponsorOffice.includes("sponsorOffice.onDispatch"));
});

test("l'atelier créatif sépare l'index, la fiche du personnage et la préparation de l'édition", () => {
  assert.ok(creativeWorkshop.includes("<PanemFileRow"));
  assert.ok(creativeWorkshop.includes("INDEX DES PERSONNAGES"));
  assert.ok(creativeWorkshop.includes("DOSSIER ·"));
  assert.ok(creativeWorkshop.includes("onAddCreativeTribute(district)"));
  assert.ok(creativeWorkshop.includes('onSwitchMode("solo", "creative-arena")'));
});
