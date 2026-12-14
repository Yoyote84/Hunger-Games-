/**
 * Aleatoire reproductible pour les éditions de L’Expiation.
 *
 * Le cœur Mulberry32 est adapté de tiagomaciels/roguelite-core (MIT),
 * notamment src/rng/mulberry32.ts et src/rng/hash.ts.
 * Voir THIRD_PARTY_NOTICES.md pour la licence et l'attribution.
 */
export type RandomSource = () => number;

const STEP = 0x6d2b79f5;

export interface SeededRandomStream {
  next: RandomSource;
  get cursor(): number;
}

export function mulberry32(seed: number, offset = 0): SeededRandomStream {
  let t = ((seed >>> 0) + Math.imul(Math.max(0, Math.floor(offset)), STEP)) >>> 0;
  let cursor = Math.max(0, Math.floor(offset));
  return {
    next: () => {
      t = (t + STEP) | 0;
      let value = Math.imul(t ^ (t >>> 15), 1 | t);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      cursor += 1;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
    get cursor() {
      return cursor;
    }
  };
}

export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function stableSimulationId(seed: number, label: string): string {
  return "edition-" + (seed >>> 0).toString(16).padStart(8, "0") + "-" + hashString(label).toString(16).padStart(8, "0");
}

export function normalizeSeed(value: unknown, fallback = 1): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.floor(numeric) >>> 0 : fallback >>> 0;
}
