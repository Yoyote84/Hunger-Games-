export const PANEM_PC_DESIGN_WIDTH = 1600;
export const PANEM_PC_DESIGN_HEIGHT = 900;
/** Le châssis peut s'agrandir sur les grands écrans sans dépasser 125 %. */
export const PANEM_PC_MAX_SCALE = 1.25;
/** Le châssis occupe toute la largeur du viewport disponible. */
export const PANEM_PC_VIEWPORT_WIDTH_USAGE = 1.0;
/** Le châssis occupe toute la hauteur du viewport disponible. */
export const PANEM_PC_VIEWPORT_HEIGHT_USAGE = 1.0;

/**
 * Calcule une échelle unique à partir de la zone réellement disponible.
 * Le même facteur s'applique au boîtier, au CRT, aux extensions et aux commandes.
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
    (width * PANEM_PC_VIEWPORT_WIDTH_USAGE) / PANEM_PC_DESIGN_WIDTH,
    (height * PANEM_PC_VIEWPORT_HEIGHT_USAGE) / PANEM_PC_DESIGN_HEIGHT
  );
}
