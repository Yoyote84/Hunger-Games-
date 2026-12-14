"use client";

import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemSystemAdministrationProps = Pick<
  WorkspaceProps,
  | "game" | "gameMode" | "gameSoundEnabled" | "gameVolume"
  | "onToggleGameSound" | "onChangeGameVolume"
  | "onToggleAutomatic" | "onCycleEventInterval" | "onToggleWeather"
  | "onNavigate"
> & {
  width: number;
  height: number;
};

const INTERVALS = [5, 10, 15, 20, 30, 45, 60];

export default function PanemSystemAdministration({
  width, height, game, gameMode, gameSoundEnabled, gameVolume,
  onToggleGameSound, onChangeGameVolume, onToggleAutomatic,
  onCycleEventInterval, onToggleWeather, onNavigate
}: PanemSystemAdministrationProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const intervalIndex = INTERVALS.indexOf(game.settings.eventIntervalSeconds);
  const interval = game.settings.eventIntervalSeconds;
  const volume = Math.max(0, Math.min(100, gameVolume));
  const automatic = game.settings.automaticProgression;
  const weather = game.settings.weather;
  const liveSimulation = game.simulation?.status === "running" || game.creativeSimulation?.status === "running";
  const cardY = 70;
  const compact = safeHeight < 540;
  const gap = 8;
  const halfWidth = (innerWidth - gap) / 2;
  const statusHeight = mobile ? (compact ? 50 : 60) : 72;
  const audioPanelY = cardY + statusHeight + 8;
  const audioPanelHeight = mobile ? (compact ? 50 : 60) : 68;
  const audioControlY = audioPanelY + audioPanelHeight + 6;
  const audioControlHeight = mobile ? (compact ? 30 : 36) : 40;
  const volumeControlY = audioControlY + audioControlHeight + 6;
  const volumeControlHeight = mobile ? (compact ? 28 : 32) : 36;
  const simulationPanelY = volumeControlY + volumeControlHeight + 8;
  const simulationPanelHeight = mobile ? (compact ? 50 : 60) : 72;
  const simulationControlY = simulationPanelY + simulationPanelHeight + 6;
  const simulationControlHeight = mobile ? (compact ? 30 : 34) : 40;
  const weatherY = simulationControlY + simulationControlHeight + 6;
  const weatherHeight = mobile ? (compact ? 30 : 34) : 40;
  const returnHeight = mobile ? (compact ? 34 : 42) : 50;
  const returnY = safeHeight - returnHeight - 14;

  const changeVolume = (delta: number) => {
    onChangeGameVolume(Math.max(0, Math.min(100, volume + delta)));
  };

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · ADMINISTRATION SYSTÈME" : "PANEM OS  /  ADMINISTRATION SYSTÈME"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="CONTRÔLE DE LA STATION · AUDIO · PROGRESSION · ENVIRONNEMENT"
        x={margin + 2}
        y={mobile ? 41 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={cardY}
        width={innerWidth}
        height={statusHeight}
        title="ÉTAT DE LA STATION"
        detail={
          "MODE · " + gameMode.toUpperCase() +
          " · DIRECT " + (liveSimulation ? "ACTIF" : "EN ATTENTE") +
          "\nREGISTRES · " + game.tributes.length + " TRIBUT(S) · " +
          (game.completedEditions?.length ?? 0) + " ARCHIVE(S)"
        }
        tone="paper"
      />

      <PanemOsPanel
        x={margin}
        y={audioPanelY}
        width={innerWidth}
        height={audioPanelHeight}
        title="CIRCUIT AUDIO"
        detail={"SON " + (gameSoundEnabled ? "ACTIVÉ" : "COUPÉ") + " · VOLUME " + volume + "% · COMMANDES PHYSIQUES CONSERVÉES"}
        tone="dark"
      />
      <PanemCommandTile
        x={margin}
        y={audioControlY}
        width={halfWidth}
        height={audioControlHeight}
        code="AUDIO"
        title={gameSoundEnabled ? "COUPER LE SON" : "ACTIVER LE SON"}
        detail=""
        tone="burgundy"
        onPress={onToggleGameSound}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={audioControlY}
        width={halfWidth}
        height={audioControlHeight}
        code="NIVEAU"
        title={"VOLUME · " + volume + "%"}
        detail=""
        tone="paper"
        onPress={() => changeVolume(volume < 50 ? 10 : -10)}
      />
      <PanemCommandTile
        x={margin}
        y={volumeControlY}
        width={halfWidth}
        height={volumeControlHeight}
        code="—"
        title="DIMINUER DE 5%"
        detail=""
        tone="paper"
        onPress={() => changeVolume(-5)}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={volumeControlY}
        width={halfWidth}
        height={volumeControlHeight}
        code="+"
        title="AUGMENTER DE 5%"
        detail=""
        tone="paper"
        onPress={() => changeVolume(5)}
      />

      <PanemOsPanel
        x={margin}
        y={simulationPanelY}
        width={innerWidth}
        height={simulationPanelHeight}
        title="PARAMÈTRES DE LA SIMULATION"
        detail={
          "PROGRESSION AUTOMATIQUE · " + (automatic ? "ACTIVÉE" : "DÉSACTIVÉE") +
          "\nINTERVALLE · " + interval + " SECONDES · MÉTÉO · " + (weather ? "ACTIVE" : "INACTIVE")
        }
        tone="paper"
      />
      <PanemCommandTile
        x={margin}
        y={simulationControlY}
        width={halfWidth}
        height={simulationControlHeight}
        code="PROGRESSION"
        title={automatic ? "AUTOMATIQUE · ON" : "AUTOMATIQUE · OFF"}
        detail=""
        tone={automatic ? "burgundy" : "olive"}
        onPress={onToggleAutomatic}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={simulationControlY}
        width={halfWidth}
        height={simulationControlHeight}
        code="INTERVALLE"
        title={interval + " SECONDES"}
        detail={intervalIndex < 0 ? "Valeur personnalisée" : "Cycle de " + INTERVALS.length + " valeurs"}
        tone="paper"
        onPress={onCycleEventInterval}
      />
      <PanemCommandTile
        x={margin}
        y={weatherY}
        width={innerWidth}
        height={weatherHeight}
        code="ENVIRONNEMENT"
        title={weather ? "MÉTÉO ACTIVE" : "MÉTÉO DÉSACTIVÉE"}
        detail=""
        tone="olive"
        onPress={onToggleWeather}
      />

      <PanemCommandTile
        x={margin}
        y={returnY}
        width={innerWidth}
        height={returnHeight}
        code="PANEM OS"
        title="RETOUR AU CENTRE DE COMMANDEMENT"
        detail=""
        tone="burgundy"
        onPress={() => onNavigate("home")}
      />
      <pixiText
        text="PANEM OS · LES COMMANDES PHYSIQUES DU CHÂSSIS RESTENT ACTIVES"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
