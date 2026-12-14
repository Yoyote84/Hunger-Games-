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
  const cardY = mobile ? 74 : 92;
  const gap = 8;
  const halfWidth = (innerWidth - gap) / 2;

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
        height={mobile ? 72 : 90}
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
        y={mobile ? 158 : 198}
        width={innerWidth}
        height={mobile ? 76 : 92}
        title="CIRCUIT AUDIO"
        detail={"SON " + (gameSoundEnabled ? "ACTIVÉ" : "COUPÉ") + " · VOLUME " + volume + "% · COMMANDES PHYSIQUES CONSERVÉES"}
        tone="dark"
      />
      <PanemCommandTile
        x={margin}
        y={mobile ? 242 : 300}
        width={halfWidth}
        height={mobile ? 44 : 52}
        code="AUDIO"
        title={gameSoundEnabled ? "COUPER LE SON" : "ACTIVER LE SON"}
        detail=""
        tone="burgundy"
        onPress={onToggleGameSound}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={mobile ? 242 : 300}
        width={halfWidth}
        height={mobile ? 44 : 52}
        code="NIVEAU"
        title="VOLUME · " + volume + "%"
        detail=""
        tone="paper"
        onPress={() => changeVolume(volume < 50 ? 10 : -10)}
      />
      <PanemCommandTile
        x={margin}
        y={mobile ? 294 : 360}
        width={halfWidth}
        height={mobile ? 38 : 46}
        code="—"
        title="DIMINUER DE 5%"
        detail=""
        tone="paper"
        onPress={() => changeVolume(-5)}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={mobile ? 294 : 360}
        width={halfWidth}
        height={mobile ? 38 : 46}
        code="+"
        title="AUGMENTER DE 5%"
        detail=""
        tone="paper"
        onPress={() => changeVolume(5)}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 344 : 420}
        width={innerWidth}
        height={mobile ? 74 : 90}
        title="PARAMÈTRES DE LA SIMULATION"
        detail={
          "PROGRESSION AUTOMATIQUE · " + (automatic ? "ACTIVÉE" : "DÉSACTIVÉE") +
          "\nINTERVALLE · " + interval + " SECONDES · MÉTÉO · " + (weather ? "ACTIVE" : "INACTIVE")
        }
        tone="paper"
      />
      <PanemCommandTile
        x={margin}
        y={mobile ? 424 : 520}
        width={halfWidth}
        height={mobile ? 42 : 50}
        code="PROGRESSION"
        title={automatic ? "AUTOMATIQUE · ON" : "AUTOMATIQUE · OFF"}
        detail=""
        tone={automatic ? "burgundy" : "olive"}
        onPress={onToggleAutomatic}
      />
      <PanemCommandTile
        x={margin + halfWidth + gap}
        y={mobile ? 424 : 520}
        width={halfWidth}
        height={mobile ? 42 : 50}
        code="INTERVALLE"
        title={interval + " SECONDES"}
        detail={intervalIndex < 0 ? "Valeur personnalisée" : "Cycle de " + INTERVALS.length + " valeurs"}
        tone="paper"
        onPress={onCycleEventInterval}
      />
      <PanemCommandTile
        x={margin}
        y={mobile ? 472 : 576}
        width={innerWidth}
        height={mobile ? 36 : 42}
        code="ENVIRONNEMENT"
        title={weather ? "MÉTÉO ACTIVE" : "MÉTÉO DÉSACTIVÉE"}
        detail=""
        tone="olive"
        onPress={onToggleWeather}
      />

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 58 : 66)}
        width={innerWidth}
        height={mobile ? 42 : 50}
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
