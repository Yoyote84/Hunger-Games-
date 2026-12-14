"use client";

import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";

type PanemEditionOfficeProps = Pick<WorkspaceProps, "game" | "gameMode" | "onNavigate" | "onSwitchMode"> & {
  width: number;
  height: number;
};

export default function PanemEditionOffice({
  width, height, game, gameMode, onNavigate, onSwitchMode
}: PanemEditionOfficeProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const simulation = game.simulation?.status === "running"
    ? game.simulation
    : game.creativeSimulation?.status === "running"
      ? game.creativeSimulation
      : null;
  const totalTributes = game.tributes.length + game.unassignedTributes.length;
  const editions = game.completedEditions?.length ?? 0;

  if (mobile) {
    const margin = 12;
    const innerWidth = safeWidth - margin * 2;
    const top = 70;
    const tileGap = 8;
    const tileHeight = safeHeight < 480 ? 46 : safeHeight < 620 ? 56 : 64;
    const tileWidth = innerWidth;
    const quickY = top + 84 + tileHeight * 3 + tileGap * 3 + 12;

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · BUREAU DES ÉDITIONS"
          x={margin + 3}
          y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(13, innerWidth * 0.035)), fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.7 }}
        />
        <PanemOsPanel
          x={margin}
          y={top}
          width={innerWidth}
          height={76}
          title="CHOISIR UNE ÉDITION"
          detail={simulation
            ? "DIRECT EN COURS · JOUR " + simulation.day + " · " + simulation.arena.arenaName
            : "SÉLECTIONNEZ LE PROTOCOLE DE PARTICIPATION"}
        />
        <PanemCommandTile
          x={margin}
          y={top + 84}
          width={tileWidth}
          height={tileHeight}
          code="01"
          title="ÉDITION SOLO"
          detail="Votre district · votre tribut · votre parcours"
          tone="olive"
          onPress={() => onSwitchMode("solo", "tributes")}
        />
        <PanemCommandTile
          x={margin}
          y={top + 84 + tileHeight + tileGap}
          width={tileWidth}
          height={tileHeight}
          code="02"
          title="RÉSEAU MULTIJOUEUR"
          detail="Mentors humains · salon partagé · décisions synchronisées"
          tone="burgundy"
          onPress={() => onSwitchMode("multijoueur", "multiplayer")}
        />
        <PanemCommandTile
          x={margin}
          y={top + 84 + (tileHeight + tileGap) * 2}
          width={tileWidth}
          height={tileHeight}
          code="03"
          title="ATELIER DE CRÉATION"
          detail="Concevoir vos tributs et votre propre édition"
          tone="paper"
          onPress={() => onSwitchMode("solo", "creative")}
        />
        <PanemCommandTile
          x={margin}
          y={quickY}
          width={(innerWidth - tileGap) / 2}
          height={48}
          code="04"
          title="RÈGLEMENT"
          detail=""
          tone="paper"
          onPress={() => onNavigate("rules")}
        />
        <PanemCommandTile
          x={margin + (innerWidth - tileGap) / 2 + tileGap}
          y={quickY}
          width={(innerWidth - tileGap) / 2}
          height={48}
          code="05"
          title="ARCHIVES"
          detail=""
          tone="olive"
          onPress={() => onNavigate("foundation")}
        />
        {simulation ? (
          <PanemCommandTile
            x={margin}
            y={quickY + 56}
            width={innerWidth}
            height={44}
            code="DIRECT"
            title="REPRENDRE L'ÉDITION EN COURS"
            detail=""
            tone="burgundy"
            onPress={() => onNavigate("simulation")}
          />
        ) : null}
        {simulation ? (
          <PanemCommandTile
            x={margin}
            y={quickY + 56}
            width={innerWidth}
            height={44}
            code="LIVE"
            title="RETOURNER AU POSTE DU MENTOR"
            detail=""
            tone="burgundy"
            onPress={() => onNavigate("simulation")}
          />
        ) : null}
        <pixiText
          text={"TRIBUTS · " + totalTributes + "    /    ÉDITIONS ARCHIVÉES · " + editions + "    /    MODE · " + gameMode.toUpperCase()}
          x={margin + 2}
          y={safeHeight - 15}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xd3c5a5 }}
        />
      </pixiContainer>
    );
  }

  const margin = 24;
  const contentWidth = safeWidth - margin * 2;
  const top = 82;
  const leftWidth = contentWidth * 0.62;
  const sideX = margin + leftWidth + 14;
  const sideWidth = contentWidth - leftWidth - 14;
  const gap = 12;
  const tileWidth = (leftWidth - gap * 2) / 3;
  const tileY = 250;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS  /  BUREAU DES ÉDITIONS"
        x={margin}
        y={18}
        style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 1.4 }}
      />
      <pixiText
        text="DIRECTION DES JEUX · SÉLECTION DES PROTOCOLES"
        x={margin}
        y={43}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: 0xc9b98f, letterSpacing: 0.8 }}
      />
      <PanemOsPanel
        x={margin}
        y={top}
        width={leftWidth}
        height={142}
        title={simulation ? "UNE ÉDITION EST EN COURS" : "NOUVELLE ÉDITION"}
        detail={simulation
          ? "JOUR " + simulation.day + " · " + simulation.phase.toUpperCase() + " · " + simulation.arena.arenaName + "\nMODE ACTUEL · " + gameMode.toUpperCase()
          : "Trois protocoles sont disponibles. Chaque choix ouvre son propre parcours de préparation."}
      />
      <PanemOsPanel
        x={sideX}
        y={top}
        width={sideWidth}
        height={142}
        title="REGISTRES DISPONIBLES"
        detail={
          "TRIBUTS · " + totalTributes +
          "\nARCHIVES · " + editions +
          "\nMÉMORIAL · " + game.memorial.length +
          "\nATELIER · " + game.creativeTributes.length
        }
        tone="dark"
      />
      <pixiText
        text="SÉLECTION DU PROTOCOLE"
        x={margin + 2}
        y={235}
        style={{ fontFamily: "Courier New", fontSize: 11, fontWeight: "bold", fill: 0xc9b98f, letterSpacing: 1.2 }}
      />
      <PanemCommandTile
        x={margin}
        y={tileY}
        width={tileWidth}
        height={128}
        code="01"
        title="ÉDITION SOLO"
        detail="Un district. Un mentor. Une histoire qui vous appartient."
        tone="olive"
        onPress={() => onSwitchMode("solo", "tributes")}
      />
      <PanemCommandTile
        x={margin + tileWidth + gap}
        y={tileY}
        width={tileWidth}
        height={128}
        code="02"
        title="RÉSEAU MULTIJOUEUR"
        detail="Des mentors humains, des districts et des décisions partagées."
        tone="burgundy"
        onPress={() => onSwitchMode("multijoueur", "multiplayer")}
      />
      <PanemCommandTile
        x={margin + (tileWidth + gap) * 2}
        y={tileY}
        width={tileWidth}
        height={128}
        code="03"
        title="ATELIER DE CRÉATION"
        detail="Composer des tributs et bâtir une édition personnalisée."
        tone="paper"
        onPress={() => onSwitchMode("solo", "creative")}
      />
      <PanemCommandTile
        x={margin}
        y={tileY + 145}
        width={(leftWidth - gap) / 2}
        height={60}
        code="04"
        title="CONSULTER LE RÈGLEMENT"
        detail=""
        tone="paper"
        onPress={() => onNavigate("rules")}
      />
      <PanemCommandTile
        x={margin + (leftWidth + gap) / 2}
        y={tileY + 145}
        width={(leftWidth - gap) / 2}
        height={60}
        code="05"
        title="OUVRIR LES ARCHIVES"
        detail=""
        tone="olive"
        onPress={() => onNavigate("foundation")}
      />
      {simulation ? (
        <PanemCommandTile
          x={sideX}
          y={tileY}
          width={sideWidth}
          height={86}
          code="LIVE"
          title="RETOURNER AU POSTE DU MENTOR"
          detail="Reprendre les observations et les commandes autorisées."
          tone="burgundy"
          onPress={() => onNavigate("simulation")}
        />
      ) : (
        <PanemOsPanel
          x={sideX}
          y={tileY}
          width={sideWidth}
          height={86}
          title="PROCÉDURE"
          detail="1 · Sélectionner le mode\n2 · Constituer le registre\n3 · Préparer l'arène et les sponsors"
          tone="dark"
        />
      )}
      <PanemOsPanel
        x={sideX}
        y={tileY + 98}
        width={sideWidth}
        height={107}
        title="PRINCIPE DE LA STATION"
        detail="Toutes les opérations sont conduites dans PANEM OS. Aucun programme de jeu séparé n'est nécessaire."
        tone="paper"
      />
      <pixiText
        text="PANEM OS · BUREAU DES ÉDITIONS · REGISTRE CENTRAL DES JEUX"
        x={margin + 2}
        y={safeHeight - 17}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f, letterSpacing: 0.6 }}
      />
    </pixiContainer>
  );
}
