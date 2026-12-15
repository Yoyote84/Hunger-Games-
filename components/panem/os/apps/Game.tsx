"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePanemOsContext } from "../OsContext";
import type { OsColorPalette } from "../types";
import PanemPixiWorkspace from "@/components/panem/PanemPixiWorkspace";

interface GameProps {
  bridge?: any;
  window?: any;
  onClose?: () => void;
}

/**
 * Application "Hunger Games" dans Panem OS.
 * Réutilise le moteur PixiJS existant (PanemPixiWorkspace) comme une application
 * fenêtrée du système. Le moteur de jeu, la simulation, les tributs et le multijoueur
 * restent intacts — seul le conteneur change (fenêtre OS au lieu de plein écran).
 */
export function Game({ bridge, window, onClose }: GameProps) {
  const { state, actions } = usePanemOsContext();
  const palette = /*@__PURE__*/ (() => {
    const themes: Record<string, OsColorPalette> = {
      "phosphor-green": { bg: 0x020204, panel: 0x070b08, panelRaised: 0x0c1410, green: 0x4dff88, greenDim: 0x1d5c3a, amber: 0xffb000, orange: 0xff4d2e, cyan: 0x00e5ff, turquoise: 0x00ffcc, text: 0xcfeee0, border: 0x4dff88, scanline: 0x4dff88 },
      amber: { bg: 0x0a0502, panel: 0x140a04, panelRaised: 0x1c0e06, green: 0xffb000, greenDim: 0x5c3a1d, amber: 0xffb000, orange: 0xff6b2e, cyan: 0xffd000, turquoise: 0xffcc00, text: 0xffefd0, border: 0xffb000, scanline: 0xffb000 },
      cyan: { bg: 0x02040a, panel: 0x040a14, panelRaised: 0x060e1c, green: 0x00e5ff, greenDim: 0x1d5c7a, amber: 0x00ffcc, orange: 0x2e6bff, cyan: 0x00e5ff, turquoise: 0x00ffcc, text: 0xd0eeff, border: 0x00e5ff, scanline: 0x00e5ff },
      orange: { bg: 0x0a0502, panel: 0x140a04, panelRaised: 0x1c0e06, green: 0xff4d2e, greenDim: 0x5c1d1d, amber: 0xffb000, orange: 0xff4d2e, cyan: 0xff8040, turquoise: 0xffaa66, text: 0xffd0c0, border: 0xff4d2e, scanline: 0xff4d2e }
    };
    return themes[state.theme] ?? themes["phosphor-green"];
  })();

  const [mounted, setMounted] = useState(false);
  const pixiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const g = (palette.green >> 16) & 255;
  const gr2 = (palette.green >> 8) & 255;
  const gr3 = palette.green & 255;
  const t = (palette.text >> 16) & 255;
  const t2 = (palette.text >> 8) & 255;
  const t3 = palette.text & 255;
  const textColor = `rgb(${t},${t2},${t3})`;
  const greenColor = `rgb(${g},${gr2},${gr3})`;
  const borderColor = `rgba(${g},${gr2},${gr3},0.35)`;

  if (!bridge) {
    return (
      <div style={{
        position: "absolute", inset: 0,
        background: `rgb(${ (palette.bg >> 16) & 255 },${ (palette.bg >> 8) & 255 },${ palette.bg & 255 })`,
        color: textColor,
        fontFamily: '"Courier New", monospace',
        fontSize: 11,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 20
      }}>
        Pont de jeu indisponible. L'application Hunger Games nécessite le moteur central.
      </div>
    );
  }

  // Mapper l'onglet actif du jeu vers un onglet Pixi valide
  const pixiTab = bridge.activeTab ?? "home";

  return (
    <div
      className="os-game-app"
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
        boxShadow: `0 0 10px rgba(${g},${gr2},${gr3},0.10)`,
        overflow: "hidden"
      }}
    >
      <div className="os-game-header" style={{
        padding: "6px 10px",
        borderBottom: `1px solid ${borderColor}`,
        background: `rgba(${g},${gr2},${gr3},0.10)`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        flexShrink: 0
      }}>
        <span style={{ color: greenColor, fontWeight: "bold", textShadow: `0 0 6px ${greenColor}`, fontSize: 10 }}>HUNGER GAMES</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)`, flex: 1 }}>Application jeu · PANEM OS</span>
        <span style={{ fontSize: 9, color: `rgba(${t},${t2},${t3},0.5)` }}>
          {bridge.gameMode === "multijoueur" ? "MULTIJOUEUR" : "SOLO"}
        </span>
      </div>

      <div
        ref={pixiRef}
        className="os-game-container"
        style={{
          flex: 1,
          position: "relative",
          width: "100%",
          height: "100%",
          background: "#20291f",
          overflow: "hidden"
        }}
      >
        {mounted && (
          <PanemPixiWorkspace
            edition="pc"
            activeTab={pixiTab as any}
            game={bridge.game}
            gameMode={bridge.gameMode}
            selectedDistrict={bridge.selectedDistrict}
            mentorDistrict={bridge.mentorDistrict ?? null}
            notice={bridge.notice ?? ""}
            paused={bridge.paused}
            canControlSimulation={bridge.canControlSimulation}
            canControlMentorInventory={bridge.canControlMentorInventory}
            onMentorInventoryAction={bridge.onMentorInventoryAction}
            onNavigate={bridge.navigateTo}
            onBack={bridge.navigateBack}
            onOpenProgram={bridge.onOpenProgram}
            onSwitchMode={bridge.setGameMode}
            onOpenArena={bridge.onOpenArena}
            onSelectDistrict={bridge.onSelectDistrict}
            onCreateTribute={bridge.onCreateTribute}
            onAddCreativeTribute={bridge.onAddCreativeTribute}
            onEditTribute={bridge.onEditTribute}
            onAdvance={bridge.onAdvance}
            onTogglePause={bridge.onTogglePause}
            onResetCreative={bridge.onResetCreative}
            onToggleAutomatic={bridge.onToggleAutomatic}
            onCycleEventInterval={bridge.onCycleEventInterval}
            onToggleWeather={bridge.onToggleWeather}
          />
        )}
      </div>
    </div>
  );
}
