"use client";

import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemMentorNetworkProps = Pick<WorkspaceProps, "game" | "gameMode" | "mentorDistrict" | "onNavigate"> & {
  width: number;
  height: number;
};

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

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · RÉSEAU DES MENTORS" : "PANEM OS  /  RÉSEAU CENTRAL DES MENTORS"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="LIAISONS HUMAINES · SALONS · RÔLES · SYNCHRONISATION"
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={innerWidth}
        height={mobile ? 80 : 96}
        title={liveSimulation ? "RÉSEAU DE L'ÉDITION ACTIVE" : "CENTRE DE LIAISONS"}
        detail={
          "MODE · " + gameMode.toUpperCase() +
          " · DISTRICT " + (district ? String(district).padStart(2, "0") : "NON AFFECTÉ") +
          "\n" + (liveSimulation
            ? "UNE ÉDITION EST EN COURS · LES COMMANDES DÉPENDENT DU RÔLE"
            : "AUCUNE ÉDITION ACTIVE · PRÊT POUR LA CRÉATION OU LA REPRISE D'UN SALON")
        }
        tone="paper"
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 150 : 184}
        width={innerWidth}
        height={mobile ? 96 : 118}
        title="PROTOCOLE DU RÉSEAU"
        detail={
          "01 · CRÉER UN SALON OU REJOINDRE UNE SESSION\n" +
          "02 · CONFIRMER LES DISTRICTS ET LES RÔLES\n" +
          "03 · SYNCHRONISER LES CHOIX ET LES TRANSMISSIONS\n" +
          "04 · CONSULTER UNIQUEMENT LES COMMANDES AUTORISÉES"
        }
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 256 : 312}
        width={innerWidth}
        height={mobile ? 72 : 92}
        title="PRÉSENCE ET CONFIDENTIALITÉ"
        detail="La liste des mentors et leur présence proviennent de la salle réellement connectée. Aucun participant fictif ni état privé du moteur n'est affiché par ce panneau."
        tone="dark"
      />

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 110 : 122)}
        width={innerWidth}
        height={mobile ? 44 : 52}
        code="SESSION"
        title="OUVRIR LA CONSOLE DE SALON"
        detail="Les commandes de création, de connexion et de synchronisation sont chargées dans la console active."
        tone="burgundy"
        onPress={() => onNavigate("multiplayer")}
      />
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 60 : 68)}
        width={innerWidth}
        height={mobile ? 42 : 50}
        code="MENTOR"
        title="OUVRIR MON POSTE DE MENTOR"
        detail=""
        tone="olive"
        onPress={() => onNavigate("mentor")}
      />
      <pixiText
        text="PANEM OS · LE RÉSEAU AFFICHE LES PARTICIPANTS RÉELS DE LA SESSION"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
