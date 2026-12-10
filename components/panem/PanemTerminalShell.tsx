"use client";

import type { CSSProperties, ReactNode } from "react";

export type ComputerWorkspace =
  | "dashboard" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "settings";

type Props = {
  children: ReactNode;
  activeChannel: ComputerWorkspace;
  soundEnabled: boolean;
  onToggleSound: () => void;
  computerPoweredOn: boolean;
  onPowerOn: () => void;
  appearanceStyle: CSSProperties;
  siteTheme: "capitole" | "district" | "arena";
};

export default function PanemTerminalShell({
  children, activeChannel, soundEnabled, onToggleSound,
  computerPoweredOn, onPowerOn, appearanceStyle, siteTheme
}: Props) {
  return (
    <main
      className={"panem-capitol-station panem-computer-station panem-terminal-station" + (computerPoweredOn ? " is-powered-on" : " is-powered-off") + " scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-theme={siteTheme}
      data-scene={activeChannel}
      data-powered-on={computerPoweredOn ? "true" : "false"}
      style={appearanceStyle}
    >
      <section className="panem-computer-display" aria-label="Écran cathodique de l’ordinateur Panem">
        <div className="panem-computer-bezel">
          <div className="panem-computer-glass">
            <div className="panem-computer-viewport">
              <div className="panem-program-content">{children}</div>
            </div>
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
          <button type="button" className="panem-computer-control panem-computer-control--power"
            onClick={onPowerOn} disabled={computerPoweredOn} aria-pressed={computerPoweredOn}
            aria-label={computerPoweredOn ? "Ordinateur allumé" : "Démarrer l’ordinateur"}>
            <span className="panem-computer-control-lamp" aria-hidden="true" />
            <span className="panem-computer-power-symbol" aria-hidden="true">⏻</span>
            <strong>DÉMARRAGE</strong>
          </button>
        </div>
      </footer>
    </main>
  );
}
