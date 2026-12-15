"use client";

import type { OsColorPalette } from "./types";

interface OsStartMenuProps {
  palette: OsColorPalette;
  apps: Array<{ id: string; label: string }>;
  onAppClick: (appId: string) => void;
  onClose: () => void;
  theme: string;
  setTheme: (theme: string) => void;
  volume: number;
  setVolume: (volume: number) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

/**
 * Menu démarrer Panem OS — style 1980s.
 * Liste des utilitaires intégrés et réglages rapides de la station.
 * S'affiche en overlay au clic sur "DÉMARRER".
 */
export function OsStartMenu({
  palette,
  apps,
  onAppClick,
  onClose,
  theme,
  setTheme,
  volume,
  setVolume,
  soundEnabled,
  setSoundEnabled
}: OsStartMenuProps) {
  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const borderColor = `rgb(${(palette.border >> 16) & 255},${(palette.border >> 8) & 255},${palette.border & 255})`;
  const textColor = `rgb(${t},${t2},${t3})`;

  const themes: Array<{ id: string; label: string }> = [
    { id: "capitol", label: "CAPITOLE · PHOSPHORE & AMBRE" },
    { id: "phosphor-green", label: "VERT PHOSPHORE" },
    { id: "amber", label: "AMBRE" },
    { id: "cyan", label: "CYAN" },
    { id: "orange", label: "ORANGE" },
    { id: "midnight", label: "MINUIT DIGITAL" },
    { id: "ivory", label: "IVOIRE" },
    { id: "pearl", label: "NACRE" },
    { id: "gold", label: "OR CAPITOLE" },
    { id: "chrome", label: "CHROME MÉTALLIQUE" }
  ];

  return (
    <div
      id="panem-os-start-menu"
      role="region"
      aria-label="Menu des outils intégrés de PANEM OS"
      className="os-start-menu"
      style={{
        position: "absolute",
        bottom: 30,
        left: 8,
        width: 260,
        background: `rgba(3, 6, 7, 0.94)`,
        border: `1px solid ${borderColor}`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 11,
        zIndex: 2000,
        boxShadow: `0 0 14px rgba(${g},${gr2},${gr3},0.15)`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column"
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div id="panem-os-start-menu-title" className="os-start-menu-header" style={{ padding: "8px 10px", borderBottom: `1px solid ${borderColor}`, background: `rgba(${g},${gr2},${gr3},0.10)` }}>
        <div style={{ fontWeight: "bold", letterSpacing: 0.1, textShadow: `0 0 8px rgba(${g},${gr2},${gr3},0.35)` }}>PANEM OS</div>
        <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.6)`, marginTop: 2 }}>CAPITOLE · RÉSEAU ADMINISTRATIF v1.0</div>
      </div>

      <div className="os-start-menu-apps" style={{ padding: "6px 10px", flex: 1, overflowY: "auto", maxHeight: 260 }}>
        <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.1 }}>OUTILS INTÉGRÉS</div>
        {apps.map((app) => (
          <button
            key={app.id}
            className="os-start-menu-app"
            onClick={() => {
              onAppClick(app.id);
              onClose();
            }}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "6px 8px",
              background: "transparent",
              border: `1px solid transparent`,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 11,
              cursor: "pointer",
              marginBottom: 4,
              borderRadius: 2,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = `rgba(${g},${gr2},${gr3},0.12)`;
              e.currentTarget.style.borderColor = borderColor;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "transparent";
            }}
          >
            <span>{app.label}</span>
            <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.4)` }}>▸</span>
          </button>
        ))}
      </div>

      <div className="os-start-menu-settings" style={{ padding: "6px 10px", borderTop: `1px solid ${borderColor}`, background: `rgba(${g},${gr2},${gr3},0.06)` }}>
        <div style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.1 }}>RÉGLAGES RAPIDES</div>

        {/* Thème */}
        <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: textColor }}>
          <span style={{ width: 52 }}>THÈME</span>
          <select
            value={theme}
            aria-label="Thème visuel de PANEM OS"
            onChange={(e) => setTheme(e.target.value)}
            style={{
              flex: 1,
              background: `rgba(${g},${gr2},${gr3},0.12)`,
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 10,
              padding: "2px 4px",
              cursor: "pointer"
            }}
          >
            {themes.map((th) => (
              <option key={th.id} value={th.id}>
                {th.label}
              </option>
            ))}
          </select>
        </div>

        {/* Son */}
        <div style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: textColor }}>
          <span style={{ width: 52 }}>SON</span>
          <button
            aria-label={soundEnabled ? "Désactiver le son de la station" : "Activer le son de la station"}
            aria-pressed={soundEnabled}
            onClick={() => setSoundEnabled(!soundEnabled)}
            style={{
              background: `rgba(${g},${gr2},${gr3},0.12)`,
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 10,
              padding: "2px 6px",
              cursor: "pointer"
            }}
          >
            {soundEnabled ? "ON" : "OFF"}
          </button>
        </div>

        {/* Volume */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 10, color: textColor }}>
          <span style={{ width: 52 }}>VOLUME</span>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            aria-label="Volume audio de la station"
            aria-valuetext={`${volume}%`}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{
              flex: 1,
              accentColor: `rgb(${g},${gr2},${gr3})`,
              cursor: "pointer"
            }}
          />
          <span style={{ width: 28, fontSize: 10 }}>{volume}%</span>
        </div>
      </div>
    </div>
  );
}
