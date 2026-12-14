export const MULTIPLAYER_MEMORIAL_STORAGE_KEY = "hunger-games-multiplayer:personal-memorial:v1";
export const RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY = "hunger-games-multiplayer:retired-personal-tributes:v1";

/** Lit les identifiants retirés du registre personnel sans bloquer le démarrage si le stockage est indisponible. */
export function readRetiredPersonalTributeIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? Array.from(new Set(parsed.filter((id): id is string => typeof id === "string" && id.trim().length > 0))).slice(-1000)
      : [];
  } catch {
    return [];
  }
}
