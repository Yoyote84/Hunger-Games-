export const INTRO_VIDEO_PATHS = [
  "/media/Intro/Intro_HungerGames.mp4",
  "/media/Intro/Panem.mp4",
  "/media/Intro/Panem2.mp4",
  "/media/Intro/Panem3.mp4",
  "/media/Intro/Panem4.mp4",
  "/media/Intro/Panem5.mp4",
  "/media/Intro/Panem6.mp4"
] as const;

export const PC_LOCK_VIDEO_PATHS = [
  "/media/Pc%20verrouillage/Mort.mp4",
  "/media/Pc%20verrouillage/Mort1.mp4",
  "/media/Pc%20verrouillage/Mort2.mp4",
  "/media/Pc%20verrouillage/Mort3.mp4",
  "/media/Pc%20verrouillage/Mort4.mp4",
  "/media/Pc%20verrouillage/Mort5.mp4"
] as const;

/** Sélectionne une vidéo au hasard dans une liste, avec des bornes sûres. */
function chooseRandomVideo(paths: readonly string[], random: () => number): string {
  const draw = random();
  if (!Number.isFinite(draw)) return paths[0];

  const index = Math.min(
    paths.length - 1,
    Math.max(0, Math.floor(draw * paths.length))
  );
  return paths[index];
}

/** Choisit une vidéo d'introduction à chaque démarrage du PC. */
export function chooseIntroVideo(random: () => number = Math.random): string {
  return chooseRandomVideo(INTRO_VIDEO_PATHS, random);
}

/**
 * Panem.mp4 est une vidéo verticale (720×1280) : dans la vitre 4:3 du Panem PC,
 * elle ne remplirait qu'une bande centrale étroite. On l'écarte du tirage PC.
 */
export const PC_INTRO_VIDEO_PATHS = INTRO_VIDEO_PATHS.filter(
  (path) => path !== "/media/Intro/Panem.mp4"
);

export function choosePcIntroVideo(random: () => number = Math.random): string {
  return chooseRandomVideo(PC_INTRO_VIDEO_PATHS, random);
}

/** Choisit une vidéo de verrouillage à chaque allumage du PC. */
export function choosePcLockVideo(random: () => number = Math.random): string {
  return chooseRandomVideo(PC_LOCK_VIDEO_PATHS, random);
}
