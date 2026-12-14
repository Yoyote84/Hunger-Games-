import type { EquipmentLoadout, SimulationState, SimulatedTribute, Tribute } from "../tributes/model.ts";
import { getItemProfile, healWounds } from "../tributes/tribute-state.ts";

function assertMentorAuthority(
  state: SimulationState,
  tribute: Tribute,
  mentorDistrict: number,
  allTributes: readonly Tribute[]
): SimulatedTribute {
  if (state.status !== "running") throw new Error("Les Jeux sont terminés.");
  if (!Number.isInteger(mentorDistrict) || mentorDistrict < 1 || mentorDistrict > 12) throw new Error("District mentor invalide.");
  if (tribute.district !== mentorDistrict || !allTributes.some((entry) => entry.id === tribute.id)) {
    throw new Error("Un mentor ne peut intervenir que sur les tributs de son propre district.");
  }
  if (state.origin !== "multijoueur" && state.mentorDistrict !== mentorDistrict) {
    throw new Error("Ce district n'est pas celui que tu contrôles dans cette édition.");
  }
  const simulated = state.roster.find((entry) => entry.tributeId === tribute.id);
  if (!simulated?.alive) throw new Error("Ce tribut n'est plus vivant dans l'arène.");
  return simulated;
}

function changeInventoryQuantity(simulated: SimulatedTribute, itemId: string, amount: number): SimulatedTribute {
  let remaining = amount;
  const inventory = (simulated.inventory ?? []).flatMap((stack) => {
    if (stack.itemId !== itemId || remaining <= 0) return [stack];
    const removed = Math.min(stack.quantity, remaining);
    remaining -= removed;
    return stack.quantity === removed ? [] : [{ ...stack, quantity: stack.quantity - removed }];
  });
  if (remaining > 0) throw new Error("Le tribut ne possède pas cette quantité de l'objet.");
  const resources = [...(simulated.resources ?? [])];
  const sponsorItems = [...(simulated.sponsorItems ?? [])];
  for (let index = 0; index < amount; index += 1) {
    const resourceIndex = resources.indexOf(itemId);
    if (resourceIndex >= 0) resources.splice(resourceIndex, 1);
    const sponsorIndex = sponsorItems.indexOf(itemId);
    if (sponsorIndex >= 0) sponsorItems.splice(sponsorIndex, 1);
  }
  return { ...simulated, inventory, resources, sponsorItems };
}

export function useMentorInventoryItem(
  state: SimulationState,
  tribute: Tribute,
  itemId: string,
  mentorDistrict: number,
  allTributes: readonly Tribute[],
  quantity = 1,
  now = new Date()
): SimulationState {
  const simulated = assertMentorAuthority(state, tribute, mentorDistrict, allTributes);
  const amount = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
  const stack = simulated.inventory?.find((entry) => entry.itemId === itemId);
  if (!stack || stack.quantity < amount) throw new Error("Quantité insuffisante dans l'inventaire du tribut.");
  if (amount !== 1) throw new Error("Les consommables se prennent un par un pour conserver chaque effet dans le journal.");
  const profile = getItemProfile(itemId, stack.label);
  let next = changeInventoryQuantity(simulated, itemId, 1);
  let needs = { ...(next.needs ?? { hunger: 8, thirst: 8, fatigue: 5, health: 100, morale: 65, exposure: 0 }) };
  let used = false;
  if (profile.category === "eau") {
    needs.thirst = Math.max(0, needs.thirst - 42);
    used = true;
  } else if (itemId === "sleep_syrup") {
    needs.fatigue = Math.max(0, needs.fatigue - 38);
    needs.morale = Math.min(100, needs.morale + 3);
    used = true;
  } else if (profile.category === "nourriture") {
    needs.hunger = Math.max(0, needs.hunger - 34);
    needs.morale = Math.min(100, needs.morale + 4);
    used = true;
  } else if (profile.category === "medecine") {
    next = healWounds(next, 1, 18);
    needs = { ...(next.needs ?? needs) };
    used = true;
  } else if (itemId === "fog_ointment") {
    needs.exposure = Math.max(0, needs.exposure - 55);
    used = true;
  }
  if (!used) throw new Error("Cet objet ne peut pas être consommé directement. Il peut être équipé ou conservé.");
  next = { ...next, needs, condition: (next.wounds?.length ?? 0) > 0 || needs.health < 70 ? "blesse" : "indemne" };
  return {
    ...state,
    updatedAt: now.toISOString(),
    sequence: state.sequence + 1,
    roster: state.roster.map((entry) => entry.tributeId === tribute.id ? next : entry)
  };
}

export function equipMentorInventoryItem(
  state: SimulationState,
  tribute: Tribute,
  itemId: string,
  mentorDistrict: number,
  allTributes: readonly Tribute[],
  now = new Date()
): SimulationState {
  const simulated = assertMentorAuthority(state, tribute, mentorDistrict, allTributes);
  const stack = simulated.inventory?.find((entry) => entry.itemId === itemId);
  if (!stack || stack.quantity < 1) throw new Error("Cet objet n'est pas présent dans l'inventaire.");
  const slot = getItemProfile(itemId, stack.label).equipmentSlot;
  if (!slot) throw new Error("Cet objet ne peut pas être équipé.");
  const equipment: EquipmentLoadout = {
    backpackItemId: simulated.equipment?.backpackItemId ?? null,
    weaponItemId: simulated.equipment?.weaponItemId ?? null,
    protectionItemId: simulated.equipment?.protectionItemId ?? null,
    toolItemIds: [...(simulated.equipment?.toolItemIds ?? [])]
  };
  if (slot === "toolItemIds") {
    if (!equipment.toolItemIds.includes(itemId)) equipment.toolItemIds.push(itemId);
  } else {
    equipment[slot] = itemId;
  }
  return {
    ...state,
    updatedAt: now.toISOString(),
    sequence: state.sequence + 1,
    roster: state.roster.map((entry) => entry.tributeId === tribute.id ? { ...simulated, equipment } : entry)
  };
}

export function unequipMentorInventoryItem(
  state: SimulationState,
  tribute: Tribute,
  itemId: string,
  mentorDistrict: number,
  allTributes: readonly Tribute[],
  now = new Date()
): SimulationState {
  const simulated = assertMentorAuthority(state, tribute, mentorDistrict, allTributes);
  const current = simulated.equipment;
  const isEquipped = Boolean(
    current &&
    (current.backpackItemId === itemId ||
      current.weaponItemId === itemId ||
      current.protectionItemId === itemId ||
      (current.toolItemIds ?? []).includes(itemId))
  );
  if (!isEquipped) throw new Error("Cet objet n'est pas actuellement équipé.");

  const equipment: EquipmentLoadout = {
    backpackItemId: current?.backpackItemId === itemId ? null : current?.backpackItemId ?? null,
    weaponItemId: current?.weaponItemId === itemId ? null : current?.weaponItemId ?? null,
    protectionItemId: current?.protectionItemId === itemId ? null : current?.protectionItemId ?? null,
    toolItemIds: (current?.toolItemIds ?? []).filter((equippedId) => equippedId !== itemId)
  };

  return {
    ...state,
    updatedAt: now.toISOString(),
    sequence: state.sequence + 1,
    roster: state.roster.map((entry) => entry.tributeId === tribute.id ? { ...simulated, equipment } : entry)
  };
}
