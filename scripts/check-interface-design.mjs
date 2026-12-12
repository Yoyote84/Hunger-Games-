import { existsSync, readFileSync } from "node:fs";

const page = readFileSync("components/HungerGamesApp.tsx", "utf8");
const dispatcher = readFileSync("app/page.tsx", "utf8");
const pcEntry = readFileSync("PC/Game.tsx", "utf8");
const mobileEntry = readFileSync("Mobile/Game.tsx", "utf8");
const pcStyles = readFileSync("PC/pc.module.css", "utf8");
const mobileStyles = readFileSync("Mobile/mobile.module.css", "utf8");
const mobileManifest = readFileSync("public/manifest-mobile.webmanifest", "utf8");
const rootManifest = readFileSync("app/manifest.ts", "utf8");
const pcManifest = readFileSync("public/manifest-pc.webmanifest", "utf8");
const pcLayout = readFileSync("app/pc/layout.tsx", "utf8");
const mobileLayout = readFileSync("app/mobile/layout.tsx", "utf8");
const arenaLaunchTerminal = readFileSync("components/panem/ArenaLaunchTerminal.tsx", "utf8");
const model = readFileSync("lib/model.ts", "utf8");
const globalStyles = readFileSync("app/globals.css", "utf8");
const terminalShell = readFileSync("components/panem/PanemTerminalShell.tsx", "utf8");
const terminalStyles = readFileSync("app/interfaces/panem-terminal.css", "utf8");
const multiplayer = readFileSync("components/MultiplayerPanel.tsx", "utf8");
const networkStyles = readFileSync("app/interfaces/network.css", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
const interfaceDesign = readFileSync("INTERFACE_DESIGN.md", "utf8");
const sponsorHardware = readFileSync("components/panem/SponsorHardwareConsole.tsx", "utf8");
const sponsorHardwareStyles = readFileSync("app/interfaces/sponsor-hardware.css", "utf8");
const stationReimaginedStyles = readFileSync("app/interfaces/panem-station-reimagined.css", "utf8");
const arenaCss = readFileSync("app/interfaces/arena.css", "utf8");
const gameMonitor = readFileSync("components/panem/PanemGameMonitor.tsx", "utf8");
const commandModules = readFileSync("components/panem/PanemCommandModules.tsx", "utf8");
const mentorExpansion = readFileSync("components/panem/PanemMentorExpansion.tsx", "utf8");
const arenaBroadcastSource = readFileSync("components/panem/ArenaBroadcast.tsx", "utf8");
const narrative = readFileSync("lib/narrative.ts", "utf8");
const multiplayerChatMigration = readFileSync("supabase/migrations/20261211143948_multiplayer_human_chat.sql", "utf8");

const errors = [];

const stationMarkupStart = page.indexOf("mentorExpansion={");
const stationMarkupEnd = page.indexOf("gameHardwareStatus={", stationMarkupStart);
const stationMarkup = stationMarkupStart >= 0 && stationMarkupEnd > stationMarkupStart
  ? page.slice(stationMarkupStart, stationMarkupEnd)
  : "";
if (!page.includes('stationMode={edition === "pc"}') ||
    !terminalShell.includes("panem-station-masthead") ||
    !terminalShell.includes('stationMode ? " is-station-panem"') ||
    !pcStyles.includes("--station-header-height") ||
    !pcStyles.includes('"masthead masthead masthead" "side display expansion" "controls controls controls"')) {
  errors.push("La Station Panem doit posséder son châssis dédié, son bandeau matériel et ses trois périphériques raccordés.");
}
if (!stationMarkup.includes("disabled={!computerPoweredOn}") || stationMarkup.includes("disabled={!computerPoweredOn || !isGameExperience}")) {
  errors.push("Les huit modules physiques E-08 doivent être sélectionnables dès le démarrage, même sans édition active.");
}
if (!mentorExpansion.includes("8 MODULES INSTALLÉS · BUS RACCORDÉ") ||
    !sponsorHardwareStyles.includes("liaison visible vers le châssis central") ||
    !sponsorHardwareStyles.includes("panem-mentor-expansion::before")) {
  errors.push("Le rack E-08 doit être un périphérique matériel permanent, raccordé et visible.");
}


const gameMonitorChecks = [
  [terminalShell.includes("<strong>TRIBUT</strong>") && terminalShell.includes("<strong>LIN</strong>") && !terminalShell.includes("gameToolsAvailable"), "Les commandes physiques du terminal doivent rester visibles hors partie."],
  [terminalShell.includes("gameMonitorOverlay") && terminalShell.includes("panem-game-monitor-layer"), "Le panneau de suivi doit s'ouvrir dans la vitre du terminal."],
  [gameMonitor.includes("panem-lin-chat-window") && gameMonitor.includes("DISTRICT") && gameMonitor.includes('{isMultiplayer && (') && gameMonitor.includes('channelName="global"') && !gameMonitor.includes("createMentorProfiles"), "LIN doit réserver GLOBAL au multijoueur et garder DISTRICT dans les trois modes."],
  [!arenaBroadcastSource.includes("TacticalArenaMap") && !arenaBroadcastSource.includes("arena-broadcast-tactical-panel") && !existsSync("components/panem/TacticalArenaMap.tsx"), "Aucune carte ou position de tribut ne doit être affichée dans les trois modes."],
  [gameMonitor.includes("mentorDistrict") && gameMonitor.includes("panem-tribute-dossiers"), "Le dossier TRIBUT doit être limité au district mentor."],
  [gameMonitor.includes("eventInvolves") && gameMonitor.includes("simulation.events"), "Le dossier TRIBUT doit reprendre toutes les étapes réelles du journal."],
  [!model.includes("tacticalMap") && !model.includes("mapCellX") && !model.includes("mapX?: number") && !narrative.includes("moveArenaTribute") && !existsSync("lib/arena-map.ts"), "Le moteur et les sauvegardes ne doivent plus stocker de carte ni de coordonnées de tributs."],
  [!arenaCss.includes("arena-tactical-") && !sponsorHardwareStyles.includes("panem-live-map") && !sponsorHardwareStyles.includes("panem-game-map-marker"), "Aucun habillage CSS de carte ou de marqueurs de tributs ne doit subsister."],
  [sponsorHardwareStyles.includes("grid-template-rows: 44px minmax(0, 1fr)") && sponsorHardwareStyles.includes("min-height: 40px"), "Le bouton de fermeture LIN doit rester accessible au toucher."],
  [gameMonitor.includes("PanemMonitorStandby") && gameMonitor.includes("MONITEUR DE L’ARÈNE"), "Le moniteur doit afficher une veille Panem lorsqu'aucune partie n'est active."],
  [gameMonitor.includes("GLOBAL") && gameMonitor.includes("DISTRICT") && gameMonitor.includes("panem-lin-tabs") && !gameMonitor.slice(gameMonitor.indexOf("function LiveArenaView"), gameMonitor.indexOf("function TributeDistrictView")).includes("JOURNAL"), "LIN doit proposer exclusivement les salons Global et District ; le journal reste un module séparé."],
  [multiplayerChatMigration.includes("hg_room_messages_mentor_read") && multiplayerChatMigration.includes("hg_room_messages_mentor_insert") && multiplayerChatMigration.includes("send_hg_room_message") && multiplayerChatMigration.includes("simulation_id") && gameMonitor.includes("p_simulation_id: simulationId") && gameMonitor.includes('table: "hg_room_messages"'), "Les salons humains doivent être persistants et protégés par le district de mentor."],
  [mobileStyles.includes("max-width: 430px") && mobileStyles.includes("panem-computer-drive-slot") && mobileStyles.includes("panem-computer-volume-readout") && mobileStyles.includes("@media (orientation: landscape)") && page.includes("MODE PORTRAIT UNIQUEMENT"), "La façade Android doit rester tactile en portrait et bloquer l'interface en paysage."]
];
for (const [passed, message] of gameMonitorChecks) if (!passed) errors.push(message);

const gameInterface = readFileSync("app/interfaces/game-interface-redesign.css", "utf8");
const gameInterfaceRequirements = [
  ".panem-reference-panel",
  ".archive-station",
  ".district-broadcast-station",
  ".reaping-broadcast-studio",
  ".arena-mentor-console",
  ".multiplayer-content[hidden]",
  ".solo-district-roster",
  ".memorial-station",
  ".capitol-regie-studio",
  ".editor-modal",
  ".tribute-cropper-panel"
];
if (!layout.includes("./interfaces/game-interface-redesign.css") ||
    gameInterfaceRequirements.some((token) => !gameInterface.includes(token))) {
  errors.push("La refonte doit couvrir les rubriques du jeu, les formulaires et les fenêtres dans une feuille dédiée chargée dans la vitre.");
}
const gameMonitorStyles = gameInterface;
for (const token of [
  ".panem-game-monitor-layer",
  ".panem-game-monitor-content",
  ".panem-command-view",
  ".panem-lin-chat-window",
  ".panem-tribute-dossiers",
  "font-size: 11px"
]) {
  if (!gameMonitorStyles.includes(token)) errors.push("Moniteur mentor TRIBUT/LIN et lisibilité de son contenu incomplets : " + token + ".");
}
if (!arenaBroadcastSource.includes("CELLULE DU MENTOR") ||
    !arenaBroadcastSource.includes("mentorDistrict") ||
    !arenaBroadcastSource.includes("JOURNAL DES FAITS PUBLICS") ||
    !arenaBroadcastSource.includes("Aucun état de santé chiffré") ||
    arenaBroadcastSource.includes("TacticalArenaMap") ||
    arenaBroadcastSource.includes("health-bar") ||
    arenaBroadcastSource.includes("hunger-bar") ||
    arenaBroadcastSource.includes("thirst-bar")) {
  errors.push("L'écran de partie doit présenter les faits publics du district mentor sans HUD de survie ni position inventée.");
}
if (!gameInterface.includes(".panem-computer-viewport:has(.arena-mentor-console)") ||
    !gameInterface.includes("overflow-y: auto !important") ||
    !gameInterface.includes(".arena-mentor-console") ||
    !gameInterface.includes("multiplayer-content[hidden]")) {
  errors.push("La cellule de mentor doit défiler dans la vitre 4:3 et le panneau Multijoueur doit rester masqué hors de sa rubrique.");
}


const mentorModuleLabels = ["OBSERVATION", "SANTÉ", "ÉQUIPE", "STRATÉGIE", "ARÈNE", "ÉVÉNEMENTS", "JOURNAL", "ARCHIVES"];
if (!mentorExpansion.includes("8 MODULES INSTALLÉS · BUS RACCORDÉ") ||
    mentorModuleLabels.some(label => !mentorExpansion.includes('label: "' + label + '"')) ||
    !mentorExpansion.includes("onSelect(module.view)") ||
    !mentorExpansion.includes("aria-pressed={selected}") ||
    !terminalShell.includes("mentorExpansion?: ReactNode") ||
    !terminalShell.includes('mentorExpansion ? " has-mentor-expansion"') ||
    !terminalShell.includes("{mentorExpansion}") ||
    terminalShell.includes("extensionOpen") ||
    terminalShell.includes("panem-command-extension-bank") ||
    !page.includes("PanemMentorExpansion") ||
    !pcStyles.includes("has-mentor-expansion") ||
    !pcStyles.includes('"side display expansion"') ||
    !sponsorHardwareStyles.includes(".panem-mentor-expansion")) {
  errors.push("Les huit modules de mentor doivent être huit commandes physiques d'un périphérique extérieur fixe, raccordé au PC Panem, sans menu flottant.");
}
if (commandModules.includes("entry.inventory") || commandModules.includes("entry.needs") ||
    commandModules.includes("entry.wounds") || commandModules.includes("entry.equipment")) {
  errors.push("Les modules du mentor ne doivent pas exposer l'inventaire, les besoins ou l'équipement privé du tribut.");
}


const screens = [
  { id: "foundation", name: "Archives nationales", wrapper: "archive-station", marker: ".archive-film-reel", file: "app/interfaces/archives.css" },
  { id: "districts", name: "Districts", wrapper: "district-broadcast-station", marker: ".district-tuning-console", file: "app/interfaces/districts.css" },
  { id: "tributes", name: "Tributs", wrapper: "reaping-broadcast-studio", marker: ".reaping-contact-sheet", file: "app/interfaces/tributes.css" },
  { id: "simulation", name: "Arène", wrapper: "arena-live-studio", marker: ".arena-broadcast-opening", file: "app/interfaces/arena.css" },
  { id: "multiplayer", name: "Réseau national", wrapper: "multiplayer-content", marker: ".national-switchboard", file: "app/interfaces/network.css" },
  { id: "settings", name: "Régie", wrapper: "capitol-regie-studio", marker: ".regie-control-board", file: "app/interfaces/settings.css" }
];


if (!terminalShell.includes("panem-computer-display") || !terminalShell.includes("panem-terminal-station") || !terminalShell.includes("panem-computer-base")) {
  errors.push("La structure du terminal Panem est absente.");
}
if (terminalShell.includes("panem-computer-keyboard") || terminalShell.includes("KEY_ROWS")) {
  errors.push("Un clavier simulé est encore présent dans le terminal.");
}
if (!terminalShell.includes("panem-computer-controls")) {
  errors.push("Les commandes du terminal sont absentes.");
}
if (!terminalShell.includes("onPowerToggle") ||
    !terminalShell.includes('role="switch"') ||
    !terminalShell.includes("aria-checked={computerPoweredOn}") ||
    terminalShell.includes("disabled={computerPoweredOn}") ||
    !terminalShell.includes("Éteindre l’ordinateur") ||
    !page.includes("function powerOffComputer()") ||
    !page.includes("function toggleComputerPower()")) {
  errors.push("Le bouton de façade doit permettre d'éteindre puis de rallumer le PC.");
}
if (!terminalShell.includes("panem-computer-volume") ||
    !terminalShell.includes("onVolumeDown") ||
    !terminalShell.includes("onVolumeUp") ||
    !page.includes("function changeGameVolume(delta: number)") ||
    !page.includes("media.volume = gameVolume / 100")) {
  errors.push("Le réglage de volume de façade doit agir sur les sons et les médias du jeu.");
}
if (!page.includes("<PanemTerminalShell") || !page.includes("panem-boot-sequence") || !terminalShell.includes("data-interface={activeChannel}") || !terminalShell.includes("scene-interface--")) {
  errors.push("Le terminal doit identifier la rubrique active et intégrer le démarrage cathodique.");
}
if (!layout.includes('./interfaces/shared.css')) {
  errors.push("La feuille de structure commune des interfaces n’est pas chargée.");
}
if (!layout.includes("./interfaces/panem-terminal.css")) {
  errors.push("La feuille de style du terminal Panem n’est pas chargée.");
}
if (!layout.includes("./interfaces/panem-station-reimagined.css") ||
    !stationReimaginedStyles.includes(".panem-terminal-station.is-station-panem") ||
    !stationReimaginedStyles.includes(".panem-power-switch-track") ||
    !stationReimaginedStyles.includes(".panem-home-console")) {
  errors.push("La nouvelle identité visuelle de la Station Panem doit être chargée.");
}
if (!page.includes('key?.startsWith("hunger-games-")') ||
    !page.includes('const [deviceStoragePrepared] = useState(() =>') ||
    !page.includes('if (edition === "pc" && typeof window !== "undefined")') ||
    !page.includes("{deviceStoragePrepared && (")) {
  errors.push("Le démarrage PC doit purger les anciennes sauvegardes locales avant le montage multijoueur.");
}
if (!workflow.includes("node scripts/check-interface-design.mjs")) {
  errors.push("Le contrôle anti-régression des interfaces n’est pas lancé par GitHub Actions.");
}

for (const screen of screens) {
  const source = screen.id === "multiplayer" ? multiplayer : page;
  if (!source.includes(screen.wrapper)) {
    errors.push(`${screen.name} : conteneur JSX manquant (${screen.wrapper}).`);
  }
  if (!existsSync(screen.file)) {
    errors.push(`${screen.name} : feuille de style manquante (${screen.file}).`);
    continue;
  }
  const styles = readFileSync(screen.file, "utf8");
  if (!styles.includes(`.scene-interface--${screen.id}`) || !styles.includes(screen.marker)) {
    errors.push(`${screen.name} : composition dédiée absente de ${screen.file}.`);
  }
  if (!layout.includes(`./interfaces/${screen.file.split("/").at(-1)}`)) {
    errors.push(`${screen.name} : feuille non importée dans app/layout.tsx.`);
  }
}


if (!page.includes('introPhase === "title"') || !page.includes("crt-entry-image-button") || !page.includes("function closeIntro()")) {
  errors.push("L’écran-titre d’introduction et son emblème d’entrée doivent rester présents.");
}
if (!page.includes('introPhase === "boot"') || !page.includes('setIntroPhase("title")')) {
  errors.push("La nouvelle animation de démarrage doit précéder l’écran-titre, sans le supprimer.");
}
if (!terminalStyles.includes('grid-template-areas:"header header" "rail display" "controls controls"') || !terminalStyles.includes("grid-area:controls")) {
  errors.push("La coque terminale et son bandeau inférieur doivent partager la même grille.");
}
if (!terminalStyles.includes("@media (pointer:coarse) and (orientation:portrait)") || !terminalStyles.includes("@media (pointer:coarse) and (orientation:landscape)")) {
  errors.push("Les dispositions portables portrait et paysage doivent être définies.");
}


if (!page.includes("panem-os-panel") || !page.includes("panem-os-menu-options") || !page.includes("panem-os-option")) {
  errors.push("Le menu principal doit être composé comme un écran de terminal textuel.");
}
if (!page.includes('useState<RulesGuideSection>("modes")') ||
    !page.includes('useState<DistrictGuideSectionId>("identity")') ||
    !page.includes('useState<ArenaGuideSection>("overview")') ||
    !page.includes('useState<SponsorGuideSection>("principles")') ||
    !page.includes("DISTRICT_ENCYCLOPEDIA.map") ||
    !page.includes("DISTRICT_GUIDE_SECTIONS.map") ||
    !page.includes("selectedDistrictWiki[districtWikiSection]") ||
    !page.includes("SPONSOR_GIFTS.filter(gift => gift.category === sponsorGuideCategory)") ||
    !page.includes("selectedArenaWikiBiome.resources.map") ||
    !readFileSync("app/interfaces/panem-terminal-game.css", "utf8").includes(".panem-reference-subnav") ||
    !readFileSync("app/interfaces/panem-terminal-game.css", "utf8").includes(".panem-reference-district-selector")) {
  errors.push("Les guides doivent être découpés en sous-rubriques sélectionnables, sans dérouler toutes les fiches.");
}
if (!existsSync("lib/district-encyclopedia.ts")) errors.push("L'encyclopédie documentée des douze districts est absente.");

if (!page.includes('useState<Tab>("home")') ||
    !page.includes('onClick={() => navigateTo("dashboard")}>') ||
    !page.includes('onClick={() => navigateTo("rules")}>') ||
    !page.includes('onClick={() => navigateTo("district-guide")}>') ||
    !page.includes('onClick={() => navigateTo("arena-guide")}>') ||
    !page.includes('onClick={() => navigateTo("sponsors-guide")}>')) {
  errors.push("L'accueil doit présenter les cinq rubriques du PC, dont quatre guides documentaires.");
}
for (const reference of ["panem-reference-rules", "panem-reference-districts", "panem-reference-arena", "panem-reference-sponsors"]) {
  if (!page.includes(reference)) errors.push("Page documentaire manquante : " + reference + ".");
}
if (!page.includes("DISTRICT_PROFILES.map") || !page.includes("BIOME_LIBRARY.map") || !page.includes("SPONSOR_GIFTS.filter")) {
  errors.push("Les guides doivent être alimentés par les catalogues du jeu existants.");
}
const internalNavigationStart = page.indexOf('<nav className="hunger-games-workspace-nav"');
const internalNavigationEnd = page.indexOf("</nav>", internalNavigationStart);
const internalNavigation = internalNavigationStart >= 0 && internalNavigationEnd >= 0
  ? page.slice(internalNavigationStart, internalNavigationEnd)
  : "";
const internalNavigationButtons = (internalNavigation.match(/<button/g) || []).length;
if (!page.includes("function navigateTo(nextTab: Tab)") ||
    !page.includes("function navigateBack()") ||
    !page.includes('window.addEventListener("popstate", handleBrowserBack)') ||
    !internalNavigation.includes("onClick={navigateBack}") ||
    !internalNavigation.includes("← RETOUR") ||
    !internalNavigation.includes('onClick={() => navigateTo("home")}') ||
    !internalNavigation.includes("⌂ MENU") ||
    internalNavigationButtons !== 2) {
  errors.push("Chaque rubrique doit proposer le retour à l’écran précédent, le raccourci Menu et la prise en charge du bouton Retour du navigateur.");
}
const internalNavigationStyleStart = sponsorHardwareStyles.indexOf(".panem-terminal-station .hunger-games-workspace-nav {");
const internalNavigationStyleEnd = sponsorHardwareStyles.indexOf("}", internalNavigationStyleStart);
const internalNavigationStyles = internalNavigationStyleStart >= 0 && internalNavigationStyleEnd >= 0
  ? sponsorHardwareStyles.slice(internalNavigationStyleStart, internalNavigationStyleEnd)
  : "";
if (!internalNavigationStyles.includes("justify-content: flex-start")) {
  errors.push("Les commandes de navigation interne doivent rester alignées à gauche.");
}
if (page.includes("hunger-games-mode-choice") || page.includes("hunger-games-mode-choices")) {
  errors.push("Les anciennes cartes modernes Solo/Multi sont encore présentes.");
}
if (!terminalStyles.includes(".panem-os-panel") || !terminalStyles.includes(".panem-os-option") || !terminalStyles.includes("panem-os-cursor-blink")) {
  errors.push("Le thème phosphore et le curseur du menu terminal ne sont pas définis.");
}
if (!page.includes('onClick={() => switchGameMode("solo")}') || !page.includes('onClick={() => switchGameMode("multijoueur")}')) {
  errors.push("Les options du terminal doivent toujours lancer les modes Solo et Multi existants.");
}


if (!page.includes('const [introVisible, setIntroVisible] = useState(false);') || !page.includes("function powerOnComputer()")) {
  errors.push("Le terminal doit rester éteint jusqu'à l'appui sur le bouton DÉMARRAGE.");
}
if (!terminalShell.includes("panem-computer-control--sound") || !terminalShell.includes("panem-computer-control--power")) {
  errors.push("Les commandes physiques SON et DÉMARRAGE doivent rester sur la coque.");
}
if (terminalShell.includes("panem-computer-sidebar") || terminalShell.includes("RÉPERTOIRE") || terminalShell.includes("PROGRAMMES")) {
  errors.push("Le panneau Répertoire/Programmes doit être absent de la coque.");
}
if (!page.includes("gameSoundEnabled") ||
    !page.includes("muted={!gameSoundEnabled}") ||
    !page.includes("media.volume = gameVolume / 100") ||
    !page.includes("media.muted = !canPlaySound") ||
    !page.includes("function changeGameVolume(delta: number)")) {
  errors.push("Les commandes SON et VOL de la coque doivent contrôler les vidéos et les effets audio du jeu.");
}
if (page.includes("crt-sound-button") || page.includes("toggleIntroSound")) {
  errors.push("Aucun bouton SON secondaire ne doit apparaître dans l'écran du terminal.");
}
if (!terminalStyles.includes('grid-template-areas:"header" "display" "controls"')) {
  errors.push("L'écran cathodique doit occuper la coque complète sans rail de programmes.");
}

if (page.includes("cannonSoundEnabled") || page.includes("toggleCannonSound")) {
  errors.push("Le canon ne doit pas avoir un interrupteur sonore séparé du bouton SON général.");
}
if (!page.includes("function toggleGameSound()") || !page.includes("onToggleSound={toggleGameSound}")) {
  errors.push("Le bouton physique SON doit appeler l'interrupteur audio général.");
}

const arenaStyles = readFileSync("app/interfaces/arena.css", "utf8");
const terminalGameStyles = readFileSync("app/interfaces/panem-terminal-game.css", "utf8");
if (!layout.includes('./interfaces/panem-terminal-game.css')) {
  errors.push("La charte terminal globale n'est pas chargée après les styles des écrans.");
}
for (const token of [
  "hunger-games-workspace-nav",
  "archive-station", "district-broadcast-station", "reaping-broadcast-studio",
  "arena-live-studio", "multiplayer-content", "capitol-regie-studio",
  "modal-backdrop", "editor-modal", "form-grid", "simulation-timeline"
]) {
  if (!terminalGameStyles.includes(token)) errors.push("Charte terminal incomplète : " + token + ".");
}
if (!terminalGameStyles.includes("@media (max-width:760px)") ||
    !terminalGameStyles.includes("@media (orientation:landscape) and (max-height:560px)")) {
  errors.push("La charte terminal doit couvrir les formats téléphone portrait et paysage.");
}

const hardwareStyles = readFileSync("app/interfaces/panem-computer-hardware.css", "utf8");
if (!layout.includes('./interfaces/panem-computer-hardware.css')) {
  errors.push("La coque matérielle épurée n'est pas chargée en dernier.");
}
for (const decorativeText of [
  "CAPITOL COMPUTING DIVISION", "ORDINATEUR CENTRAL", "SYSTÈME OPÉRATIONNEL",
  "SESSION ACTIVE", "JEUX DE LA FAIM · PANEM", "V. 50.01",
  "CAPITOL CENTRAL SYSTEM", "ORDRE · PROSPÉRITÉ · UNITÉ"
]) {
  if (terminalShell.includes(decorativeText)) errors.push("Texte décoratif répété encore présent sur la coque : " + decorativeText);
}
for (const removedElement of [
  "panem-computer-header", "panem-computer-screenbar", "panem-computer-screen-foot",
  "panem-computer-display-top", "panem-computer-base-status", "panem-computer-maker"
]) {
  if (terminalShell.includes(removedElement)) errors.push("Élément de coque superflu encore présent : " + removedElement);
}
if (!terminalShell.includes("<span>PANEM</span>") ||
    !terminalShell.includes("<strong>SON</strong>") ||
    !terminalShell.includes("ALIMENTATION") ||
    !terminalShell.includes("ON · CIRCUIT ACTIF") ||
    !terminalShell.includes("OFF · CIRCUIT COUPÉ") ||
    !terminalShell.includes("panem-computer-volume-readout")) {
  errors.push("La coque doit conserver sa marque, les commandes SON/VOL et l'interrupteur marche-arrêt.");
}
if (!hardwareStyles.includes('grid-template-areas:"display" "controls"') ||
    !hardwareStyles.includes("panem-computer-display-brand") ||
    !hardwareStyles.includes("panem-computer-control--sound") ||
    !hardwareStyles.includes("panem-computer-control--power")) {
  errors.push("La nouvelle coque CRT minimaliste est incomplète.");
}
const bootStart = page.indexOf('{introPhase === "boot" && (');
const bootEnd = page.indexOf('{introPhase === "title" && (', bootStart);
const bootMarkup = page.slice(bootStart, bootEnd);
const bootLineCount = (bootMarkup.match(/className="panem-boot-line"/g) || []).length;
if (!bootMarkup.includes("DÉMARRAGE DU SYSTÈME") ||
    !bootMarkup.includes("PANEM / TERMINAL CENTRAL") ||
    !bootMarkup.includes("panem-boot-lines") ||
    !bootMarkup.includes("panem-boot-progress") ||
    !bootMarkup.includes("panem-boot-prompt") ||
    bootLineCount !== 6 ||
    !page.includes('setIntroPhase("title"), 5200')) {
  errors.push("Le démarrage doit présenter une vraie séquence textuelle de terminal, six états successifs et un temps de chargement cohérent.");
}
if (page.includes('<footer className="site-footer">')) {
  errors.push("Le pied de page répète la marque dans l'écran du jeu.");
}
const mainMenuStart = page.indexOf('{activeTab === "home" && (');
const mainMenuEnd = page.indexOf('{activeTab === "rules" && (', mainMenuStart);
const mainMenuMarkup = page.slice(mainMenuStart, mainMenuEnd);
if (mainMenuMarkup.includes("panem-os-system-line") || mainMenuMarkup.includes("panem-os-information") ||
    mainMenuMarkup.includes("panem-os-status") || mainMenuMarkup.includes("ROM 50.01")) {
  errors.push("Le menu principal contient encore les états et identifiants décoratifs supprimés.");
}


const tributeMarkupStart = page.indexOf('className="content reaping-broadcast-studio tribute-terminal"');
const tributeMarkupEnd = page.indexOf('activeTab === "simulation"', tributeMarkupStart);
const tributeMarkup = page.slice(tributeMarkupStart, tributeMarkupEnd);
for (const required of [
  "tribute-terminal-heading", "tribute-terminal-tools", "tribute-terminal-list",
  "tribute-terminal-portrait", "tribute-terminal-name", "tribute-terminal-district",
  "tribute-terminal-state", "onClick={() => openEditor(tribute)}", "onClick={addTribute}",
  "exportTributes", "importTributes", "districtFilter", "setSearch"
]) {
  if (!tributeMarkup.includes(required)) errors.push("Rubrique Tributs : élément utile absent (" + required + ").");
}
for (const removed of [
  "reaping-poster", "reaping-feature", "reaping-poster-stats", "reaping-roster-line",
  "reaping-frame-aptitudes", "reaping-frame-open", "PREMIER DOSSIER À L’AFFICHE",
  "IDENTIFIÉS", "RETENUS", "EN RÉSERVE"
]) {
  if (tributeMarkup.includes(removed)) errors.push("Rubrique Tributs : information décorative encore présente (" + removed + ").");
}
const tributeHardwareStyles = readFileSync("app/interfaces/panem-computer-hardware.css", "utf8");
for (const style of ["tribute-terminal-list", "tribute-terminal-row", "tribute-terminal-tools", "@media (max-width:760px)"]) {
  if (!tributeHardwareStyles.includes(style)) errors.push("Style minimal de la rubrique Tributs absent (" + style + ").");
}


if (terminalStyles.includes("Introduction plus discrète") ||
    terminalStyles.includes("font-size:clamp(19px,2.7vw,35px)") ||
    terminalStyles.includes("width:min(48%,560px)")) {
  errors.push("Les tailles réduites de l'introduction n'ont pas été retirées.");
}
if (!terminalGameStyles.includes(".panem-terminal-station:not(:has(.crt-intro))")) {
  errors.push("Le thème terminal des pages ne doit pas réduire les polices de l'introduction.");
}
const lockscreenTitleStyle = ".panem-terminal-station .panem-computer-screen-overlay .crt-intro .crt-title-identity";
const accessibleSubnavRequired = [
  "--hg-green:#eadfc8",
  "--reference-green:#fff1d2",
  "--reference-dim:#dfcfad",
  ".panem-reference-panel .panem-reference-subnav button.is-active",
  "background:rgba(20,59,111,.72) !important",
  "color:#2c271f !important",
  ".hunger-games-workspace-nav button.is-active"
];
for (const required of accessibleSubnavRequired) {
  if (!terminalGameStyles.includes(required)) errors.push("Les onglets et sous-écrans doivent utiliser la nouvelle palette ivoire et or (" + required + ").");
}
if (terminalGameStyles.includes("--reference-green:#c2d6a5") ||
    terminalGameStyles.includes("rgba(165,197,126,.13)") ||
    terminalGameStyles.includes("background:#263b27")) {
  errors.push("Une ancienne couleur verte reste présente dans les onglets ou états actifs du terminal.");
}

if (!page.includes('const introTitle = "L’EXPIATION";') ||
    !page.includes('<h1>{introTitle}</h1>') ||
    !page.includes('src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"') ||
    page.includes("brandTitle") ||
    page.includes("brandSubtitle") ||
    !terminalGameStyles.includes(lockscreenTitleStyle) ||
    terminalGameStyles.includes(".panem-terminal-station .panem-program-content .crt-intro")) {
  errors.push("L’écran de verrouillage doit conserver le titre fixe L’EXPIATION, le sceau Panem d’origine et ses styles dans la couche CRT indépendante.");
}
if (!page.includes('const introTitle = "L’EXPIATION";') ||
    !page.includes('<h1>{introTitle}</h1>') ||
    !page.includes('src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"') ||
    page.includes("brandTitle") ||
    page.includes("brandSubtitle") ||
    !terminalGameStyles.includes("--hg-screen:#123b73") ||
    !hardwareStyles.includes("--terminal-glass:#123b73")) {
  errors.push("Le verrouillage doit garder son identité Panem et l'écran du PC doit avoir un fond bleu.");
}

const districtsStart = page.indexOf('activeTab === "districts" && (');
const districtsEnd = page.indexOf('activeTab === "tributes"', districtsStart);
const districtsMarkup = page.slice(districtsStart, districtsEnd);
if (!districtsMarkup.includes("district-tribute-directory") ||
    !districtsMarkup.includes("registeredDistrictTributes") ||
    !districtsMarkup.includes("district-tribute-directory-card") ||
    !districtsMarkup.includes("district-module-tabs") ||
    !districtsMarkup.includes("registeredReserveTributes") ||
    !districtsMarkup.includes("addReserveTribute") ||
    !districtsMarkup.includes("assignReserveTribute")) {
  errors.push("Districts doit séparer le dossier du personnage affecté et l'onglet des tributs enregistrés en réserve.");
}
if (!tributeMarkup.includes("tribute-terminal-district-number") ||
    tributeMarkup.includes("profile.emblem")) {
  errors.push("La liste des tributs doit afficher un numéro, pas un emblème de district.");
}
if (page.includes("sponsor-district-seal") ||
    page.includes("sponsor-district-number")) {
  errors.push("Les marqueurs de carte de sponsoring ne doivent plus être intégrés à la retransmission principale.");
}
const editorPageIndex = page.indexOf("solo-tribute-editor-page");
const editorOverlayIndex = page.indexOf("panem-terminal-editor-overlay");
const shellCloseIndex = page.indexOf("</PanemTerminalShell>");
if (editorPageIndex < 0 || shellCloseIndex < 0 || editorPageIndex > shellCloseIndex) {
  errors.push("La création Solo doit être une page dédiée rendue à l'intérieur du PC.");
}
if (editorOverlayIndex < 0 ||
    !hardwareStyles.includes(".solo-tribute-editor-page") ||
    !hardwareStyles.includes(".editor-modal-page") ||
    !hardwareStyles.includes("orientation:landscape")) {
  errors.push("L'édition Solo doit rester une vraie page responsive, sans fenêtre flottante.");
}

/* Anti-régression : cadrage complet des vidéos et sceau sans plaque verte. */
if (!terminalGameStyles.includes("object-fit: cover !important") ||
    terminalGameStyles.includes("object-fit: contain !important") ||
    !terminalGameStyles.includes(".intro-screen.crt-intro .crt-broadcast-video") ||
    !terminalGameStyles.includes(".panem-terminal-station .archive-film-video") ||
    !arenaStyles.includes(".arena-opening-landscape-still") ||
    !networkStyles.includes(".national-switchboard") ||
    terminalGameStyles.includes("national-switchboard-static")) {
  errors.push("Les médias existants doivent rester cadrés ; le réseau ne doit pas dépendre d'une vidéo décorative ajoutée.");
}
if (!page.includes('src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"') ||
    page.includes("crt-remove-green-emblem-background") ||
    page.includes("crt-filter-definitions") ||
    !terminalGameStyles.includes(".crt-entry-image {\n  filter: none !important;") ||
    terminalGameStyles.includes("filter: url(#crt-remove-green-emblem-background)")) {
  errors.push("Le sceau Panem doit afficher le PNG d'origine avec sa transparence native, sans masque ni fond ajouté.");
}
if (!page.includes("<h1>{introTitle}</h1>") ||
    page.includes("crtTitleFirstIRef") ||
    page.includes("crtEntryAnchor") ||
    page.includes("crt-title-entry-anchor")) {
  errors.push("Le titre du verrouillage doit rester un seul texte, sans séparation sur la lettre I.");
}
if (!terminalGameStyles.includes("white-space: nowrap !important") ||
    !terminalGameStyles.includes("font-size: clamp(16px, 2.6vw, 32px) !important") ||
    !terminalGameStyles.includes("width: clamp(100px, 9vw, 128px) !important") ||
    !terminalGameStyles.includes("top: 60% !important") ||
    !terminalGameStyles.includes("left: 26% !important")) {
  errors.push("Le titre et le sceau du verrouillage doivent être lisibles et visibles dans le tube 4:3.");
}
if (!page.includes('src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"') ||
    page.includes("crt-remove-green-emblem-background") ||
    page.includes("crt-filter-definitions") ||
    terminalGameStyles.includes("crt-remove-green-emblem-background")) {
  errors.push("Le sceau doit utiliser le PNG d'origine sans filtre qui écrase sa transparence native.");
}
if (!terminalGameStyles.includes("font-size: clamp(11px, 1.55vw, 19px) !important") ||
    !terminalGameStyles.includes("line-height: 1.48 !important")) {
  errors.push("Le slogan du verrouillage doit rester bien lisible dans le tube 4:3.");
}
if (globalStyles.includes("crt-title-entry-anchor") ||
    globalStyles.includes("--crt-entry-anchor-left")) {
  errors.push("L'ancien ancrage dynamique du logo ne doit pas revenir.");
}

/* Anti-régression : les surfaces visibles des deux écrans cathodiques restent en 4:3. */
if (!hardwareStyles.includes("--terminal-screen-height") ||
    !hardwareStyles.includes("--terminal-screen-height) * 1.333333") ||
    !hardwareStyles.includes('grid-template-areas: "display" "controls" !important') ||
    !hardwareStyles.includes("orientation: portrait") ||
    !hardwareStyles.includes("orientation: landscape")) {
  errors.push("Le moniteur du PC doit conserver une surface 4:3 sur PC et Android.");
}
if (!hardwareStyles.includes(".panem-terminal-station .crt-intro .crt-tube") ||
    !hardwareStyles.includes("inset:0 !important") ||
    !hardwareStyles.includes("width:100% !important") ||
    !hardwareStyles.includes("height:100% !important") ||
    !hardwareStyles.includes("object-fit:cover !important") ||
    !hardwareStyles.includes(".panem-terminal-station .crt-intro > .crt-tube > .crt-skip-button")) {
  errors.push("L'introduction doit remplir la vitre 4:3 réelle et ancrer PASSER dans cette vitre.");
}

const sponsorGiftCatalogStart = page.indexOf('sponsorGuideSection === "catalog"');
const sponsorGiftCatalogEnd = page.indexOf("GUIDE DES PARRAINAGES", sponsorGiftCatalogStart);
const sponsorGiftCatalog = page.slice(sponsorGiftCatalogStart, sponsorGiftCatalogEnd);
if (!page.includes("sponsorGiftPageOpen") ||
    !sponsorGiftCatalog.includes("panem-reference-gift-page") ||
    !sponsorGiftCatalog.includes("panem-reference-gift-close") ||
    !sponsorGiftCatalog.includes("setSponsorGiftPageOpen(true)") ||
    !sponsorGiftCatalog.includes("setSponsorGiftPageOpen(false)") ||
    !page.includes('event.key === "Escape"') ||
    sponsorGiftCatalog.includes("panem-reference-selected-gift")) {
  errors.push("Le catalogue Sponsors doit ouvrir une fiche séparée, refermable par croix ou touche Échap.");
}
const introBroadcastStart = page.indexOf('{introPhase === "broadcast" && (');
const introBootStart = page.indexOf('{introPhase === "boot" && (', introBroadcastStart);
const introTitleStart = page.indexOf('{introPhase === "title" && (', introBootStart);
const introBroadcastMarkup = page.slice(introBroadcastStart, introBootStart);
const introAfterBroadcastMarkup = page.slice(introBootStart, introTitleStart);
const skipIntroStart = page.indexOf("function skipIntro()");
const skipIntroEnd = page.indexOf("function updateSetting", skipIntroStart);
const skipIntroFunction = page.slice(skipIntroStart, skipIntroEnd);
if (skipIntroStart < 0 || !skipIntroFunction.includes("startChannelChange();") ||
    skipIntroFunction.includes("closeIntro(") ||
    !introBroadcastMarkup.includes('onClick={skipIntro}') ||
    !introBroadcastMarkup.includes('className="crt-skip-button"') ||
    introAfterBroadcastMarkup.includes('onClick={skipIntro}') ||
    introAfterBroadcastMarkup.includes('className="crt-skip-button"') ||
    page.includes("CENTRE INFORMATIQUE DU CAPITOLE") ||
    page.includes("SESSION HG-01 · PANEM") ||
    page.includes("VEUILLEZ PATIENTER") ||
    !terminalGameStyles.includes("réservé à la séquence vidéo initiale")) {
  errors.push("Le bouton Passer doit exister uniquement pendant la vidéo d'introduction, puis disparaître au chargement et sur l'écran-titre.");
}
if (!hardwareStyles.includes("bottom:clamp(8px,1.8vw,14px) !important") ||
    !hardwareStyles.includes("right:clamp(8px,1.8vw,14px) !important") ||
    !hardwareStyles.includes("min-height:40px") ||
    !hardwareStyles.includes("pointer-events:auto !important")) {
  errors.push("Le bouton Passer doit rester visible, tactile et ancré en bas à droite de la vitre.");
}
if (!terminalGameStyles.includes(".panem-boot-line:nth-child(6)") ||
    !terminalGameStyles.includes("animation:panem-terminal-load 4.8s steps(24,end) forwards") ||
    !terminalGameStyles.includes(".panem-boot-prompt") ||
    !terminalGameStyles.includes("panem-terminal-prompt-in")) {
  errors.push("L'animation de chargement doit révéler progressivement les lignes, la progression et le curseur du terminal.");
}
if (!terminalGameStyles.includes("panem-reference-gift-page") ||
    !terminalGameStyles.includes("panem-reference-gift-close") ||
    !terminalGameStyles.includes("touch-action:manipulation") ||
    !terminalGameStyles.includes("@media (pointer:coarse)") ||
    !terminalGameStyles.includes("min-height:40px") ||
    !terminalGameStyles.includes("panem-computer-viewport button:active")) {
  errors.push("Le terminal doit conserver les fiches cadeaux et toutes ses commandes accessibles au toucher.");
}

/* Anti-régression tactile : l'intro est séparée du viewport scrollable, sans verrou tactile persistant. */
const viewportMarkupIndex = terminalShell.indexOf('className="panem-computer-viewport"');
const overlayMarkupIndex = terminalShell.indexOf('className="panem-computer-screen-overlay"');
const resetViewportStart = page.indexOf("function resetComputerViewport()");
const resetViewportFunction = page.slice(resetViewportStart, page.indexOf("function powerOnComputer()", resetViewportStart));
const powerOnFunction = page.slice(page.indexOf("function powerOnComputer()"), page.indexOf("function powerOffComputer()"));
const closeIntroFunction = page.slice(page.indexOf("function closeIntro()"), page.indexOf("function skipIntro()"));
if (!terminalShell.includes("screenOverlay?: ReactNode") ||
    viewportMarkupIndex < 0 ||
    overlayMarkupIndex < viewportMarkupIndex ||
    !page.includes("screenOverlay={introOverlay}") ||
    !page.includes("const introOverlay = introEnabled && introVisible ? (") ||
    page.includes("{introEnabled && introVisible && (") ||
    !hardwareStyles.includes(".panem-computer-screen-overlay") ||
    !hardwareStyles.includes("touch-action:pan-y !important") ||
    hardwareStyles.includes("touch-action:none !important") ||
    !hardwareStyles.includes("touch-action:manipulation !important") ||
    !hardwareStyles.includes("-webkit-overflow-scrolling:touch") ||
    !resetViewportFunction.includes("viewport.scrollTop = 0") ||
    !powerOnFunction.includes("resetComputerViewport();") ||
    !closeIntroFunction.includes("resetComputerViewport();")) {
  errors.push("L'introduction doit vivre hors de la zone défilante et laisser les commandes tactiles réactives après sa fermeture.");
}
if (page.includes("panem-control-room-monitor-bank") ||
    hardwareStyles.includes(".panem-control-monitor-glass") ||
    !page.includes('className="panem-os-menu"') ||
    !terminalShell.includes('className="panem-computer-viewport"') ||
    !terminalShell.includes('className="panem-computer-display"') ||
    !terminalShell.includes('className="panem-computer-base"') ||
    !terminalGameStyles.includes("background:var(--hg-screen) !important") ||
    !terminalGameStyles.includes("font:12px/1.48 \"Courier New\",Courier,monospace !important")) {
  errors.push("L'interface doit rester un PC cathodique complet avec un véritable terminal bleu, sans mini-régie décorative.");
}


/* Contraste des sélections : texte parent et descendants restent lisibles sur la bande claire. */
const selectionContrastSelector = ':is(button,a,[role="button"]):not(:disabled):is(:hover,:focus-visible,:active,[aria-pressed="true"],[aria-selected="true"],.selected,.is-active)';
if (!terminalGameStyles.includes(selectionContrastSelector) ||
    !terminalGameStyles.includes(selectionContrastSelector + " *") ||
    !terminalGameStyles.includes("background:#ddbf7e !important") ||
    !terminalGameStyles.includes("-webkit-text-fill-color:#2c271f !important") ||
    !terminalGameStyles.includes("body:has(.panem-terminal-station) .modal-backdrop button")) {
  errors.push("Les textes des boutons, districts et sous-écrans doivent conserver un contraste élevé dans tous les états de sélection, y compris les fenêtres.");
}


/* La navigation interne garde les intitulés seuls, sans faux raccourcis F1/F2/F3. */
if (terminalGameStyles.includes('content:"[F1]"') ||
    terminalGameStyles.includes('content:"[F2]"') ||
    terminalGameStyles.includes('content:"[F3]"')) {
  errors.push("Les faux raccourcis F1/F2/F3 ne doivent pas apparaître dans les onglets Accueil, Hunger Games, tributs ou arène.");
}


/* Cohérence complète : accueil noir, toutes les autres rubriques sur tube bleu. */
const terminalScreenTabs = [
  "home", "dashboard", "foundation", "districts", "tributes",
  "simulation", "multiplayer", "creative", "creative-records", "creative-arena", "creative-simulation", "memorial", "settings", "rules",
  "district-guide", "arena-guide", "sponsors-guide"
];
for (const tab of terminalScreenTabs) {
  if (!page.includes(`activeTab === "${tab}"`)) {
    errors.push("Écran terminal absent du parcours de navigation : " + tab + ".");
  }
}
if (!multiplayer.includes("multiplayer-content")) {
  errors.push("Le programme multijoueur n'est pas intégré à la surface terminal.");
}
for (const subView of [
  'useState<RulesGuideSection>("modes")',
  'useState<DistrictGuideSectionId>("identity")',
  'useState<ArenaGuideSection>("overview")',
  'useState<SponsorGuideSection>("principles")',
  "rulesGuideSection===id",
  "districtWikiSection===section.id",
  "arenaGuideSection===id",
  "sponsorGuideSection===id"
]) {
  if (!page.includes(subView)) errors.push("Sous-rubrique absente ou non sélectionnable : " + subView + ".");
}
const unifiedTerminalStyles = readFileSync("app/interfaces/panem-computer-hardware.css", "utf8");
for (const styleToken of [
  ".panem-terminal-station:not(:has(.panem-home-panel)):not(:has(.crt-intro)) .panem-computer-viewport",
  "--terminal-unified-screen:#123b73",
  "--terminal-unified-phosphor:#eadfc8",
  ".panem-reference-subnav",
  ".panem-reference-district-selector",
  ".panem-reference-choice-grid",
  ".panem-reference-gift-page",
  ".arena-biome-atlas",
  ".tribute-terminal-row",
  ".district-frequency",
  ".national-switchboard",
  ".modal-backdrop",
  ".editor-modal",
  ".multiplayer-content",
  "@media (max-width:760px)",
  "@media (orientation:landscape) and (max-height:560px)"
]) {
  if (!unifiedTerminalStyles.includes(styleToken)) {
    errors.push("Charte terminal non appliquée à tous les écrans/sous-écrans : " + styleToken + ".");
  }
}
if (!unifiedTerminalStyles.includes(".panem-terminal-station:has(.panem-home-panel) .panem-computer-viewport") ||
    !unifiedTerminalStyles.includes("#123b73 !important") ||
    unifiedTerminalStyles.includes("background:#020704 !important")) {
  errors.push("L'accueil et les autres rubriques doivent partager le même tube bleu.");
}
if (!unifiedTerminalStyles.includes("background:#ddbf7e !important") ||
    !unifiedTerminalStyles.includes("-webkit-text-fill-color:var(--terminal-unified-ink) !important")) {
  errors.push("La sélection dorée doit rester lisible dans tous les onglets et sous-onglets.");
}



/* Cohérence complète de la charte terminal, y compris les fenêtres et sous-rubriques. */
for (const token of [
  "--terminal-screen:#123b73;",
  "--terminal-ink:#eadfc8;",
  "--terminal-ink-strong:#fff1d2;",
  "--terminal-ink-muted:#dfcfad;",
  "--terminal-gold:#ddbf7e;",
  "--terminal-line:rgba(215,180,107,.46);",
  ".panem-reference-subnav button",
  ".panem-reference-district-selector button",
  ".panem-reference-choice-grid button",
  ".hunger-games-workspace-nav button",
  ".modal-backdrop",
  ".editor-modal",
  "content:none !important"
]) {
  if (!unifiedTerminalStyles.includes(token)) {
    errors.push("DA terminal commune incomplète : " + token + ".");
  }
}
for (const screen of [
  ".panem-os-panel",
  ".panem-reference-panel",
  ".archive-station",
  ".district-broadcast-station",
  ".reaping-broadcast-studio",
  ".tribute-terminal",
  ".arena-live-studio",
  ".multiplayer-content",
  ".capitol-regie-studio"
]) {
  if (!unifiedTerminalStyles.includes(screen)) {
    errors.push("Rubrique absente de la charte terminal commune : " + screen + ".");
  }
}
if (!unifiedTerminalStyles.includes("@media (max-width:760px)") ||
    !unifiedTerminalStyles.includes("@media (orientation:landscape) and (max-height:560px)")) {
  errors.push("La charte terminal doit couvrir les formats Android portrait et paysage.");
}
const biographySource = readFileSync("lib/tribute-biography.ts", "utf8");
const soloDistrictMarkupStart = page.indexOf('activeTab === "tributes" && gameMode === "solo"');
const soloDistrictMarkupEnd = page.indexOf('activeTab === "tributes" && gameMode === "multijoueur"', soloDistrictMarkupStart);
const soloDistrictMarkup = page.slice(soloDistrictMarkupStart, soloDistrictMarkupEnd);
for (const required of [
  "solo-district-roster-grid", "solo-district-card-portraits", "createTributeInDistrict",
  "openEditor(tribute)", "DISTRICT", "navigateTo(\"districts\")"
]) {
  if (!soloDistrictMarkup.includes(required)) errors.push("Parcours Solo par districts : élément absent (" + required + ").");
}
const districtDirectoryStart = page.indexOf('activeTab === "districts" && (');
const districtDirectoryEnd = page.indexOf('activeTab === "tributes"', districtDirectoryStart);
const districtDirectoryMarkup = page.slice(districtDirectoryStart, districtDirectoryEnd);
for (const required of [
  "district-tribute-directory", "registeredDistrictTributes",
  "district-tribute-directory-card", "selectedDistrictTributeBiography",
  "registeredReserveTributes", "Tributs enregistrés", "assignReserveTribute"
]) {
  if (!districtDirectoryMarkup.includes(required)) errors.push("Répertoire des tributs : élément absent (" + required + ").");
}
for (const source of ["tribute.age", "tribute.district", "tribute.traits", "tribute.stats", "tribute.pronouns", "tribute.description", "RandomSource", "safeRandom", "Math.random"]) {
  if (!biographySource.includes(source)) errors.push("Biographie locale : donnée ou générateur absent (" + source + ").");
}
for (const style of ["solo-district-roster-grid", "district-tribute-directory-grid", "district-tribute-biography-layout", "@media (max-width:760px)", "@media (orientation:landscape)"]) {
  if (!hardwareStyles.includes(style)) errors.push("Habillage bleu des districts et tributs absent (" + style + ").");
}

const hardwareImportIndex = layout.indexOf('./interfaces/panem-computer-hardware.css');
const gameImportIndex = layout.indexOf('./interfaces/panem-terminal-game.css');
if (hardwareImportIndex < 0 || gameImportIndex < 0 || hardwareImportIndex < gameImportIndex) {
  errors.push("La charte terminal finale doit être chargée après toutes les feuilles des rubriques.");
}


/* Le sélecteur Hunger Games reprend exactement le menu du terminal ;
   les écrans de jeu activent ensuite leur propre habillage bleu. */
if (!page.includes('const isGameExperience = ["tributes", "simulation", "multiplayer", "creative", "creative-records", "creative-simulation", "memorial", "districts"].includes(activeTab) && !isArenaFormatTerminal && !isCreativeArenaFormatTerminal;') ||
    !page.includes("gameExperience={isGameExperience}") ||
    !page.includes('className="panem-os-panel panem-home-panel" aria-label="Choix du mode de jeu"') ||
    !page.includes('activeTab !== "home" && !isArenaFormatTerminal && !isCreativeArenaFormatTerminal && !isSimulationNavigationLocked && !isArenaBroadcastActive && (') ||
    !page.includes('onClick={() => navigateTo("home")}>') ||
    !terminalShell.includes("gameExperience: boolean") ||
    !terminalShell.includes('gameExperience ? " is-game-interface" : ""')) {
  errors.push("Le sélecteur Hunger Games doit reprendre le menu terminal, puis activer l'interface de jeu après le choix du mode.");
}
for (const token of [
  ".panem-terminal-station.is-game-interface",
  "--game-interface-blue:#123b73;",
  "--game-interface-ink:#fff1d2;",
  "font:14px/1.58 Arial,Helvetica,sans-serif !important",
  ".national-switchboard",
  ".arena-broadcast-opening",
  ".tribute-terminal-row",
  "body:has(.panem-terminal-station.is-game-interface) .modal-backdrop .editor-modal",
  "@media (max-width:760px)",
  "@media (orientation:landscape) and (max-height:560px)"
]) {
  if (!unifiedTerminalStyles.includes(token)) {
    errors.push("DA de jeu bleue incomplète ou non adaptée aux formats mobiles : " + token + ".");
  }
}

const soloCreativeStyles = readFileSync("app/interfaces/solo-creative-memorial.css", "utf8");
const rosterModesTests = readFileSync("tests/roster-modes.test.mjs", "utf8");
for (const token of [
  ".district-module-tabs", ".district-reserve-grid",
  ".creative-live-columns", ".memorial-district-selector", ".memorial-record-layout",
  ".quick-roster-choices", "@media (max-width:760px)",
  "@media (orientation:landscape) and (max-height:560px)"
]) {
  if (!soloCreativeStyles.includes(token)) errors.push("Écran Solo/Créatif/Commémoration incomplet ou non responsive : " + token + ".");
}
for (const tab of ["creative", "creative-records", "creative-arena", "creative-simulation", "memorial"]) {
  if (!page.includes(`activeTab === "${tab}"`) || !terminalShell.includes(`"${tab}"`)) {
    errors.push("Le nouvel écran n'est pas relié au terminal : " + tab + ".");
  }
}
if (!page.includes("generateQuickSoloRoster(player, generatedTributes)") ||
    !page.includes("memorialEligibleTributeIds: [game.tributes[0].id]") ||
    !page.includes("origin: target.kind") ||
    !page.includes('onClick={() => navigateTo("creative-arena")}') ||
    !page.includes('activeTab === "creative-arena"') ||
    !page.includes("getSelectedCreativeTributes(game.creativeTributes)") ||
    !page.includes("generateCreativeRoster(game.creativeTributes, generatedCount)") ||
    !page.includes("creativeSimulation: nextSimulation") ||
    !terminalShell.includes('"creative-arena"') ||
    !soloCreativeStyles.includes(".district-module-tabs") ||
    !soloCreativeStyles.includes(".district-reserve-grid") ||
    !soloCreativeStyles.includes("@media (orientation:landscape) and (max-height:560px)") ||
    !page.includes("recordEliminationInMemorial(memorial, nextSimulation")) {
  errors.push("La génération Solo, le registre Créatif et les règles de Commémoration ne sont pas correctement isolés.");
}


const portraitCropperSource = readFileSync("components/TributePortraitCropper.tsx", "utf8");
const portraitCropperStyles = readFileSync("app/globals.css", "utf8");
if (!page.includes('import TributePortraitCropper from "@/components/TributePortraitCropper";') ||
    !page.includes("<TributePortraitCropper") ||
    !page.includes('onConfirm={(portrait) =>') ||
    !page.includes("setPortraitFile(null)")) {
  errors.push("L'ajout de portrait des tributs doit passer par le recadrage carré partagé.");
}
for (const token of ["const OUTPUT_SIZE = 640;", "setPointerCapture", "onPointerMove", "drawImage(", "type=\"range\"", "toDataURL(\"image/jpeg\""]) {
  if (!portraitCropperSource.includes(token)) errors.push("Le recadrage 1:1 est incomplet : " + token + ".");
}
for (const token of [".tribute-cropper-stage", "touch-action: none", "@media (max-width: 390px)", "orientation: landscape"]) {
  if (!portraitCropperStyles.includes(token)) errors.push("La fenêtre de recadrage n'est pas adaptée aux écrans : " + token + ".");
}


/* Audit transversal : aucune vue d'un portrait de tribut ne doit réintroduire du 4:5 ou du 3:4. */
const portraitImageUtility = readFileSync("lib/image.ts", "utf8");
const generatedRosterSource = readFileSync("lib/tribute-roster.ts", "utf8");
const multiplayerPortraitSource = readFileSync("components/MultiplayerPanel.tsx", "utf8");
const portraitAspectFiles = [
  "app/globals.css",
  "app/interfaces/solo-creative-memorial.css",
  "app/interfaces/panem-computer-hardware.css",
  "app/interfaces/panem-terminal-game.css",
  "app/interfaces/tributes.css"
];
for (const file of portraitAspectFiles) {
  const styles = readFileSync(file, "utf8");
  if (/aspect-ratio\s*:\s*(?:4\s*\/\s*5|3\s*\/\s*4)/i.test(styles)) {
    errors.push("Un ancien format portrait rectangulaire subsiste dans " + file + ".");
  }
}
if (!portraitImageUtility.includes('startsWith("data:image/")') ||
    !portraitImageUtility.includes("PORTRAIT_OUTPUT_SIZE = 640") ||
    !portraitImageUtility.includes("normalizePortraitsToSquare")) {
  errors.push("La normalisation des portraits historiques doit produire de vrais fichiers carrés de 640 × 640.");
}
if (!generatedRosterSource.includes('viewBox="0 0 300 300"')) {
  errors.push("Les portraits générés automatiquement doivent être carrés.");
}
if (!page.includes("await normalizePortraitsToSquare(imported)") ||
    !page.includes("normalizePortraitsToSquare(resumedGame)") ||
    !page.includes("mergeNormalizedGamePortraits(current, squareGame)") ||
    !page.includes("normalizePortraitsToSquare(normalized.memorial)")) {
  errors.push("Les sauvegardes locales, les archives et les imports JSON doivent normaliser les anciens portraits.");
}
if (!multiplayerPortraitSource.includes("normalizePortraitsToSquare(member.tribute)") ||
    !multiplayerPortraitSource.includes("normalizePortraitsToSquare(parseGame(room.state))") ||
    !multiplayerPortraitSource.includes("normalizePortraitsToSquare(parseGame(state))")) {
  errors.push("Les portraits reçus ou synchronisés en Multijoueur doivent être normalisés au format 1:1.");
}
if (!portraitAspectFiles.every((file) => readFileSync(file, "utf8").length > 0) ||
    !readFileSync("app/interfaces/solo-creative-memorial.css", "utf8").includes("height:48px; aspect-ratio:1/1;") ||
    !readFileSync("app/interfaces/panem-computer-hardware.css", "utf8").includes("aspect-ratio:1/1;") ||
    !readFileSync("app/interfaces/panem-terminal-game.css", "utf8").includes("aspect-ratio:1 / 1;") ||
    !readFileSync("app/interfaces/tributes.css", "utf8").includes("aspect-ratio: 1 / 1;") ||
    !readFileSync("app/globals.css", "utf8").includes("aspect-ratio:1 / 1;")) {
  errors.push("Toutes les rubriques doivent afficher les portraits dans un cadre carré 1:1.");
}


/* Les commandes et la charte doivent venir du propriétaire du jeu, pas d'ajouts fantômes. */
const arenaBroadcast = readFileSync("components/panem/ArenaBroadcast.tsx", "utf8");
if (existsSync("components/panem/ArenaCommandConsole.tsx") ||
    page.includes("ArenaCommandConsole") ||
    page.includes("HG-04") ||
    page.includes("CANAL 04") ||
    page.includes("UNITÉ DE CONTRÔLE 04") ||
    arenaStyles.includes("arena-terminal-console")) {
  errors.push("Une ancienne console ou une numérotation d’arène non demandée est encore présente.");
}
if (page.includes("siteTheme") ||
    page.includes("setSiteTheme") ||
    page.includes("setAccentColor") ||
    page.includes("theme-choices") ||
    terminalShell.includes("data-theme=") ||
    !page.includes("ORDINATEUR PANEM · ÉCRAN CRT")) {
  errors.push("L’apparence doit rester une identité Panem fixe, sans choix de thème ni d’accent arbitraire.");
}
if (!interfaceDesign.includes("Ne rien inventer.") ||
    !interfaceDesign.includes("Les textes courants doivent rester à 11 px")) {
  errors.push("La charte unique Panem doit interdire les composants non demandés et fixer les seuils de lisibilité.");
}
if (!sponsorHardwareStyles.includes(".creative-mentor-district-grid button strong") ||
    !sponsorHardwareStyles.includes("font: 700 11px/1.2") ||
    !sponsorHardwareStyles.includes(".arena-sponsor-favorite:nth-of-type(n+5)") ||
    !sponsorHardwareStyles.includes("display: block !important") ||
    !sponsorHardwareStyles.includes(".arena-sponsor-presentation-columns") ||
    !sponsorHardwareStyles.includes("overflow-y: auto !important")) {
  errors.push("Le choix du district Créatif et la présentation sponsor doivent rester dans le cadre Panem, scrollables et lisibles.");
}
if (!sponsorHardwareStyles.includes(".archive-film-caption") ||
    !sponsorHardwareStyles.includes(".reaping-frame-status") ||
    !sponsorHardwareStyles.includes(".arena-terminal-topline") ||
    !sponsorHardwareStyles.includes("font-size: 10px !important")) {
  errors.push("Les légendes, statuts et repères des rubriques doivent conserver une taille lisible.");
}
if (!sponsorHardwareStyles.includes(".panem-terminal-station.scene-interface--foundation .archive-station") ||
    !sponsorHardwareStyles.includes(".panem-terminal-station.scene-interface--tributes .reaping-broadcast-studio") ||
    !sponsorHardwareStyles.includes(".panem-terminal-station.scene-interface--settings .capitol-regie-studio") ||
    sponsorHardwareStyles.includes(".scene-interface--foundation > .main-panel") ||
    sponsorHardwareStyles.includes(".scene-interface--tributes > .main-panel") ||
    sponsorHardwareStyles.includes(".scene-interface--settings > .main-panel")) {
  errors.push("Archives, Tributs et Paramètres doivent appliquer la palette sombre directement dans la vitre Panem, sans sélecteur de panneau inexistant.");
}
if (!sponsorHardwareStyles.includes(".panem-game-monitor-content--live") ||
    !sponsorHardwareStyles.includes("font: 11px/1.5") ||
    !sponsorHardwareStyles.includes("font-size: max(11px, 1em)") ||
    !sponsorHardwareStyles.includes("font-size: max(10px, 1em)") ||
    !sponsorHardwareStyles.includes(".panem-tribute-dossiers") ||
    !sponsorHardwareStyles.includes(".panem-live-chat-message p")) {
  errors.push("TRIBUT et LIN doivent avoir des vues scrollables avec une typographie lisible.");
}
if (multiplayer.includes("network-station-heading") ||
    multiplayer.includes("national-switchboard-static") ||
    globalStyles.includes("network-station-heading") ||
    globalStyles.includes("network-station-seal") ||
    networkStyles.includes("network-station-heading") ||
    !multiplayer.includes("Copier le code de session") ||
    !multiplayer.includes("network-session-code") ||
    !multiplayer.includes("{session.code}") ||
    !networkStyles.includes(".network-session-code") ||
    !networkStyles.includes(".multiplayer-representative-vote")) {
  errors.push("Le multijoueur doit rester épuré, sans titre ou vidéo redondants, et garder les actions mentors.");
}
for (const token of [
  ".arena-terminal-topline",
  ".arena-terminal-reticle",
  "@media (max-width: 760px)",
  "@media (orientation: landscape) and (max-height: 560px)"
]) {
  if (!arenaStyles.includes(token)) errors.push("Habillage de l’arène incomplet : " + token + ".");
}
if (!page.includes('import ArenaBroadcast from "@/components/panem/ArenaBroadcast";') ||
    (page.match(/<ArenaBroadcast/g) || []).length !== 2 ||
    !page.includes('simulation={simulation}') ||
    !page.includes('simulation={game.creativeSimulation}') ||
    !page.includes('modeLabel="ÉDITION CRÉATIVE"') ||
    !page.includes('simulation.origin === "multijoueur" ? "ÉDITION MULTIJOUEUR" : "ÉDITION SOLO"') ||
    !page.includes("mentorDistrict={multiplayerSession?.mentorDistrict") ||
    !page.includes("mentorDistrict={mentorDistrict ?? null}")) {
  errors.push("Les trois modes doivent partager la cellule de mentor et lui transmettre le district réellement suivi.");
}
for (const token of [
  'aria-label="Cellule de mentorat et suivi public de l\'arène"',
  'CELLULE DU MENTOR',
  'arena-mentor-masthead',
  'arena-mentor-stage',
  'arena-mentor-facts',
  'arena-mentor-tribute-list',
  'JOURNAL DES FAITS PUBLICS',
  'Aucun état de santé chiffré',
  'mentorDistrict'
]) {
  if (!arenaBroadcast.includes(token)) errors.push("Cellule de mentor incomplète : " + token + ".");
}
if (page.includes("sponsor-drop-panel") ||
    page.includes("sponsor-map-marker") ||
    !sponsorHardware.includes("panem-sponsor-dispatch-controls") ||
    !sponsorHardware.includes("onRecipientChange") ||
    !sponsorHardware.includes("onDispatch") ||
    sponsorHardware.includes("panem-credit-transfer-controls") ||
    page.includes("transferMentorCredits") ||
    page.includes("transferSponsorCredits") ||
    !page.includes("recipients={mentorEligibleTributes}") ||
    !page.includes("onDispatch={() =>")) {
  errors.push("Les colis doivent rester commandables depuis la coque sponsors, sans transfert de crédits.");
}
for (const token of [
  ".arena-mentor-console",
  ".arena-mentor-stage",
  ".arena-mentor-tribute-list",
  ".arena-mentor-event",
  ".panem-computer-viewport:has(.arena-mentor-console)",
  "overflow-y: auto !important",
  "@media (max-width: 760px)"
]) {
  if (!gameInterface.includes(token)) errors.push("Interface de mentor et défilement dans la vitre 4:3 incomplets : " + token + ".");
}
if (layout.indexOf('./interfaces/arena.css') < layout.indexOf('./interfaces/panem-computer-hardware.css')) {
  errors.push("Les styles dédiés de l’arène doivent être chargés après les styles généraux du terminal.");
}

/* Pré-lancement : Solo et Créatif partagent le même terminal, la même présentation et les mêmes choix. */
const homeStart = page.indexOf('{activeTab === "home" && (');
const homeEnd = page.indexOf('{activeTab === "rules" && (', homeStart);
const homeMarkup = page.slice(homeStart, homeEnd);
const dashboardStart = page.indexOf('{activeTab === "dashboard" && (');
const dashboardEnd = page.indexOf('{activeTab === "foundation" && (', dashboardStart);
const dashboardMarkup = page.slice(dashboardStart, dashboardEnd);
const countOccurrences = (source, token) => source.split(token).length - 1;
if (!homeMarkup.includes('aria-label="Menu du terminal"') ||
    !homeMarkup.includes('navigateTo("arena-guide")') ||
    homeMarkup.includes('navigateTo("simulation")') ||
    !dashboardMarkup.includes('aria-label="Choix du mode de jeu"') ||
    !dashboardMarkup.includes('switchGameMode("solo")') ||
    dashboardMarkup.includes('navigateTo("simulation")') ||
    dashboardMarkup.includes("ARÈNE") ||
    !page.includes('<button className="button button-primary arena-entry-action" type="button" onClick={openArenaEntry}>') ||
    !page.includes('function startArenaCountdown(generatedTributes: 23 | 47)') ||
    !page.includes("function openArenaEntry()") ||
    !page.includes("setArenaPreflightOpen(true)") ||
    !page.includes('const isArenaFormatTerminal = activeTab === "simulation" && gameMode === "solo" && !multiplayerSession && arenaPreflightOpen;')) {
  errors.push("Les menus principaux et l'entrée Solo dans le terminal de départ doivent rester présents.");
}
if (countOccurrences(page, "<ArenaLaunchTerminalContents") !== 3 ||
    !page.includes('import ArenaLaunchTerminalContents from "@/components/panem/ArenaLaunchTerminal";') ||
    countOccurrences(page, 'onBack={navigateBack}') !== 3 ||
    countOccurrences(page, 'optionsLabel="Choisir le nombre de tributs"') !== 2 ||
    countOccurrences(page, 'label: "24 TRIBUTS AU TOTAL"') !== 2 ||
    countOccurrences(page, 'label: "48 TRIBUTS AU TOTAL"') !== 2 ||
    !page.includes('id: "solo-24"') ||
    !page.includes('id: "solo-48"') ||
    !page.includes('id: "creative-24"') ||
    !page.includes('id: "creative-48"') ||
    !page.includes('id: "creative-created-only"') ||
    !page.includes('label: "JOUER VOS " + selectedCreativeTributes.length + " TRIBUTS"')) {
  errors.push("Solo et Créatif doivent partager les choix 24/48 ; Créatif conserve aussi l’option de jouer uniquement les tributs créés.");
}
for (const token of [
  'src="/audio/arena/hunger-games-countdown.mp3"',
  'className="arena-countdown-fullscreen"',
  'className="arena-countdown-stage"',
  'className="arena-countdown-dial"',
  'className="arena-countdown-reveal"',
  'className="arena-format-return"',
  'onEnded={onAudioEnded}'
]) {
  if (!arenaLaunchTerminal.includes(token)) errors.push("Le terminal de lancement partagé est incomplet : " + token + ".");
}
if (arenaLaunchTerminal.includes("createdTributes") ||
    arenaLaunchTerminal.includes("createdSummary") ||
    arenaLaunchTerminal.includes("formatSummary") ||
    arenaLaunchTerminal.includes("creative-tribute-menu")) {
  errors.push("Le terminal commun ne doit pas ajouter de ligne ou de commande réservée au Créatif.");
}

if (arenaLaunchTerminal.includes("arena-countdown-reveal-video") || arenaLaunchTerminal.includes("<video")) {
  errors.push("Le terminal ne doit plus afficher de vidéo après la fin du compte à rebours.");
}
for (const token of [
  ".arena-sponsor-presentation",
  ".arena-sponsor-jury",
  ".arena-sponsor-decisions",
  ".arena-game-entry-fade",
  "3s ease-out"
]) {
  if (!arenaStyles.includes(token)) errors.push("L’écran sponsors ou le fondu d’entrée des Jeux est incomplet : " + token + ".");
}
if (page.includes("arena-opening-video") || page.includes("arena-countdown-reveal-video")) {
  errors.push("Aucune vidéo de transition ou d’arrière-plan ne doit rester après le compte à rebours.");
}
if (!page.includes("function launchSimulation()") ||
    !page.includes('origin: "multijoueur"') ||
    !page.includes("multiplayerSponsorsPrepared") ||
    !page.includes("canLaunchSimulation")) {
  errors.push("Le multijoueur doit conserver sa préparation sponsorisée et son origine de simulation côté serveur.");
}

if (!page.includes("!arenaPreflightOpen && simulation && arenaGameEntryFade") ||
    !page.includes('className="content arena-live-studio arena-format-terminal-view"') ||
    !page.includes('className="simulation-preflight arena-format-terminal-layout"') ||
    !arenaStyles.includes(".arena-live-studio.arena-format-terminal-view") ||
    !arenaStyles.includes(".arena-format-terminal-view .simulation-preflight")) {
  errors.push("Les deux modes doivent occuper la même surface CRT pour la préparation de l'arène.");
}
for (const token of [
  ".arena-launch-selection-panel",
  ".arena-launch-selection-panel .arena-roster-choice",
  ".arena-menu-live",
  ".arena-menu-progress",
  "@media (max-width: 760px)",
  "@media (orientation: landscape) and (max-height: 560px)"
]) {
  if (!arenaStyles.includes(token)) errors.push("Terminal de départ de l’arène incomplet ou non adapté aux écrans : " + token + ".");
}
if (!existsSync("public/audio/arena/hunger-games-countdown.mp3")) {
  errors.push("Le fichier audio de départ des Jeux est absent du dépôt.");
}
if (!page.includes("Math.ceil(50 - elapsed)") ||
    !page.includes("if (elapsed >= 50 && arenaCountdownLaunchRef.current") ||
    !page.includes('setArenaCountdownStatus("playing")') ||
    !page.includes('setArenaCountdownStatus("error")') ||
    !page.includes("function launchPreparedLocalSimulation") ||
    !page.includes("createSponsorPresentation(participants)") ||
    !page.includes("localArenaPreparationRef.current") ||
    !page.includes("finishArenaCountdown()") ||
    !page.includes("function beginArenaCountdown") ||
    !page.includes("function finishArenaCountdown") ||
    !page.includes('const isCreativeCountdownLocked = activeTab === "creative-arena" &&') ||
    !page.includes('["starting", "playing", "launching"].includes(arenaCountdownStatus);') ||
    !page.includes(")) || isCreativeCountdownLocked") ||
    !page.includes("startCreativeArenaCountdown(24)") ||
    !page.includes("startCreativeArenaCountdown(48)") ||
    !page.includes("startCreativeArenaCountdown(null)") ||
    !page.includes('label: "JOUER VOS " + selectedCreativeTributes.length + " TRIBUTS"')) {
  errors.push("Le compte à rebours audio doit synchroniser les formats 24/48 et le troisième départ avec les seuls personnages créés retenus.");
}
const offlineSimulation = readFileSync("lib/offline-simulation.ts", "utf8");
if (page.includes('className="arena-format-return arena-format-return--overlay"') || page.includes("arena-format-return--overlay")) {
  errors.push("Le bouton Retour doit être absent du compte à rebours plein écran.");
}
if (!page.includes("function openHungerGamesProgram()") ||
    !page.includes("simulationNavigationLockedRef.current = isSimulationNavigationLocked") ||
    !page.includes('simulationNavigationLockedRef.current && currentTab === "simulation" && nextTab !== "simulation"') ||
    !page.includes("function advanceGame(scheduledAt?: Date)") ||
    !page.includes("keepSoloSimulation")) {
  errors.push("Le direct Solo doit être verrouillé, sauvegardé et repris depuis HUNGER GAMES.");
}
if (!offlineSimulation.includes("catchUpSoloSimulationAfterShutdown") ||
    !offlineSimulation.includes("advanceSimulation(current, current.participantTributes, random, eventAt)") ||
    !existsSync("tests/offline-simulation.test.mjs")) {
  errors.push("Le rattrapage horodaté du direct Solo ou ses tests sont absents.");
}
if (arenaStyles.includes(".arena-format-terminal-view .arena-roster-choice .panem-os-option-copy strong") ||
    !arenaStyles.includes(".arena-format-terminal-view .simulation-preflight") ||
    !terminalGameStyles.includes(".panem-home-options .panem-os-option-number")) {
  errors.push("Le menu de l’Arène doit hériter des mêmes styles et tailles que le menu d’accueil.");
}
if (!page.includes("function openHungerGamesProgram() {") ||
    !page.includes("function openArenaEntry() {") ||
    page.includes("function openArenaEntry() {  function openHungerGamesProgram()")) {
  errors.push("Les commandes d’entrée et de reprise HUNGER GAMES doivent être deux fonctions distinctes.");
}
const computerPower = readFileSync("lib/computer-power.ts", "utf8");
if (!computerPower.includes('simulation?.origin === "solo" && simulation.status === "running"') ||
    !computerPower.includes("return isLiveSoloSimulation(simulation)") ||
    !computerPower.includes("return isLiveSoloSimulation(simulation) || introEnabled") ||
    !page.includes("shouldReturnToHomeAfterPowerOff(gameRef.current.simulation)") ||
    !page.includes("getHungerGamesProgramDestination(gameRef.current.simulation)") ||
    !page.includes("shouldRunComputerStartupIntro(gameRef.current.simulation, introEnabled)") ||
    !page.includes('activeTabRef.current = "home"') ||
    !page.includes('setActiveTab("home")') ||
    !page.includes('catchUpSoloSimulationAfterShutdown(restoredWithBiographies).game')) {
  errors.push("Le bouton marche/arrêt doit reprendre uniquement une partie Solo en cours et relancer son introduction complète.");
}

const soloProgressionStart = page.indexOf("const activeSimulation = game.simulation;");
const soloProgressionEnd = page.indexOf("}, [ready, multiplayerSession, game.settings.automaticProgression", soloProgressionStart);
const soloProgressionEffect = soloProgressionStart >= 0 && soloProgressionEnd > soloProgressionStart
  ? page.slice(soloProgressionStart, soloProgressionEnd)
  : "";
if (!soloProgressionEffect.includes("window.setTimeout(() => advanceGame(new Date(scheduledAt))") ||
    soloProgressionEffect.includes("computerPoweredOn")) {
  errors.push("Le minuteur du direct Solo doit continuer indépendamment de l’état marche/arrêt de l’ordinateur.");
}
if (!page.includes('setIntroPhase("blackout")') ||
    !page.includes('setTimeout(() => setIntroPhase("broadcast"), 3000)') ||
    !page.includes("onEnded={startChannelChange}") ||
    !page.includes('setTimeout(() => setIntroPhase("title"), 5200)') ||
    !page.includes("closeIntro();")) {
  errors.push("Le rallumage doit conserver toute la séquence d’introduction jusqu’à l’écran-titre et l’entrée dans le menu.");
}
/* Coque PC de jeu : moniteur 4:3, console de sponsors latérale et unité d'extension indépendante. */
if (!layout.includes('./interfaces/sponsor-hardware.css') ||
    !terminalShell.includes("gameHardwareStatus?: ReactNode") ||
    !terminalShell.includes("gameHardwareSide?: ReactNode") ||
    !terminalShell.includes("panem-computer-sidecar-status") ||
    !terminalShell.includes("gameHardwareEnabled: boolean") ||
    !terminalShell.includes('gameHardwareEnabled ? " has-game-hardware"') ||
    !sponsorHardwareStyles.includes("> .panem-computer-sidecar") ||
    !sponsorHardwareStyles.includes("> .panem-computer-display") ||
    !sponsorHardwareStyles.includes("> .panem-computer-base") ||
    !sponsorHardwareStyles.includes("aspect-ratio: 1 / 1") ||
    !sponsorHardwareStyles.includes(".panem-computer-sidecar-status") ||
    !page.includes("gameHardwareEnabled={true}") ||
    !page.includes("gameHardwareStatus={(") ||
    !page.includes("gameHardwareSide={(") ||
    !page.includes("SPONSOR_HARDWARE_SLOT_COUNT") ||
    !page.includes("sponsorPackageSlots") ||
    !page.includes("SponsorHardwareStatus") ||
    !page.includes("SponsorHardwarePreparationRail") ||
    !page.includes("selectedSponsorGiftAvailable") ||
    !page.includes("setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null))") ||
    !page.includes("function activateSponsorSlot(slot: number, giftId: string)") ||
    page.includes("updateSponsorPackageSlot")) {
  errors.push("La coque PC doit afficher les trois comptes et huit touches CRT qui sélectionnent directement leur colis.");
}
for (const token of [
  "Colis sponsors actuellement finançables",
  "SPONSOR_HARDWARE_SLOT_COUNT = 8",
  "SponsorGiftArtwork",
  "affordableGifts.slice",
  "onActivateSlot(index, gift.id)",
  "gift.name",
  "gift.id",
  "getSponsorGiftPrice(gift.id, day)",
  "catalogPageCount > 1",
  "panem-sponsor-artwork",
  "Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }",
  "panem-sponsor-mini-screen",
  "onActivateSlot(index, gift.id)",
  "gift.name",
  "gift.id",
  "NOTRE CRÉDIT",
  "NOS DÉPENSES",
  "PROCHAIN SOUTIEN",
  "SponsorGiftArtwork",
  "affordableGifts.slice"
]) {
  if (!sponsorHardware.includes(token)) errors.push("Console sponsor incomplète : " + token + ".");
}
for (const token of [
  "aspect-ratio: 4 / 3",
  "panem-computer-sidecar-status",
  "aspect-ratio: 1 / 1",
  "overflow: hidden !important",
  "radial-gradient(ellipse at 48% 42%, rgba(48,151,126,.25)",
  "repeating-linear-gradient(0deg, rgba(167,235,202,.075)",
  "grid-template-rows: repeat(4, auto)",
  "grid-template-rows: repeat(2, auto)",
  ".panem-computer-workbench.has-sponsor-hardware",
  ".panem-computer-sidecar",
  ".panem-game-status-strip",
  ".panem-sponsor-hardware-grid",
  "@media (orientation: portrait) and (max-width: 900px)",
  "@media (orientation: landscape) and (max-height: 560px)"
]) {
  if (!sponsorHardwareStyles.includes(token)) errors.push("Coque de jeu responsive incomplète : " + token + ".");
}
if (!sponsorHardwareStyles.includes("grid-template-columns: repeat(4, minmax(0, 1fr))") ||
    !sponsorHardwareStyles.includes("grid-template-rows: repeat(2, minmax(0, 1fr))") ||
    !sponsorHardwareStyles.includes("grid-template-rows: repeat(4, minmax(0, 1fr))") ||
    !sponsorHardwareStyles.includes("grid-template-columns: var(--terminal-side-width) var(--terminal-display-width)")) {
  errors.push("Les huit écrans sponsors doivent rester carrés, à gauche en paysage et en grille 4 × 2 sous le moniteur en portrait.");
}
if (!sponsorHardwareStyles.includes('grid-template-areas:') ||
    !sponsorHardwareStyles.includes('"side display"') ||
    !sponsorHardwareStyles.includes('"> .panem-computer-sidecar"') &&
      !sponsorHardwareStyles.includes('> .panem-computer-sidecar')) {
  errors.push("Le sidecar doit occuper une vraie colonne de la coque, directement à gauche du moniteur.");
}

if (errors.length) {
  console.error("Échec du contrôle des interfaces indépendantes :");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Contrôle réussi : interfaces cohérentes, arène avec audio de 55,2 s et compte 50 → 0, modes préservés et responsive portrait/paysage.");
}


/* Authentic CRT hardware: full-height recessed side bay, eight individual tubes and a curved main glass. */
for (const token of [
  "panem-sponsor-mini-monitor",
  "panem-sponsor-mini-screen-glass",
  "panem-sponsor-mini-screen-front",
  "panem-sponsor-mini-screen-controls",
  "border-radius: 15% / 12%",
  "repeat(4, minmax(0, 1fr))",
  "repeat(2, minmax(0, 1fr))",
  "height: 100% !important",
  "panem-computer-glass::before",
  "panem-computer-glass::after",
  "border-radius: 4.5% / 5%"
]) {
  if (!sponsorHardwareStyles.includes(token)) errors.push("Le châssis CRT doit inclure des tubes bombés, un panneau latéral pleine hauteur et une vraie façade pour chaque moniteur.");
}
for (const token of [
  "panem-sponsor-mini-monitor",
  "panem-sponsor-mini-screen-glass",
  "panem-sponsor-mini-screen-front",
  "panem-sponsor-mini-screen-controls"
]) {
  if (!sponsorHardware.includes(token)) errors.push("Chaque écran sponsor doit être un module CRT matériel distinct.");
}


/* Sponsor CRT labels and contents must remain dynamic and affordable. */
if (sponsorHardware.includes("SPONSOR_SCREEN_PREVIEW_GIFTS")) {
  errors.push("Les écrans sponsors ne doivent plus afficher un assortiment fixe d'aperçu.");
}
for (const token of [
  "affordableGifts.slice",
  "getSponsorGiftPrice(a.id, day)",
  "catalogPageCount > 1",
  "AUCUNE OFFRE",
  "panem-sponsor-catalog-bank",
  "onCatalogPageChange"
]) {
  if (!sponsorHardware.includes(token)) errors.push("Banque CRT des sponsors incomplète : " + token + ".");
}
for (const token of [
  "text-transform: uppercase",
  "Courier New",
  "rgba(185,223,158,.78)",
  "panem-sponsor-mini-screen-caption",
  "panem-sponsor-mini-screen-price",
  ".panem-sponsor-catalog-bank"
]) {
  if (!sponsorHardwareStyles.includes(token)) errors.push("L'écriture des sponsors doit utiliser le phosphore CRT : " + token + ".");
}
if (!page.includes("getAvailableSponsorGifts(sponsorSimulation, mentorDistrict)") ||
    !page.includes("sponsorAvailabilityKey") ||
    !page.includes("sponsorCatalogPageCount")) {
  errors.push("Les offres affichées doivent être recalculées depuis le crédit et le jour de la simulation active.");
}

/* Le parcours Créatif choisit un mentor et son tribut avant l’évaluation des sponsors. */
for (const token of [
  "sponsorPresentation: SponsorPresentationState | null",
  "mentorDistrict?: number | null",
  "mentorTributeId?: string | null",
  "function updateCreativeMentorDistrict(district: number)",
  "function updateCreativeMentorTribute(tributeId: string)",
  "function prepareCreativeSponsorPresentation()",
  "createSponsorPresentation(prepared.participants)",
  "selectedMentorTribute.id",
  "setSelectedSponsorRecipientId(mentorTributeId)",
  'window.localStorage.setItem("hunger-games-mentor-district:" + nextSimulation.id, String(mentorDistrict))',
  'sponsorSimulation = activeTab === "creative-simulation" ? game.creativeSimulation : simulation',
  'activeTab !== "creative-simulation"'
]) {
  if (!page.includes(token)) errors.push("La sélection du district mentor et de son tribut Créatif est incomplète : " + token + ".");
}
for (const token of [
  "creativeMentorSelection",
  "onCreativeMentorDistrictChange",
  "onCreativeMentorTributeChange",
  "onPrepareCreativeSponsors",
  "onChangeCreativeMentorSelection",
  "creative-mentor-selection",
  "creative-mentor-district-grid",
  "creative-mentor-tribute-grid",
  "MODIFIER LE DISTRICT / TRIBUT"
]) {
  if (!arenaLaunchTerminal.includes(token)) errors.push("L’écran de sélection du mentor Créatif est incomplet : " + token + ".");
}
for (const token of [
  "container:panem-game-screen / size",
  ".panem-computer-viewport:has(.arena-broadcast)",
  ".arena-broadcast {",
  "grid-template-rows:auto minmax(0,1.12fr) auto auto minmax(0,.94fr) auto",
  "@container panem-game-screen (max-height:390px)",
  ".panem-computer-viewport:has(.creative-mentor-selection)",
  ".panem-computer-viewport:has(.arena-sponsor-presentation)"
]) {
  if (!sponsorHardwareStyles.includes(token)) errors.push("Le cadrage 4:3 des parties et de leurs écrans de préparation est incomplet : " + token + ".");
}


/* Le départ Créatif utilise uniquement les fiches créées retenues et complète le format choisi. */
for (const token of [
  'activeTab === "creative-arena"',
  "getSelectedCreativeTributes(game.creativeTributes)",
  "generateCreativeRoster(game.creativeTributes, generatedCount)",
  "startCreativeArenaCountdown(24)",
  "startCreativeArenaCountdown(48)",
  'target: { kind: "creative", totalLimit }',
  "creativeSimulation: next"
]) {
  if (!page.includes(token)) errors.push("Lancement Créatif à partir de son registre indépendant incomplet : " + token + ".");
}
if (!rosterModesTests.includes("ne retient que les tributs créés, nommés et cochés") ||
    !rosterModesTests.includes("sans tributs générés")) {
  errors.push("Les tests doivent garantir que le mode Créatif part exclusivement de ses propres personnages enregistrés.");
}


/* Le registre Créatif reprend la grille des 12 districts du Solo, avec plusieurs personnages possibles par district. */
for (const token of [
  'className="content solo-district-roster creative-district-roster"',
  'Choisis les <em>districts.</em>',
  "profile.district).padStart",
  "getCreativeTributesForDistrict(game.creativeTributes, profile.district)",
  "addCreativeTribute(profile.district)",
  "className=\"solo-district-card-portraits\"",
  "className=\"solo-district-portrait\"",
  "ENTRER DANS L’ARÈNE",
  "selectedCreativeTributes.length"
]) {
  if (!page.includes(token)) errors.push("Le registre Créatif doit reprendre le système de sélection par district du Solo : " + token + ".");
}
if (!rosterModesTests.includes("plusieurs personnages par district") ||
    !model.includes("export function getCreativeTributesForDistrict")) {
  errors.push("Le registre Créatif doit conserver les personnages dans le district choisi et accepter plusieurs personnages par district.");
}
if (!hardwareStyles.includes(".panem-terminal-station.is-game-interface .solo-district-roster-grid") ||
    !hardwareStyles.includes("@media (max-width:760px)") ||
    !hardwareStyles.includes("@media (orientation:landscape) and (max-height:560px)")) {
  errors.push("La grille des districts Créatifs doit conserver la présentation et la responsivité du Solo.");
}


/* Le registre et la réserve Créatifs gardent leurs propres fiches, dans les composants de dossier partagés. */
for (const token of [
  "REGISTRE ↗",
  "RÉSERVE <span",
  'activeTab === "creative-records"',
  'creativeRecordSubTab === "register"',
  'creativeRecordSubTab === "reserve"',
  "reservedCreativeTributes",
  "METTRE EN RÉSERVE",
  "RÉINTÉGRER",
  "generateCreativeRoster",
  "creative-24",
  "creative-48"
]) {
  if (!page.includes(token)) errors.push("Le parcours registre/réserve Créatif est incomplet : " + token + ".");
}
if (!rosterModesTests.includes("quatre tributs Créatifs retenus donnent 20 adversaires pour un total de 24") ||
    !rosterModesTests.includes("quatre tributs Créatifs retenus donnent 44 adversaires pour un total de 48") ||
    !rosterModesTests.includes("le générateur Créatif exclut la réserve")) {
  errors.push("Le moteur Créatif doit respecter les formats 24/48 et exclure les fiches en réserve.");
}
if (!soloCreativeStyles.includes(".district-module-tabs") ||
    !soloCreativeStyles.includes(".district-reserve-grid") ||
    !page.includes('className="content district-broadcast-station district-tribute-dossier"')) {
  errors.push("Le registre et la réserve Créatifs doivent réutiliser la présentation commune des dossiers.");
}


/* Solo et Créatif utilisent le même terminal de départ et le même compte à rebours audio. */
if (page.split("<ArenaLaunchTerminalContents").length - 1 !== 3 ||
    !page.includes('import ArenaLaunchTerminalContents from "@/components/panem/ArenaLaunchTerminal";')) {
  errors.push("Solo et Créatif doivent utiliser une seule implémentation du terminal de lancement.");
}
for (const token of [
  'src="/audio/arena/hunger-games-countdown.mp3"',
  'className="arena-countdown-fullscreen"',
  'className="arena-countdown-stage"',
  'className="arena-countdown-reveal"'
]) {
  if (!arenaLaunchTerminal.includes(token)) errors.push("Le terminal de départ partagé est incomplet : " + token + ".");
}
for (const token of [
  "sponsorPresentation={localArenaPreparation?.target.kind === \"solo\" ? localArenaPreparation.sponsorPresentation : null}",
  "sponsorPresentation={localArenaPreparation?.target.kind === \"creative\" ? localArenaPreparation.sponsorPresentation : null}",
  "onAudioEnded={finishArenaCountdown}"
]) {
  if (!page.includes(token)) errors.push("Le raccordement du terminal de départ partagé est incomplet : " + token + ".");
}
for (const token of [
  "startArenaCountdown(23)",
  "startArenaCountdown(47)",
  "startCreativeArenaCountdown(24)",
  "startCreativeArenaCountdown(48)",
  "startCreativeArenaCountdown(null)",
  'label: "JOUER VOS " + selectedCreativeTributes.length + " TRIBUTS"',
  "function beginArenaCountdown",
  "function finishArenaCountdown",
  "function launchPreparedLocalSimulation",
  "createSponsorPresentation(participants)",
  "sponsorPresentation",
  "onStartCountdown",
  "arenaGameEntryFade",
  'kind: "creative"',
  'kind: "solo"'
]) {
  if (!page.includes(token)) errors.push("Le compte à rebours commun Solo/Créatif est incomplet : " + token + ".");
}
if (page.includes("createdSummary=") || page.includes("createdTributes=") || page.includes("formatSummary=")) {
  errors.push("Le terminal Créatif ne doit pas ajouter de contenu qui n'existe pas dans le terminal Solo.");
}
for (const token of [
  'className="content district-broadcast-station district-tribute-dossier"',
  'className="district-station-masthead"',
  'className="district-module-tabs"',
  'className="district-tribute-directory"',
  'className="district-reserve-station"',
  'className="district-reserve-grid"'
]) {
  if (!page.includes(token)) errors.push("Le registre/réserve Créatif doit réutiliser l'interface Solo : " + token + ".");
}
const creativeRecordsStart = page.indexOf('{activeTab === "creative-records" && (');
const creativeRecordsEnd = page.indexOf('{activeTab === "creative-arena" && (', creativeRecordsStart);
const creativeRecordsMarkup = creativeRecordsStart >= 0 && creativeRecordsEnd > creativeRecordsStart
  ? page.slice(creativeRecordsStart, creativeRecordsEnd)
  : "";
for (const token of [
  "selectedCreativeDirectoryTribute",
  "selectedCreativeDirectoryBiography.map",
  "PERSONNAGE CRÉATIF · HISTOIRE INDIVIDUELLE",
  "district-tribute-biography-layout",
  "district-tribute-biography-text",
  "district-tribute-stats",
  "setSelectedDistrictTributeId(tribute.id)",
  "openEditor(selectedCreativeDirectoryTribute)"
]) {
  if (!creativeRecordsMarkup.includes(token)) errors.push("Biographies Créatives : écran de consultation absent ou incomplet (" + token + ").");
}
const creativeLandingStart = page.indexOf('{activeTab === "creative" && (');
const creativeLandingEnd = page.indexOf('{activeTab === "creative-records" && (', creativeLandingStart);
const creativeLandingMarkup = creativeLandingStart >= 0 && creativeLandingEnd > creativeLandingStart
  ? page.slice(creativeLandingStart, creativeLandingEnd)
  : "";
if (!creativeLandingMarkup.includes("GÉRER LES PERSONNAGES") ||
    !creativeLandingMarkup.includes("ENTRER DANS L’ARÈNE") ||
    (creativeLandingMarkup.match(/navigateTo\("creative-records"\)/g) || []).length !== 1 ||
    creativeLandingMarkup.includes("RÉSERVE (") ||
    creativeLandingMarkup.includes("solo-district-roster-footer")) {
  errors.push("L'accueil Créatif doit proposer un seul accès à la gestion, sans raccourci de réserve en double.");
}
if (!page.includes("const reservedCreativeTributes = getReservedCreativeTributes(game.creativeTributes);") ||
    !creativeRecordsMarkup.includes('const records = creativeRecordSubTab === "register" ? selectedCreativeTributes : reservedCreativeTributes;') ||
    creativeRecordsMarkup.includes('navigateTo("creative-arena")') ||
    creativeRecordsMarkup.includes('>MODIFIER</button>')) {
  errors.push("Le registre et la réserve Créatifs doivent être exclusifs, sans actions ni lancement dupliqués.");
}
for (const obsolete of ["creative-roster", "creative-tribute-card", "creative-station-heading", "creative-live-footer"]) {
  if (soloCreativeStyles.includes(obsolete)) errors.push("Anciennes règles CSS Créatives inutilisées encore présentes : " + obsolete + ".");
}
if (page.includes("creativeArenaLimit") ||
    page.includes("creativeArenaEffectiveLimit") ||
    page.includes("creativeArenaGeneratedCount") ||
    page.includes("creative-arena-solo-clone") ||
    soloCreativeStyles.includes(".creative-record-station")) {
  errors.push("Le Créatif ne doit pas conserver de format de lancement ou d'interface d'archives distincts du Solo.");
}
if (!rosterModesTests.includes("la partie Créative ne récupère ni le personnage ni la réserve du Solo") ||
    !rosterModesTests.includes("quatre tributs Créatifs retenus donnent 20 adversaires pour un total de 24") ||
    !rosterModesTests.includes("quatre tributs Créatifs retenus donnent 44 adversaires pour un total de 48") ||
    !rosterModesTests.includes("le troisième format Créatif lance exactement les tributs créés retenus affichés, sans génération")) {
  errors.push("Les limites de roster et la séparation Solo/Créatif doivent être couvertes par les tests.");
}


/* Les éditions PC et Mobile partagent le moteur, mais pas leur cadre d'affichage. */
for (const token of ['<HungerGamesApp edition="pc" />', 'pc.module.css']) {
  if (!pcEntry.includes(token)) errors.push("Édition PC séparée incomplète : " + token + ".");
}
for (const token of ['<HungerGamesApp edition="mobile" />', 'mobile.module.css']) {
  if (!mobileEntry.includes(token)) errors.push("Édition Mobile séparée incomplète : " + token + ".");
}
for (const token of ["aspect-ratio: 4 / 3", "--terminal-screen-height", ".panem-terminal-station.has-game-hardware"]) {
  if (!pcStyles.includes(token)) errors.push("Cadre PC 4:3 manquant : " + token + ".");
}
for (const token of ["aspect-ratio: 4 / 3", "@media (orientation: landscape)", "hg-mobile-orientation-lock", "min-height: 44px"]) {
  if (!mobileStyles.includes(token)) errors.push("Adaptation Mobile portrait / commandes tactiles incomplète : " + token + ".");
}
if (!mobileManifest.includes('"orientation": "portrait"') ||
    !mobileManifest.includes('"start_url": "/mobile"') ||
    !mobileLayout.includes('manifest: "/manifest-mobile.webmanifest"')) {
  errors.push("Le manifeste installable Mobile doit démarrer en portrait sur /mobile.");
}
if (!page.includes('edition === "mobile"') || !page.includes("hg-mobile-orientation-lock")) {
  errors.push("L’écran de verrouillage portrait doit être présent dans le moteur partagé.");
}
if (!dispatcher.includes('router.replace(mobileDevice ? "/mobile" : "/pc")')) {
  errors.push("L'accès principal doit router vers la bonne édition selon l'appareil.");
}


/* Les deux éditions ont leur manifeste installable, leur route et leur orientation dédiés. */
if (!dispatcher.includes("/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)") ||
    !dispatcher.includes("navigator.maxTouchPoints > 1") ||
    !dispatcher.includes('router.replace(mobileDevice ? "/mobile" : "/pc")')) {
  errors.push("La détection doit envoyer Android et les appareils tactiles mobiles vers l'édition portrait.");
}
if (!rootManifest.includes('orientation: "portrait"')) {
  errors.push("L'application installée depuis l'entrée principale doit annoncer le mode portrait.");
}
if (!mobileManifest.includes('"start_url": "/mobile"') ||
    !mobileManifest.includes('"scope": "/mobile"') ||
    !mobileManifest.includes('"orientation": "portrait"') ||
    !mobileLayout.includes('manifest: "/manifest-mobile.webmanifest"')) {
  errors.push("Le manifeste Mobile doit rester limité à /mobile et imposer le portrait.");
}
if (!pcLayout.includes('manifest: "/manifest-pc.webmanifest"') ||
    !pcManifest.includes('"start_url": "/pc"') ||
    !pcManifest.includes('"scope": "/pc"') ||
    !pcManifest.includes('"orientation": "any"')) {
  errors.push("L'édition PC doit posséder son propre manifeste sans verrouillage portrait.");
}
if (!pcStyles.includes("max(160px, min(") ||
    !pcStyles.includes("aspect-ratio: 4 / 3")) {
  errors.push("Le cadre PC doit garder son ratio 4:3 même lorsque la fenêtre est basse.");
}
if (!mobileStyles.includes("max(160px, min(") ||
    !mobileStyles.includes('> :not(.hg-mobile-orientation-lock)') ||
    !mobileStyles.includes("visibility: hidden !important") ||
    !mobileStyles.includes("hg-mobile-orientation-lock")) {
  errors.push("L'édition Mobile doit garder un écran dimensionné et bloquer toute interface de jeu en paysage.");
}

/* Android : tube 4:3 dans le boîtier, sans agrandissement horizontal, toutes les sélections tactiles. */
for (const token of [
  "calc((min(100vw, 540px) - 58px - env(safe-area-inset-left) - env(safe-area-inset-right)) * .75)",
  ".panem-capitol-station.panem-computer-station.panem-terminal-station.has-game-hardware",
  "grid-template-rows: var(--terminal-display-height) minmax(0, 1fr) var(--terminal-base-height)",
  "max-width: 100% !important",
  "--terminal-display-width: calc(var(--terminal-screen-height) * 1.333333 + 30px) !important",
  "--terminal-display-height: calc(var(--terminal-screen-height) + 55px) !important",
  "gap: 6px !important",
  "border-width: 4px !important",
  "flex: 0 0 23px !important",
  "width: 100% !important",
  "font-size: 12px !important",
  "min-height: 54px !important",
  "touch-action: manipulation",
  ".panem-sponsor-mini-screen",
  ".panem-computer-sidecar",
  "overflow-y: auto !important",
  "height: 100dvh !important",
  "max-height: 100dvh !important",
  "z-index: 30",
  ".panem-computer-base",
  ".modal-backdrop",
  "input[type=\"checkbox\"]",
  "input[type=\"range\"]",
  ".switch input"
]) {
  if (!mobileStyles.includes(token)) {
    errors.push("Le terminal Android doit conserver sa vitre 4:3 dans le boîtier et rendre ses sélections tactiles : " + token + ".");
  }
}
if (mobileStyles.includes("zoom: 0.85") ||
    mobileStyles.includes("width: 117.647%") ||
    mobileStyles.includes("button:not(.panem-sponsor-mini-screen)")) {
  errors.push("Aucun zoom ou élargissement artificiel ne doit sortir le contenu du tube, et les mini-écrans sponsors ne doivent pas être exclus du tactile.");
}
if (!mobileStyles.includes("font-size: 16px !important") ||
    !mobileStyles.includes("min-height: 48px !important") ||
    !mobileStyles.includes("overflow-y: auto !important") ||
    !mobileStyles.includes("max-height: 100dvh !important")) {
  errors.push("Les champs, fenêtres, commandes et panneaux latéraux doivent rester accessibles sur téléphone.");
}

/* Toutes les rubriques passent par la même coque Panem, sans écran alternatif. */
const requiredChannels = [
  "home", "dashboard", "rules", "district-guide", "arena-guide", "sponsors-guide",
  "foundation", "districts", "tributes", "simulation", "multiplayer", "creative",
  "creative-records", "creative-arena", "creative-simulation", "memorial", "settings"
];
for (const channel of requiredChannels) {
  if (!terminalShell.includes('"' + channel + '"')) {
    errors.push("La coque Panem ne déclare pas la rubrique " + channel + ".");
  }
}
if ((page.match(/<PanemTerminalShell/g) || []).length !== 1 ||
    !terminalShell.includes('data-interface={activeChannel}') ||
    !terminalShell.includes('" scene-interface scene-interface--" + activeChannel')) {
  errors.push("Chaque rubrique doit rester dans la même coque, sans retour à une ancienne interface.");
}

if (errors.length > 0) {
  for (const error of errors) process.stderr.write("ERREUR: " + error + "\\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Vérification des interfaces Panem réussie.\\n");
}
