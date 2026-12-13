"use client";

import type { ReactNode } from "react";
import type { SponsorGiftDefinition } from "@/lib/sponsorship";
import type { Tribute } from "@/lib/model";
import { getSponsorGiftPrice } from "@/lib/sponsorship";

export const SPONSOR_HARDWARE_SLOT_COUNT = 8;
type SponsorHardwareStatusProps = {
  gameActive: boolean;
  mentorDistrict: number | null;
  mentorDistrictDead: boolean;
  creditBalance: number | null;
  totalSpent: number | null;
  nextSponsorFunding: number | null;
};

export function SponsorHardwareStatus({
  gameActive,
  mentorDistrict,
  mentorDistrictDead,
  creditBalance,
  totalSpent,
  nextSponsorFunding
}: SponsorHardwareStatusProps) {
  const formatCredits = (amount: number | null) =>
    amount === null ? "—" : amount.toLocaleString("fr-FR") + " cr";

  return (
    <section className="panem-game-status-strip" aria-label="Comptes des sponsors">
      <article className="panem-game-status-bar">
        <span>NOTRE CRÉDIT</span>
        <strong>{formatCredits(creditBalance)}</strong>
        
      </article>
      <article className="panem-game-status-bar">
        <span>NOS DÉPENSES</span>
        <strong>{formatCredits(totalSpent)}</strong>
        
      </article>
      <article className="panem-game-status-bar">
        <span>PROCHAIN SOUTIEN</span>
        <strong>{!gameActive ? "—" : mentorDistrict === null ? "—" : mentorDistrictDead ? "TERMINÉ" : "+" + formatCredits(nextSponsorFunding)}</strong>
        
      </article>
    </section>
  );
}

function SponsorGiftArtwork({ giftId }: { giftId: string }): ReactNode {
  let drawing: ReactNode;

  switch (giftId) {
    case "water_bottle":
      drawing = <><path d="M42 18h16v10l7 8v38a8 8 0 0 1-8 8H43a8 8 0 0 1-8-8V36l7-8z"/><path d="M42 25h16M37 48h26M39 62h22" fill="none"/><path d="M47 8h6v10h-6z"/></>;
      break;
    case "apple":
      drawing = <><path d="M50 34c-12-12-29 1-24 22 4 17 15 26 24 20 9 6 20-3 24-20 5-21-12-34-24-22z"/><path d="M50 34c-2-9 2-15 8-19" fill="none"/><path d="M56 23c7-9 17-8 20-4-4 9-12 12-20 4z"/></>;
      break;
    case "bread":
    case "district_11_bread":
    case "district_4_bread":
    case "district_3_rolls":
      drawing = <><path d="M18 58c0-20 14-34 32-34s32 14 32 34v12a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8z"/><path d="M35 37l-6 13M51 31l-4 14M67 37l-4 13" fill="none"/><path d="M24 64h52" fill="none"/></>;
      break;
    case "cheese":
    case "goat_cheese":
      drawing = <><path d="M18 68 42 27l41 36-4 15H25z"/><path d="M42 27 47 78" fill="none"/><circle cx="55" cy="50" r="4"/><circle cx="69" cy="63" r="3"/><circle cx="37" cy="62" r="3"/></>;
      break;
    case "grape_juice":
      drawing = <><path d="M39 22h22l-3 45a12 12 0 0 1-24 0z"/><path d="M39 35h20M39 47h20" fill="none"/><circle cx="68" cy="27" r="7"/><circle cx="78" cy="36" r="7"/><circle cx="66" cy="43" r="7"/><circle cx="76" cy="52" r="7"/><path d="M68 19c4-8 10-10 15-8" fill="none"/></>;
      break;
    case "broth":
      drawing = <><path d="M19 54h62l-8 25H27z"/><path d="M24 54c4-17 48-17 52 0" /><path d="M37 34c-7-8 5-11 0-19M53 34c-7-8 5-11 0-19M69 34c-7-8 5-11 0-19" fill="none"/><path d="M31 62h38" fill="none"/></>;
      break;
    case "lamb_stew":
      drawing = <><path d="M17 54h66l-8 26H25z"/><path d="M23 54c7-20 47-20 54 0" /><path d="m37 44 8-10 9 8-5 9zM60 43l9-7 7 9-9 6z"/><path d="M35 28l-5-8M66 27l5-8" fill="none"/></>;
      break;
    case "provision_basket":
      drawing = <><path d="M23 47h54l-5 33H28z"/><path d="M34 47c2-29 30-29 32 0" fill="none"/><path d="M27 58h46M29 69h42" fill="none"/><circle cx="40" cy="40" r="9"/><circle cx="60" cy="36" r="8"/><path d="M39 29l4-7M59 27l4-7" fill="none"/></>;
      break;
    case "red_sauce":
      drawing = <><path d="M39 20h22v10l8 9v35a7 7 0 0 1-7 7H38a7 7 0 0 1-7-7V39l8-9z"/><path d="M39 25h22M34 49h32" fill="none"/><path d="M42 56h16" fill="none"/></>;
      break;
    case "pudding":
      drawing = <><path d="M23 48h54l-7 31H30z"/><path d="M28 48c4-23 40-23 44 0" /><path d="M41 25c1-8 17-8 18 0" fill="none"/><path d="M50 17v-6" fill="none"/></>;
      break;
    case "chocolate":
      drawing = <><rect x="22" y="27" width="56" height="49" rx="5"/><path d="M41 27v49M60 27v49M22 43h56M22 60h56" fill="none"/><path d="M28 33h8v6h-8zM47 33h8v6h-8zM66 33h7v6h-7z" fill="#f1dbad" stroke="none"/></>;
      break;
    case "milk_carafe":
      drawing = <><path d="M38 17h24v10l10 12v35a7 7 0 0 1-7 7H35a7 7 0 0 1-7-7V39l10-12z"/><path d="M38 23h24M33 49h34" fill="none"/><path d="M45 58c0-5 10-5 10 0v12H45z" fill="#f1e7ca"/></>;
      break;
    case "glass_goblet":
      drawing = <><path d="M28 20h44l-5 28c-2 12-32 12-34 0z"/><path d="M50 60v18M36 80h28" fill="none"/><path d="M32 36h36" fill="none"/></>;
      break;
    case "burn_ointment":
    case "fog_ointment":
      drawing = <><path d="M33 29h34v43H33z"/><path d="M30 22h40v9H30zM39 14h22v8H39z"/><path d="M50 39v22M39 50h22" fill="none"/></>;
      break;
    case "sleep_syrup":
      drawing = <><path d="M38 31h24v44H38z"/><path d="M35 22h30v10H35zM43 14h14v8H43z"/><path d="M50 40c-10 10-7 18 0 18s10-8 0-18z"/></>;
      break;
    case "spile":
      drawing = <><path d="M18 48h45v13H18z"/><path d="M60 48h14v-9h9v23h-9v-8" /><path d="M80 65c-8 9-8 15 0 18 8-3 8-9 0-18z"/></>;
      break;
    case "wire_coil":
      drawing = <><ellipse cx="50" cy="50" rx="31" ry="34" fill="none"/><ellipse cx="50" cy="50" rx="23" ry="26" fill="none"/><ellipse cx="50" cy="50" rx="14" ry="18" fill="none"/><path d="M74 25c12-6 17 5 10 13l-9 8" fill="none"/></>;
      break;
    case "matches":
      drawing = <><rect x="23" y="38" width="54" height="39" rx="4"/><path d="M23 49h54M35 38V25M48 38V18M61 38V27" fill="none"/><path d="M31 24l4-5M44 17l4-5M57 26l4-5" fill="none"/><path d="M33 57h34" fill="none"/></>;
      break;
    case "binoculars":
      drawing = <><path d="M28 27h18l7 35-8 11H25l-5-11zM54 27h18l8 35-5 11H55l-8-11z"/><path d="M46 35h8v22h-8zM28 27l-3-9h16l5 9M58 27l5-9h16l-3 9" fill="none"/><circle cx="35" cy="55" r="8" fill="#163f5d"/><circle cx="65" cy="55" r="8" fill="#163f5d"/></>;
      break;
    case "knife":
      drawing = <><path d="M49 15c11 12 19 29 18 43H49z"/><path d="M49 58h18v12H49z"/><path d="M52 70h12v17H52z"/><path d="M55 75v8" fill="none"/></>;
      break;
    case "golden_trident":
      drawing = <><path d="M50 24v63" fill="none" strokeWidth="5"/><path d="M50 24 33 8v27c0 10 9 13 17 3 8 10 17 7 17-3V8z"/><path d="M33 8v20M50 24V8M67 8v20" fill="none"/></>;
      break;
    default:
      drawing = <><path d="M50 11c-8 15-27 21-31 34l6 7h50l6-7C77 32 58 26 50 11z"/><path d="M50 49v24M25 51l25 22 25-22" fill="none"/><rect x="35" y="70" width="30" height="19" rx="2"/><path d="M35 77h30M50 70v19" fill="none"/></>;
  }

  return (
    <svg className="panem-sponsor-artwork" viewBox="0 0 100 100" role="img" aria-label="Illustration du colis sponsor">
      <circle cx="50" cy="50" r="44" fill="#061916" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#5b9b7a" strokeWidth="1.2" strokeDasharray="2 4" />
      <g fill="#b9df9e" stroke="#dcf0bd" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {drawing}
      </g>
    </svg>
  );
}

type SponsorHardwarePreparationRailProps = {
  slots: Array<string | null>;
  activeSlot: number;
  availableGifts: SponsorGiftDefinition[];
  day: number;
  catalogPage: number;
  catalogPageCount: number;
  gameActive: boolean;
  disabled: boolean;
  recipients: Tribute[];
  selectedRecipientId: string;
  selectedGiftName: string | null;
  selectedGiftPrice: number | null;
  canDispatch: boolean;
  onActivateSlot: (slot: number, giftId: string) => void;
  onCatalogPageChange: (page: number) => void;
  onRecipientChange: (tributeId: string) => void;
  onDispatch: () => void;
};

export function SponsorHardwarePreparationRail({
  slots,
  activeSlot,
  availableGifts,
  day,
  catalogPage,
  catalogPageCount,
  gameActive,
  disabled,
  recipients,
  selectedRecipientId,
  selectedGiftName,
  selectedGiftPrice,
  canDispatch,
  onActivateSlot,
  onCatalogPageChange,
  onRecipientChange,
  onDispatch,
}: SponsorHardwarePreparationRailProps) {
  const affordableGifts = [...availableGifts].sort((a, b) =>
    getSponsorGiftPrice(a.id, day) - getSponsorGiftPrice(b.id, day)
  );
  const firstGiftIndex = catalogPage * SPONSOR_HARDWARE_SLOT_COUNT;
  const visibleGifts = affordableGifts.slice(
    firstGiftIndex,
    firstGiftIndex + SPONSOR_HARDWARE_SLOT_COUNT
  );

  const selectedRecipientIndex = recipients.findIndex((tribute) => tribute.id === selectedRecipientId);
  const currentRecipient = selectedRecipientIndex >= 0 ? recipients[selectedRecipientIndex] : null;

  const stepRecipient = (direction: 1 | -1) => {
    if (disabled || recipients.length === 0) return;
    const baseIndex = selectedRecipientIndex >= 0 ? selectedRecipientIndex : direction > 0 ? -1 : 0;
    const nextIndex = (baseIndex + direction + recipients.length) % recipients.length;
    onRecipientChange(recipients[nextIndex].id);
  };

  return (
    <section
      className="panem-sponsor-hardware-rail"
      aria-label="Colis sponsors actuellement finançables"
      data-offer-count={affordableGifts.length}
    >
      <div className="panem-sponsor-hardware-grid">
        {Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, (_, index) => {
          const gift = visibleGifts[index] ?? null;
          const selected = Boolean(gift && activeSlot === index && slots[index] === gift.id);
          const price = gift ? getSponsorGiftPrice(gift.id, day) : null;
          const screenIndex = String(index + 1).padStart(2, "0");

          return (
            <button
              className={
                "panem-sponsor-mini-screen" +
                (selected ? " is-active" : "") +
                (!gift ? " is-empty" : "")
              }
              key={screenIndex}
              type="button"
              aria-pressed={selected}
              aria-label={
                gift
                  ? "Sélectionner " + gift.name + ", " + price?.toLocaleString("fr-FR") + " crédits"
                  : "Écran " + screenIndex + " en veille : aucun colis finançable"
              }
              onClick={() => {
                if (gift) onActivateSlot(index, gift.id);
              }}
              disabled={disabled || !gift}
            >
              <span className="panem-sponsor-mini-monitor">
                <span className="panem-sponsor-mini-screen-glass">
                  <span className="panem-sponsor-mini-screen-index">{screenIndex}</span>
                  {gift ? (
                    <span className="panem-sponsor-mini-screen-art">
                      <SponsorGiftArtwork giftId={gift.id} />
                    </span>
                  ) : (
                    <span className="panem-sponsor-mini-screen-standby">AUCUNE OFFRE</span>
                  )}
                  {gift && (
                    <span className="panem-sponsor-mini-screen-caption">{gift.name}</span>
                  )}
                  <span className="panem-sponsor-mini-screen-glass-reflection" aria-hidden="true" />
                </span>
                <span className="panem-sponsor-mini-screen-front">
                  {gift && (
                    <span className="panem-sponsor-mini-screen-price">
                      {price?.toLocaleString("fr-FR")} CR
                    </span>
                  )}
                  <span className="panem-sponsor-mini-screen-controls" aria-hidden="true">
                    <i className={
                      !gameActive || !gift ? "is-idle" : selected ? "is-selected" : "is-ready"
                    } />
                    <b />
                    <em />
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {catalogPageCount > 1 && (
        <div className="panem-sponsor-catalog-bank" aria-label="Banques de colis finançables">
          <button
            type="button"
            onClick={() => onCatalogPageChange(catalogPage - 1)}
            disabled={disabled || catalogPage <= 0}
            aria-label="Banque de colis précédente"
          >
            ◂
          </button>
          <span>BANQUE {catalogPage + 1} / {catalogPageCount}</span>
          <button
            type="button"
            onClick={() => onCatalogPageChange(catalogPage + 1)}
            disabled={disabled || catalogPage >= catalogPageCount - 1}
            aria-label="Banque de colis suivante"
          >
            ▸
          </button>
        </div>
      )}
      <section className="panem-sponsor-dispatch-controls" aria-label="Commandes de livraison extérieure">
        <div className="panem-sponsor-recipient" role="group" aria-label="Destinataire du colis">
          <span className="panem-sponsor-recipient-label">DESTINATAIRE DU COLIS</span>
          <div className="panem-sponsor-recipient-dial">
            <button
              type="button"
              className="panem-sponsor-recipient-step"
              onClick={() => stepRecipient(-1)}
              disabled={disabled || recipients.length === 0}
              aria-label="Tribut précédent"
            >
              ◂
            </button>
            <button
              type="button"
              className="panem-sponsor-recipient-window"
              onClick={() => stepRecipient(1)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  stepRecipient(-1);
                } else if (event.key === "ArrowRight") {
                  event.preventDefault();
                  stepRecipient(1);
                }
              }}
              disabled={disabled || recipients.length === 0}
              aria-label={
                currentRecipient
                  ? "Destinataire sélectionné : district " + currentRecipient.district + ", " + currentRecipient.name + ". Cliquer pour le tribut suivant."
                  : "Aucun tribut sélectionné. Cliquer pour choisir le premier tribut."
              }
            >
              <span className="panem-sponsor-recipient-index">
                {currentRecipient ? "D" + String(currentRecipient.district).padStart(2, "0") : "--"}
              </span>
              <strong>
                {currentRecipient
                  ? currentRecipient.name
                  : recipients.length === 0
                    ? "AUCUN TRIBUT"
                    : "SÉLECTIONNER"}
              </strong>
              <small>
                {currentRecipient && recipients.length > 1
                  ? selectedRecipientIndex + 1 + " / " + recipients.length
                  : ""}
              </small>
            </button>
            <button
              type="button"
              className="panem-sponsor-recipient-step"
              onClick={() => stepRecipient(1)}
              disabled={disabled || recipients.length === 0}
              aria-label="Tribut suivant"
            >
              ▸
            </button>
          </div>
        </div>
        <div className="panem-sponsor-dispatch-summary">
          <span className="panem-sponsor-dispatch-summary-label">COLIS PRÉPARÉ</span>
          <div className="panem-sponsor-dispatch-screen" role="status" aria-live="polite">
            <strong>{selectedGiftName ?? "AUCUN COLIS"}</strong>
            {selectedGiftPrice !== null && (
              <small>{selectedGiftPrice.toLocaleString("fr-FR") + " CRÉDITS"}</small>
            )}
          </div>
        </div>
        <button
          type="button"
          className="panem-sponsor-dispatch-button"
          onClick={onDispatch}
          disabled={!canDispatch || disabled || recipients.length === 0}
        >
          ENVOYER LE PARACHUTE →
        </button>
      </section>

    </section>
  );
}
