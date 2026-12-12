"use client";

export type PanemMentorModuleView =
  | "observation" | "health" | "equipment" | "strategy"
  | "arena" | "events" | "journal" | "archive";

const MODULES: ReadonlyArray<{
  view: PanemMentorModuleView;
  code: string;
  label: string;
  detail: string;
}> = [
  { view: "observation", code: "01", label: "OBSERVATION", detail: "CAMÉRAS · FAITS PUBLICS" },
  { view: "health", code: "02", label: "SANTÉ", detail: "BLESSURES · SIGNAUX VISIBLES" },
  { view: "equipment", code: "03", label: "ÉQUIPE", detail: "COLIS SPONSORS TRANSMIS" },
  { view: "strategy", code: "04", label: "STRATÉGIE", detail: "DOCTRINE DU DISTRICT" },
  { view: "arena", code: "05", label: "ARÈNE", detail: "CLIMAT · TERRAIN · DANGERS" },
  { view: "events", code: "06", label: "ÉVÉNEMENTS", detail: "RÈGLES CONDITIONNELLES" },
  { view: "journal", code: "07", label: "JOURNAL", detail: "CHRONOLOGIE PUBLIQUE" },
  { view: "archive", code: "08", label: "ARCHIVES", detail: "ÉDITIONS CONSERVÉES" }
];

type Props = {
  activeView: PanemMentorModuleView | "tributes" | "live" | null;
  disabled: boolean;
  onSelect: (view: PanemMentorModuleView) => void;
};

export default function PanemMentorExpansion({ activeView, disabled, onSelect }: Props) {
  return (
    <aside className="panem-mentor-expansion" aria-label="Périphérique externe des huit modules du mentor">
      <header className="panem-mentor-expansion-header">
        <div className="panem-mentor-expansion-brand">
          <span>CAPITOL · PANEM CONTROL BUS</span>
          <strong>RACK MODULAIRE E-08</strong>
          <small>PÉRIPHÉRIQUE PERMANENT · 8 VOIES</small>
        </div>
        <div className="panem-mentor-expansion-lamps" aria-label={disabled ? "Périphérique en veille" : "Périphérique alimenté"}>
          <span><i className={disabled ? "is-off" : "is-on"} />PWR</span>
          <span><i className="is-linked" />BUS</span>
        </div>
      </header>

      <div className="panem-mentor-expansion-section">
        <span>BUS AUXILIAIRE · PORT 08</span>
        <strong>8 MODULES INSTALLÉS · BUS RACCORDÉ</strong>
      </div>

      <nav className="panem-mentor-expansion-modules" aria-label="Sélecteurs physiques des modules externes">
        {MODULES.map((module) => {
          const selected = activeView === module.view;
          return (
            <button
              className={"panem-mentor-expansion-module" + (selected ? " is-active" : "")}
              key={module.view}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={module.label + " : afficher ce module sur l’écran du PC Panem"}
              onClick={() => onSelect(module.view)}
            >
              <span className="panem-mentor-expansion-code">{module.code}</span>
              <span className="panem-mentor-expansion-copy">
                <strong>{module.label}</strong>
                <small>{module.detail}</small>
              </span>
              <span className="panem-mentor-expansion-lamp" aria-hidden="true" />
            </button>
          );
        })}
      </nav>

      <footer className="panem-mentor-expansion-footer">
        <span><i aria-hidden="true" /> BUS MATÉRIEL · LIAISON FIXE</span>
        <small>PORT E-08 · STATION PANEM</small>
      </footer>
      <span className="panem-mentor-expansion-vent" aria-hidden="true" />
    </aside>
  );
}
