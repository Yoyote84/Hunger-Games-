import { createId } from "./model.ts";
import type { SimulationEventLog, SimulationState, StatKey, Tribute } from "./model.ts";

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

export function createSponsorshipState(): SimulationState["sponsorship"] {
  return {
    balance: INITIAL_SPONSOR_CREDITS,
    totalReceived: INITIAL_SPONSOR_CREDITS,
    totalSpent: 0,
    lastFundingDay: 1,
    deliveries: []
  };
}

/** Soutien quotidien calculé automatiquement : charisme et résultats attirent les sponsors. */
export function getDailySponsorFunding(current: SimulationState, tributes: readonly Tribute[]): number {
  if (current.status !== "running") return 0;
  const living = current.roster.filter((entry) => entry.alive);
  if (living.length === 0) return 0;

  const averageCharisma = living.reduce((total, entry) => {
    const tribute = tributes.find((item) => item.id === entry.tributeId);
    return total + (tribute?.stats.charisme ?? 5);
  }, 0) / living.length;
  const totalKills = current.roster.reduce((total, entry) => total + entry.kills, 0);
  return 250 + Math.round(averageCharisma * 25) + Math.min(3, totalKills) * 80;
}

/** Verse une seule fois le nouveau soutien à l'ouverture d'une journée. */
export function applyDailySponsorFunding(
  current: SimulationState,
  tributes: readonly Tribute[],
  newDay: number
): SimulationState {
  if (current.status !== "running" || newDay <= current.sponsorship.lastFundingDay) return current;
  const amount = getDailySponsorFunding(current, tributes);
  return {
    ...current,
    sponsorship: {
      ...current.sponsorship,
      balance: current.sponsorship.balance + amount,
      totalReceived: current.sponsorship.totalReceived + amount,
      lastFundingDay: newDay
    }
  };
}

/** Seuls les colis intégralement finançables apparaissent dans le sélecteur. */
export function getAvailableSponsorGifts(current: SimulationState): SponsorGiftDefinition[] {
  return SPONSOR_GIFTS.filter((gift) => getSponsorGiftPrice(gift.id, current.day) <= current.sponsorship.balance);
}

const MENTOR_BY_DISTRICT: Record<number, string> = {
  12: "Haymitch Abernathy"
};

export function sendSponsorGift(
  current: SimulationState,
  tribute: Tribute,
  giftId: string,
  now = new Date()
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") {
    throw new Error("Les Jeux sont terminés : aucun nouveau colis ne peut être envoyé.");
  }
  const simulated = current.roster.find((entry) => entry.tributeId === tribute.id);
  if (!simulated || !simulated.alive) {
    throw new Error("Ce tribut n'est plus vivant dans l'arène.");
  }
  const gift = getSponsorGift(giftId);
  if (!gift) throw new Error("Choisis un cadeau du catalogue.");
  const cost = getSponsorGiftPrice(giftId, current.day);
  if (cost > current.sponsorship.balance) {
    throw new Error(
      "Fonds sponsors insuffisants : il reste " +
      current.sponsorship.balance.toLocaleString("fr-FR") + " crédits, alors que ce colis coûte " +
      cost.toLocaleString("fr-FR") + " crédits."
    );
  }
  const mentorName = MENTOR_BY_DISTRICT[tribute.district] ?? "Mentor du District " + tribute.district;
  const timestamp = now.toISOString();
  const event: SimulationEventLog = {
    id: createId(),
    definitionId: "sponsor_delivery_" + gift.id,
    title: "Un parachute argenté descend dans l'arène",
    text: "Un sponsor du Capitole choisit d'envoyer « " + gift.name + " » à " + tribute.name + ". " + mentorName + " organise la livraison : un parachute argenté descend du ciel et dépose le colis tout près du tribut. Valeur du parrainage au jour " + current.day + " : " + cost.toLocaleString("fr-FR") + " crédits.",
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
    roster: current.roster.map((entry) => entry.tributeId !== tribute.id ? entry : {
      ...entry,
      condition: gift.effect === "soin" ? "indemne" : entry.condition,
      sponsorItems: [...entry.sponsorItems, gift.id].slice(-100)
    }),
    sponsorship: {
      ...current.sponsorship,
      balance: current.sponsorship.balance - cost,
      totalSpent: current.sponsorship.totalSpent + cost,
      deliveries
    },
    events: [...current.events, event]
  };
}

export function getSponsorStatBonus(giftIds: readonly string[], stat: StatKey): number {
  return Math.min(5, giftIds.reduce((total, giftId) => total + (getSponsorGift(giftId)?.statBonus?.[stat] ?? 0), 0));
}
