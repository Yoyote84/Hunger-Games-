"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemMemorialOfficeProps = Pick<WorkspaceProps, "game" | "onNavigate"> & {
  width: number;
  height: number;
};

export default function PanemMemorialOffice({
  width, height, game, onNavigate
}: PanemMemorialOfficeProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const records = useMemo(
    () => [...game.memorial].sort((a, b) => b.recordedAt.localeCompare(a.recordedAt)),
    [game.memorial]
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const selected = records.find((record) => record.id === selectedId) ?? records[0] ?? null;
  const pageSize = mobile ? 5 : 8;
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = records.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const detail = selected
    ? [
        "TRIBUT · " + selected.tribute.name,
        "DISTRICT · " + String(selected.district).padStart(2, "0"),
        "ÉDITION · " + selected.origin.toUpperCase(),
        "JOUR · " + selected.day + " · PHASE · " + selected.phase.toUpperCase(),
        "ÉVÉNEMENT · " + selected.eventTitle,
        selected.eventText,
        "INSCRIT AU MÉMORIAL · " + new Date(selected.recordedAt).toLocaleString("fr-FR")
      ].join("\n\n")
    : "Aucune commémoration n'a encore été consignée. Les dossiers seront créés automatiquement par les éditions terminées et leurs éliminations enregistrées.";
  const listY = mobile ? 126 : 174;
  const rowHeight = mobile ? 38 : 44;
  const detailY = mobile ? 340 : 174;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · MÉMORIAL NATIONAL" : "PANEM OS  /  MÉMORIAL NATIONAL DES TRIBUTS"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text="MÉMOIRE DES ÉDITIONS · REGISTRE DES ÉLIMINATIONS"
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={innerWidth}
        height={mobile ? 56 : 82}
        title={records.length + " NOTICE(S) COMMÉMORATIVE(S)"}
        detail="Chaque entrée conserve le tribut, son district, l'événement et le jour de son élimination."
        tone="paper"
      />
      {visible.length ? visible.map((record, index) => (
        <PanemCommandTile
          key={record.id}
          x={margin}
          y={listY + index * (rowHeight + 5)}
          width={mobile ? innerWidth : innerWidth * 0.48}
          height={rowHeight}
          code={"D" + String(record.district).padStart(2, "0") + " · J" + record.day}
          title={record.tribute.name.toUpperCase()}
          detail={record.eventTitle}
          tone={selected?.id === record.id ? "burgundy" : index % 2 ? "paper" : "olive"}
          onPress={() => setSelectedId(record.id)}
        />
      )) : (
        <PanemOsPanel
          x={margin}
          y={listY}
          width={mobile ? innerWidth : innerWidth * 0.48}
          height={104}
          title="LE MÉMORIAL EST EN ATTENTE"
          detail="Les notices apparaîtront ici au fil des éditions."
          tone="paper"
        />
      )}
      <PanemOsPanel
        x={mobile ? margin : margin + innerWidth * 0.48 + 10}
        y={detailY}
        width={mobile ? innerWidth : innerWidth * 0.52 - 10}
        height={mobile ? Math.max(88, safeHeight - 430) : safeHeight - 256}
        title={selected ? "NOTICE COMMÉMORATIVE" : "DOSSIER EN ATTENTE"}
        detail={detail}
        tone="paper"
      />
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 65 : 72)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 46 : 52}
        code="ARCHIVES"
        title="ÉDITIONS TERMINÉES"
        detail=""
        tone="olive"
        onPress={() => onNavigate("foundation")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={safeHeight - (mobile ? 65 : 72)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 46 : 52}
        code="REGISTRE"
        title={pageCount > 1 ? "PAGE SUIVANTE " + (safePage + 1) + "/" + pageCount : "CENTRE PANEM"}
        detail=""
        tone="burgundy"
        onPress={() => pageCount > 1 ? setPage((value) => (value + 1) % pageCount) : onNavigate("home")}
      />
      <pixiText
        text="PANEM OS · LE MÉMORIAL EST CONSERVÉ DANS LES ARCHIVES NATIONALES"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
