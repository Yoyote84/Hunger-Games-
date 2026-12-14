"use client";

import { useEffect, useRef, useState } from "react";
import type { IntroPhase } from "@/components/intro/IntroOverlay";
import { chooseIntroVideo, choosePcIntroVideo, choosePcLockVideo } from "@/lib/intro";
import { shouldReturnToHomeAfterPowerOff, shouldRunComputerStartupIntro } from "@/lib/computer-power";
import type { GameState } from "@/lib/model";

type Edition = "pc" | "mobile";

interface UsePanemComputerOptions {
  edition: Edition;
  appearanceReady: boolean;
  introEnabled: boolean;
  gameRef: { current: GameState };
  onReturnHome: () => void;
}

interface ToggleComputerPowerOptions {
  gameSoundEnabled: boolean;
  gameVolume: number;
  unlockGameAudioFromGesture: (playConfirmation?: boolean) => void;
  cannonAudioRef: { current: HTMLAudioElement | null };
}

export default function usePanemComputer({
  edition,
  appearanceReady,
  introEnabled,
  gameRef,
  onReturnHome
}: UsePanemComputerOptions) {
  const [computerPoweredOn, setComputerPoweredOn] = useState(false);
  const computerPoweredOnRef = useRef(false);

  const [introVisible, setIntroVisible] = useState(false);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroPhase>("blackout");
  const [introPlaybackStarted, setIntroPlaybackStarted] = useState(false);
  const [introVideoUnavailable, setIntroVideoUnavailable] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string | null>(null);
  const [pcLockVideoSrc, setPcLockVideoSrc] = useState<string | null>(null);
  const introVideo = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setIntroVideoSrc(edition === "pc" ? choosePcIntroVideo() : chooseIntroVideo());
  }, [edition]);

  useEffect(() => {
    if (!appearanceReady || !computerPoweredOn || !introEnabled || !introVisible) return;

    if (introPhase === "blackout") {
      const timeout = window.setTimeout(() => setIntroPhase("broadcast"), 3000);
      return () => window.clearTimeout(timeout);
    }

    if (introPhase === "boot") {
      const timeout = window.setTimeout(() => setIntroPhase("title"), 5200);
      return () => window.clearTimeout(timeout);
    }
  }, [appearanceReady, computerPoweredOn, introEnabled, introVisible, introPhase]);

  function resetComputerViewport() {
    const viewport = document.querySelector<HTMLElement>(".panem-terminal-station .panem-computer-viewport");
    if (!viewport) return;
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
  }

  function powerOnComputer({
    gameSoundEnabled,
    gameVolume,
    unlockGameAudioFromGesture
  }: ToggleComputerPowerOptions) {
    if (computerPoweredOnRef.current) return;
    resetComputerViewport();
    computerPoweredOnRef.current = true;
    setComputerPoweredOn(true);
    if (gameSoundEnabled && gameVolume > 0) {
      // Le bouton physique est aussi un geste utilisateur fiable pour débloquer
      // la bande-son de la vidéo de démarrage sur les navigateurs mobiles.
      unlockGameAudioFromGesture(true);
    }
    setIntroLeaving(false);
    setPcLockVideoSrc(choosePcLockVideo());
    if (!shouldRunComputerStartupIntro(gameRef.current.simulation, introEnabled)) {
      setIntroVisible(false);
      return;
    }
    setIntroVideoSrc(edition === "pc" ? choosePcIntroVideo() : chooseIntroVideo());
    setIntroVideoUnavailable(false);
    setIntroPlaybackStarted(false);
    setIntroPhase("blackout");
    setIntroVisible(true);
  }

  function powerOffComputer(cannonAudioRef: { current: HTMLAudioElement | null }) {
    if (!computerPoweredOnRef.current) return;
    computerPoweredOnRef.current = false;
    setComputerPoweredOn(false);
    if (shouldReturnToHomeAfterPowerOff(gameRef.current.simulation)) {
      onReturnHome();
    }
    introVideo.current?.pause();
    const audio = cannonAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIntroVisible(false);
    setIntroLeaving(false);
    setIntroPhase("blackout");
    setIntroPlaybackStarted(false);
    setIntroVideoUnavailable(false);
  }

  function toggleComputerPower(options: ToggleComputerPowerOptions) {
    if (computerPoweredOnRef.current) powerOffComputer(options.cannonAudioRef);
    else powerOnComputer(options);
  }

  function startChannelChange() {
    if (introPhase !== "broadcast") return;
    introVideo.current?.pause();
    setIntroPhase("boot");
  }

  function closeIntro() {
    if (introLeaving) return;
    resetComputerViewport();
    if (introVideo.current) introVideo.current.pause();
    setIntroLeaving(true);
    window.setTimeout(() => {
      setIntroVisible(false);
      setIntroLeaving(false);
    }, 480);
  }

  function skipIntro() {
    startChannelChange();
  }

  return {
    computerPoweredOn,
    computerPoweredOnRef,
    introVisible,
    introLeaving,
    introPhase,
    introPlaybackStarted,
    introVideoUnavailable,
    introVideoSrc,
    pcLockVideoSrc,
    introVideo,
    setIntroPlaybackStarted,
    setIntroVideoSrc,
    setIntroVideoUnavailable,
    startChannelChange,
    closeIntro,
    skipIntro,
    toggleComputerPower
  };
}
