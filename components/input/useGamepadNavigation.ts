"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Navigation clavier/commande de jeu : déplace le focus parmi les contrôles
 * visibles et délègue l'action Retour au composant propriétaire.
 */
export default function useGamepadNavigation<TDraft>(
  onBack: () => void,
  draft: TDraft,
  activeTab: string,
  gameMode: string
): boolean {
  const [connected, setConnected] = useState(false);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (typeof navigator.getGamepads !== "function") return;

    let animationFrame = 0;
    let previousConnectionState = false;
    let previousDirection = "";
    const previousButtons = new Map<number, boolean>();

    const getFocusableControls = () => {
      const overlay = document.querySelector<HTMLElement>(".crt-intro:not(.is-leaving), .modal-backdrop");
      const selector = overlay?.classList.contains("crt-intro")
        ? ".crt-intro button:not(:disabled)"
        : overlay
          ? ".modal-backdrop button:not(:disabled), .modal-backdrop input:not(:disabled), .modal-backdrop select:not(:disabled), .modal-backdrop textarea:not(:disabled)"
          : ".main-panel button:not(:disabled), .main-panel a[href], .main-panel input:not(:disabled), .main-panel select:not(:disabled), .main-panel textarea:not(:disabled)";
      return Array.from(document.querySelectorAll<HTMLElement>(selector))
        .filter((element) => element.getClientRects().length > 0 && !element.closest("[aria-hidden='true']"));
    };

    const moveFocus = (direction: string) => {
      const controls = getFocusableControls();
      if (!controls.length) return;
      const currentIndex = controls.indexOf(document.activeElement as HTMLElement);
      const forward = direction === "right" || direction === "down";
      const nextIndex = currentIndex < 0
        ? 0
        : (currentIndex + (forward ? 1 : -1) + controls.length) % controls.length;
      controls[nextIndex]?.focus({ preventScroll: true });
    };

    const pollController = () => {
      const pad = Array.from(navigator.getGamepads())
        .find((candidate): candidate is Gamepad => Boolean(candidate?.connected));
      const hasPad = Boolean(pad);

      if (hasPad !== previousConnectionState) {
        previousConnectionState = hasPad;
        setConnected(hasPad);
      }

      if (pad) {
        const edge = (index: number) => {
          const pressed = Boolean(pad.buttons[index]?.pressed);
          const wasPressed = previousButtons.get(index) ?? false;
          previousButtons.set(index, pressed);
          return pressed && !wasPressed;
        };

        let dpadDirection = "";
        if (edge(12)) dpadDirection = "up";
        else if (edge(13)) dpadDirection = "down";
        else if (edge(14)) dpadDirection = "left";
        else if (edge(15)) dpadDirection = "right";

        const axisX = pad.axes[0] ?? 0;
        const axisY = pad.axes[1] ?? 0;
        const direction = dpadDirection || (
          Math.abs(axisX) > 0.65
            ? axisX > 0 ? "right" : "left"
            : Math.abs(axisY) > 0.65
              ? axisY > 0 ? "down" : "up"
              : ""
        );

        if (direction && direction !== previousDirection) moveFocus(direction);
        previousDirection = direction;

        if (edge(0)) {
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) {
            active.click();
          } else {
            const first = getFocusableControls()[0];
            first?.focus({ preventScroll: true });
            first?.click();
          }
        }

        if (edge(1)) onBackRef.current();
      } else {
        previousButtons.clear();
        previousDirection = "";
      }

      animationFrame = window.requestAnimationFrame(pollController);
    };

    const onConnected = () => setConnected(true);
    const onDisconnected = () => {
      setConnected(Array.from(navigator.getGamepads()).some((candidate) => Boolean(candidate?.connected)));
    };

    window.addEventListener("gamepadconnected", onConnected);
    window.addEventListener("gamepaddisconnected", onDisconnected);
    animationFrame = window.requestAnimationFrame(pollController);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("gamepadconnected", onConnected);
      window.removeEventListener("gamepaddisconnected", onDisconnected);
    };
  }, [draft, activeTab, gameMode]);

  return connected;
}
