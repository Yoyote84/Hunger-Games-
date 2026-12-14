export const PANEM_PC_DESIGN_WIDTH = 1600;
export const PANEM_PC_DESIGN_HEIGHT = 900;
/** Le châssis peut s'agrandir sur les très grands écrans sans dépasser 150 %. */
export const PANEM_PC_MAX_SCALE = 1.5;

/**
 * Calcule un facteur d'échelle unique pour conserver intégralement les proportions
 * du châssis 16:9. Le plus petit facteur entre largeur et hauteur garantit que
 * l'ensemble du PC reste visible et centré, sans étirement horizontal ou vertical.
 */
export function getPanemPcScale(width: number, height: number): number {
  if (
    !Number.isFinite(width)
    || !Number.isFinite(height)
    || width <= 0
    || height <= 0
  ) {
    return 1;
  }

  return Math.min(
    PANEM_PC_MAX_SCALE,
    width / PANEM_PC_DESIGN_WIDTH,
    height / PANEM_PC_DESIGN_HEIGHT
  );
}
