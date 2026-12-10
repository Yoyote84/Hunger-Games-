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

/** Choisit une vidéo de verrouillage à chaque allumage du PC. */
export function choosePcLockVideo(random: () => number = Math.random): string {
  return chooseRandomVideo(PC_LOCK_VIDEO_PATHS, random);
}
