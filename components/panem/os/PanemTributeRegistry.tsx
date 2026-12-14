"use client";

import { useEffect, useMemo, useState } from "react";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";

type PanemTributeRegistryProps = Pick<WorkspaceProps, "game" | "onEditTribute" | "onNavigate"> & {
  width: number;
  height: number;
};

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
  const pageSize = mobile ? 4 : 6;
  const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
  const [page, setPage] = useState(0);
  const safePage = Math.min(page, pageCount - 1);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const visible = records.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const tileGap = mobile ? 8 : 10;
  const columns = mobile ? 1 : 2;
  const tileWidth = (innerWidth - tileGap * (columns - 1)) / columns;
  const tileHeight = mobile ? 58 : 78;
  const listY = mobile ? 164 : 225;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · REGISTRE DES TRIBUTS" : "PANEM OS  /  REGISTRE CENTRAL DES TRIBUTS"}
        x={margin}
        y={16}
        style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(mobile ? 12 : 17, innerWidth * 0.035)), fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.8 }}
      />
      <PanemOsPanel
        x={margin}
        y={mobile ? 64 : 76}
        width={innerWidth}
        height={mobile ? 80 : 112}
        title="DOSSIERS DES TRIBUTS"
        detail={
          records.length + " DOSSIER(S) · " +
          (game.tributes.length) + " AFFECTÉ(S) · " +
          (game.unassignedTributes.length) + " EN RÉSERVE"
        }
      />
      {visible.length ? visible.map((tribute, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = margin + column * (tileWidth + tileGap);
        const y = listY + row * (tileHeight + tileGap);
        return (
          <PanemCommandTile
            key={tribute.id}
            x={x}
            y={y}
            width={tileWidth}
            height={tileHeight}
            code={"D" + String(tribute.district).padStart(2, "0") + " · " + String(safePage * pageSize + index + 1).padStart(2, "0")}
            title={tribute.name.toUpperCase()}
            detail={tribute.age + " ANS · " + (tribute.pronouns || "PRONOMS NON RENSEIGNÉS").toUpperCase()}
            tone={index % 3 === 0 ? "paper" : "olive"}
            onPress={() => onEditTribute(tribute)}
          />
        );
      }) : (
        <>
          <PanemOsPanel
            x={margin}
            y={listY}
            width={innerWidth}
            height={mobile ? 116 : 150}
            title="AUCUN DOSSIER ENREGISTRÉ"
            detail="Le registre est prêt. Sélectionnez un district pour constituer votre premier dossier de tribut."
          />
          <PanemCommandTile
            x={margin}
            y={listY + (mobile ? 126 : 160)}
            width={innerWidth}
            height={52}
            code="NOUVEAU"
            title="OUVRIR L’ADMINISTRATION DES DISTRICTS"
            detail=""
            tone="burgundy"
            onPress={() => onNavigate("tributes")}
          />
        </>
      )}
      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 65 : 75)}
        width={Math.max(120, (innerWidth - tileGap) / 2)}
        height={mobile ? 48 : 54}
        code="PAGE"
        title={pageCount > 1 ? "PAGE PRÉCÉDENTE" : "ADMINISTRER DISTRICTS"}
        detail=""
        tone="paper"
        onPress={() => pageCount > 1 ? setPage((current) => (current <= 0 ? pageCount - 1 : current - 1)) : onNavigate("tributes")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - tileGap) / 2 + tileGap}
        y={safeHeight - (mobile ? 65 : 75)}
        width={(innerWidth - tileGap) / 2}
        height={mobile ? 48 : 54}
        code={pageCount > 1 ? "SUIVANT" : "CRÉER"}
        title={pageCount > 1 ? "PAGE SUIVANTE · " + (safePage + 1) + "/" + pageCount : "NOUVEAU TRIBUT"}
        detail=""
        tone="burgundy"
        onPress={() => pageCount > 1 ? setPage((current) => (current + 1) % pageCount) : onNavigate("tributes")}
      />
      <pixiText
        text="LES DOSSIERS SONT CONSERVÉS DANS LA MÉMOIRE DE PANEM OS"
        x={margin + 2}
        y={safeHeight - 13}
        style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
