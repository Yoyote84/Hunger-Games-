"use client";

import { useEffect, useMemo, useState } from "react";
import { PanemFileRow, PanemOsPanel, PanemCommandTile, drawPanemOsFrame } from "./PanemOsVisuals";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";

type PanemTributeRegistryProps = Pick<WorkspaceProps, "game" | "onEditTribute" | "onNavigate"> & {
  width: number;
  height: number;
};

/** Registre central sous forme d'explorateur de dossiers classifiés. */
export default function PanemTributeRegistry({
  width, height, game, onEditTribute, onNavigate
}: PanemTributeRegistryProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const records = useMemo(() => {
    const byId = new Map<string, typeof game.tributes[number]>();
    [...game.tributes, ...game.unassignedTributes]
      .filter((tribute) => tribute.name.trim().length > 0)
      .forEach((tribute) => byId.set(tribute.id, tribute));
    return Array.from(byId.values()).sort((a, b) => a.district - b.district || a.name.localeCompare(b.name, "fr"));
  }, [game.tributes, game.unassignedTributes]);

  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const footerY = safeHeight - (mobile ? 64 : 72);
  const listY = mobile ? 152 : 190;
  const rowHeight = mobile ? 38 : 46;
  const rowGap = mobile ? 4 : 5;
  const availableRows = Math.max(1, Math.floor((footerY - listY - 18) / (rowHeight + rowGap)));
  const pageSize = Math.max(1, Math.min(mobile ? 6 : 9, availableRows));
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const [page, setPage] = useState(0);
  const [selectedTributeId, setSelectedTributeId] = useState<string | null>(null);
  const safePage = Math.min(page, pageCount - 1);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const visible = records.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const selected = records.find((tribute) => tribute.id === selectedTributeId) ?? visible[0] ?? null;
  const selectedIsReserved = selected
    ? game.unassignedTributes.some((tribute) => tribute.id === selected.id)
    : false;
  const detail = selected
    ? [
        "DISTRICT · " + String(selected.district).padStart(2, "0"),
        "ÂGE · " + selected.age + " ANS",
        "PRONOMS · " + (selected.pronouns || "NON RENSEIGNÉS").toUpperCase(),
        "STATUT · " + (selectedIsReserved ? "RÉSERVE NON AFFECTÉE" : "REGISTRE AFFECTÉ")
      ].join("\n")
    : "Aucun dossier n'est enregistré. Le registre est prêt à recevoir une nouvelle identité.";

  const listWidth = mobile ? innerWidth : innerWidth * 0.57;
  const detailX = margin + listWidth + 10;
  const detailWidth = innerWidth - listWidth - 10;
  const rows = visible;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · REGISTRE DES TRIBUTS" : "PANEM OS  /  REGISTRE CENTRAL DES TRIBUTS"}
        x={margin}
        y={16}
        style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(mobile ? 12 : 17, innerWidth * 0.035)), fontWeight: "bold", fill: 0xd9ffe9, letterSpacing: 0.8 }}
      />
      <pixiText
        text="ARCHIVE CLASSIFIÉE · DOSSIERS INDIVIDUELS · ACCÈS CONTRÔLÉ"
        x={margin + 2}
        y={mobile ? 38 : 43}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 9, fill: 0x59d9f2, letterSpacing: 0.45 }}
      />
      <PanemOsPanel
        x={margin}
        y={mobile ? 54 : 70}
        width={innerWidth}
        height={mobile ? 82 : 94}
        title={mobile && selected ? "DOSSIER · " + selected.name.toUpperCase() : records.length + " DOSSIER(S) RÉPERTORIÉ(S)"}
        detail={mobile && selected
          ? detail.replaceAll("\n", "   ·   ")
          : records.length + " IDENTITÉ(S) · " + game.tributes.length + " AFFECTÉE(S) · " + game.unassignedTributes.length + " EN RÉSERVE"}
        tone="dark"
      />

      <pixiText
        text="INDEX DES DOSSIERS"
        x={margin + 2}
        y={listY - 16}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fontWeight: "bold", fill: 0xffd878, letterSpacing: 0.8 }}
      />
      {rows.length ? rows.map((tribute, index) => {
        const isReserved = game.unassignedTributes.some((entry) => entry.id === tribute.id);
        return (
          <PanemFileRow
            key={tribute.id}
            x={margin}
            y={listY + index * (rowHeight + rowGap)}
            width={listWidth}
            height={rowHeight}
            code={"D" + String(tribute.district).padStart(2, "0") + " / " + String(safePage * pageSize + index + 1).padStart(3, "0")}
            name={tribute.name}
            metadata={tribute.age + " ANS · " + (isReserved ? "RÉSERVE" : "AFFECTÉ") + " · " + (tribute.pronouns || "PRONOMS NC")}
            selected={selected?.id === tribute.id}
            onPress={() => {
              setSelectedTributeId(tribute.id);
              onEditTribute(tribute);
            }}
          />
        );
      }) : (
        <PanemOsPanel
          x={margin}
          y={listY}
          width={listWidth}
          height={mobile ? 110 : 150}
          title="AUCUN DOSSIER ENREGISTRÉ"
          detail="Le registre est prêt. Sélectionnez un district pour constituer votre premier dossier de tribut."
        />
      )}

      {!mobile ? (
        <>
          <PanemOsPanel
            x={detailX}
            y={listY - 4}
            width={detailWidth}
            height={Math.max(122, footerY - listY - 8)}
            title={selected ? "FICHE DU TRIBUT" : "FICHE EN ATTENTE"}
            detail={selected
              ? selected.name.toUpperCase() + "\n" + detail + "\n\nOUVRIR LE DOSSIER POUR MODIFIER L'IDENTITÉ ET LES ATTRIBUTS."
              : detail}
            tone="paper"
          />
          <PanemCommandTile
            x={detailX + 8}
            y={footerY - 60}
            width={detailWidth - 16}
            height={48}
            code="DOSSIER"
            title="OUVRIR LA FICHE SÉLECTIONNÉE"
            detail=""
            tone="burgundy"
            onPress={() => { if (selected) onEditTribute(selected); }}
          />
        </>
      ) : null}

      <PanemCommandTile
        x={margin}
        y={footerY}
        width={(innerWidth - 8) / 2}
        height={mobile ? 46 : 52}
        code="INDEX"
        title={pageCount > 1 ? "PAGE PRÉCÉDENTE" : "ADMINISTRER DISTRICTS"}
        detail=""
        tone="paper"
        onPress={() => pageCount > 1
          ? setPage((current) => current <= 0 ? pageCount - 1 : current - 1)
          : onNavigate("tributes")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={footerY}
        width={(innerWidth - 8) / 2}
        height={mobile ? 46 : 52}
        code={pageCount > 1 ? "SUIVANT" : "CRÉER"}
        title={pageCount > 1 ? "PAGE SUIVANTE · " + (safePage + 1) + "/" + pageCount : "NOUVEAU TRIBUT"}
        detail=""
        tone="burgundy"
        onPress={() => pageCount > 1
          ? setPage((current) => (current + 1) % pageCount)
          : onNavigate("tributes")}
      />
      <pixiText
        text="LES DOSSIERS SONT CONSERVÉS DANS LA MÉMOIRE DE PANEM OS"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x8db7a4 }}
      />
    </pixiContainer>
  );
}
