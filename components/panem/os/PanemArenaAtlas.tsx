"use client";

import { useMemo, useState } from "react";
import { BIOME_LIBRARY } from "@/lib/arena";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemArenaAtlasProps = Pick<WorkspaceProps, "game" | "onOpenArena" | "onNavigate"> & {
  width: number;
  height: number;
};

export default function PanemArenaAtlas({
  width, height, game, onOpenArena, onNavigate
}: PanemArenaAtlasProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const [selectedBiomeIndex, setSelectedBiomeIndex] = useState(0);
  const biome = BIOME_LIBRARY[selectedBiomeIndex] ?? BIOME_LIBRARY[0];
  const simulation = game.creativeSimulation?.status === "running"
    ? game.creativeSimulation
    : game.simulation?.status === "running"
      ? game.simulation
      : null;
  const activeBiome = useMemo(
    () => BIOME_LIBRARY.find((entry) => entry.id === simulation?.arena.biomeId) ?? null,
    [simulation?.arena.biomeId]
  );

  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const titleSize = mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17;
  const selectedDetails = [
    biome.climate,
    biome.description,
    "ARÈNES · " + biome.arenaNames.join(" / "),
    "RESSOURCES · " + biome.resources.map((item) => item.label).join(" · "),
    "DANGERS · " + biome.hazards.map((item) => item.label).join(" · ")
  ].join("\n");

  if (mobile) {
    const top = 70;
    const columns = 2;
    const gap = 6;
    const tileWidth = (innerWidth - gap) / 2;
    const tileHeight = safeHeight < 560 ? 34 : 40;
    const listTop = 150;
    const shown = BIOME_LIBRARY.slice(
      Math.floor(selectedBiomeIndex / 6) * 6,
      Math.floor(selectedBiomeIndex / 6) * 6 + 6
    );
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · ATLAS DES ARÈNES"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: titleSize, fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={margin}
          y={top}
          width={innerWidth}
          height={68}
          title={simulation ? "ARÈNE EN DIRECT · " + simulation.arena.arenaName : "DOUZE BIOMES RÉPERTORIÉS"}
          detail={simulation
            ? simulation.arena.weather.label + " · " + simulation.arena.weather.temperatureC + " °C"
            : "Sélectionnez un environnement pour consulter son dossier."}
        />
        {shown.map((entry, index) => {
          const absoluteIndex = Math.floor(selectedBiomeIndex / 6) * 6 + index;
          return (
            <PanemCommandTile
              key={entry.id}
              x={margin + (index % columns) * (tileWidth + gap)}
              y={listTop + Math.floor(index / columns) * (tileHeight + gap)}
              width={tileWidth}
              height={tileHeight}
              code={String(absoluteIndex + 1).padStart(2, "0")}
              title={entry.name.toUpperCase()}
              detail=""
              tone={selectedBiomeIndex === absoluteIndex ? "burgundy" : index % 2 ? "paper" : "olive"}
              onPress={() => setSelectedBiomeIndex(absoluteIndex)}
            />
          );
        })}
        <PanemOsPanel
          x={margin}
          y={listTop + 3 * (tileHeight + gap)}
          width={innerWidth}
          height={Math.max(90, safeHeight - (listTop + 3 * (tileHeight + gap)) - 130)}
          title={biome.name.toUpperCase() + " · " + biome.climate.toUpperCase()}
          detail={selectedDetails}
          tone="paper"
        />
        <PanemCommandTile
          x={margin}
          y={safeHeight - 106}
          width={(innerWidth - gap) / 2}
          height={40}
          code="RÉGIE"
          title="PRÉPARER"
          detail=""
          tone="burgundy"
          onPress={onOpenArena}
        />
        <PanemCommandTile
          x={margin + (innerWidth - gap) / 2 + gap}
          y={safeHeight - 106}
          width={(innerWidth - gap) / 2}
          height={40}
          code="MENTOR"
          title="POSTE DU MENTOR"
          detail=""
          tone="olive"
          onPress={() => onNavigate("simulation")}
        />
        <pixiText
          text={"DOSSIER " + (selectedBiomeIndex + 1) + " / " + BIOME_LIBRARY.length + " · PAGE " + (Math.floor(selectedBiomeIndex / 6) + 1) + "/2"}
          x={margin + 2}
          y={safeHeight - 14}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xc9b98f }}
        />
      </pixiContainer>
    );
  }

  const gap = 8;
  const listColumns = 3;
  const tileWidth = (innerWidth * 0.58 - gap * (listColumns - 1)) / listColumns;
  const rightX = margin + innerWidth * 0.58 + 12;
  const rightWidth = innerWidth - innerWidth * 0.58 - 12;
  const listY = 136;
  const tileHeight = 58;
  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS  /  ATLAS CENTRAL DES ARÈNES"
        x={margin}
        y={18}
        style={{ fontFamily: "Courier New", fontSize: titleSize, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 1.1 }}
      />
      <pixiText
        text="BIOMES · CONDITIONS CLIMATIQUES · RESSOURCES · DANGERS"
        x={margin}
        y={44}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={margin}
        y={72}
        width={innerWidth * 0.58}
        height={50}
        title={simulation ? "ÉDITION EN DIRECT · " + simulation.arena.arenaName : "ARCHIVES ENVIRONNEMENTALES"}
        detail={simulation
          ? simulation.arena.weather.label + " · " + simulation.arena.weather.temperatureC + " °C"
          : "12 environnements documentés pour les opérations de la station."}
      />
      {BIOME_LIBRARY.map((entry, index) => {
        const col = index % listColumns;
        const row = Math.floor(index / listColumns);
        return (
          <PanemCommandTile
            key={entry.id}
            x={margin + col * (tileWidth + gap)}
            y={listY + row * (tileHeight + gap)}
            width={tileWidth}
            height={tileHeight}
            code={String(index + 1).padStart(2, "0")}
            title={entry.name.toUpperCase()}
            detail={entry.climate}
            tone={selectedBiomeIndex === index ? "burgundy" : row % 2 ? "paper" : "olive"}
            onPress={() => setSelectedBiomeIndex(index)}
          />
        );
      })}
      <PanemOsPanel
        x={rightX}
        y={72}
        width={rightWidth}
        height={safeHeight - 170}
        title={biome.name.toUpperCase()}
        detail={selectedDetails}
        tone="paper"
      />
      <PanemCommandTile
        x={rightX}
        y={safeHeight - 86}
        width={rightWidth}
        height={54}
        code="RÉGIE"
        title="PRÉPARER UNE ARÈNE"
        detail="Ouvrir les commandes de sélection et de préparation"
        tone="burgundy"
        onPress={onOpenArena}
      />
      <pixiText
        text="PANEM OS · CARTOGRAPHIE ET ARCHIVES ENVIRONNEMENTALES"
        x={margin + 2}
        y={safeHeight - 17}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
