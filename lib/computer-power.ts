import type { GameState } from "./model.ts";

type SimulationState = GameState["simulation"];

/** Une partie Solo est considérée active uniquement tant que son statut est running. */
export function isLiveSoloSimulation(simulation: SimulationState | null | undefined): boolean {
  return simulation?.origin === "solo" && simulation.status === "running";
}

/** À l'extinction du terminal, seule une partie Solo en direct ramène l'interface à l'accueil. */
export function shouldReturnToHomeAfterPowerOff(simulation: SimulationState | null | undefined): boolean {
  return isLiveSoloSimulation(simulation);
}

/** HUNGER GAMES reprend directement une partie Solo active, sinon ouvre le parcours normal. */
export function getHungerGamesProgramDestination(
  simulation: SimulationState | null | undefined
): "simulation" | "dashboard" {
  return isLiveSoloSimulation(simulation) ? "simulation" : "dashboard";
}
