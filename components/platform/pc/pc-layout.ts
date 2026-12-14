export const PANEM_PC_DESIGN_WIDTH = 1600;
export const PANEM_PC_DESIGN_HEIGHT = 900;
/** Le châssis peut s'agrandir sur les très grands écrans sans dépasser 150 %. */
export const PANEM_PC_MAX_SCALE = 1.5;

/**
 * Calcule les facteurs d'étalement horizontal et vertical pour que le châssis
 * occupe exactement 100 % du viewport disponible, quelle que soit sa résolution.
 * Le châssis s'adapte à tous les écrans (PC, Chromebook, Android, tablette,
 * paysage ou portrait) sans proportion fixe imposée.
 */
export function getPanemPcScale(width: number, height: number): { sx: number; sy: number } {
  if (
    !Number.isFinite(width)
    || !Number.isFinite(height)
    || width <= 0
    || height <= 0
  ) {
    return { sx: 1, sy: 1 };
  }

  const sx = Math.min(PANEM_PC_MAX_SCALE, width / PANEM_PC_DESIGN_WIDTH);
  const sy = Math.min(PANEM_PC_MAX_SCALE, height / PANEM_PC_DESIGN_HEIGHT);
  return { sx, sy };
}
