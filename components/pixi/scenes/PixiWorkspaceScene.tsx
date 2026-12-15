"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useApplication } from "@pixi/react";
import type { Graphics } from "pixi.js";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_ENCYCLOPEDIA } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { SPONSOR_GIFTS } from "@/lib/sponsorship";
import { getItemProfile } from "@/lib/tributes/tribute-state";
import {
  Background,
  CanvasButton,
  DistrictPoster,
  drawBox,
  H,
  labels,
  navItems,
  pageDescriptions,
  palette,
  Panel,
  TributePortrait,
  W,
  type Props,
  type WorkspaceTab
} from "./PixiWorkspaceShared";
import { MobileWorkspaceScene } from "./PixiMobileWorkspaceScene";
import PanemCommandCenter from "@/components/panem/os/PanemCommandCenter";
import PanemEditionOffice from "@/components/panem/os/PanemEditionOffice";
import PanemDistrictAdministration from "@/components/panem/os/PanemDistrictAdministration";
import PanemTributeRegistry from "@/components/panem/os/PanemTributeRegistry";
import PanemMentorDesk from "@/components/panem/os/PanemMentorDesk";
import PanemArenaControlRoom from "@/components/panem/os/PanemArenaControlRoom";
import PanemArenaAtlas from "@/components/panem/os/PanemArenaAtlas";
import PanemSponsorOffice from "@/components/panem/os/PanemSponsorOffice";
import PanemArchiveOffice from "@/components/panem/os/PanemArchiveOffice";
import PanemCreativeWorkshop from "@/components/panem/os/PanemCreativeWorkshop";
import PanemDistrictAtlas from "@/components/panem/os/PanemDistrictAtlas";
import PanemMemorialOffice from "@/components/panem/os/PanemMemorialOffice";
import PanemRulesLibrary from "@/components/panem/os/PanemRulesLibrary";
import PanemSystemAdministration from "@/components/panem/os/PanemSystemAdministration";
import PanemMentorNetwork from "@/components/panem/os/PanemMentorNetwork";
import PanemArenaPreparation from "@/components/panem/os/PanemArenaPreparation";

export default function PixiWorkspaceScene({
  edition, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
  paused, canControlSimulation, canControlMentorInventory, onMentorInventoryAction, sponsorOffice, gameSoundEnabled, gameVolume, onToggleGameSound, onChangeGameVolume, onNavigate, onBack, onOpenProgram, onSwitchMode,
  onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute, onEditTribute, onAdvance,
  onTogglePause, onResetCreative, onOpenMentorMonitor,
  onToggleAutomatic, onCycleEventInterval, onToggleWeather
}: Props) {
  const { app, isInitialised } = useApplication();
  const [viewport, setViewport] = useState({ width: W, height: H });
  const [districtGuideSection, setDistrictGuideSection] = useState<DistrictGuideSectionId>("identity");
  const [arenaGuideIndex, setArenaGuideIndex] = useState(0);
  const [sponsorGuideIndex, setSponsorGuideIndex] = useState(0);
  const [districtPage, setDistrictPage] = useState(0);
  const [creativeRecordPage, setCreativeRecordPage] = useState(0);
  const [desktopArchiveId, setDesktopArchiveId] = useState<string | null>(null);
  const [desktopArchivePage, setDesktopArchivePage] = useState(0);
  const [desktopArchiveEventPage, setDesktopArchiveEventPage] = useState(0);
  const [desktopMemorialPage, setDesktopMemorialPage] = useState(0);
  const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
  const [selectedSimulationTributeId, setSelectedSimulationTributeId] = useState<string | null>(null);
  const [mentorTributePage, setMentorTributePage] = useState(0);
  const [selectedMentorInventoryIndex, setSelectedMentorInventoryIndex] = useState(0);

  useEffect(() => {
    // @pixi/react peut rendre les enfants une fois avant la fin de app.init()
    // (par exemple lors d'un changement d'état pendant le chargement WebGL).
    // Tant que le renderer n'existe pas, app.screen lèverait une TypeError.
    if (!isInitialised || !app.renderer) return;

    const resize = () => {
      setViewport({
        width: Math.max(1, app.screen.width),
        height: Math.max(1, app.screen.height)
      });
    };
    resize();
    app.renderer.on("resize", resize);
    return () => {
      app.renderer?.off("resize", resize);
    };
  }, [app, isInitialised]);

  const scale = Math.min(viewport.width / W, viewport.height / H);
  const offsetX = Math.max(0, (viewport.width - W * scale) / 2);
  const offsetY = Math.max(0, (viewport.height - H * scale) / 2);
  const mobile = edition === "mobile";

  // Tous les modules natifs disposent du même accès de retour.
  const withBackNavigation = (screen: ReactNode) => {
    const backWidth = Math.min(104, Math.max(76, viewport.width * 0.28));
    return (
      <pixiContainer>
        {screen}
        {activeTab !== "home" ? (
          <CanvasButton
            x={Math.max(8, viewport.width - backWidth - 8)}
            y={7}
            width={backWidth}
            height={34}
            label="← RETOUR"
            accessibilityLabel="Retour à l'écran précédent"
            compact
            variant="burgundy"
            onPress={onBack}
          />
        ) : null}
      </pixiContainer>
    );
  };

  const simulation = activeTab === "creative-simulation" ? game.creativeSimulation : game.simulation;
  const living = simulation?.roster.filter((entry) => entry.alive).length ?? 0;
  const eliminated = (simulation?.roster.length ?? 0) - living;
  const events = simulation?.events.slice(-5).reverse() ?? [];
  const mentorTributeRecords = simulation
    ? simulation.participantTributes.flatMap((tribute) => {
        if (mentorDistrict === null || tribute.district !== mentorDistrict) return [];
        const state = simulation.roster.find((entry) => entry.tributeId === tribute.id);
        return state ? [{ tribute, state }] : [];
      })
    : [];
  const mentorTributePageCount = Math.max(1, Math.ceil(mentorTributeRecords.length / 4));
  const safeMentorTributePage = mentorTributePage % mentorTributePageCount;
  const visibleMentorTributeRecords = mentorTributeRecords.slice(safeMentorTributePage * 4, safeMentorTributePage * 4 + 4);
  const selectedMentorRecord = mentorTributeRecords.find((entry) => entry.tribute.id === selectedSimulationTributeId)
    ?? mentorTributeRecords[0]
    ?? null;
  const mentorInventory = selectedMentorRecord?.state.inventory ?? [];
  const safeMentorInventoryIndex = mentorInventory.length ? selectedMentorInventoryIndex % mentorInventory.length : 0;
  const selectedMentorInventoryItem = mentorInventory[safeMentorInventoryIndex] ?? null;
  const mentorInventoryProfile = selectedMentorInventoryItem
    ? getItemProfile(selectedMentorInventoryItem.itemId, selectedMentorInventoryItem.label)
    : null;
  const mentorEquipment = selectedMentorRecord?.state.equipment;
  const mentorItemIsEquipped = Boolean(selectedMentorInventoryItem && mentorEquipment && (
    mentorEquipment.backpackItemId === selectedMentorInventoryItem.itemId ||
    mentorEquipment.weaponItemId === selectedMentorInventoryItem.itemId ||
    mentorEquipment.protectionItemId === selectedMentorInventoryItem.itemId ||
    (mentorEquipment.toolItemIds ?? []).includes(selectedMentorInventoryItem.itemId)
  ));
  const mentorItemCanUse = Boolean(selectedMentorInventoryItem && (
    ["eau", "nourriture", "medecine"].includes(selectedMentorInventoryItem.category) ||
    selectedMentorInventoryItem.itemId === "sleep_syrup" ||
    selectedMentorInventoryItem.itemId === "fog_ointment"
  ));
  const mentorItemCanEquip = Boolean(mentorInventoryProfile?.equipmentSlot);
  const mentorItemActions = [
    ...(mentorItemCanUse ? [{ action: "use" as const, label: "UTILISER" }] : []),
    ...(mentorItemCanEquip ? [{ action: mentorItemIsEquipped ? "unequip" as const : "equip" as const, label: mentorItemIsEquipped ? "RETIRER" : "ÉQUIPER" }] : [])
  ];
  const mentorItemCanBeCommanded = canControlMentorInventory && simulation?.status === "running" && selectedMentorRecord?.state.alive === true;
  const currentTitle = labels[activeTab] ?? "PANEM OS";
  const districtInfo = DISTRICT_ENCYCLOPEDIA.find((entry) => entry.district === selectedDistrict);
  const selectedBiome = BIOME_LIBRARY[arenaGuideIndex % BIOME_LIBRARY.length];
  const selectedSponsorGift = SPONSOR_GIFTS[sponsorGuideIndex % SPONSOR_GIFTS.length];
  const districtGuideTitle = districtGuideSection === "identity"
    ? "Identité et spécialité"
    : districtGuideSection === "sources"
      ? "Sources documentaires"
      : districtInfo?.[districtGuideSection].title ?? "Dossier du district";
  const districtGuideLines = districtGuideSection === "identity"
    ? [districtInfo?.summary ?? "Dossier non disponible.", "Spécialité : " + (districtInfo?.specialty ?? "Non renseignée")]
    : districtGuideSection === "sources"
      ? (districtInfo?.sources ?? []).map((source) => source.label + " — " + source.nature)
      : [
          ...(districtInfo?.[districtGuideSection].paragraphs ?? []),
          ...(districtInfo?.[districtGuideSection].facts ?? [])
        ];
  const districtRecords = game.tributes.concat(game.unassignedTributes);
  const districtPageCount = Math.max(1, Math.ceil(districtRecords.length / 5));
  const safeDistrictPage = Math.min(districtPage, districtPageCount - 1);
  const visibleDistrictRecords = districtRecords.slice(safeDistrictPage * 5, safeDistrictPage * 5 + 5);
  const creativePageCount = Math.max(1, Math.ceil(game.creativeTributes.length / 4));
  const safeCreativePage = Math.min(creativeRecordPage, creativePageCount - 1);
  const visibleCreativeRecords = game.creativeTributes.slice(safeCreativePage * 4, safeCreativePage * 4 + 4);
  const biomeLines = [
    selectedBiome.description,
    "CLIMAT · " + selectedBiome.climate,
    "RESSOURCES · " + selectedBiome.resources.slice(0, 3).map((resource) => resource.label).join(" · "),
    "DANGERS · " + selectedBiome.hazards.slice(0, 3).map((hazard) => hazard.label).join(" · ")
  ].map((line) => line.slice(0, 76));
  const sponsorLines = [
    "CATÉGORIE · " + selectedSponsorGift.category,
    "PRIX DE BASE · " + selectedSponsorGift.basePrice.toLocaleString("fr-FR") + " CRÉDITS",
    selectedSponsorGift.description,
    "RÉFÉRENCE · " + selectedSponsorGift.source
  ].map((line) => line.slice(0, 76));

  const archiveEntries = [...(game.completedEditions ?? [])].reverse();
  const desktopArchivePageCount = Math.max(1, Math.ceil(archiveEntries.length / 3));
  const safeDesktopArchivePage = Math.min(desktopArchivePage, desktopArchivePageCount - 1);
  const visibleArchiveEntries = archiveEntries.slice(safeDesktopArchivePage * 3, safeDesktopArchivePage * 3 + 3);
  const selectedDesktopArchive = archiveEntries.find((entry) => entry.id === desktopArchiveId) ?? null;
  const desktopArchiveEvents = selectedDesktopArchive?.simulation.events ?? [];
  const desktopArchiveEventPageCount = Math.max(1, desktopArchiveEvents.length);
  const safeDesktopArchiveEventPage = Math.min(desktopArchiveEventPage, desktopArchiveEventPageCount - 1);
  const visibleDesktopArchiveEvent = desktopArchiveEvents[safeDesktopArchiveEventPage] ?? null;
  const desktopArchiveWinner = selectedDesktopArchive
    ? selectedDesktopArchive.simulation.participantTributes.find((tribute) => tribute.id === selectedDesktopArchive.simulation.winnerTributeId)?.name ?? "Vainqueur inconnu"
    : "Vainqueur inconnu";
  const memorialEntries = [...game.memorial].reverse();
  const desktopMemorialPageCount = Math.max(1, Math.ceil(memorialEntries.length / 5));
  const safeDesktopMemorialPage = Math.min(desktopMemorialPage, desktopMemorialPageCount - 1);
  const visibleDesktopMemorials = memorialEntries.slice(safeDesktopMemorialPage * 5, safeDesktopMemorialPage * 5 + 5);
  const desktopMenuItems: Array<{ tab: WorkspaceTab; label: string; detail: string }> = [
    { tab: "home", label: "BUREAU", detail: "Vos dossiers personnels." },
    { tab: "dashboard", label: "JEUX", detail: "Modes de participation." },
    { tab: "rules", label: "RÈGLEMENT", detail: "Règles et déroulement." },
    { tab: "tributes", label: "DISTRICTS", detail: "Choisir un district." },
    { tab: "districts", label: "DOSSIERS", detail: "Fiches personnelles." },
    { tab: "creative", label: "ATELIER", detail: "Personnages et éditions." },
    { tab: "creative-records", label: "REGISTRE CRÉATIF", detail: "Réserves et personnages." },
    { tab: "simulation", label: "ARÈNE", detail: "Suivre l'édition." },
    { tab: "multiplayer", label: "RÉSEAU", detail: "Salle des mentors." },
    { tab: "foundation", label: "ARCHIVES", detail: "Chroniques intégrales." },
    { tab: "memorial", label: "COMMÉMORATION", detail: "Histoires individuelles." },
    { tab: "district-guide", label: "GUIDE DISTRICTS", detail: "Encyclopédie de Panem." },
    { tab: "arena-guide", label: "ATLAS ARÈNES", detail: "Biomes et dangers." },
    { tab: "sponsors-guide", label: "SPONSORS", detail: "Catalogue des cadeaux." },
    { tab: "settings", label: "RÉGLAGES", detail: "Préférences du programme." }
  ];

  const drawScreen = useCallback((g: Graphics) => {
    drawBox(g, W - 18, H - 82, palette.paper, palette.brass, 3);
    g.rect(0, 0, W - 18, 8).fill({ color: palette.brass });
    g.rect(0, H - 90, W - 18, 8).fill({ color: palette.burgundy });
  }, []);

  const drawSidebar = useCallback((g: Graphics) => {
    drawBox(g, 160, H - 116, palette.olive, palette.brass, 2);
  }, []);

  const directTab: WorkspaceTab = game.simulation?.status === "running"
    ? "simulation"
    : game.creativeSimulation ? "creative-simulation" : "simulation";
  const navButtons = navItems.filter((item) => {
    if (item.tab === "multiplayer") return true;
    if (item.tab === "simulation") return Boolean(game.simulation || game.creativeSimulation);
    return true;
  });

  const contentX = mobile ? 18 : 190;
  const contentY = mobile ? 164 : 92;
  const contentWidth = mobile ? W - 36 : W - 210;
  const contentHeight = mobile ? H - 190 : H - 122;
  const mentorPanelX = Math.max(255, contentWidth * 0.46);
  const mentorPanelWidth = contentWidth - Math.max(273, contentWidth * 0.46 + 18);
  const mentorItemHasNavigation = mentorInventory.length > 1;
  const mentorItemNavigationWidth = mentorItemHasNavigation ? 34 : 0;
  const mentorItemActionX = mentorPanelX + mentorItemNavigationWidth + (mentorItemHasNavigation ? 4 : 0);
  const mentorItemActionWidth = mentorPanelWidth - mentorItemNavigationWidth * 2 - (mentorItemHasNavigation ? 8 : 0);
  const mentorItemButtonWidth = mentorItemActions.length > 1 ? (mentorItemActionWidth - 6) / 2 : mentorItemActionWidth;


  if (activeTab === "simulation" || activeTab === "creative-simulation") {
    return withBackNavigation(
      <PanemArenaControlRoom
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        mentorDistrict={mentorDistrict}
        notice={notice}
        paused={paused}
        canControlSimulation={canControlSimulation}
        onNavigate={onNavigate}
        onOpenArena={onOpenArena}
        onAdvance={onAdvance}
        onTogglePause={onTogglePause}
        onToggleAutomatic={onToggleAutomatic}
        onCycleEventInterval={onCycleEventInterval}
        onToggleWeather={onToggleWeather}
        creative={activeTab === "creative-simulation"}
      />
    );
  }

  if (activeTab === "mentor") {
    return withBackNavigation(
      <PanemMentorDesk
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        selectedDistrict={selectedDistrict}
        mentorDistrict={mentorDistrict}
        notice={notice}
        paused={paused}
        canControlSimulation={canControlSimulation}
        canControlMentorInventory={canControlMentorInventory}
        onMentorInventoryAction={onMentorInventoryAction}
        onOpenMentorMonitor={onOpenMentorMonitor}
        onNavigate={onNavigate}
        onAdvance={onAdvance}
        onTogglePause={onTogglePause}
        creative={Boolean(game.creativeSimulation?.status === "running" && game.simulation?.status !== "running")}
      />
    );
  }

  if (activeTab === "arena-guide") {
    return withBackNavigation(
      <PanemArenaAtlas
        width={viewport.width}
        height={viewport.height}
        game={game}
        onOpenArena={onOpenArena}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "sponsors-guide") {
    return withBackNavigation(
      <PanemSponsorOffice
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        selectedDistrict={selectedDistrict}
        mentorDistrict={mentorDistrict}
        sponsorOffice={sponsorOffice}
        creative={Boolean(game.creativeSimulation?.status === "running" && game.simulation?.status !== "running")}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "foundation") {
    return withBackNavigation(
      <PanemArchiveOffice
        width={viewport.width}
        height={viewport.height}
        game={game}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "creative" || activeTab === "creative-records") {
    return withBackNavigation(
      <PanemCreativeWorkshop
        width={viewport.width}
        height={viewport.height}
        game={game}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={onSelectDistrict}
        onAddCreativeTribute={onAddCreativeTribute}
        onEditTribute={onEditTribute}
        onSwitchMode={onSwitchMode}
        recordsOnly={activeTab === "creative-records"}
      />
    );
  }

  if (activeTab === "multiplayer") {
    return withBackNavigation(
      <PanemMentorNetwork
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        mentorDistrict={mentorDistrict}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "creative-arena") {
    return withBackNavigation(
      <PanemArenaPreparation
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        selectedDistrict={selectedDistrict}
        mentorDistrict={mentorDistrict}
        onNavigate={onNavigate}
        onOpenArena={onOpenArena}
      />
    );
  }

  if (activeTab === "rules") {
    return withBackNavigation(
      <PanemRulesLibrary
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "district-guide") {
    return withBackNavigation(
      <PanemDistrictAtlas
        width={viewport.width}
        height={viewport.height}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={onSelectDistrict}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "memorial") {
    return withBackNavigation(
      <PanemMemorialOffice
        width={viewport.width}
        height={viewport.height}
        game={game}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "settings") {
    return withBackNavigation(
      <PanemSystemAdministration
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        gameSoundEnabled={gameSoundEnabled}
        gameVolume={gameVolume}
        onToggleGameSound={onToggleGameSound}
        onChangeGameVolume={onChangeGameVolume}
        onToggleAutomatic={onToggleAutomatic}
        onCycleEventInterval={onCycleEventInterval}
        onToggleWeather={onToggleWeather}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "tributes") {
    return withBackNavigation(
      <PanemDistrictAdministration
        width={viewport.width}
        height={viewport.height}
        game={game}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={onSelectDistrict}
        onCreateTribute={onCreateTribute}
      />
    );
  }

  if (activeTab === "districts") {
    return withBackNavigation(
      <PanemTributeRegistry
        width={viewport.width}
        height={viewport.height}
        game={game}
        onEditTribute={onEditTribute}
        onNavigate={onNavigate}
      />
    );
  }

  if (activeTab === "dashboard") {
    return withBackNavigation(
      <PanemEditionOffice
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        onNavigate={onNavigate}
        onSwitchMode={onSwitchMode}
      />
    );
  }

  if (activeTab === "home") {
    return (
      <PanemCommandCenter
        width={viewport.width}
        height={viewport.height}
        game={game}
        gameMode={gameMode}
        onNavigate={onNavigate}
              />
    );
  }

  if (mobile) {
    return (
      <MobileWorkspaceScene
        {...{
          edition, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
          paused, canControlSimulation, canControlMentorInventory, sponsorOffice, onOpenMentorMonitor, gameSoundEnabled, gameVolume, onToggleGameSound, onChangeGameVolume, onMentorInventoryAction, onNavigate, onBack, onOpenProgram, onSwitchMode,
          onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute,
          onEditTribute, onAdvance, onTogglePause, onResetCreative,
          onToggleAutomatic, onCycleEventInterval, onToggleWeather
        }}
        width={viewport.width}
        height={viewport.height}
      />
    );
  }

  const legacyActiveTab = activeTab as WorkspaceTab;

  return (
    <pixiContainer x={offsetX} y={offsetY} scale={scale}>
      <layoutContainer layout={{ width: W, height: H, flexDirection: "column" }}>
        <Background width={W} height={H} />
        <pixiText
          text={"PANEM OS  /  STATION CENTRALE DES JEUX"}
          x={18}
          y={11}
          style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 2 }}
        />
        <pixiText
          text={"SYSTÈME NATIF · " + (labels[legacyActiveTab] ?? "CENTRE DE COMMANDEMENT").toUpperCase()}
          x={18}
          y={36}
          style={{ fontFamily: "Courier New", fontSize: 12, fill: 0xc9bea3, letterSpacing: 1 }}
        />
        <CanvasButton
          x={W - 145} y={10} width={126} height={40}
          label="← RETOUR" accessibilityLabel="Retour à l'écran précédent"
          compact variant="burgundy"
          onPress={() => { setDesktopMenuOpen(false); onBack(); }}
        />

        {legacyActiveTab === "home" ? (
          <PanemCommandCenter
            width={viewport.width}
            height={viewport.height}
            game={game}
            gameMode={gameMode}
            onNavigate={onNavigate}
          />
        ) : (
          <>
            {!mobile ? (
              <>
                <pixiContainer x={18} y={82}>
                  <pixiGraphics draw={drawSidebar} />
                  <pixiText text="MODULES PANEM OS" x={14} y={12} style={{ fontFamily: "Courier New", fontSize: 12, fontWeight: "bold", fill: palette.brassLight }} />
                  {navButtons.map((item, index) => (
                    <CanvasButton
                      key={item.tab}
                      x={8} y={34 + index * 54} width={144} height={46}
                      label={item.label}
                      compact
                      variant={legacyActiveTab === item.tab ? "burgundy" : "olive"}
                      onPress={() => { setDesktopMenuOpen(false); onNavigate(item.tab === "simulation" ? directTab : item.tab); }}
                    />
                  ))}
                  <CanvasButton x={8} y={H - 190} width={144} height={24}
                    label="TOUS LES MODULES" compact variant="paper"
                    onPress={() => setDesktopMenuOpen(true)} />
                  <CanvasButton x={8} y={H - 164} width={144} height={42}
                    label="CENTRE PANEM" compact variant="paper"
                    onPress={() => { setDesktopMenuOpen(false); onNavigate("home"); }} />
                </pixiContainer>
              </>
            ) : (
              <>
                <CanvasButton x={18} y={74} width={118} height={58} label="JEUX" compact variant={legacyActiveTab === "dashboard" ? "burgundy" : "olive"} onPress={() => onNavigate("dashboard")} />
                <CanvasButton x={145} y={74} width={118} height={58} label="TRIBUTS" compact variant={legacyActiveTab === "tributes" ? "burgundy" : "olive"} onPress={() => onNavigate("tributes")} />
                <CanvasButton x={272} y={74} width={118} height={58} label="ARÈNE" compact variant={legacyActiveTab === "simulation" ? "burgundy" : "olive"} onPress={() => onNavigate("simulation")} />
                <CanvasButton x={399} y={74} width={118} height={58} label="ARCHIVES" compact variant={legacyActiveTab === "foundation" ? "burgundy" : "olive"} onPress={() => onNavigate("foundation")} />
                <CanvasButton x={526} y={74} width={118} height={58} label="RÉGLAGES" compact variant={legacyActiveTab === "settings" ? "burgundy" : "olive"} onPress={() => onNavigate("settings")} />
                <CanvasButton x={653} y={74} width={129} height={58} label="BUREAU" compact variant="paper" onPress={() => onNavigate("home")} />
              </>
            )}

            <pixiContainer x={contentX} y={contentY}>
              <pixiGraphics draw={(g) => drawBox(g, contentWidth, contentHeight, palette.paper, palette.line, 3)} />
              <pixiGraphics draw={(g) => {
                g.clear();
                g.rect(0, 0, contentWidth, 7).fill({ color: palette.burgundy });
                g.rect(0, 7, contentWidth, 2).fill({ color: palette.brass });
              }} />
              <pixiText text={currentTitle.toUpperCase()} x={18} y={19} style={{ fontFamily: "Georgia", fontSize: 28, fontWeight: "bold", fill: palette.ink }} />
              <pixiText text={pageDescriptions[activeTab] ?? "Module natif de PANEM OS"} x={18} y={55} style={{ fontFamily: "Georgia", fontSize: 16, fill: palette.mutedInk }} />

              {legacyActiveTab === "dashboard" && (
                <>
                  <CanvasButton x={18} y={108} width={(contentWidth - 58) / 3} height={78}
                    label="SOLO" detail="Partie locale." variant="olive" onPress={() => onSwitchMode("solo")} />
                  <CanvasButton x={28 + (contentWidth - 58) / 3} y={108} width={(contentWidth - 58) / 3} height={78}
                    label="MULTI" detail="Mentors humains." variant="burgundy" onPress={() => onSwitchMode("multijoueur")} />
                  <CanvasButton x={38 + 2 * (contentWidth - 58) / 3} y={108} width={(contentWidth - 58) / 3} height={78}
                    label="CRÉATIF" detail="Votre édition." variant="olive" onPress={() => onSwitchMode("solo", "creative")} />
                  <CanvasButton x={18} y={198} width={(contentWidth - 58) / 3} height={78}
                    label="RÈGLES" detail="Consignes officielles." compact variant="paper" onPress={() => onNavigate("rules")} />
                  <CanvasButton x={28 + (contentWidth - 58) / 3} y={198} width={(contentWidth - 58) / 3} height={78}
                    label="ARCHIVES" detail="Éditions conservées." compact variant="paper" onPress={() => onNavigate("foundation")} />
                  <CanvasButton x={38 + 2 * (contentWidth - 58) / 3} y={198} width={(contentWidth - 58) / 3} height={78}
                    label="MÉMOIRE" detail="Dossiers individuels." compact variant="paper" onPress={() => onNavigate("memorial")} />
                  <CanvasButton x={18} y={288} width={(contentWidth - 58) / 3} height={72}
                    label="DISTRICTS" detail="Encyclopédie." compact variant="olive" onPress={() => onNavigate("district-guide")} />
                  <CanvasButton x={28 + (contentWidth - 58) / 3} y={288} width={(contentWidth - 58) / 3} height={72}
                    label="ARÈNES" detail="Atlas des milieux." compact variant="olive" onPress={() => onNavigate("arena-guide")} />
                  <CanvasButton x={38 + 2 * (contentWidth - 58) / 3} y={288} width={(contentWidth - 58) / 3} height={72}
                    label="SPONSORS" detail="Catalogue." compact variant="olive" onPress={() => onNavigate("sponsors-guide")} />
                </>
              )}

              {legacyActiveTab === "rules" && (
                <>
                  <Panel x={18} y={104} width={(contentWidth - 46) / 2} height={92}
                    title="01 · VOTRE MISSION"
                    detail="Un mentor, un district, une édition."
                    lines={["Préparer les tributs, observer les nouvelles et décider des soutiens autorisés."]} />
                  <Panel x={28 + (contentWidth - 46) / 2} y={104} width={(contentWidth - 46) / 2} height={92}
                    title="02 · SURVIE"
                    detail="Les ressources ont un poids et une utilité."
                    lines={["Faim, soif, fatigue, santé, exposition et moral évoluent au fil des jours."]} />
                  <Panel x={18} y={206} width={(contentWidth - 46) / 2} height={92}
                    title="03 · RELATIONS"
                    detail="Les liens façonnent les décisions."
                    lines={["Les traits, alliances, rivalités et histoires partagées modifient les conséquences possibles."]} />
                  <Panel x={28 + (contentWidth - 46) / 2} y={206} width={(contentWidth - 46) / 2} height={92}
                    title="04 · ÉVÉNEMENTS"
                    detail="Une édition n'est jamais un simple récit prédéfini."
                    lines={["Les événements dépendent du jour, du lieu, de l'état des tributs et des conditions rencontrées."]} />
                  <Panel x={18} y={308} width={contentWidth - 36} height={82}
                    title="05 · TRANSMISSIONS ET ARCHIVES"
                    detail="La simulation conserve la chronologie de l'édition."
                    lines={["Le mentor n'accède qu'aux informations disponibles. Les événements et conséquences restent consignés dans les archives."]} />
                  <CanvasButton x={18} y={402} width={(contentWidth - 46) / 3} height={44}
                    label="DISTRICTS" compact variant="olive" onPress={() => onNavigate("district-guide")} />
                  <CanvasButton x={28 + (contentWidth - 46) / 3} y={402} width={(contentWidth - 46) / 3} height={44}
                    label="ARÈNES" compact variant="olive" onPress={() => onNavigate("arena-guide")} />
                  <CanvasButton x={38 + 2 * (contentWidth - 46) / 3} y={402} width={(contentWidth - 46) / 3} height={44}
                    label="SPONSORS" compact variant="olive" onPress={() => onNavigate("sponsors-guide")} />
                  <pixiText text="Les règles décrivent les systèmes de la simulation, pas une promesse de résultat."
                    x={18} y={462} style={{ fontFamily: "Georgia", fontSize: 13, fill: palette.mutedInk }} />
                </>
              )}

              {legacyActiveTab === "tributes" && (
                <>
                  {Array.from({ length: 12 }, (_, index) => {
                    const district = index + 1;
                    const count = game.tributes.filter((tribute) => tribute.district === district).length;
                    const row = Math.floor(index / 3);
                    const column = index % 3;
                    return (
                      <CanvasButton
                        key={district}
                        x={18 + column * ((contentWidth - 46) / 3 + 5)}
                        y={106 + row * 96}
                        width={(contentWidth - 56) / 3}
                        height={82}
                        label={"DISTRICT " + String(district).padStart(2, "0")}
                        detail={count + " fiche(s)"}
                        variant={selectedDistrict === district ? "burgundy" : "olive"}
                        onPress={() => onCreateTribute(district)}
                      />
                    );
                  })}
                  <pixiText text="Sélectionnez un district pour créer ou modifier votre personnage." x={18} y={500} style={{ fontFamily: "Georgia", fontSize: 15, fill: palette.mutedInk }} />
                </>
              )}

              {legacyActiveTab === "districts" && (
                <>
                  {visibleDistrictRecords.map((tribute, index) => (
                    <pixiContainer key={tribute.id}>
                      <CanvasButton
                        x={18} y={104 + index * 66} width={contentWidth - 36} height={58}
                        label={"      " + (tribute.name || "TRIBUT SANS NOM")}
                        detail={"      DISTRICT " + String(tribute.district).padStart(2, "0") + " · " + tribute.age + " ANS"}
                        variant="paper"
                        onPress={() => onEditTribute(tribute)}
                      />
                      <TributePortrait
                        source={tribute.portrait}
                        name={tribute.name}
                        x={22}
                        y={108 + index * 66}
                        size={50}
                      />
                    </pixiContainer>
                  ))}
                  {districtRecords.length === 0 && (
                    <Panel x={18} y={122} width={contentWidth - 36} height={150} title="REGISTRE VIDE" detail="Aucun personnage n'est encore enregistré." />
                  )}
                  {districtRecords.length > 5 && (
                    <>
                      <CanvasButton x={18} y={444} width={150} height={34} label="PRÉCÉDENT" compact variant="paper"
                        onPress={() => setDistrictPage((page) => page <= 0 ? districtPageCount - 1 : page - 1)} />
                      <CanvasButton x={contentWidth - 168} y={444} width={150} height={34} label="SUIVANT" compact variant="olive"
                        onPress={() => setDistrictPage((page) => (page + 1) % districtPageCount)} />
                    </>
                  )}
                </>
              )}

              {legacyActiveTab === "creative" && (
                <>
                  <Panel x={18} y={105} width={contentWidth - 36} height={82}
                    title="ATELIER DE PERSONNAGES"
                    detail={game.creativeTributes.length + " personnage(s) enregistré(s) · 48 maximum"} />
                  <CanvasButton x={18} y={204} width={contentWidth - 36} height={58}
                    label="CRÉER UN PERSONNAGE" detail="Portrait, identité, district, traits et relations."
                    variant="olive" onPress={() => onAddCreativeTribute(selectedDistrict)} />
                  <CanvasButton x={18} y={274} width={contentWidth - 36} height={58}
                    label="REGISTRE ET RÉSERVE" detail="Parcourir et modifier les fiches créées."
                    variant="paper" onPress={() => onNavigate("creative-records")} />
                  <CanvasButton x={18} y={344} width={contentWidth - 36} height={58}
                    label="PRÉPARER UNE ÉDITION" detail="Roster, district mentor et présentation des sponsors."
                    variant="burgundy" onPress={() => onNavigate("creative-arena")} />
                  {game.creativeSimulation && (
                    <CanvasButton x={18} y={414} width={contentWidth - 36} height={54}
                      label="REPRENDRE LE DIRECT" compact variant="paper" onPress={() => onNavigate("creative-simulation")} />
                  )}
                </>
              )}

              {(legacyActiveTab === "simulation" || legacyActiveTab === "creative-simulation") && (
                <>
                  {!simulation ? (
                    <>
                      <Panel x={18} y={110} width={contentWidth - 36} height={140}
                        title="AUCUNE ÉDITION EN COURS"
                        detail="Le poste est prêt. Les dossiers restent dans votre registre personnel."
                        lines={["Sélectionnez le format de la prochaine édition, choisissez votre district mentor puis consultez la présentation des sponsors."]} />
                      <CanvasButton x={18} y={274} width={contentWidth - 36} height={76}
                        label="PRÉPARER L'ARÈNE" detail="Roster, district mentor et lancement."
                        variant="burgundy" onPress={onOpenArena} />
                    </>
                  ) : (
                    <>
                      <Panel
                        x={18} y={104} width={contentWidth - 36} height={70}
                        title={simulation.status === "finished" ? "REGISTRE · ÉDITION TERMINÉE" : "REGISTRE · ÉDITION EN COURS"}
                        detail={"JOUR " + simulation.day + " · " + simulation.phase.toUpperCase() + " · " + living + " EN JEU · " + eliminated + " ÉLIMINATION(S) · " + simulation.arena.arenaName}
                      />
                      <pixiText
                        text={mentorDistrict === null ? "DOSSIER DE MENTORAT · DISTRICT NON ASSOCIÉ" : "DOSSIER DE MENTORAT · DISTRICT " + String(mentorDistrict).padStart(2, "0")}
                        x={18} y={184}
                        style={{ fontFamily: "Courier New", fontSize: 12, fontWeight: "bold", fill: palette.burgundy, letterSpacing: 0.7 }}
                      />
                      <pixiContainer>
                        {visibleMentorTributeRecords.map((entry, index) => (
                          <CanvasButton
                            key={entry.tribute.id}
                            x={18} y={202 + index * 48}
                            width={Math.max(205, contentWidth * 0.43)} height={44}
                            label={entry.tribute.name}
                            detail={"DIST. " + String(entry.tribute.district).padStart(2, "0") + " · " + (entry.state.alive ? "EN VIE" : "ÉLIMINÉ") + " · " + entry.state.condition.toUpperCase()}
                            compact
                            variant={selectedMentorRecord?.tribute.id === entry.tribute.id ? "burgundy" : "paper"}
                            onPress={() => setSelectedSimulationTributeId(entry.tribute.id)}
                          />
                        ))}
                        {mentorDistrict === null && (
                          <Panel x={18} y={202} width={Math.max(205, contentWidth * 0.43)} height={82}
                            title="DISTRICT NON ASSOCIÉ"
                            detail="Aucun district mentor n'est renseigné pour ce profil." />
                        )}
                        {mentorDistrict !== null && mentorTributeRecords.length === 0 && (
                          <Panel x={18} y={202} width={Math.max(205, contentWidth * 0.43)} height={82}
                            title="AUCUN DOSSIER DANS CE DISTRICT"
                            detail="Aucun tribut de votre district n'est présent dans cette édition." />
                        )}
                        {mentorTributePageCount > 1 && (
                          <>
                            <CanvasButton x={18} y={398} width={Math.max(80, (contentWidth * 0.43 - 12) / 2)} height={26}
                              label="‹ PRÉCÉDENT" compact variant="paper"
                              onPress={() => setMentorTributePage((page) => page <= 0 ? mentorTributePageCount - 1 : page - 1)} />
                            <CanvasButton x={24 + Math.max(80, (contentWidth * 0.43 - 12) / 2)} y={398}
                              width={Math.max(80, (contentWidth * 0.43 - 12) / 2)} height={26}
                              label="SUIVANT ›" compact variant="paper"
                              onPress={() => setMentorTributePage((page) => (page + 1) % mentorTributePageCount)} />
                          </>
                        )}
                      </pixiContainer>
                      <Panel
                        x={mentorPanelX} y={202}
                        width={mentorPanelWidth}
                        height={132}
                        title={selectedMentorRecord?.tribute.name ?? "FICHE DU TRIBUT"}
                        detail={selectedMentorRecord
                          ? "DISTRICT " + String(selectedMentorRecord.tribute.district).padStart(2, "0") + " · " + (selectedMentorRecord.state.alive ? "EN VIE" : "ÉLIMINÉ") + " · " + selectedMentorRecord.state.condition.toUpperCase()
                          : "Sélectionnez un dossier de votre district."}
                        lines={selectedMentorRecord ? [
                          "APTITUDES · " + selectedMentorRecord.tribute.traits.slice(0, 3).join(" · "),
                          "RELATIONS · " + selectedMentorRecord.tribute.relations.length + " lien(s) déclaré(s) · " + (simulation.alliances.filter((alliance) => alliance.memberIds.includes(selectedMentorRecord.tribute.id)).length) + " alliance(s) actives",
                          "BLESSURES · " + ((selectedMentorRecord.state.wounds ?? []).map((wound) => wound.kind + " (" + wound.severity + ")").join(" · ") || "Aucune blessure inscrite"),
                          "BESOINS · " + (selectedMentorRecord.state.needs
                            ? "FAIM " + selectedMentorRecord.state.needs.hunger + " · SOIF " + selectedMentorRecord.state.needs.thirst + " · FATIGUE " + selectedMentorRecord.state.needs.fatigue + " · SANTÉ " + selectedMentorRecord.state.needs.health
                            : "Aucune donnée de besoin enregistrée")
                        ] : ["Les informations de suivi apparaîtront ici lorsque des tributs seront inscrits dans votre district."]}
                      />
                      <Panel
                        x={mentorPanelX} y={340} width={mentorPanelWidth} height={48}
                        title={selectedMentorInventoryItem
                          ? "SAC · " + selectedMentorInventoryItem.label + " ×" + selectedMentorInventoryItem.quantity
                          : "SAC · INVENTAIRE VIDE"}
                        detail={selectedMentorInventoryItem
                          ? selectedMentorInventoryItem.category.toUpperCase() + (mentorItemIsEquipped ? " · ÉQUIPÉ" : "") + " · OBJET " + (safeMentorInventoryIndex + 1) + "/" + mentorInventory.length
                          : "Aucun objet actuellement transporté."}
                      />
                      {mentorItemHasNavigation && (
                        <>
                          <CanvasButton x={mentorPanelX} y={394} width={34} height={30} label="‹" accessibilityLabel="Objet précédent" compact variant="paper"
                            onPress={() => setSelectedMentorInventoryIndex((index) => index <= 0 ? mentorInventory.length - 1 : index - 1)} />
                          <CanvasButton x={mentorPanelX + mentorPanelWidth - 34} y={394} width={34} height={30} label="›" accessibilityLabel="Objet suivant" compact variant="paper"
                            onPress={() => setSelectedMentorInventoryIndex((index) => (index + 1) % mentorInventory.length)} />
                        </>
                      )}
                      {mentorItemCanBeCommanded && selectedMentorRecord && mentorItemActions.map((itemAction, index) => (
                        <CanvasButton key={itemAction.action}
                          x={mentorItemActionX + index * (mentorItemButtonWidth + 6)} y={394}
                          width={mentorItemButtonWidth} height={30}
                          label={itemAction.label} compact variant={itemAction.action === "use" ? "burgundy" : "olive"}
                          onPress={() => onMentorInventoryAction(itemAction.action, selectedMentorRecord.tribute.id, selectedMentorInventoryItem!.itemId)}
                        />
                      ))}
                      {selectedMentorInventoryItem && mentorItemActions.length === 0 && (
                        <pixiText
                          text={canControlMentorInventory ? "OBJET À CONSERVER · AUCUNE ACTION DIRECTE" : "COMMANDES RÉSERVÉES AU MENTOR"}
                          x={mentorItemActionX + 4} y={403}
                          style={{ fontFamily: "Courier New", fontSize: 8, fill: palette.mutedInk }}
                        />
                      )}
                      <Panel
                        x={18} y={435} width={contentWidth - 36} height={34}
                        title="DERNIÈRES TRANSMISSIONS"
                        detail={events.slice(0, 2).map((event) => "J" + event.day + " · " + event.title).join("   /   ") || "Aucun événement enregistré."}
                      />
                      {canControlSimulation && simulation.status === "running" ? (
                        <>
                          <CanvasButton x={18} y={477} width={(contentWidth - 46) / 2} height={34}
                            label="FAIT SUIVANT" compact onPress={onAdvance} variant="burgundy" />
                          <CanvasButton x={28 + (contentWidth - 46) / 2} y={477} width={(contentWidth - 46) / 2} height={34}
                            label={paused ? "REPRENDRE" : "PAUSE"} compact onPress={onTogglePause} variant="olive" />
                        </>
                      ) : legacyActiveTab === "creative-simulation" && simulation.status === "finished" ? (
                        <CanvasButton x={18} y={477} width={contentWidth - 36} height={34}
                          label="EFFACER L'ÉDITION CRÉATIVE" compact onPress={onResetCreative} variant="burgundy" />
                      ) : (
                        <pixiText text="CONSULTATION · JOURNAL ET DOSSIERS CONSERVÉS"
                          x={18} y={485} style={{ fontFamily: "Courier New", fontSize: 10, fill: palette.mutedInk }} />
                      )}
                    </>
                  )}
                </>
              )}

              {legacyActiveTab === "multiplayer" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={122} title="RÉSEAU DES MENTORS" detail="La salle multijoueur s'affiche dans le panneau de gestion ci-dessous." lines={["Les mentors humains choisissent leurs tributs et les représentants de district.", "Les salons, rôles, votes et décisions restent synchronisés."]} />
                </>
              )}

              {legacyActiveTab === "foundation" && (
                <>
                  {selectedDesktopArchive ? (
                    <>
                      <Panel x={18} y={108} width={contentWidth - 36} height={84}
                        title={selectedDesktopArchive.simulation.arena.arenaName}
                        detail={"VAINQUEUR · " + desktopArchiveWinner + " · " + desktopArchiveEvents.length + " FAITS"} />
                      {visibleDesktopArchiveEvent ? (
                        <Panel x={18} y={205} width={contentWidth - 36} height={175}
                          title={"JOUR " + visibleDesktopArchiveEvent.day + " · " + visibleDesktopArchiveEvent.title}
                          detail={"FAIT " + (safeDesktopArchiveEventPage + 1) + "/" + desktopArchiveEventPageCount + " · " + visibleDesktopArchiveEvent.phase.toUpperCase()}
                          lines={[visibleDesktopArchiveEvent.text, ...(visibleDesktopArchiveEvent.consequences ?? [])]} />
                      ) : (
                        <Panel x={18} y={205} width={contentWidth - 36} height={120}
                          title="CHRONIQUE VIDE" detail="Aucun fait n'a été consigné dans cette édition." />
                      )}
                      <CanvasButton x={18} y={395} width={150} height={42} label="RETOUR AUX ARCHIVES"
                        compact variant="paper" onPress={() => { setDesktopArchiveId(null); setDesktopArchiveEventPage(0); }} />
                      {desktopArchiveEventPageCount > 1 && (
                        <>
                          <CanvasButton x={188} y={395} width={(contentWidth - 224) / 2} height={42}
                            label="FAIT PRÉCÉDENT" compact variant="olive"
                            onPress={() => setDesktopArchiveEventPage((page) => page <= 0 ? desktopArchiveEventPageCount - 1 : page - 1)} />
                          <CanvasButton x={198 + (contentWidth - 224) / 2} y={395} width={(contentWidth - 224) / 2} height={42}
                            label="FAIT SUIVANT" compact variant="burgundy"
                            onPress={() => setDesktopArchiveEventPage((page) => (page + 1) % desktopArchiveEventPageCount)} />
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Panel x={18} y={108} width={contentWidth - 36} height={75}
                        title="ARCHIVES DES ÉDITIONS"
                        detail={archiveEntries.length + " édition(s) complète(s) conservée(s)"} />
                      {visibleArchiveEntries.map((entry, index) => {
                        const snapshot = entry.simulation;
                        const winner = snapshot.participantTributes.find((tribute) => tribute.id === snapshot.winnerTributeId)?.name ?? "Vainqueur inconnu";
                        return (
                          <CanvasButton key={entry.id} x={18} y={196 + index * 72}
                            width={contentWidth - 36} height={60}
                            label={snapshot.arena.arenaName || "ÉDITION ARCHIVÉE"}
                            detail={"JOUR " + snapshot.day + " · " + snapshot.arena.biomeName + " · VAINQUEUR · " + winner}
                            compact variant="paper"
                            onPress={() => { setDesktopArchiveId(entry.id); setDesktopArchiveEventPage(0); }} />
                        );
                      })}
                      {archiveEntries.length === 0 && (
                        <Panel x={18} y={205} width={contentWidth - 36} height={120}
                          title="AUCUNE ÉDITION ARCHIVÉE" detail="Les éditions terminées apparaîtront ici." />
                      )}
                      {desktopArchivePageCount > 1 && (
                        <>
                          <CanvasButton x={18} y={435} width={(contentWidth - 46) / 2} height={30}
                            label="PRÉCÉDENT" compact variant="olive"
                            onPress={() => setDesktopArchivePage((page) => page <= 0 ? desktopArchivePageCount - 1 : page - 1)} />
                          <CanvasButton x={28 + (contentWidth - 46) / 2} y={435} width={(contentWidth - 46) / 2} height={30}
                            label="SUIVANT" compact variant="olive"
                            onPress={() => setDesktopArchivePage((page) => (page + 1) % desktopArchivePageCount)} />
                        </>
                      )}
                    </>
                  )}
                </>
              )}

              {legacyActiveTab === "memorial" && (
                <>
                  <pixiText text={memorialEntries.length + " histoire(s) conservée(s) · PAGE " + (safeDesktopMemorialPage + 1) + "/" + desktopMemorialPageCount}
                    x={18} y={104} style={{ fontFamily: "Courier New", fontSize: 13, fill: palette.mutedInk }} />
                  {visibleDesktopMemorials.map((record, index) => (
                    <pixiContainer key={record.id}>
                      <Panel x={18} y={130 + index * 61} width={contentWidth - 36} height={53}
                        title={"      " + record.tribute.name}
                        detail={"      DISTRICT " + String(record.district).padStart(2, "0") + " · JOUR " + record.day + " · " + record.eventTitle}
                        lines={[record.eventText.slice(0, 76)]}
                      />
                      <TributePortrait source={record.tribute.portrait} name={record.tribute.name}
                        x={22} y={133 + index * 61} size={46} />
                    </pixiContainer>
                  ))}
                  {memorialEntries.length === 0 && (
                    <Panel x={18} y={150} width={contentWidth - 36} height={120}
                      title="AUCUNE COMMÉMORATION" detail="Les récits individuels apparaîtront ici." />
                  )}
                  {desktopMemorialPageCount > 1 && (
                    <>
                      <CanvasButton x={18} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="PRÉCÉDENT" compact variant="olive"
                        onPress={() => setDesktopMemorialPage((page) => page <= 0 ? desktopMemorialPageCount - 1 : page - 1)} />
                      <CanvasButton x={28 + (contentWidth - 46) / 2} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="SUIVANT" compact variant="olive"
                        onPress={() => setDesktopMemorialPage((page) => (page + 1) % desktopMemorialPageCount)} />
                    </>
                  )}
                </>
              )}

              {legacyActiveTab === "settings" && (
                <>
                  <Panel x={18} y={104} width={contentWidth - 36} height={68}
                    title="PRÉFÉRENCES DE L'ÉDITION"
                    detail={canControlSimulation ? "Commandes disponibles pour ce profil." : "Réglages en lecture seule dans cette session."} />
                  <CanvasButton x={18} y={184} width={contentWidth - 36} height={68}
                    label={game.settings.automaticProgression ? "PROGRESSION AUTOMATIQUE · ACTIVÉE" : "PROGRESSION AUTOMATIQUE · MANUELLE"}
                    detail="Modifier le rythme de révélation des événements."
                    variant="olive" onPress={onToggleAutomatic} />
                  <CanvasButton x={18} y={264} width={contentWidth - 36} height={68}
                    label={"INTERVALLE · " + game.settings.eventIntervalSeconds + " SECONDES"}
                    detail="Changer la cadence entre deux événements."
                    variant="paper" onPress={onCycleEventInterval} />
                  <CanvasButton x={18} y={344} width={contentWidth - 36} height={68}
                    label={game.settings.weather ? "MÉTÉO DYNAMIQUE · ACTIVÉE" : "MÉTÉO DYNAMIQUE · DÉSACTIVÉE"}
                    detail="Activer ou désactiver la météo dynamique."
                    variant="burgundy" onPress={onToggleWeather} />
                  <Panel x={18} y={424} width={contentWidth - 36} height={46}
                    title="PANEM PC" detail={edition === "pc" ? "Ordinateur personnel · écran 4:3." : "Ordinateur personnel · édition Android."} />
                </>
              )}

              {legacyActiveTab === "district-guide" && (
                <>
                  {([
                    ["identity", "IDENTITÉ"], ["territory", "TERRITOIRE"], ["society", "VIE"],
                    ["games", "JEUX"], ["history", "HISTOIRE"], ["figures", "FIGURES"], ["sources", "SOURCES"]
                  ] as const).map(([id, label], index) => (
                    <CanvasButton key={id}
                      x={18 + (index % 4) * ((contentWidth - 54) / 4 + 6)}
                      y={index < 4 ? 104 : 154}
                      width={(contentWidth - 54) / 4} height={42}
                      label={label} compact
                      variant={districtGuideSection === id ? "burgundy" : "olive"}
                      onPress={() => setDistrictGuideSection(id)}
                    />
                  ))}
                  <DistrictPoster district={selectedDistrict} x={18} y={206} width={158} height={222} />
                  <Panel x={186} y={206} width={contentWidth - 204} height={222}
                    title={districtGuideTitle}
                    detail={"DISTRICT " + String(selectedDistrict).padStart(2, "0") + " · " + (districtInfo?.specialty ?? "DOSSIER DOCUMENTAIRE")}
                    lines={districtGuideLines.slice(0, 5).map((line) => line.slice(0, 62))}
                  />
                  <CanvasButton x={18} y={438} width={145} height={34} label="‹ DISTRICT" compact variant="paper"
                    onPress={() => { onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1); setDistrictGuideSection("identity"); }} />
                  <CanvasButton x={contentWidth - 163} y={438} width={145} height={34} label="DISTRICT ›" compact variant="olive"
                    onPress={() => { onSelectDistrict(selectedDistrict >= 12 ? 1 : selectedDistrict + 1); setDistrictGuideSection("identity"); }} />
                </>
              )}

              {legacyActiveTab === "arena-guide" && (
                <>
                  <Panel x={18} y={124} width={contentWidth - 36} height={288}
                    title={selectedBiome.name}
                    detail={selectedBiome.arenaNames[0] + " · " + selectedBiome.climate}
                    lines={biomeLines}
                  />
                  <CanvasButton x={18} y={430} width={155} height={40} label="‹ ENVIRONNEMENT" compact variant="paper"
                    onPress={() => setArenaGuideIndex((index) => index <= 0 ? BIOME_LIBRARY.length - 1 : index - 1)} />
                  <CanvasButton x={contentWidth - 173} y={430} width={155} height={40} label="ENVIRONNEMENT ›" compact variant="olive"
                    onPress={() => setArenaGuideIndex((index) => (index + 1) % BIOME_LIBRARY.length)} />
                </>
              )}

              {legacyActiveTab === "sponsors-guide" && (
                <>
                  <Panel x={18} y={124} width={contentWidth - 36} height={288}
                    title={selectedSponsorGift.name}
                    detail={"CATALOGUE DES MÉCÈNES · " + selectedSponsorGift.category}
                    lines={sponsorLines}
                  />
                  <CanvasButton x={18} y={430} width={155} height={40} label="‹ CADEAU" compact variant="paper"
                    onPress={() => setSponsorGuideIndex((index) => index <= 0 ? SPONSOR_GIFTS.length - 1 : index - 1)} />
                  <CanvasButton x={contentWidth - 173} y={430} width={155} height={40} label="CADEAU ›" compact variant="olive"
                    onPress={() => setSponsorGuideIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
                </>
              )}

              {legacyActiveTab === "creative-records" && (
                <>
                  <Panel x={18} y={104} width={contentWidth - 36} height={76}
                    title="REGISTRE CRÉATIF" detail={game.creativeTributes.length + " / 48 personnages"} />
                  {visibleCreativeRecords.map((tribute, index) => (
                    <pixiContainer key={tribute.id}>
                      <CanvasButton x={18} y={188 + index * 62} width={contentWidth - 36} height={54}
                        label={"      " + (tribute.name || "TRIBUT SANS NOM")}
                        detail={"      DISTRICT " + String(tribute.district).padStart(2, "0")}
                        compact variant="paper" onPress={() => onEditTribute(tribute)} />
                      <TributePortrait source={tribute.portrait} name={tribute.name}
                        x={22} y={190 + index * 62} size={48} />
                    </pixiContainer>
                  ))}
                  {game.creativeTributes.length > 4 && (
                    <>
                      <CanvasButton x={18} y={444} width={150} height={34} label="PRÉCÉDENT" compact variant="paper"
                        onPress={() => setCreativeRecordPage((page) => page <= 0 ? creativePageCount - 1 : page - 1)} />
                      <CanvasButton x={contentWidth - 168} y={444} width={150} height={34} label="SUIVANT" compact variant="olive"
                        onPress={() => setCreativeRecordPage((page) => (page + 1) % creativePageCount)} />
                    </>
                  )}
                  {game.creativeTributes.length === 0 && (
                    <CanvasButton x={18} y={204} width={contentWidth - 36} height={60} label="CRÉER LE PREMIER PERSONNAGE"
                      variant="burgundy" onPress={() => onNavigate("creative")} />
                  )}
                </>
              )}

              {legacyActiveTab === "creative-arena" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={135} title="PRÉPARATION DE L'ÉDITION" detail="Les personnages créés restent dans votre registre." lines={["Sélection du format, choix du district mentor et tribut représentant.", "Présentation aux sponsors, puis compte à rebours."]} />
                  <CanvasButton x={18} y={270} width={contentWidth - 36} height={72} label="LANCER LA PRÉPARATION" variant="burgundy" onPress={onOpenArena} />
                  <CanvasButton x={18} y={354} width={contentWidth - 36} height={64} label="RETOUR À L'ATELIER" variant="paper" onPress={() => onNavigate("creative")} />
                </>
              )}
              {desktopMenuOpen && (
                <pixiContainer>
                  <pixiGraphics draw={(g) => drawBox(g, contentWidth, contentHeight, palette.paper, palette.brass, 3)} />
                  <pixiGraphics draw={(g) => {
                    g.clear();
                    g.rect(0, 0, contentWidth, 8).fill({ color: palette.burgundy });
                    g.rect(0, 8, contentWidth, 2).fill({ color: palette.brass });
                  }} />
                  <pixiText text="RÉPERTOIRE PANEM OS" x={18} y={20}
                    style={{ fontFamily: "Georgia", fontSize: 29, fontWeight: "bold", fill: palette.ink }} />
                  <pixiText text="SYSTÈME CENTRAL · MODULES ET DOSSIERS"
                    x={18} y={58} style={{ fontFamily: "Courier New", fontSize: 12, fill: palette.mutedInk }} />
                  {desktopMenuItems.map((item, index) => {
                    const column = index % 3;
                    const row = Math.floor(index / 3);
                    const cellWidth = (contentWidth - 52) / 3;
                    const conciseLabels: Record<WorkspaceTab, string> = {
                      home: "CENTRE PANEM",
                      dashboard: "ÉDITIONS",
                      rules: "RÈGLEMENT",
                      tributes: "DISTRICTS",
                      districts: "TRIBUTS",
                      creative: "ATELIER",
                      "creative-records": "REGISTRE CRÉA",
                      simulation: "DIRECT",
                      mentor: "POSTE MENTOR",
                      multiplayer: "RÉSEAU",
                      foundation: "ARCHIVES",
                      memorial: "MÉMORIAL",
                      "district-guide": "GUIDE DISTRICTS",
                      "arena-guide": "ATLAS ARÈNES",
                      "sponsors-guide": "SPONSORS",
                      settings: "SYSTÈME",
                      "creative-arena": "PRÉPARATION",
                      "creative-simulation": "DIRECT CRÉATIF"
                    };
                    return (
                      <CanvasButton key={item.tab}
                        x={18 + column * (cellWidth + 8)} y={104 + row * 66}
                        width={cellWidth} height={58}
                        label={conciseLabels[item.tab]} detail={item.detail}
                        compact variant={legacyActiveTab === item.tab ? "burgundy" : (row % 2 === 0 ? "olive" : "paper")}
                        onPress={() => {
                          setDesktopMenuOpen(false);
                          if (item.tab === "foundation") {
                            setDesktopArchiveId(null);
                            setDesktopArchiveEventPage(0);
                          }
                          onNavigate(item.tab);
                        }} />
                    );
                  })}
                </pixiContainer>
              )}
            </pixiContainer>
          </>
        )}

        {notice ? (
          <pixiContainer x={18} y={H - 22}>
            <pixiText text={notice.slice(0, 110)} style={{ fontFamily: "Courier New", fontSize: 11, fill: palette.paperLight }} />
          </pixiContainer>
        ) : null}
      </layoutContainer>
    </pixiContainer>
  );
}

