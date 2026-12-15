import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getPanemPcScale } from "../../components/platform/pc/pc-layout.ts";

const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const computer = readFileSync(new URL("../../components/panem/usePanemComputer.ts", import.meta.url), "utf8");
const pcGame = readFileSync(new URL("../../components/platform/pc/Game.tsx", import.meta.url), "utf8");
const pcLayout = readFileSync(new URL("../../components/platform/pc/pc-layout.ts", import.meta.url), "utf8");
const pcStyles = readFileSync(new URL("../../components/platform/pc/pc.module.css", import.meta.url), "utf8");
const panemPcShell = readFileSync(new URL("../../components/panem/PanemTerminalShell.tsx", import.meta.url), "utf8");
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
  for (const moduleTitle of ["TRIBUTS", "DISTRICTS", "MENTOR", "RÉGIE", "ARÈNES", "RÉSEAU", "ARCHIVES", "CRÉATION", "SPONSORS", "RÈGLEMENT", "ATLAS"]) {
    assert.ok(commandCenter.includes('title: "' + moduleTitle + '"'), "module natif absent du centre : " + moduleTitle);
  }
  assert.ok(commandCenter.includes("MODULES.map"));
  assert.doesNotMatch(commandCenter, /CPU \/ MEMORY|TACTICAL GRID|SYSTEM INFORMATION/);
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "dashboard")') && pixiWorkspaceScene.includes("<PanemEditionOffice"));
  assert.ok(pixiWorkspaceScene.includes('activeTab === "simulation" || activeTab === "creative-simulation"') && pixiWorkspaceScene.includes("<PanemArenaControlRoom"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "mentor")') && pixiWorkspaceScene.includes("<PanemMentorDesk"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "tributes")') && pixiWorkspaceScene.includes("<PanemDistrictAdministration"));
  assert.ok(pixiWorkspaceScene.includes('if (activeTab === "districts")') && pixiWorkspaceScene.includes("<PanemTributeRegistry"));
});

test("la direction artistique PANEM OS privilégie une interface CRT lisible et épurée", () => {
  assert.ok(osStyles.includes("#d9ffe9"));
  assert.ok(osVisuals.includes("0x02060b"));
  assert.ok(osVisuals.includes("0x59d9f2"));
  assert.ok(osVisuals.includes("export function PanemCommandTile"));
  assert.ok(osVisuals.includes("visibleTitle"));
  assert.ok(osVisuals.includes("titleCapacity"));
  assert.doesNotMatch(commandCenter, /CPU \/ MEMORY|TACTICAL GRID|TELEMETRY|SECURE OPERATIONS NETWORK/);
  assert.doesNotMatch(osVisuals, /for\(let scan=|for\(let y=58/);
});

test("le centre de commande mobile répartit les modules sur deux colonnes lisibles", () => {
  assert.match(commandCenter, /const columns = 2/);
  assert.match(commandCenter, /const tileHeight = Math.max\(28, Math.min\(54/);
  assert.match(commandCenter, /const tileWidth = \(innerWidth - gap\) \/ columns/);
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

test("le raccourci mobile POSTE MENTOR ouvre le bon écran et DIRECT suit l'édition active", () => {
  assert.ok(pixiMobileScene.includes('{ tab: "mentor", label: "POSTE MENTOR" }'));
  assert.doesNotMatch(pixiMobileScene, /\{ tab: "simulation", label: "POSTE MENTOR" \}/);
  assert.ok(pixiMobileScene.includes('const directTab: WorkspaceTab ='));
  assert.ok(pixiWorkspaceScene.includes('const directTab: WorkspaceTab ='));
  assert.ok(commandCenter.includes('creativeSimulationActive ? "creative-simulation" : "simulation"'));
});

test("les onglets du moniteur sont masqués lorsqu'aucun direct n'est chargé", () => {
  assert.ok(mentorMonitor.includes('{simulation ? ('));
  assert.ok(mentorMonitor.includes('className="panem-game-monitor-navigation"'));
  assert.ok(mentorMonitor.includes(') : null}'));
});

test("le poste mentor ne présente plus de commandes cliquables sans autorisation ou contenu", () => {
  assert.ok(mentorDesk.includes('{canControlSimulation ? ('));
  assert.ok(mentorDesk.includes('{inventory.length > 1 ? ('));
  assert.doesNotMatch(mentorDesk, /title="CONSULTATION"[\s\S]*onPress=\{\(\) => \{ if \(canControlSimulation\)/);
});

test("le châssis PANEM PC reprend l'ordre matériel de la version Android", () => {
  assert.match(pcStyles, /grid-template-areas:[\\s\\S]*"display display"[\\s\\S]*"side expansion"[\\s\\S]*"controls controls"/);
  assert.match(pcStyles, /panem-station-masthead[\\s\\S]*display:\\s*none/);
  assert.match(pcStyles, /panem-sponsor-hardware-grid[\\s\\S]*repeat\\(4, minmax\\(0, 1fr\\)\\)/);
  assert.match(pcStyles, /panem-mentor-expansion-modules[\\s\\S]*repeat\\(4, minmax\\(0, 1fr\\)\\)/);
  assert.match(panemPcShell, /<span>PANEM PC<\\/span>/);
  assert.match(panemPcShell, /Éteindre le PC PANEM/);
  assert.match(panemPcShell, /Démarrer le PC PANEM/);
  assert.match(panemPcShell, /panem-power-switch-assembly--vintage/);
});
