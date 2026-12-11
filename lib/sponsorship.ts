import { createId } from "./model.ts";
import type { SimulationEventLog, SimulationState, SponsorDistrictFund, StatKey, Tribute } from "./model.ts";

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

export function createSponsorshipState(tributes: readonly Tribute[] = []): SimulationState["sponsorship"] {
  const districts = [...new Set(tributes.map((tribute) => tribute.district))];
  const fundsByDistrict: Record<string, SponsorDistrictFund> = {};
  for (const district of districts) fundsByDistrict[String(district)] = createDistrictFund();
  return { fundsByDistrict, legacyReserve: null, deliveries: [], transfers: [] };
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
  now = new Date(),
  options: { chargeWallet?: boolean } = {}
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
  now = new Date()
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
    roster: current.roster.map((entry) => entry.tributeId !== tribute.id ? entry : {
      ...entry,
      condition: gift.effect === "soin" ? "indemne" : entry.condition,
      sponsorItems: [...entry.sponsorItems, gift.id].slice(-100)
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
