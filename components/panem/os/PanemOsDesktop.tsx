"use client";

import { useEffect } from "react";
import { PanemOsProvider } from "./OsContext";
import { OsDesktop } from "./OsDesktop";
import { registerOsApps } from "./apps/registry";
import type { GameBridge } from "./types";

interface PanemOsDesktopProps {
  bridge: GameBridge;
  isDesktop?: boolean;
}

/**
 * Point d'entrée de Panem OS.
 * Enregistre les applications, fournit le contexte OS et rend le bureau.
 * À utiliser à la place de PanemPixiWorkspace quand le PC est allumé
 * et que l'introduction est terminée (après le clic sur le logo).
 */
export function PanemOsDesktop({ bridge, isDesktop = true }: PanemOsDesktopProps) {
  // Enregistre les applications une seule fois
  useEffect(() => {
    registerOsApps();
  }, []);

  return (
    <PanemOsProvider bridge={bridge}>
      <OsDesktop bridge={bridge} isDesktop={isDesktop} />
    </PanemOsProvider>
  );
}
