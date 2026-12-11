"use client";

import type { ReactNode } from "react";
import type { SponsorGiftDefinition } from "@/lib/sponsorship";
import { SPONSOR_GIFTS, getSponsorGift, getSponsorGiftPrice } from "@/lib/sponsorship";

export const SPONSOR_HARDWARE_SLOT_COUNT = 8;
const SPONSOR_SCREEN_PREVIEW_GIFTS = [
  "water_bottle", "apple", "bread", "cheese",
  "grape_juice", "broth", "provision_basket", "chocolate"
] as const;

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
    amount === null ? "—" : amount.toLocaleString("fr-FR") + " crédits";

  return (
    <section className="panem-game-status-strip" aria-label="Comptes des sponsors">
      <article className="panem-game-status-bar">
        <span>NOTRE CRÉDIT</span>
        <strong>{formatCredits(creditBalance)}</strong>
        <small>{!gameActive ? "EN ATTENTE DE PARTIE" : mentorDistrict === null ? "MENTOR NON CHOISI" : "DISTRICT " + mentorDistrict}</small>
      </article>
      <article className="panem-game-status-bar">
        <span>NOS DÉPENSES</span>
        <strong>{formatCredits(totalSpent)}</strong>
        <small>{gameActive ? "COLIS ET PARRAINAGES" : "EN ATTENTE DE PARTIE"}</small>
      </article>
      <article className="panem-game-status-bar">
        <span>PROCHAIN SOUTIEN</span>
        <strong>{!gameActive ? "—" : mentorDistrict === null ? "—" : mentorDistrictDead ? "TERMINÉ" : "+" + formatCredits(nextSponsorFunding)}</strong>
        <small>{!gameActive ? "EN ATTENTE DE PARTIE" : mentorDistrictDead ? "DISTRICT ÉLIMINÉ" : "AU PROCHAIN JOUR"}</small>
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
      <circle cx="50" cy="50" r="44" fill="#0c3150" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#7394a0" strokeWidth="1.2" strokeDasharray="2 4" />
      <g fill="#cda968" stroke="#f2dfb6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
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
  gameActive: boolean;
  disabled: boolean;
  onActivateSlot: (slot: number) => void;
  onChangeSlot: (slot: number, giftId: string | null) => void;
};

export function SponsorHardwarePreparationRail({
  slots,
  activeSlot,
  availableGifts,
  day,
  gameActive,
  disabled,
  onActivateSlot,
  onChangeSlot
}: SponsorHardwarePreparationRailProps) {
  return (
    <section className="panem-sponsor-hardware-rail" aria-label="Préparation des huit colis sponsors">
      <header className="panem-sponsor-hardware-heading">
        <span>CAPITOLE · SPONSORS</span>
        <strong>PRÉPARATION DES 8 COLIS</strong>
      </header>

      <div className="panem-sponsor-hardware-grid">
        {slots.map((giftId, index) => {
          const gift = giftId ? getSponsorGift(giftId) : undefined;
          const previewGift = gift ?? getSponsorGift(SPONSOR_SCREEN_PREVIEW_GIFTS[index % SPONSOR_SCREEN_PREVIEW_GIFTS.length]) ?? SPONSOR_GIFTS[0];
          const price = gift ? getSponsorGiftPrice(gift.id, day) : 0;
          const affordable = Boolean(gift && availableGifts.some((entry) => entry.id === gift.id));

          return (
            <article className={activeSlot === index ? "panem-sponsor-hardware-slot is-active" : "panem-sponsor-hardware-slot"} key={index}>
              <button
                className="panem-sponsor-mini-screen"
                type="button"
                aria-pressed={activeSlot === index}
                aria-label={"Écran " + (index + 1) + " : " + (gift ? gift.name : "aperçu sponsor") + ". Sélectionner ce canal."}
                onClick={() => onActivateSlot(index)}
                disabled={disabled}
              >
                <span className="panem-sponsor-mini-screen-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="panem-sponsor-mini-screen-art">
                  <SponsorGiftArtwork giftId={previewGift.id} />
                </span>
                <span className="panem-sponsor-mini-screen-caption">
                  {gift ? price.toLocaleString("fr-FR") + " CR" : "APERÇU"}
                </span>
                <i className={gift ? affordable ? "is-ready" : "is-unfunded" : "is-idle"} aria-hidden="true" />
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
        {gameActive ? "Choisis le colis de chaque écran, puis touche un tribut sur le moniteur pour l'envoyer." : "Aperçus des huit colis du catalogue sponsor. Les écrans seront activés dès le lancement d'une partie."}
      </p>
    </section>
  );
}
