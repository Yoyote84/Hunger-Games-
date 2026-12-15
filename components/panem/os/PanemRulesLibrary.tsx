"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemRulesLibraryProps = Pick<WorkspaceProps, "game" | "gameMode" | "onNavigate"> & {
  width: number;
  height: number;
};

const protocols = [
  {
    code: "01",
    title: "CONSTITUTION D'UNE ÉDITION",
    detail: "Chaque édition commence par la sélection d'un mode, la constitution d'un registre de tributs et la désignation d'un district mentor. Les éditions Solo, Créative et Multijoueur conservent leurs propres droits et données."
  },
  {
    code: "02",
    title: "DISTRICTS ET TRIBUTS",
    detail: "Panem comporte douze districts. Les fiches de tributs sont conservées dans les registres et peuvent être réutilisées selon les règles de participation et les limites de l'édition active."
  },
  {
    code: "03",
    title: "PRÉPARATION DE L'ARÈNE",
    detail: "L'arène est préparée avant le départ : biome, conditions météorologiques, ressources, dangers, mentorat et présentation aux sponsors. Le compte à rebours et les médias associés sont déclenchés par le protocole de lancement."
  },
  {
    code: "04",
    title: "DIRECT ET PROGRESSION",
    detail: "La régie supervise les phases, les événements, les interruptions et la progression automatique. Les commandes de l'organisateur ne sont pas proposées à un mentor qui dispose seulement d'un accès de district."
  },
  {
    code: "05",
    title: "OBSERVATION DU MENTOR",
    detail: "Le poste du mentor ne révèle que les informations associées au district représenté et les transmissions qui concernent ses tributs. Les inventaires, commandes et décisions restent soumis aux droits du rôle."
  },
  {
    code: "06",
    title: "SPONSORS ET LIVRAISONS",
    detail: "Les fonds sont associés aux districts. Le mentor choisit un colis disponible, vérifie son coût et son destinataire, puis transmet la livraison avec les contrôles du moteur. En réseau, la requête est validée par les permissions du serveur."
  },
  {
    code: "07",
    title: "RÉSEAU DES MENTORS",
    detail: "Les salles multijoueurs rassemblent les joueurs réellement connectés. Les rôles, affectations, décisions, votes, messages et synchronisations déterminent les actions permises. Aucun participant fictif n'est affiché."
  },
  {
    code: "08",
    title: "ARCHIVES ET MÉMOIRE",
    detail: "Les éditions terminées et les notices commémoratives sont enregistrées dans la mémoire de Panem. Elles conservent leurs événements, leurs vainqueurs connus et les dossiers associés."
  }
] as const;

export default function PanemRulesLibrary({
  width, height, game, gameMode, onNavigate
}: PanemRulesLibraryProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = protocols[selectedIndex] ?? protocols[0];
  const summary = useMemo(() => [
    "MODE ACTUEL · " + gameMode.toUpperCase(),
    "TRIBUTS PERSONNELS · " + game.tributes.length,
    "TRIBUTS EN RÉSERVE · " + game.unassignedTributes.length,
    "PERSONNAGES CRÉATIFS · " + game.creativeTributes.length,
    "ÉDITIONS ARCHIVÉES · " + (game.completedEditions?.length ?? 0),
    "NOTICES COMMÉMORATIVES · " + game.memorial.length
  ].join("\n"), [game, gameMode]);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const rowHeight = 43;
  const rowGap = 5;
  const listWidth = innerWidth * 0.38;
  const rightX = margin + listWidth + 12;
  const rightWidth = innerWidth - listWidth - 12;
  const mobileTileGap = 6;
  const mobileTileWidth = (innerWidth - mobileTileGap) / 2;
  const mobileDetailsHeight = Math.max(100, safeHeight - 322);

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · BIBLIOTHÈQUE RÉGLEMENTAIRE" : "PANEM OS  /  BIBLIOTHÈQUE RÉGLEMENTAIRE"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.034)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="PROTOCOLES OFFICIELS · PROCÉDURES DES JEUX"
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />
      {mobile ? (
        <>
          {protocols.map((protocol, index) => (
            <PanemCommandTile
              key={protocol.code}
              x={margin + (index % 2) * (mobileTileWidth + mobileTileGap)}
              y={62 + Math.floor(index / 2) * 36}
              width={mobileTileWidth}
              height={30}
              code={protocol.code}
              title={protocol.title}
              detail=""
              tone={selectedIndex === index ? "burgundy" : index % 2 ? "paper" : "olive"}
              onPress={() => setSelectedIndex(index)}
            />
          ))}
          <PanemOsPanel
            x={margin}
            y={212}
            width={innerWidth}
            height={mobileDetailsHeight}
            title={selected.title}
            detail={selected.detail + "\\n\\nÉTAT DES REGISTRES\\n" + summary}
            tone="paper"
          />
        </>
      ) : (
        <>
          {protocols.map((protocol, index) => (
            <PanemCommandTile
              key={protocol.code}
              x={margin}
              y={76 + index * (rowHeight + rowGap)}
              width={listWidth}
              height={rowHeight}
              code={protocol.code}
              title={protocol.title}
              detail=""
              tone={selectedIndex === index ? "burgundy" : index % 2 ? "paper" : "olive"}
              onPress={() => setSelectedIndex(index)}
            />
          ))}
          <PanemOsPanel
            x={rightX}
            y={76}
            width={rightWidth}
            height={340}
            title={selected.title}
            detail={selected.detail}
            tone="paper"
          />
          <PanemOsPanel
            x={rightX}
            y={430}
            width={rightWidth}
            height={118}
            title="ÉTAT DES REGISTRES"
            detail={summary}
            tone="dark"
          />
        </>
      )}
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 68 : 72)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 48 : 52}
        code="ÉDITIONS"
        title="OUVRIR LE BUREAU"
        detail=""
        tone="burgundy"
        onPress={() => onNavigate("dashboard")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={safeHeight - (mobile ? 68 : 72)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 48 : 52}
        code="MENTOR"
        title="POSTE DU MENTOR"
        detail=""
        tone="olive"
        onPress={() => onNavigate("mentor")}
      />
      <pixiText
        text="PANEM OS · VERSION EN VIGUEUR DES PROCÉDURES DE LA STATION"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
