"use client";

import type { CSSProperties, ReactNode } from "react";

export type ComputerWorkspace =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "creative" | "creative-records" | "creative-arena" | "creative-simulation" | "memorial" | "settings"
  | "home" | "rules" | "district-guide" | "arena-guide" | "sponsors-guide";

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
      className={"panem-capitol-station panem-computer-station panem-terminal-station" + (computerPoweredOn ? " is-powered-on" : " is-powered-off") + (gameExperience ? " is-game-interface" : "") + (gameHardwareEnabled ? " has-game-hardware" : "") + (mentorExpansion ? " has-mentor-expansion" : "") + (stationMode ? " is-station-panem" : "") + " scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-interface-mode={gameExperience ? "game" : "terminal"}
      data-scene={activeChannel}
      data-powered-on={computerPoweredOn ? "true" : "false"}
      style={appearanceStyle}
    >
      {stationMode && (
        <header className="panem-station-masthead" aria-label="Station Panem — poste de commandement du mentor">
          <div className="panem-station-identity">
            <span className="panem-station-overline">RÉPUBLIQUE DE PANEM · SERVICE DES JEUX</span>
            <strong>STATION PANEM</strong>
            <small>POSTE DE COMMANDEMENT DU MENTOR · SÉRIE 01</small>
          </div>
          <div className="panem-station-bus" aria-label="Périphériques raccordés en permanence">
            <span><i className={computerPoweredOn ? "is-live" : ""} /> ALIMENTATION</span>
            <span><i className="is-live" /> BUS E-08</span>
            <span><i className="is-live" /> RACK SPONSORS</span>
          </div>
          <div className="panem-station-state">
            <small>{gameExperience ? "POSTE MENTOR" : "SYSTÈME PANEM"}</small>
            <strong>{computerPoweredOn ? "EN LIGNE" : "HORS TENSION"}</strong>
          </div>
          <div className="panem-station-decals" aria-label="Marquages de propriété de la Station Panem">
            <span className="panem-station-sticker panem-station-sticker--capitol"><strong>HG <i>74</i></strong><small>CAPITOL ISSUE</small></span>
            <span className="panem-station-sticker panem-station-sticker--district"><strong>DISTRICT 12</strong><small>MENTOR UNIT · E-08</small></span>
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
      <section className="panem-computer-display" aria-label="Écran cathodique de l’ordinateur Panem">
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
        <div className="panem-computer-display-brand" aria-label="Panem">
          <img src="/icons/panem-192.png" alt="" />
          <span>PANEM</span>
        </div>
      </section>

      {mentorExpansion}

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
          <button type="button" role="switch" aria-checked={computerPoweredOn}
            className={"panem-computer-control panem-computer-control--power" + (computerPoweredOn ? " is-switch-on" : " is-switch-off")}
            onClick={onPowerToggle} aria-pressed={computerPoweredOn}
            aria-label={computerPoweredOn ? "Éteindre l’ordinateur" : "Démarrer l’ordinateur"}>
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <span className="panem-power-switch-assembly" aria-hidden="true">
              <span className="panem-power-switch-track"><span className="panem-power-switch-lever" /></span>
              <span className="panem-power-switch-marks"><i>0</i><i>I</i></span>
            </span>
            <span className="panem-power-switch-label"><strong>ALIMENTATION</strong><small>{computerPoweredOn ? "ON · CIRCUIT ACTIF" : "OFF · CIRCUIT COUPÉ"}</small></span>
          </button>
        </div>
      </footer>
    </main>
  );
}
