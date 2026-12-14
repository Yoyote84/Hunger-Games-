"use client";

import { useRef, useState } from "react";

export type ArenaCountdownLaunchTarget =
  | { kind: "solo"; generatedTributes: 23 | 47 }
  | { kind: "creative"; totalLimit: 24 | 48 | null }
  | { kind: "multiplayer" };

export type ArenaCountdownStatus = "idle" | "starting" | "playing" | "launching" | "error";

interface UseArenaCountdownOptions {
  simulationNavigationLockedRef: { current: boolean };
  onCountdownFinished: () => void;
  onNotice: (message: string) => void;
}

interface ResetAfterLaunchOptions {
  resetValue?: boolean;
}

const BUSY_STATUSES: ArenaCountdownStatus[] = ["starting", "playing", "launching"];
const DEFAULT_AUDIO_DURATION = 55.2;
const LAUNCH_AT_SECONDS = 50;

export default function useArenaCountdown({
  simulationNavigationLockedRef,
  onCountdownFinished,
  onNotice
}: UseArenaCountdownOptions) {
  const [status, setStatusState] = useState<ArenaCountdownStatus>("idle");
  const [countdownValue, setCountdownValue] = useState(LAUNCH_AT_SECONDS);
  const [audioRemaining, setAudioRemaining] = useState(DEFAULT_AUDIO_DURATION);
  const [audioReady, setAudioReady] = useState(false);
  const [audioLoading, setAudioLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const launchTargetRef = useRef<ArenaCountdownLaunchTarget | null>(null);
  const statusRef = useRef<ArenaCountdownStatus>("idle");
  const onCountdownFinishedRef = useRef(onCountdownFinished);
  onCountdownFinishedRef.current = onCountdownFinished;

  function setStatus(nextStatus: ArenaCountdownStatus) {
    statusRef.current = nextStatus;
    setStatusState(nextStatus);
  }

  function prepareForEntry() {
    setStatus("idle");
    setCountdownValue(LAUNCH_AT_SECONDS);
    setAudioRemaining(DEFAULT_AUDIO_DURATION);
    setAudioReady(false);
    setAudioLoading(true);
  }

  function clearSelection() {
    launchTargetRef.current = null;
    setStatus("idle");
    setCountdownValue(LAUNCH_AT_SECONDS);
  }

  function stop() {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    launchTargetRef.current = null;
    setStatus("idle");
    setCountdownValue(LAUNCH_AT_SECONDS);
    setAudioRemaining(DEFAULT_AUDIO_DURATION);
    setAudioReady(false);
    setAudioLoading(true);
  }

  function updateFromAudio() {
    const audio = audioRef.current;
    if (!audio) return;
    const elapsed = Math.max(0, audio.currentTime || 0);
    const duration = Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : DEFAULT_AUDIO_DURATION;
    setCountdownValue(Math.max(0, Math.ceil(LAUNCH_AT_SECONDS - elapsed)));
    setAudioRemaining(Math.max(0, duration - elapsed));
    // Le signal du compte à rebours reste l'unique condition du départ.
    if (elapsed >= LAUNCH_AT_SECONDS && launchTargetRef.current && statusRef.current !== "launching") {
      onCountdownFinishedRef.current();
    }
  }

  function start(target: ArenaCountdownLaunchTarget, gameVolume: number): boolean {
    if (BUSY_STATUSES.includes(statusRef.current)) return false;
    const audio = audioRef.current;
    if (!audio) {
      setStatus("error");
      onNotice("Le fichier audio du départ est introuvable.");
      return false;
    }
    if (!audioReady || audio.readyState < 3) {
      onNotice(audioLoading
        ? "Préparation de la bande audio en cours."
        : "La bande audio n’est pas encore prête.");
      return false;
    }

    launchTargetRef.current = target;
    setCountdownValue(LAUNCH_AT_SECONDS);
    setAudioRemaining(Number.isFinite(audio.duration) && audio.duration > 0
      ? audio.duration
      : DEFAULT_AUDIO_DURATION);
    simulationNavigationLockedRef.current = true;
    setStatus("starting");
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.max(0, Math.min(1, gameVolume / 100));
    void audio.play().then(() => {
      setStatus("playing");
      updateFromAudio();
    }).catch(() => {
      simulationNavigationLockedRef.current = false;
      setStatus("error");
      onNotice("La lecture du compte à rebours a été bloquée. Appuie à nouveau sur le format choisi pour réessayer.");
    });
    return true;
  }

  function handleAudioLoadStart() {
    setAudioReady(false);
    setAudioLoading(true);
  }

  function handleAudioCanPlay() {
    setAudioReady(true);
    setAudioLoading(false);
  }

  function handleAudioLoadedMetadata(duration: number) {
    if (Number.isFinite(duration) && duration > 0) setAudioRemaining(duration);
  }

  function handleAudioPlay() {
    setStatus("playing");
  }

  function handleAudioError() {
    simulationNavigationLockedRef.current = false;
    setAudioReady(false);
    setAudioLoading(false);
    setStatus("error");
    onNotice("Impossible de lire le fichier audio du départ.");
  }

  function markLaunching() {
    setCountdownValue(0);
    setAudioRemaining(0);
    setStatus("launching");
    return launchTargetRef.current;
  }

  function failLaunch() {
    simulationNavigationLockedRef.current = false;
    setStatus("error");
  }

  function resetAfterLaunch({ resetValue = true }: ResetAfterLaunchOptions = {}) {
    launchTargetRef.current = null;
    setStatus("idle");
    if (resetValue) setCountdownValue(LAUNCH_AT_SECONDS);
  }

  return {
    status,
    countdownValue,
    audioRemaining,
    audioReady,
    audioLoading,
    audioRef,
    launchTargetRef,
    prepareForEntry,
    clearSelection,
    stop,
    start,
    updateFromAudio,
    handleAudioLoadStart,
    handleAudioCanPlay,
    handleAudioLoadedMetadata,
    handleAudioPlay,
    handleAudioError,
    markLaunching,
    failLaunch,
    resetAfterLaunch
  };
}
