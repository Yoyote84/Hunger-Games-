"use client";

import { useMemo, useState } from "react";
import { getSponsorGiftPrice, SPONSOR_GIFTS } from "@/lib/sponsorship";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemSponsorOfficeProps = Pick<
  WorkspaceProps,
  "game" | "gameMode" | "selectedDistrict" | "mentorDistrict" | "onNavigate"
> & {
  width: number;
  height: number;
  creative?: boolean;
};

export default function PanemSponsorOffice({
  width, height, game, gameMode, selectedDistrict, mentorDistrict, onNavigate, creative = false
}: PanemSponsorOfficeProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const simulation = creative
    ? game.creativeSimulation
    : game.creativeSimulation?.status === "running"
      ? game.creativeSimulation
      : game.simulation;
  const district = mentorDistrict ?? simulation?.mentorDistrict ?? selectedDistrict;
  const districtId = String(district);
  const fund = simulation?.sponsorship.fundsByDistrict[districtId] ?? null;
  const [selectedGiftIndex, setSelectedGiftIndex] = useState(0);
  const [category, setCategory] = useState("TOUT");
  const filteredGifts = useMemo(
    () => SPONSOR_GIFTS.filter((gift) => category === "TOUT" || gift.category.toUpperCase() === category),
    [category]
  );
  const safeIndex = filteredGifts.length ? selectedGiftIndex % filteredGifts.length : 0;
  const gift = filteredGifts[safeIndex] ?? SPONSOR_GIFTS[0];
  const day = simulation?.day ?? 1;
  const price = gift ? getSponsorGiftPrice(gift.id, day) : 0;
  const tributeIds = new Set(
    simulation?.participantTributes.filter((tribute) => tribute.district === district).map((tribute) => tribute.id) ?? []
  );
  const deliveries = (simulation?.sponsorship.deliveries ?? [])
    .filter((delivery) => tributeIds.has(delivery.tributeId))
    .slice(-5)
    .reverse();
  const money = (amount: number) => new Intl.NumberFormat("fr-FR").format(amount) + " crédits";
  const categories = ["TOUT", "EAU", "NOURRITURE", "MÉDECINE", "OUTIL", "ARME", "PROTECTION"];
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;

  const selectGift = (index: number) => {
    setSelectedGiftIndex((current) => {
      const next = index < 0 ? filteredGifts.length - 1 : index >= filteredGifts.length ? 0 : index;
      return next >= 0 ? next : current;
    });
  };

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · BUREAU DES SPONSORS" : "PANEM OS  /  BUREAU CENTRAL DES SPONSORS"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
      />
      <pixiText
        text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "CRÉATIF" : gameMode.toUpperCase())}
        x={margin + 2}
        y={mobile ? 40 : 45}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fill: 0xc9b98f }}
      />

      <PanemOsPanel
        x={margin}
        y={mobile ? 58 : 72}
        width={innerWidth}
        height={mobile ? 74 : 92}
        title="COMPTE DU DISTRICT"
        detail={fund
          ? "SOLDE DISPONIBLE · " + money(fund.balance) + "\nTOTAL REÇU · " + money(fund.totalReceived) + " · DÉPENSÉ · " + money(fund.totalSpent)
          : "Aucun compte de sponsor actif pour ce district ou aucune édition n'a encore été préparée."}
        tone="paper"
      />

      <pixiText
        text="CATALOGUE DES COLIS"
        x={margin + 2}
        y={mobile ? 146 : 180}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fontWeight: "bold", fill: 0xc9b98f }}
      />
      {categories.slice(0, mobile ? 4 : 7).map((entry, index) => {
        const count = mobile ? 4 : 7;
        const gap = 5;
        const widthPer = (innerWidth - gap * (count - 1)) / count;
        return (
          <PanemCommandTile
            key={entry}
            x={margin + index * (widthPer + gap)}
            y={mobile ? 160 : 196}
            width={widthPer}
            height={mobile ? 30 : 38}
            code={String(index + 1).padStart(2, "0")}
            title={entry}
            detail=""
            tone={category === entry ? "burgundy" : index % 2 ? "paper" : "olive"}
            onPress={() => { setCategory(entry); setSelectedGiftIndex(0); }}
          />
        );
      })}

      <PanemOsPanel
        x={margin}
        y={mobile ? 198 : 246}
        width={innerWidth * (mobile ? 1 : 0.62)}
        height={mobile ? 112 : 174}
        title={gift?.name.toUpperCase() ?? "CATALOGUE VIDE"}
        detail={gift
          ? gift.category.toUpperCase() + " · " + money(price) +
            "\n" + gift.description +
            "\nPROVENANCE · " + gift.source
          : "Aucun colis n'est disponible dans cette catégorie."}
      />

      {!mobile ? (
        <PanemOsPanel
          x={margin + innerWidth * 0.62 + 10}
          y={246}
          width={innerWidth * 0.38 - 10}
          height={174}
          title="DERNIÈRES LIVRAISONS"
          detail={deliveries.length
            ? deliveries.map((entry) => "J" + entry.day + " · " + entry.giftName + " · " + entry.mentorName).join("\n")
            : "Aucune livraison enregistrée pour ce district."}
          tone="dark"
        />
      ) : null}

      <PanemCommandTile
        x={margin}
        y={mobile ? 322 : 430}
        width={(innerWidth - 8) / 2}
        height={mobile ? 42 : 52}
        code="CATALOGUE"
        title="COLIS PRÉCÉDENT"
        detail=""
        tone="paper"
        onPress={() => selectGift(safeIndex - 1)}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 8) / 2 + 8}
        y={mobile ? 322 : 430}
        width={(innerWidth - 8) / 2}
        height={mobile ? 42 : 52}
        code="CATALOGUE"
        title="COLIS SUIVANT"
        detail=""
        tone="paper"
        onPress={() => selectGift(safeIndex + 1)}
      />

      {mobile ? (
        <PanemOsPanel
          x={margin}
          y={370}
          width={innerWidth}
          height={Math.max(52, safeHeight - 475)}
          title="DERNIÈRES LIVRAISONS"
          detail={deliveries.length
            ? deliveries.slice(0, 2).map((entry) => "J" + entry.day + " · " + entry.giftName).join("\n")
            : "Aucune livraison enregistrée pour ce district."}
          tone="dark"
        />
      ) : null}

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 62 : 70)}
        width={innerWidth}
        height={mobile ? 44 : 52}
        code="POSTE DU MENTOR"
        title="OUVRIR LA CONSOLE PHYSIQUE DES SPONSORS"
        detail="Le contrôle d'envoi reste lié au rôle et au compte du district."
        tone="burgundy"
        onPress={() => onNavigate("simulation")}
      />
      <pixiText
        text={"PANEM OS · " + (gift ? money(price) : "CATALOGUE") + " · " + SPONSOR_GIFTS.length + " RÉFÉRENCE(S) OFFICIELLE(S)"}
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 9, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
