import { createId, emptyTribute, type Tribute } from "./model.ts";
import { getDistrictProfile } from "./districts.ts";
import { safeRandom, type RandomSource } from "../arenas/arena.ts";
import { generateTributeBiography } from "./tribute-biography.ts";

const FIRST_NAMES = [
  "Aline", "Alma", "Anouk", "Ariane", "Basile", "Célian", "Clara", "Dorian",
  "Élie", "Éloi", "Estelle", "Faustine", "Gabriel", "Héloïse", "Ilan", "Inès",
  "Isaac", "Jade", "Jonas", "Léonie", "Livia", "Lou", "Maël", "Marius",
  "Mila", "Nils", "Noé", "Nora", "Olympe", "Robin", "Salomé", "Sacha",
  "Solène", "Thaïs", "Tilio", "Violette", "Yanis", "Yuna", "Zélie", "Adèle",
  "Augustin", "Côme", "Elena", "Lazare", "Malo", "Nina", "Soren", "Tess"
] as const;

const FAMILY_NAMES = [
  "Aubier", "Borel", "Cendre", "Delmas", "Dorléac", "Érable", "Fauvel",
  "Gervais", "Harel", "Joubert", "Lenoir", "Marceau", "Noiret", "Orme",
  "Perrin", "Rivière", "Sorel", "Valette", "Varenne", "Vidal", "Aubry",
  "Bellier", "Clerval", "Delaunay", "Fournier", "Garnier", "Lacombe",
  "Mercier", "Morel", "Renard", "Roussel", "Serin", "Tissot", "Vasseur"
] as const;

const TRAIT_BANK = [
  "Observateur", "Prudent", "Loyal", "Méfiant", "Inventif", "Patient",
  "Impulsif", "Solidaire", "Discret", "Déterminé", "Rêveur", "Méthodique",
  "Protecteur", "Curieux", "Rusé", "Courageux", "Réservé", "Persévérant",
  "Charismatique", "Indépendant", "Empathique", "Stratège", "Farouche",
  "Ingénieux", "Calme", "Fier", "Adaptable", "Obstiné", "Diplomate"
] as const;

const DISTRICT_SKILLS: Record<number, readonly string[]> = {
  1: ["repérer les détails et reconnaître la valeur des objets", "négocier et maîtriser son apparence"],
  2: ["travailler la pierre et garder son équilibre", "porter des charges et se défendre"],
  3: ["comprendre les mécanismes et réparer les petits appareils", "observer les systèmes et leurs failles"],
  4: ["lire les courants et manier les cordages", "nager longtemps et retenir sa respiration"],
  5: ["repérer les variations d'énergie et comprendre les installations", "rester prudent près des machines"],
  6: ["lire les itinéraires et mémoriser les trajets", "se déplacer avec peu de bruit"],
  7: ["reconnaître les arbres et se déplacer en forêt", "travailler le bois et fabriquer des outils simples"],
  8: ["réparer les tissus et travailler avec précision", "faire des nœuds et improviser des liens"],
  9: ["connaître les récoltes et reconnaître les graines", "évaluer les réserves et économiser les vivres"],
  10: ["comprendre le comportement des animaux", "repérer les traces et garder son calme"],
  11: ["reconnaître les plantes et les saisons", "s'orienter dans les champs et les vergers"],
  12: ["reconnaître les galeries et les roches", "avancer dans l'obscurité et économiser ses forces"]
};

const STAT_BASES: Record<number, readonly number[]> = {
  1: [5, 6, 6, 5, 8, 6], 2: [8, 5, 5, 7, 5, 4], 3: [4, 6, 9, 5, 5, 8],
  4: [5, 8, 5, 8, 5, 6], 5: [5, 6, 8, 6, 5, 7], 6: [5, 8, 6, 7, 5, 8],
  7: [6, 7, 5, 8, 4, 7], 8: [4, 7, 7, 6, 6, 8], 9: [6, 5, 5, 8, 5, 5],
  10: [8, 5, 5, 7, 5, 4], 11: [5, 7, 6, 8, 6, 6], 12: [7, 5, 6, 8, 4, 7]
};

const STAT_KEYS = ["force", "agilite", "intelligence", "survie", "charisme", "discretion"] as const;

function pick<T>(items: readonly T[], random: RandomSource): T {
  return items[Math.floor(safeRandom(random) * items.length)];
}

function uniqueName(random: RandomSource, used: Set<string>, district: number, index: number): string {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const candidate = pick(FIRST_NAMES, random) + " " + pick(FAMILY_NAMES, random);
    if (!used.has(candidate)) {
      used.add(candidate);
      return candidate;
    }
  }
  const fallback = "Tribut " + String(district).padStart(2, "0") + "-" + String(index + 1).padStart(2, "0");
  used.add(fallback);
  return fallback;
}

function generatedPortrait(name: string, district: number): string {
  const profile = getDistrictProfile(district);
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${profile.deep}"/><stop offset="1" stop-color="#101c29"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/><circle cx="150" cy="112" r="58" fill="${profile.accent}" opacity=".28"/><path d="M42 300c7-74 47-112 108-112s101 38 108 112" fill="${profile.accent}" opacity=".42"/><circle cx="150" cy="119" r="43" fill="#d7d0c4" opacity=".8"/><path d="M103 111c5-53 93-64 94 0-25-14-61-19-94 0" fill="#1e2935"/><text x="150" y="270" text-anchor="middle" fill="#f3ead9" font-family="Arial,sans-serif" font-size="27" letter-spacing="3">${initials}</text><text x="150" y="28" text-anchor="middle" fill="${profile.accent}" font-family="Arial,sans-serif" font-size="12" letter-spacing="3">DISTRICT ${String(district).padStart(2, "0")}</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function generatedStats(district: number, random: RandomSource): Tribute["stats"] {
  const bases = STAT_BASES[district] ?? STAT_BASES[12];
  return Object.fromEntries(STAT_KEYS.map((key, index) => {
    const variation = Math.floor(safeRandom(random) * 5) - 2;
    return [key, Math.min(10, Math.max(0, bases[index] + variation))];
  })) as Tribute["stats"];
}

function createGeneratedTribute(
  district: number,
  index: number,
  random: RandomSource,
  usedNames: Set<string>
): Tribute {
  const profile = getDistrictProfile(district);
  const name = uniqueName(random, usedNames, district, index);
  const age = 12 + Math.floor(safeRandom(random) * 7);
  const traits = [...new Set([pick(TRAIT_BANK, random), pick(TRAIT_BANK, random), pick(TRAIT_BANK, random)])].slice(0, 2);
  const skills = DISTRICT_SKILLS[district] ?? DISTRICT_SKILLS[12];
  const talent = pick(skills, random);
  const temperament = pick([
    "préfère observer avant d'agir",
    "fait confiance à son instinct",
    "cherche d'abord à protéger les plus faibles",
    "se montre calme même lorsqu'il doute",
    "a tendance à prendre des risques pour comprendre",
    "accorde difficilement sa confiance"
  ], random);
  const tribute: Tribute = {
    ...emptyTribute(district),
    id: createId(),
    selectedForGame: true,
    name,
    age,
    district,
    pronouns: safeRandom(random) < 0.5 ? "elle" : "il",
    portrait: generatedPortrait(name, district),
    description: `${name}, âgé(e) de ${age} ans, a grandi dans le District ${String(district).padStart(2, "0")}, au milieu de ${profile.industry.toLocaleLowerCase("fr")}. ${name.split(" ")[0]} ${temperament} et sait ${talent}.`,
    stats: generatedStats(district, random),
    traits,
    relations: []
  };
  return tribute;
}

/**
 * Crée les adversaires d'une partie Solo rapide sans les ajouter au registre personnel.
 * Le personnage du joueur est inclus dans une répartition équilibrée de 2 ou 4 tributs par district.
 */
export function generateQuickSoloRoster(
  player: Tribute,
  generatedCount: 23 | 47,
  random: RandomSource = Math.random
): Tribute[] {
  if (generatedCount !== 23 && generatedCount !== 47) {
    throw new Error("Le nombre de tributs générés doit être 23 ou 47.");
  }
  if (!player.name.trim() || !Number.isInteger(player.district) || player.district < 1 || player.district > 12) {
    throw new Error("Le personnage du joueur doit avoir un nom et un district valide.");
  }
  const perDistrict = generatedCount === 23 ? 2 : 4;
  const usedNames = new Set<string>([player.name]);
  const roster: Tribute[] = [{
    ...player,
    selectedForGame: true,
    stats: { ...player.stats },
    traits: [...player.traits],
    relations: player.relations.map((relation) => ({ ...relation })),
    ...(player.biography ? { biography: [...player.biography] } : {})
  }];
  let sequence = 0;
  for (let district = 1; district <= 12; district += 1) {
    const missing = perDistrict - (player.district === district ? 1 : 0);
    for (let index = 0; index < missing; index += 1) {
      roster.push(createGeneratedTribute(district, sequence++, random, usedNames));
    }
  }
  const biographyRoster = [...roster];
  return roster.map((tribute) => {
    if (tribute.id === player.id) return tribute;
    return {
      ...tribute,
      biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), random, biographyRoster)
    };
  });
}


/** Complète une sélection Créative avec exactement le nombre d'adversaires demandé. */
export function generateCreativeRoster(
  createdTributes: readonly Tribute[],
  generatedCount: number,
  random: RandomSource = Math.random
): Tribute[] {
  const selected = createdTributes.filter((tribute) =>
    tribute.selectedForGame && typeof tribute.name === "string" && tribute.name.trim().length > 0
  );
  if (selected.length < 2) throw new Error("Sélectionne au moins deux tributs créés avant de compléter l'arène.");
  if (!Number.isInteger(generatedCount) || generatedCount < 0 || selected.length + generatedCount > 48) {
    throw new Error("Le nombre total de tributs Créatifs doit rester compris entre 2 et 48.");
  }
  if (new Set(selected.map((tribute) => tribute.id)).size !== selected.length) {
    throw new Error("Chaque tribut Créatif doit posséder un identifiant unique.");
  }
  if (selected.some((tribute) => !Number.isInteger(tribute.district) || tribute.district < 1 || tribute.district > 12)) {
    throw new Error("Chaque tribut Créatif retenu doit appartenir à un district valide.");
  }

  const usedNames = new Set(selected.map((tribute) => tribute.name.trim()));
  const usedIds = new Set(selected.map((tribute) => tribute.id));
  const roster: Tribute[] = selected.map((tribute) => ({
    ...tribute,
    name: tribute.name.trim(),
    selectedForGame: true,
    stats: { ...tribute.stats },
    traits: [...tribute.traits],
    relations: tribute.relations.map((relation) => ({ ...relation })),
    ...(tribute.biography ? { biography: [...tribute.biography] } : {})
  }));
  const districtCounts = Array.from({ length: 12 }, (_, index) =>
    selected.filter((tribute) => tribute.district === index + 1).length
  );

  for (let index = 0; index < generatedCount; index += 1) {
    const minimum = Math.min(...districtCounts);
    const leastPopulated = districtCounts
      .map((count, districtIndex) => ({ count, district: districtIndex + 1 }))
      .filter((entry) => entry.count === minimum)
      .map((entry) => entry.district);
    const district = pick(leastPopulated, random);
    let generated = createGeneratedTribute(district, index, random, usedNames);
    let attempts = 0;
    while (usedIds.has(generated.id) && attempts < 20) {
      generated = { ...generated, id: createId() };
      attempts += 1;
    }
    if (usedIds.has(generated.id)) throw new Error("Impossible de créer un identifiant unique pour un tribut généré.");
    usedIds.add(generated.id);
    districtCounts[district - 1] += 1;
    roster.push(generated);
  }

  return roster.map((tribute) => tribute.biography?.length ? tribute : ({
    ...tribute,
    biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), random, roster)
  }));
}
