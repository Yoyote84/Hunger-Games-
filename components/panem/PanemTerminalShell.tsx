"use client";

import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

const MENTOR_MODULES = [
  { view: "observation", label: "OBSERVATION", description: "Caméras et comportements publics" },
  { view: "health", label: "SANTÉ", description: "Blessures visibles à l'écran" },
  { view: "equipment", label: "ÉQUIPE", description: "Colis sponsor envoyés" },
  { view: "strategy", label: "STRATÉGIE", description: "Doctrine comportementale du district" },
  { view: "arena", label: "ARÈNE", description: "Climat, terrain et dangers" },
  { view: "events", label: "ÉVÉN.", description: "Événements conditionnels actifs" },
  { view: "journal", label: "JOURNAL", description: "Chronologie publique du district" },
  { view: "archive", label: "ARCH.", description: "Chroniques des éditions terminées" }
] as const;

export type ComputerWorkspace =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "creative" | "creative-records" | "creative-arena" | "creative-simulation" | "memorial" | "settings"
  | "home" | "rules" | "district-guide" | "arena-guide" | "sponsors-guide";

type Props = {
  children: ReactNode;
  screenOverlay?: ReactNode;
  gameHardwareStatus?: ReactNode;
  gameHardwareSide?: ReactNode;
  activeChannel: ComputerWorkspace;
  gameExperience: boolean;
  gameHardwareEnabled: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  volumePercent: number;
  onVolumeDown: () => void;
  onVolumeUp: () => void;
  computerPoweredOn: boolean;
  onPowerToggle: () => void;
  gameMonitorView: "tributes" | "live" | "observation" | "health" | "equipment" | "strategy" | "arena" | "events" | "journal" | "archive" | null;
  onToggleGameMonitor: (view: "tributes" | "live" | "observation" | "health" | "equipment" | "strategy" | "arena" | "events" | "journal" | "archive" | null) => void;
  gameMonitorOverlay?: ReactNode;
  appearanceStyle: CSSProperties;
};

export default function PanemTerminalShell({
  children, screenOverlay, gameHardwareStatus, gameHardwareSide, activeChannel, gameExperience, gameHardwareEnabled, soundEnabled, onToggleSound,
  volumePercent, onVolumeDown, onVolumeUp,
  computerPoweredOn, onPowerToggle, gameMonitorView, onToggleGameMonitor, gameMonitorOverlay, appearanceStyle
}: Props) {
  const [extensionOpen, setExtensionOpen] = useState(false);
  return (
    <main
      className={"panem-capitol-station panem-computer-station panem-terminal-station" + (computerPoweredOn ? " is-powered-on" : " is-powered-off") + (gameExperience ? " is-game-interface" : "") + (gameHardwareEnabled ? " has-game-hardware" : "") + " scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-interface-mode={gameExperience ? "game" : "terminal"}
      data-scene={activeChannel}
      data-powered-on={computerPoweredOn ? "true" : "false"}
      style={appearanceStyle}
    >
      {(gameHardwareStatus || gameHardwareSide) && (
        <aside className="panem-computer-sidecar" aria-label="Console physique des sponsors">
          {gameHardwareStatus && (
            <div className="panem-computer-sidecar-status">
              {gameHardwareStatus}
            </div>
          )}
          {gameHardwareSide}
        </aside>
      )}
      <section className="panem-computer-display" aria-label="Écran cathodique de l’ordinateur Panem">
        <div className="panem-computer-bezel">
          <div className="panem-computer-glass">
            <div className="panem-computer-viewport">
              <div className="panem-program-content">{children}</div>
              {gameMonitorOverlay && (
                <div className="panem-game-monitor-layer">
                  {gameMonitorOverlay}
                </div>
              )}
            </div>
            {screenOverlay && (
              <div className="panem-computer-screen-overlay">
                {screenOverlay}
              </div>
            )}
          </div>
        </div>
        <div className="panem-computer-display-brand" aria-label="Panem">
          <img src="/icons/panem-192.png" alt="" />
          <span>PANEM</span>
        </div>
      </section>

      <footer className="panem-computer-base" aria-label="Commandes physiques de l’ordinateur">
        <div className="panem-computer-drive-slot" aria-hidden="true"><i /></div>
        <div className="panem-computer-controls">
          <button type="button" className="panem-computer-control panem-computer-control--sound"
            onClick={onToggleSound} aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Couper tous les sons du jeu" : "Activer tous les sons du jeu"}>
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <strong>SON</strong>
          </button>
          <div className="panem-computer-volume" aria-label="Réglage du volume">
            <span className="panem-computer-volume-label">VOL</span>
            <button type="button" className="panem-computer-volume-step" onClick={onVolumeDown}
              disabled={volumePercent <= 0} aria-label="Diminuer le volume">−</button>
            <output className="panem-computer-volume-readout" aria-live="polite">{volumePercent}%</output>
            <button type="button" className="panem-computer-volume-step" onClick={onVolumeUp}
              disabled={volumePercent >= 100} aria-label="Augmenter le volume">+</button>
          </div>
          <button type="button" className="panem-computer-control panem-computer-control--monitor"
            onClick={() => onToggleGameMonitor(gameMonitorView === "tributes" ? null : "tributes")}
            aria-pressed={gameMonitorView === "tributes"} disabled={!computerPoweredOn}
            aria-label="Afficher le suivi complet des tributs de notre district">
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <strong>TRIBUT</strong>
          </button>
          <button type="button" className="panem-computer-control panem-computer-control--monitor"
            onClick={() => onToggleGameMonitor(gameMonitorView === "live" ? null : "live")}
            aria-pressed={gameMonitorView === "live"} disabled={!computerPoweredOn}
            aria-label="Afficher la messagerie LIN pour les échanges des mentors">
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <strong>LIN</strong>
          </button>
          <div className="panem-command-extension">
            <button type="button" className="panem-computer-control panem-computer-control--extension"
              onClick={() => setExtensionOpen((open) => !open)}
              aria-expanded={extensionOpen} aria-pressed={extensionOpen}
              disabled={!computerPoweredOn || !gameExperience}
              aria-label={extensionOpen ? "Refermer les modules de mentor" : "Ouvrir les modules de mentor"}>
              <span className="panem-computer-control-lamp" aria-hidden="true" />
              <strong>EXT.</strong>
            </button>
            {extensionOpen && (
              <div className="panem-command-extension-bank" aria-label="Huit modules de mentor">
                <span className="panem-command-extension-title">EXTENSION · CELLULE DU MENTOR · 8 MODULES</span>
                {MENTOR_MODULES.map((module) => (
                  <button type="button" key={module.view}
                    className={gameMonitorView === module.view ? "is-active" : ""}
                    aria-pressed={gameMonitorView === module.view}
                    onClick={() => { onToggleGameMonitor(module.view); setExtensionOpen(false); }}>
                    <strong>{module.label}</strong><small>{module.description}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="panem-computer-control panem-computer-control--power"
            onClick={onPowerToggle} aria-pressed={computerPoweredOn}
            aria-label={computerPoweredOn ? "Éteindre l’ordinateur" : "Démarrer l’ordinateur"}>
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <span className="panem-computer-power-symbol" aria-hidden="true">⏻</span>
            <strong>{computerPoweredOn ? "ARRÊT" : "DÉMARRAGE"}</strong>
          </button>
        </div>
      </footer>
    </main>
  );
}
