"use client";

import { useEffect, useRef, useState } from "react";

interface UsePanemAudioOptions {
  computerPoweredOn: boolean;
  computerPoweredOnRef: { current: boolean };
  onNotice: (message: string) => void;
}

export default function usePanemAudio({
  computerPoweredOn,
  computerPoweredOnRef,
  onNotice
}: UsePanemAudioOptions) {
  const [gameSoundEnabled, setGameSoundEnabled] = useState(false);
  const [gameVolume, setGameVolume] = useState(70);
  const gameSoundEnabledRef = useRef(false);
  const gameVolumeRef = useRef(70);
  const cannonAudioUnlocking = useRef(false);
  const interfaceAudioContext = useRef<AudioContext | null>(null);
  const cannonAudioRef = useRef<HTMLAudioElement | null>(null);

  function playAudioConfirmationTone(context: AudioContext) {
    if (context.state !== "running" || gameVolumeRef.current <= 0) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, now);
    oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045 * (gameVolumeRef.current / 100), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.23);
  }

  function unlockGameAudioFromGesture(playConfirmation = false) {
    if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return;
    const context = interfaceAudioContext.current ?? (interfaceAudioContext.current = new window.AudioContext());
    const resume = context.state === "suspended" ? context.resume() : Promise.resolve();
    void resume.then(() => {
      if (playConfirmation && gameSoundEnabledRef.current) playAudioConfirmationTone(context);
    }).catch(() => {
      onNotice("Le navigateur n’a pas autorisé la sortie audio. Vérifie le volume multimédia et réessaie avec le bouton SON.");
    });

    // Le bouton SON est un geste utilisateur : applique immédiatement le réglage
    // à toutes les pistes audio/vidéo déjà montées, y compris les bandes-son MP4.
    const canPlaySound = gameSoundEnabledRef.current && computerPoweredOnRef.current && gameVolumeRef.current > 0;
    if (canPlaySound) {
      document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
        media.volume = gameVolumeRef.current / 100;
        media.defaultMuted = false;
        media.muted = false;
        media.removeAttribute("muted");
        if (media instanceof HTMLVideoElement && media.autoplay && media.paused) {
          void media.play().catch(() => undefined);
        }
      });
    }
  }

  function toggleGameSound() {
    const nextEnabled = !gameSoundEnabledRef.current;
    gameSoundEnabledRef.current = nextEnabled;
    setGameSoundEnabled(nextEnabled);

    if (!nextEnabled) {
      document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
        media.muted = true;
        if (media instanceof HTMLAudioElement) media.pause();
      });
      if (interfaceAudioContext.current?.state === "running") {
        void interfaceAudioContext.current.suspend();
      }
      return;
    }

    // Déverrouiller Web Audio dès le clic SON, même si l'ordinateur est éteint.
    unlockGameAudioFromGesture(true);

    const audio = cannonAudioRef.current;
    if (audio) {
      cannonAudioUnlocking.current = true;
      audio.pause();
      audio.currentTime = 0;
      audio.muted = true;
      audio.volume = 0;
      try {
        const unlock = audio.play();
        if (unlock) {
          void unlock.then(() => {
            audio.pause();
            audio.currentTime = 0;
            cannonAudioUnlocking.current = false;
            const canPlaySound = gameSoundEnabledRef.current && computerPoweredOnRef.current && gameVolumeRef.current > 0;
            audio.muted = !canPlaySound;
            audio.volume = gameVolumeRef.current / 100;
          }).catch(() => {
            cannonAudioUnlocking.current = false;
            const canPlaySound = gameSoundEnabledRef.current && computerPoweredOnRef.current && gameVolumeRef.current > 0;
            audio.muted = !canPlaySound;
            audio.volume = gameVolumeRef.current / 100;
          });
        } else {
          cannonAudioUnlocking.current = false;
        }
      } catch {
        cannonAudioUnlocking.current = false;
      }
    }
  }

  function changeGameVolume(delta: number) {
    const nextVolume = Math.max(0, Math.min(100, gameVolumeRef.current + delta));
    gameVolumeRef.current = nextVolume;
    setGameVolume(nextVolume);
  }

  function playCannonSound() {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0 || cannonAudioUnlocking.current) return;
    const audio = cannonAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = gameVolume / 100;
    void audio.play().catch(() => {
      onNotice("Le navigateur a bloqué le son du canon. Réactive le son avec le bouton SON de la coque.");
    });
  }

  function playParachuteSound() {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0) return;
    try {
      // Réutilise le contexte audio déverrouillé par la commande physique SON.
      const context = interfaceAudioContext.current ?? (interfaceAudioContext.current = new window.AudioContext());
      const playNotes = () => {
        if (!gameSoundEnabledRef.current || !computerPoweredOnRef.current || gameVolumeRef.current <= 0) return;
        const notes = [1174.66, 1567.98, 1975.53];
        notes.forEach((frequency, index) => {
          const start = context.currentTime + index * 0.16;
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(0.16 * (gameVolumeRef.current / 100), start + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(start);
          oscillator.stop(start + 0.5);
        });
      };

      if (context.state === "suspended") {
        void context.resume().then(playNotes).catch(() => {
          onNotice("Le colis est livré. Le navigateur n'a pas autorisé le son du parachute.");
        });
      } else {
        playNotes();
      }
    } catch {
      onNotice("Le colis est livré. Le navigateur n'a pas autorisé le son du parachute.");
    }
  }

  useEffect(() => {
    gameSoundEnabledRef.current = gameSoundEnabled;
    const canPlaySound = gameSoundEnabled && computerPoweredOn && gameVolume > 0;
    const audio = cannonAudioRef.current;
    if (audio) {
      audio.muted = !canPlaySound || cannonAudioUnlocking.current;
      audio.volume = gameVolume / 100;
      if (!computerPoweredOn || !gameSoundEnabled || gameVolume === 0) {
        audio.pause();
        audio.currentTime = 0;
      }
    }

    const applyMediaSettings = (root: ParentNode) => {
      const mediaElements = Array.from(root.querySelectorAll<HTMLMediaElement>("video, audio"));
      if (root instanceof HTMLMediaElement) mediaElements.unshift(root);
      for (const media of mediaElements) {
        media.volume = gameVolume / 100;
        media.muted = !canPlaySound;
        media.defaultMuted = !canPlaySound;
        if (!canPlaySound) {
          media.pause();
        } else if (media instanceof HTMLVideoElement && media.autoplay && media.paused) {
          void media.play().catch(() => undefined);
        }
      }
    };

    applyMediaSettings(document);
    const mediaObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLElement) applyMediaSettings(node);
        }
      }
    });
    mediaObserver.observe(document.documentElement, { childList: true, subtree: true });

    if (!canPlaySound) {
      if (interfaceAudioContext.current?.state === "running") {
        void interfaceAudioContext.current.suspend();
      }
    } else if (interfaceAudioContext.current?.state === "suspended") {
      void interfaceAudioContext.current.resume();
    }

    return () => mediaObserver.disconnect();
  }, [gameSoundEnabled, computerPoweredOn, gameVolume]);

  useEffect(() => {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0) return;
    const playSignal = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest("button:not(:disabled), a[href], input[type='checkbox']:not(:disabled), input[type='radio']:not(:disabled), select:not(:disabled)");
      if (!control || typeof window.AudioContext === "undefined") return;
      const context = interfaceAudioContext.current ?? (interfaceAudioContext.current = new window.AudioContext());
      if (context.state === "suspended") void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(720, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(510, context.currentTime + 0.045);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018 * (gameVolume / 100), context.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.065);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.07);
    };
    document.addEventListener("click", playSignal, true);
    return () => document.removeEventListener("click", playSignal, true);
  }, [gameSoundEnabled, computerPoweredOn, gameVolume]);

  return {
    gameSoundEnabled,
    gameVolume,
    cannonAudioRef,
    toggleGameSound,
    changeGameVolume,
    unlockGameAudioFromGesture,
    playCannonSound,
    playParachuteSound
  };
}
