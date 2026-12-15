"use client";

import type { CSSProperties, RefObject } from "react";
import type { SponsorPresentationState, Tribute } from "@/lib/model";

export type ArenaCountdownStatus = "idle" | "starting" | "playing" | "launching" | "error";

export interface ArenaLaunchOption {
  id: string;
  number: string;
  label: string;
  pressed: boolean;
  disabled: boolean;
  onSelect: () => void;
  className?: string;
}

interface ArenaLaunchTerminalContentsProps {
  audioRef: RefObject<HTMLAudioElement | null>;
  status: ArenaCountdownStatus;
  countdownValue: number;
  onBack: () => void;
  onAudioLoadStart: () => void;
  onAudioCanPlay: () => void;
  onAudioLoadedMetadata: (duration: number) => void;
  onAudioPlay: () => void;
  onAudioTimeUpdate: () => void;
  onAudioEnded: () => void;
  onAudioError: () => void;
  options: ArenaLaunchOption[];
  optionsLabel: string;
  sponsorPresentation?: SponsorPresentationState | null;
  canStartCountdown?: boolean;
  onStartCountdown?: () => void;
  onChangeSelection?: () => void;
  creativeMentorSelection?: {
    districts: number[];
    selectedDistrict: number | null;
    selectedTributeId: string;
    tributes: Tribute[];
  } | null;
  onCreativeMentorDistrictChange?: (district: number) => void;
  onCreativeMentorTributeChange?: (tributeId: string) => void;
  onPrepareCreativeSponsors?: () => void;
  onChangeCreativeMentorSelection?: () => void;
}

/**
 * Terminal partagé Solo/Créatif.
 * Les deux modes utilisent exactement le même écran, les mêmes commandes
 * et le même compte à rebours. Seules les actions de lancement changent.
 */
export default function ArenaLaunchTerminalContents({
  audioRef,
  status,
  countdownValue,
  onBack,
  onAudioLoadStart,
  onAudioCanPlay,
  onAudioLoadedMetadata,
  onAudioPlay,
  onAudioTimeUpdate,
  onAudioEnded,
  onAudioError,
  options,
  optionsLabel,
  sponsorPresentation,
  canStartCountdown = false,
  onStartCountdown,
  onChangeSelection,
  creativeMentorSelection,
  onCreativeMentorDistrictChange,
  onCreativeMentorTributeChange,
  onPrepareCreativeSponsors,
  onChangeCreativeMentorSelection
}: ArenaLaunchTerminalContentsProps) {
  const countdownActive = status === "starting" || status === "playing" || status === "launching";
  const selectedCreativeMentorTribute = creativeMentorSelection?.tributes.find(
    (tribute) => tribute.id === creativeMentorSelection.selectedTributeId
  ) ?? null;
  const creativeDistrictTributes = creativeMentorSelection?.selectedDistrict === null || !creativeMentorSelection
    ? []
    : creativeMentorSelection.tributes
      .filter((tribute) => tribute.district === creativeMentorSelection.selectedDistrict)
      .sort((a, b) => a.name.localeCompare(b.name, "fr"));

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/arena/hunger-games-countdown.mp3"
        preload="auto"
        onLoadStart={onAudioLoadStart}
        onCanPlay={onAudioCanPlay}
        onLoadedMetadata={(event) => onAudioLoadedMetadata(event.currentTarget.duration)}
        onPlay={onAudioPlay}
        onTimeUpdate={onAudioTimeUpdate}
        onEnded={onAudioEnded}
        onError={onAudioError}
      />

      {countdownActive ? (
        <div className="arena-countdown-fullscreen" aria-label="Compte à rebours officiel de PANEM OS">
          {countdownValue > 0 ? (
            <div className="arena-countdown-stage" key={countdownValue}>
              <div
                className="arena-countdown-dial"
                style={{ "--arena-countdown-angle": `${(countdownValue / 50) * 360}deg` } as CSSProperties}
                aria-hidden="true"
              />
              <div className="arena-countdown-reading" role="timer" aria-live="off">
                <span className="arena-countdown-title">SIGNAL OFFICIEL · DÉPART DES JEUX</span>
                <strong>{String(countdownValue).padStart(2, "0")}</strong>
                <span className="arena-countdown-unit">SECONDES</span>
              </div>
            </div>
          ) : (
            <div className="arena-countdown-reveal" aria-label="Signal de départ confirmé">
              <span className="arena-countdown-reveal-kicker">PANEM OS · RÉGIE CENTRALE DU CAPITOLE</span>
              <strong>LE SIGNAL EST DONNÉ</strong>
              <span>OUVERTURE DE L’ARÈNE</span>
            </div>
          )}
        </div>
      ) : sponsorPresentation ? (
        <section className="arena-sponsor-presentation" aria-labelledby="arena-sponsor-presentation-title">
          <header className="arena-sponsor-presentation-heading">
            <span className="eyebrow">PANEM OS · PROCÉDURE OFFICIELLE AVANT LE DÉPART</span>
            <h2 id="arena-sponsor-presentation-title">Le Capitole a <em>délibéré.</em></h2>
            <p>Le jury et les mécènes ont évalué les mêmes tributs qui entreront dans l’arène. Leurs décisions sont maintenant enregistrées.</p>
            {creativeMentorSelection && selectedCreativeMentorTribute && (
              <div className="arena-creative-mentor-summary">
                <strong>TON DISTRICT MENTOR · {String(creativeMentorSelection.selectedDistrict).padStart(2, "0")}</strong>
                <span>Tribut désigné pour représenter le district : {selectedCreativeMentorTribute.name}</span>
              </div>
            )}
          </header>
          <div className="arena-sponsor-presentation-columns">
            <section className="arena-sponsor-jury" aria-label="Résultat du jury">
              <div className="arena-sponsor-section-heading">
                <span>01 / JURY DU CAPITOLE</span>
                <strong>{sponsorPresentation.totalVotes} AVIS</strong>
              </div>
              {sponsorPresentation.favorites.map((favorite) => (
                <article className="arena-sponsor-favorite" key={favorite.tributeId}>
                  <div className="arena-sponsor-favorite-top">
                    <strong>{favorite.name}</strong>
                    <span>DISTRICT {String(favorite.district).padStart(2, "0")}</span>
                    <b>{favorite.percentage}%</b>
                  </div>
                  <div className="arena-sponsor-favorite-track">
                    <span style={{ width: Math.max(0, Math.min(100, favorite.percentage)) + "%" }} />
                  </div>
                  <small>{favorite.votes} voix sur {sponsorPresentation.totalVotes}</small>
                </article>
              ))}
            </section>
            <section className="arena-sponsor-decisions" aria-label="Décisions des mécènes">
              <div className="arena-sponsor-section-heading">
                <span>02 / MÉCÈNES INDIVIDUELS</span>
                <strong>{sponsorPresentation.decisions.filter((decision) => decision.allocatedCredits > 0).length} SOUTIENS</strong>
              </div>
              {sponsorPresentation.decisions.map((decision) => (
                <article className={decision.allocatedCredits > 0 ? "arena-sponsor-decision is-funded" : "arena-sponsor-decision is-declined"} key={decision.sponsorName}>
                  <div>
                    <strong>{decision.sponsorName}</strong>
                    <small>{decision.focus}</small>
                  </div>
                  {decision.allocatedCredits > 0 ? (
                    <div className="arena-sponsor-decision-result">
                      <b>+{decision.allocatedCredits.toLocaleString("fr-FR")} CR</b>
                      <span>{decision.tributeName} · District {decision.district}</span>
                    </div>
                  ) : (
                    <span className="arena-sponsor-decision-declined">AUCUN SOUTIEN</span>
                  )}
                </article>
              ))}
              <p className="arena-sponsor-presentation-note">Chaque don rejoint le portefeuille du district du tribut choisi. Un sponsor peut aussi décider de conserver son budget.</p>
            </section>
          </div>
          <div className="arena-sponsor-presentation-actions">
            {creativeMentorSelection && onChangeCreativeMentorSelection && (
              <button type="button" className="button button-outline" onClick={onChangeCreativeMentorSelection}>← MODIFIER LE DISTRICT / TRIBUT</button>
            )}
            <button type="button" className="button button-outline" onClick={onChangeSelection}>← MODIFIER LE PROTOCOLE</button>
            <button type="button" className="button button-primary" disabled={!canStartCountdown || !onStartCountdown} onClick={onStartCountdown}>
              {canStartCountdown ? "LANCER LE COMPTE À REBOURS" : "PRÉPARATION DU SIGNAL…"}
            </button>
          </div>
        </section>
      ) : creativeMentorSelection ? (
        <section className="creative-mentor-selection" aria-labelledby="creative-mentor-selection-title">
          <header className="creative-mentor-selection-heading">
            <span className="eyebrow">PANEM OS · ATELIER CRÉATIF · AVANT LA PRÉSENTATION</span>
            <h2 id="creative-mentor-selection-title">Choisis ton <em>district.</em></h2>
            <p>Tu seras le mentor de ce district pendant toute la partie. Tu choisiras ensuite le tribut qui le représentera auprès des sponsors.</p>
          </header>
          <section className="creative-mentor-district-step" aria-label="Choisir le district à mentorer">
            <div className="creative-mentor-step-heading">
              <strong>01 / DISTRICT MENTOR</strong>
              <span>{creativeMentorSelection.districts.length} DISTRICTS REPRÉSENTÉS</span>
            </div>
            <div className="creative-mentor-district-grid">
              {creativeMentorSelection.districts.map((district) => {
                const count = creativeMentorSelection.tributes.filter((tribute) => tribute.district === district).length;
                const selected = creativeMentorSelection.selectedDistrict === district;
                return (
                  <button
                    key={district}
                    type="button"
                    className={selected ? "is-selected" : ""}
                    aria-pressed={selected}
                    onClick={() => onCreativeMentorDistrictChange?.(district)}
                    disabled={!onCreativeMentorDistrictChange}
                  >
                    <strong>DISTRICT {String(district).padStart(2, "0")}</strong>
                    <span>{count} TRIBUT{count > 1 ? "S" : ""}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="creative-mentor-tribute-step" aria-label="Choisir le tribut représentant le district">
            <div className="creative-mentor-step-heading">
              <strong>02 / TRIBUT REPRÉSENTANT POUR LES SPONSORS</strong>
              <span>{creativeDistrictTributes.length} TRIBUT{creativeDistrictTributes.length > 1 ? "S" : ""}</span>
            </div>
            {creativeMentorSelection.selectedDistrict === null ? (
              <p className="creative-mentor-empty">Sélectionne d’abord un district pour afficher ses tributs.</p>
            ) : creativeDistrictTributes.length > 0 ? (
              <div className="creative-mentor-tribute-grid">
                {creativeDistrictTributes.map((tribute) => (
                  <button
                    key={tribute.id}
                    type="button"
                    className={creativeMentorSelection.selectedTributeId === tribute.id ? "is-selected" : ""}
                    aria-pressed={creativeMentorSelection.selectedTributeId === tribute.id}
                    onClick={() => onCreativeMentorTributeChange?.(tribute.id)}
                    disabled={!onCreativeMentorTributeChange}
                  >
                    <span className="creative-mentor-tribute-portrait">
                      {tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span aria-hidden="true">♙</span>}
                    </span>
                    <span className="creative-mentor-tribute-copy">
                      <strong>{tribute.name}</strong>
                      <small>{tribute.age} ANS · DISTRICT {String(tribute.district).padStart(2, "0")}</small>
                    </span>
                    <span className="creative-mentor-tribute-check" aria-hidden="true">
                      {creativeMentorSelection.selectedTributeId === tribute.id ? "✓" : "○"}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="creative-mentor-empty">Aucun tribut n’est présent dans ce district pour ce format.</p>
            )}
          </section>
          <div className="creative-mentor-selection-actions">
            <button type="button" className="button button-outline" onClick={onChangeSelection} disabled={!onChangeSelection}>← RETOUR AUX PROTOCOLES</button>
            <button
              type="button"
              className="button button-primary"
              disabled={!selectedCreativeMentorTribute || !onPrepareCreativeSponsors}
              onClick={onPrepareCreativeSponsors}
            >
              PRÉSENTER CE TRIBUT AUX SPONSORS →
            </button>
          </div>
        </section>
      ) : (
        <>
          <button type="button" className="arena-format-return" onClick={onBack}>← RETOUR</button>

          <nav className="panem-os-menu" aria-label={optionsLabel + " · PANEM OS"}>
            <div className="panem-os-menu-options panem-home-options arena-roster-options">
              {options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={["panem-os-option", "arena-roster-choice", option.className].filter(Boolean).join(" ")}
                  aria-pressed={option.pressed}
                  disabled={option.disabled}
                  onClick={option.onSelect}
                >
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span>
                  <span className="panem-os-option-number">{option.number}</span>
                  <span className="panem-os-option-copy"><strong>{option.label}</strong></span>
                </button>
              ))}
            </div>
          </nav>
        </>
      )}
    </>
  );
}
