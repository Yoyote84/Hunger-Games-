"use client";

import { useEffect } from "react";
import type { GameState } from "@/lib/model";
import { getNextEventIntervalSeconds } from "@/lib/narrative";

type ActiveTab = string;
type Simulation = GameState["simulation"];
type CreativeSimulation = GameState["creativeSimulation"];

interface UseGameProgressionOptions {
  ready: boolean;
  activeTab: ActiveTab;
  automaticProgression: boolean;
  eventIntervalSeconds: number;
  autoPaused: boolean;
  creativeAutoPaused: boolean;
  multiplayerRole: string | null;
  simulation: Simulation;
  creativeSimulation: CreativeSimulation;
  tributes: GameState["tributes"];
  advanceGame: (scheduledAt?: Date) => void;
  advanceCreativeGame: () => void;
}

/**
 * Isole les deux horloges de simulation.
 * Les règles d'autorité, de pause et de reprise restent identiques à l'orchestration historique.
 */
export default function useGameProgression({
  ready,
  activeTab,
  automaticProgression,
  eventIntervalSeconds,
  autoPaused,
  creativeAutoPaused,
  multiplayerRole,
  simulation,
  creativeSimulation,
  tributes,
  advanceGame,
  advanceCreativeGame
}: UseGameProgressionOptions) {
  useEffect(() => {
    const activeSimulation = simulation;
    const soloLive = activeSimulation?.origin === "solo";
    if (!ready || (multiplayerRole !== null && multiplayerRole !== "organisateur") ||
      (!automaticProgression && !soloLive) || (!soloLive && autoPaused) ||
      !activeSimulation || activeSimulation.status !== "running") return;
    const intervalMs = getNextEventIntervalSeconds(eventIntervalSeconds, activeSimulation) * 1000;
    const previousUpdate = Date.parse(activeSimulation.updatedAt);
    const scheduledAt = Number.isFinite(previousUpdate) ? previousUpdate + intervalMs : Date.now() + intervalMs;
    const timer = window.setTimeout(() => advanceGame(new Date(scheduledAt)), Math.max(0, scheduledAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [ready, multiplayerRole, automaticProgression, eventIntervalSeconds, autoPaused, simulation, tributes]);

  useEffect(() => {
    if (!ready || activeTab !== "creative-simulation" || !automaticProgression || creativeAutoPaused ||
      !creativeSimulation || creativeSimulation.status !== "running") return;
    const intervalMs = getNextEventIntervalSeconds(eventIntervalSeconds, creativeSimulation) * 1000;
    const timer = window.setTimeout(advanceCreativeGame, intervalMs);
    return () => window.clearTimeout(timer);
  }, [ready, activeTab, automaticProgression, eventIntervalSeconds, creativeAutoPaused, creativeSimulation]);
}
