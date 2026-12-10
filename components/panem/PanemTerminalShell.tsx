"use client";

import type { CSSProperties, ReactNode } from "react";

export type ComputerWorkspace =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "settings";

type ProgramDefinition = {
  id: ComputerWorkspace;
  number: string;
  label: string;
  short: string;
};

type Props = {
  children: ReactNode;
  activeChannel: ComputerWorkspace;
  gameMode: "solo" | "multijoueur";
  brandTitle: string;
  brandSubtitle: string;
  saveText: string;
  gamepadConnected: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  computerPoweredOn: boolean;
  onPowerOn: () => void;
  appearanceStyle: CSSProperties;
  siteTheme: "capitole" | "district" | "arena";
};

const PROGRAMS: ProgramDefinition[] = [
  { id: "dashboard", number: "01", label: "HUNGER GAMES", short: "MENU PRINCIPAL" },
  { id: "foundation", number: "02", label: "ARCHIVES", short: "REGISTRE NATIONAL" },
  { id: "districts", number: "03", label: "DISTRICTS", short: "SECTEURS DE PANEM" },
  { id: "tributes", number: "04", label: "TRIBUTS", short: "DOSSIERS DE PARTICIPANTS" },
  { id: "simulation", number: "05", label: "ARÈNE", short: "SIMULATION DES JEUX" },
  { id: "multiplayer", number: "06", label: "RÉSEAU", short: "SESSION MULTIJOUEUR" },
  { id: "settings", number: "07", label: "PARAMÈTRES", short: "CONFIGURATION DU SYSTÈME" }
];

export default function PanemTerminalShell(props: Props) {
  const {
    children, activeChannel, gameMode, brandTitle, brandSubtitle, saveText,
    gamepadConnected, soundEnabled, onToggleSound, computerPoweredOn, onPowerOn,
    appearanceStyle, siteTheme
  } = props;

  const currentProgram = PROGRAMS.find((program) => program.id === activeChannel) ?? PROGRAMS[0];

  return (
    <main
      className={"panem-capitol-station panem-computer-station panem-terminal-station" + (computerPoweredOn ? " is-powered-on" : " is-powered-off") + " scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-theme={siteTheme}
      data-scene={activeChannel}
      data-game-mode={gameMode}
      data-powered-on={computerPoweredOn ? "true" : "false"}
      style={appearanceStyle}
    >
      <header className="panem-computer-header">
        <div className="panem-computer-brand">
          <span className="panem-computer-seal">
            <img src="/icons/panem-192.png" alt="Emblème de Panem" />
          </span>
          <span className="panem-computer-brand-copy">
            <strong>{brandTitle}</strong>
            <small>{brandSubtitle} · TERMINAL CENTRAL DE PANEM</small>
          </span>
        </div>

        <div className="panem-computer-model">
          <strong>CAPITOL COMPUTING DIVISION</strong>
          <span>ORDINATEUR CENTRAL · SÉRIE HG-01</span>
        </div>

        <div className="panem-computer-system">
          <span className="panem-computer-system-line">
            <i className={computerPoweredOn ? "is-on" : "is-off"} />
            {computerPoweredOn ? "SYSTÈME OPÉRATIONNEL" : "SYSTÈME HORS TENSION"}
          </span>
          <strong>{computerPoweredOn ? (gamepadConnected ? "CONTRÔLEUR CONNECTÉ" : "POSTE UTILISATEUR") : "EN ATTENTE DE DÉMARRAGE"}</strong>
          <small>{computerPoweredOn ? (gameMode === "solo" ? "SESSION SOLO" : "SESSION MULTIJOUEUR") : "HG-01 · VEILLE"}</small>
        </div>
      </header>

      <section className="panem-computer-display" aria-label="Écran cathodique de l’ordinateur Panem">
        <div className="panem-computer-display-top">
          <span>TERMINAL / HG-01</span>
          <strong>{currentProgram.number} · {currentProgram.label}</strong>
          <span>LECTURE / ÉCRITURE</span>
        </div>
        <div className="panem-computer-bezel">
          <div className="panem-computer-glass">
            <div className="panem-computer-screenbar">
              <span><i /> {computerPoweredOn ? "SESSION ACTIVE" : "ALIMENTATION COUPÉE"}</span>
              <strong>JEUX DE LA FAIM · PANEM</strong>
              <span>V. 50.01</span>
            </div>
            <div className="panem-computer-viewport">
              <div className="panem-program-content">{children}</div>
            </div>
            <div className="panem-computer-screen-foot">
              <span>CAPITOL CENTRAL SYSTEM</span>
              <span>{saveText}</span>
            </div>
          </div>
        </div>
        <div className="panem-computer-display-brand">
          <span>ÉCRAN À PHOSPHORE VERT</span>
          <strong>PANEM</strong>
          <span>MODÈLE HG-01</span>
        </div>
      </section>

      <footer className="panem-computer-base" aria-label="Commandes physiques du terminal">
        <div className="panem-computer-base-status">
          <div className="panem-computer-drive">
            <span>UNITÉ SYSTÈME</span>
            <strong>HG / PANEM</strong>
            <small>{computerPoweredOn ? currentProgram.number + " · " + currentProgram.short : "SYSTÈME EN VEILLE"}</small>
          </div>
          <div className="panem-computer-drive-slot" aria-hidden="true"><i /></div>
          <div className="panem-computer-indicators" aria-label="État du terminal">
            <span><i className={computerPoweredOn ? "is-on" : ""} /> ALIMENTATION</span>
            <span><i className={computerPoweredOn ? "is-on" : ""} /> MÉMOIRE</span>
            <span><i className="is-red" /> ACTIVITÉ</span>
          </div>
        </div>

        <div className="panem-computer-controls">
          <button type="button" className="panem-computer-control panem-computer-control--sound" onClick={onToggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? "Couper tous les sons du jeu" : "Activer tous les sons du jeu"}>
            <span className="panem-computer-control-lamp" />
            <strong>SON</strong>
            <small>{soundEnabled ? "MARCHE" : "COUPÉ"}</small>
          </button>
          <button type="button" className="panem-computer-control panem-computer-control--power" onClick={onPowerOn} disabled={computerPoweredOn} aria-pressed={computerPoweredOn} aria-label={computerPoweredOn ? "Ordinateur déjà allumé" : "Démarrer l’ordinateur Panem"}>
            <span className="panem-computer-control-lamp" />
            <strong>DÉMARRAGE</strong>
            <small>{computerPoweredOn ? "EN SERVICE" : "APPUYER POUR ALLUMER"}</small>
          </button>
          <div className="panem-computer-maker">
            <strong>PANEM</strong>
            <small>ORDRE · PROSPÉRITÉ · UNITÉ</small>
          </div>
        </div>
      </footer>
    </main>
  );
}
