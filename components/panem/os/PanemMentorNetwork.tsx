"use client";

import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemMentorNetworkProps = Pick<WorkspaceProps, "game" | "gameMode" | "mentorDistrict" | "onNavigate"> & {
  width: number;
  height: number;
};

/** Console de liaison : visualise les services du réseau sans simuler de participants. */
export default function PanemMentorNetwork({
  width, height, game, gameMode, mentorDistrict, onNavigate
}: PanemMentorNetworkProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const liveSimulation = game.simulation?.status === "running" || game.creativeSimulation?.status === "running";
  const district = mentorDistrict ?? game.simulation?.mentorDistrict ?? null;
  const modeIsMultiplayer = gameMode === "multijoueur";
  const compact = mobile && safeHeight < 540;
  const statusY = mobile ? 56 : 72;
  const statusHeight = mobile ? (compact ? 70 : 82) : 236;
  const topologyX = mobile ? margin : margin + innerWidth * 0.39 + 10;
  const topologyY = mobile ? statusY + statusHeight + 8 : 72;
  const topologyWidth = mobile ? innerWidth : innerWidth * 0.61 - 10;
  const topologyHeight = mobile ? (compact ? 112 : 150) : 236;
  const protocolY = topologyY + topologyHeight + 8;

  const topologyDraw = (g: import("pixi.js").Graphics) => {
    g.clear();
    g.rect(0, 0, topologyWidth, topologyHeight).fill({ color: 0x030a11 });
    g.rect(0.5, 0.5, topologyWidth - 1, topologyHeight - 1).stroke({ color: 0x55dca1, width: 1 });
    g.rect(7, 7, topologyWidth - 14, topologyHeight - 14).stroke({ color: 0x59d9f2, alpha: 0.2, width: 0.8 });
    const centerX = topologyWidth * 0.5;
    const centerY = topologyHeight * 0.52;
    const nodePoints = [
      { x: topologyWidth * 0.22, y: topologyHeight * 0.28, color: 0x62f5a5 },
      { x: topologyWidth * 0.78, y: topologyHeight * 0.28, color: 0x59d9f2 },
      { x: topologyWidth * 0.22, y: topologyHeight * 0.77, color: 0x62f5a5 },
      { x: topologyWidth * 0.78, y: topologyHeight * 0.77, color: 0x62f5a5 }
    ];
    for (const point of nodePoints) {
      g.moveTo(centerX, centerY).lineTo(point.x, point.y).stroke({ color: point.color, alpha: 0.58, width: 1.1 });
      g.circle(point.x, point.y, 6).fill({ color: point.color, alpha: 0.95 });
      g.circle(point.x, point.y, 12).stroke({ color: point.color, alpha: 0.34, width: 1 });
    }
    g.circle(centerX, centerY, 20).fill({ color: 0x071019 });
    g.circle(centerX, centerY, 20).stroke({ color: 0x62f5a5, width: 1.5 });
    g.circle(centerX, centerY, 8).fill({ color: 0x62f5a5, alpha: 0.9 });
    for (let scan = 12; scan < topologyHeight - 8; scan += 5) {
      g.rect(8, scan, topologyWidth - 16, 1).fill({ color: 0x62f5a5, alpha: 0.025 });
    }
  };

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "network")} />
      <pixiText
        text={mobile ? "PANEM OS · RÉSEAU CENTRAL DES MENTORS" : "PANEM OS  /  RÉSEAU CENTRAL DES MENTORS"}
        x={margin + 2}
        y={16}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xd9ffe9, letterSpacing: 0.65 }}
      />
      <pixiText
        text="LIAISONS HUMAINES · SALONS · AFFECTATIONS · SYNCHRONISATION"
        x={margin + 2}
        y={mobile ? 38 : 43}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 9, fill: 0x59d9f2, letterSpacing: 0.35 }}
      />
      <PanemOsPanel
        x={margin}
        y={mobile ? 56 : 72}
        width={mobile ? innerWidth : innerWidth * 0.39}
        height={mobile ? 82 : 236}
        title={modeIsMultiplayer ? "SESSION MULTIJOUEUR" : "CENTRE DE LIAISONS"}
        detail={
          "MODE · " + gameMode.toUpperCase() +
          "\nDISTRICT · " + (district ? String(district).padStart(2, "0") : "NON AFFECTÉ") +
          "\nÉDITION · " + (liveSimulation ? "DIRECT ACTIF" : "EN ATTENTE") +
          "\nDROITS · DÉFINIS PAR LE RÔLE"
        }
        tone="cyan"
      />
      <pixiContainer x={topologyX} y={topologyY}>
        <pixiGraphics draw={topologyDraw} />
        <pixiText
          text="TOPOLOGIE DES SERVICES PANEM"
          x={10}
          y={9}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fontWeight: "bold", fill: 0x62f5a5 }}
        />
        <pixiText text="MENTORS" x={topologyWidth * 0.08} y={topologyHeight * 0.18} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x62f5a5 }} />
        <pixiText text="DISTRICTS" x={topologyWidth * 0.66} y={topologyHeight * 0.18} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x62f5a5 }} />
        <pixiText text="TRANSMISSIONS" x={topologyWidth * 0.08} y={topologyHeight * 0.86} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x59d9f2 }} />
        <pixiText text="RÉGIE" x={topologyWidth * 0.72} y={topologyHeight * 0.86} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x59d9f2 }} />
        <pixiText text="PANEM" x={topologyWidth * 0.5 - 17} y={topologyHeight * 0.52 - 5} style={{ fontFamily: "Courier New", fontSize: 8, fontWeight: "bold", fill: 0xd9ffe9 }} />
      </pixiContainer>

      {mobile ? (
        <>
          <PanemOsPanel
            x={margin}
            y={protocolY}
            width={innerWidth}
            height={compact ? 60 : Math.max(54, safeHeight - 438)}
            title="PROTOCOLE DE LIAISON"
            detail={"01 · CRÉER OU REJOINDRE UNE SALLE\n02 · CONFIRMER DISTRICT ET RÔLE\n03 · SYNCHRONISER LES DÉCISIONS\n04 · N'AFFICHER QUE LES DONNÉES AUTORISÉES"}
            tone="paper"
          />
          <PanemCommandTile
            x={margin}
            y={safeHeight - (compact ? 96 : 110)}
            width={innerWidth}
            height={compact ? 34 : 42}
            code="SESSION"
            title="OUVRIR LE BUREAU DE SESSION"
            detail="Créer ou rejoindre une salle depuis le parcours multijoueur."
            tone="cyan"
            onPress={() => onNavigate("dashboard")}
          />
          <PanemCommandTile
            x={margin}
            y={safeHeight - (compact ? 50 : 62)}
            width={innerWidth}
            height={compact ? 34 : 42}
            code="MENTOR"
            title="OUVRIR MON POSTE DE MENTOR"
            detail=""
            tone="paper"
            onPress={() => onNavigate("mentor")}
          />
        </>
      ) : (
        <>
          <PanemOsPanel
            x={margin}
            y={322}
            width={innerWidth * 0.39}
            height={safeHeight - 424}
            title="PROTOCOLE DE LIAISON"
            detail={"01 · CRÉER OU REJOINDRE UNE SALLE\n02 · CONFIRMER DISTRICT ET RÔLE\n03 · SYNCHRONISER LES DÉCISIONS\n04 · CONTRÔLER LES DROITS AVANT TOUTE ACTION\n\nLa liste des mentors et leur présence proviennent de la salle réellement connectée. Aucun participant fictif n'est affiché ici."}
            tone="paper"
          />
          <PanemOsPanel
            x={topologyX}
            y={322}
            width={topologyWidth}
            height={94}
            title="ÉTAT DES LIAISONS"
            detail={liveSimulation
              ? "UNE ÉDITION EST ACTIVE · LES COMMANDES DÉPENDENT DU RÔLE ET DU DISTRICT CONFIRMÉS."
              : "AUCUNE ÉDITION ACTIVE · LE RÉSEAU ATTEND LA CRÉATION OU LA REPRISE D'UNE SESSION."}
            tone="cyan"
          />
          <PanemCommandTile
            x={topologyX}
            y={428}
            width={(topologyWidth - 8) / 2}
            height={58}
            code="SESSION"
            title="OUVRIR LE BUREAU DE SESSION"
            detail=""
            tone="cyan"
            onPress={() => onNavigate("dashboard")}
          />
          <PanemCommandTile
            x={topologyX + (topologyWidth - 8) / 2 + 8}
            y={428}
            width={(topologyWidth - 8) / 2}
            height={58}
            code="MENTOR"
            title="OUVRIR MON POSTE"
            detail=""
            tone="paper"
            onPress={() => onNavigate("mentor")}
          />
        </>
      )}
      <pixiText
        text="PANEM OS · LA CONSOLE NE SIMULE PAS LA PRÉSENCE DES PARTICIPANTS"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0x8db7a4 }}
      />
    </pixiContainer>
  );
}
