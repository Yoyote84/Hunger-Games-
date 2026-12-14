export const PORTRAIT_OUTPUT_SIZE = 640;

/**
 * Normalise une image-portrait déjà sérialisée en data URL vers un vrai fichier carré.
 * Les URL distantes et les valeurs vides sont conservées ; les data URL qui ne peuvent
 * pas être lues sont laissées intactes pour ne jamais casser une sauvegarde existante.
 */
export function normalizePortraitDataUrl(source: string): Promise<string> {
  if (!source || !source.toLowerCase().startsWith("data:image/")) return Promise.resolve(source);

  return new Promise((resolve) => {
    const image = new Image();
    image.onerror = () => resolve(source);
    image.onload = () => {
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      if (!width || !height || width === height) {
        resolve(source);
        return;
      }

      const cropSize = Math.min(width, height);
      const cropX = Math.floor((width - cropSize) / 2);
      const cropY = Math.floor((height - cropSize) / 2);
      const canvas = document.createElement("canvas");
      canvas.width = PORTRAIT_OUTPUT_SIZE;
      canvas.height = PORTRAIT_OUTPUT_SIZE;
      const context = canvas.getContext("2d");
      if (!context) {
        resolve(source);
        return;
      }

      try {
        context.fillStyle = "#101722";
        context.fillRect(0, 0, PORTRAIT_OUTPUT_SIZE, PORTRAIT_OUTPUT_SIZE);
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";
        context.drawImage(
          image,
          cropX,
          cropY,
          cropSize,
          cropSize,
          0,
          0,
          PORTRAIT_OUTPUT_SIZE,
          PORTRAIT_OUTPUT_SIZE
        );
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      } catch {
        resolve(source);
      }
    };
    image.src = source;
  });
}

/**
 * Parcourt une sauvegarde de jeu ou une fiche et recadre tous les champs portrait.
 * Cela couvre aussi les instantanés de simulation, les réserves et les commémorations.
 */
export async function normalizePortraitsToSquare<T>(value: T): Promise<T> {
  const cache = new Map<string, string>();

  async function visit(input: unknown): Promise<unknown> {
    if (Array.isArray(input)) return Promise.all(input.map(visit));
    if (!input || typeof input !== "object") return input;

    const entries = await Promise.all(Object.entries(input as Record<string, unknown>).map(async ([key, child]) => {
      if (key === "portrait" && typeof child === "string") {
        const cached = cache.get(child);
        if (cached !== undefined) return [key, cached] as const;
        const normalized = await normalizePortraitDataUrl(child);
        cache.set(child, normalized);
        return [key, normalized] as const;
      }
      return [key, await visit(child)] as const;
    }));

    return Object.fromEntries(entries);
  }

  return await visit(value) as T;
}

/** Compression de secours : même les appels historiques produisent un portrait carré. */
export function compressPortrait(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Le fichier choisi n'est pas une image."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire cette image."));
    reader.onload = async () => {
      try {
        resolve(await normalizePortraitDataUrl(String(reader.result ?? "")));
      } catch {
        reject(new Error("Impossible de préparer ce portrait."));
      }
    };
    reader.readAsDataURL(file);
  });
}
