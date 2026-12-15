"use client";

import type { Props as WorkspaceProps, WorkspaceTab } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemCommandCenterProps = Pick<WorkspaceProps, "game" | "gameMode" | "onNavigate"> & {
  width: number;
  height: number;
};

const MODULES: Array<{ title: string; tab: WorkspaceTab; tone?: "olive" | "paper" | "burgundy" }> = [
  { title: "TRIBUTS", tab: "districts", tone: "paper" },
  { title: "DISTRICTS", tab: "tributes" },
  { title: "MENTOR", tab: "mentor", tone: "burgundy" },
  { title: "RÉGIE", tab: "simulation" },
  { title: "ARÈNES", tab: "arena-guide" },
  { title: "RÉSEAU", tab: "multiplayer", tone: "burgundy" },
  { title: "ARCHIVES", tab: "foundation", tone: "paper" },
  { title: "CRÉATION", tab: "creative" },
  { title: "SPONSORS", tab: "sponsors-guide" },
  { title: "RÈGLEMENT", tab: "rules", tone: "paper" },
  { title: "ATLAS", tab: "district-guide" }
];

/** Centre de commandement épuré : état réel, action principale et modules utiles. */
export default function PanemCommandCenter({
  width, height, game, gameMode, onNavigate
}: PanemCommandCenterProps) {
  const screenWidth = Math.max(1, width);
  const screenHeight = Math.max(1, height);
  const mobile = screenWidth < 620;
  const activeSimulation = game.simulation?.status === "running"
    ? game.simulation
    : game.creativeSimulation?.status === "running" ? game.creativeSimulation : null;
  const finished = !activeSimulation && (
    game.simulation?.status === "finished" || game.creativeSimulation?.status === "finished"
  );
  const creativeSimulationActive = game.simulation?.status !== "running" && game.creativeSimulation?.status === "running";
  const tributeCount = game.tributes.length + game.unassignedTributes.length;
  const archiveCount = game.completedEditions?.length ?? 0;
  const primaryLabel = activeSimulation
    ? "REPRENDRE LE DIRECT"
    : finished ? "PRÉPARER LA PROCHAINE ÉDITION" : "PRÉPARER UNE ÉDITION";
  const primaryAction = activeSimulation
    ? () => onNavigate(creativeSimulationActive ? "creative-simulation" : "simulation")
    : () => onNavigate("dashboard");
  const status = activeSimulation
    ? "ÉDITION EN COURS · JOUR " + activeSimulation.day + " · " + activeSimulation.phase.toUpperCase()
    : finished ? "DERNIÈRE ÉDITION TERMINÉE"
    : "AUCUNE ÉDITION EN COURS";

  if (mobile) {
    const margin = 12;
    const gap = 8;
    const innerWidth = screenWidth - margin * 2;
    const top = 48;
    const heroHeight = 68;
    const actionY = top + heroHeight + 8;
    const actionHeight = 42;
    const modulesY = actionY + actionHeight + 14;
    const columns = 2;
    const rows = Math.ceil(MODULES.length / columns);
    const tileGap = 7;
    const availableHeight = Math.max(42, screenHeight - modulesY - 28);
    const tileHeight = Math.max(28, Math.min(54, (availableHeight - (rows - 1) * tileGap) / rows));
    const tileWidth = (innerWidth - gap) / columns;

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, screenWidth, screenHeight)} />
        <pixiText
          text="PANEM OS"
          x={margin}
          y={14}
          style={{ fontFamily: "Courier New", fontSize: 15, fontWeight: "bold", fill: 0xd9ffe9 }}
        />
        <PanemOsPanel
          x={margin}
          y={top}
          width={innerWidth}
          height={heroHeight}
          title={activeSimulation ? "DIRECT EN COURS" : "CENTRE DE COMMANDEMENT"}
          detail={status + " · " + tributeCount + " tributs · " + archiveCount + " archives"}
          tone="dark"
        />
        <PanemCommandTile
          x={margin}
          y={actionY}
          width={innerWidth}
          height={actionHeight}
          code=""
          title={primaryLabel}
          detail=""
          tone="burgundy"
          onPress={primaryAction}
        />
        {MODULES.map((item, index) => {
          const column = index % columns;
          const row = Math.floor(index / columns);
          return (
            <PanemCommandTile
              key={item.tab}
              x={margin + column * (tileWidth + gap)}
              y={modulesY + row * (tileHeight + tileGap)}
              width={tileWidth}
              height={tileHeight}
              code=""
              title={item.title}
              detail=""
              tone={item.tone}
              onPress={() => onNavigate(item.tab === "simulation" && creativeSimulationActive ? "creative-simulation" : item.tab)}
            />
          );
        })}
        <pixiText
          text={gameMode === "multijoueur" ? "MODE MULTIJOUEUR" : "MODE SOLO"}
          x={margin + 2}
          y={Math.min(screenHeight - 14, modulesY + rows * (tileHeight + tileGap) + 2)}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: 0x8db7a4 }}
        />
      </pixiContainer>
    );
  }

  const margin = 24;
  const innerWidth = screenWidth - margin * 2;
  const titleY = 22;
  const heroY = 62;
  const heroHeight = 82;
  const actionY = heroY + heroHeight + 12;
  const actionHeight = 48;
  const modulesY = actionY + actionHeight + 22;
  const columns = 4;
  const rows = Math.ceil(MODULES.length / columns);
  const gap = 10;
  const tileGap = 9;
  const tileWidth = (innerWidth - gap * (columns - 1)) / columns;
  const tileHeight = Math.max(48, Math.min(68, (screenHeight - modulesY - 38 - tileGap * (rows - 1)) / rows));

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, screenWidth, screenHeight)} />
      <pixiText
        text="PANEM OS"
        x={margin}
        y={titleY}
        style={{ fontFamily: "Courier New", fontSize: 20, fontWeight: "bold", fill: 0xd9ffe9, letterSpacing: 1 }}
      />
      <PanemOsPanel
        x={margin}
        y={heroY}
        width={innerWidth}
        height={heroHeight}
        title={activeSimulation ? "DIRECT EN COURS" : "CENTRE DE COMMANDEMENT"}
        detail={status + " · " + tributeCount + " tributs · " + archiveCount + " archives"}
        tone="dark"
      />
      <PanemCommandTile
        x={margin}
        y={actionY}
        width={innerWidth}
        height={actionHeight}
        code=""
        title={primaryLabel}
        detail=""
        tone="burgundy"
        onPress={primaryAction}
      />
      {MODULES.map((item, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        return (
          <PanemCommandTile
            key={item.tab}
            x={margin + column * (tileWidth + gap)}
            y={modulesY + row * (tileHeight + tileGap)}
            width={tileWidth}
            height={tileHeight}
            code=""
            title={item.title}
            detail=""
            tone={item.tone}
            onPress={() => onNavigate(item.tab)}
          />
        );
      })}
      <pixiText
        text={gameMode === "multijoueur" ? "MODE MULTIJOUEUR" : "MODE SOLO"}
        x={margin + 2}
        y={Math.min(screenHeight - 14, modulesY + rows * (tileHeight + tileGap) + 3)}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0x8db7a4 }}
      />
    </pixiContainer>
  );
}
