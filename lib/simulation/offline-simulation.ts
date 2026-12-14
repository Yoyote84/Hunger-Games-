import type { GameState } from "../tributes/model.ts";
import { advanceSimulation, getNextEventIntervalSeconds } from "./narrative.ts";
import { recordEliminationInMemorial } from "../panem/memorial.ts";
import { archiveCompletedEdition } from "../archives/edition-archive.ts";

export interface OfflineCatchUpResult {
  game: GameState;
  ticksAdvanced: number;
}

/**
 * Rejoue au redémarrage les événements Solo dont l’échéance est passée.
 * Le navigateur ne tourne pas PC éteint : la chronologie est reconstituée depuis updatedAt.
 * Le plafond évite de bloquer le démarrage ; les échéances restantes sont ensuite rattrapées
 * progressivement par le minuteur normal.
 */
export function catchUpSoloSimulationAfterShutdown(
  game: GameState,
  now = new Date(),
  random?: () => number,
  maxTicks = 300
): OfflineCatchUpResult {
  const initial = game.simulation;
  if (!initial || initial.status !== "running" || initial.origin !== "solo") {
    return { game, ticksAdvanced: 0 };
  }
  const baseIntervalSeconds = Math.max(8, Math.min(60, Math.round(game.settings.eventIntervalSeconds)));
  let lastUpdate = Date.parse(initial.updatedAt);
  if (!Number.isFinite(lastUpdate) || now.getTime() <= lastUpdate || maxTicks <= 0) {
    return { game, ticksAdvanced: 0 };
  }

  let restored = game;
  let ticksAdvanced = 0;
  while (ticksAdvanced < maxTicks) {
    const current = restored.simulation;
    if (!current || current.status !== "running" || current.origin !== "solo") break;
    const intervalMs = getNextEventIntervalSeconds(baseIntervalSeconds, current) * 1000;
    if (now.getTime() < lastUpdate + intervalMs) break;
    const previousEventCount = current.events.length;
    const eventAt = new Date(lastUpdate + intervalMs);
    const nextSimulation = advanceSimulation(current, current.participantTributes, random, eventAt);
    const newestEvent = nextSimulation.events.length > previousEventCount
      ? nextSimulation.events[nextSimulation.events.length - 1]
      : undefined;
    let memorial = restored.memorial;
    let tributes = restored.tributes;
    if (newestEvent?.outcome === "elimination" && newestEvent.eliminatedTributeId) {
      const updatedMemorial = recordEliminationInMemorial(memorial, nextSimulation, newestEvent.eliminatedTributeId);
      if (updatedMemorial.length > memorial.length) {
        memorial = updatedMemorial;
        tributes = tributes.filter((tribute) => tribute.id !== newestEvent.eliminatedTributeId);
      }
    }
    const nextUpdatedAt = Date.parse(nextSimulation.updatedAt);
    if (!Number.isFinite(nextUpdatedAt) || nextUpdatedAt <= lastUpdate) break;
    lastUpdate = nextUpdatedAt;
    const completedEditions = nextSimulation.status === "finished"
      ? archiveCompletedEdition(restored.completedEditions ?? [], nextSimulation, eventAt)
      : restored.completedEditions ?? [];
    restored = { ...restored, simulation: nextSimulation, memorial, tributes, completedEditions };
    ticksAdvanced += 1;
    if (nextSimulation.status !== "running") break;
  }
  return { game: restored, ticksAdvanced };
}
