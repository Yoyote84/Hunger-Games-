"use client";

import { useRef, useState } from "react";
import type { ArenaCountdownLaunchTarget } from "@/components/panem/useArenaCountdown";
import { getSelectedCreativeTributes, type SponsorPresentationState, type Tribute } from "@/lib/model";
import { createSponsorPresentation } from "@/lib/sponsorship";
import { generateCreativeRoster, generateQuickSoloRoster } from "@/lib/tribute-roster";

type LocalArenaLaunchTarget = Extract<ArenaCountdownLaunchTarget, { kind: "solo" | "creative" }>;

export interface PreparedLocalArenaLaunch {
  target: LocalArenaLaunchTarget;
  participants: Tribute[];
  sponsorPresentation: SponsorPresentationState | null;
  mentorDistrict?: number | null;
  mentorTributeId?: string | null;
}

interface UseArenaPreparationOptions {
  onNotice: (message: string) => void;
}

export default function useArenaPreparation({ onNotice }: UseArenaPreparationOptions) {
  const [prepared, setPreparedState] = useState<PreparedLocalArenaLaunch | null>(null);
  const preparedRef = useRef<PreparedLocalArenaLaunch | null>(null);

  function setPrepared(next: PreparedLocalArenaLaunch | null) {
    preparedRef.current = next;
    setPreparedState(next);
  }

  function clear() {
    setPrepared(null);
  }

  function prepareSolo(player: Tribute | undefined, generatedTributes: 23 | 47): boolean {
    try {
      if (!player?.name.trim()) {
        throw new Error("Crée d’abord ton personnage dans un district avant de lancer les Jeux.");
      }
      const participants = generateQuickSoloRoster(player, generatedTributes);
      const sponsorPresentation = createSponsorPresentation(participants);
      setPrepared({
        target: { kind: "solo", generatedTributes },
        participants,
        sponsorPresentation
      });
      onNotice("La présentation aux sponsors est prête. Le chrono ne commencera qu’après ta validation.");
      return true;
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Impossible de préparer la présentation aux sponsors.");
      return false;
    }
  }

  function prepareCreative(
    creativeTributes: Tribute[],
    simulationAlreadyRunning: boolean,
    totalLimit: 24 | 48 | null
  ): boolean {
    try {
      if (simulationAlreadyRunning) {
        throw new Error("Une partie Créative est déjà en cours. Reprends le direct existant.");
      }
      const createdParticipants = getSelectedCreativeTributes(creativeTributes);
      if (createdParticipants.length < 2) {
        throw new Error("Sélectionne au moins deux personnages créés dans le registre Créatif.");
      }
      if (createdParticipants.length > 48 || (totalLimit !== null && createdParticipants.length > totalLimit)) {
        throw new Error("Le format choisi est trop petit pour les personnages créés retenus.");
      }
      if (new Set(createdParticipants.map((tribute) => tribute.id)).size !== createdParticipants.length) {
        throw new Error("Chaque personnage doit avoir une identité unique.");
      }
      const generatedCount = totalLimit === null ? 0 : totalLimit - createdParticipants.length;
      const participants = generateCreativeRoster(creativeTributes, generatedCount);
      const expectedTotal = totalLimit ?? createdParticipants.length;
      if (participants.length !== expectedTotal || participants.length > 48) {
        throw new Error("Le total de participants ne respecte pas le format choisi.");
      }
      setPrepared({
        target: { kind: "creative", totalLimit },
        participants,
        sponsorPresentation: null,
        mentorDistrict: null,
        mentorTributeId: null
      });
      onNotice("Choisis d’abord ton district mentor, puis le tribut que tu souhaites accompagner auprès des sponsors.");
      return true;
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Impossible de préparer le roster Créatif.");
      return false;
    }
  }

  function updateMentorDistrict(district: number) {
    const current = preparedRef.current;
    if (!current || current.target.kind !== "creative" || current.sponsorPresentation) return;
    if (!current.participants.some((tribute) => tribute.district === district)) return;
    setPrepared({ ...current, mentorDistrict: district, mentorTributeId: null });
  }

  function updateMentorTribute(tributeId: string) {
    const current = preparedRef.current;
    if (!current || current.target.kind !== "creative" || current.sponsorPresentation ||
        current.mentorDistrict === null || current.mentorDistrict === undefined) return;
    if (!current.participants.some((tribute) => tribute.id === tributeId && tribute.district === current.mentorDistrict)) return;
    setPrepared({ ...current, mentorTributeId: tributeId });
  }

  function prepareCreativeSponsorPresentation(): string | null {
    const current = preparedRef.current;
    if (!current || current.target.kind !== "creative" || current.sponsorPresentation) return null;
    if (current.mentorDistrict === null || current.mentorDistrict === undefined || !current.mentorTributeId) {
      onNotice("Choisis un district puis un tribut de ce district avant la présentation aux sponsors.");
      return null;
    }
    const selectedMentorTribute = current.participants.find((tribute) =>
      tribute.id === current.mentorTributeId && tribute.district === current.mentorDistrict
    );
    if (!selectedMentorTribute) {
      onNotice("Le tribut choisi ne fait pas partie du district mentor sélectionné.");
      return null;
    }
    try {
      const sponsorPresentation = createSponsorPresentation(current.participants);
      setPrepared({ ...current, sponsorPresentation });
      onNotice("District " + current.mentorDistrict + " confirmé. " + selectedMentorTribute.name + " est ton tribut à accompagner auprès des sponsors.");
      return selectedMentorTribute.id;
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Impossible de préparer la présentation aux sponsors.");
      return null;
    }
  }

  function changeCreativeMentorSelection() {
    const current = preparedRef.current;
    if (!current || current.target.kind !== "creative") return;
    setPrepared({ ...current, sponsorPresentation: null });
  }

  return {
    prepared,
    preparedRef,
    clear,
    prepareSolo,
    prepareCreative,
    updateMentorDistrict,
    updateMentorTribute,
    prepareCreativeSponsorPresentation,
    changeCreativeMentorSelection
  };
}
