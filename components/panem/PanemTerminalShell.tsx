"use client";

import type { CSSProperties, ReactNode } from "react";

export type ComputerWorkspace =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "creative" | "creative-records" | "creative-arena" | "creative-simulation" | "memorial" | "settings"
  | "home" | "rules" | "district-guide" | "arena-guide" | "sponsors-guide" | "mentor";

type Props = {
  children: ReactNode;
  screenOverlay?: ReactNode;
  gameHardwareStatus?: ReactNode;
  gameHardwareSide?: ReactNode;
  mentorExpansion?: ReactNode;
  stationMode?: boolean;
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
  children, screenOverlay, gameHardwareStatus, gameHardwareSide, mentorExpansion, stationMode = false, activeChannel, gameExperience, gameHardwareEnabled, soundEnabled, onToggleSound,
  volumePercent, onVolumeDown, onVolumeUp,
  computerPoweredOn, onPowerToggle, gameMonitorView, onToggleGameMonitor, gameMonitorOverlay, appearanceStyle
}: Props) {
  return (
    <main
      aria-label="Ordinateur personnel PANEM PC"
      className={"panem-capitol-station panem-computer-station panem-terminal-station" + (computerPoweredOn ? " is-powered-on" : " is-powered-off") + (gameExperience ? " is-game-interface" : "") + (gameHardwareEnabled ? " has-game-hardware" : "") + (mentorExpansion ? " has-mentor-expansion" : "") + (stationMode ? " is-station-panem" : "") + " scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-interface-mode={gameExperience ? "game" : "terminal"}
      data-scene={activeChannel}
      data-powered-on={computerPoweredOn ? "true" : "false"}
      style={appearanceStyle}
    >
      {stationMode && (
        <header className="panem-station-masthead panem-personal-computer-masthead" aria-label="Station Panem du Capitole">
          <div className="panem-station-identity">
            <span className="panem-station-overline">PANEM OS · SYSTÈME CENTRAL</span>
            <small>STATION PANEM · ADMINISTRATION DES JEUX</small>
          </div>
          <div className="panem-station-bus" aria-label="État des modules et périphériques de la station">
            <span><i className="is-live" /> MÉMOIRE</span>
            <span><i className="is-live" /> MODULES</span>
          </div>
          <div className="panem-station-state">
          </div>
          <div className="panem-station-decals" aria-label="Étiquettes de l'ordinateur personnel">
          </div>
        </header>
      )}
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
      <section className="panem-computer-display" aria-label="Écran cathodique du PC PANEM">
        <div className="panem-computer-bezel">
          <div className="panem-computer-glass">
            <div className="panem-computer-viewport">
              <div className="panem-program-content" data-interface-version="capitol-2026" data-game-screen={activeChannel}>{children}</div>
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
        <div className="panem-computer-display-brand" aria-label="PANEM PC">
          <img src="/icons/panem-192.png" alt="" />
          <span>PANEM PC</span>
        </div>
      </section>

      {mentorExpansion}

      <footer className="panem-computer-base" aria-label="Commandes physiques du PC PANEM">
        <div className="panem-computer-drive-slot" aria-hidden="true"><i /></div>
        <div className="panem-computer-controls">
          <button type="button" className="panem-computer-control panem-computer-control--sound"
            onClick={onToggleSound} aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Couper tous les sons de PANEM OS" : "Activer tous les sons de PANEM OS"}>
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <strong>SON</strong>
          </button>
          <div className="panem-computer-volume panem-computer-volume--vintage" aria-label="Réglage du volume">
            <span className="panem-computer-volume-label">VOL</span>
            <button type="button" className="panem-computer-volume-step panem-computer-volume-step--vintage" onClick={onVolumeDown}
              disabled={volumePercent <= 0} aria-label="Diminuer le volume">−</button>
            <output className="panem-computer-volume-readout panem-computer-volume-readout--vintage" aria-live="polite">{volumePercent}%</output>
            <button type="button" className="panem-computer-volume-step panem-computer-volume-step--vintage" onClick={onVolumeUp}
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
          <div role="group" aria-label="Alimentation de la Station Panem"
            aria-pressed={computerPoweredOn}
            className={"panem-computer-control panem-computer-control--power panem-computer-control--power--vintage" + (computerPoweredOn ? " is-switch-on" : " is-switch-off")}>
            <span className="panem-computer-control-lamp panem-computer-control-lamp--power" aria-hidden="true" />
            <button type="button" role="switch" aria-checked={computerPoweredOn}
              className="panem-power-switch-assembly panem-power-switch-assembly--vintage"
              onClick={onPowerToggle}
              style={{ border: 0, padding: 0, background: "transparent", cursor: "pointer" }}
              aria-label={computerPoweredOn ? "Éteindre le PC PANEM" : "Démarrer le PC PANEM"}>
              <span className="panem-power-switch-pusher panem-power-switch-pusher--vintage" />
              <span className="panem-power-switch-pusher-glow panem-power-switch-pusher-glow--vintage" />
            </button>
            <span className="panem-power-switch-label"><strong>ALIMENTATION</strong><small>{computerPoweredOn ? "ON · CIRCUIT ACTIF" : "OFF · CIRCUIT COUPÉ"}</small></span>
          </div>
        </div>
      </footer>
    </main>
  );
}
