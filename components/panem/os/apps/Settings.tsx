"use client";

import { useCallback } from "react";
import { usePanemOsContext } from "../OsContext";
import { OS_PALETTES, type OsTheme } from "../types";

interface SettingsProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Paramètres Panem OS — thème, volume, son, fond d'écran.
 * Style 1980s : panneaux sombre, texte monospace, contrôles mécaniques.
 */
export function Settings({ bridge, window, onClose }: SettingsProps) {
  const { state, actions } = usePanemOsContext();
  const palette = OS_PALETTES[state.theme];

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;
  const b = (palette.border >> 16) & 255;
  const b2 = (palette.border >> 8) & 255;
  const b3 = palette.border & 255;
  const borderColor = `rgba(${b},${b2},${b3},0.45)`;

  const themes: Array<{ id: string; label: string }> = [
    { id: "capitol", label: "CAPITOLE · PHOSPHORE & AMBRE" },
    { id: "phosphor-green", label: "VERT PHOSPHORE CRT" },
    { id: "amber", label: "AMBRE MONOCHROME" },
    { id: "cyan", label: "CYAN TECHNIQUE" },
    { id: "orange", label: "ORANGE ALERTE" },
    { id: "midnight", label: "MINUIT DIGITAL" },
    { id: "ivory", label: "IVOIRE" },
    { id: "pearl", label: "NACRE" },
    { id: "gold", label: "OR CAPITOLE" },
    { id: "chrome", label: "CHROME MÉTALLIQUE" }
  ];

  const handleSetTheme = useCallback(
    (id: string) => {
      actions.setTheme(id as OsTheme);
    },
    [actions]
  );

  return (
    <div
      className="os-settings"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `rgb(${ (palette.bg >> 16) & 255 },${ (palette.bg >> 8) & 255 },${ palette.bg & 255 })`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 11,
        border: `1px solid ${borderColor}`,
        boxShadow: `0 0 10px rgba(${g},${gr2},${gr3},0.10)`
      }}
    >
      <div className="os-settings-header" style={{
        padding: "10px 12px",
        borderBottom: `1px solid ${borderColor}`,
        background: `rgba(${g},${gr2},${gr3},0.10)`
      }}>
        <span style={{ color: greenColor, fontWeight: "bold", textShadow: `0 0 6px ${greenColor}` }}>PARAMÈTRES</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, marginLeft: 10 }}>PANEM OS v1.0</span>
      </div>

      <div className="os-settings-body" style={{ flex: 1, padding: "14px", overflowY: "auto" }}>
        {/* Thème */}
        <div className="os-settings-section" style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 10, color: `rgba(${t},${t2},${t3},0.7)`, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.1, fontWeight: "bold" }}>THÈME VISUEL</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {themes.map((th) => (
              <button
                key={th.id}
                onClick={() => handleSetTheme(th.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 10px",
                  background: state.theme === th.id ? `rgba(${g},${gr2},${gr3},0.20)` : `rgba(${g},${gr2},${gr3},0.08)`,
                  border: `1px solid ${state.theme === th.id ? greenColor : borderColor}`,
                  color: textColor,
                  fontFamily: '"Courier New", monospace',
                  fontSize: 11,
                  cursor: "pointer",
                  textAlign: "left"
                }}
              >
                <span style={{
                  width: 14,
                  height: 14,
                  border: `1px solid ${greenColor}`,
                  background: state.theme === th.id ? greenColor : "transparent",
                  boxShadow: state.theme === th.id ? `0 0 8px ${greenColor}` : "none"
                }} />
                <span>{th.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Son */}
        <div className="os-settings-section" style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 10, color: `rgba(${t},${t2},${t3},0.7)`, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.1, fontWeight: "bold" }}>AUDIO</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: `rgba(${g},${gr2},${gr3},0.08)`, border: `1px solid ${borderColor}`, borderRadius: 2 }}>
            <span style={{ fontSize: 10 }}>SON SYSTÈME</span>
            <button
              onClick={() => actions.setSoundEnabled(!state.soundEnabled)}
              style={{
                background: state.soundEnabled ? `rgba(${g},${gr2},${gr3},0.20)` : `rgba(${g},${gr2},${gr3},0.08)`,
                border: `1px solid ${borderColor}`,
                color: textColor,
                fontFamily: '"Courier New", monospace',
                fontSize: 10,
                padding: "2px 8px",
                cursor: "pointer"
              }}
            >
              {state.soundEnabled ? "ACTIVÉ" : "DÉSACTIVÉ"}
            </button>
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", background: `rgba(${g},${gr2},${gr3},0.08)`, border: `1px solid ${borderColor}`, borderRadius: 2 }}>
            <span style={{ fontSize: 10, width: 70 }}>VOLUME</span>
            <input
              type="range"
              min="0"
              max="100"
              value={state.volume}
              onChange={(e) => actions.setVolume(Number(e.target.value))}
              style={{ flex: 1, accentColor: greenColor, cursor: "pointer" }}
            />
            <span style={{ fontSize: 10, minWidth: 28 }}>{state.volume}%</span>
          </div>
        </div>

        {/* Informations système */}
        <div className="os-settings-section" style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 10, color: `rgba(${t},${t2},${t3},0.7)`, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.1, fontWeight: "bold" }}>SYSTÈME</div>
          <div style={{ padding: "10px", background: `rgba(${g},${gr2},${gr3},0.08)`, border: `1px solid ${borderColor}`, borderRadius: 2, fontSize: 10, lineHeight: 1.6 }}>
            <div style={{ color: greenColor, marginBottom: 4 }}>PANEM OS — v1.0 (expérimental)</div>
            <div>Ordinateur personnel · Administration du Capitole</div>
            <div>Interface : CRT monochrome 4:3</div>
            <div>Architecture : PANEM OS moteur central</div>
            <div>Fenêtres : gestionnaire intégré</div>
            <div>Fichiers : système virtuel (localStorage)</div>
          </div>
        </div>

        {/* Actions */}
        <div className="os-settings-section">
          <div style={{ fontSize: 10, color: `rgba(${t},${t2},${t3},0.7)`, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.1, fontWeight: "bold" }}>ACTIONS</div>
          <button
            onClick={() => {
              actions.notify("PARAMÈTRES", "Préférences enregistrées.", "settings");
            }}
            style={{
              background: `rgba(${g},${gr2},${gr3},0.15)`,
              border: `1px solid ${borderColor}`,
              color: textColor,
              fontFamily: '"Courier New", monospace',
              fontSize: 10,
              padding: "6px 12px",
              cursor: "pointer"
            }}
          >
            ENREGISTRER LES PRÉFÉRENCES
          </button>
        </div>
      </div>
    </div>
  );
}
