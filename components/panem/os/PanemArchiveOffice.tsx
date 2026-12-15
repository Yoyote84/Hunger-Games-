"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemFileRow, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemArchiveOfficeProps = Pick<WorkspaceProps, "game" | "onNavigate"> & {
  width: number;
  height: number;
};

/** Explorateur historique : index des éditions et fiche de clôture consultable. */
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
  const pageSize = mobile ? Math.max(1, Math.min(4, Math.floor((safeHeight - 300) / 42))) : 6;
  const pageCount = Math.max(1, Math.ceil(archives.length / pageSize));
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, pageCount - 1);
  const visible = archives.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const selected = visible.find((entry) => entry.id === selectedId) ?? visible[0] ?? null;
  const selectedSimulation = selected?.simulation ?? null;
  const winner = selectedSimulation?.participantTributes.find((tribute) => tribute.id === selectedSimulation.winnerTributeId);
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
  const selectedSummary = selectedSimulation?.events.slice(-4).reverse().map((event) =>
    "J" + event.day + " · " + event.title + "\n" + event.text
  ).join("\n\n") ?? "";
  const detailTitle = selectedSimulation ? "FICHE DE CLÔTURE · " + (winner?.name ?? "VICTOIRE NON RENSEIGNÉE") : "FICHE EN ATTENTE";

  if (mobile) {
    const footerY = safeHeight - 58;
    const listTop = 146;
    const rowHeight = 35;
    const rowGap = 4;
    const detailY = listTop + visible.length * (rowHeight + rowGap) + 8;
    const detailHeight = Math.max(48, footerY - detailY - 8);

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "archive")} />
        <pixiText
          text="PANEM OS · ARCHIVES NATIONALES"
          x={margin + 2}
          y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xffe6aa }}
        />
        <pixiText text="INDEX DES ÉDITIONS CLÔTURÉES · MÉMOIRE DES JEUX" x={margin + 2} y={38}
          style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xffd878 }} />
        <PanemOsPanel
          x={margin}
          y={56}
          width={innerWidth}
          height={72}
          title={archives.length + " ÉDITION(S) CONSERVÉE(S)"}
          detail={game.memorial.length + " notice(s) commémorative(s) · chronologies préservées"}
          tone="amber"
        />
        <pixiText text="DOSSIERS ARCHIVÉS" x={margin + 2} y={listTop - 13}
          style={{ fontFamily: "Courier New", fontSize: 8, fontWeight: "bold", fill: 0xffd878 }} />
        {visible.length ? visible.map((entry, index) => {
          const sim = entry.simulation;
          return (
            <PanemFileRow
              key={entry.id}
              profile="archive"
              x={margin}
              y={listTop + index * (rowHeight + rowGap)}
              width={innerWidth}
              height={rowHeight}
              code={"ÉD. " + String(safePage * pageSize + index + 1).padStart(3, "0")}
              name={sim.arena.arenaName}
              metadata={"J" + sim.day + " · " + sim.origin.toUpperCase() + " · " + new Date(entry.archivedAt).toLocaleDateString("fr-FR")}
              selected={selected?.id === entry.id}
              onPress={() => setSelectedId(entry.id)}
            />
          );
        }) : (
          <PanemOsPanel
            x={margin}
            y={listTop}
            width={innerWidth}
            height={72}
            title="AUCUNE ÉDITION ARCHIVÉE"
            detail="Les éditions terminées apparaîtront ici. Les sauvegardes actives restent accessibles depuis le bureau des éditions."
          />
        )}
        <PanemOsPanel
          x={margin}
          y={detailY}
          width={innerWidth}
          height={detailHeight}
          title={detailTitle}
          detail={selectedDetail + (selectedSummary ? "\n\nDERNIÈRES ENTRÉES\n" + selectedSummary : "")}
          tone="amber"
        />
        <PanemCommandTile
          x={margin}
          y={footerY}
          width={(innerWidth - 8) / 2}
          height={42}
          code="MÉMOIRE"
          title="OUVRIR LE MÉMORIAL"
          detail=""
          tone="amber"
          onPress={() => onNavigate("memorial")}
        />
        <PanemCommandTile
          x={margin + (innerWidth - 8) / 2 + 8}
          y={footerY}
          width={(innerWidth - 8) / 2}
          height={42}
          code="PAGE"
          title={pageCount > 1 ? "SUIVANTE · " + (safePage + 1) + "/" + pageCount : "BUREAU DES ÉDITIONS"}
          detail=""
          tone="amber"
          onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onNavigate("dashboard")}
        />
        <pixiText text="PANEM OS · MÉMOIRE OFFICIELLE DES JEUX" x={margin + 2} y={safeHeight - 8}
          style={{ fontFamily: "Courier New", fontSize: 6, fill: 0xd7b66f }} />
      </pixiContainer>
    );
  }

  const listWidth = innerWidth * 0.53;
  const detailX = margin + listWidth + 10;
  const detailWidth = innerWidth - listWidth - 10;
  const listTop = 176;
  const rowHeight = 42;
  const footerY = safeHeight - 68;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "archive")} />
      <pixiText
        text="PANEM OS  /  ARCHIVES NATIONALES"
        x={margin + 2}
        y={16}
        style={{ fontFamily: "Courier New", fontSize: 18, fontWeight: "bold", fill: 0xffe6aa, letterSpacing: 1.2 }}
      />
      <pixiText text="REGISTRE HISTORIQUE · CLASSEMENT CHRONOLOGIQUE · DOSSIERS DE CLÔTURE"
        x={margin + 2} y={43} style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xffd878 }} />
      <PanemOsPanel
        x={margin}
        y={66}
        width={listWidth}
        height={86}
        title={archives.length + " ÉDITION(S) CONSERVÉE(S)"}
        detail="Les chronologies et les résultats des éditions terminées sont conservés dans le registre."
        tone="amber"
      />
      <PanemOsPanel
        x={detailX}
        y={66}
        width={detailWidth}
        height={86}
        title="MÉMOIRE DES TRIBUTS"
        detail={game.memorial.length + " notice(s) commémorative(s) · dossiers non supprimés lors de la clôture"}
        tone="amber"
      />
      <pixiText text="INDEX DES DOSSIERS" x={margin + 2} y={listTop - 14}
        style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: "bold", fill: 0xffd878 }} />
      {visible.length ? visible.map((entry, index) => {
        const sim = entry.simulation;
        return (
          <PanemFileRow
            key={entry.id}
            profile="archive"
            x={margin}
            y={listTop + index * (rowHeight + 5)}
            width={listWidth}
            height={rowHeight}
            code={"ÉD. " + String(safePage * pageSize + index + 1).padStart(3, "0")}
            name={sim.arena.arenaName}
            metadata={"J" + sim.day + " · " + sim.origin.toUpperCase() + " · " + new Date(entry.archivedAt).toLocaleDateString("fr-FR")}
            selected={selected?.id === entry.id}
            onPress={() => setSelectedId(entry.id)}
          />
        );
      }) : (
        <PanemOsPanel
          x={margin}
          y={listTop}
          width={listWidth}
          height={120}
          title="AUCUNE ÉDITION ARCHIVÉE"
          detail="Les éditions terminées apparaîtront ici. Les sauvegardes actives ne sont pas supprimées."
        />
      )}
      <PanemOsPanel
        x={detailX}
        y={listTop - 4}
        width={detailWidth}
        height={Math.max(180, footerY - listTop - 10)}
        title={detailTitle}
        detail={selectedDetail + (selectedSummary ? "\n\nCHRONOLOGIE RÉCENTE\n" + selectedSummary : "")}
        tone="amber"
      />
      <PanemCommandTile
        x={detailX + 8}
        y={footerY - 58}
        width={detailWidth - 16}
        height={46}
        code="DOSSIER"
        title={selected ? "FICHE D'ÉDITION SÉLECTIONNÉE" : "AUCUN DOSSIER"}
        detail=""
        tone="amber"
        onPress={() => { if (selected) setSelectedId(selected.id); }}
      />
      <PanemCommandTile
        x={margin}
        y={footerY}
        width={(listWidth - 8) / 2}
        height={48}
        code="MÉMOIRE"
        title="OUVRIR LE MÉMORIAL"
        detail=""
        tone="amber"
        onPress={() => onNavigate("memorial")}
      />
      <PanemCommandTile
        x={margin + (listWidth - 8) / 2 + 8}
        y={footerY}
        width={(listWidth - 8) / 2}
        height={48}
        code="PAGE"
        title={pageCount > 1 ? "SUIVANTE · " + (safePage + 1) + "/" + pageCount : "BUREAU DES ÉDITIONS"}
        detail=""
        tone="amber"
        onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onNavigate("dashboard")}
      />
      <pixiText text="PANEM OS · MÉMOIRE OFFICIELLE DES JEUX" x={margin + 2} y={safeHeight - 8}
        style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xd7b66f }} />
    </pixiContainer>
  );
}
