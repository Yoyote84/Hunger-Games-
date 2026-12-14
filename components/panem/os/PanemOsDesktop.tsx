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
 * Enregistre les outils système, fournit le contexte et rend le bureau PANEM OS.
 * L'espace PixiJS jouable est intégré au bureau dès que le PC est allumé et
 * que l'introduction est terminée ; il n'est pas lancé comme une application.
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
