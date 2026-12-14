import type { RefObject } from "react";
import { PC_LOCK_VIDEO_PATHS } from "@/lib/intro";

export type IntroPhase = "blackout" | "broadcast" | "boot" | "title";

export interface IntroOverlayProps {
  enabled: boolean;
  visible: boolean;
  phase: IntroPhase;
  leaving: boolean;
  videoSrc: string | null;
  videoUnavailable: boolean;
  soundEnabled: boolean;
  playbackStarted: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  pcLockVideoSrc: string | null;
  onPlaybackStarted: () => void;
  onPlaybackFailed: () => void;
  onChannelChange: () => void;
  onVideoError: () => void;
  onSkip: () => void;
  onClose: () => void;
}

const INTRO_TITLE = "L’EXPIATION";

export default function IntroOverlay({
  enabled,
  visible,
  phase,
  leaving,
  videoSrc,
  videoUnavailable,
  soundEnabled,
  playbackStarted,
  videoRef,
  pcLockVideoSrc,
  onPlaybackStarted,
  onPlaybackFailed,
  onChannelChange,
  onVideoError,
  onSkip,
  onClose
}: IntroOverlayProps) {
  if (!enabled || !visible) return null;

  return (
        <section
          className={`intro-screen crt-intro crt-phase-${phase}${leaving ? " is-leaving" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Introduction de L’Expiation"
        >
          <div className="crt-tube">
            {phase === "broadcast" && (
              <>
                <div className="crt-broadcast">
                {videoSrc && !videoUnavailable ? (
                  <video
                    key={videoSrc}
                    ref={videoRef}
                    className="crt-broadcast-video"
                    autoPlay
                    muted={!soundEnabled}
                    playsInline
                    preload="auto"
                    onPlay={() => onPlaybackStarted()}
                    onEnded={onChannelChange}
                    onError={onVideoError}
                  >
                    <source src={videoSrc} type="video/mp4" />
                  </video>
                ) : (
                  <div className="crt-broadcast-fallback" role="status">
                    <span>SÉQUENCE INTROUVABLE</span>
                    <small>Les archives locales ne peuvent pas être lues sur cet appareil.</small>
                  </div>
                )}

                {!playbackStarted && !videoUnavailable && (
                  <button
                    className="crt-play-button"
                    type="button"
                    onClick={() => {
                      const playback = videoRef.current?.play();
                      if (playback) void playback.catch(() => onPlaybackFailed());
                    }}
                  >
                    Lancer la séquence
                  </button>
                )}

              </div>
              <button
                className="crt-skip-button"
                type="button"
                onClick={onSkip}
                aria-label="Passer la vidéo et démarrer le PC"
                title="Passer la vidéo et démarrer le PC"
              >
                  PASSER <span aria-hidden="true">›</span>
                </button>
              </>
            )}

            {phase === "boot" && (
              <div className="panem-boot-sequence" role="status" aria-live="polite">
                <div className="panem-boot-heading">
                  <strong>DÉMARRAGE DU SYSTÈME</strong>
                  <span>PANEM / TERMINAL CENTRAL</span>
                </div>
                <div className="panem-boot-lines">
                  <div className="panem-boot-line"><span>NOYAU PANEM.SYS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>INDEX DES ARCHIVES</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>REGISTRE DES 12 DISTRICTS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>FICHIER DES TRIBUTS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>MODULE DE L’ARÈNE</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>CONSOLE DU CAPITOLE</span><b>[ OK ]</b></div>
                </div>
                <div className="panem-boot-progress" aria-hidden="true"><i /></div>
                <div className="panem-boot-footer">
                  <span>CHARGEMENT DES MODULES SYSTÈME</span>
                  <span>EN COURS</span>
                </div>
                <div className="panem-boot-prompt" aria-hidden="true">
                  <span>PANEM &gt;</span><i className="panem-boot-cursor" />
                </div>
              </div>
            )}

            {phase === "title" && (
              <div className="crt-title-screen">
                <video
                  key={pcLockVideoSrc ?? PC_LOCK_VIDEO_PATHS[0]}
                  className="crt-title-video"
                  src={pcLockVideoSrc ?? PC_LOCK_VIDEO_PATHS[0]}
                  autoPlay
                  loop
                  muted={!soundEnabled}
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                />
                <div className="crt-title-shade" aria-hidden="true" />
                <div className="crt-title-layout">
                  <div className="crt-title-identity">
                    <p className="crt-title-slogan">LE SOLEIL SE LÈVE.<br />LA MOISSON COMMENCE.</p>
                    <div className="crt-title-ornament" aria-hidden="true"><span /><i>✦</i><span /></div>
                    <h1>{INTRO_TITLE}</h1>


                  </div>
                  <button
                    className="crt-entry-image-button"
                    type="button"
                    onClick={(event) => {
                      event.currentTarget.blur();
                      onClose();
                    }}
                    aria-label="Entrer dans L’Expiation"
                    title="Entrer dans L’Expiation"
                  >
                    <img
                      className="crt-entry-image"
                      src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"
                      alt=""
                      width="2500"
                      height="2345"
                      draggable={false}
                      fetchPriority="high"
                    />
                  </button>
                </div>

              </div>
            )}
          </div>

          <div className="crt-glass-reflection" aria-hidden="true" />
          <div className="crt-scanlines" aria-hidden="true" />
          <div className="crt-rgb-fringe" aria-hidden="true" />
          <div className="crt-vignette" aria-hidden="true" />
        </section>
  );

}
