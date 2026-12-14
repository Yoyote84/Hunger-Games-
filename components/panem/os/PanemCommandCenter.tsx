"use client";

import { useCallback, useEffect, useRef } from "react";
import { Container, Graphics, Rectangle } from "pixi.js";
import {
  palette,
  type Props as WorkspaceProps,
  type WorkspaceTab
} from "@/components/pixi/scenes/PixiWorkspaceShared";

type PanemCommandCenterProps = Pick<WorkspaceProps, "game" | "gameMode" | "onNavigate" | "onOpenProgram"> & {
  width: number;
  height: number;
};

type CommandTileProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  code: string;
  title: string;
  detail: string;
  onPress: () => void;
  tone?: "olive" | "paper" | "burgundy";
};

function CommandTile({
  x, y, width, height, code, title, detail, onPress, tone = "olive"
}: CommandTileProps) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;

  const colors = tone === "paper"
    ? { fill: 0xd9cfb7, ink: 0x292a22, line: 0x9d8456, led: 0x71835a }
    : tone === "burgundy"
      ? { fill: 0x512d2d, ink: 0xf2e8d2, line: 0xc3a36a, led: 0xd29b58 }
      : { fill: 0x263329, ink: 0xeee4ce, line: 0xa88e5d, led: 0x8eaa78 };

  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: colors.fill });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: colors.line, width: 1.5 });
    g.rect(4, 4, width - 8, height - 8).stroke({ color: colors.line, alpha: 0.34, width: 1 });
    g.circle(12, 12, 3).fill({ color: colors.led });
    g.circle(width - 12, 12, 2).fill({ color: colors.line, alpha: 0.75 });
    g.rect(8, height - 5, width - 16, 2).fill({ color: colors.line, alpha: 0.7 });
  }, [colors.fill, colors.led, colors.line, height, width]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.eventMode = "static";
    node.cursor = "pointer";
    node.hitArea = new Rectangle(0, 0, width, height);
    node.accessible = true;
    node.accessibleType = "button";
    node.accessibleTitle = title;
    const handleTap = () => callbackRef.current();
    node.on("pointertap", handleTap);
    return () => node.off("pointertap", handleTap);
  }, [height, title, width]);

  const titleSize = Math.max(9, Math.min(15, width * 0.075));
  const detailSize = Math.max(8, Math.min(11, width * 0.052));

  return (
    <pixiContainer ref={ref} x={x} y={y} eventMode="static">
      <pixiGraphics draw={draw} />
      <pixiText
        text={code}
        x={width - 27}
        y={7}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: colors.ink, alpha: 0.7 }}
      />
      <pixiText
        text={title}
        x={10}
        y={Math.max(14, height * 0.27)}
        style={{ fontFamily: "Georgia", fontSize: titleSize, fontWeight: "bold", fill: colors.ink }}
      />
      {height >= 44 && detail ? (
        <pixiText
          text={detail}
          x={10}
          y={Math.max(30, height * 0.60)}
          style={{ fontFamily: "Courier New", fontSize: detailSize, fill: colors.ink, alpha: 0.84 }}
        />
      ) : null}
    </pixiContainer>
  );
}

function drawHubFrame(g: Graphics, width: number, height: number) {
  g.clear();
  g.rect(0, 0, width, height).fill({ color: 0x1b251e });
  g.rect(0, 0, width, 54).fill({ color: 0x30372e });
  g.rect(0, 53, width, 2).fill({ color: 0xb69b67 });
  g.rect(0, height - 24, width, 24).fill({ color: 0x30372e });
  g.rect(0, height - 25, width, 1).fill({ color: 0xb69b67 });
  g.rect(8, 8, width - 16, height - 16).stroke({ color: 0x8f7a53, alpha: 0.72, width: 1 });
  for (let x = 14; x < width - 12; x += 24) {
    g.rect(x, 8, 1, 38).fill({ color: 0xffffff, alpha: 0.025 });
  }
}

function HubPanel({
  x, y, width, height, title, detail, tone = "paper"
}: {
  x: number; y: number; width: number; height: number;
  title: string; detail: string; tone?: "paper" | "dark";
}) {
  const fill = tone === "paper" ? 0xe2d8c2 : 0x263329;
  const ink = tone === "paper" ? 0x272920 : 0xf0e7d2;
  const muted = tone === "paper" ? 0x675f4b : 0xc4b795;
  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: fill });
    g.rect(0.5, 0.5, width - 1, height - 1).stroke({ color: 0xb69b67, width: 1.5 });
    g.rect(5, 5, width - 10, height - 10).stroke({ color: 0x796b4b, alpha: 0.35, width: 1 });
    g.rect(0, 0, width, 6).fill({ color: 0x987b4d });
    g.circle(10, 13, 2.5).fill({ color: 0x8eaa78 });
    g.circle(width - 10, 13, 2.5).fill({ color: 0xb69b67 });
  }, [fill, height, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={title}
        x={13}
        y={18}
        style={{ fontFamily: "Georgia", fontSize: Math.max(12, Math.min(21, width * 0.045)), fontWeight: "bold", fill: ink }}
      />
      <pixiText
        text={detail}
        x={13}
        y={Math.max(42, height * 0.48)}
        style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(13, width * 0.027)), fill: muted }}
      />
    </pixiContainer>
  );
}

export default function PanemCommandCenter({
  width, height, game, gameMode, onNavigate, onOpenProgram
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
    ? onOpenProgram
    : () => onNavigate("dashboard");

  const nav: Array<{
    code: string; title: string; detail: string; tab: WorkspaceTab; tone?: CommandTileProps["tone"];
  }> = [
    { code: "01", title: "REGISTRE DES TRIBUTS", detail: tributeCount + " DOSSIER(S)", tab: "districts", tone: "paper" },
    { code: "02", title: "DISTRICTS DE PANEM", detail: "12 DOSSIERS OFFICIELS", tab: "district-guide" },
    { code: "03", title: "POSTE DU MENTOR", detail: "OBSERVATION & DÉCISIONS", tab: "simulation", tone: "burgundy" },
    { code: "04", title: "ATLAS DES ARÈNES", detail: "BIOMES & DANGERS", tab: "arena-guide" },
    { code: "05", title: "RÉSEAU DES MENTORS", detail: "SALONS & SYNCHRONISATION", tab: "multiplayer", tone: "burgundy" },
    { code: "06", title: "ARCHIVES NATIONALES", detail: archiveCount + " ÉDITION(S)", tab: "foundation", tone: "paper" },
    { code: "07", title: "ATELIER DE CRÉATION", detail: game.creativeTributes.length + " PERSONNAGE(S)", tab: "creative" },
    { code: "08", title: "BIBLIOTHÈQUE", detail: "RÈGLES & DOCUMENTATION", tab: "rules" }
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
        <pixiGraphics draw={(g) => drawHubFrame(g, safeWidth, safeHeight)} />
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
        <HubPanel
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
        <CommandTile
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
            <CommandTile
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
  const tileGap = 9;
  const tileWidth = (contentWidth - tileGap * 3) / 4;
  const tileHeight = 83;
  const tileY = 350;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawHubFrame(g, safeWidth, safeHeight)} />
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
      <HubPanel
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
      <CommandTile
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
      <HubPanel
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
          <CommandTile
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
