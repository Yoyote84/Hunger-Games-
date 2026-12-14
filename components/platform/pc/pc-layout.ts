export const PANEM_PC_DESIGN_WIDTH = 1600;
export const PANEM_PC_DESIGN_HEIGHT = 900;
/** Le PC peut s'agrandir légèrement, mais ne s'étire jamais au-delà de 125 %. */
export const PANEM_PC_MAX_SCALE = 1.25;
/**
 * Réserve une marge de sécurité autour du châssis pour les barres du navigateur,
 * les arrondis de viewport et les zones réellement visibles sur Chromebook.
 * Le châssis entier conserve toujours son unique facteur d'échelle.
 */
export const PANEM_PC_VIEWPORT_WIDTH_USAGE = 0.96;
export const PANEM_PC_VIEWPORT_HEIGHT_USAGE = 0.90;

/**
 * Calcule un facteur uniforme à partir de la zone réellement disponible.
 * La marge évite que le boîtier ou ses extensions touchent/coupent les bords
 * lorsque le navigateur Chromebook réduit la hauteur utile de la fenêtre.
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
