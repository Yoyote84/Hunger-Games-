import { createId } from "./model.ts";
import { addInventoryItem } from "./tribute-state.ts";
import type { SimulationEventLog, SimulationState, SponsorDistrictFund, SponsorPresentationState, StatKey, Tribute } from "./model.ts";

export type SponsorGiftCategory = "Eau" | "Nourriture" | "Médecine" | "Outil" | "Arme";
export type SponsorGiftEffect = "eau" | "vivres" | "soin" | "protection" | "outil" | "arme";

export interface SponsorGiftDefinition {
  id: string;
  name: string;
  category: SponsorGiftCategory;
  basePrice: number;
  description: string;
  source: string;
  effect: SponsorGiftEffect;
  statBonus?: Partial<Record<StatKey, number>>;
}

/**
 * Catalogue documenté à partir des cadeaux décrits dans les romans et films.
 * Les articles composés (ex. panier de provisions) restent un seul colis achetable.
 */
export const SPONSOR_GIFTS: readonly SponsorGiftDefinition[] = [
  { id: "water_bottle", name: "Bouteille d'eau potable", category: "Eau", basePrice: 250, description: "Une réserve d'eau sûre pour tenir jusqu'au prochain point d'eau.", source: "10e Jeux et éditions suivantes", effect: "eau", statBonus: { survie: 1 } },
  { id: "apple", name: "Pomme fraîche", category: "Nourriture", basePrice: 180, description: "Un fruit facile à transporter et à manger.", source: "10e Jeux · Ballade", effect: "vivres", statBonus: { survie: 1 } },
  { id: "bread", name: "Pain de ration", category: "Nourriture", basePrice: 220, description: "Une ration de pain simple.", source: "10e Jeux · Ballade", effect: "vivres", statBonus: { survie: 1 } },
  { id: "cheese", name: "Morceau de fromage", category: "Nourriture", basePrice: 360, description: "Un aliment nourrissant qui se conserve quelques jours.", source: "10e et 50e Jeux", effect: "vivres", statBonus: { survie: 1 } },
  { id: "grape_juice", name: "Verre de jus de raisin", category: "Nourriture", basePrice: 420, description: "Une boisson sucrée envoyée aux tributs appréciés du public.", source: "50e Jeux · Lever de soleil sur la moisson", effect: "vivres", statBonus: { survie: 1 } },
  { id: "district_11_bread", name: "Pain en croissant du District 11", category: "Nourriture", basePrice: 720, description: "Un pain de grain sombre offert en signe de solidarité.", source: "74e Jeux · Livre", effect: "vivres", statBonus: { survie: 1 } },
  { id: "district_4_bread", name: "Pain frais du District 4", category: "Nourriture", basePrice: 720, description: "Un pain de district envoyé à une alliance.", source: "75e Jeux · L'Embrasement", effect: "vivres", statBonus: { survie: 1 } },
  { id: "district_3_rolls", name: "Lot de 24 petits pains du District 3", category: "Nourriture", basePrice: 1900, description: "Vingt-quatre petits pains carrés à partager entre alliés.", source: "75e Jeux · L'Embrasement", effect: "vivres", statBonus: { survie: 2 } },
  { id: "goat_cheese", name: "Fromage de chèvre", category: "Nourriture", basePrice: 480, description: "Une portion de fromage frais.", source: "74e Jeux · Livre", effect: "vivres", statBonus: { survie: 1 } },
  { id: "broth", name: "Pot de bouillon chaud", category: "Nourriture", basePrice: 560, description: "Un bouillon réconfortant à boire immédiatement.", source: "74e Jeux · Livre et film", effect: "vivres", statBonus: { survie: 1 } },
  { id: "lamb_stew", name: "Ragoût d'agneau et riz sauvage", category: "Nourriture", basePrice: 2400, description: "Un repas complet et rare venu du Capitole.", source: "74e Jeux · Livre", effect: "vivres", statBonus: { survie: 2 } },
  { id: "provision_basket", name: "Panier de provisions", category: "Nourriture", basePrice: 3200, description: "Un assortiment de petits pains, fromage, pommes et repas préparé.", source: "74e Jeux · Livre", effect: "vivres", statBonus: { survie: 2 } },
  { id: "red_sauce", name: "Petit pot de sauce rouge épicée", category: "Nourriture", basePrice: 520, description: "Un condiment épicé livré avec des pains.", source: "75e Jeux · Livre", effect: "vivres", statBonus: { survie: 1 } },
  { id: "pudding", name: "Portion de pudding", category: "Nourriture", basePrice: 880, description: "Une douceur riche en énergie.", source: "50e Jeux · Lever de soleil sur la moisson", effect: "vivres", statBonus: { survie: 1 } },
  { id: "chocolate", name: "Carré de chocolat", category: "Nourriture", basePrice: 950, description: "Une gourmandise précieuse à partager ou garder.", source: "50e Jeux · Lever de soleil sur la moisson", effect: "vivres", statBonus: { survie: 1 } },
  { id: "milk_carafe", name: "Carafe de lait", category: "Nourriture", basePrice: 1100, description: "Un apport nourrissant, mais dont la provenance peut inspirer la méfiance.", source: "50e Jeux · Livre", effect: "vivres", statBonus: { survie: 1 } },
  { id: "glass_goblet", name: "Gobelet en verre", category: "Outil", basePrice: 300, description: "Un récipient utile pour boire et transporter une petite quantité de liquide.", source: "50e Jeux · Livre", effect: "outil", statBonus: { intelligence: 1 } },
  { id: "burn_ointment", name: "Pommade contre les brûlures", category: "Médecine", basePrice: 1700, description: "Apaise et soigne une blessure due au feu.", source: "74e Jeux · Livre et film", effect: "soin" },
  { id: "fog_ointment", name: "Onguent contre le brouillard toxique", category: "Médecine", basePrice: 2600, description: "Protège la peau irritée par le brouillard empoisonné.", source: "75e Jeux · L'Embrasement", effect: "protection", statBonus: { survie: 2 } },
  { id: "sleep_syrup", name: "Sirop de sommeil", category: "Médecine", basePrice: 1500, description: "Un médicament puissant destiné à provoquer le sommeil ou à faciliter un traitement.", source: "74e Jeux · Livre", effect: "soin" },
  { id: "spile", name: "Robinet d'arbre (spile)", category: "Outil", basePrice: 1600, description: "Un petit outil permettant de recueillir l'eau contenue dans un arbre.", source: "75e Jeux · L'Embrasement", effect: "outil", statBonus: { survie: 2 } },
  { id: "wire_coil", name: "Bobine de fil métallique", category: "Outil", basePrice: 1300, description: "Un fil utile pour bricoler un piège ou un dispositif.", source: "Outils et matériel des Jeux", effect: "outil", statBonus: { intelligence: 2 } },
  { id: "matches", name: "Boîte d'allumettes", category: "Outil", basePrice: 650, description: "De quoi allumer un feu et préparer un abri.", source: "Exemples d'outils de sponsor", effect: "outil", statBonus: { survie: 1 } },
  { id: "binoculars", name: "Jumelles", category: "Outil", basePrice: 2100, description: "Permettent d'observer les alentours sans s'exposer.", source: "Lever de soleil sur la moisson · Équipement décrit", effect: "outil", statBonus: { discretion: 1, intelligence: 1 } },
  { id: "knife", name: "Couteau de survie", category: "Arme", basePrice: 4200, description: "Une lame compacte pour se défendre ou couper des matériaux.", source: "Exemples d'armes de sponsor", effect: "arme", statBonus: { force: 2 } },
  { id: "golden_trident", name: "Trident doré", category: "Arme", basePrice: 18000, description: "Une arme exceptionnelle, envoyée à un tribut particulièrement soutenu.", source: "65e Jeux · Finnick Odair", effect: "arme", statBonus: { force: 4 } }
];

export function getSponsorGift(giftId: string): SponsorGiftDefinition | undefined {
  return SPONSOR_GIFTS.find((gift) => gift.id === giftId);
}

export function getSponsorGiftPrice(giftId: string, day: number): number {
  const gift = getSponsorGift(giftId);
  if (!gift) throw new Error("Ce cadeau sponsor n'existe pas dans le catalogue.");
  const safeDay = Math.max(1, Math.floor(Number.isFinite(day) ? day : 1));
  return Math.ceil(gift.basePrice * Math.pow(1.28, safeDay - 1));
}


export const INITIAL_SPONSOR_CREDITS = 2_000;

function createDistrictFund(balance = INITIAL_SPONSOR_CREDITS, day = 1): SponsorDistrictFund {
  return { balance, totalReceived: balance, totalSpent: 0, transferredIn: 0, transferredOut: 0, lastFundingDay: day };
}

export function createSponsorshipState(
  tributes: readonly Tribute[] = [],
  presentation?: SponsorPresentationState
): SimulationState["sponsorship"] {
  const districts = [...new Set(tributes.map((tribute) => tribute.district))];
  const fundsByDistrict: Record<string, SponsorDistrictFund> = {};
  for (const district of districts) fundsByDistrict[String(district)] = createDistrictFund();
  if (presentation) {
    for (const decision of presentation.decisions) {
      if (!decision.district || decision.allocatedCredits <= 0) continue;
      const fund = fundsByDistrict[String(decision.district)];
      if (!fund) continue;
      fundsByDistrict[String(decision.district)] = {
        ...fund,
        balance: fund.balance + decision.allocatedCredits,
        totalReceived: fund.totalReceived + decision.allocatedCredits
      };
    }
  }
  return { fundsByDistrict, legacyReserve: null, deliveries: [], transfers: [] };
}


interface SponsorProfile {
  name: string;
  focus: string;
  min: number;
  max: number;
  weights: Record<StatKey, number>;
  keywords: readonly string[];
}

const PRE_GAME_SPONSORS: readonly SponsorProfile[] = [
  { name: "Maison Aurelius", focus: "Charisme et popularité", min: 450, max: 1550, weights: { force: 0.20, agilite: 0.35, intelligence: 0.40, survie: 0.35, charisme: 1.80, discretion: 0.15 }, keywords: ["courage", "charisme", "populaire", "scène", "public"] },
  { name: "Fondation Solstice", focus: "Survie et entraide", min: 600, max: 1800, weights: { force: 0.30, agilite: 0.45, intelligence: 0.45, survie: 1.85, charisme: 0.35, discretion: 0.25 }, keywords: ["entraide", "généreux", "protéger", "survie", "famille"] },
  { name: "Cercle des Inventeurs", focus: "Intelligence et ingéniosité", min: 350, max: 1450, weights: { force: 0.15, agilite: 0.40, intelligence: 1.95, survie: 0.45, charisme: 0.30, discretion: 0.60 }, keywords: ["inventif", "intelligent", "stratégie", "curieux", "mécanique"] },
  { name: "Maison de Verre", focus: "Histoires et émotions", min: 500, max: 2100, weights: { force: 0.25, agilite: 0.20, intelligence: 0.45, survie: 0.40, charisme: 1.05, discretion: 0.30 }, keywords: ["histoire", "orphelin", "famille", "courage", "sacrifice", "espoir"] },
  { name: "Les Veilleurs", focus: "Discrétion et sang-froid", min: 300, max: 1300, weights: { force: 0.20, agilite: 0.65, intelligence: 0.95, survie: 0.75, charisme: 0.10, discretion: 1.75 }, keywords: ["discret", "patient", "observateur", "silencieux", "prudent"] },
  { name: "Maison du Trident", focus: "Force et audace", min: 700, max: 1900, weights: { force: 1.90, agilite: 1.15, intelligence: 0.20, survie: 0.45, charisme: 0.55, discretion: 0.10 }, keywords: ["brave", "combat", "audacieux", "force", "défi"] },
  { name: "Mécènes du Capitole", focus: "Profils complets", min: 650, max: 1700, weights: { force: 0.75, agilite: 0.75, intelligence: 0.75, survie: 0.75, charisme: 0.75, discretion: 0.75 }, keywords: ["talent", "prometteur", "polyvalent", "déterminé"] },
  { name: "Compagnie des Moissons", focus: "Détermination et travail", min: 250, max: 1150, weights: { force: 0.65, agilite: 0.65, intelligence: 0.55, survie: 1.10, charisme: 0.30, discretion: 0.45 }, keywords: ["travail", "famille", "déterminé", "courage", "persévérant"] },
  { name: "Salon des Étoiles", focus: "Présence et spectacle", min: 400, max: 1750, weights: { force: 0.30, agilite: 0.45, intelligence: 0.55, survie: 0.30, charisme: 1.95, discretion: 0.10 }, keywords: ["spectacle", "danse", "musique", "artiste", "drôle"] },
  { name: "Atelier des Stratèges", focus: "Anticipation et tactique", min: 500, max: 1650, weights: { force: 0.30, agilite: 0.60, intelligence: 1.85, survie: 0.75, charisme: 0.20, discretion: 0.65 }, keywords: ["stratégie", "calculateur", "plan", "analytique", "astucieux"] }
];

const SPONSOR_STAT_KEYS: readonly StatKey[] = ["force", "agilite", "intelligence", "survie", "charisme", "discretion"];

function sponsorStory(tribute: Tribute): string {
  return [tribute.description, ...(tribute.biography ?? []), ...tribute.traits].join(" ").toLocaleLowerCase("fr");
}

function weightedSponsorScore(
  tribute: Tribute,
  weights: Record<StatKey, number>,
  random: () => number,
  includeStory: readonly string[] = []
): number {
  const statScore = SPONSOR_STAT_KEYS.reduce((total, key) =>
    total + (tribute.stats[key] ?? 5) * (weights[key] ?? 0), 0);
  const story = sponsorStory(tribute);
  const storyScore = includeStory.reduce((total, keyword) =>
    total + (story.includes(keyword.toLocaleLowerCase("fr")) ? 2.5 + random() * 2 : 0), 0);
  return statScore + storyScore + random() * 9;
}

/** Jury et dix mécènes évaluent le même roster avant le départ, avec des préférences différentes. */
export function createSponsorPresentation(
  tributes: readonly Tribute[],
  random: () => number = Math.random,
  now = new Date()
): SponsorPresentationState {
  const candidates = tributes.filter((tribute) => tribute.name.trim().length > 0);
  if (candidates.length < 2 || candidates.length > 48) {
    throw new Error("La présentation aux sponsors exige entre 2 et 48 tributs nommés.");
  }
  if (new Set(candidates.map((tribute) => tribute.id)).size !== candidates.length) {
    throw new Error("Chaque tribut doit posséder une identité unique avant la présentation.");
  }

  const votesByTribute = new Map(candidates.map((tribute) => [tribute.id, 0]));
  for (let vote = 1; vote <= 100; vote += 1) {
    const preferredStat = SPONSOR_STAT_KEYS[(vote - 1) % SPONSOR_STAT_KEYS.length];
    const storyKeywords = vote % 4 === 0
      ? ["famille", "entraide", "sacrifice", "espoir", "orphelin"]
      : vote % 4 === 1
        ? ["courage", "brave", "défi", "audacieux"]
        : vote % 4 === 2
          ? ["inventif", "curieux", "intelligent", "stratégie"]
          : [];
    let favorite = candidates[0];
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const tribute of candidates) {
      const weights = Object.fromEntries(SPONSOR_STAT_KEYS.map((key) => [key, 0.35 + random() * 0.45])) as Record<StatKey, number>;
      const story = sponsorStory(tribute);
      const score = SPONSOR_STAT_KEYS.reduce((total, key) =>
        total + (tribute.stats[key] ?? 5) * weights[key], 0) +
        (tribute.stats[preferredStat] ?? 5) * 1.15 +
        storyKeywords.reduce((total, keyword) =>
          total + (story.includes(keyword) ? 6 + random() * 5 : 0), 0) +
        random() * 12;
      if (score > bestScore) { bestScore = score; favorite = tribute; }
    }
    votesByTribute.set(favorite.id, (votesByTribute.get(favorite.id) ?? 0) + 1);
  }

  const favorites = candidates.map((tribute) => ({
    tributeId: tribute.id,
    name: tribute.name,
    district: tribute.district,
    votes: votesByTribute.get(tribute.id) ?? 0,
    percentage: votesByTribute.get(tribute.id) ?? 0
  })).sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, "fr"));

  const decisions = PRE_GAME_SPONSORS.map((sponsor): SponsorPresentationState["decisions"][number] => {
    if (random() < 0.30) return {
      sponsorName: sponsor.name, focus: sponsor.focus, tributeId: null,
      tributeName: null, district: null, allocatedCredits: 0
    };
    let favorite = candidates[0];
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const tribute of candidates) {
      const score = weightedSponsorScore(tribute, sponsor.weights, random, sponsor.keywords);
      if (score > bestScore) { bestScore = score; favorite = tribute; }
    }
    return {
      sponsorName: sponsor.name, focus: sponsor.focus, tributeId: favorite.id,
      tributeName: favorite.name, district: favorite.district,
      allocatedCredits: sponsor.min + Math.floor(random() * (sponsor.max - sponsor.min + 1))
    };
  });

  return { preparedAt: now.toISOString(), totalVotes: 100, favorites, decisions };
}


export function getSponsorDistrictFund(current: SimulationState, district: number): SponsorDistrictFund | undefined {
  return current.sponsorship.fundsByDistrict[String(district)];
}

/** Attribue l'ancien portefeuille à la réserve du district choisi sur une sauvegarde 0.6.2. */
export function claimLegacySponsorReserve(current: SimulationState, district: number): SimulationState {
  const legacy = current.sponsorship.legacyReserve;
  const existing = getSponsorDistrictFund(current, district);
  if (!legacy || !existing) return current;
  return {
    ...current,
    sponsorship: {
      ...current.sponsorship,
      legacyReserve: null,
      fundsByDistrict: { ...current.sponsorship.fundsByDistrict, [String(district)]: legacy }
    }
  };
}

export function getMentorDistrictLivingCount(current: SimulationState, tributes: readonly Tribute[], district: number): number {
  const ids = new Set(tributes.filter((tribute) => tribute.district === district).map((tribute) => tribute.id));
  return current.roster.filter((entry) => ids.has(entry.tributeId) && entry.alive).length;
}

export function isMentorDistrictEliminated(current: SimulationState, tributes: readonly Tribute[], district: number): boolean {
  const ids = new Set(tributes.filter((tribute) => tribute.district === district).map((tribute) => tribute.id));
  const members = current.roster.filter((entry) => ids.has(entry.tributeId));
  return members.length > 0 && members.every((entry) => !entry.alive);
}

/** Tant qu'un tribut du district du mentor vit, les colis sont réservés à ce district. */
export function getEligibleSponsorTributes(current: SimulationState, tributes: readonly Tribute[], mentorDistrict: number): Tribute[] {
  const livingIds = new Set(current.roster.filter((entry) => entry.alive).map((entry) => entry.tributeId));
  if (current.origin === "multijoueur") {
    return tributes.filter((tribute) => livingIds.has(tribute.id) && tribute.district === mentorDistrict);
  }
  const outsideDistrictUnlocked = isMentorDistrictEliminated(current, tributes, mentorDistrict);
  return tributes.filter((tribute) =>
    livingIds.has(tribute.id) &&
    (outsideDistrictUnlocked ? tribute.district !== mentorDistrict : tribute.district === mentorDistrict)
  );
}

export function getTransferRecipientDistricts(current: SimulationState, tributes: readonly Tribute[], mentorDistrict: number): number[] {
  if (!isMentorDistrictEliminated(current, tributes, mentorDistrict)) return [];
  // Tout mentor inscrit à la partie peut recevoir un transfert, même si son district est déjà éliminé.
  return Object.keys(current.sponsorship.fundsByDistrict)
    .map(Number)
    .filter((district) => Number.isInteger(district) && district !== mentorDistrict)
    .sort((a, b) => a - b);
}

/** Soutien quotidien calculé séparément pour chaque district encore représenté dans l'arène. */
export function getDailySponsorFunding(current: SimulationState, tributes: readonly Tribute[], district: number): number {
  if (current.status !== "running") return 0;
  const living = current.roster.filter((entry) =>
    entry.alive && tributes.find((tribute) => tribute.id === entry.tributeId)?.district === district
  );
  if (living.length === 0) return 0;
  const averageCharisma = living.reduce((total, entry) => {
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    return total + (tribute?.stats.charisme ?? 5);
  }, 0) / living.length;
  const districtKills = current.roster
    .filter((entry) => tributes.find((tribute) => tribute.id === entry.tributeId)?.district === district)
    .reduce((total, entry) => total + entry.kills, 0);
  return 100 + Math.round(averageCharisma * 15) + Math.min(3, districtKills) * 35;
}

/** Verse une fois par jour un soutien indépendant à chaque district qui conserve des tributs vivants. */
export function applyDailySponsorFunding(
  current: SimulationState,
  tributes: readonly Tribute[],
  newDay: number
): SimulationState {
  if (current.status !== "running") return current;
  let changed = false;
  const fundsByDistrict = { ...current.sponsorship.fundsByDistrict };
  for (const [districtKey, fund] of Object.entries(fundsByDistrict)) {
    const district = Number(districtKey);
    if (newDay <= fund.lastFundingDay || getMentorDistrictLivingCount(current, tributes, district) === 0) continue;
    const amount = getDailySponsorFunding(current, tributes, district);
    fundsByDistrict[districtKey] = {
      ...fund,
      balance: fund.balance + amount,
      totalReceived: fund.totalReceived + amount,
      lastFundingDay: newDay
    };
    changed = true;
  }
  return changed ? { ...current, sponsorship: { ...current.sponsorship, fundsByDistrict } } : current;
}

export function getAvailableSponsorGifts(current: SimulationState, mentorDistrict: number): SponsorGiftDefinition[] {
  const balance = getSponsorDistrictFund(current, mentorDistrict)?.balance ?? 0;
  return SPONSOR_GIFTS.filter((gift) => getSponsorGiftPrice(gift.id, current.day) <= balance);
}

/** Le mentor éliminé peut transférer ses crédits vers le fonds d'un autre district vivant. */
export function transferSponsorCredits(
  current: SimulationState,
  tributes: readonly Tribute[],
  fromDistrict: number,
  toDistrict: number,
  amount: number,
  now = new Date()
): SimulationState {
  if (current.status !== "running") throw new Error("Les crédits ne peuvent être transférés qu'avant la fin des Jeux.");
  if (!isMentorDistrictEliminated(current, tributes, fromDistrict)) {
    throw new Error("Le dernier tribut de ton district est encore vivant : les crédits restent réservés à ton district.");
  }
  if (fromDistrict === toDistrict) {
    throw new Error("Choisis un autre mentor de la partie.");
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Indique un montant de crédits valide.");
  const source = getSponsorDistrictFund(current, fromDistrict);
  const destination = getSponsorDistrictFund(current, toDistrict);
  if (!source || !destination) throw new Error("Le fonds du mentor choisi n'existe pas.");
  if (amount > source.balance) throw new Error("Le transfert dépasse les crédits disponibles du District " + fromDistrict + ".");
  const timestamp = now.toISOString();
  const transfer = { id: createId(), fromDistrict, toDistrict, amount, day: current.day, createdAt: timestamp };
  return {
    ...current,
    updatedAt: timestamp,
    sponsorship: {
      ...current.sponsorship,
      fundsByDistrict: {
        ...current.sponsorship.fundsByDistrict,
        [String(fromDistrict)]: { ...source, balance: source.balance - amount, transferredOut: source.transferredOut + amount },
        [String(toDistrict)]: { ...destination, balance: destination.balance + amount, transferredIn: destination.transferredIn + amount }
      },
      transfers: [...current.sponsorship.transfers, transfer]
    }
  };
}

export function sendSponsorGift(
  current: SimulationState,
  tribute: Tribute,
  giftId: string,
  mentorDistrict: number,
  allTributes: readonly Tribute[],
  now = new Date(),
  options: { chargeWallet?: boolean } = {}
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") {
    throw new Error("Les Jeux sont terminés : aucun nouveau colis ne peut être envoyé.");
  }
  const simulated = current.roster.find((entry) => entry.tributeId === tribute.id);
  if (!simulated || !simulated.alive) {
    throw new Error("Ce tribut n'est plus vivant dans l'arène.");
  }
  if (!allTributes.some((entry) => entry.id === tribute.id)) {
    throw new Error("Le tribut sélectionné n'appartient pas à cette simulation.");
  }
  const allowedTargets = getEligibleSponsorTributes(current, allTributes, mentorDistrict);
  if (!allowedTargets.some((entry) => entry.id === tribute.id)) {
    throw new Error(isMentorDistrictEliminated(current, allTributes, mentorDistrict)
      ? "Ce tribut ne peut pas recevoir de cadeau de ce fonds."
      : "Tant qu'un tribut de ton district est vivant, tu peux uniquement aider ton propre district.");
  }
  const gift = getSponsorGift(giftId);
  if (!gift) throw new Error("Choisis un cadeau du catalogue.");
  const cost = getSponsorGiftPrice(giftId, current.day);
  const chargeWallet = options.chargeWallet !== false;
  const mentorFund = getSponsorDistrictFund(current, mentorDistrict);
  if (chargeWallet && !mentorFund) throw new Error("Le fonds du district choisi n'existe pas.");
  if (chargeWallet && mentorFund && cost > mentorFund.balance) {
    throw new Error(
      "Fonds du District " + mentorDistrict + " insuffisants : il reste " +
      mentorFund.balance.toLocaleString("fr-FR") + " crédits, alors que ce colis coûte " +
      cost.toLocaleString("fr-FR") + " crédits."
    );
  }
  const mentorName = "Mentor du District " + mentorDistrict;
  const timestamp = now.toISOString();
  const event: SimulationEventLog = {
    id: createId(),
    definitionId: "sponsor_delivery_" + gift.id,
    title: "Un parachute argenté descend dans l'arène",
    text: "Tu décides, en tant que mentor du District " + mentorDistrict + ", de faire parvenir « " + gift.name + " » à " + tribute.name + ". Les sponsors financent le colis et, sous ton ordre, un parachute argenté descend du ciel pour le déposer tout près du tribut. Valeur du parrainage au jour " + current.day + " : " + cost.toLocaleString("fr-FR") + " crédits.",
    day: current.day,
    phase: current.phase as SimulationEventLog["phase"],
    sequence: current.sequence + 1,
    participantIds: [tribute.id],
    outcome: "cadeau_sponsor",
    giftId: gift.id,
    giftCost: cost,
    mentorName,
    createdAt: timestamp
  };
  const deliveries = [...current.sponsorship.deliveries, {
    id: event.id, tributeId: tribute.id, giftId: gift.id, giftName: gift.name,
    mentorName, cost, day: current.day, createdAt: timestamp
  }];
  return {
    ...current,
    sequence: event.sequence,
    updatedAt: timestamp,
    roster: current.roster.map((entry) => {
      if (entry.tributeId !== tribute.id) return entry;
      return addInventoryItem(entry, gift.id, gift.name, 1, "sponsor", current.sequence + 1);
    }),
    sponsorship: {
      ...current.sponsorship,
      fundsByDistrict: chargeWallet && mentorFund ? {
        ...current.sponsorship.fundsByDistrict,
        [String(mentorDistrict)]: {
          ...mentorFund,
          balance: mentorFund.balance - cost,
          totalSpent: mentorFund.totalSpent + cost
        }
      } : current.sponsorship.fundsByDistrict,
      deliveries
    },
    events: [...current.events, event]
  };
}

export function getSponsorStatBonus(giftIds: readonly string[], stat: StatKey): number {
  return Math.min(5, giftIds.reduce((total, giftId) => total + (getSponsorGift(giftId)?.statBonus?.[stat] ?? 0), 0));
}

/** Un colis n'améliore pas un tribut simplement parce qu'il l'a reçu : seuls les objets équipés comptent. */
export function getEquippedSponsorStatBonus(
  simulated: SimulationState["roster"][number],
  stat: StatKey
): number {
  const equipment = simulated.equipment;
  if (!equipment) return 0;
  const equippedIds = [
    equipment.backpackItemId,
    equipment.weaponItemId,
    equipment.protectionItemId,
    ...equipment.toolItemIds
  ].filter((value): value is string => Boolean(value));
  return getSponsorStatBonus(equippedIds, stat);
}
