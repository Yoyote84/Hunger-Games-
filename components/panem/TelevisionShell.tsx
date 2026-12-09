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
  roleText: string;
  gamepadConnected: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReplayIntro: () => void;
  onSoloHome: () => void;
  onMultiplayer: () => void;
  onNavigate: (channel: ComputerWorkspace) => void;
  tributeCount: number;
  livingCount: number;
  districtCount: number;
  canAccessTributes: boolean;
  canAccessSimulation: boolean;
  canAccessSettings: boolean;
  appearanceStyle: CSSProperties;
  siteTheme: "capitole" | "district" | "arena";
};

const PROGRAMS: ProgramDefinition[] = [
  { id: "dashboard", number: "01", label: "HUNGER GAMES", short: "MENU PRINCIPAL" }
];

const KEY_ROWS = [
  ["ESC", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"],
  ["²", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "°", "+"],
  ["TAB", "A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P", "^", "$"],
  ["MAJ", "Q", "S", "D", "F", "G", "H", "J", "K", "L", "M", "ENTRÉE"]
];

export default function PanemComputerShell(props: Props) {
  const {
    children, activeChannel, gameMode, brandTitle, brandSubtitle, saveText, roleText,
    gamepadConnected, soundEnabled, onToggleSound, onReplayIntro, onSoloHome,
    onMultiplayer, onNavigate, appearanceStyle, siteTheme
  } = props;

  const currentProgram = PROGRAMS.find((program) => program.id === activeChannel) ?? PROGRAMS[0];

  const navigate = (workspace: ComputerWorkspace) => {
    if (workspace === "dashboard") onSoloHome();
    else if (workspace === "multiplayer") onMultiplayer();
    else onNavigate(workspace);
  };

  return (
    <main
      className={"panem-capitol-station panem-computer-station scene-interface scene-interface--" + activeChannel}
      data-interface={activeChannel}
      data-theme={siteTheme}
      data-scene={activeChannel}
      data-game-mode={gameMode}
      style={appearanceStyle}
    >
      <header className="panem-computer-header">
        <div className="panem-computer-brand">
          <span className="panem-computer-seal">
            <img src="/icons/panem-192.png" alt="Emblème de Panem" />
          </span>
          <span className="panem-computer-brand-copy">
            <strong>{brandTitle}</strong>
            <small>{brandSubtitle} · SYSTÈME INFORMATIQUE DE PANEM</small>
          </span>
        </div>

        <div className="panem-computer-model">
          <strong>CAPITOL COMPUTING DIVISION</strong>
          <span>ORDINATEUR CENTRAL · SÉRIE HG-01</span>
        </div>

        <div className="panem-computer-system">
          <span className="panem-computer-system-line"><i /> SYSTÈME OPÉRATIONNEL</span>
          <strong>{gamepadConnected ? "CONTRÔLEUR CONNECTÉ" : "POSTE UTILISATEUR"}</strong>
          <small>{gameMode === "solo" ? "SESSION SOLO" : "SESSION MULTIJOUEUR"}</small>
        </div>
      </header>

      <aside className="panem-computer-sidebar" aria-label="Programmes de l’ordinateur Panem">
        <div className="panem-computer-sidebar-heading">
          <span>RÉPERTOIRE</span>
          <strong>PROGRAMMES</strong>
        </div>
        <nav className="panem-computer-program-list" aria-label="Menu principal">
          {PROGRAMS.map((program) => (
            <button
              key={program.id}
              type="button"
              className={"panem-computer-program" + (program.id === activeChannel ? " is-active" : "")}
              onClick={() => navigate(program.id)}
              aria-current={program.id === activeChannel ? "page" : undefined}
            >
              <span className="panem-computer-program-number">{program.number}</span>
              <span className="panem-computer-program-mark" aria-hidden="true">▸</span>
              <span className="panem-computer-program-copy">
                <strong>{program.label}</strong>
                <small>{program.short}</small>
              </span>
            </button>
          ))}
        </nav>
        <div className="panem-computer-sidebar-register">
          <span>SESSION EN COURS</span>
          <strong>{gameMode === "solo" ? "SOLO" : "MULTI"}</strong>
          <small>{roleText}</small>
        </div>
        <div className="panem-computer-sidebar-foot">
          <span className="panem-computer-led" />
          <span>RÉSEAU PANEM</span>
          <b>01</b>
        </div>
      </aside>

      <section className="panem-computer-display" aria-label="Écran de l’ordinateur Panem">
        <div className="panem-computer-display-top">
          <span>TERMINAL / HG-01</span>
          <strong>{currentProgram.number} · {currentProgram.label}</strong>
          <span>LECTURE / ÉCRITURE</span>
        </div>
        <div className="panem-computer-bezel">
          <div className="panem-computer-glass">
            <div className="panem-computer-screenbar">
              <span><i /> SESSION ACTIVE</span>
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
          <span>ÉCRAN À TUBE CATHODIQUE</span>
          <strong>PANEM</strong>
          <span>MODÈLE HG-01</span>
        </div>
      </section>

      <footer className="panem-computer-base">
        <div className="panem-computer-base-status">
          <div className="panem-computer-drive">
            <span>UNITÉ SYSTÈME</span>
            <strong>HG / PANEM</strong>
            <small>{currentProgram.number} · {currentProgram.short}</small>
          </div>
          <div className="panem-computer-drive-slot" aria-hidden="true"><i /></div>
          <div className="panem-computer-indicators" aria-label="État des commandes">
            <span><i className="is-on" /> ALIMENTATION</span>
            <span><i /> MÉMOIRE</span>
            <span><i className="is-red" /> ACTIVITÉ</span>
          </div>
        </div>

        <div className="panem-computer-keyboard" aria-hidden="true">
          {KEY_ROWS.map((keys, rowIndex) => (
            <div className="panem-computer-key-row" key={rowIndex}>
              {keys.map((key, keyIndex) => (
                <span
                  className={"panem-computer-key" + (key === "ENTRÉE" ? " panem-computer-key--enter" : "") + (key === "MAJ" || key === "TAB" ? " panem-computer-key--wide" : "")}
                  key={key + "-" + keyIndex}
                >{key}</span>
              ))}
            </div>
          ))}
          <div className="panem-computer-key-row panem-computer-key-row--last">
            <span className="panem-computer-key panem-computer-key--wide">CTRL</span>
            <span className="panem-computer-key">ALT</span>
            <span className="panem-computer-key panem-computer-key--space">ESPACE</span>
            <span className="panem-computer-key">ALT GR</span>
            <span className="panem-computer-key panem-computer-key--wide">CTRL</span>
          </div>
        </div>

        <div className="panem-computer-controls">
          <button type="button" className="panem-computer-control" onClick={onToggleSound} aria-pressed={soundEnabled}>
            <span className="panem-computer-control-lamp" />
            <strong>SON</strong>
            <small>{soundEnabled ? "MARCHE" : "COUPÉ"}</small>
          </button>
          <button type="button" className="panem-computer-control" onClick={onReplayIntro}>
            <span className="panem-computer-control-lamp" />
            <strong>DÉMARRAGE</strong>
            <small>RELANCER</small>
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
