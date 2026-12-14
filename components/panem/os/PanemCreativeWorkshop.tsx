"use client";

import { useMemo, useState } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemCreativeWorkshopProps = Pick<
  WorkspaceProps,
  "game" | "selectedDistrict" | "onSelectDistrict" | "onAddCreativeTribute" | "onEditTribute" | "onSwitchMode"
> & {
  width: number;
  height: number;
  recordsOnly?: boolean;
};

export default function PanemCreativeWorkshop({
  width, height, game, selectedDistrict, onSelectDistrict,
  onAddCreativeTribute, onEditTribute, onSwitchMode, recordsOnly = false
}: PanemCreativeWorkshopProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const [district, setDistrict] = useState(Math.min(12, Math.max(1, selectedDistrict || 1)));
  const records = useMemo(
    () => [...game.creativeTributes].sort((a, b) => a.district - b.district || a.name.localeCompare(b.name, "fr")),
    [game.creativeTributes]
  );
  const selected = records.filter((tribute) => tribute.selectedForGame);
  const forDistrict = records.filter((tribute) => tribute.district === district);
  const pageSize = mobile ? 4 : 6;
  const pageCount = Math.max(1, Math.ceil(forDistrict.length / pageSize));
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, pageCount - 1);
  const visible = forDistrict.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const title = recordsOnly ? "RÉSERVE DES PERSONNAGES" : "ATELIER DE CRÉATION";
  const updateDistrict = (next: number) => {
    const safe = ((next - 1 + 12) % 12) + 1;
    setDistrict(safe);
    setPage(0);
    onSelectDistrict(safe);
  };

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · " + title : "PANEM OS  /  " + title}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text={"DISTRICT DE TRAVAIL · " + String(district).padStart(2, "0") + " · " + selected.length + " PERSONNAGE(S) SÉLECTIONNÉ(S)"}
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={innerWidth}
        height={mobile ? 66 : 86}
        title={records.length + " DOSSIER(S) CRÉATIF(S) · " + selected.length + " POUR LA PROCHAINE ÉDITION"}
        detail={recordsOnly
          ? "Sélectionnez un dossier pour modifier sa fiche et son statut de participation."
          : "Composez votre propre registre. Les fiches restent distinctes des tributs personnels du mode Solo."}
        tone="paper"
      />

      <PanemCommandTile
        x={margin}
        y={mobile ? 132 : 170}
        width={(innerWidth - 8) / 2}
        height={mobile ? 38 : 48}
        code="DISTRICT"
        title="DISTRICT PRÉCÉDENT"
        detail=""
        tone="paper"
        onPress={() => updateDistrict(district - 1)}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={mobile ? 132 : 170}
        width={(innerWidth - 8) / 2}
        height={mobile ? 38 : 48}
        code="DISTRICT"
        title="DISTRICT SUIVANT"
        detail=""
        tone="paper"
        onPress={() => updateDistrict(district + 1)}
      />

      {visible.length ? visible.map((tribute, index) => (
        <PanemCommandTile
          key={tribute.id}
          x={margin}
          y={(mobile ? 180 : 230) + index * (mobile ? 44 : 52)}
          width={innerWidth}
          height={mobile ? 38 : 46}
          code={"D" + String(tribute.district).padStart(2, "0") + " · " + String(safePage * pageSize + index + 1).padStart(2, "0")}
          title={tribute.name.toUpperCase()}
          detail={(tribute.selectedForGame ? "RETENU POUR L'ÉDITION" : "EN RÉSERVE") + " · " + tribute.age + " ANS"}
          tone={tribute.selectedForGame ? "burgundy" : index % 2 ? "paper" : "olive"}
          onPress={() => onEditTribute(tribute)}
        />
      )) : (
        <PanemOsPanel
          x={margin}
          y={mobile ? 184 : 236}
          width={innerWidth}
          height={mobile ? 72 : 106}
          title="AUCUN PERSONNAGE DANS CE DISTRICT"
          detail="Créez un nouveau dossier pour enrichir votre édition personnalisée."
        />
      )}

      {!recordsOnly ? (
        <PanemCommandTile
          x={margin}
          y={safeHeight - (mobile ? 112 : 126)}
          width={innerWidth}
          height={mobile ? 42 : 50}
          code="NOUVEAU DOSSIER"
          title={"CRÉER UN TRIBUT POUR LE DISTRICT " + String(district).padStart(2, "0")}
          detail=""
          tone="burgundy"
          onPress={() => onAddCreativeTribute(district)}
        />
      ) : null}
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 62 : 70)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 44 : 52}
        code={pageCount > 1 ? "PAGE" : "ATELIER"}
        title={pageCount > 1 ? "PAGE SUIVANTE " + (safePage + 1) + "/" + pageCount : "RETOUR À L'ATELIER"}
        detail=""
        tone="paper"
        onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onSwitchMode("solo", "creative")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={safeHeight - (mobile ? 62 : 70)}
        width={(innerWidth - 8) / 2}
        height={mobile ? 44 : 52}
        code="ARÈNE"
        title="PRÉPARER L'ÉDITION"
        detail=""
        tone="burgundy"
        onPress={() => onSwitchMode("solo", "creative-arena")}
      />
      <pixiText
        text="PANEM OS · LES FICHES CRÉATIVES SONT CONSERVÉES INDÉPENDAMMENT DU MODE SOLO"
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
