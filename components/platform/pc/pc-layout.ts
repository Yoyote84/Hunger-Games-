export const PANEM_PC_DESIGN_WIDTH = 1600;
export const PANEM_PC_DESIGN_HEIGHT = 900;
/** Le PC peut s'agrandir légèrement, mais ne s'étire jamais au-delà de 125 %. */
export const PANEM_PC_MAX_SCALE = 1.25;

/**
 * Calcule un unique facteur pour tout le châssis Panem.
 * Les rapports largeur/hauteur restent identiques : aucun enfant n'est
 * redimensionné indépendamment en fonction des dimensions de la fenêtre.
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
