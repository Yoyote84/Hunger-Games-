import type { EditionArchiveRecord, RelationshipChange, SimulationState } from "../tributes/model.ts";

export function archiveCompletedEdition(
  current: readonly EditionArchiveRecord[],
  simulation: SimulationState,
  archivedAt = new Date()
): EditionArchiveRecord[] {
  if (simulation.status !== "finished" || simulation.phase !== "terminee") return [...current];
  if (current.some((entry) => entry.id === simulation.id)) return [...current];
  const snapshot = JSON.parse(JSON.stringify(simulation)) as SimulationState;
  return [...current, { id: simulation.id, archivedAt: archivedAt.toISOString(), simulation: snapshot }]
    .slice(-500);
}

export interface EditionChronicle {
  editionId: string;
  startedAt: string;
  endedAt: string;
  origin: SimulationState["origin"];
  arenaName: string;
  biomeName: string;
  winnerName: string | null;
  days: Array<{
    day: number;
    events: Array<{ sequence: number; phase: string; title: string; text: string; participants: string[]; outcome: string; relationshipChange?: RelationshipChange }>;
  }>;
  finalStandings: Array<{ tributeId: string; name: string; district: number; alive: boolean; kills: number; condition: string }>;
  sponsorDeliveries: SimulationState["sponsorship"]["deliveries"];
  alliances: SimulationState["alliances"];
}

export function buildEditionChronicle(simulation: SimulationState): EditionChronicle {
  const names = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const days = new Map<number, EditionChronicle["days"][number]["events"]>();
  for (const event of simulation.events) {
    const entries = days.get(event.day) ?? [];
    entries.push({
      sequence: event.sequence,
      phase: event.phase,
      title: event.title,
      text: event.text,
      participants: event.participantIds.map((id) => names.get(id)?.name ?? "Tribut inconnu"),
      outcome: event.outcome,
      ...(event.relationshipChange ? { relationshipChange: { ...event.relationshipChange, memberIds: [...event.relationshipChange.memberIds] as [string, string] } } : {})
    });
    days.set(event.day, entries);
  }
  return {
    editionId: simulation.id,
    startedAt: simulation.startedAt,
    endedAt: simulation.updatedAt,
    origin: simulation.origin,
    arenaName: simulation.arena.arenaName,
    biomeName: simulation.arena.biomeName,
    winnerName: simulation.winnerTributeId ? names.get(simulation.winnerTributeId)?.name ?? null : null,
    days: [...days.entries()].sort((a, b) => a[0] - b[0]).map(([day, events]) => ({
      day,
      events: events.sort((a, b) => a.sequence - b.sequence)
    })),
    finalStandings: simulation.roster.map((entry) => {
      const tribute = names.get(entry.tributeId);
      return {
        tributeId: entry.tributeId,
        name: tribute?.name ?? "Tribut inconnu",
        district: tribute?.district ?? 0,
        alive: entry.alive,
        kills: entry.kills,
        condition: entry.condition
      };
    }).sort((a, b) => Number(b.alive) - Number(a.alive) || b.kills - a.kills),
    sponsorDeliveries: simulation.sponsorship.deliveries,
    alliances: simulation.alliances
  };
}
