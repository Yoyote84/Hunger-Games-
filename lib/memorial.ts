import type { MemorialRecord, SimulationState } from "./model.ts";

/**
 * Ajoute uniquement une élimination explicitement autorisée par la simulation.
 * L'identifiant de l'édition et du tribut sert de clé d'idempotence.
 */
export function recordEliminationInMemorial(
  current: readonly MemorialRecord[],
  simulation: SimulationState,
  tributeId: string
): MemorialRecord[] {
  if (simulation.origin !== "solo" || !simulation.memorialEligibleTributeIds.includes(tributeId)) return [...current];
  const id = simulation.id + ":" + tributeId;
  if (current.some((entry) => entry.id === id)) return [...current];
  const tribute = simulation.participantTributes.find((entry) => entry.id === tributeId);
  const event = simulation.events.find((entry) => entry.eliminatedTributeId === tributeId);
  if (!tribute || !event || event.outcome !== "elimination") return [...current];
  return [...current, {
    id,
    tribute: {
      ...tribute,
      stats: { ...tribute.stats },
      traits: [...tribute.traits],
      relations: tribute.relations.map((relation) => ({ ...relation })),
      ...(tribute.biography ? { biography: [...tribute.biography] } : {})
    },
    district: tribute.district,
    simulationId: simulation.id,
    day: event.day,
    phase: event.phase,
    eventTitle: event.title,
    eventText: event.text,
    recordedAt: event.createdAt
  }];
}
