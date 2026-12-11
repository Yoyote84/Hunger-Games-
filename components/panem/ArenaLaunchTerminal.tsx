"use client";

import type { CSSProperties, RefObject } from "react";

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

export interface ArenaCreatedTributeOption {
  id: string;
  number: string;
  label: string;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}

interface ArenaLaunchTerminalContentsProps {
  audioRef: RefObject<HTMLAudioElement | null>;
  status: ArenaCountdownStatus;
  countdownValue: number;
  volume: number;
  audioReady: boolean;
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
  createdTributes?: ArenaCreatedTributeOption[];
  createdSummary?: string;
  formatSummary?: string;
}

/**
 * Terminal partagé Solo/Créatif.
 * Le balisage, le compte à rebours et les commandes de format sont communs aux deux modes.
 * Le Créatif ne fournit que ses lignes de personnages et sa troisième commande.
 */
export default function ArenaLaunchTerminalContents({
  audioRef,
  status,
  countdownValue,
  volume,
  audioReady,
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
  createdTributes,
  createdSummary,
  formatSummary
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
            <div className="arena-countdown-reveal" aria-label="Ouverture de l’arène">
              <video
                className="arena-countdown-reveal-video"
                src="/media/panem/arena-forest.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
              />
            </div>
          )}
        </div>
      ) : (
        <>
          <button type="button" className="arena-format-return" onClick={onBack}>← RETOUR</button>

          {createdSummary && (
            <div className="arena-terminal-message">{createdSummary}</div>
          )}

          {createdTributes && (
            <nav className="panem-os-menu creative-tribute-menu" aria-label="Sélectionner les personnages créés">
              <div className="panem-os-menu-options panem-home-options arena-roster-options">
                {createdTributes.map((tribute) => (
                  <button
                    key={tribute.id}
                    type="button"
                    className="panem-os-option arena-roster-choice creative-tribute-menu-choice"
                    aria-pressed={tribute.selected}
                    disabled={tribute.disabled}
                    onClick={tribute.onToggle}
                  >
                    <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span>
                    <span className="panem-os-option-number">{tribute.number}</span>
                    <span className="panem-os-option-copy"><strong>{tribute.label}</strong></span>
                  </button>
                ))}
              </div>
            </nav>
          )}

          {formatSummary && <div className="arena-terminal-message">{formatSummary}</div>}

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
