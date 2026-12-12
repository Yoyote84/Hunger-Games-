import { existsSync, readFileSync } from "node:fs";
const errors = [];
const read = (path) => {
  if (!existsSync(path)) { errors.push("Fichier requis absent : " + path); return ""; }
  return readFileSync(path, "utf8");
};
const layout = read("app/layout.tsx");
const page = read("components/HungerGamesApp.tsx");
const multiplayer = read("components/MultiplayerPanel.tsx");
const launch = read("components/panem/ArenaLaunchTerminal.tsx");
const monitor = read("components/panem/PanemGameMonitor.tsx");
const commandModules = read("components/panem/PanemCommandModules.tsx");
const shell = read("components/panem/PanemTerminalShell.tsx");
const globalStyles = read("app/globals.css");
const hardware = read("app/interfaces/panem-hardware.css");
const ui = read("app/interfaces/capitol-game-ui.css");
const pc = read("PC/pc.module.css");
const mobile = read("Mobile/mobile.module.css");
const cropper = read("components/TributePortraitCropper.tsx");

for (const path of ['./globals.css','./interfaces/panem-hardware.css','./interfaces/capitol-game-ui.css']) {
  if (!layout.includes(path)) errors.push("Import canonique manquant : " + path);
}
for (const old of ['shared.css','archives.css','districts.css','tributes.css','network.css','settings.css','panem-television.css','panem-terminal.css','panem-terminal-game.css','panem-computer-hardware.css','solo-creative-memorial.css','arena.css','sponsor-hardware.css','panem-station-reimagined.css','game-interface-redesign.css']) {
  if (layout.includes(old)) errors.push("Ancienne feuille toujours importée : " + old);
}
for (const screen of ['welcome','mode-selection','rules','district-guide','arena-guide','sponsors-guide','archives','tribute-register','tribute-list','arena','creative-districts','creative-records','creative-launch','creative-live','memorial','settings']) {
  if (!page.includes('capitol-screen--' + screen)) errors.push("Écran non refondu : " + screen);
}
if (!multiplayer.includes('capitol-screen--multiplayer')) errors.push("Le Multijoueur n'a pas sa composition propre.");
if (!launch.includes('creative-mentor-selection') || !launch.includes('arena-sponsor-presentation') ||
    !ui.includes('.creative-mentor-selection') || !ui.includes('.arena-sponsor-presentation')) errors.push("Préparation du district mentor et présentation sponsors non stylées.");
for (const token of ['.panem-reference-panel','.archive-station','.district-broadcast-station','.reaping-broadcast-studio','.arena-mentor-console','.multiplayer-content','.capitol-regie-studio','.editor-modal','.tribute-cropper-panel','.panem-game-monitor','.panem-command-view','.panem-live-chat']) {
  if (!ui.includes(token)) errors.push("La nouvelle interface ne couvre pas " + token);
}
for (const obsolete of ['#123b73','#194984','#225b98','rgba(20,59,111','rgba(73,132,220']) {
  if (ui.includes(obsolete) || globalStyles.includes(obsolete) || hardware.includes(obsolete)) errors.push("Palette bleue historique restante : " + obsolete);
}
for (const obsoleteSelector of ['.panem-program-content .panem-reference-panel','.panem-program-content .arena-mentor-console','.panem-program-content .multiplayer-content']) {
  if (hardware.includes(obsoleteSelector)) errors.push("La feuille matérielle contient un style de rubrique : " + obsoleteSelector);
}
for (const token of ['.panem-station-masthead','.panem-computer-display','.panem-computer-glass','.panem-computer-base','.panem-computer-controls','.panem-power-switch-track','.panem-mentor-expansion','.panem-sponsor-hardware-rail','.panem-sponsor-mini-screen']) {
  if (!hardware.includes(token)) errors.push("Élément du PC Panem non conservé : " + token);
}
if (!shell.includes('data-interface-version="capitol-2026"') || !shell.includes('panem-station-masthead') || !shell.includes('panem-computer-display')) errors.push("Coque matérielle Panem incomplète.");
for (const token of ['hunger-games-countdown.mp3']) {
  if (!launch.includes(token)) errors.push("Compte à rebours audio du jeu absent : " + token);
}
for (const token of ['The_Hunger_Games_Canon.mp3','chooseIntroVideo','choosePcLockVideo']) {
  if (!page.includes(token)) errors.push("Média ou son de jeu non préservé : " + token);
}
if (!page.includes('ArenaBroadcast') || !page.includes('PanemGameMonitor') || !page.includes('advanceSimulation') || !page.includes('startSimulation') || !page.includes('MultiplayerPanel')) errors.push("Connexion vers le moteur, le mentor ou le multijoueur manquante.");
if (!page.includes('data-game-form="tribute"') || !ui.includes('.editor-modal')) errors.push("Formulaire du tribut non intégré à la nouvelle identité.");
if (!monitor.includes('panem-tribute-dossiers') || !commandModules.includes('panem-command-view')) errors.push("Modules du moniteur mentor absents.");
if (!cropper.includes('handlePointerDown') || !cropper.includes('handlePointerMove') || !cropper.includes('onConfirm(canvas.toDataURL')) errors.push("Recadrage interactif du portrait absent.");
if (!pc.includes('aspect-ratio: 4 / 3') || !pc.includes('--terminal-screen-height')) errors.push("La vitre CRT PC a perdu le ratio 4:3.");
for (const token of ['aspect-ratio:4/3','--terminal-screen-height','hg-mobile-orientation-lock','touch-action:manipulation','min-height:44px','overflow-y:auto']) if (!mobile.includes(token)) errors.push("Adaptation tactile Android absente : " + token);

if (errors.length) {
  for (const error of errors) process.stderr.write("ERREUR: " + error + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Contrat de la nouvelle interface capitoline vérifié.\n");
}
