"use client";

import { useMemo, useState } from "react";
import { getSponsorGiftPrice, SPONSOR_GIFTS } from "@/lib/sponsorship";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import type { SponsorOfficeControl } from "./types";
import { PanemCommandTile, PanemFileRow, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemSponsorOfficeProps = Pick<
  WorkspaceProps,
  "game" | "gameMode" | "selectedDistrict" | "mentorDistrict" | "onNavigate"
> & {
  width: number;
  height: number;
  sponsorOffice: SponsorOfficeControl;
  creative?: boolean;
};

/** Bureau de transfert : compte, catalogue de colis, destinataire et journal de livraison. */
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
  const preparedGiftLabel = selectedGift?.id === gift?.id ? " · DÉJÀ PRÉPARÉ" : "";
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
    const compact = safeHeight < 540;
    const accountY = compact ? 54 : 58;
    const accountHeight = compact ? 54 : 76;
    const categoryTop = compact ? 116 : 145;
    const categoryHeight = compact ? 20 : 28;
    const categoryGap = compact ? 4 : 5;
    const categoryWidth = (innerWidth - categoryGap * 3) / 4;
    const giftTop = categoryTop + 2 * (categoryHeight + 4) + 6;
    const giftRows = Math.max(1, Math.min(compact ? 1 : 3, Math.floor((safeHeight - (compact ? 360 : 470)) / (compact ? 34 : 38))));
    const giftPageSize = compact ? 1 : 3;
    const giftStart = Math.floor(safeIndex / giftPageSize) * giftPageSize;
    const visibleGifts = filteredGifts.slice(giftStart, giftStart + Math.min(giftRows, giftPageSize));
    const giftRowHeight = compact ? 28 : 34;
    const detailY = giftTop + visibleGifts.length * (giftRowHeight + 4) + 6;
    const detailHeight = compact ? 52 : Math.max(56, Math.min(86, safeHeight * 0.095));
    const recipientY = detailY + detailHeight + 6;
    const recipientHeight = compact ? 36 : 50;
    const recipientControlsY = recipientY + recipientHeight + 4;
    const recipientControlsHeight = compact ? 24 : 32;
    const dispatchY = safeHeight - (compact ? 48 : 68);
    const historyY = recipientControlsY + recipientControlsHeight + 5;
    const historyHeight = Math.max(0, dispatchY - historyY - 6);
    const selectedDeliveryText = deliveries.length
      ? deliveries.slice(0, 3).map((entry) => "J" + entry.day + " · " + entry.giftName).join("\n")
      : "Aucune livraison enregistrée pour ce district.";

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "sponsor")} />
        <pixiText text="PANEM OS · BUREAU DES SPONSORS" x={margin + 2} y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xffe6aa }} />
        <pixiText text={"DISTRICT " + String(district).padStart(2, "0") + " · " + gameMode.toUpperCase() + " · JOUR " + day}
          x={margin + 2} y={38} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xffc857 }} />
        <PanemOsPanel
          x={margin} y={accountY} width={innerWidth} height={accountHeight}
          title="COMPTE DU DISTRICT"
          detail={fund
            ? "SOLDE · " + money(sponsorOffice.balance ?? fund.balance) + "\nREÇU · " + money(fund.totalReceived) + " · DÉPENSÉ · " + money(fund.totalSpent)
            : sponsorOffice.balance !== null
              ? "SOLDE PARTAGÉ · " + money(sponsorOffice.balance)
              : "Aucun compte sponsor actif pour ce district."}
          tone="amber"
        />
        <pixiText text="CATÉGORIES DU CATALOGUE" x={margin + 2} y={categoryTop - 10}
          style={{ fontFamily: "Courier New", fontSize: 7, fontWeight: "bold", fill: 0xffd878 }} />
        {categories.map((entry, index) => {
          const row = Math.floor(index / 4);
          const column = index % 4;
          return (
            <PanemCommandTile
              key={entry}
              x={margin + column * (categoryWidth + categoryGap)}
              y={categoryTop + row * (categoryHeight + 4)}
              width={categoryWidth}
              height={categoryHeight}
              code={String(index + 1).padStart(2, "0")}
              title={entry}
              detail=""
              tone={category === entry ? "amber" : "cyan"}
              onPress={() => { setCategory(entry); setSelectedGiftIndex(0); }}
            />
          );
        })}
        <pixiText text="INDEX DES COLIS" x={margin + 2} y={giftTop - 12}
          style={{ fontFamily: "Courier New", fontSize: 7, fontWeight: "bold", fill: 0xffd878 }} />
        {visibleGifts.map((entry, index) => {
          const absoluteIndex = giftStart + index;
          return (
            <PanemFileRow
              key={entry.id}
              profile="sponsor"
              x={margin}
              y={giftTop + index * (giftRowHeight + 4)}
              width={innerWidth}
              height={giftRowHeight}
              code={entry.category.toUpperCase()}
              name={entry.name}
              metadata={money(getSponsorGiftPrice(entry.id, day)) + " · " + (sponsorOffice.availableGiftIds.includes(entry.id) ? "FINANCÉ" : "NON FINANCÉ")}
              selected={absoluteIndex === safeIndex}
              onPress={() => browseGift(absoluteIndex)}
            />
          );
        })}
        {filteredGifts.length > giftPageSize ? (
          <PanemCommandTile
            x={margin + innerWidth - 66}
            y={giftTop - 17}
            width={64}
            height={17}
            code="INDEX"
            title={String(safeIndex + 1) + "/" + filteredGifts.length}
            detail=""
            tone="amber"
            onPress={() => browseGift(safeIndex + giftPageSize)}
          />
        ) : null}
        <PanemOsPanel
          x={margin} y={detailY} width={innerWidth} height={detailHeight}
          title={gift?.name.toUpperCase() ?? "CATALOGUE VIDE"}
          detail={gift
            ? gift.category.toUpperCase() + " · " + money(price) + " · " + (giftIsAvailable ? "DISPONIBLE" : "NON FINANCÉ") + preparedGiftLabel + "\n" + gift.description
            : "Aucun colis dans cette catégorie."}
          tone="amber"
        />
        <PanemOsPanel
          x={margin} y={recipientY} width={innerWidth} height={recipientHeight}
          title={selectedRecipient ? "DESTINATAIRE · " + selectedRecipient.name.toUpperCase() : "AUCUN DESTINATAIRE ÉLIGIBLE"}
          detail={selectedRecipient
            ? "DISTRICT " + String(selectedRecipient.district).padStart(2, "0") + " · " + recipients.length + " TRIBUT(S) ÉLIGIBLE(S)"
            : "Le mentor doit disposer d'un tribut vivant dans le district."}
          tone="amber"
        />
        {recipients.length ? (
          <>
            <PanemCommandTile
              x={margin} y={recipientControlsY} width={(innerWidth - 4) / 2} height={recipientControlsHeight}
              code="DESTINATAIRE" title="PRÉCÉDENT" detail="" tone="amber"
              onPress={() => setRecipient(recipientIndex - 1)}
            />
            <PanemCommandTile
              x={margin + (innerWidth - 4) / 2 + 4} y={recipientControlsY} width={(innerWidth - 4) / 2} height={recipientControlsHeight}
              code="DESTINATAIRE" title="SUIVANT" detail="" tone="amber"
              onPress={() => setRecipient(recipientIndex + 1)}
            />
          </>
        ) : null}
        {historyHeight >= 38 ? (
          <PanemOsPanel
            x={margin} y={historyY} width={innerWidth} height={historyHeight}
            title="JOURNAL DES LIVRAISONS"
            detail={selectedDeliveryText}
            tone="amber"
          />
        ) : null}
        <PanemCommandTile
          x={margin} y={dispatchY} width={innerWidth} height={compact ? 34 : 46}
          code="TRANSMISSION"
          title={sponsorOffice.canDispatch ? "ENVOYER LE PARACHUTE ARGENTÉ" : "ENVOI NON DISPONIBLE"}
          detail="" tone="burgundy"
          onPress={() => { if (sponsorOffice.canDispatch) sponsorOffice.onDispatch(); }}
        />
        <pixiText text={liveStatus} x={margin + 2} y={safeHeight - 8}
          style={{ fontFamily: "Courier New", fontSize: 6, fill: 0xd7b66f }} />
      </pixiContainer>
    );
  }

  const top = 70;
  const leftWidth = innerWidth * 0.54;
  const rightX = margin + leftWidth + 10;
  const rightWidth = innerWidth - leftWidth - 10;
  const categoryGap = 8;
  const categoryWidth = (innerWidth - categoryGap * 6) / 7;
  const visibleGiftLimit = Math.max(1, Math.min(5, Math.floor((safeHeight - 430) / 42)));
  const giftStart = Math.floor(safeIndex / visibleGiftLimit) * visibleGiftLimit;
  const visibleGifts = filteredGifts.slice(giftStart, giftStart + visibleGiftLimit);
  const catalogTop = 210;
  const giftRowHeight = Math.min(40, Math.max(32, (safeHeight - 430) / Math.max(1, visibleGifts.length) - 3));
  const recipientY = catalogTop + visibleGifts.length * (giftRowHeight + 4) + 8;
  const recipientControlsY = recipientY + 54;
  const dispatchY = safeHeight - 76;
  const selectedDeliveryText = deliveries.length
    ? deliveries.map((entry) => "J" + entry.day + " · " + entry.giftName + " · " + entry.mentorName).join("\n")
    : "Aucune livraison enregistrée pour ce district.";

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "sponsor")} />
      <pixiText text="PANEM OS  /  BUREAU CENTRAL DES SPONSORS" x={margin + 2} y={16}
        style={{ fontFamily: "Courier New", fontSize: 18, fontWeight: "bold", fill: 0xffe6aa, letterSpacing: 1 }} />
      <pixiText text={"DISTRICT " + String(district).padStart(2, "0") + " · " + gameMode.toUpperCase() + " · JOUR " + day}
        x={margin + 2} y={43} style={{ fontFamily: "Courier New", fontSize: 9, fill: 0xffc857 }} />
      <PanemOsPanel
        x={margin} y={top} width={innerWidth} height={78}
        title="COMPTE ET DISPONIBILITÉ DU DISTRICT"
        detail={fund
          ? "SOLDE · " + money(sponsorOffice.balance ?? fund.balance) + " · TOTAL REÇU · " + money(fund.totalReceived) + " · TOTAL DÉPENSÉ · " + money(fund.totalSpent)
          : sponsorOffice.balance !== null
            ? "SOLDE PARTAGÉ · " + money(sponsorOffice.balance)
            : "Aucun compte sponsor actif pour ce district ou aucune édition n'a encore été préparée."}
        tone="amber"
      />
      <pixiText text="FILTRES DU CATALOGUE" x={margin + 2} y={161}
        style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: "bold", fill: 0xffd878 }} />
      {categories.map((entry, index) => (
        <PanemCommandTile
          key={entry}
          x={margin + index * (categoryWidth + categoryGap)}
          y={174}
          width={categoryWidth}
          height={30}
          code={String(index + 1).padStart(2, "0")}
          title={entry}
          detail=""
          tone={category === entry ? "amber" : "cyan"}
          onPress={() => { setCategory(entry); setSelectedGiftIndex(0); }}
        />
      ))}
      <pixiText text="INDEX DES COLIS" x={margin + 2} y={catalogTop - 13}
        style={{ fontFamily: "Courier New", fontSize: 9, fontWeight: "bold", fill: 0xffd878 }} />
      {visibleGifts.map((entry, index) => {
        const absoluteIndex = giftStart + index;
        return (
          <PanemFileRow
            key={entry.id}
            profile="sponsor"
            x={margin}
            y={catalogTop + index * (giftRowHeight + 4)}
            width={leftWidth}
            height={giftRowHeight}
            code={entry.category.toUpperCase()}
            name={entry.name}
            metadata={money(getSponsorGiftPrice(entry.id, day)) + " · " + (sponsorOffice.availableGiftIds.includes(entry.id) ? "FINANCÉ" : "NON FINANCÉ")}
            selected={absoluteIndex === safeIndex}
            onPress={() => browseGift(absoluteIndex)}
          />
        );
      })}
      <PanemOsPanel
        x={rightX} y={catalogTop} width={rightWidth} height={150}
        title={gift?.name.toUpperCase() ?? "CATALOGUE VIDE"}
        detail={gift
          ? gift.category.toUpperCase() + " · " + money(price) + " · " + (giftIsAvailable ? "DISPONIBLE" : "NON FINANCÉ") + preparedGiftLabel +
            "\n" + gift.description + "\nPROVENANCE · " + gift.source
          : "Aucun colis dans cette catégorie."}
        tone="amber"
      />
      <PanemCommandTile
        x={rightX} y={catalogTop + 158} width={rightWidth} height={40}
        code="SÉLECTION"
        title={selectedGift?.id === gift?.id ? "COLIS DÉJÀ PRÉPARÉ" : "PRÉPARER CE COLIS"}
        detail="" tone={giftIsAvailable ? "burgundy" : "olive"} onPress={selectGift}
      />
      <PanemOsPanel
        x={rightX} y={catalogTop + 208} width={rightWidth} height={Math.max(76, dispatchY - catalogTop - 224)}
        title="JOURNAL DES LIVRAISONS"
        detail={selectedDeliveryText}
        tone="amber"
      />
      <PanemOsPanel
        x={margin} y={recipientY} width={leftWidth} height={48}
        title={selectedRecipient ? "DESTINATAIRE · " + selectedRecipient.name.toUpperCase() : "AUCUN DESTINATAIRE ÉLIGIBLE"}
        detail={selectedRecipient
          ? "DISTRICT " + String(selectedRecipient.district).padStart(2, "0") + " · " + recipients.length + " TRIBUT(S) ÉLIGIBLE(S)"
          : "Le mentor doit disposer d'un tribut vivant dans le district."}
      />
      {recipients.length ? (
        <>
          <PanemCommandTile
            x={margin} y={recipientControlsY} width={(leftWidth - 8) / 2} height={34}
            code="DESTINATAIRE" title="PRÉCÉDENT" detail="" tone="amber"
            onPress={() => setRecipient(recipientIndex - 1)}
          />
          <PanemCommandTile
            x={margin + (leftWidth - 8) / 2 + 8} y={recipientControlsY} width={(leftWidth - 8) / 2} height={34}
            code="DESTINATAIRE" title="SUIVANT" detail="" tone="amber"
            onPress={() => setRecipient(recipientIndex + 1)}
          />
        </>
      ) : null}
      <PanemCommandTile
        x={rightX} y={dispatchY} width={rightWidth} height={54}
        code="TRANSMISSION"
        title={sponsorOffice.canDispatch ? "ENVOYER LE PARACHUTE ARGENTÉ" : "ENVOI NON DISPONIBLE"}
        detail={liveStatus}
        tone="burgundy"
        onPress={() => { if (sponsorOffice.canDispatch) sponsorOffice.onDispatch(); }}
      />
      <pixiText text={"PANEM OS · " + SPONSOR_GIFTS.length + " RÉFÉRENCE(S) · " + liveStatus}
        x={margin + 2} y={safeHeight - 8} style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xd7b66f }} />
    </pixiContainer>
  );
}
