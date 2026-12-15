"use client";

import { useEffect, useState } from "react";
import { getItemProfile } from "@/lib/tributes/tribute-state";
import PanemCommandCenter from "@/components/panem/os/PanemCommandCenter";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_ENCYCLOPEDIA } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { SPONSOR_GIFTS } from "@/lib/sponsorship";
import {
  Background,
  CanvasButton,
  DistrictPoster,
  labels,
  pageDescriptions,
  palette,
  Panel,
  TributePortrait,
  type Props,
  type WorkspaceTab
} from "./PixiWorkspaceShared";

export function MobileWorkspaceScene({
  width, height, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
  paused, canControlSimulation, canControlMentorInventory, onMentorInventoryAction, onNavigate, onBack, onOpenProgram, onSwitchMode,
  onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute,
  onEditTribute, onAdvance, onTogglePause, onResetCreative,
  onToggleAutomatic, onCycleEventInterval, onToggleWeather
}: Props & { width: number; height: number }) {
  const screenWidth = Math.max(1, width);
  const screenHeight = Math.max(1, height);
  const navGap = 5;
  const navX = 9;
  const navWidth = Math.max(30, (screenWidth - navX * 2 - navGap * 3) / 4);
  const compactViewport = screenHeight < 250 || screenWidth < 330;
  const navY = 48;
  const titleY = compactViewport ? 82 : 98;
  const copyY = compactViewport ? 98 : 120;
  const contentY = compactViewport ? 110 : 132;
  const archiveControlY = screenHeight - (compactViewport ? 27 : 37);
  const archiveControlHeight = compactViewport ? 22 : 30;
  const buttonWidth = screenWidth - 24;
  const simulation = activeTab === "creative-simulation" ? game.creativeSimulation : game.simulation;
  const living = simulation?.roster.filter((entry) => entry.alive).length ?? 0;
  const eliminated = (simulation?.roster.length ?? 0) - living;
  const lastEvent = simulation?.events[simulation.events.length - 1];
  const selectedTribute = game.tributes.find((tribute) => tribute.district === selectedDistrict);
  const [mobileMentorTributeIndex, setMobileMentorTributeIndex] = useState(0);
  const mobileMentorTributes = simulation?.participantTributes.filter((tribute) =>
    mentorDistrict !== null && tribute.district === mentorDistrict
  ) ?? [];
  const mobileMentorTribute = mobileMentorTributes.length
    ? mobileMentorTributes[mobileMentorTributeIndex % mobileMentorTributes.length]
    : null;
  const mobileMentorState = mobileMentorTribute
    ? simulation?.roster.find((entry) => entry.tributeId === mobileMentorTribute.id) ?? null
    : null;
  const firstCreative = game.creativeTributes.find((tribute) => tribute.district === selectedDistrict);
  const [mobileDistrictSection, setMobileDistrictSection] = useState<DistrictGuideSectionId>("identity");
  const [mobileBiomeIndex, setMobileBiomeIndex] = useState(0);
  const [mobileSponsorIndex, setMobileSponsorIndex] = useState(0);
  const [mobileMentorInventoryIndex, setMobileMentorInventoryIndex] = useState(0);
  const mobileDistrictInfo = DISTRICT_ENCYCLOPEDIA.find((entry) => entry.district === selectedDistrict);
  const mobileBiome = BIOME_LIBRARY[mobileBiomeIndex % BIOME_LIBRARY.length];
  const mobileSponsorGift = SPONSOR_GIFTS[mobileSponsorIndex % SPONSOR_GIFTS.length];
  const mobileMentorInventory = mobileMentorState?.inventory ?? [];
  const safeMobileMentorInventoryIndex = mobileMentorInventory.length ? mobileMentorInventoryIndex % mobileMentorInventory.length : 0;
  const selectedMobileMentorItem = mobileMentorInventory[safeMobileMentorInventoryIndex] ?? null;
  const mobileMentorItemProfile = selectedMobileMentorItem
    ? getItemProfile(selectedMobileMentorItem.itemId, selectedMobileMentorItem.label)
    : null;
  const mobileMentorEquipment = mobileMentorState?.equipment;
  const mobileMentorItemIsEquipped = Boolean(selectedMobileMentorItem && mobileMentorEquipment && (
    mobileMentorEquipment.backpackItemId === selectedMobileMentorItem.itemId ||
    mobileMentorEquipment.weaponItemId === selectedMobileMentorItem.itemId ||
    mobileMentorEquipment.protectionItemId === selectedMobileMentorItem.itemId ||
    (mobileMentorEquipment.toolItemIds ?? []).includes(selectedMobileMentorItem.itemId)
  ));
  const mobileMentorItemCanUse = Boolean(selectedMobileMentorItem && (
    ["eau", "nourriture", "medecine"].includes(selectedMobileMentorItem.category) ||
    selectedMobileMentorItem.itemId === "sleep_syrup" ||
    selectedMobileMentorItem.itemId === "fog_ointment"
  ));
  const mobileMentorItemCanEquip = Boolean(mobileMentorItemProfile?.equipmentSlot);
  const mobileMentorItemActions = [
    ...(mobileMentorItemCanUse ? [{ action: "use" as const, label: "UTILISER" }] : []),
    ...(mobileMentorItemCanEquip ? [{ action: mobileMentorItemIsEquipped ? "unequip" as const : "equip" as const, label: mobileMentorItemIsEquipped ? "RETIRER" : "ÉQUIPER" }] : [])
  ];
  const mobileMentorCommandAllowed = Boolean(canControlMentorInventory && simulation?.status === "running" && mobileMentorState?.alive);
  const mobileMentorItemHasNavigation = mobileMentorInventory.length > 1;
  const mobileMentorItemNavWidth = mobileMentorItemHasNavigation ? 34 : 0;
  const mobileMentorActionX = 10 + mobileMentorItemNavWidth + (mobileMentorItemHasNavigation ? 4 : 0);
  const mobileMentorActionWidth = buttonWidth - mobileMentorItemNavWidth * 2 - (mobileMentorItemHasNavigation ? 8 : 0);
  const mobileMentorButtonWidth = mobileMentorItemActions.length > 1
    ? (mobileMentorActionWidth - 6) / 2
    : mobileMentorActionWidth;
  const mobileMentorItemPanelY = contentY + (compactViewport ? 85 : 188);
  const mobileMentorActionY = contentY + (compactViewport ? 110 : 232);
  const mobileMentorTributeNavY = contentY + (compactViewport ? 64 : 156);
  const mobileSimulationControlY = contentY + (compactViewport ? 135 : 270);
  useEffect(() => { setMobileMentorInventoryIndex(0); }, [mobileMentorTribute?.id]);
  const mobileMentorInventoryControls = mobileMentorTribute && mobileMentorState ? (
    <>
      {mobileMentorTributes.length > 1 && (
        <>
          <CanvasButton x={10} y={mobileMentorTributeNavY} width={34} height={compactViewport ? 20 : 28}
            label="‹" accessibilityLabel="Tribut précédent" compact variant="paper"
            onPress={() => setMobileMentorTributeIndex((index) => index <= 0 ? mobileMentorTributes.length - 1 : index - 1)} />
          <Panel x={48} y={mobileMentorTributeNavY} width={buttonWidth - 96} height={compactViewport ? 20 : 28}
            title={mobileMentorTribute.name + " · " + (mobileMentorTributeIndex % mobileMentorTributes.length + 1) + "/" + mobileMentorTributes.length} />
          <CanvasButton x={buttonWidth - 24} y={mobileMentorTributeNavY} width={34} height={compactViewport ? 20 : 28}
            label="›" accessibilityLabel="Tribut suivant" compact variant="paper"
            onPress={() => setMobileMentorTributeIndex((index) => (index + 1) % mobileMentorTributes.length)} />
        </>
      )}
      <Panel x={10} y={mobileMentorItemPanelY} width={buttonWidth} height={compactViewport ? 22 : 40}
        title={selectedMobileMentorItem
          ? selectedMobileMentorItem.label + " ×" + selectedMobileMentorItem.quantity
          : "INVENTAIRE VIDE"}
        detail={compactViewport ? undefined : selectedMobileMentorItem
          ? selectedMobileMentorItem.category.toUpperCase() + (mobileMentorItemIsEquipped ? " · ÉQUIPÉ" : "") + " · OBJET " + (safeMobileMentorInventoryIndex + 1) + "/" + mobileMentorInventory.length
          : "Aucun objet actuellement transporté."} />
      {mobileMentorItemHasNavigation && (
        <>
          <CanvasButton x={10} y={mobileMentorActionY} width={34} height={compactViewport ? 22 : 30} label="‹" accessibilityLabel="Objet précédent"
            compact variant="paper"
            onPress={() => setMobileMentorInventoryIndex((index) => index <= 0 ? mobileMentorInventory.length - 1 : index - 1)} />
          <CanvasButton x={buttonWidth - 24} y={mobileMentorActionY} width={34} height={compactViewport ? 22 : 30} label="›" accessibilityLabel="Objet suivant"
            compact variant="paper"
            onPress={() => setMobileMentorInventoryIndex((index) => (index + 1) % mobileMentorInventory.length)} />
        </>
      )}
      {mobileMentorCommandAllowed && selectedMobileMentorItem && mobileMentorItemActions.map((itemAction, index) => (
        <CanvasButton key={itemAction.action}
          x={mobileMentorActionX + index * (mobileMentorButtonWidth + 6)} y={mobileMentorActionY}
          width={mobileMentorButtonWidth} height={compactViewport ? 22 : 30}
          label={itemAction.label} compact variant={itemAction.action === "use" ? "burgundy" : "olive"}
          onPress={() => onMentorInventoryAction(itemAction.action, mobileMentorTribute.id, selectedMobileMentorItem.itemId)}
        />
      ))}
      {selectedMobileMentorItem && mobileMentorItemActions.length === 0 && (
        <pixiText text={canControlMentorInventory ? "OBJET À CONSERVER" : "COMMANDES RÉSERVÉES AU MENTOR"}
          x={mobileMentorActionX + 4} y={mobileMentorActionY + 5}
          style={{ fontFamily: "Courier New", fontSize: compactViewport ? 7 : 9, fill: palette.mutedInk }} />
      )}
    </>
  ) : null;

  const mobileDistrictRecords = game.tributes.concat(game.unassignedTributes);
  const [mobileDistrictRecordIndex, setMobileDistrictRecordIndex] = useState(0);
  const [mobileCreativeRecordIndex, setMobileCreativeRecordIndex] = useState(0);
  const [mobileMemorialIndex, setMobileMemorialIndex] = useState(0);
  const [mobileArchiveIndex, setMobileArchiveIndex] = useState(0);
  const [mobileArchiveEventIndex, setMobileArchiveEventIndex] = useState(0);
  const [mobileArchiveDetailOpen, setMobileArchiveDetailOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuPage, setMobileMenuPage] = useState(0);
  const mobileDistrictRecord = mobileDistrictRecords[mobileDistrictRecordIndex % Math.max(1, mobileDistrictRecords.length)];
  const mobileCreativeRecord = game.creativeTributes[mobileCreativeRecordIndex % Math.max(1, game.creativeTributes.length)];
  const mobileMemorialRecord = game.memorial[mobileMemorialIndex % Math.max(1, game.memorial.length)];
  const mobileArchives = [...(game.completedEditions ?? [])].reverse();
  const mobileArchiveRecord = mobileArchives[mobileArchiveIndex % Math.max(1, mobileArchives.length)];
  const mobileArchiveEvents = mobileArchiveRecord?.simulation.events ?? [];
  const mobileArchiveEvent = mobileArchiveEvents[mobileArchiveEventIndex % Math.max(1, mobileArchiveEvents.length)];
  const mobileArchiveWinner = mobileArchiveRecord
    ? mobileArchiveRecord.simulation.participantTributes.find((tribute) => tribute.id === mobileArchiveRecord.simulation.winnerTributeId)?.name ?? "INCONNU"
    : "INCONNU";
  const mobileGuideSectionOrder: DistrictGuideSectionId[] = ["identity", "territory", "society", "games", "history", "figures", "sources"];
  const mobileDistrictLines = mobileDistrictSection === "identity"
    ? [mobileDistrictInfo?.summary ?? "Dossier non disponible.", "Spécialité : " + (mobileDistrictInfo?.specialty ?? "Non renseignée")]
    : mobileDistrictSection === "sources"
      ? (mobileDistrictInfo?.sources ?? []).map((source) => source.label)
      : [
          ...(mobileDistrictInfo?.[mobileDistrictSection].paragraphs ?? []),
          ...(mobileDistrictInfo?.[mobileDistrictSection].facts ?? [])
        ];
  const mobileTitle = labels[activeTab].toUpperCase();
  const mobileTitleFontSize = Math.max(10, Math.min(18, (screenWidth - 22) / Math.max(1, mobileTitle.length * 0.56)));
  const descriptionFontSize = Math.max(8, Math.min(11, screenWidth * 0.0275));
  const descriptionMaxChars = Math.max(12, Math.floor((screenWidth - 22) / (descriptionFontSize * 0.58)));
  const showDescription = (notice || pageDescriptions[activeTab] || "Module natif de PANEM OS.").slice(0, descriptionMaxChars);

  const directTab: WorkspaceTab = game.simulation?.status === "running"
    ? "simulation"
    : game.creativeSimulation ? "creative-simulation" : "simulation";
  const mobileNav: Array<{ label: string; tab: WorkspaceTab; menu?: boolean }> = [
    { label: "ÉDIT.", tab: "dashboard" },
    { label: "TRIB.", tab: "tributes" },
    { label: "DIRECT", tab: directTab },
    { label: "PLUS", tab: activeTab, menu: true }
  ];
  const mobileMenuItems: Array<{ tab: WorkspaceTab; label: string }> = [
    { tab: "home", label: "CENTRE PANEM" }, { tab: "dashboard", label: "ÉDITIONS" }, { tab: "rules", label: "RÈGLEMENT" },
    { tab: "tributes", label: "DISTRICTS" }, { tab: "districts", label: "REGISTRE TRIBUTS" }, { tab: "creative", label: "ATELIER" },
    { tab: "creative-records", label: "RÉSERVE CRÉATIVE" }, { tab: "mentor", label: "POSTE MENTOR" },
    { tab: "creative-simulation", label: "DIRECT CRÉATIF" }, { tab: "creative-arena", label: "PRÉPARATION" },
    { tab: "multiplayer", label: "RÉSEAU MENTORS" }, { tab: "foundation", label: "ARCHIVES" },
    { tab: "memorial", label: "MÉMORIAL" }, { tab: "district-guide", label: "ATLAS DISTRICTS" },
    { tab: "arena-guide", label: "ATLAS ARÈNES" }, { tab: "sponsors-guide", label: "SPONSORS" },
    { tab: "settings", label: "SYSTÈME" }
  ];
  const mobileMenuPageCount = Math.ceil(mobileMenuItems.length / 4);
  const visibleMobileMenuItems = mobileMenuItems.slice(mobileMenuPage * 4, mobileMenuPage * 4 + 4);

  return (
    <pixiContainer>
      <Background width={screenWidth} height={screenHeight} />
            <pixiText
        text={screenWidth < 430 ? "PANEM OS" : "PANEM OS · STATION CENTRALE"}
        x={10}
        y={10}
        style={{ fontFamily: "Courier New", fontSize: 12, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 0.7 }}
      />
      {activeTab !== "home" ? (
        <CanvasButton
          x={screenWidth - 92}
          y={5}
          width={84}
          height={32}
          label="← RETOUR"
          accessibilityLabel="Retour à l'écran précédent"
          compact
          variant="burgundy"
          onPress={onBack}
        />
      ) : null}
      <pixiText
        text={"MODULE NATIF · " + labels[activeTab].toUpperCase()}
        x={10}
        y={34}
        style={{ fontFamily: "Courier New", fontSize: 10, fill: palette.brassLight }}
      />
      {mobileNav.map((item, index) => (
        <CanvasButton
          key={item.menu ? "mobile-menu" : item.tab}
          x={navX + index * (navWidth + navGap)}
          y={navY}
          width={navWidth}
          height={compactViewport ? 30 : 44}
          label={item.label}
          compact
          variant={item.menu ? (mobileMenuOpen ? "burgundy" : "paper") :
            (activeTab === item.tab || (item.tab === "simulation" && activeTab === "creative-simulation") ? "burgundy" : "olive")}
          onPress={() => item.menu ? setMobileMenuOpen((open) => !open) : onNavigate(item.tab)}
        />
      ))}
      <pixiText
        text={mobileTitle}
        x={11}
        y={titleY}
        style={{ fontFamily: "Georgia", fontSize: mobileTitleFontSize, fontWeight: "bold", fill: palette.paperLight }}
      />
      <pixiText
        text={showDescription}
        x={11}
        y={copyY}
        style={{ fontFamily: "Georgia", fontSize: descriptionFontSize, fill: 0xd4c7ad }}
      />

      {activeTab === "home" && (
        <PanemCommandCenter
          width={screenWidth}
          height={screenHeight}
          game={game}
          gameMode={gameMode}
          onNavigate={onNavigate}
        />
      )}

      {activeTab === "dashboard" && (
        <>
          <CanvasButton x={9} y={contentY} width={navWidth + 3} height={44} label="SOLO" compact variant="olive" onPress={() => onSwitchMode("solo")} />
          <CanvasButton x={navWidth + 18} y={contentY} width={navWidth + 3} height={44} label="MULTI" compact variant="burgundy" onPress={() => onSwitchMode("multijoueur")} />
          <CanvasButton x={(navWidth + 9) * 2} y={contentY} width={navWidth + 3} height={44} label="CRÉA" compact variant="olive" onPress={() => onSwitchMode("solo", "creative")} />
          <CanvasButton x={9} y={contentY + 47} width={navWidth + 3} height={44} label="RÈGLES" compact variant="paper" onPress={() => onNavigate("rules")} />
          <CanvasButton x={navWidth + 18} y={contentY + 47} width={navWidth + 3} height={44} label="ARCH." compact variant="paper" onPress={() => onNavigate("foundation")} />
          <CanvasButton x={(navWidth + 9) * 2} y={contentY + 47} width={navWidth + 3} height={44} label="MÉMO." compact variant="paper" onPress={() => onNavigate("memorial")} />
        </>
      )}

      {activeTab === "rules" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={compactViewport ? 45 : 55}
            title="01 · LE RÔLE DU MENTOR"
            detail="Préparer, conseiller et soutenir son district."
            lines={["Le mentor ne dirige pas directement les gestes du tribut."]} />
          <Panel x={10} y={contentY + (compactViewport ? 49 : 61)} width={buttonWidth} height={compactViewport ? 45 : 55}
            title="02 · SURVIE ET INVENTAIRE"
            detail="Eau, nourriture, fatigue, santé et équipement."
            lines={["Les objets transportés et les besoins influencent les possibilités de survie."]} />
          {!compactViewport && (
            <Panel x={10} y={contentY + 122} width={buttonWidth} height={55}
              title="03 · RELATIONS ET CONSÉQUENCES"
              detail="Alliances, rivalités, blessures et événements."
              lines={["Une décision et une rencontre peuvent modifier durablement une édition."]} />
          )}
          <CanvasButton x={10} y={compactViewport ? screenHeight - 33 : contentY + 185} width={navWidth + 3} height={compactViewport ? 28 : 42} label="DIST." compact variant="olive" onPress={() => onNavigate("district-guide")} />
          <CanvasButton x={navWidth + 18} y={compactViewport ? screenHeight - 33 : contentY + 185} width={navWidth + 3} height={compactViewport ? 28 : 42} label="ARÈNES" compact variant="olive" onPress={() => onNavigate("arena-guide")} />
          <CanvasButton x={(navWidth + 9) * 2} y={compactViewport ? screenHeight - 33 : contentY + 185} width={navWidth + 3} height={compactViewport ? 28 : 42} label="SPONS." compact variant="olive" onPress={() => onNavigate("sponsors-guide")} />
        </>
      )}

      {activeTab === "tributes" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={44}
            title={"DISTRICT " + String(selectedDistrict).padStart(2, "0")}
            detail={selectedTribute?.name || "Aucun tribut personnel enregistré"} />
          <CanvasButton x={10} y={contentY + 49} width={48} height={44} label="‹" accessibilityLabel="District précédent" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={66} y={contentY + 49} width={48} height={44} label="›" accessibilityLabel="District suivant" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict >= 12 ? 1 : selectedDistrict + 1)} />
          <CanvasButton x={122} y={contentY + 49} width={Math.max(120, screenWidth - 134)} height={44}
            label="CRÉER / MODIFIER" compact variant="burgundy" onPress={() => onCreateTribute(selectedDistrict)} />
        </>
      )}

      {activeTab === "districts" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={44}
            title="DOSSIERS PERSONNELS"
            detail={mobileDistrictRecords.length + " fiche(s) enregistrée(s)"} />
          {mobileDistrictRecord ? (
            <>
              <CanvasButton x={10} y={contentY + 47} width={buttonWidth} height={44}
                label={"    " + (mobileDistrictRecord.name || "TRIBUT SANS NOM")}
                detail={"    DISTRICT " + String(mobileDistrictRecord.district).padStart(2, "0")}
                compact variant="paper" onPress={() => onEditTribute(mobileDistrictRecord)} />
              <TributePortrait source={mobileDistrictRecord.portrait} name={mobileDistrictRecord.name}
                x={12} y={contentY + 49} size={40} />
            </>
          ) : (
            <Panel x={10} y={contentY + 47} width={buttonWidth} height={44}
              title="REGISTRE VIDE" detail="Aucune fiche enregistrée." />
          )}
          {mobileDistrictRecords.length > 1 && (
            <>
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" accessibilityLabel="Dossier de tribut précédent" compact variant="paper"
                onPress={() => setMobileDistrictRecordIndex((index) => index <= 0 ? mobileDistrictRecords.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" accessibilityLabel="Dossier de tribut suivant" compact variant="paper"
                onPress={() => setMobileDistrictRecordIndex((index) => (index + 1) % mobileDistrictRecords.length)} />
            </>
          )}
        </>
      )}

      {activeTab === "simulation" && (
        <>
          {!simulation ? (
            <CanvasButton x={10} y={contentY} width={buttonWidth} height={50}
              label="PRÉPARER L'ARÈNE" compact variant="burgundy" onPress={onOpenArena} />
          ) : (
            <>
              <Panel x={10} y={contentY} width={buttonWidth} height={52}
                title={simulation.status === "finished" ? "ÉDITION TERMINÉE" : "ÉDITION EN COURS"}
                detail={"JOUR " + simulation.day + " · " + simulation.phase.toUpperCase() + " · " + living + " EN JEU · " + eliminated + " ÉLIMINATION(S)"} />
              {compactViewport ? (
                <pixiText
                  text={(lastEvent?.title ?? "AUCUNE TRANSMISSION") + " · " + (mobileMentorTribute?.name ?? "DISTRICT NON ASSOCIÉ") + (mobileMentorState ? " · " + mobileMentorState.condition.toUpperCase() : "")}
                  x={12} y={contentY + 55}
                  style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }}
                />
              ) : (
                <>
                  <Panel x={10} y={contentY + 57} width={buttonWidth} height={43}
                    title={lastEvent?.title ?? "AUCUNE TRANSMISSION"}
                    detail={lastEvent ? ("JOUR " + lastEvent.day + " · " + lastEvent.text).slice(0, 70) : "Le journal attend le premier événement."} />
                  <Panel x={10} y={contentY + 105} width={buttonWidth} height={48}
                    title={mobileMentorTribute ? mobileMentorTribute.name : (mentorDistrict === null ? "DISTRICT MENTOR NON ASSOCIÉ" : "AUCUN TRIBUT DU DISTRICT")}
                    detail={mobileMentorTribute && mobileMentorState
                      ? "DIST. " + String(mentorDistrict).padStart(2, "0") + " · " + (mobileMentorState.alive ? "EN VIE" : "ÉLIMINÉ") + " · " + mobileMentorState.condition.toUpperCase() + " · " + ((mobileMentorState.wounds ?? []).length) + " BLESSURE(S) · " + ((mobileMentorState.inventory ?? []).length) + " OBJET(S)"
                      : "Aucun dossier de mentorat n'est disponible."} />
                  {mobileMentorInventoryControls}
                </>
              )}
              {compactViewport && mobileMentorInventoryControls}
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={mobileSimulationControlY} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label="FAIT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={18 + (buttonWidth - 8) / 2} y={mobileSimulationControlY} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label={paused ? "REPRENDRE" : "PAUSE"} compact variant="olive" onPress={onTogglePause} />
                </>
              )}
            </>
          )}
        </>
      )}

      {activeTab === "creative" && (
        <>
          <CanvasButton x={10} y={contentY} width={buttonWidth} height={44}
            label="CRÉER UN PERSONNAGE" compact variant="olive" onPress={() => onAddCreativeTribute(selectedDistrict)} />
          <CanvasButton x={10} y={contentY + 47} width={buttonWidth} height={44}
            label="REGISTRE ET RÉSERVE" compact variant="paper" onPress={() => onNavigate("creative-records")} />
          <CanvasButton x={10} y={contentY + 94} width={buttonWidth} height={44}
            label="PRÉPARER UNE ÉDITION" compact variant="burgundy" onPress={onOpenArena} />
        </>
      )}

      {activeTab === "creative-records" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={44}
            title="REGISTRE CRÉATIF" detail={game.creativeTributes.length + " / 48 personnages"} />
          {mobileCreativeRecord ? (
            <>
              <CanvasButton x={10} y={contentY + 47} width={buttonWidth} height={44}
                label={"    " + (mobileCreativeRecord.name || "TRIBUT SANS NOM")}
                detail={"    DISTRICT " + String(mobileCreativeRecord.district).padStart(2, "0")}
                compact variant="paper" onPress={() => onEditTribute(mobileCreativeRecord)} />
              <TributePortrait source={mobileCreativeRecord.portrait} name={mobileCreativeRecord.name}
                x={12} y={contentY + 49} size={40} />
            </>
          ) : (
            <Panel x={10} y={contentY + 47} width={buttonWidth} height={44}
              title="AUCUNE FICHE" detail="Créez un personnage dans l'atelier." />
          )}

          {game.creativeTributes.length > 1 && (
            <>
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" accessibilityLabel="Personnage créatif précédent" compact variant="paper"
                onPress={() => setMobileCreativeRecordIndex((index) => index <= 0 ? game.creativeTributes.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" accessibilityLabel="Personnage créatif suivant" compact variant="paper"
                onPress={() => setMobileCreativeRecordIndex((index) => (index + 1) % game.creativeTributes.length)} />
            </>
          )}
        </>
      )}

      {(activeTab === "creative-simulation") && (
        <>
          {!simulation ? (
            <CanvasButton x={10} y={contentY} width={buttonWidth} height={48}
              label="AUCUNE ÉDITION CRÉATIVE" compact variant="paper" onPress={() => onNavigate("creative")} />
          ) : (
            <>
              <Panel x={10} y={contentY} width={buttonWidth} height={52}
                title={simulation.status === "finished" ? "ÉDITION TERMINÉE" : "ÉDITION EN COURS"}
                detail={"JOUR " + simulation.day + " · " + living + " ENCORE EN JEU · " + eliminated + " ÉLIMINATION(S)"} />
              {compactViewport ? (
                <pixiText
                  text={(lastEvent?.title ?? "AUCUNE TRANSMISSION") + " · " + (mobileMentorTribute?.name ?? "DISTRICT MENTOR")}
                  x={12} y={contentY + 55}
                  style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }}
                />
              ) : (
                <>
                  <Panel x={10} y={contentY + 57} width={buttonWidth} height={43}
                    title={lastEvent?.title ?? "AUCUNE TRANSMISSION"}
                    detail={lastEvent ? ("JOUR " + lastEvent.day + " · " + lastEvent.text).slice(0, 70) : "Journal de la partie créative."} />
                  <Panel x={10} y={contentY + 105} width={buttonWidth} height={48}
                    title={mobileMentorTribute ? mobileMentorTribute.name : "DISTRICT MENTOR"}
                    detail={mobileMentorTribute && mobileMentorState
                      ? "DIST. " + String(mobileMentorTribute.district).padStart(2, "0") + " · " + (mobileMentorState.alive ? "EN VIE" : "ÉLIMINÉ") + " · " + mobileMentorState.condition.toUpperCase() + " · " + ((mobileMentorState.wounds ?? []).length) + " BLESSURE(S)"
                      : "Le dossier du mentor apparaîtra ici."} />
                  {mobileMentorInventoryControls}
                </>
              )}
              {compactViewport && mobileMentorInventoryControls}
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={mobileSimulationControlY} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label="FAIT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={18 + (buttonWidth - 8) / 2} y={mobileSimulationControlY} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label={paused ? "REPRENDRE" : "PAUSE"} compact variant="olive" onPress={onTogglePause} />
                </>
              )}
              {simulation.status === "finished" && (
                <CanvasButton x={10} y={mobileSimulationControlY} width={buttonWidth} height={compactViewport ? 22 : 42}
                  label="EFFACER L'ÉDITION" compact variant="burgundy" onPress={onResetCreative} />
              )}
            </>
          )}
        </>
      )}

      {activeTab === "multiplayer" && (
        <Panel x={10} y={contentY} width={buttonWidth} height={60}
          title="RÉSEAU DES MENTORS" detail="Ouvrez la salle de participants et les votes." />
      )}

      {activeTab === "foundation" && (
        <>
          {mobileArchiveDetailOpen && mobileArchiveRecord ? (
            <>
              <Panel x={10} y={contentY} width={buttonWidth} height={compactViewport ? 32 : 38}
                title={mobileArchiveRecord.simulation.arena.arenaName}
                detail={"JOUR " + mobileArchiveRecord.simulation.day + " · VAINQUEUR · " + mobileArchiveWinner} />
              {mobileArchiveEvent ? (
                <Panel x={10} y={contentY + (compactViewport ? 36 : 43)} width={buttonWidth} height={compactViewport ? 34 : 48}
                  title={"J" + mobileArchiveEvent.day + " · " + mobileArchiveEvent.title}
                  detail={"FAIT " + (mobileArchiveEventIndex + 1) + "/" + mobileArchiveEvents.length}
                  lines={[mobileArchiveEvent.text.slice(0, compactViewport ? 36 : 60), ...(compactViewport ? [] : (mobileArchiveEvent.consequences ?? []).slice(0, 1))]} />
              ) : (
                <Panel x={10} y={contentY + (compactViewport ? 36 : 43)} width={buttonWidth} height={compactViewport ? 34 : 48}
                  title="CHRONIQUE VIDE" detail="Aucun événement conservé." />
              )}
              {mobileArchiveEvents.length > 1 && (
                <>
                  <CanvasButton x={10} y={archiveControlY} width={48} height={archiveControlHeight} label="‹" accessibilityLabel="Événement d’archive précédent" compact variant="paper"
                    onPress={() => setMobileArchiveEventIndex((index) => index <= 0 ? mobileArchiveEvents.length - 1 : index - 1)} />
                  <CanvasButton x={66} y={archiveControlY} width={48} height={archiveControlHeight} label="›" accessibilityLabel="Événement d’archive suivant" compact variant="paper"
                    onPress={() => setMobileArchiveEventIndex((index) => (index + 1) % mobileArchiveEvents.length)} />
                </>
              )}
              <CanvasButton x={122} y={archiveControlY} width={Math.max(120, screenWidth - 134)} height={archiveControlHeight}
                label={compactViewport ? "RETOUR" : "RETOUR AUX ÉDITIONS"} compact variant="burgundy"
                onPress={() => { setMobileArchiveDetailOpen(false); setMobileArchiveEventIndex(0); }} />
            </>
          ) : (
            <>
              <Panel x={10} y={contentY} width={buttonWidth} height={compactViewport ? 34 : 42}
                title="ARCHIVES DES ÉDITIONS"
                detail={mobileArchives.length + " édition(s) complète(s) conservée(s)"} />
              {mobileArchiveRecord ? (
                <CanvasButton x={10} y={contentY + (compactViewport ? 38 : 48)} width={buttonWidth} height={compactViewport ? 34 : 52}
                  label={mobileArchiveRecord.simulation.arena.arenaName || "ÉDITION ARCHIVÉE"}
                  detail={"JOUR " + mobileArchiveRecord.simulation.day + " · VAINQUEUR · " + mobileArchiveWinner}
                  compact variant="paper"
                  onPress={() => { setMobileArchiveDetailOpen(true); setMobileArchiveEventIndex(0); }} />
              ) : (
                <Panel x={10} y={contentY + (compactViewport ? 38 : 48)} width={buttonWidth} height={compactViewport ? 34 : 52}
                  title="AUCUNE ÉDITION ARCHIVÉE" detail="Les éditions terminées apparaîtront ici." />
              )}
              {mobileArchives.length > 1 && (
                <>
                  <CanvasButton x={10} y={archiveControlY} width={48} height={archiveControlHeight} label="‹" accessibilityLabel="Édition archivée précédente" compact variant="paper"
                    onPress={() => setMobileArchiveIndex((index) => index <= 0 ? mobileArchives.length - 1 : index - 1)} />
                  <CanvasButton x={66} y={archiveControlY} width={48} height={archiveControlHeight} label="›" accessibilityLabel="Édition archivée suivante" compact variant="paper"
                    onPress={() => setMobileArchiveIndex((index) => (index + 1) % mobileArchives.length)} />
                  <pixiText text={(mobileArchiveIndex + 1) + " / " + mobileArchives.length}
                    x={126} y={archiveControlY + (compactViewport ? 8 : 10)}
                    style={{ fontFamily: "Courier New", fontSize: compactViewport ? 8 : 10, fill: palette.paperLight }} />
                </>
              )}
            </>
          )}
        </>
      )}

      {activeTab === "memorial" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={44}
            title="REGISTRE COMMÉMORATIF" detail={game.memorial.length + " histoire(s) conservée(s)"} />
          {mobileMemorialRecord ? (
            <Panel key={mobileMemorialRecord.id} x={10} y={contentY + 47} width={buttonWidth} height={42}
              title={mobileMemorialRecord.tribute.name}
              detail={"DISTRICT " + String(mobileMemorialRecord.district).padStart(2, "0") + " · JOUR " + mobileMemorialRecord.day} />
          ) : (
            <Panel x={10} y={contentY + 47} width={buttonWidth} height={42}
              title="AUCUNE COMMÉMORATION" detail="Les histoires s'ajoutent à la fin des éditions." />
          )}
          {game.memorial.length > 1 && (
            <>
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" accessibilityLabel="Dossier commémoratif précédent" compact variant="paper"
                onPress={() => setMobileMemorialIndex((index) => index <= 0 ? game.memorial.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" accessibilityLabel="Dossier commémoratif suivant" compact variant="paper"
                onPress={() => setMobileMemorialIndex((index) => (index + 1) % game.memorial.length)} />
            </>
          )}
        </>
      )}

      {activeTab === "settings" && (
        <>
          <CanvasButton x={10} y={contentY} width={(buttonWidth - 8) / 2} height={44}
            label={game.settings.automaticProgression ? "AUTO · OUI" : "AUTO · NON"}
            compact variant="olive" onPress={onToggleAutomatic} />
          <CanvasButton x={18 + (buttonWidth - 8) / 2} y={contentY} width={(buttonWidth - 8) / 2} height={44}
            label={game.settings.weather ? "MÉTÉO · OUI" : "MÉTÉO · NON"}
            compact variant="paper" onPress={onToggleWeather} />
          <CanvasButton x={10} y={contentY + 49} width={buttonWidth} height={44}
            label={"INTERVALLE · " + game.settings.eventIntervalSeconds + " S"}
            detail="Toucher pour changer la cadence."
            compact variant="burgundy" onPress={onCycleEventInterval} />
          <pixiText text={"MODE · " + gameMode.toUpperCase()}
            x={12} y={contentY + 101}
            style={{ fontFamily: "Courier New", fontSize: 11, fill: palette.paperLight }} />
        </>
      )}

      {activeTab === "district-guide" && (
        <>
          <DistrictPoster district={selectedDistrict} x={10} y={contentY} width={68} height={78} />
          <Panel x={86} y={contentY} width={Math.max(120, screenWidth - 96)} height={78}
            title={mobileDistrictInfo?.title ?? ("DISTRICT " + String(selectedDistrict).padStart(2, "0"))}
            detail={mobileDistrictSection.toUpperCase()}
            tone="paper" lines={mobileDistrictLines.slice(0, 1).map((line) => line.slice(0, 38))} />
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" accessibilityLabel="District précédent" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" accessibilityLabel="District suivant" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict >= 12 ? 1 : selectedDistrict + 1)} />
          <CanvasButton x={122} y={contentY + 84} width={Math.max(120, screenWidth - 134)} height={44}
            label={"RUBRIQUE · " + mobileDistrictSection.toUpperCase().slice(0, 10)} compact variant="burgundy"
            onPress={() => setMobileDistrictSection((section) => mobileGuideSectionOrder[(mobileGuideSectionOrder.indexOf(section) + 1) % mobileGuideSectionOrder.length])} />
        </>
      )}

      {activeTab === "arena-guide" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={78}
            title={mobileBiome.name} detail={mobileBiome.climate}
            tone="paper"
            lines={[
              mobileBiome.description.slice(0, 48),
              "RESSOURCES · " + mobileBiome.resources.slice(0, 2).map((resource) => resource.label).join(" / ").slice(0, 45),
              "DANGERS · " + mobileBiome.hazards.slice(0, 2).map((hazard) => hazard.label).join(" / ").slice(0, 45)
            ]} />
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" accessibilityLabel="Biome d’arène précédent" compact variant="paper"
            onPress={() => setMobileBiomeIndex((index) => index <= 0 ? BIOME_LIBRARY.length - 1 : index - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" accessibilityLabel="Biome d’arène suivant" compact variant="paper"
            onPress={() => setMobileBiomeIndex((index) => (index + 1) % BIOME_LIBRARY.length)} />
          <CanvasButton x={122} y={contentY + 84} width={Math.max(120, screenWidth - 134)} height={44}
            label="AUTRE ENVIRONNEMENT" compact variant="olive"
            onPress={() => setMobileBiomeIndex((index) => (index + 1) % BIOME_LIBRARY.length)} />
        </>
      )}

      {activeTab === "sponsors-guide" && (
        <>
          <Panel x={10} y={contentY} width={buttonWidth} height={78}
            title={mobileSponsorGift.name}
            detail={mobileSponsorGift.category + " · " + mobileSponsorGift.basePrice.toLocaleString("fr-FR") + " crédits"}
            tone="paper"
            lines={[mobileSponsorGift.description.slice(0, 52), "SOURCE · " + mobileSponsorGift.source.slice(0, 44)]} />
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" accessibilityLabel="Article sponsor précédent" compact variant="paper"
            onPress={() => setMobileSponsorIndex((index) => index <= 0 ? SPONSOR_GIFTS.length - 1 : index - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" accessibilityLabel="Article sponsor suivant" compact variant="paper"
            onPress={() => setMobileSponsorIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
          <CanvasButton x={122} y={contentY + 84} width={Math.max(120, screenWidth - 134)} height={44}
            label="CADEAU SUIVANT" compact variant="burgundy"
            onPress={() => setMobileSponsorIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
        </>
      )}


      {mobileMenuOpen && (
        <>
          <Panel x={8} y={84} width={screenWidth - 16} height={screenHeight - 94}
            title="MENU PANEM OS"
            detail={"APPLICATIONS · PAGE " + (mobileMenuPage + 1) + "/" + mobileMenuPageCount}
            tone="paper" />
          {visibleMobileMenuItems.map((item, index) => {
            const column = index % 2;
            const row = Math.floor(index / 2);
            const cellWidth = (screenWidth - 38) / 2;
            const compactMenu = screenHeight < 250;
            return (
              <CanvasButton key={item.tab}
                x={12 + column * (cellWidth + 6)} y={(compactMenu ? 120 : 124) + row * (compactMenu ? 29 : 50)}
                width={cellWidth} height={compactMenu ? 26 : 44}
                label={item.label} compact
                variant={activeTab === item.tab ? "burgundy" : "olive"}
                onPress={() => {
                  setMobileMenuOpen(false);
                  if (item.tab === "foundation") setMobileArchiveDetailOpen(false);
                  onNavigate(item.tab);
                }} />
            );
          })}
          {mobileMenuPageCount > 1 && (
            <>
              <CanvasButton x={12} y={screenHeight - (screenHeight < 250 ? 27 : 39)} width={(screenWidth - 30) / 2}
                height={screenHeight < 250 ? 22 : 28} label="PAGE −" compact variant="paper"
                onPress={() => setMobileMenuPage((page) => page <= 0 ? mobileMenuPageCount - 1 : page - 1)} />
              <CanvasButton x={18 + (screenWidth - 30) / 2} y={screenHeight - (screenHeight < 250 ? 27 : 39)} width={(screenWidth - 30) / 2}
                height={screenHeight < 250 ? 22 : 28} label="PAGE +" compact variant="paper"
                onPress={() => setMobileMenuPage((page) => (page + 1) % mobileMenuPageCount)} />
            </>
          )}
        </>
      )}

    </pixiContainer>
  );
}
