"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemArchiveOfficeProps = Pick<WorkspaceProps, "game" | "onNavigate"> & {
  width: number;
  height: number;
};

export default function PanemArchiveOffice({
  width, height, game, onNavigate
}: PanemArchiveOfficeProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const archives = useMemo(
    () => [...(game.completedEditions ?? [])].sort((a, b) => b.archivedAt.localeCompare(a.archivedAt)),
    [game.completedEditions]
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = archives.find((entry) => entry.id === selectedId) ?? archives[0] ?? null;
  const selectedSimulation = selected?.simulation ?? null;
  const winner = selectedSimulation?.participantTributes.find((tribute) => tribute.id === selectedSimulation.winnerTributeId);
  const pageSize = mobile ? 4 : 6;
  const pageCount = Math.max(1, Math.ceil(archives.length / pageSize));
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, pageCount - 1);
  const visible = archives.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const selectedDetail = selected && selectedSimulation
    ? [
        "CLÔTURE · " + new Date(selected.archivedAt).toLocaleString("fr-FR"),
        "ORIGINE · " + selectedSimulation.origin.toUpperCase(),
        "ARÈNE · " + selectedSimulation.arena.arenaName,
        "BIOME · " + selectedSimulation.arena.biomeName,
        "JOURS · " + selectedSimulation.day,
        "TRIBUTS · " + selectedSimulation.participantTributes.length,
        "SURVIVANTS AU TERME · " + selectedSimulation.roster.filter((entry) => entry.alive).length,
        "VICTORIEUX · " + (winner?.name ?? "NON RENSEIGNÉ")
      ].join("\n")
    : "Aucune édition archivée. Les éditions terminées apparaîtront ici sans effacer leurs chronologies.";
  const selectedSummary = selectedSimulation?.events.slice(-3).reverse().map((event) =>
    "J" + event.day + " · " + event.title + " · " + event.text
  ).join("\n") ?? "";

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · ARCHIVES NATIONALES" : "PANEM OS  /  ARCHIVES NATIONALES"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="REGISTRE HISTORIQUE · ÉDITIONS TERMINÉES · MÉMOIRE DES JEUX"
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={mobile ? innerWidth : innerWidth * 0.48}
        height={mobile ? 54 : 86}
        title={archives.length + " ÉDITION(S) CONSERVÉE(S)"}
        detail="Les dossiers historiques sont classés par date de clôture."
        tone="paper"
      />

      {!mobile ? (
        <PanemOsPanel
          x={margin + innerWidth * 0.48 + 10}
          y={72}
          width={innerWidth * 0.52 - 10}
          height={86}
          title="MÉMOIRE DES TRIBUTS"
          detail={game.memorial.length + " notice(s) commémorative(s) enregistrée(s)."}
          tone="dark"
        />
      ) : null}

      <pixiText
        text="REGISTRE DES ÉDITIONS"
        x={margin + 2}
        y={mobile ? 122 : 170}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fontWeight: "bold", fill: 0xc9b98f }}
      />

      {visible.length ? visible.map((entry, index) => {
        const sim = entry.simulation;
        const x = mobile ? margin : margin;
        const y = (mobile ? 136 : 188) + index * (mobile ? 44 : 52);
        return (
          <PanemCommandTile
            key={entry.id}
            x={x}
            y={y}
            width={mobile ? innerWidth : innerWidth * 0.48}
            height={mobile ? 38 : 46}
            code={String(safePage * pageSize + index + 1).padStart(3, "0")}
            title={sim.arena.arenaName.toUpperCase()}
            detail={"J" + sim.day + " · " + sim.origin.toUpperCase() + " · " + new Date(entry.archivedAt).toLocaleDateString("fr-FR")}
            tone={selected?.id === entry.id ? "burgundy" : index % 2 ? "paper" : "olive"}
            onPress={() => setSelectedId(entry.id)}
          />
        );
      }) : (
        <PanemOsPanel
          x={margin}
          y={mobile ? 136 : 188}
          width={mobile ? innerWidth : innerWidth * 0.48}
          height={100}
          title="AUCUNE ÉDITION ARCHIVÉE"
          detail="Les éditions clôturées apparaîtront ici. Les sauvegardes actives restent accessibles depuis le bureau des éditions."
        />
      )}

      <PanemOsPanel
        x={mobile ? margin : margin + innerWidth * 0.48 + 10}
        y={mobile ? 322 : 170}
        width={mobile ? innerWidth : innerWidth * 0.52 - 10}
        height={mobile ? Math.max(72, safeHeight - 440) : 255}
        title={selected ? "DOSSIER HISTORIQUE" : "DOSSIER EN ATTENTE"}
        detail={selectedDetail + (selectedSummary ? "\n" + selectedSummary : "")}
        tone="paper"
      />

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 62 : 70)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 44 : 52}
        code="MÉMOIRE"
        title="OUVRIR LE MÉMORIAL"
        detail=""
        tone="paper"
        onPress={() => onNavigate("memorial")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={safeHeight - (mobile ? 62 : 70)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 44 : 52}
        code={pageCount > 1 ? "PAGE" : "ÉDITIONS"}
        title={pageCount > 1 ? "PAGE SUIVANTE " + (safePage + 1) + "/" + pageCount : "BUREAU DES ÉDITIONS"}
        detail=""
        tone="burgundy"
        onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onNavigate("dashboard")}
      />
      <pixiText
        text="PANEM OS · MÉMOIRE OFFICIELLE DES JEUX"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 9, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
