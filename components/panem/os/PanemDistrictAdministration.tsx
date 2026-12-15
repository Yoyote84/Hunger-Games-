"use client";

import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";
import { DISTRICT_PROFILES } from "@/lib/districts";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";

type PanemDistrictAdministrationProps = Pick<
  WorkspaceProps,
  "game" | "selectedDistrict" | "onSelectDistrict" | "onCreateTribute"
> & {
  width: number;
  height: number;
};

export default function PanemDistrictAdministration({
  width, height, game, selectedDistrict, onSelectDistrict, onCreateTribute
}: PanemDistrictAdministrationProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const countFor = (district: number) => (
    game.tributes.filter((tribute) => tribute.district === district).length +
    game.unassignedTributes.filter((tribute) => tribute.district === district).length
  );
  const activateDistrict = (district: number) => {
    onSelectDistrict(district);
    onCreateTribute(district);
  };

  if (mobile) {
    const margin = 12;
    const gap = 7;
    const innerWidth = safeWidth - margin * 2;
    const tileWidth = (innerWidth - gap) / 2;
    const top = 88;
    const tileHeight = safeHeight < 560 ? 43 : 50;
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · ADMINISTRATION DES DISTRICTS"
          x={margin + 2}
          y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(8, Math.min(12, innerWidth * 0.032)), fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={margin}
          y={top - 12}
          width={innerWidth}
          height={62}
          title="CHOISIR UN DISTRICT"
          detail="Sélectionner un secteur ouvre la création d'un dossier de tribut."
        />
        {DISTRICT_PROFILES.map((profile, index) => {
          const column = index % 2;
          const row = Math.floor(index / 2);
          const x = margin + column * (tileWidth + gap);
          const y = top + 58 + row * (tileHeight + gap);
          return (
            <PanemCommandTile
              key={profile.district}
              x={x}
              y={y}
              width={tileWidth}
              height={tileHeight}
              code={String(profile.district).padStart(2, "0")}
              title={profile.signal}
              detail={countFor(profile.district) + " DOSSIER(S)"}
              tone={selectedDistrict === profile.district ? "burgundy" : (index % 2 ? "olive" : "paper")}
              onPress={() => activateDistrict(profile.district)}
            />
          );
        })}
        <pixiText
          text="12 DISTRICTS · REGISTRE CENTRAL DE PANEM"
          x={margin + 2}
          y={safeHeight - 15}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xc9b98f }}
        />
      </pixiContainer>
    );
  }

  const margin = 24;
  const contentWidth = safeWidth - margin * 2;
  const gap = 10;
  const tileWidth = (contentWidth - gap * 3) / 4;
  const tileHeight = 75;
  const tileY = 192;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS  /  ADMINISTRATION DES DISTRICTS"
        x={margin}
        y={18}
        style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 1.2 }}
      />
      <pixiText
        text="REGISTRE TERRITORIAL · SÉLECTION ET CONSTITUTION DES DOSSIERS"
        x={margin}
        y={43}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={margin}
        y={76}
        width={contentWidth}
        height={94}
        title="LES DOUZE DISTRICTS"
        detail="Choisissez le secteur auquel rattacher un nouveau dossier de tribut. Les registres déjà constitués restent conservés."
      />
      {DISTRICT_PROFILES.map((profile, index) => {
        const column = index % 4;
        const row = Math.floor(index / 4);
        return (
          <PanemCommandTile
            key={profile.district}
            x={margin + column * (tileWidth + gap)}
            y={tileY + row * (tileHeight + 10)}
            width={tileWidth}
            height={tileHeight}
            code={"DISTRICT " + String(profile.district).padStart(2, "0")}
            title={profile.industry.toUpperCase()}
            detail={countFor(profile.district) + " DOSSIER(S) · " + profile.signal}
            tone={selectedDistrict === profile.district ? "burgundy" : (row % 2 === 0 ? "olive" : "paper")}
            onPress={() => activateDistrict(profile.district)}
          />
        );
      })}
      <pixiText
        text="PANEM OS · LE REGISTRE TERRITORIAL EST UN SERVICE CENTRAL DES JEUX"
        x={margin + 2}
        y={safeHeight - 17}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
