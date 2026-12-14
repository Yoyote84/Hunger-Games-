"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { PanemTab } from "@/components/navigation/usePanemNavigation";
import type { MultiplayerSession } from "@/components/multiplayer/MultiplayerPanel";
import type { GameState } from "@/lib/model";
import { claimLegacySponsorReserve } from "@/lib/sponsorship";

interface UseMentorDistrictOptions {
  ready: boolean;
  activeTab: PanemTab;
  game: GameState;
  multiplayerSession: MultiplayerSession | null;
  setMentorDistrict: Dispatch<SetStateAction<number | null>>;
  setGame: Dispatch<SetStateAction<GameState>>;
}

/**
 * Reconcile le district du mentor avec la session et la simulation active.
 * Les règles de validation et de récupération de la réserve historique sont conservées.
 */
export default function useMentorDistrict({
  ready,
  activeTab,
  game,
  multiplayerSession,
  setMentorDistrict,
  setGame
}: UseMentorDistrictOptions) {
  useEffect(() => {
    if (!ready) return;
    if (multiplayerSession) {
      setMentorDistrict(multiplayerSession.mentorDistrict);
      return;
    }
    const currentMentorSimulation = activeTab === "creative-simulation"
      ? game.creativeSimulation
      : game.simulation;
    if (!currentMentorSimulation) {
      setMentorDistrict(null);
      return;
    }
    if (currentMentorSimulation.origin === "solo") {
      const personalTributeId = currentMentorSimulation.memorialEligibleTributeIds[0];
      const personalTribute = game.tributes.find((tribute) => tribute.id === personalTributeId)
        ?? currentMentorSimulation.participantTributes.find((tribute) => tribute.id === personalTributeId)
        ?? game.tributes[0];
      const district = personalTribute?.district ?? NaN;
      const represented = currentMentorSimulation.participantTributes.some((tribute) =>
        tribute.district === district && currentMentorSimulation.roster.some((entry) => entry.tributeId === tribute.id)
      );
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented;
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && currentMentorSimulation.sponsorship.legacyReserve) {
        setGame((current) => current.simulation
          ? { ...current, simulation: claimLegacySponsorReserve(current.simulation, district) }
          : current);
      }
      return;
    }
    try {
      const stored = window.localStorage.getItem("hunger-games-mentor-district:" + currentMentorSimulation.id);
      const district = stored ? Number(stored) : NaN;
      const represented = new Set(currentMentorSimulation.roster.map((entry) =>
        currentMentorSimulation.participantTributes.find((tribute) => tribute.id === entry.tributeId)?.district
      ));
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented.has(district);
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && currentMentorSimulation.sponsorship.legacyReserve) {
        const creativeSimulationActive = activeTab === "creative-simulation";
        setGame((current) => {
          const selectedSimulation = creativeSimulationActive ? current.creativeSimulation : current.simulation;
          if (!selectedSimulation) return current;
          const claimed = claimLegacySponsorReserve(selectedSimulation, district);
          return creativeSimulationActive
            ? { ...current, creativeSimulation: claimed }
            : { ...current, simulation: claimed };
        });
      }
    } catch {
      setMentorDistrict(null);
    }
  }, [ready, activeTab, game.simulation?.id, game.creativeSimulation?.id, multiplayerSession]);
}
