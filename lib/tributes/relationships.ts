import type { RelationshipDynamics, RelationshipEffect, Tribute } from "../model.ts";

const EFFECTS: RelationshipEffect[] = [
  "confiance", "solidarite", "trahison", "agression", "reconciliation"
];

export function relationshipPairKey(firstId: string, secondId: string): string {
  return [firstId, secondId].sort().join("::");
}

function initialPair(
  firstId: string,
  secondId: string,
  types: readonly string[]
): RelationshipDynamics {
  const trustValues: number[] = [];
  let tension = 0;
  let familiarity = 0;
  for (const type of types) {
    if (type === "alliance") { trustValues.push(62); tension = Math.max(tension, 8); familiarity += 18; }
    else if (type === "amitie") { trustValues.push(48); tension = Math.max(tension, 5); familiarity += 25; }
    else if (type === "famille") { trustValues.push(78); tension = Math.max(tension, 3); familiarity += 40; }
    else if (type === "rivalite") { trustValues.push(-38); tension = Math.max(tension, 72); familiarity += 16; }
  }
  const trust = trustValues.length
    ? Math.round(trustValues.reduce((sum, value) => sum + value, 0) / trustValues.length)
    : 0;
  const members = [firstId, secondId].sort() as [string, string];
  return {
    memberIds: members,
    trust: Math.max(-100, Math.min(100, trust)),
    tension: Math.max(0, Math.min(100, tension)),
    familiarity: Math.max(0, Math.min(100, familiarity)),
    sharedActs: 0,
    lastInteractionSequence: 0,
    lastEffect: null
  };
}

export function createInitialRelationshipDynamics(tributes: readonly Tribute[]): RelationshipDynamics[] {
  const pairs = new Map<string, { firstId: string; secondId: string; types: Set<string> }>();
  const known = new Set(tributes.map((tribute) => tribute.id));
  for (const tribute of tributes) {
    for (const relation of tribute.relations ?? []) {
      if (!known.has(relation.targetId) || relation.targetId === tribute.id) continue;
      const members = [tribute.id, relation.targetId].sort();
      const key = members.join("::");
      const entry = pairs.get(key) ?? { firstId: members[0], secondId: members[1], types: new Set<string>() };
      entry.types.add(relation.type);
      pairs.set(key, entry);
    }
  }
  return [...pairs.values()]
    .sort((left, right) => relationshipPairKey(left.firstId, left.secondId).localeCompare(relationshipPairKey(right.firstId, right.secondId)))
    .map((pair) => initialPair(pair.firstId, pair.secondId, [...pair.types]));
}

export function getInitialRelationshipDynamics(
  tributes: readonly Tribute[],
  firstId: string,
  secondId: string
): RelationshipDynamics {
  const first = tributes.find((tribute) => tribute.id === firstId);
  const second = tributes.find((tribute) => tribute.id === secondId);
  const types = new Set([
    ...(first?.relations.filter((relation) => relation.targetId === secondId).map((relation) => relation.type) ?? []),
    ...(second?.relations.filter((relation) => relation.targetId === firstId).map((relation) => relation.type) ?? [])
  ]);
  return initialPair(firstId, secondId, [...types]);
}

export function normalizeRelationshipDynamics(
  value: unknown,
  tributes: readonly Tribute[]
): RelationshipDynamics[] {
  const known = new Set(tributes.map((tribute) => tribute.id));
  const result = new Map<string, RelationshipDynamics>(
    createInitialRelationshipDynamics(tributes).map((entry) => [
      relationshipPairKey(entry.memberIds[0], entry.memberIds[1]), entry
    ])
  );
  if (Array.isArray(value)) {
    for (const candidate of value.slice(0, 1128)) {
      if (!candidate || typeof candidate !== "object") continue;
      const raw = candidate as Partial<RelationshipDynamics>;
      if (!Array.isArray(raw.memberIds) || raw.memberIds.length !== 2) continue;
      const [first, second] = raw.memberIds;
      if (typeof first !== "string" || typeof second !== "string" || first === second ||
          !known.has(first) || !known.has(second)) continue;
      const members = [first, second].sort() as [string, string];
      const key = relationshipPairKey(first, second);
      const effect = EFFECTS.includes(raw.lastEffect as RelationshipEffect)
        ? raw.lastEffect as RelationshipEffect
        : null;
      result.set(key, {
        memberIds: members,
        trust: finiteClamp(raw.trust, -100, 100, 0),
        tension: finiteClamp(raw.tension, 0, 100, 0),
        familiarity: finiteClamp(raw.familiarity, 0, 100, 0),
        sharedActs: finiteInteger(raw.sharedActs, 0, 100000, 0),
        lastInteractionSequence: finiteInteger(raw.lastInteractionSequence, 0, 100000000, 0),
        lastEffect: effect
      });
    }
  }
  return [...result.values()].sort((left, right) =>
    relationshipPairKey(left.memberIds[0], left.memberIds[1]).localeCompare(
      relationshipPairKey(right.memberIds[0], right.memberIds[1])
    )
  );
}

function finiteClamp(value: unknown, min: number, max: number, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

function finiteInteger(value: unknown, min: number, max: number, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, Math.floor(number))) : fallback;
}
