"use client";

import type { Props as WorkspaceProps, WorkspaceTab } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame, type PanemCommandTone } from "./PanemOsVisuals";

type PanemCommandCenterProps = Pick<WorkspaceProps, "game" | "gameMode" | "onNavigate"> & {
  width: number;
  height: number;
};

export default function PanemCommandCenter({
  width, height, game, gameMode, onNavigate
}: PanemCommandCenterProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const activeSimulation = game.simulation?.status === "running"
    ? game.simulation
    : game.creativeSimulation?.status === "running"
      ? game.creativeSimulation
      : null;
  const editionIsFinished = !activeSimulation && (
    game.simulation?.status === "finished" || game.creativeSimulation?.status === "finished"
  );
  const hasSavedEdition = Boolean(game.simulation || game.creativeSimulation);
  const tributeCount = game.tributes.length + game.unassignedTributes.length;
  const archiveCount = game.completedEditions?.length ?? 0;
  const primaryLabel = activeSimulation
    ? "REPRENDRE LE DIRECT"
    : editionIsFinished
      ? "PRÉPARER LA PROCHAINE ÉDITION"
      : "OUVRIR LA PRÉPARATION";
  const primaryAction = activeSimulation
    ? () => onNavigate("simulation")
    : () => onNavigate("dashboard");

  const nav: Array<{
    code: string; title: string; detail: string; tab: WorkspaceTab; tone?: PanemCommandTone;
  }> = [
    { code: "01", title: "REGISTRE DES TRIBUTS", detail: tributeCount + " DOSSIER(S)", tab: "districts", tone: "paper" },
    { code: "02", title: "ADMINISTRATION DES DISTRICTS", detail: "12 SECTEURS · CRÉATION DES DOSSIERS", tab: "tributes" },
    { code: "03", title: "POSTE DU MENTOR", detail: "OBSERVATION & DÉCISIONS", tab: "mentor", tone: "burgundy" },
    { code: "04", title: "RÉGIE DES ARÈNES", detail: "DIRECT & PROGRESSION", tab: "simulation" },
    { code: "05", title: "ATLAS DES ARÈNES", detail: "BIOMES & DANGERS", tab: "arena-guide" },
    { code: "06", title: "RÉSEAU DES MENTORS", detail: "SALONS & SYNCHRONISATION", tab: "multiplayer", tone: "burgundy" },
    { code: "07", title: "ARCHIVES NATIONALES", detail: archiveCount + " ÉDITION(S)", tab: "foundation", tone: "paper" },
    { code: "08", title: "ATELIER DE CRÉATION", detail: game.creativeTributes.length + " PERSONNAGE(S)", tab: "creative" },
    { code: "09", title: "BUREAU DES SPONSORS", detail: "CATALOGUE · FONDS · LIVRAISONS", tab: "sponsors-guide" },
    { code: "10", title: "BIBLIOTHÈQUE", detail: "RÈGLEMENT & PROTOCOLES", tab: "rules", tone: "paper" },
    { code: "11", title: "ATLAS DE PANEM", detail: "DOUZE DISTRICTS", tab: "district-guide" }
  ];

  if (mobile) {
    const margin = 12;
    const gap = 7;
    const innerWidth = safeWidth - margin * 2;
    const tileWidth = (innerWidth - gap) / 2;
    const headerHeight = 52;
    const top = headerHeight + 13;
    const heroHeight = Math.min(138, Math.max(104, safeHeight * 0.19));
    const actionY = top + heroHeight + 9;
    const actionHeight = 43;
    const moduleY = actionY + actionHeight + 12;
    const tileHeight = safeHeight < 500 ? 38 : safeHeight < 650 ? 46 : 54;
    const rowGap = 7;
    const moduleStart = nav;
    const footerY = moduleY + Math.ceil(moduleStart.length / 2) * (tileHeight + rowGap) + 3;

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS"
          x={margin + 3}
          y={13}
          style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 2 }}
        />
        <pixiText
          text="STATION PANEM · SYSTÈME DES JEUX"
          x={margin + 3}
          y={34}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xc9b98f, letterSpacing: 0.8 }}
        />
        <PanemOsPanel
          x={margin}
          y={top}
          width={innerWidth}
          height={heroHeight}
          title={activeSimulation ? "ÉDITION EN COURS" : editionIsFinished ? "ÉDITION CLÔTURÉE" : "CENTRE DE COMMANDEMENT"}
          detail={activeSimulation
            ? "JOUR " + activeSimulation.day + " · " + activeSimulation.phase.toUpperCase() + " · " + activeSimulation.arena.arenaName
            : hasSavedEdition
              ? "DOSSIERS PRÉSERVÉS · PRÊT POUR LA SUITE"
              : "STATION OPÉRATIONNELLE · AUCUNE ÉDITION ACTIVE"}
        />
        <PanemCommandTile
          x={margin}
          y={actionY}
          width={innerWidth}
          height={actionHeight}
          code="GO"
          title={primaryLabel}
          detail=""
          tone="burgundy"
          onPress={primaryAction}
        />
        {moduleStart.map((item, index) => {
          const column = index % 2;
          const row = Math.floor(index / 2);
          return (
            <PanemCommandTile
              key={item.code}
              x={margin + column * (tileWidth + gap)}
              y={moduleY + row * (tileHeight + rowGap)}
              width={tileWidth}
              height={tileHeight}
              code={item.code}
              title={item.title}
              detail={item.detail}
              tone={item.tone}
              onPress={() => onNavigate(item.tab)}
            />
          );
        })}
        {footerY < safeHeight - 12 ? (
          <pixiText
            text={"MODE ACTUEL · " + gameMode.toUpperCase() + "    /    " + tributeCount + " TRIBUT(S) · " + archiveCount + " ARCHIVE(S)"}
            x={margin + 2}
            y={footerY}
            style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xd3c5a5 }}
          />
        ) : null}
      </pixiContainer>
    );
  }

  const margin = 24;
  const contentWidth = safeWidth - margin * 2;
  const headerTop = 13;
  const heroY = 76;
  const heroWidth = contentWidth * 0.56;
  const sideWidth = contentWidth - heroWidth - 12;
  const tileGap = 8;
  const tileY = 350;
  const tileHeight = Math.max(42, Math.min(78, (safeHeight - tileY - 56) / 3));
  const tileWidth = (contentWidth - tileGap * 3) / 4;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS"
        x={margin}
        y={headerTop}
        style={{ fontFamily: "Courier New", fontSize: 20, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 2 }}
      />
      <pixiText
        text="STATION PANEM   /   SYSTÈME CENTRAL DES JEUX"
        x={margin}
        y={39}
        style={{ fontFamily: "Courier New", fontSize: 11, fill: 0xc9b98f, letterSpacing: 1 }}
      />
      <pixiText
        text="RÉSEAU ADMINISTRATIF · LIAISON LOCALE"
        x={safeWidth - 294}
        y={20}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f, letterSpacing: 0.5 }}
      />
      <PanemOsPanel
        x={margin}
        y={heroY}
        width={heroWidth}
        height={226}
        title={activeSimulation ? "ÉDITION EN COURS" : editionIsFinished ? "ÉDITION CLÔTURÉE" : "CENTRE DE COMMANDEMENT"}
        detail={activeSimulation
          ? "JOUR " + activeSimulation.day + " · " + activeSimulation.phase.toUpperCase() + " · " + activeSimulation.arena.arenaName + "\nMODE · " + gameMode.toUpperCase()
          : hasSavedEdition
            ? "DOSSIERS PRÉSERVÉS\nLA STATION EST PRÊTE POUR UNE NOUVELLE ÉDITION"
            : "STATION OPÉRATIONNELLE\nAUCUNE ÉDITION ACTIVE · TOUS LES REGISTRES SONT DISPONIBLES"}
      />
      <PanemCommandTile
        x={margin + 13}
        y={heroY + 150}
        width={heroWidth - 26}
        height={58}
        code="GO"
        title={primaryLabel}
        detail="ACCÈS DIRECT AUX OPÉRATIONS"
        tone="burgundy"
        onPress={primaryAction}
      />
      <PanemOsPanel
        x={margin + heroWidth + 12}
        y={heroY}
        width={sideWidth}
        height={226}
        title="ÉTAT DES REGISTRES"
        detail={
          "TRIBUTS · " + tributeCount +
          "\nATELIER · " + game.creativeTributes.length +
          "\nARCHIVES · " + archiveCount +
          "\nMÉMOIRE · " + game.memorial.length +
          "\nMODE · " + gameMode.toUpperCase()
        }
        tone="dark"
      />
      <pixiText
        text="SERVICES NATIFS DE PANEM OS"
        x={margin + 2}
        y={321}
        style={{ fontFamily: "Courier New", fontSize: 10, fontWeight: "bold", fill: 0xc9b98f, letterSpacing: 1.2 }}
      />
      {nav.map((item, index) => {
        const column = index % 4;
        const row = Math.floor(index / 4);
        return (
          <PanemCommandTile
            key={item.code}
            x={margin + column * (tileWidth + tileGap)}
            y={tileY + row * (tileHeight + tileGap)}
            width={tileWidth}
            height={tileHeight}
            code={item.code}
            title={item.title}
            detail={item.detail}
            tone={item.tone}
            onPress={() => onNavigate(item.tab)}
          />
        );
      })}
      <pixiText
        text="PANEM OS · CENTRE DE COMMANDEMENT DU CAPITOLE"
        x={margin + 2}
        y={safeHeight - 17}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f, letterSpacing: 0.6 }}
      />
    </pixiContainer>
  );
}
