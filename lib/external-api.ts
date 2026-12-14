/**
 * Utility for calling external APIs from the browser.
 * 
 * Utilise la variable d'environnement NEXT_PUBLIC_EXTERNAL_API_URL
 * définie dans .env.local ou sur Cloudflare Pages.
 * 
 * À cause du mode export statique de Next.js (output: "export"),
 * cette fonction ne peut être appelée qu'au runtime dans le navigateur,
 * et non côté serveur (pas de getServerSideProps, pas d'API routes).
 */

export const EXTERNAL_API_BASE_URL = process.env.NEXT_PUBLIC_EXTERNAL_API_URL;

/**
 * Construit l'URL complète pour une endpoint de l'API externe.
 * 
 * @param endpoint La endpoint de l'API (ex: "status", "parties", etc.)
 * @returns L'URL complète
 */
export function getExternalApiUrl(endpoint: string): string {
  const base = EXTERNAL_API_BASE_URL;
  if (!base) {
    throw new Error("NEXT_PUBLIC_EXTERNAL_API_URL n'est pas défini. Vérifiez vos variables d'environnement.");
  }
  // S'assurer que l'URL se termine par / et que l'endpoint commence proprement
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;
  return `${cleanBase}${cleanEndpoint}`;
}

/**
 * Effectue un GET vers l'API externe.
 * 
 * @param endpoint La endpoint de l'API
 * @param init Options de fetch supplémentaires
 * @returns La réponse parsée en JSON
 * 
 * @example
 * const data = await fetchExternalGet("status");
 */
export async function fetchExternalGet(
  endpoint: string,
  init: RequestInit = {}
): Promise<any> {
  const url = getExternalApiUrl(endpoint);
  
  const defaultInit: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
    ...init,
  };
  
  const response = await fetch(url, defaultInit);
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Erreur ${response.status} lors de l'appel à ${url}: ${errorText}`
    );
  }
  
  return response.json();
}

/**
 * Effectue un POST vers l'API externe.
 * 
 * @param endpoint La endpoint de l'API
 * @param data Données à envoyer en JSON
 * @param init Options de fetch supplémentaires
 * @returns La réponse parsée en JSON
 * 
 * @example
 * const result = await fetchExternalPost("actions", { action: "save", data });
 */
export async function fetchExternalPost(
  endpoint: string,
  data: unknown,
  init: RequestInit = {}
): Promise<any> {
  const url = getExternalApiUrl(endpoint);
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    body: JSON.stringify(data),
    ...init,
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Erreur ${response.status} lors du POST à ${url}: ${errorText}`
    );
  }
  
  return response.json();
}

/**
 * Vérifie si la URL de l'API externe est configurée.
 */
export function isExternalApiConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_EXTERNAL_API_URL);
}