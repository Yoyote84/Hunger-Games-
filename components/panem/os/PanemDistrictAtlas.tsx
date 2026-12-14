"use client";

import { useMemo, useState } from "react";
import { DISTRICT_ENCYCLOPEDIA, DISTRICT_GUIDE_SECTIONS, type DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemDistrictAtlasProps = Pick<WorkspaceProps, "selectedDistrict" | "onSelectDistrict" | "onNavigate"> & {
  width: number;
  height: number;
};

export default function PanemDistrictAtlas({
  width, height, selectedDistrict, onSelectDistrict, onNavigate
}: PanemDistrictAtlasProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const [selectedId, setSelectedId] = useState(selectedDistrict || 1);
  const [sectionId, setSectionId] = useState<DistrictGuideSectionId>("identity");
  const entry = DISTRICT_ENCYCLOPEDIA.find((item) => item.district === selectedId) ?? DISTRICT_ENCYCLOPEDIA[0];
  const section = useMemo(() => {
    switch (sectionId) {
      case "territory": return entry.territory;
      case "society": return entry.society;
      case "games": return entry.games;
      case "history": return entry.history;
      case "figures": return entry.figures;
      case "sources": return {
        title: "Sources et fiabilité",
        paragraphs: entry.sources.map((source) => source.label + " · " + source.nature),
        facts: entry.sources.map((source) => source.url),
        reliability: "Distinguer les faits explicitement établis des cartes et détails issus des sources complémentaires."
      };
      default: return {
        title: "Identité du district",
        paragraphs: [entry.summary],
        facts: ["SPÉCIALITÉ · " + entry.specialty, "SECTEUR · DISTRICT " + String(entry.district).padStart(2, "0")]
      };
    }
  }, [entry, sectionId]);
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const changeDistrict = (district: number) => {
    setSelectedId(district);
    onSelectDistrict(district);
    setSectionId("identity");
  };
  const sectionText = [
    ...section.paragraphs,
    ...(section.facts?.length ? ["", ...section.facts.map((fact) => "• " + fact)] : []),
    ...(section.reliability ? ["", "FIABILITÉ · " + section.reliability] : [])
  ].join("\n\n");

  if (mobile) {
    const selectorGap = 5;
    const selectorWidth = (innerWidth - selectorGap * 3) / 4;
    const sectionWidth = (innerWidth - selectorGap * 2) / 3;
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · ATLAS DE PANEM"
          x={margin + 2}
          y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <pixiText
          text="DOUZE DISTRICTS · DOSSIERS DOCUMENTAIRES"
          x={margin + 2}
          y={38}
          style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xc9b98f }}
        />
        {Array.from({ length: 12 }, (_, index) => {
          const district = index + 1;
          return (
            <PanemCommandTile
              key={district}
              x={margin + (index % 4) * (selectorWidth + selectorGap)}
              y={52 + Math.floor(index / 4) * 34}
              width={selectorWidth}
              height={29}
              code={String(district).padStart(2, "0")}
              title={"D" + district}
              detail=""
              tone={selectedId === district ? "burgundy" : index % 2 ? "paper" : "olive"}
              onPress={() => changeDistrict(district)}
            />
          );
        })}
        {DISTRICT_GUIDE_SECTIONS.slice(0, 6).map((item, index) => (
          <PanemCommandTile
            key={item.id}
            x={margin + (index % 3) * (sectionWidth + selectorGap)}
            y={160 + Math.floor(index / 3) * 33}
            width={sectionWidth}
            height={28}
            code={String(index + 1).padStart(2, "0")}
            title={item.label.toUpperCase()}
            detail=""
            tone={sectionId === item.id ? "burgundy" : "paper"}
            onPress={() => setSectionId(item.id)}
          />
        ))}
        <PanemOsPanel
          x={margin}
          y={232}
          width={innerWidth}
          height={Math.max(108, safeHeight - 325)}
          title={entry.title.toUpperCase() + " · " + section.title.toUpperCase()}
          detail={sectionText}
          tone="paper"
        />
        <PanemCommandTile
          x={margin}
          y={safeHeight - 70}
          width={(innerWidth - 6) / 2}
          height={48}
          code="ADMINISTRATION"
          title="CHOISIR CE DISTRICT"
          detail=""
          tone="burgundy"
          onPress={() => { onSelectDistrict(selectedId); onNavigate("tributes"); }}
        />
        <PanemCommandTile
          x={margin + (innerWidth - 6) / 2 + 6}
          y={safeHeight - 70}
          width={(innerWidth - 6) / 2}
          height={48}
          code="REGISTRE"
          title="VOIR LES TRIBUTS"
          detail=""
          tone="olive"
          onPress={() => onNavigate("districts")}
        />
      </pixiContainer>
    );
  }

  const selectorGap = 7;
  const selectorWidth = (innerWidth * 0.38 - selectorGap * 2) / 3;
  const rightX = margin + innerWidth * 0.38 + 12;
  const rightWidth = innerWidth - innerWidth * 0.38 - 12;
  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS  /  ATLAS CENTRAL DES DISTRICTS"
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.8 }}
      />
      <pixiText
        text="DOSSIERS TERRITORIAUX · INDUSTRIES · SOCIÉTÉ · HISTOIRE DES JEUX"
        x={margin + 2}
        y={44}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={margin}
        y={70}
        width={innerWidth * 0.38}
        height={70}
        title="REGISTRE TERRITORIAL"
        detail="Sélectionner un secteur pour ouvrir son dossier documentaire."
      />
      {DISTRICT_ENCYCLOPEDIA.map((item, index) => (
        <PanemCommandTile
          key={item.district}
          x={margin + (index % 3) * (selectorWidth + selectorGap)}
          y={150 + Math.floor(index / 3) * 56}
          width={selectorWidth}
          height={49}
          code={"DISTRICT " + String(item.district).padStart(2, "0")}
          title={item.title.replace(/^District \d+ — /, "").toUpperCase()}
          detail={item.specialty}
          tone={selectedId === item.district ? "burgundy" : index % 2 ? "paper" : "olive"}
          onPress={() => changeDistrict(item.district)}
        />
      ))}
      <PanemOsPanel
        x={rightX}
        y={70}
        width={rightWidth}
        height={74}
        title={entry.title.toUpperCase()}
        detail={entry.specialty + "\n" + entry.summary}
        tone="paper"
      />
      {DISTRICT_GUIDE_SECTIONS.map((item, index) => {
        const widthPer = (rightWidth - selectorGap * 6) / 7;
        return (
          <PanemCommandTile
            key={item.id}
            x={rightX + index * (widthPer + selectorGap)}
            y={156}
            width={widthPer}
            height={40}
            code={String(index + 1).padStart(2, "0")}
            title={item.label.toUpperCase()}
            detail=""
            tone={sectionId === item.id ? "burgundy" : "paper"}
            onPress={() => setSectionId(item.id)}
          />
        );
      })}
      <PanemOsPanel
        x={rightX}
        y={206}
        width={rightWidth}
        height={Math.max(180, safeHeight - 290)}
        title={section.title.toUpperCase()}
        detail={sectionText}
        tone="paper"
      />
      <PanemCommandTile
        x={rightX}
        y={safeHeight - 72}
        width={(rightWidth - 8) / 2}
        height={50}
        code="ADMINISTRATION"
        title="OUVRIR LE DISTRICT"
        detail=""
        tone="burgundy"
        onPress={() => { onSelectDistrict(selectedId); onNavigate("tributes"); }}
      />
      <PanemCommandTile
        x={rightX + (rightWidth - 8) / 2 + 8}
        y={safeHeight - 72}
        width={(rightWidth - 8) / 2}
        height={50}
        code="REGISTRE"
        title="CONSULTER LES TRIBUTS"
        detail=""
        tone="olive"
        onPress={() => onNavigate("districts")}
      />
      <pixiText
        text="PANEM OS · SOURCE DOCUMENTAIRE DU CAPITOLE"
        x={margin + 2}
        y={safeHeight - 17}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
