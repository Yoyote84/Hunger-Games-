"use client";

import { useCallback, useEffect, useState } from "react";
import type { OsWindow, OsColorPalette } from "./types";

interface OsTaskbarProps {
  palette: OsColorPalette;
  openWindows: OsWindow[];
  focusedWindowId: string | null;
  theme: string;
  startMenuOpen: boolean;
  setStartMenuOpen: (open: boolean) => void;
  onAppClick: (appId: string) => void;
  onFocusWindow: (windowId: string) => void;
  onCloseWindow: (windowId: string) => void;
  onMinimizeWindow: (windowId: string) => void;
  onMaximizeWindow: (windowId: string) => void;
  onCloseAppWindows: (appId: string) => void;
}

/**
 * Barre des tâches Panem OS — bas de l'écran.
 * Bouton "DÉMARRER", applications ouvertes, heure, indicateur de son.
 * Style 1980s : barre sombre, bordure phosphore, texte monospace.
 */
export function OsTaskbar({
  palette,
  openWindows,
  focusedWindowId,
  theme,
  startMenuOpen,
  setStartMenuOpen,
  onAppClick,
  onFocusWindow,
  onCloseWindow,
  onMinimizeWindow,
  onMaximizeWindow,
  onCloseAppWindows
}: OsTaskbarProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.getHours().toString().padStart(2, "0") +
        ":" +
        now.getMinutes().toString().padStart(2, "0")
      );
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;

  const borderColor = `rgb(${(palette.border >> 16) & 255},${(palette.border >> 8) & 255},${palette.border & 255})`;
  const textColor = `rgb(${t},${t2},${t3})`;
  const themeLabel = theme === "capitol"
    ? "PHOSPHORE & AMBRE"
    : theme === "phosphor-green"
      ? "VERT PHOSPHORE"
      : theme === "amber"
        ? "AMBRE"
        : theme === "cyan"
          ? "CYAN"
          : "ORANGE";

  // Applications ouvertes (groupées par appId, une entrée par fenêtre)
  const windowButtons = openWindows
    .map((w) => {
      const isFocused = w.id === focusedWindowId;
      return (
        <button
          key={w.id}
          className="os-taskbar-button"
          onClick={() => onFocusWindow(w.id)}
          onContextMenu={(e) => {
            e.preventDefault();
            onCloseWindow(w.id);
          }}
          title={w.title}
          aria-label={`${w.title} · ${w.minimized ? "réduite" : isFocused ? "au premier plan" : "ouverte"}`}
          style={{
            background: w.minimized
              ? `rgba(${g},${gr2},${gr3},0.04)`
              : isFocused
                ? `rgba(${g},${gr2},${gr3},0.25)`
                : `rgba(${g},${gr2},${gr3},0.08)`,
            border: `1px solid ${isFocused ? borderColor : "rgba(0,0,0,0.35)"}`,
            color: textColor,
            fontFamily: '"Courier New", monospace',
            fontSize: 10,
            fontWeight: isFocused ? "bold" : "normal",
            textShadow: isFocused ? `0 0 6px rgba(${g},${gr2},${gr3},0.35)` : "none"
          }}
        >
          {w.title.length > 14 ? w.title.slice(0, 12) + "…" : w.title}
        </button>
      );
    });

  return (
    <div
      className="os-taskbar"
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        display: "flex",
        alignItems: "center",
        background: `rgba(3, 6, 7, 0.92)`,
        borderTop: `1px solid ${borderColor}`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 10,
        zIndex: 1000,
        padding: "0 8px",
        boxSizing: "border-box"
      }}
    >
      {/* Bouton Démarrer */}
      <button
        className="os-taskbar-start"
        aria-haspopup="true"
        aria-expanded={startMenuOpen}
        aria-controls="panem-os-start-menu"
        aria-label="Menu des outils intégrés de PANEM OS"
        onClick={() => setStartMenuOpen(!startMenuOpen)}
        style={{
          background: `rgba(${g},${gr2},${gr3},0.18)`,
          border: `1px solid ${borderColor}`,
          color: textColor,
          fontFamily: '"Courier New", monospace',
          fontSize: 10,
          fontWeight: "bold",
          padding: "2px 8px",
          borderRadius: 2,
          cursor: "pointer",
          marginRight: 8,
          textShadow: `0 0 6px rgba(${g},${gr2},${gr3},0.35)`
        }}
      >
        DÉMARRER
      </button>

      {/* Fenêtres ouvertes */}
      <div
        className="os-taskbar-windows"
        style={{
          display: "flex",
          gap: 4,
          flex: 1,
          minWidth: 0,
          overflow: "hidden"
        }}
      >
        {windowButtons}
      </div>

      {/* Séparateur */}
      <div
        style={{
          width: 1,
          height: 16,
          background: `rgba(${g},${gr2},${gr3},0.25)`,
          margin: "0 10px"
        }}
      />

      {/* Heure */}
      <div className="os-taskbar-clock" style={{ color: textColor, whiteSpace: "nowrap" }}>
        {time}
      </div>

      {/* Indicateur de thème / son */}
      <span className="os-taskbar-status" style={{ color: `rgba(${t},${t2},${t3},0.6)`, marginLeft: 10 }}>
        {theme === "capitol" ? "CAPITOLE" : "SYSTÈME"} · {themeLabel}
      </span>
    </div>
  );
}
