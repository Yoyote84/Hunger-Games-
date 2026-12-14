import type { MemorialRecord, SimulationState, Tribute } from "../tributes/model.ts";

export interface MemorialRecordingOptions {
  /** Le compte courant possède ce tribut dans la session multijoueur. */
  allowMultiplayer?: boolean;
  /** Fiche personnelle complète, utile si le serveur a normalisé des champs facultatifs. */
  personalTribute?: Tribute;
}

/**
 * Ajoute une élimination explicitement autorisée par la simulation.
 * En multijoueur, l'appelant doit confirmer que la fiche appartient au compte courant.
 * Les personnages des autres joueurs, les adversaires générés et le Créatif sont exclus.
 */
export function recordEliminationInMemorial(
  current: readonly MemorialRecord[],
  simulation: SimulationState,
  tributeId: string,
  options: MemorialRecordingOptions = {}
): MemorialRecord[] {
  const soloEligible = simulation.origin === "solo" && simulation.memorialEligibleTributeIds.includes(tributeId);
  const multiplayerEligible = simulation.origin === "multijoueur" && options.allowMultiplayer === true;
  if (!soloEligible && !multiplayerEligible) return [...current];

  const id = simulation.id + ":" + tributeId;
  if (current.some((entry) => entry.id === id)) return [...current];

  const participant = simulation.participantTributes.find((entry) => entry.id === tributeId);
  const personal = options.personalTribute?.id === tributeId ? options.personalTribute : undefined;
  const tribute = participant && personal ? { ...participant, ...personal } : participant ?? personal;
  const event = simulation.events.find((entry) => entry.eliminatedTributeId === tributeId);
  if (!tribute || !event || event.outcome !== "elimination") return [...current];
  if (!simulation.roster.some((entry) => entry.tributeId === tributeId && !entry.alive)) return [...current];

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
    origin: simulation.origin === "multijoueur" ? "multijoueur" : "solo",
    day: event.day,
    phase: event.phase,
    eventTitle: event.title,
    eventText: event.text,
    recordedAt: event.createdAt
  }];
}
