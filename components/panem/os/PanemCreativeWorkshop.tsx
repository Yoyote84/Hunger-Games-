"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemFileRow, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemCreativeWorkshopProps = Pick<
  WorkspaceProps,
  "game" | "selectedDistrict" | "onSelectDistrict" | "onAddCreativeTribute" | "onEditTribute" | "onSwitchMode"
> & {
  width: number;
  height: number;
  recordsOnly?: boolean;
};

/** Atelier de rédaction : index des personnages, fiche active et état de sélection pour l'édition. */
export default function PanemCreativeWorkshop({
  width, height, game, selectedDistrict, onSelectDistrict,
  onAddCreativeTribute, onEditTribute, onSwitchMode, recordsOnly = false
}: PanemCreativeWorkshopProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const [district, setDistrict] = useState(Math.min(12, Math.max(1, selectedDistrict || 1)));
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const records = useMemo(
    () => [...game.creativeTributes].sort((a, b) => a.district - b.district || a.name.localeCompare(b.name, "fr")),
    [game.creativeTributes]
  );
  const selected = records.filter((tribute) => tribute.selectedForGame);
  const forDistrict = records.filter((tribute) => tribute.district === district);
  const pageSize = mobile ? Math.max(1, Math.min(4, Math.floor((safeHeight - 320) / 40))) : 6;
  const pageCount = Math.max(1, Math.ceil(forDistrict.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = forDistrict.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const selectedRecord = visible.find((tribute) => tribute.id === selectedRecordId) ?? visible[0] ?? null;
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const title = recordsOnly ? "RÉSERVE DES PERSONNAGES" : "ATELIER DE CRÉATION";
  const updateDistrict = (next: number) => {
    const safe = ((next - 1 + 12) % 12) + 1;
    setDistrict(safe);
    setPage(0);
    setSelectedRecordId(null);
    onSelectDistrict(safe);
  };
  const recordDetail = selectedRecord
    ? "DISTRICT · " + String(selectedRecord.district).padStart(2, "0") +
      "\nÂGE · " + selectedRecord.age + " ANS" +
      "\nPRONOMS · " + (selectedRecord.pronouns || "NON RENSEIGNÉS").toUpperCase() +
      "\nPARTICIPATION · " + (selectedRecord.selectedForGame ? "RETENU POUR L'ÉDITION" : "EN RÉSERVE")
    : "Aucun personnage n'est enregistré dans ce district. Créez un dossier pour constituer votre registre personnalisé.";

  if (mobile) {
    const footerY = safeHeight - 58;
    const createY = recordsOnly ? footerY - 48 : footerY - 104;
    const listTop = 178;
    const rowHeight = 33;
    const rowGap = 4;
    const detailY = listTop + visible.length * (rowHeight + rowGap) + 8;
    const detailHeight = Math.max(48, createY - detailY - 8);

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "workshop")} />
        <pixiText text={"PANEM OS · " + title} x={margin + 2} y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xf0dcff }} />
        <pixiText text={"DISTRICT " + String(district).padStart(2, "0") + " · " + selected.length + " RETENU(S) POUR L'ÉDITION"}
          x={margin + 2} y={38} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xcaa7ff }} />
        <PanemOsPanel
          x={margin} y={56} width={innerWidth} height={66}
          title={records.length + " DOSSIER(S) CRÉATIF(S)"}
          detail={recordsOnly
            ? "Réserve des personnages · fiches conservées indépendamment du mode Solo."
            : "Registre personnel de création · les personnages restent distincts des tributs du mode Solo."}
          tone="violet"
        />
        <PanemCommandTile
          x={margin} y={130} width={(innerWidth - 6) / 2} height={34}
          code="DISTRICT" title="PRÉCÉDENT" detail="" tone="violet"
          onPress={() => updateDistrict(district - 1)}
        />
        <PanemCommandTile
          x={margin + (innerWidth - 6) / 2 + 6} y={130} width={(innerWidth - 6) / 2} height={34}
          code="DISTRICT" title="SUIVANT" detail="" tone="violet"
          onPress={() => updateDistrict(district + 1)}
        />
        <pixiText text="INDEX DES PERSONNAGES" x={margin + 2} y={listTop - 12}
          style={{ fontFamily: "Courier New", fontSize: 8, fontWeight: "bold", fill: 0xffd878 }} />
        {visible.length ? visible.map((tribute, index) => (
          <PanemFileRow
            key={tribute.id}
            profile="workshop"
            x={margin}
            y={listTop + index * (rowHeight + rowGap)}
            width={innerWidth}
            height={rowHeight}
            code={"D" + String(tribute.district).padStart(2, "0")}
            name={tribute.name}
            metadata={tribute.age + " ANS · " + (tribute.selectedForGame ? "RETENU" : "RÉSERVE")}
            selected={selectedRecord?.id === tribute.id}
            onPress={() => { setSelectedRecordId(tribute.id); onEditTribute(tribute); }}
          />
        )) : (
          <PanemOsPanel
            x={margin} y={listTop} width={innerWidth} height={48}
            title="DISTRICT SANS DOSSIER"
            detail="Aucun personnage créatif n'est enregistré ici."
          />
        )}
        <PanemOsPanel
          x={margin} y={detailY} width={innerWidth} height={detailHeight}
          title={selectedRecord ? selectedRecord.name.toUpperCase() : "FICHE EN ATTENTE"}
          detail={recordDetail}
          tone="violet"
        />
        {!recordsOnly ? (
          <PanemCommandTile
            x={margin} y={createY} width={innerWidth} height={42}
            code="NOUVEAU DOSSIER"
            title={"CRÉER UN TRIBUT · DISTRICT " + String(district).padStart(2, "0")}
            detail="" tone="violet"
            onPress={() => onAddCreativeTribute(district)}
          />
        ) : null}
        <PanemCommandTile
          x={margin} y={footerY} width={(innerWidth - 8) / 2} height={42}
          code={pageCount > 1 ? "PAGE" : "ATELIER"}
          title={pageCount > 1 ? "SUIVANTE · " + (safePage + 1) + "/" + pageCount : "RETOUR À L'ATELIER"}
          detail="" tone="violet"
          onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onSwitchMode("solo", "creative")}
        />
        <PanemCommandTile
          x={margin + (innerWidth - 8) / 2 + 8} y={footerY} width={(innerWidth - 8) / 2} height={42}
          code="ARÈNE" title="PRÉPARER L'ÉDITION" detail="" tone="violet"
          onPress={() => onSwitchMode("solo", "creative-arena")}
        />
        <pixiText text="PANEM OS · REGISTRE CRÉATIF INDÉPENDANT" x={margin + 2} y={safeHeight - 8}
          style={{ fontFamily: "Courier New", fontSize: 6, fill: 0xbda2df }} />
      </pixiContainer>
    );
  }

  const listWidth = innerWidth * 0.55;
  const detailX = margin + listWidth + 10;
  const detailWidth = innerWidth - listWidth - 10;
  const listTop = 206;
  const rowHeight = Math.min(46, Math.max(38, (safeHeight - 350) / Math.max(1, visible.length) - 4));
  const footerY = safeHeight - 68;
  const createY = safeHeight - 126;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "workshop")} />
      <pixiText text={"PANEM OS  /  " + title} x={margin + 2} y={16}
        style={{ fontFamily: "Courier New", fontSize: 18, fontWeight: "bold", fill: 0xf0dcff, letterSpacing: 1.1 }} />
      <pixiText text={"DISTRICT " + String(district).padStart(2, "0") + " · " + selected.length + " PERSONNAGE(S) RETENU(S) POUR L'ÉDITION"}
        x={margin + 2} y={44} style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xcaa7ff }} />
      <PanemOsPanel
        x={margin} y={70} width={innerWidth} height={92}
        title={records.length + " DOSSIER(S) CRÉATIF(S) · " + forDistrict.length + " DANS LE DISTRICT"}
        detail={recordsOnly
          ? "Réserve des personnages · sélectionnez un dossier pour modifier sa fiche et son statut de participation."
          : "Atelier de composition · identités, affectations et participation à l'édition restent sous votre contrôle."}
        tone="violet"
      />
      <PanemCommandTile
        x={margin} y={170} width={(listWidth - 8) / 2} height={30}
        code="DISTRICT" title="PRÉCÉDENT" detail="" tone="violet"
        onPress={() => updateDistrict(district - 1)}
      />
      <PanemCommandTile
        x={margin + (listWidth - 8) / 2 + 8} y={170} width={(listWidth - 8) / 2} height={30}
        code="DISTRICT" title="SUIVANT" detail="" tone="violet"
        onPress={() => updateDistrict(district + 1)}
      />
      <pixiText text="INDEX DES PERSONNAGES" x={margin + 2} y={listTop - 14}
        style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: "bold", fill: 0xffd878 }} />
      {visible.length ? visible.map((tribute, index) => (
        <PanemFileRow
          key={tribute.id}
          profile="workshop"
          x={margin}
          y={listTop + index * (rowHeight + 5)}
          width={listWidth}
          height={rowHeight}
          code={"D" + String(tribute.district).padStart(2, "0") + " / " + String(safePage * pageSize + index + 1).padStart(3, "0")}
          name={tribute.name}
          metadata={tribute.age + " ANS · " + (tribute.selectedForGame ? "RETENU POUR L'ÉDITION" : "EN RÉSERVE")}
          selected={selectedRecord?.id === tribute.id}
          onPress={() => { setSelectedRecordId(tribute.id); onEditTribute(tribute); }}
        />
      )) : (
        <PanemOsPanel
          x={margin} y={listTop} width={listWidth} height={100}
          title="AUCUN PERSONNAGE DANS CE DISTRICT"
          detail="Créez un nouveau dossier pour enrichir votre édition personnalisée."
        />
      )}
      <PanemOsPanel
        x={detailX} y={listTop - 4} width={detailWidth} height={Math.max(170, footerY - listTop - 10)}
        title={selectedRecord ? "DOSSIER · " + selectedRecord.name.toUpperCase() : "FICHE EN ATTENTE"}
        detail={recordDetail + (selectedRecord ? "\n\nSTATUT · " + (selectedRecord.selectedForGame ? "PARTICIPANT SÉLECTIONNÉ" : "PERSONNAGE NON RETENU") : "")}
        tone="violet"
      />
      {!recordsOnly ? (
        <PanemCommandTile
          x={margin} y={createY} width={listWidth} height={48}
          code="NOUVEAU DOSSIER"
          title={"CRÉER UN TRIBUT · DISTRICT " + String(district).padStart(2, "0")}
          detail="" tone="violet"
          onPress={() => onAddCreativeTribute(district)}
        />
      ) : null}
      <PanemCommandTile
        x={margin} y={footerY} width={(listWidth - 8) / 2} height={48}
        code={pageCount > 1 ? "PAGE" : "ATELIER"}
        title={pageCount > 1 ? "SUIVANTE · " + (safePage + 1) + "/" + pageCount : "RETOUR À L'ATELIER"}
        detail="" tone="violet"
        onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onSwitchMode("solo", "creative")}
      />
      <PanemCommandTile
        x={margin + (listWidth - 8) / 2 + 8} y={footerY} width={(listWidth - 8) / 2} height={48}
        code="ARÈNE" title="PRÉPARER L'ÉDITION" detail="" tone="violet"
        onPress={() => onSwitchMode("solo", "creative-arena")}
      />
      <pixiText text="PANEM OS · REGISTRE CRÉATIF INDÉPENDANT" x={margin + 2} y={safeHeight - 8}
        style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xbda2df }} />
    </pixiContainer>
  );
}
