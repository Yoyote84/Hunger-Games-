export const INTRO_VIDEO_PATHS = [
  "/media/Intro/Intro_HungerGames.mp4",
  "/media/Intro/Panem.mp4",
  "/media/Intro/Panem2.mp4",
  "/media/Intro/Panem3.mp4",
  "/media/Intro/Panem4.mp4",
  "/media/Intro/Panem5.mp4",
  "/media/Intro/Panem6.mp4"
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
