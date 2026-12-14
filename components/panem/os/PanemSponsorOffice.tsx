"use client";

import { useMemo, useState } from "react";
import { getSponsorGiftPrice, SPONSOR_GIFTS } from "@/lib/sponsorship";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import type { SponsorOfficeControl } from "./types";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemSponsorOfficeProps = Pick<
  WorkspaceProps,
  "game" | "gameMode" | "selectedDistrict" | "mentorDistrict" | "onNavigate"
> & {
  width: number;
  height: number;
  sponsorOffice: SponsorOfficeControl;
  creative?: boolean;
};

export default function PanemSponsorOffice({
  width, height, game, gameMode, selectedDistrict, mentorDistrict, onNavigate,
  sponsorOffice, creative = false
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
  const selectedGift = SPONSOR_GIFTS.find((entry) => entry.id === sponsorOffice.selectedGiftId) ?? null;
  const giftIsAvailable = Boolean(gift && sponsorOffice.availableGiftIds.includes(gift.id));
  const day = sponsorOffice.day;
  const price = gift ? getSponsorGiftPrice(gift.id, day) : 0;
  const deliveries = (simulation?.sponsorship.deliveries ?? [])
    .filter((delivery) => sponsorOffice.recipients.some((tribute) => tribute.id === delivery.tributeId))
    .slice(-5)
    .reverse();
  const money = (amount: number) => new Intl.NumberFormat("fr-FR").format(amount) + " crédits";
  const categories = ["TOUT", "EAU", "NOURRITURE", "MÉDECINE", "OUTIL", "ARME", "PROTECTION"];
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const recipients = sponsorOffice.recipients;
  const recipientIndex = Math.max(0, recipients.findIndex((entry) => entry.id === sponsorOffice.selectedRecipientId));
  const selectedRecipient = recipients[recipientIndex] ?? null;
  const liveStatus = sponsorOffice.disabled
    ? "TRANSMISSION VERROUILLÉE · VÉRIFIER LE DISTRICT ET LES DROITS DU MENTOR"
    : sponsorOffice.canDispatch
      ? "COLIS PRÊT · DESTINATAIRE CONFIRMÉ"
      : "SÉLECTIONNER UN COLIS DISPONIBLE ET UN DESTINATAIRE";

  const browseGift = (index: number) => {
    if (!filteredGifts.length) return;
    const next = index < 0
      ? filteredGifts.length - 1
      : index >= filteredGifts.length
        ? 0
        : index;
    setSelectedGiftIndex(next);
  };
  const setRecipient = (index: number) => {
    if (!recipients.length) return;
    const next = (index + recipients.length) % recipients.length;
    sponsorOffice.onSelectRecipient(recipients[next].id);
  };

  const selectGift = () => {
    if (!gift || sponsorOffice.disabled || !giftIsAvailable) return;
    sponsorOffice.onSelectGift(gift.id);
  };

  if (mobile) {
    const categoryGap = 5;
    const categoryWidth = (innerWidth - categoryGap * 3) / 4;
    const categoryTop = 154;
    const categoryHeight = 28;
    const giftTop = 224;
    const deliveriesText = deliveries.length
      ? deliveries.slice(0, 2).map((entry) => "J" + entry.day + " · " + entry.giftName).join("\n")
      : "Aucune livraison enregistrée pour votre district.";

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · BUREAU DES SPONSORS"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <pixiText
          text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "CRÉATIF" : gameMode.toUpperCase()) + " · JOUR " + day}
          x={margin + 2}
          y={40}
          style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xc9b98f }}
        />
        <PanemOsPanel
          x={margin}
          y={58}
          width={innerWidth}
          height={78}
          title="COMPTE DU DISTRICT"
          detail={fund
            ? "SOLDE · " + money(sponsorOffice.balance ?? fund.balance) + "\nREÇU · " + money(fund.totalReceived) + " · DÉPENSÉ · " + money(fund.totalSpent)
            : sponsorOffice.balance !== null
              ? "SOLDE PARTAGÉ · " + money(sponsorOffice.balance)
              : "Aucun compte sponsor actif pour ce district."}
          tone="paper"
        />
        <pixiText
          text="CATÉGORIES DU CATALOGUE"
          x={margin + 2}
          y={145}
          style={{ fontFamily: "Courier New", fontSize: 8, fontWeight: "bold", fill: 0xc9b98f }}
        />
        {categories.map((entry, index) => {
          const row = Math.floor(index / 4);
          const column = index % 4;
          return (
            <PanemCommandTile
              key={entry}
              x={margin + column * (categoryWidth + categoryGap)}
              y={categoryTop + row * (categoryHeight + 5)}
              width={categoryWidth}
              height={categoryHeight}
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
          y={giftTop}
          width={innerWidth}
          height={86}
          title={gift?.name.toUpperCase() ?? "CATALOGUE VIDE"}
          detail={gift
            ? gift.category.toUpperCase() + " · " + money(price) + " · " + (giftIsAvailable ? "DISPONIBLE" : "NON FINANCÉ") + "\n" + gift.description
            : "Aucun colis dans cette catégorie."}
          tone="paper"
        />
        <PanemCommandTile
          x={margin}
          y={316}
          width={innerWidth}
          height={34}
          code="SÉLECTION"
          title={selectedGift?.id === gift?.id ? "COLIS DÉJÀ PRÉPARÉ" : "PRÉPARER CE COLIS"}
          detail=""
          tone={giftIsAvailable ? "burgundy" : "olive"}
          onPress={selectGift}
        />
        <PanemOsPanel
          x={margin}
          y={358}
          width={innerWidth}
          height={54}
          title={selectedRecipient ? "DESTINATAIRE · " + selectedRecipient.name.toUpperCase() : "AUCUN DESTINATAIRE ÉLIGIBLE"}
          detail={selectedRecipient
            ? "DISTRICT " + String(selectedRecipient.district).padStart(2, "0") + " · " + recipients.length + " TRIBUT(S) ÉLIGIBLE(S)"
            : "Le mentor doit disposer d'un tribut vivant dans le district."}
        />
        <PanemCommandTile
          x={margin}
          y={418}
          width={(innerWidth - 6) / 2}
          height={34}
          code="DESTINATAIRE"
          title="PRÉCÉDENT"
          detail=""
          tone="paper"
          onPress={() => setRecipient(recipientIndex - 1)}
        />
        <PanemCommandTile
          x={margin + (innerWidth - 6) / 2 + 6}
          y={418}
          width={(innerWidth - 6) / 2}
          height={34}
          code="DESTINATAIRE"
          title="SUIVANT"
          detail=""
          tone="paper"
          onPress={() => setRecipient(recipientIndex + 1)}
        />
        <PanemOsPanel
          x={margin}
          y={458}
          width={innerWidth}
          height={Math.max(46, safeHeight - 536)}
          title="HISTORIQUE DES LIVRAISONS"
          detail={deliveriesText}
          tone="dark"
        />
        <PanemCommandTile
          x={margin}
          y={safeHeight - 68}
          width={innerWidth}
          height={46}
          code="TRANSMISSION"
          title={sponsorOffice.canDispatch ? "ENVOYER LE PARACHUTE ARGENTÉ" : "ENVOI NON DISPONIBLE"}
          detail=""
          tone="burgundy"
          onPress={() => { if (sponsorOffice.canDispatch) sponsorOffice.onDispatch(); }}
        />
        <pixiText
          text={liveStatus}
          x={margin + 2}
          y={safeHeight - 14}
          style={{ fontFamily: "Courier New", fontSize: 6, fill: 0xc9b98f }}
        />
      </pixiContainer>
    );
  }

  const gap = 8;
  const leftWidth = innerWidth * 0.62;
  const rightX = margin + leftWidth + 10;
  const rightWidth = innerWidth - leftWidth - 10;
  const categoryWidth = (innerWidth - gap * 6) / 7;
  const selectedDeliveryText = deliveries.length
    ? deliveries.map((entry) => "J" + entry.day + " · " + entry.giftName + " · " + entry.mentorName).join("\n")
    : "Aucune livraison enregistrée pour ce district.";
  const selectedGiftText = gift
    ? gift.category.toUpperCase() + " · " + money(price) + " · " + (giftIsAvailable ? "DISPONIBLE" : "NON FINANCÉ") +
      "\n" + gift.description +
      "\nPROVENANCE · " + gift.source
    : "Aucun colis n'est disponible dans cette catégorie.";

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS  /  BUREAU CENTRAL DES SPONSORS"
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.8 }}
      />
      <pixiText
        text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "CRÉATIF" : gameMode.toUpperCase()) + " · JOUR " + day}
        x={margin + 2}
        y={44}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={margin}
        y={72}
        width={innerWidth}
        height={88}
        title="COMPTE DU DISTRICT"
        detail={fund
          ? "SOLDE · " + money(sponsorOffice.balance ?? fund.balance) + " · TOTAL REÇU · " + money(fund.totalReceived) + " · DÉPENSÉ · " + money(fund.totalSpent)
          : sponsorOffice.balance !== null
            ? "SOLDE PARTAGÉ · " + money(sponsorOffice.balance)
            : "Aucun compte de sponsor actif pour ce district ou aucune édition n'a encore été préparée."}
        tone="paper"
      />
      <pixiText
        text="CATALOGUE DES COLIS"
        x={margin + 2}
        y={170}
        style={{ fontFamily: "Courier New", fontSize: 10, fontWeight: "bold", fill: 0xc9b98f }}
      />
      {categories.map((entry, index) => (
        <PanemCommandTile
          key={entry}
          x={margin + index * (categoryWidth + gap)}
          y={186}
          width={categoryWidth}
          height={38}
          code={String(index + 1).padStart(2, "0")}
          title={entry}
          detail=""
          tone={category === entry ? "burgundy" : index % 2 ? "paper" : "olive"}
          onPress={() => { setCategory(entry); setSelectedGiftIndex(0); }}
        />
      ))}
      <PanemOsPanel
        x={margin}
        y={238}
        width={leftWidth}
        height={164}
        title={gift?.name.toUpperCase() ?? "CATALOGUE VIDE"}
        detail={selectedGiftText}
      />
      <PanemCommandTile
        x={margin}
        y={410}
        width={leftWidth}
        height={44}
        code="SÉLECTION"
        title={selectedGift?.id === gift?.id ? "COLIS DÉJÀ PRÉPARÉ" : "PRÉPARER CE COLIS"}
        detail=""
        tone={giftIsAvailable ? "burgundy" : "olive"}
        onPress={selectGift}
      />
      <PanemOsPanel
        x={rightX}
        y={238}
        width={rightWidth}
        height={164}
        title="DERNIÈRES LIVRAISONS"
        detail={selectedDeliveryText}
        tone="dark"
      />
      <PanemOsPanel
        x={margin}
        y={464}
        width={leftWidth}
        height={58}
        title={selectedRecipient ? "DESTINATAIRE · " + selectedRecipient.name.toUpperCase() : "AUCUN DESTINATAIRE ÉLIGIBLE"}
        detail={selectedRecipient
          ? "DISTRICT " + String(selectedRecipient.district).padStart(2, "0") + " · " + recipients.length + " TRIBUT(S) ÉLIGIBLE(S)"
          : "Le mentor doit disposer d'un tribut vivant dans le district."}
      />
      <PanemCommandTile
        x={margin}
        y={528}
        width={leftWidth / 2 - 4}
        height={40}
        code="DESTINATAIRE"
        title="PRÉCÉDENT"
        detail=""
        tone="paper"
        onPress={() => setRecipient(recipientIndex - 1)}
      />
      <PanemCommandTile
        x={margin + leftWidth / 2 + 4}
        y={528}
        width={leftWidth / 2 - 4}
        height={40}
        code="DESTINATAIRE"
        title="SUIVANT"
        detail=""
        tone="paper"
        onPress={() => setRecipient(recipientIndex + 1)}
      />
      <PanemCommandTile
        x={rightX}
        y={464}
        width={rightWidth}
        height={104}
        code="TRANSMISSION"
        title={sponsorOffice.canDispatch ? "ENVOYER LE PARACHUTE ARGENTÉ" : "ENVOI NON DISPONIBLE"}
        detail={liveStatus}
        tone="burgundy"
        onPress={() => { if (sponsorOffice.canDispatch) sponsorOffice.onDispatch(); }}
      />
      <pixiText
        text={"PANEM OS · CATALOGUE OFFICIEL · " + SPONSOR_GIFTS.length + " RÉFÉRENCE(S) · " + liveStatus}
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
