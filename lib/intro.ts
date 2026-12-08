export const INTRO_VIDEO_PATHS = [
  "/media/Intro_HungerGames.mp4",
  "/media/Panem.mp4",
  "/media/Panem2.mp4",
  "/media/Panem3.mp4",
  "/media/Panem4.mp4",
  "/media/Panem5.mp4",
  "/media/Panem6.mp4"
] as const;

/** Choisit une vidéo indépendamment dans chaque navigateur à chaque chargement du site. */
export function chooseIntroVideo(random: () => number = Math.random): string {
  const draw = random();
  if (!Number.isFinite(draw)) return INTRO_VIDEO_PATHS[0];

  const index = Math.min(
    INTRO_VIDEO_PATHS.length - 1,
    Math.max(0, Math.floor(draw * INTRO_VIDEO_PATHS.length))
  );
  return INTRO_VIDEO_PATHS[index];
}
