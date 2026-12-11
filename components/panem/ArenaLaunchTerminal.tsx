"use client";

import type { CSSProperties, RefObject } from "react";
import type { SponsorPresentationState } from "@/lib/model";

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
  onChangeSelection
}: ArenaLaunchTerminalContentsProps) {
  const countdownActive = status === "starting" || status === "playing" || status === "launching";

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
        <div className="arena-countdown-fullscreen" aria-label="Compte à rebours avant le départ des Jeux">
          {countdownValue > 0 ? (
            <div className="arena-countdown-stage" key={countdownValue}>
              <div
                className="arena-countdown-dial"
                style={{ "--arena-countdown-angle": `${(countdownValue / 50) * 360}deg` } as CSSProperties}
                aria-hidden="true"
              />
              <div className="arena-countdown-reading" role="timer" aria-live="off">
                <span className="arena-countdown-title">DÉPART DES JEUX</span>
                <strong>{String(countdownValue).padStart(2, "0")}</strong>
                <span className="arena-countdown-unit">SECONDES</span>
              </div>
            </div>
          ) : (
            <div className="arena-countdown-reveal" aria-label="Signal de départ confirmé">
              <span className="arena-countdown-reveal-kicker">PANEM · ARÈNE CENTRALE</span>
              <strong>LE SIGNAL EST DONNÉ</strong>
              <span>OUVERTURE DES JEUX</span>
            </div>
          )}
        </div>
      ) : sponsorPresentation ? (
        <section className="arena-sponsor-presentation" aria-labelledby="arena-sponsor-presentation-title">
          <header className="arena-sponsor-presentation-heading">
            <span className="eyebrow">AVANT LE DÉPART · PRÉSENTATION OFFICIELLE</span>
            <h2 id="arena-sponsor-presentation-title">Les sponsors ont <em>délibéré.</em></h2>
            <p>Le jury et les mécènes ont évalué les mêmes tributs qui entreront dans l’arène. Leurs décisions sont maintenant enregistrées.</p>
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
            <button type="button" className="button button-outline" onClick={onChangeSelection}>← MODIFIER LE FORMAT</button>
            <button type="button" className="button button-primary" disabled={!canStartCountdown || !onStartCountdown} onClick={onStartCountdown}>
              {canStartCountdown ? "LANCER LE COMPTE À REBOURS" : "PRÉPARATION DU SIGNAL…"}
            </button>
          </div>
        </section>
      ) : (
        <>
          <button type="button" className="arena-format-return" onClick={onBack}>← RETOUR</button>

          <nav className="panem-os-menu" aria-label={optionsLabel}>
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
