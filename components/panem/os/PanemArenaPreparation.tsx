"use client";

import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemArenaPreparationProps = Pick<
  WorkspaceProps,
  "game" | "gameMode" | "selectedDistrict" | "mentorDistrict" | "onNavigate" | "onOpenArena"
> & {
  width: number;
  height: number;
};

export default function PanemArenaPreparation({
  width, height, game, gameMode, selectedDistrict, mentorDistrict, onNavigate, onOpenArena
}: PanemArenaPreparationProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const selectedTributes = game.creativeTributes.filter((tribute) => tribute.selectedForGame);
  const availableTributes = game.creativeTributes.length;
  const live = game.creativeSimulation?.status === "running";
  const district = mentorDistrict ?? selectedDistrict;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · PRÉPARATION DE L'ARÈNE" : "PANEM OS  /  PROTOCOLE DE PRÉPARATION DE L'ARÈNE"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="ROSTER · MENTORAT · BIOME · SPONSORS · COMPTE À REBOURS"
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={innerWidth}
        height={mobile ? 80 : 96}
        title={live ? "ÉDITION CRÉATIVE EN COURS" : "CONTRÔLE DE PRÉPARATION"}
        detail={
          "MODE · " + gameMode.toUpperCase() +
          " · DISTRICT MENTOR · " + String(district).padStart(2, "0") +
          "\n" + selectedTributes.length + " TRIBUT(S) SÉLECTIONNÉ(S) · " + availableTributes + " DOSSIER(S) DISPONIBLE(S)"
        }
        tone="paper"
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 150 : 184}
        width={innerWidth}
        height={mobile ? 106 : 132}
        title="LISTE DE CONTRÔLE AVANT LE DÉPART"
        detail={
          "01 · VALIDATION DU ROSTER ET DES DOSSIERS\n" +
          "02 · ATTRIBUTION DU MENTOR ET DES DROITS\n" +
          "03 · SÉLECTION DU BIOME ET DES CONDITIONS\n" +
          "04 · PRÉSENTATION AUX SPONSORS\n" +
          "05 · CONTRÔLE AUDIO, COMPTE À REBOURS ET DIFFUSION"
        }
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 268 : 326}
        width={innerWidth}
        height={mobile ? 72 : 90}
        title="CONSOLE DE LANCEMENT"
        detail="La sélection du format, le compte à rebours et le lancement restent exécutés par le protocole de préparation existant. Les validations de tributs, d'audio et de rôle ne sont pas contournées."
        tone="dark"
      />

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 110 : 122)}
        width={innerWidth}
        height={mobile ? 44 : 52}
        code="LANCEMENT"
        title="OUVRIR LES COMMANDES DE DÉPART"
        detail=""
        tone="burgundy"
        onPress={onOpenArena}
      />
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 60 : 68)}
        width={innerWidth}
        height={mobile ? 42 : 50}
        code="REGISTRE"
        title="RETOURNER À L'ATELIER DE CRÉATION"
        detail=""
        tone="olive"
        onPress={() => onNavigate("creative")}
      />
      <pixiText
        text="PANEM OS · LA PRÉPARATION NE LANCE RIEN SANS VALIDATION DU PROTOCOLE"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
