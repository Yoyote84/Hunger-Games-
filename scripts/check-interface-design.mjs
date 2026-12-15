import { existsSync, readFileSync } from "node:fs";

const errors = [];
const read = (path) => {
  if (!existsSync(path)) {
    errors.push("Fichier requis absent : " + path);
    return "";
  }
  return readFileSync(path, "utf8");
};
const includes = (source, tokens, label) => {
  for (const token of tokens) {
    if (!source.includes(token)) errors.push(label + " : élément manquant " + token);
  }
};
const excludes = (source, tokens, label) => {
  for (const token of tokens) {
    if (source.includes(token)) errors.push(label + " : ancien élément encore présent " + token);
  }
};

const layout = read("app/layout.tsx");
const packageJson = JSON.parse(read("package.json"));
const page = read("components/HungerGamesApp.tsx");
const canvas = read("components/pixi/PixiWorkspaceCanvas.tsx");
const workspace = read("components/panem/PanemPixiWorkspace.tsx");
const shell = read("components/panem/PanemTerminalShell.tsx");
const hardware = read("app/styles/panem/hardware.css");
const peripheral = read("app/styles/panem/peripherals.css");
const overlays = read("app/styles/pixi/game-overlays.css");
const pc = read("components/platform/pc/pc.module.css");
const mobile = read("components/platform/mobile/mobile.module.css");
const multiplayer = read("components/multiplayer/MultiplayerPanel.tsx");
const launch = read("components/panem/ArenaLaunchTerminal.tsx");
const dossierEditor = read("components/panem/TributeDossierEditor.tsx");
const dossierCss = read("app/styles/panem/dossier-editor.css");
const monitor = read("components/panem/PanemGameMonitor.tsx");
const commands = read("components/panem/PanemCommandModules.tsx");
const cropper = read("components/tributes/TributePortraitCropper.tsx");
const intro = read("components/intro/IntroOverlay.tsx");
const gamepad = read("components/input/useGamepadNavigation.ts");
const audio = read("components/audio/usePanemAudio.ts");
const persistence = read("components/persistence/useGamePersistence.ts");
const navigation = read("components/navigation/usePanemNavigation.ts");
const tributeEditor = read("components/tributes/useTributeEditor.ts");
const panemComputer = read("components/panem/usePanemComputer.ts");
const arenaCountdown = read("components/panem/useArenaCountdown.ts");
const arenaPreparationHook = read("components/panem/useArenaPreparation.ts");
const pixiShared = read("components/pixi/scenes/PixiWorkspaceShared.tsx");
const pixiMobile = read("components/pixi/scenes/PixiMobileWorkspaceScene.tsx");
const pixiScene = read("components/pixi/scenes/PixiWorkspaceScene.tsx");
const commandCenter = read("components/panem/os/PanemCommandCenter.tsx");
const mentorDesk = read("components/panem/os/PanemMentorDesk.tsx");
const arenaControlRoom = read("components/panem/os/PanemArenaControlRoom.tsx");
const arenaAtlas = read("components/panem/os/PanemArenaAtlas.tsx");
const sponsorOffice = read("components/panem/os/PanemSponsorOffice.tsx");
const archiveOffice = read("components/panem/os/PanemArchiveOffice.tsx");
const creativeWorkshop = read("components/panem/os/PanemCreativeWorkshop.tsx");
const districtAtlas = read("components/panem/os/PanemDistrictAtlas.tsx");
const memorialOffice = read("components/panem/os/PanemMemorialOffice.tsx");
const rulesLibrary = read("components/panem/os/PanemRulesLibrary.tsx");
const systemAdministration = read("components/panem/os/PanemSystemAdministration.tsx");
const mentorNetwork = read("components/panem/os/PanemMentorNetwork.tsx");
const arenaPreparation = read("components/panem/os/PanemArenaPreparation.tsx");
const editionOffice = read("components/panem/os/PanemEditionOffice.tsx");
const districtAdministration = read("components/panem/os/PanemDistrictAdministration.tsx");
const tributeRegistry = read("components/panem/os/PanemTributeRegistry.tsx");
const osVisuals = read("components/panem/os/PanemOsVisuals.tsx");
const manifest = read("app/manifest.ts");
const pixiWorkspaceAll = [canvas, pixiShared, pixiMobile, pixiScene, commandCenter, editionOffice, districtAdministration, tributeRegistry, mentorDesk, arenaControlRoom, arenaAtlas, sponsorOffice, archiveOffice, creativeWorkshop, districtAtlas, memorialOffice, rulesLibrary, systemAdministration, mentorNetwork, arenaPreparation, osVisuals].join("\n");

includes(layout, [
  'title: "PANEM OS — Station des Jeux de Panem"',
  'applicationName: "PANEM OS"'
], "Identité de PANEM OS dans les métadonnées");
includes(manifest, [
  'name: "PANEM OS — Station Panem"',
  'short_name: "PANEM OS"',
  'orientation: "portrait"'
], "Manifeste PANEM OS");
includes(commandCenter, [
  "CENTRE DE COMMANDEMENT",
  'title: "TRIBUTS"',
  'title: "DISTRICTS"',
  'title: "MENTOR"',
  'title: "RÉGIE"',
  'title: "ARÈNES"',
  'title: "RÉSEAU"',
  'title: "ARCHIVES"',
  'title: "CRÉATION"',
  'title: "SPONSORS"',
  'title: "RÈGLEMENT"',
  'title: "ATLAS"',
  "MODULES.map",
  "PRÉPARER UNE ÉDITION"
], "Centre de commandement épuré et accès aux modules natifs");
includes(editionOffice, [
  "ÉDITION SOLO",
  "RÉSEAU MULTIJOUEUR",
  "ATELIER DE CRÉATION",
  'onSwitchMode("solo", "tributes")',
  'onSwitchMode("multijoueur", "multiplayer")',
  'onSwitchMode("solo", "creative")'
], "Bureau des éditions et parcours de jeu");
includes(arenaControlRoom, [
  "RÉGIE CENTRALE DES ARÈNES",
  "onAdvance",
  "onTogglePause",
  "onToggleAutomatic",
  "onCycleEventInterval",
  "onToggleWeather",
  "event.participantIds.some"
], "Régie des arènes et commandes selon les droits");
includes(arenaAtlas, [
  "BIOME_LIBRARY",
  "RESSOURCES",
  "DANGERS",
  "onOpenArena"
], "Atlas des arènes fondé sur la bibliothèque des biomes");
includes(sponsorOffice, [
  "sponsorOffice.onSelectGift",
  "sponsorOffice.onSelectRecipient",
  "sponsorOffice.onDispatch"
], "Bureau sponsor relié aux actions réelles du jeu");
includes(archiveOffice, [
  "game.completedEditions",
  "winner?.name",
  "game.memorial"
], "Archives nationales et mémorial");
includes(districtAtlas, [
  "DISTRICT_ENCYCLOPEDIA",
  "DISTRICT_GUIDE_SECTIONS",
  "Sources et fiabilité"
], "Atlas documentaire des douze districts");
includes(memorialOffice, [
  "game.memorial",
  "eventTitle",
  "ÉDITIONS TERMINÉES"
], "Mémorial national des tributs");
includes(rulesLibrary, [
  "CONSTITUTION D'UNE ÉDITION",
  "OBSERVATION DU MENTOR",
  "SPONSORS ET LIVRAISONS"
], "Bibliothèque réglementaire intégrée");
includes(mentorNetwork, [
  "RÉSEAU CENTRAL DES MENTORS",
  "présence proviennent de la salle réellement connectée",
  "onNavigate(\"mentor\")"
], "Réseau des mentors et présence réelle");
includes(arenaPreparation, [
  "PROTOCOLE DE PRÉPARATION DE L'ARÈNE",
  "selectedForGame",
  "onOpenArena",
  "compte à rebours"
], "Préparation native des arènes et lancement");

includes(systemAdministration, [
  "onToggleGameSound",
  "onChangeGameVolume",
  "onToggleAutomatic",
  "onCycleEventInterval",
  "onToggleWeather"
], "Administration audio et paramètres du système");

includes(creativeWorkshop, [
  "game.creativeTributes",
  "onAddCreativeTribute",
  "onEditTribute",
  "creative-arena"
], "Atelier de création relié aux dossiers existants");

includes(mentorDesk, [
  "simulation.participantTributes",
  "event.participantIds.some",
  "canControlMentorInventory",
  "onMentorInventoryAction",
  "simulation.arena.weather.label"
], "Poste du mentor limité à son district et à ses permissions");

includes(districtAdministration, [
  "DISTRICT_PROFILES",
  "onSelectDistrict(district)",
  "onCreateTribute(district)"
], "Administration des douze districts");
includes(tributeRegistry, [
  "game.tributes",
  "game.unassignedTributes",
  "onEditTribute(tribute)",
  "PAGE SUIVANTE"
], "Registre des tributs et édition des dossiers");
includes(osVisuals, [
  "PanemCommandTile",
  "PanemOsPanel",
  "drawPanemOsFrame",
  'node.on("pointertap", handleTap)',
  'node.accessible = true'
], "Système visuel commun de PANEM OS");

includes(layout, [
  '"./globals.css"',
  '"./styles/panem/hardware.css"',
  '"./styles/panem/peripherals.css"',
  '"./styles/pixi/game-overlays.css"',
  "\"./styles/panem/dossier-editor.css\""
], "Chargement de l'architecture graphique");

excludes(layout, [
  "capitol-game-ui.css",
  "shared.css",
  "archives.css",
  "districts.css",
  "tributes.css",
  "network.css",
  "settings.css",
  "panem-television.css",
  "panem-terminal.css",
  "panem-terminal-game.css",
  "panem-computer-hardware.css",
  "solo-creative-memorial.css",
  "arena.css",
  "sponsor-hardware.css",
  "panem-station-reimagined.css",
  "game-interface-redesign.css"
], "Import de feuilles d'interface historiques");

if (existsSync("app/styles/capitol-game-ui.css")) {
  errors.push("L'ancienne feuille générale capitol-game-ui.css doit être supprimée.");
}

includes(packageJson.dependencies ?? {}, [], "Dépendances");
if (packageJson.dependencies?.["pixi.js"] !== "8.23.0") errors.push("PixiJS 8.23.0 n'est pas épinglé.");
if (packageJson.dependencies?.["@pixi/react"] !== "8.0.5") errors.push("@pixi/react 8.0.5 n'est pas épinglé.");
if (packageJson.dependencies?.["@pixi/layout"] !== "3.2.1") errors.push("@pixi/layout 3.2.1 n'est pas épinglé.");

includes(workspace, [
  'dynamic(() => import("../pixi/PixiWorkspaceCanvas")',
  "ssr: false",
  'data-interface-engine="pixijs"',
  'className="panem-pixi-react-overlay"',
  "overlay ?"
], "Montage client PixiJS");

for (let district = 1; district <= 12; district += 1) {
  const poster = "public/media/panem/emblems/district-" + String(district).padStart(2, "0") + "-poster.jpg";
  if (!existsSync(poster)) errors.push("Affiche du district absente : " + poster);
}

includes(pixiWorkspaceAll, [
  'from "@pixi/react"',
  'from "@pixi/layout/components"',
  '"pixi.js/accessibility"',
  "Assets.load<Texture>",
  "function DistrictPoster",
  "function TributePortrait",
  "/media/panem/emblems/district-",
  'preference="webgl"',
  'resizeTo={hostRef}',
  'node.on("pointertap", onTap)',
  'node.accessible = true',
  'node.accessibleType = "button"',
  'activeTab === "home"',
  'activeTab === "dashboard"',
  'activeTab === "rules"',
  'activeTab === "district-guide"',
  'activeTab === "arena-guide"',
  'activeTab === "sponsors-guide"',
  'activeTab === "foundation"',
  'activeTab === "tributes"',
  'activeTab === "districts"',
  'activeTab === "simulation" || activeTab === "creative-simulation"',
  'activeTab === "multiplayer"',
  'activeTab === "creative"',
  'activeTab === "creative-records"',
  'activeTab === "creative-arena"',
  'activeTab === "memorial"',
  'activeTab === "settings"'
], "Scènes PixiJS");

excludes(canvas, [
  "health-bar",
  "hunger-bar",
  "thirst-bar",
  "life-gauge",
  "health-gauge",
  "HP "
], "Réalisme du point de vue mentor");

includes(pixiWorkspaceAll, [
  "01 · LE RÔLE DU MENTOR",
  "02 · SURVIE ET INVENTAIRE",
  "03 · RELATIONS ET CONSÉQUENCES",
  "01 · VOTRE MISSION",
  "05 · TRANSMISSIONS ET ARCHIVES"
], "Guide du mentor reconstruit PC/Android");

includes(pixiWorkspaceAll, [
  "mobileMenuItems",
  "mobileMenuPageCount",
  "mobileArchiveEvents",
  "mobileArchiveDetailOpen",
  "archiveControlY",
  "desktopMenuItems",
  "desktopMenuOpen",
  "desktopArchiveEvents",
  "visibleDesktopMemorials",
  "PANEM OS · STATION CENTRALE",
  "DOSSIER DE MENTORAT",
  "BLESSURES",
  "INVENTAIRE",
  "mobileMentorTribute",
  "compactViewport"
], "Navigation native PC/Android et suivi des tributs");

includes(page, [
  'import useTributeEditor from "@/components/tributes/useTributeEditor";',
  "useTributeEditor({",
  "saveDraft,",
  "assignReserveTribute,",
  'import usePanemNavigation, { type PanemTab } from "@/components/navigation/usePanemNavigation";',
  "usePanemNavigation({",
  "resetNavigationToHome()",
  'import useGamePersistence from "@/components/persistence/useGamePersistence";',
  "useGamePersistence({",
  "setSoloTributesForMultiplayer,",
  'import usePanemAudio from "@/components/audio/usePanemAudio";',
  "usePanemAudio({ computerPoweredOn, computerPoweredOnRef, onNotice: setNotice })",
  "ref={cannonAudioRef}",
  'import useGamepadNavigation from "@/components/input/useGamepadNavigation";',
  "useGamepadNavigation(() => {",
  'import IntroOverlay from "@/components/intro/IntroOverlay";',
  "<IntroOverlay",
  "onVideoError",
  'import PanemPixiWorkspace from "@/components/panem/PanemPixiWorkspace";',
  "<PanemPixiWorkspace",
  "onOpenProgram={openHungerGamesProgram}",
  "onSwitchMode={switchGameMode}",
  "onCreateTribute={createTributeInDistrict}",
  "onAddCreativeTribute={(district) => addCreativeTribute(district)}",
  "onEditTribute={openEditor}",
  "onAdvance={() => activeTab === " + '"creative-simulation"' + " ? advanceCreativeGame() : advanceGame()}",
  "onResetCreative={resetCreativeSimulation}",
  "activeTab === " + '"multiplayer"' + " && deviceStoragePrepared",
  "activeTab === " + '"creative-arena"' + " && (",
  "ArenaLaunchTerminalContents",
  "MultiplayerPanel",
  "TributePortraitCropper",
  "TributeDossierEditor",
  "advanceSimulation",
  "startSimulation",
  "PanemTerminalShell",
  "PanemMentorExpansion",
  "SponsorHardwarePreparationRail"
], "Connexion de l'interface au moteur et au matériel");

excludes(page, [
  'activeTab === "rules" && (',
  'activeTab === "district-guide" && (',
  'activeTab === "arena-guide" && (',
  'activeTab === "sponsors-guide" && (',
  'activeTab === "foundation" && (',
  'activeTab === "districts" && (',
  'activeTab === "creative" && (',
  'activeTab === "creative-records" && (',
  'activeTab === "creative-simulation" && (',
  'activeTab === "memorial" && (',
  'activeTab === "settings" && (',
  "panem-reference-panel",
  "archive-station",
  "district-broadcast-station",
  "reaping-broadcast-studio",
  "solo-district-roster",
  "arena-live-studio"
], "Ancien rendu HTML des rubriques");

includes(page, [
  "PanemMentorExpansion",
  "SponsorHardwarePreparationRail",
  "PanemTerminalShell"
], "Montage des périphériques physiques de la Station Panem");
includes(monitor, [
  "PanemGameMonitor",
  "panem-game-monitor"
], "Moniteur mentor");
includes(page, [
  "onSelectDistrict={setSelectedDistrict}",
  "onOpenProgram={openHungerGamesProgram}"
], "Commandes de l'espace PixiJS");
includes(workspace, [
  "onSelectDistrict: (district: number) => void"
], "Interface tactile Android");

includes(overlays, [
  ".pixi-native-overlay",
  ".pixi-native-overlay--multiplayer",
  ".pixi-native-overlay--launch",
  "min-height: 44px",
  "@media (max-width: 760px)"
], "Fenêtres et saisies React au-dessus de PixiJS");
excludes(overlays, [
  ".pixi-tribute-editor-backdrop",
  ".editor-modal",
  ".form-grid"
], "Ancien formulaire de tribut supprimé");
includes(dossierEditor, [
  "Identité et origine",
  "Aptitudes observées",
  "Traits de caractère",
  "Liens et relations",
  "onSave",
  "onPortraitSelect"
], "Nouveau dossier personnel du tribut");
includes(dossierCss, [
  ".panem-dossier-window",
  ".panem-dossier-sidebar",
  ".panem-dossier-main",
  ".panem-dossier-stat-grid",
  ".panem-dossier-footer",
  "@container panem-dossier (max-width: 760px)",
  "@container panem-dossier (max-width: 420px)"
], "Dossier de tribut responsive PC/Android");

includes(peripheral, [
  ".panem-game-monitor-layer",
  ".panem-game-monitor",
  ".panem-command-view",
  ".panem-live-chat-compose",
  ".creative-mentor-selection",
  ".arena-sponsor-presentation"
], "Périphériques et séquences de préparation");

excludes(peripheral, [
  ".capitol-screen--welcome",
  ".capitol-screen--rules",
  ".archive-station",
  ".panem-reference-panel",
  ".reaping-broadcast-studio",
  ".district-broadcast-station"
], "Styles des anciennes pages générales");

includes(shell, [
  "panem-station-masthead",
  "panem-computer-display",
  "panem-computer-glass",
  "panem-computer-base",
  "panem-computer-controls",
  "panem-power-switch-assembly--vintage",
  "panem-power-switch-pusher--vintage",
  "PANEM OS · SYSTÈME CENTRAL",
  "STATION PANEM · ADMINISTRATION DES JEUX",
  "Station Panem du Capitole"
], "Identité et commandes de la Station Panem");

includes(hardware, [
  ".panem-station-masthead",
  ".panem-computer-display",
  ".panem-computer-glass",
  ".panem-computer-base",
  ".panem-computer-controls",
  ".panem-power-switch-track",
  ".panem-computer-sidecar",
  ".panem-sponsor-hardware-rail"
], "Matériel physique conservé");

includes(hardware, [
  "STATION PANEM — RESTITUTION DE L'IDENTITÉ CATHODIQUE",
  "--sp-screen: #071109",
  ".panem-computer-glass::before",
  "repeating-linear-gradient(",
  ".panem-computer-glass::after",
  "radial-gradient(ellipse at center",
  "[data-powered-on=\"false\"] .panem-computer-glass::after"
], "Restitution permanente du tube cathodique analogique");

if (!pc.includes("aspect-ratio: 4 / 3") || !pc.includes("--terminal-screen-height")) {
  errors.push("La vitre CRT du PC doit conserver le ratio 4:3.");
}
includes(mobile, [
  "aspect-ratio:4/3",
  "--terminal-screen-height",
  "hg-mobile-orientation-lock",
  "touch-action:manipulation",
  "min-height:44px",
  "overflow-y:auto"
], "Adaptation Android portrait et tactile");
/* Audit du cadre CRT : dimensions, contenus, textes et médias doivent suivre la vitre 4:3. */
includes(pc, [
  "aspect-ratio: 4 / 3",
  "flex: 1 1 0",
  "max-height: 100%",
  "height: 100%"
], "Cadre 4:3 PC et contenu interne");
excludes(pc, ["max(160px, min("], "Hauteur minimale qui pourrait déborder du CRT PC");
excludes(mobile, ["max(160px,min("], "Hauteur minimale fixe susceptible de déborder du CRT Android");
includes(mobile, [
  "max(0px,min(",
  "aspect-ratio:4/3",
  "flex:1 1 0",
  "max-height:100%",
  "box-sizing:border-box"
], "Cadre 4:3 Android et contenu interne");
includes(peripheral, [
  "container-name: panem-crt",
  "container-type: inline-size",
  "object-fit: contain !important",
  "@container panem-crt (max-width: 640px)",
  "@container panem-crt (max-width: 420px)",
  "max-width: 100%"
], "Médias, texte et panneaux adaptés à la largeur du CRT");
includes(overlays, [
  ".panem-computer-screen-overlay > .intro-screen.crt-intro",
  "position: absolute !important",
  "max-height: 100% !important"
], "Introduction vidéo contenue dans le CRT 4:3");
excludes(overlays, [
  ".pixi-native-overlay::before",
  ".multiplayer-content[hidden]"
], "Suppression des bandeaux injectés et du forçage des panneaux masqués");
includes(pixiWorkspaceAll, [
  "const screenWidth = Math.max(1, width);",
  "const screenHeight = Math.max(1, height);",
  "const navWidth = Math.max(30,",
  "screenWidth < 330",
  "function wrapCanvasRows",
  "titleRows.join(\"\\n\")",
  "detailRows.join(\"\\n\")",
  "labelRows.join(\"\\n\")",
  "mobileTitleFontSize",
  "descriptionMaxChars"
], "Textes PixiJS mesurés et adaptés aux dimensions disponibles");
excludes(dossierEditor, [
  "panem-dossier-toolbar",
  "FICHIER",
  "MODIFICATION LOCALE"
], "Bandeau redondant du dossier de tribut supprimé");
excludes(dossierCss, [
  ".panem-dossier-toolbar",
  ".panem-dossier-save-state"
], "Styles du bandeau redondant supprimés");
includes(dossierCss, [
  "container-name: panem-dossier",
  "container-type: inline-size",
  "@container panem-dossier (max-width: 760px)",
  "@container panem-dossier (max-width: 420px)"
], "Dossier de tribut adapté à la largeur réelle du CRT");

const orientationBaseStart = mobile.indexOf(".scope :global(.hg-mobile-orientation-lock) {");
const orientationBaseEnd = mobile.indexOf("\n}", orientationBaseStart);
const orientationBase = orientationBaseStart >= 0 && orientationBaseEnd >= 0
  ? mobile.slice(orientationBaseStart, orientationBaseEnd)
  : "";
if (!orientationBase.includes("display:none;")) {
  errors.push("L'avertissement d'orientation doit être masqué par défaut en mode portrait.");
}
const landscapeStart = mobile.indexOf("@media (orientation:landscape)");
const landscapeEnd = mobile.indexOf("\n}", landscapeStart);
const landscapeRule = landscapeStart >= 0 && landscapeEnd >= 0
  ? mobile.slice(landscapeStart, landscapeEnd)
  : "";
if (!landscapeRule.includes(".hg-mobile-orientation-lock") || !landscapeRule.includes("display:grid")) {
  errors.push("L'avertissement d'orientation doit apparaître uniquement en paysage.");
}

includes(launch, ["creative-mentor-selection", "arena-sponsor-presentation"], "Sélection mentor et sponsors");
includes(multiplayer, ["onMentorDistrict", "onSponsorsPrepared", "district_representative_vote"], "Contrats du multijoueur");
includes(multiplayer, [
  "panem-network-workspace",
  "panem-network-header",
  "panem-network-body",
  "Réseau des mentors",
  "HORS LIGNE"
], "Espace réseau personnel des mentors");
excludes(multiplayer, [
  "national-switchboard",
  "RÉSEAU NATIONAL"
], "Ancien panneau réseau national supprimé");
includes(overlays, [
  ".panem-network-header",
  ".panem-network-device-mark",
  ".panem-network-status",
  ".panem-network-body .network-control-bank",
  ".panem-network-body .network-member-frequency-list",
  "@media (max-width: 760px)"
], "Interface réseau responsive PC/Android");
includes(monitor, ["panem-tribute-dossiers", "panem-game-monitor"], "Moniteur mentor");
includes(commands, ["panem-command-view"], "Commandes du mentor");
includes(cropper, ["handlePointerDown", "handlePointerMove", "onConfirm(canvas.toDataURL"], "Recadrage du portrait");

includes(tributeEditor, [
  "openEditor",
  "addTribute",
  "createTributeInDistrict",
  "assignReserveTribute",
  "updateDraftParticipation",
  "saveDraft",
  "deleteDraft",
  "duplicateDraft",
  "addTrait",
  "addRelationship",
  "handlePortrait",
  "submit_hg_tribute",
  "setPortraitFile(null)"
], "Gestion des fiches de tributs isolée");

includes(arenaPreparationHook, [
  "generateQuickSoloRoster(player, generatedTributes)",
  "generateCreativeRoster(creativeTributes, generatedCount)",
  "getSelectedCreativeTributes(creativeTributes)",
  "updateMentorDistrict",
  "updateMentorTribute",
  "prepareCreativeSponsorPresentation",
  "createSponsorPresentation(current.participants)",
  "preparedRef"
], "Préparation des arènes isolée des règles de lancement");
includes(page, [
  "useArenaPreparation({ onNotice: setNotice })",
  "prepareSolo: prepareSoloArena",
  "prepareCreative: prepareCreativeArena",
  "updateMentorDistrict: updatePreparedMentorDistrict",
  "updateMentorTribute: updatePreparedMentorTribute",
  "prepareCreativeSponsorPresentation: prepareCreativeSponsorPresentationController",
  "prepareCreativeSponsorPresentationController()"
], "Orchestration des préparations via le hook dédié");

includes(arenaCountdown, [
  "LAUNCH_AT_SECONDS = 50",
  "DEFAULT_AUDIO_DURATION = 55.2",
  "audio.readyState < 3",
  "audio.volume = Math.max(0, Math.min(1, gameVolume / 100))",
  "simulationNavigationLockedRef.current = true",
  "onCountdownFinishedRef.current()",
  "handleAudioError",
  "resetAfterLaunch"
], "Compte à rebours audio isolé avec transitions protégées");

includes(pixiShared, [
  "export function Panel(",
  "export function CanvasButton(",
  "export function TributePortrait(",
  "export function DistrictPoster(",
  "export function Background(",
  "export const palette",
  "export const labels",
  "export const pageDescriptions",
  "export const navItems"
], "Composants et paramètres PixiJS partagés extraits");
includes(pixiMobile, [
  "export function MobileWorkspaceScene(",
  "mobileMenuItems",
  "mobileArchiveEvents",
  "mobileMentorTribute"
], "Scène mobile PixiJS extraite");
includes(pixiScene, [
  "export default function PixiWorkspaceScene(",
  "useApplication()",
  "app.renderer.on(\"resize\", resize)",
  "MobileWorkspaceScene",
  "activeTab === \"home\"",
  "activeTab === \"simulation\""
], "Orchestration des scènes PixiJS séparée du moteur de rendu");

includes(navigation, [
  'window.addEventListener("popstate", handleBrowserBack)',
  "window.history.back()",
  "simulationNavigationLockedRef.current",
  "navigationHistoryRef.current",
  "navigationPathRef.current",
  "resetNavigationToHome()",
  "creative-simulation"
], "Navigation Panem isolée avec protections de simulation");

includes(persistence, [
  "catchUpSoloSimulationAfterShutdown",
  "normalizePortraitsToSquare",
  "getGameStorageKey(gameMode, multiplayerRoomId)",
  "MULTIPLAYER_MEMORIAL_STORAGE_KEY",
  "hunger-games-appearance:v1",
  "setReady(true)",
  "setMultiplayerMemorial",
  "setAppearanceReady(true)",
  "mergeNormalizedGamePortraits"
], "Restauration et sauvegardes locales isolées");

includes(audio, [
  "toggleGameSound",
  "changeGameVolume",
  "unlockGameAudioFromGesture",
  "playCannonSound",
  "playParachuteSound",
  "MutationObserver",
  "defaultMuted",
  "cannonAudioUnlocking.current",
  'document.addEventListener("click", playSignal, true)',
  "oscillator.frequency.setValueAtTime(660",
  "oscillator.frequency.setValueAtTime(720",
  "computerPoweredOnRef.current"
], "Système audio Panem isolé et pistes synchronisées");

includes(gamepad, [
  "navigator.getGamepads()",
  "gamepadconnected",
  "gamepaddisconnected",
  "previousButtons",
  "onBackRef.current()",
  "requestAnimationFrame",
  ".crt-intro button:not(:disabled)",
  ".main-panel button:not(:disabled)"
], "Navigation manette isolée et retour délégué");

includes(intro, [
  "crt-intro",
  "crt-broadcast-video",
  "crt-play-button",
  "crt-skip-button",
  "panem-boot-sequence",
  "crt-title-video",
  "crt-entry-image-button",
  "muted={!soundEnabled}",
  "PC_LOCK_VIDEO_PATHS[0]",
  "onPlaybackStarted",
  "onChannelChange",
  "onVideoError"
], "Introduction isolée sans modification du parcours visuel");

for (const token of [
  'Intro_HungerGames',
  'chooseIntroVideo',
  'choosePcLockVideo',
  'hunger-games-countdown.mp3',
  'The_Hunger_Games_Canon.mp3'
]) {
  const historicalMediaSources = [page, panemComputer, launch];
  if (!historicalMediaSources.some((source) => source.includes(token))) {
    errors.push("Vidéo ou son historique non préservé : " + token);
  }
}

if (errors.length) {
  for (const error of errors) process.stderr.write("ERREUR: " + error + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Contrat PixiJS vérifié : pages HTML historiques retirées, écrans PixiJS branchés, PC Panem personnel et périphériques conservés.\n");
}
