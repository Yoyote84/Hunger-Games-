"use client";

import type { OsColorPalette } from "./types";

interface OsIconProps {
  id: string;
  label: string;
  type: "folder" | "document" | "image" | "video" | "audio" | "application" | "system";
  onClick: () => void;
  palette: OsColorPalette;
}

const ICON_GLYPHS: Record<string, string> = {
  folder: "◧",
  document: "▣",
  image: "◩",
  video: "▣",
  audio: "◧",
  application: "▦",
  system: "⌘",
  terminal: "⟹",
  explorer: "◱",
  settings: "⚙",
  media: "▶",
  archives: "🗄",
  game: "▲"
};

/**
 * Icône de bureau Panem OS — style 1980s.
 * Petit carré phosphore avec texte monospace dessous.
 */
export function OsIcon({ id, label, type, onClick, palette }: OsIconProps) {
  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;

  return (
    <div
      className="os-desktop-icon"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: 64,
        height: 78,
        cursor: "pointer",
        color: `rgb(${t},${t2},${t3})`,
        fontFamily: '"Courier New", monospace',
        fontSize: 10,
        lineHeight: 1.2,
        textAlign: "center",
        textShadow: `0 0 6px rgba(${g},${gr2},${gr3},0.35)`,
        userSelect: "none",
        position: "relative"
      }}
    >
      {/* Fond de l'icône */}
      <div
        className="os-icon-face"
        style={{
          width: 36,
          height: 36,
          border: `1px solid rgba(${g},${gr2},${gr3},0.45)`,
          background: `rgba(${g},${gr2},${gr3},0.06)`,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          fontWeight: "bold",
          color: `rgb(${g},${gr2},${gr3})`,
          textShadow: `0 0 8px rgba(${g},${gr2},${gr3},0.55)`,
          boxShadow: `inset 0 0 6px rgba(${g},${gr2},${gr3},0.15)`,
          marginBottom: 4
        }}
      >
        {ICON_GLYPHS[type] ?? ICON_GLYPHS.application}
      </div>

      <div className="os-icon-label">{label}</div>
    </div>
  );
}
