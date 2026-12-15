"use client";

import { useEffect, useState } from "react";
import PanemPixiWorkspace from "@/components/panem/PanemPixiWorkspace";
import type { GameBridge } from "./types";

interface OsGameWorkspaceProps {
  bridge?: GameBridge;
}

/**
 * Espace principal natif de PANEM OS.
 * Le moteur PixiJS constitue directement le bureau jouable : il n'est pas
 * enregistré comme une application et ne nécessite aucune fenêtre séparée.
 */
export function OsGameWorkspace({ bridge }: OsGameWorkspaceProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!bridge) {
    return (
      <main
        className="os-game-container os-game-native"
        data-os-native-module="game"
        aria-label="Poste central d’administration des Hunger Games"
        role="status"
        style={{
          display: "grid",
          width: "100%",
          height: "100%",
          minWidth: 0,
          minHeight: 0,
          placeItems: "center",
          padding: 20,
          boxSizing: "border-box",
          color: "#f2ecdf",
          background: "#20291f",
          fontFamily: '"Courier New", monospace',
          textAlign: "center"
        }}
      >
        LIAISON DU MOTEUR DE JEU INDISPONIBLE · VÉRIFIER LA STATION PANEM
      </main>
    );
  }

  return (
    <main
      className="os-game-container os-game-native"
      data-os-native-module="game"
      aria-label="Poste central des Jeux · PANEM OS"
      style={{
        position: "relative",
        display: "flex",
        flex: "1 1 0",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
        background: "#20291f"
      }}
    >
      {mounted ? (
        <PanemPixiWorkspace
          edition="pc"
          overlay={bridge.overlay}
          activeTab={(bridge.activeTab || "home") as any}
          game={bridge.game}
          gameMode={bridge.gameMode}
          selectedDistrict={bridge.selectedDistrict}
          mentorDistrict={bridge.mentorDistrict ?? null}
          notice={bridge.notice ?? ""}
          paused={bridge.paused}
          canControlSimulation={bridge.canControlSimulation}
          canControlMentorInventory={bridge.canControlMentorInventory}
          onMentorInventoryAction={bridge.onMentorInventoryAction}
          sponsorOffice={bridge.sponsorOffice}
          onOpenMentorMonitor={bridge.openMentorMonitor}
          gameSoundEnabled={bridge.gameSoundEnabled}
          gameVolume={bridge.gameVolume}
          onToggleGameSound={bridge.toggleGameSound}
          onChangeGameVolume={(volume) => bridge.changeGameVolume(volume - bridge.gameVolume)}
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
      ) : (
        <div
          role="status"
          style={{
            display: "grid",
            width: "100%",
            height: "100%",
            placeItems: "center",
            color: "#e6dcc2",
            background: "#20291f",
            fontFamily: "Georgia, serif"
          }}
        >
          Initialisation du moteur des Jeux de Panem…
        </div>
      )}
    </main>
  );
}
