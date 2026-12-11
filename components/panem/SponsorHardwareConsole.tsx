"use client";

import type { SponsorGiftDefinition } from "@/lib/sponsorship";
import { getSponsorGift, getSponsorGiftPrice } from "@/lib/sponsorship";

type SponsorHardwareStatusProps = {
  mentorDistrict: number | null;
  mentorDistrictDead: boolean;
  creditBalance: number | null;
  totalSpent: number | null;
  nextSponsorFunding: number | null;
};

export function SponsorHardwareStatus({
  mentorDistrict,
  mentorDistrictDead,
  creditBalance,
  totalSpent,
  nextSponsorFunding
}: SponsorHardwareStatusProps) {
  const formatCredits = (amount: number | null) =>
    amount === null ? "—" : amount.toLocaleString("fr-FR") + " crédits";

  return (
    <section className="panem-game-status-strip" aria-label="Comptes des sponsors">
      <article className="panem-game-status-bar">
        <span>NOTRE CRÉDIT</span>
        <strong>{formatCredits(creditBalance)}</strong>
        <small>{mentorDistrict === null ? "MENTOR NON CHOISI" : "DISTRICT " + mentorDistrict}</small>
      </article>
      <article className="panem-game-status-bar">
        <span>NOS DÉPENSES</span>
        <strong>{formatCredits(totalSpent)}</strong>
        <small>COLIS ET PARRAINAGES</small>
      </article>
      <article className="panem-game-status-bar">
        <span>PROCHAIN SOUTIEN</span>
        <strong>{mentorDistrict === null ? "—" : mentorDistrictDead ? "TERMINÉ" : "+" + formatCredits(nextSponsorFunding)}</strong>
        <small>{mentorDistrictDead ? "DISTRICT ÉLIMINÉ" : "AU PROCHAIN JOUR"}</small>
      </article>
    </section>
  );
}

type SponsorHardwarePreparationRailProps = {
  slots: Array<string | null>;
  activeSlot: number;
  availableGifts: SponsorGiftDefinition[];
  day: number;
  disabled: boolean;
  onActivateSlot: (slot: number) => void;
  onChangeSlot: (slot: number, giftId: string | null) => void;
};

export function SponsorHardwarePreparationRail({
  slots,
  activeSlot,
  availableGifts,
  day,
  disabled,
  onActivateSlot,
  onChangeSlot
}: SponsorHardwarePreparationRailProps) {
  return (
    <section className="panem-sponsor-hardware-rail" aria-label="Préparation des six colis sponsors">
      <header className="panem-sponsor-hardware-heading">
        <span>CAPITOLE · SPONSORS</span>
        <strong>PRÉPARATION DES COLIS</strong>
      </header>

      <div className="panem-sponsor-hardware-grid">
        {slots.map((giftId, index) => {
          const gift = giftId ? getSponsorGift(giftId) : undefined;
          const price = gift ? getSponsorGiftPrice(gift.id, day) : 0;
          const affordable = Boolean(gift && availableGifts.some((entry) => entry.id === gift.id));

          return (
            <article className={activeSlot === index ? "panem-sponsor-hardware-slot is-active" : "panem-sponsor-hardware-slot"} key={index}>
              <button
                className="panem-sponsor-mini-screen"
                type="button"
                aria-pressed={activeSlot === index}
                aria-label={"Sélectionner le canal " + (index + 1) + (gift ? " : " + gift.name : " vide")}
                onClick={() => onActivateSlot(index)}
                disabled={disabled}
              >
                <span className="panem-sponsor-mini-screen-index">ÉCRAN {String(index + 1).padStart(2, "0")}</span>
                <strong>{gift?.name ?? "CANAL LIBRE"}</strong>
                <small>{gift ? price.toLocaleString("fr-FR") + " CRÉDITS" : "AUCUN COLIS PRÉPARÉ"}</small>
                <i className={gift ? affordable ? "is-ready" : "is-unfunded" : ""} aria-hidden="true" />
              </button>

              <label className="panem-sponsor-slot-select">
                <span>COLIS</span>
                <select
                  aria-label={"Préparer le colis de l'écran " + (index + 1)}
                  value={giftId ?? ""}
                  disabled={disabled}
                  onFocus={() => onActivateSlot(index)}
                  onChange={(event) => onChangeSlot(index, event.target.value || null)}
                >
                  <option value="">ÉCRAN VIDE</option>
                  {availableGifts.map((availableGift) => (
                    <option value={availableGift.id} key={availableGift.id}>
                      {availableGift.name} · {getSponsorGiftPrice(availableGift.id, day).toLocaleString("fr-FR")}
                    </option>
                  ))}
                  {gift && !affordable && (
                    <option value={gift.id} disabled>
                      {gift.name} · FONDS INSUFFISANTS
                    </option>
                  )}
                </select>
              </label>
            </article>
          );
        })}
      </div>

      <p className="panem-sponsor-hardware-instruction">
        Sélectionne un écran, prépare son colis, puis touche un tribut sur le moniteur pour l'envoyer.
      </p>
    </section>
  );
}
