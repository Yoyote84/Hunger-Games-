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

export function createSponsorshipState(tributes: readonly Pick<Tribute, "id">[]): SimulationState["sponsorship"] {
  const fundsByTribute = Object.fromEntries(tributes.map((tribute) => [tribute.id, 0]));
  const mentors: Record<string, string> = {};
  for (let district = 1; district <= 12; district += 1) {
    mentors[String(district)] = district === 12 ? "Haymitch Abernathy" : "Mentor du District " + district;
  }
  return { fundsByTribute, mentors, contributions: [], deliveries: [] };
}

export function contributeToTribute(
  current: SimulationState,
  tributeId: string,
  sponsorName: string,
  amount: number,
  now = new Date()
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") throw new Error("Les sponsors ne peuvent soutenir un tribut qu'avant la fin des Jeux.");
  const tribute = current.roster.find((entry) => entry.tributeId === tributeId);
  if (!tribute || !tribute.alive) throw new Error("Ce tribut n'est pas vivant dans l'arène.");
  const donor = sponsorName.trim().slice(0, 48);
  const value = Math.floor(amount);
  if (!donor) throw new Error("Indique un nom de sponsor.");
  if (!Number.isFinite(value) || value < 100 || value > 1000000) throw new Error("Un don doit être compris entre 100 et 1 000 000 crédits.");
  const funds = current.sponsorship.fundsByTribute[tributeId] ?? 0;
  if (funds + value > 1_000_000_000) throw new Error("Le fonds de ce tribut a atteint sa limite.");
  const contribution = {
    id: createId(), sponsorName: donor, tributeId, amount: value,
    day: current.day, createdAt: now.toISOString()
  };
  return {
    ...current,
    sponsorship: {
      ...current.sponsorship,
      fundsByTribute: { ...current.sponsorship.fundsByTribute, [tributeId]: funds + value },
      contributions: [...current.sponsorship.contributions, contribution]
    },
    updatedAt: now.toISOString()
  };
}

export function sendSponsorGift(
  current: SimulationState,
  tribute: Tribute,
  giftId: string,
  mentorName: string,
  now = new Date()
): SimulationState {
  if (current.status !== "running" || current.phase === "terminee") throw new Error("L'arène est fermée : aucun colis ne peut plus être envoyé.");
  const simulated = current.roster.find((entry) => entry.tributeId === tribute.id);
  if (!simulated || !simulated.alive) throw new Error("Le tribut choisi n'est plus en vie.");
  const gift = getSponsorGift(giftId);
  if (!gift) throw new Error("Choisis un cadeau du catalogue.");
  const cost = getSponsorGiftPrice(giftId, current.day);
  const available = current.sponsorship.fundsByTribute[tribute.id] ?? 0;
  if (available < cost) throw new Error("Fonds insuffisants : le colis coûte " + cost.toLocaleString("fr-FR") + " crédits aujourd'hui.");
  const safeMentor = mentorName.trim().slice(0, 48) || "Le mentor du District " + tribute.district;
  const timestamp = now.toISOString();
  const event: SimulationEventLog = {
    id: createId(),
    definitionId: "sponsor_delivery_" + gift.id,
    title: "Un parachute argenté apparaît",
    text: safeMentor + " utilise le fonds des sponsors pour envoyer « " + gift.name + " » à " + tribute.name + ". Un parachute argenté descend du ciel et dépose le colis près du tribut.",
    day: current.day,
    phase: current.phase as SimulationEventLog["phase"],
    sequence: current.sequence + 1,
    participantIds: [tribute.id],
    outcome: "cadeau_sponsor",
    giftId: gift.id,
    giftCost: cost,
    mentorName: safeMentor,
    createdAt: timestamp
  };
  const deliveries = [...current.sponsorship.deliveries, {
    id: event.id, tributeId: tribute.id, giftId: gift.id, giftName: gift.name,
    mentorName: safeMentor, cost, day: current.day, createdAt: timestamp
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
      fundsByTribute: { ...current.sponsorship.fundsByTribute, [tribute.id]: available - cost },
      deliveries
    },
    events: [...current.events, event]
  };
}

export function getSponsorStatBonus(giftIds: readonly string[], stat: StatKey): number {
  return Math.min(5, giftIds.reduce((total, giftId) => total + (getSponsorGift(giftId)?.statBonus?.[stat] ?? 0), 0));
}
