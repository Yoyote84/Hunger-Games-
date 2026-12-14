"use client";

import { ChangeEvent, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { createId, DISTRICT_COUNT, emptyTribute } from "@/lib/model";
import type { GameMode, GameState, RelationType, StatKey, Tribute } from "@/lib/model";
import { getDistrictProfile } from "@/lib/districts";
import { generateTributeBiography } from "@/lib/tribute-biography";
import type { PanemTab } from "@/components/navigation/usePanemNavigation";
import type { MultiplayerSession } from "@/components/multiplayer/MultiplayerPanel";

export type DraftCollection = "solo" | "reserve" | "creative" | "multiplayer";

interface UseTributeEditorOptions {
  game: GameState;
  setGame: Dispatch<SetStateAction<GameState>>;
  gameMode: GameMode;
  activeTab: PanemTab;
  districtSubTab: "dossier" | "reserve";
  selectedReserveDistrict: number;
  selectedCount: number;
  setSelectedDistrict: Dispatch<SetStateAction<number>>;
  setSelectedDistrictTributeId: Dispatch<SetStateAction<string | null>>;
  setDistrictSubTab: Dispatch<SetStateAction<"dossier" | "reserve">>;
  multiplayerSession: MultiplayerSession | null;
  multiplayerSponsorsPrepared: boolean;
  playerTribute: Tribute | null;
  setPlayerTribute: Dispatch<SetStateAction<Tribute | null>>;
  onNotice: (message: string) => void;
}

export default function useTributeEditor({
  game,
  setGame,
  gameMode,
  activeTab,
  districtSubTab,
  selectedReserveDistrict,
  selectedCount,
  setSelectedDistrict,
  setSelectedDistrictTributeId,
  setDistrictSubTab,
  multiplayerSession,
  multiplayerSponsorsPrepared,
  playerTribute,
  setPlayerTribute,
  onNotice
}: UseTributeEditorOptions) {
  const setNotice = onNotice;
  const [draftCollection, setDraftCollection] = useState<DraftCollection>("solo");
  const [draft, setDraft] = useState<Tribute | null>(null);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [traitInput, setTraitInput] = useState("");
  const [relationshipTarget, setRelationshipTarget] = useState("");
  const [relationshipType, setRelationshipType] = useState<RelationType>("alliance");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setPortraitFile(null);
  }, [draft?.id]);

  function openEditor(tribute: Tribute) {
    const collection: DraftCollection = gameMode === "multijoueur"
      ? "multiplayer"
      : activeTab === "creative" || activeTab === "creative-records"
        ? "creative"
        : activeTab === "districts" && districtSubTab === "reserve" ? "reserve" : "solo";
    if (gameMode === "multijoueur" && multiplayerSession && ["joueur", "organisateur"].includes(multiplayerSession.role) && playerTribute?.id !== tribute.id) {
      setNotice("Tu peux uniquement modifier le tribut que tu as inscrit avec ce compte.");
      return;
    }
    if (gameMode === "multijoueur" && multiplayerSession && ["joueur", "organisateur"].includes(multiplayerSession.role) && (game.simulation || multiplayerSponsorsPrepared)) {
      setNotice("Les inscriptions sont fermées : les Jeux ont déjà commencé.");
      return;
    }
    const selectedSimulation = collection === "creative" ? game.creativeSimulation : collection === "multiplayer" ? game.simulation : game.simulation;
    if (selectedSimulation?.status === "running") {
      setNotice("La simulation de ce registre est en cours. Termine ou réinitialise les Jeux avant de modifier les tributs.");
      return;
    }
    setDraftCollection(collection);
    setDraft(JSON.parse(JSON.stringify(tribute)) as Tribute);
    setTraitInput("");
    setRelationshipTarget("");
    setRelationshipType("alliance");
    setFormError("");
  }

  function addTribute() {
    if (multiplayerSession && ["joueur", "organisateur"].includes(multiplayerSession.role)) {
      if (game.simulation || multiplayerSponsorsPrepared) {
        setNotice("Les inscriptions sont fermées : les Jeux ont déjà commencé.");
        return;
      }
      if (playerTribute) { openEditor(playerTribute); return; }
      setDraft(emptyTribute(12));
      setTraitInput("");
      setRelationshipTarget("");
      setRelationshipType("alliance");
      setFormError("");
      return;
    }
    if (game.simulation?.status === "running") {
      setNotice("La liste des tributs est verrouillée pendant une simulation.");
      return;
    }
    if (game.tributes.length >= 48) {
      setNotice("La réserve peut contenir jusqu'à 48 personnages.");
      return;
    }
    const next = {
      ...emptyTribute((game.tributes.length % DISTRICT_COUNT) + 1),
      selectedForGame: selectedCount < game.settings.tributeLimit
    };
    setDraft(next);
    setTraitInput("");
    setRelationshipTarget("");
    setFormError("");
  }

  function createTributeInDistrict(district: number) {
    setSelectedDistrict(district);
    if (game.simulation?.status === "running") {
      setNotice("Les inscriptions sont fermées pendant une simulation en cours.");
      return;
    }
    const personal = game.tributes[0];
    if (personal) {
      openEditor({ ...personal, district });
      setNotice("Tu disposes d'un seul personnage personnel en Solo. Son district vient d'être sélectionné.");
      return;
    }
    if (game.unassignedTributes.length >= 48) {
      setNotice("Les registres Solo et Réserve peuvent contenir jusqu'à 48 personnages au total.");
      return;
    }
    setDraftCollection("solo");
    setDraft({ ...emptyTribute(district), selectedForGame: true });
    setTraitInput("");
    setRelationshipTarget("");
    setRelationshipType("alliance");
    setFormError("");
  }

  function addReserveTribute() {
    if (game.simulation?.status === "running") {
      setNotice("Termine la simulation Solo en cours avant de créer une fiche dans la réserve.");
      return;
    }
    if (game.unassignedTributes.length + game.tributes.length >= 48) {
      setNotice("Les registres Solo et Réserve sont limités à 48 fiches au total.");
      return;
    }
    setDraftCollection("reserve");
    setDraft({ ...emptyTribute(selectedReserveDistrict), selectedForGame: false });
    setTraitInput("");
    setRelationshipTarget("");
    setRelationshipType("alliance");
    setFormError("");
  }

  function addCreativeTribute(district?: number, selectedForGame = true) {
    if (game.creativeSimulation?.status === "running") {
      setNotice("La collection Créative est verrouillée pendant ses Jeux.");
      return;
    }
    if (game.creativeTributes.length >= 48) {
      setNotice("Le registre Créatif peut contenir jusqu'à 48 personnages.");
      return;
    }
    const selectedDistrict = Number.isInteger(district) && Number(district) >= 1 && Number(district) <= DISTRICT_COUNT
      ? Number(district)
      : selectedForGame ? (game.creativeTributes.length % DISTRICT_COUNT) + 1 : selectedReserveDistrict;
    setDraftCollection("creative");
    setDraft({ ...emptyTribute(selectedDistrict), selectedForGame });
    setTraitInput("");
    setRelationshipTarget("");
    setRelationshipType("alliance");
    setFormError("");
  }

  function assignReserveTribute(tributeId: string, district: number) {
    if (game.simulation?.status === "running") {
      setNotice("L'affectation est verrouillée pendant les Jeux.");
      return;
    }
    const reserved = game.unassignedTributes.find((tribute) => tribute.id === tributeId);
    if (!reserved) return;
    const previous = game.tributes[0];
    const assigned = {
      ...reserved,
      district,
      selectedForGame: true,
      biography: generateTributeBiography({ ...reserved, district }, getDistrictProfile(district), Math.random, game.tributes)
    };
    setGame((current) => ({
      ...current,
      tributes: [assigned],
      unassignedTributes: [
        ...current.unassignedTributes.filter((tribute) => tribute.id !== tributeId),
        ...(previous ? [{ ...previous, selectedForGame: false }] : [])
      ]
    }));
    setSelectedDistrict(district);
    setSelectedDistrictTributeId(null);
    setDistrictSubTab("dossier");
    setNotice("Le personnage a été affecté au District " + district + ". L'ancien personnage personnel est conservé dans les tributs enregistrés.");
  }

  function updateDraftField<K extends keyof Tribute>(key: K, value: Tribute[K]) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  function updateStatistic(key: StatKey, value: number) {
    setDraft((current) => current ? {
      ...current,
      stats: { ...current.stats, [key]: value }
    } : current);
  }

  function updateDraftParticipation(selected: boolean) {
    if (!draft) return;
    const source = draftCollection === "creative" ? game.creativeTributes : game.tributes;
    const selectedInCollection = source.filter((tribute) => tribute.selectedForGame && tribute.id !== draft.id).length;
    const limit = draftCollection === "creative" ? 48 : game.settings.tributeLimit;
    if (selected && selectedInCollection >= limit) {
      setFormError("Le nombre de participants prévu est déjà atteint.");
      return;
    }
    updateDraftField("selectedForGame", selected);
    setFormError("");
  }

  async function saveDraft() {
    if (!draft) return;
    if (!draft.name.trim()) {
      setFormError("Donne un nom a ce tribut avant de l'enregistrer.");
      return;
    }
    const isPlayer = gameMode === "multijoueur" && Boolean(multiplayerSession && ["joueur", "organisateur"].includes(multiplayerSession.role));
    const targetCollection: DraftCollection = isPlayer ? "multiplayer" : draftCollection;
    const selectedForGame = targetCollection === "reserve" ? false : targetCollection === "solo" ? true : isPlayer ? true : draft.selectedForGame;
    const savedBase = { ...draft, name: draft.name.trim(), selectedForGame };
    const sourceList = targetCollection === "creative" ? game.creativeTributes : targetCollection === "reserve" ? game.unassignedTributes : game.tributes;
    const saved = {
      ...savedBase,
      biography: generateTributeBiography(savedBase, getDistrictProfile(savedBase.district), Math.random, sourceList)
    };
    if (isPlayer && multiplayerSession) {
      if (game.simulation || multiplayerSponsorsPrepared) {
        setFormError("Les inscriptions sont fermées après la présentation aux sponsors.");
        return;
      }
      try {
        const { error } = await multiplayerSession.client.rpc("submit_hg_tribute", {
          p_room_id: multiplayerSession.roomId,
          p_tribute: saved
        });
        if (error) throw error;
        setPlayerTribute(saved);
        setDraft(null);
        setNotice("Ton tribut complet a été enregistré et transmis à l'organisateur.");
      } catch (error) {
        setFormError(error instanceof Error ? error.message : "Impossible d'enregistrer ton tribut dans la partie.");
      }
      return;
    }
    setGame((current) => {
      const list = targetCollection === "creative" ? current.creativeTributes : targetCollection === "reserve" ? current.unassignedTributes : current.tributes;
      const exists = list.some((tribute) => tribute.id === saved.id);
      const updated = exists ? list.map((tribute) => tribute.id === saved.id ? saved : tribute) : [...list, saved];
      if (targetCollection === "creative") return { ...current, creativeTributes: updated };
      if (targetCollection === "reserve") return { ...current, unassignedTributes: updated };
      if (targetCollection === "solo") {
        if (!exists && current.tributes.length > 0) return current;
        return { ...current, tributes: updated.slice(0, 1) };
      }
      return { ...current, tributes: updated };
    });
    setDraft(null);
    setNotice(targetCollection === "creative"
      ? "Fiche enregistrée dans le registre Créatif."
      : targetCollection === "reserve"
        ? "Fiche conservée dans Tributs enregistrés. Tu pourras l'affecter plus tard à un district."
        : "Fiche de tribut enregistrée sur cet appareil.");
  }

  function deleteDraft() {
    if (!draft) return;
    const collection = draftCollection;
    const source = collection === "creative" ? game.creativeTributes : collection === "reserve" ? game.unassignedTributes : game.tributes;
    if (!source.some((tribute) => tribute.id === draft.id)) {
      setDraft(null);
      return;
    }
    if (!window.confirm("Supprimer définitivement cette fiche de tribut ?")) return;
    setGame((current) => {
      const remove = (records: Tribute[]) => records
        .filter((tribute) => tribute.id !== draft.id)
        .map((tribute) => ({ ...tribute, relations: tribute.relations.filter((relation) => relation.targetId !== draft.id) }));
      if (collection === "creative") return { ...current, creativeTributes: remove(current.creativeTributes) };
      if (collection === "reserve") return { ...current, unassignedTributes: remove(current.unassignedTributes) };
      return { ...current, tributes: remove(current.tributes) };
    });
    setDraft(null);
    setNotice("Tribut supprimé.");
  }

  function duplicateDraft() {
    if (!draft) return;
    const targetCollection: DraftCollection = draftCollection === "solo" ? "reserve" : draftCollection;
    const targetList = targetCollection === "creative" ? game.creativeTributes : targetCollection === "reserve" ? game.unassignedTributes : game.tributes;
    const targetCount = targetCollection === "reserve"
      ? game.unassignedTributes.length + game.tributes.length
      : targetList.length;
    if (targetCount >= 48) {
      setFormError("Ce registre contient déjà 48 personnages.");
      return;
    }
    const copyBase: Tribute = {
      ...draft,
      id: createId(),
      name: (draft.name || "Tribut") + " (copie)",
      selectedForGame: targetCollection === "creative" ? draft.selectedForGame : false,
      relations: [],
      biography: undefined
    };
    const copy: Tribute = {
      ...copyBase,
      biography: generateTributeBiography(copyBase, getDistrictProfile(copyBase.district), Math.random, targetList)
    };
    setGame((current) => targetCollection === "creative"
      ? { ...current, creativeTributes: [...current.creativeTributes, copy] }
      : targetCollection === "reserve"
        ? { ...current, unassignedTributes: [...current.unassignedTributes, copy] }
        : { ...current, tributes: [...current.tributes, copy] });
    setDraft(copy);
    setDraftCollection(targetCollection);
    setNotice("Une copie indépendante a été créée. Ses relations ont été réinitialisées.");
  }

  function addTrait() {
    const value = traitInput.trim();
    if (!draft || !value) return;
    if (draft.traits.length >= 3) {
      setFormError("Trois traits maximum par tribut.");
      return;
    }
    if (draft.traits.some((trait) => trait.toLocaleLowerCase("fr") === value.toLocaleLowerCase("fr"))) {
      setFormError("Ce trait est deja present.");
      return;
    }
    updateDraftField("traits", [...draft.traits, value]);
    setTraitInput("");
    setFormError("");
  }

  function addRelationship() {
    if (!draft || !relationshipTarget) return;
    if (relationshipTarget === draft.id) return;
    if (draft.relations.some((relation) => relation.targetId === relationshipTarget)) {
      setFormError("Une relation avec ce tribut existe deja.");
      return;
    }
    updateDraftField("relations", [...draft.relations, { targetId: relationshipTarget, type: relationshipType }]);
    setRelationshipTarget("");
    setFormError("");
  }

  function handlePortrait(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !draft) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Le fichier choisi n'est pas une image.");
      return;
    }
    setPortraitFile(file);
    setFormError("");
  }


  return {
    draftCollection,
    draft,
    setDraft,
    portraitFile,
    setPortraitFile,
    traitInput,
    setTraitInput,
    relationshipTarget,
    setRelationshipTarget,
    relationshipType,
    setRelationshipType,
    formError,
    setFormError,
    openEditor,
    addTribute,
    createTributeInDistrict,
    addReserveTribute,
    addCreativeTribute,
    assignReserveTribute,
    updateDraftField,
    updateStatistic,
    updateDraftParticipation,
    saveDraft,
    deleteDraft,
    duplicateDraft,
    addTrait,
    addRelationship,
    handlePortrait
  };
}
