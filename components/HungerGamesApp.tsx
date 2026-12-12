"use client";

import { ChangeEvent, CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import TributePortraitCropper from "@/components/TributePortraitCropper";
import { normalizePortraitsToSquare } from "@/lib/image";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_PROFILES, getDistrictProfile } from "@/lib/districts";
import { generateTributeBiography } from "@/lib/tribute-biography";
import { generateCreativeRoster, generateQuickSoloRoster } from "@/lib/tribute-roster";
import { recordEliminationInMemorial } from "@/lib/memorial";
import { archiveCompletedEdition } from "@/lib/edition-archive";
import { DISTRICT_ENCYCLOPEDIA, DISTRICT_GUIDE_SECTIONS } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { chooseIntroVideo, choosePcLockVideo, PC_LOCK_VIDEO_PATHS } from "@/lib/intro";
import { SPONSOR_GIFTS, claimLegacySponsorReserve, createSponsorPresentation, getAvailableSponsorGifts, getDailySponsorFunding, getEligibleSponsorTributes, getMentorDistrictLivingCount, getSponsorDistrictFund, getSponsorGift, getSponsorGiftPrice, isMentorDistrictEliminated, sendSponsorGift } from "@/lib/sponsorship";
import {
  createId,
  createInitialGame,
  DISTRICT_COUNT,
  emptyTribute,
  GameState,
  MemorialRecord,
  parseGame,
  normalizeSoloGame,
  removeTributesFromSoloRegistry,
  retireMultiplayerTributeFromRoster,
  RelationType,
  registerPlayerTribute,
  getSelectedCreativeTributes,
  getReservedCreativeTributes,
  getCreativeTributesForDistrict,
  STAT_DEFINITIONS,
  StatKey,
  Tribute,
  STORAGE_KEY,
  GameMode,
  getGameStorageKey
} from "@/lib/model";
import { advanceSimulation, getNextEventIntervalSeconds, getPhaseLabel, startSimulation } from "@/lib/narrative";
import MultiplayerPanel from "@/components/MultiplayerPanel";
import ArenaBroadcast from "@/components/panem/ArenaBroadcast";
import PanemGameMonitor from "@/components/panem/PanemGameMonitor";
import PanemMentorExpansion from "@/components/panem/PanemMentorExpansion";
import PanemTerminalShell from "@/components/panem/PanemTerminalShell";
import PanemPixiWorkspace from "@/components/panem/PanemPixiWorkspace";
import ArenaLaunchTerminalContents from "@/components/panem/ArenaLaunchTerminal";
import { SponsorHardwarePreparationRail, SponsorHardwareStatus, SPONSOR_HARDWARE_SLOT_COUNT } from "@/components/panem/SponsorHardwareConsole";
import type { MentorStrategyRequest, MultiplayerSession, SponsorDistrictWallet, SponsorRequest } from "@/components/MultiplayerPanel";
import type { MentorStrategyId } from "@/lib/model";
import type { SponsorGiftCategory } from "@/lib/sponsorship";
import type { SponsorPresentationState } from "@/lib/model";
import { catchUpSoloSimulationAfterShutdown } from "@/lib/offline-simulation";
import { getHungerGamesProgramDestination, isLiveSoloSimulation, shouldReturnToHomeAfterPowerOff, shouldRunComputerStartupIntro } from "@/lib/computer-power";

type Tab = "home" | "dashboard" | "rules" | "district-guide" | "arena-guide" | "sponsors-guide" | "foundation" | "districts" | "tributes" | "simulation" | "multiplayer" | "creative" | "creative-records" | "creative-arena" | "creative-simulation" | "memorial" | "settings";
type DraftCollection = "solo" | "reserve" | "creative" | "multiplayer";
type ArenaCountdownLaunchTarget =
  | { kind: "solo"; generatedTributes: 23 | 47 }
  | { kind: "creative"; totalLimit: 24 | 48 | null }
  | { kind: "multiplayer" };

type LocalArenaLaunchTarget = Extract<ArenaCountdownLaunchTarget, { kind: "solo" | "creative" }>;

interface PreparedLocalArenaLaunch {
  target: LocalArenaLaunchTarget;
  participants: Tribute[];
  sponsorPresentation: SponsorPresentationState | null;
  mentorDistrict?: number | null;
  mentorTributeId?: string | null;
}
type RulesGuideSection = "modes" | "tributes" | "phases" | "simulation" | "victory";
type ArenaGuideSection = "overview" | "resources" | "hazards" | "weather";
type SponsorGuideSection = "principles" | "funds" | "delivery" | "catalog";

const MULTIPLAYER_MEMORIAL_STORAGE_KEY = "hunger-games-multiplayer:personal-memorial:v1";
const RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY = "hunger-games-multiplayer:retired-personal-tributes:v1";

function mergeNormalizedGamePortraits(current: GameState, normalized: GameState): GameState {
  const records = [
    ...normalized.tributes, ...normalized.unassignedTributes, ...normalized.creativeTributes,
    ...(normalized.simulation?.participantTributes ?? []),
    ...(normalized.creativeSimulation?.participantTributes ?? []),
    ...normalized.memorial.map((entry) => entry.tribute)
  ];
  const portraits = new Map<string, string>(records.map((tribute): [string, string] => [tribute.id, tribute.portrait]));
  const mergePortrait = (tribute: Tribute): Tribute => {
    const portrait = portraits.get(tribute.id);
    return portrait === undefined ? tribute : { ...tribute, portrait };
  };
  return {
    ...current,
    tributes: current.tributes.map(mergePortrait),
    unassignedTributes: current.unassignedTributes.map(mergePortrait),
    creativeTributes: current.creativeTributes.map(mergePortrait),
    memorial: current.memorial.map((entry) => ({ ...entry, tribute: mergePortrait(entry.tribute) })),
    simulation: current.simulation ? { ...current.simulation, participantTributes: current.simulation.participantTributes.map(mergePortrait) } : null,
    creativeSimulation: current.creativeSimulation ? { ...current.creativeSimulation, participantTributes: current.creativeSimulation.participantTributes.map(mergePortrait) } : null
  };
}

function readRetiredPersonalTributeIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = window.localStorage.getItem(RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? Array.from(new Set(parsed.filter((id): id is string => typeof id === "string" && id.trim().length > 0))).slice(-1000)
      : [];
  } catch {
    return [];
  }
}

const RELATION_LABELS: Record<RelationType, string> = {
  alliance: "Alliance",
  amitie: "Amitie",
  rivalite: "Rivalite",
  famille: "Famille"
};

export default function Home({ edition }: { edition: "pc" | "mobile" }) {
  // Purge before any child can restore an old local room or district session.
  const [deviceStoragePrepared] = useState(() => {
    try {
      if (edition === "pc" && typeof window !== "undefined") {
        const deviceKeysToReset: string[] = [];
        for (let index = window.localStorage.length - 1; index >= 0; index -= 1) {
          const key = window.localStorage.key(index);
          if (key?.startsWith("hunger-games-")) deviceKeysToReset.push(key);
        }
        deviceKeysToReset.forEach((key) => window.localStorage.removeItem(key));
      }
    } catch {
      // Storage may be unavailable in a locked-down browser; never block device startup.
    }
    return true;
  });
  const [game, setGame] = useState<GameState>(() => createInitialGame());
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [arenaPreflightOpen, setArenaPreflightOpen] = useState(false);
  const [arenaCountdownStatus, setArenaCountdownStatus] = useState<"idle" | "starting" | "playing" | "launching" | "error">("idle");
  const [arenaCountdownValue, setArenaCountdownValue] = useState(50);
  const [arenaAudioRemaining, setArenaAudioRemaining] = useState(55.2);
  const [arenaCountdownAudioReady, setArenaCountdownAudioReady] = useState(false);
  const [arenaCountdownAudioLoading, setArenaCountdownAudioLoading] = useState(true);
  const arenaCountdownAudioRef = useRef<HTMLAudioElement>(null);
  const arenaCountdownLaunchRef = useRef<ArenaCountdownLaunchTarget | null>(null);
  const [localArenaPreparation, setLocalArenaPreparationState] = useState<PreparedLocalArenaLaunch | null>(null);
  const localArenaPreparationRef = useRef<PreparedLocalArenaLaunch | null>(null);
  const [arenaGameEntryFade, setArenaGameEntryFade] = useState(false);

  function setPreparedLocalArenaLaunch(prepared: PreparedLocalArenaLaunch | null) {
    localArenaPreparationRef.current = prepared;
    setLocalArenaPreparationState(prepared);
  }

  function clearLocalArenaPreparation() {
    setPreparedLocalArenaLaunch(null);
    arenaCountdownLaunchRef.current = null;
    setArenaCountdownStatus("idle");
    setArenaCountdownValue(50);
  }

  const navigationHistoryRef = useRef<Tab[]>([]);
  const navigationPathRef = useRef<Tab[]>(["home"]);
  const navigationIndexRef = useRef(0);
  const activeTabRef = useRef<Tab>("home");
  const simulationNavigationLockedRef = useRef(false);

  function stopArenaCountdown() {
    const audio = arenaCountdownAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setArenaCountdownStatus("idle");
    setArenaCountdownValue(50);
    setArenaAudioRemaining(55.2);
    setArenaCountdownAudioReady(false);
    setArenaCountdownAudioLoading(true);
    arenaCountdownLaunchRef.current = null;
    setPreparedLocalArenaLaunch(null);
  }

  function navigateTo(nextTab: Tab) {
    const currentTab = activeTabRef.current;
    if (simulationNavigationLockedRef.current && currentTab === "simulation" && nextTab !== "simulation") return;
    if (simulationNavigationLockedRef.current && currentTab === "creative-arena" && nextTab !== "creative-simulation") return;
    if (simulationNavigationLockedRef.current && currentTab === "creative-simulation" && nextTab !== "creative-simulation") return;
    if (currentTab === nextTab) return;
    if (currentTab === "simulation" && nextTab !== "simulation") {
      stopArenaCountdown();
      setArenaPreflightOpen(false);
    }
    if (currentTab === "creative-arena" && nextTab !== "creative-arena" && !simulationNavigationLockedRef.current) stopArenaCountdown();
    navigationHistoryRef.current.push(currentTab);
    const nextIndex = navigationIndexRef.current + 1;
    navigationPathRef.current = navigationPathRef.current.slice(0, nextIndex);
    navigationPathRef.current[nextIndex] = nextTab;
    navigationIndexRef.current = nextIndex;
    activeTabRef.current = nextTab;
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      window.history.pushState({ ...(window.history.state ?? {}), panemTab: nextTab, panemIndex: nextIndex }, "");
    }
  }

  function openHungerGamesProgram() {
    const destination = getHungerGamesProgramDestination(gameRef.current.simulation);
    if (destination === "simulation") {
      setGameMode("solo");
      setArenaPreflightOpen(false);
      setAutoPaused(false);
    }
    navigateTo(destination);
  }

  function openArenaEntry() {
    if ((gameMode === "solo" && !multiplayerSession) || multiplayerSession) {
      setArenaPreflightOpen(true);
      setArenaCountdownStatus("idle");
      setArenaCountdownValue(50);
      setArenaAudioRemaining(55.2);
      setArenaCountdownAudioReady(false);
      setArenaCountdownAudioLoading(true);
    }
    navigateTo("simulation");
  }

  function navigateBack() {
    if (simulationNavigationLockedRef.current) return;
    if (navigationHistoryRef.current.length === 0) return;
    if (typeof window !== "undefined" && navigationIndexRef.current > 0 && window.history.state?.panemIndex === navigationIndexRef.current) {
      window.history.back();
      return;
    }
    const previousTab = navigationHistoryRef.current.pop() ?? "home";
    if (activeTabRef.current === "simulation" && previousTab !== "simulation") {
      stopArenaCountdown();
      setArenaPreflightOpen(false);
    }
    if (activeTabRef.current === "creative-arena" && previousTab !== "creative-arena" && !simulationNavigationLockedRef.current) stopArenaCountdown();
    navigationIndexRef.current = Math.max(0, navigationIndexRef.current - 1);
    activeTabRef.current = previousTab;
    setActiveTab(previousTab);
    navigationPathRef.current[navigationIndexRef.current] = previousTab;
    if (typeof window !== "undefined") {
      window.history.replaceState({ ...(window.history.state ?? {}), panemTab: previousTab, panemIndex: navigationIndexRef.current }, "");
    }
  }

  useEffect(() => {
    window.history.replaceState({ ...(window.history.state ?? {}), panemTab: activeTabRef.current, panemIndex: 0 }, "");
    const handleBrowserBack = (event: PopStateEvent) => {
      const nextIndex = typeof event.state?.panemIndex === "number" && Number.isInteger(event.state.panemIndex)
        ? Math.max(0, event.state.panemIndex)
        : 0;
      const validTabs: Tab[] = ["home", "dashboard", "rules", "district-guide", "arena-guide", "sponsors-guide", "foundation", "districts", "tributes", "simulation", "multiplayer", "creative", "creative-records", "creative-arena", "creative-simulation", "memorial", "settings"];
      const nextTab = validTabs.includes(event.state?.panemTab) ? event.state.panemTab as Tab : "home";
      if (simulationNavigationLockedRef.current && (
        (activeTabRef.current === "simulation" && nextTab !== "simulation") ||
        (activeTabRef.current === "creative-arena" && nextTab !== "creative-simulation") ||
        (activeTabRef.current === "creative-simulation" && nextTab !== "creative-simulation")
      )) {
        window.history.pushState({ ...(window.history.state ?? {}), panemTab: activeTabRef.current, panemIndex: navigationIndexRef.current }, "");
        return;
      }
      if (nextIndex < navigationIndexRef.current) {
        while (navigationHistoryRef.current.length > nextIndex) navigationHistoryRef.current.pop();
      } else if (nextIndex > navigationIndexRef.current) {
        for (let index = navigationIndexRef.current; index < nextIndex; index += 1) {
          const previousTab = navigationPathRef.current[index];
          if (previousTab) navigationHistoryRef.current.push(previousTab);
        }
      }
      navigationIndexRef.current = nextIndex;
      navigationPathRef.current[nextIndex] = nextTab;
      if (activeTabRef.current === "simulation" && nextTab !== "simulation") {
        stopArenaCountdown();
        setArenaPreflightOpen(false);
      }
      activeTabRef.current = nextTab;
      setActiveTab(nextTab);
    };
    window.addEventListener("popstate", handleBrowserBack);
    return () => window.removeEventListener("popstate", handleBrowserBack);
  }, []);
  const [selectedDistrict, setSelectedDistrict] = useState(12);
  const [selectedDistrictTributeId, setSelectedDistrictTributeId] = useState<string | null>(null);
  const [districtSubTab, setDistrictSubTab] = useState<"dossier" | "reserve">("dossier");
  const [creativeRecordSubTab, setCreativeRecordSubTab] = useState<"register" | "reserve">("register");
  const [draftCollection, setDraftCollection] = useState<DraftCollection>("solo");
  const [selectedReserveDistrict, setSelectedReserveDistrict] = useState(12);
  const [selectedMemorialDistrict, setSelectedMemorialDistrict] = useState(1);
  const [selectedMemorialId, setSelectedMemorialId] = useState<string | null>(null);
  const [quickGeneratedCount, setQuickGeneratedCount] = useState<23 | 47>(23);
  const [districtWikiNumber, setDistrictWikiNumber] = useState(1);
  const [districtWikiSection, setDistrictWikiSection] = useState<DistrictGuideSectionId>("identity");
  const [rulesGuideSection, setRulesGuideSection] = useState<RulesGuideSection>("modes");
  const [arenaGuideBiome, setArenaGuideBiome] = useState<string>("foret_boreale");
  const [arenaGuideSection, setArenaGuideSection] = useState<ArenaGuideSection>("overview");
  const [sponsorGuideSection, setSponsorGuideSection] = useState<SponsorGuideSection>("principles");
  const [sponsorGuideCategory, setSponsorGuideCategory] = useState<SponsorGiftCategory>("Eau");
  const [sponsorGuideGiftId, setSponsorGuideGiftId] = useState("water_bottle");
  const [sponsorGiftPageOpen, setSponsorGiftPageOpen] = useState(false);
  const [biomeAtlasOpen, setBiomeAtlasOpen] = useState(false);
  const [gameSoundEnabled, setGameSoundEnabled] = useState(false);
  const [gameVolume, setGameVolume] = useState(70);
  const [computerPoweredOn, setComputerPoweredOn] = useState(false);
  const gameSoundEnabledRef = useRef(false);
  const gameVolumeRef = useRef(70);
  const computerPoweredOnRef = useRef(false);
  const cannonAudioUnlocking = useRef(false);
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>("solo");
  const [draft, setDraft] = useState<Tribute | null>(null);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [traitInput, setTraitInput] = useState("");
  const [relationshipTarget, setRelationshipTarget] = useState("");
  const [relationshipType, setRelationshipType] = useState<RelationType>("alliance");
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [introEnabled, setIntroEnabled] = useState(true);
  const [appearanceReady, setAppearanceReady] = useState(false);
  const appearanceStyle = { "--user-accent": "#b9a16f" } as CSSProperties;
  const [introVisible, setIntroVisible] = useState(false);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introPhase, setIntroPhase] = useState<"blackout" | "broadcast" | "boot" | "title">("blackout");
  const [introPlaybackStarted, setIntroPlaybackStarted] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [creativeAutoPaused, setCreativeAutoPaused] = useState(false);
  const [gameMonitorView, setGameMonitorView] = useState<"tributes" | "live" | "observation" | "health" | "equipment" | "strategy" | "arena" | "events" | "journal" | "archive" | null>(null);
  const [introVideoUnavailable, setIntroVideoUnavailable] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string | null>(null);
  const [pcLockVideoSrc, setPcLockVideoSrc] = useState<string | null>(null);
  const [sponsorPackageSlots, setSponsorPackageSlots] = useState<Array<string | null>>(() => Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
  const [activeSponsorSlot, setActiveSponsorSlot] = useState(0);
  const [selectedSponsorRecipientId, setSelectedSponsorRecipientId] = useState("");
  const [sponsorCatalogPage, setSponsorCatalogPage] = useState(0);
  const [mentorDistrict, setMentorDistrict] = useState<number | null>(null);
  const [multiplayerSession, setMultiplayerSession] = useState<MultiplayerSession | null>(null);
  const [multiplayerSponsorsPrepared, setMultiplayerSponsorsPrepared] = useState(false);
  const [multiplayerDistrictWallet, setMultiplayerDistrictWallet] = useState<SponsorDistrictWallet | null>(null);
  const [playerTribute, setPlayerTribute] = useState<Tribute | null>(null);
  const [soloTributesForMultiplayer, setSoloTributesForMultiplayer] = useState<Tribute[]>([]);
  const [multiplayerMemorial, setMultiplayerMemorial] = useState<MemorialRecord[]>([]);
  const gameRef = useRef(game);
  const interfaceAudioContext = useRef<AudioContext | null>(null);
  const activeGameAudioContexts = useRef<Set<AudioContext>>(new Set());
  const sponsorQueue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => { gameRef.current = game; }, [game]);

  useEffect(() => {
    setPortraitFile(null);
  }, [draft?.id]);

  useEffect(() => {
    setGameMonitorView(null);
  }, [activeTab]);

  useEffect(() => {
    if (!sponsorGiftPageOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSponsorGiftPageOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [sponsorGiftPageOpen]);
  const introVideo = useRef<HTMLVideoElement | null>(null);
  const introTitle = "L’EXPIATION";
  const cannonAudio = useRef<HTMLAudioElement | null>(null);
  const portraitInput = useRef<HTMLInputElement | null>(null);
  const importInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const restored = removeTributesFromSoloRegistry(
          normalizeSoloGame(parseGame(JSON.parse(stored))),
          readRetiredPersonalTributeIds()
        );
        const addBiographies = (records: Tribute[]) => records.map((tribute) => tribute.biography?.length
          ? tribute
          : { ...tribute, biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), Math.random, records) });
        const restoredWithBiographies = {
          ...restored,
          tributes: addBiographies(restored.tributes),
          unassignedTributes: addBiographies(restored.unassignedTributes),
          creativeTributes: addBiographies(restored.creativeTributes)
        };
        const resumedGame = catchUpSoloSimulationAfterShutdown(restoredWithBiographies).game;
        const updateSavedSoloTributes = (sourceGame: GameState) => {
          const uniqueSoloTributes = new Map<string, Tribute>();
          [...sourceGame.tributes, ...sourceGame.unassignedTributes]
            .filter((tribute) => tribute.name.trim())
            .forEach((tribute) => uniqueSoloTributes.set(tribute.id, tribute));
          setSoloTributesForMultiplayer(Array.from(uniqueSoloTributes.values()));
        };
        setGame(resumedGame);
        updateSavedSoloTributes(resumedGame);
        void normalizePortraitsToSquare(resumedGame).then((squareGame) => {
          setGame((current) => mergeNormalizedGamePortraits(current, squareGame));
          updateSavedSoloTributes(squareGame);
        }).catch(() => {
          setNotice("Certains portraits sauvegardés n'ont pas pu être normalisés automatiquement.");
        });
      }

      try {
        const savedMultiplayerMemorial = window.localStorage.getItem(MULTIPLAYER_MEMORIAL_STORAGE_KEY);
        if (savedMultiplayerMemorial) {
          const rawRecords = JSON.parse(savedMultiplayerMemorial);
          const normalized = parseGame({
            ...createInitialGame(),
            tributes: [],
            memorial: Array.isArray(rawRecords) ? rawRecords : []
          });
          setMultiplayerMemorial(normalized.memorial);
          void normalizePortraitsToSquare(normalized.memorial).then(setMultiplayerMemorial).catch(() => {
            setNotice("Certains portraits commémoratifs n'ont pas pu être normalisés automatiquement.");
          });
        }
      } catch {
        setNotice("Les commémorations multijoueur n'ont pas pu être lues. Les autres sauvegardes restent intactes.");
      }

      const savedAppearance = window.localStorage.getItem("hunger-games-appearance:v1");
      if (savedAppearance) {
        const appearance = JSON.parse(savedAppearance) as {
          introEnabled?: boolean;
        };
        if (typeof appearance.introEnabled === "boolean") {
          setIntroEnabled(appearance.introEnabled);
        }
      }
    } catch {
      setNotice("Une sauvegarde locale n'a pas pu etre lue. Les valeurs par defaut sont chargees.");
    }
    setReady(true);
    setAppearanceReady(true);
  }, [edition]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(MULTIPLAYER_MEMORIAL_STORAGE_KEY, JSON.stringify(multiplayerMemorial));
    } catch {
      setNotice("Impossible de sauvegarder les commémorations multijoueur sur cet appareil.");
    }
  }, [ready, multiplayerMemorial]);

  useEffect(() => {
    setIntroVideoSrc(chooseIntroVideo());
  }, []);

  useEffect(() => {
    if (!appearanceReady || !computerPoweredOn || !introEnabled || !introVisible) return;

    if (introPhase === "blackout") {
      const timeout = window.setTimeout(() => setIntroPhase("broadcast"), 3000);
      return () => window.clearTimeout(timeout);
    }

    if (introPhase === "boot") {
      const timeout = window.setTimeout(() => setIntroPhase("title"), 5200);
      return () => window.clearTimeout(timeout);
    }
  }, [appearanceReady, computerPoweredOn, introEnabled, introVisible, introPhase]);

  useEffect(() => {
    if (!ready) return;
    if (multiplayerSession) {
      setMentorDistrict(multiplayerSession.mentorDistrict);
      return;
    }
    const currentMentorSimulation = activeTab === "creative-simulation"
      ? game.creativeSimulation
      : game.simulation;
    if (!currentMentorSimulation) {
      setMentorDistrict(null);
      return;
    }
    if (currentMentorSimulation.origin === "solo") {
      const personalTributeId = currentMentorSimulation.memorialEligibleTributeIds[0];
      const personalTribute = game.tributes.find((tribute) => tribute.id === personalTributeId)
        ?? currentMentorSimulation.participantTributes.find((tribute) => tribute.id === personalTributeId)
        ?? game.tributes[0];
      const district = personalTribute?.district ?? NaN;
      const represented = currentMentorSimulation.participantTributes.some((tribute) =>
        tribute.district === district && currentMentorSimulation.roster.some((entry) => entry.tributeId === tribute.id)
      );
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented;
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && currentMentorSimulation.sponsorship.legacyReserve) {
        setGame((current) => current.simulation
          ? { ...current, simulation: claimLegacySponsorReserve(current.simulation, district) }
          : current);
      }
      return;
    }
    try {
      const stored = window.localStorage.getItem("hunger-games-mentor-district:" + currentMentorSimulation.id);
      const district = stored ? Number(stored) : NaN;
      const represented = new Set(currentMentorSimulation.roster.map((entry) =>
        currentMentorSimulation.participantTributes.find((tribute) => tribute.id === entry.tributeId)?.district
      ));
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented.has(district);
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && currentMentorSimulation.sponsorship.legacyReserve) {
        const creativeSimulationActive = activeTab === "creative-simulation";
        setGame((current) => {
          const selectedSimulation = creativeSimulationActive ? current.creativeSimulation : current.simulation;
          if (!selectedSimulation) return current;
          const claimed = claimLegacySponsorReserve(selectedSimulation, district);
          return creativeSimulationActive
            ? { ...current, creativeSimulation: claimed }
            : { ...current, simulation: claimed };
        });
      }
    } catch {
      setMentorDistrict(null);
    }
  }, [ready, activeTab, game.simulation?.id, game.creativeSimulation?.id, multiplayerSession]);

  useEffect(() => {
    if (!ready) return;
    try {
      // En multijoueur, aucune sauvegarde n'est écrite tant qu'aucun salon n'est rejoint.
      const storageKey = getGameStorageKey(gameMode, multiplayerSession?.roomId);
      if (!storageKey) return;
      const keepSoloSimulation = game.simulation?.origin === "solo";
      if (game.settings.autoSave || keepSoloSimulation) window.localStorage.setItem(storageKey, JSON.stringify(game));
      else window.localStorage.removeItem(storageKey);
    } catch {
      setNotice("Stockage local plein : exporte tes tributs pour conserver une copie.");
    }
  }, [game, ready, gameMode, multiplayerSession?.roomId]);

  useEffect(() => {
    if (!appearanceReady) return;
    try {
      window.localStorage.setItem("hunger-games-appearance:v1", JSON.stringify({ introEnabled }));
    } catch {
      setNotice("Impossible de sauvegarder les preferences d'apparence sur cet appareil.");
    }
  }, [appearanceReady, introEnabled]);

  function switchGameMode(nextMode: GameMode, destination?: Tab) {
    if (nextMode === "solo") {
      const mustRestoreSolo = gameMode !== "solo" || Boolean(multiplayerSession);
      if (mustRestoreSolo) {
        try {
          const savedSoloGame = window.localStorage.getItem(STORAGE_KEY);
          const soloGame = normalizeSoloGame(savedSoloGame ? parseGame(JSON.parse(savedSoloGame)) : createInitialGame());
          gameRef.current = soloGame;
          setGame(soloGame);
        } catch {
          const freshSoloGame = createInitialGame();
          gameRef.current = freshSoloGame;
          setGame(freshSoloGame);
          setNotice("La sauvegarde solo n'a pas pu être lue. Une nouvelle partie solo est prête.");
        }
        setDraft(null);
        setPlayerTribute(null);
        setMentorDistrict(null);
        if (multiplayerSession) setNotice("Mode solo activé. La partie multijoueur reste conservée séparément.");
      }
      setGameMode("solo");
      setSelectedDistrictTributeId(null);
      navigateTo(destination ?? "tributes");
      return;
    }

    const uniqueSoloTributes = new Map<string, Tribute>();
    [...game.tributes, ...game.unassignedTributes]
      .filter((tribute) => tribute.name.trim())
      .forEach((tribute) => uniqueSoloTributes.set(tribute.id, tribute));
    setSoloTributesForMultiplayer(Array.from(uniqueSoloTributes.values()));
    setDraft(null);
    setGameMode("multijoueur");
    navigateTo(destination ?? "multiplayer");
  }

  function handleMultiplayerSessionChange(nextSession: MultiplayerSession | null) {
    setMultiplayerSession(nextSession);
    if (!nextSession) {
      setMentorDistrict(null);
      setMultiplayerSponsorsPrepared(false);
      setMultiplayerDistrictWallet(null);
      return;
    }
    setGameMode("multijoueur");
    navigateTo("multiplayer");
  }

  function resetAppearance() {
    setIntroEnabled(true);
    setNotice("Les préférences du terminal Panem ont été réinitialisées.");
  }

  const selectedTributes = game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim().length > 0);
  const selectedCreativeTributes = getSelectedCreativeTributes(game.creativeTributes);
  const namedCreativeTributes = game.creativeTributes.filter((tribute) => tribute.name.trim().length > 0);
  const reservedCreativeTributes = getReservedCreativeTributes(game.creativeTributes);
  const selectedCount = selectedTributes.length;
  const namedCount = selectedCount;
  const createdTributeCount = game.tributes.filter((tribute) => tribute.name.trim().length > 0).length;
  const slotsToFill = Math.max(0, game.settings.tributeLimit - namedCount);
  const reserveCount = Math.max(0, createdTributeCount - selectedCount);
  const simulation = game.simulation;
  const simulationParticipants = simulation?.participantTributes?.length ? simulation.participantTributes : game.tributes;
  const sponsorSimulation = activeTab === "creative-simulation" ? game.creativeSimulation : simulation;
  const sponsorSimulationParticipants = sponsorSimulation?.participantTributes?.length
    ? sponsorSimulation.participantTributes
    : activeTab === "creative-simulation" ? [] : simulationParticipants;
  const livingIds = new Set(simulation?.roster.filter((entry) => entry.alive).map((entry) => entry.tributeId) ?? []);
  const livingTributes = simulation ? simulationParticipants.filter((tribute) => livingIds.has(tribute.id)) : [];
  const winnerTribute = simulation?.winnerTributeId ? simulationParticipants.find((tribute) => tribute.id === simulation.winnerTributeId) : undefined;
  const hasPersonalSoloTribute = gameMode === "solo" && !multiplayerSession && game.tributes.length === 1 && Boolean(game.tributes[0]?.name.trim());
  const canLaunchSimulation = multiplayerSession
    ? selectedCount >= 2 && selectedCount <= 48 && namedCount === selectedCount && multiplayerSponsorsPrepared
    : hasPersonalSoloTribute;
  const mentorDistrictChoices = sponsorSimulation
    ? [...new Set(sponsorSimulation.roster.map((entry) => sponsorSimulationParticipants.find((tribute) => tribute.id === entry.tributeId)?.district)
      .filter((district): district is number => typeof district === "number" && Number.isInteger(district)))].sort((a, b) => a - b)
    : [];
  const mentorFund = sponsorSimulation && mentorDistrict !== null
    ? multiplayerSession
      ? multiplayerDistrictWallet && multiplayerDistrictWallet.district === mentorDistrict
        ? {
            balance: multiplayerDistrictWallet.balance,
            totalReceived: multiplayerDistrictWallet.total_received,
            totalSpent: multiplayerDistrictWallet.total_spent,
            transferredIn: 0,
            transferredOut: 0,
            lastFundingDay: multiplayerDistrictWallet.last_funding_day
          }
        : undefined
      : getSponsorDistrictFund(sponsorSimulation, mentorDistrict)
    : undefined;
  const mentorLivingCount = sponsorSimulation && mentorDistrict !== null ? getMentorDistrictLivingCount(sponsorSimulation, sponsorSimulationParticipants, mentorDistrict) : 0;
  const mentorDistrictDead = sponsorSimulation && mentorDistrict !== null ? isMentorDistrictEliminated(sponsorSimulation, sponsorSimulationParticipants, mentorDistrict) : false;
  const mentorEligibleTributes = sponsorSimulation && mentorDistrict !== null ? getEligibleSponsorTributes(sponsorSimulation, sponsorSimulationParticipants, mentorDistrict) : [];
  const selectedSponsorRecipientIdForDispatch = mentorEligibleTributes.some((tribute) => tribute.id === selectedSponsorRecipientId)
    ? selectedSponsorRecipientId
    : mentorEligibleTributes[0]?.id ?? "";
  const availableSponsorGifts = sponsorSimulation && sponsorSimulation.status === "running" && mentorDistrict !== null
    ? multiplayerSession
      ? SPONSOR_GIFTS.filter((gift) => getSponsorGiftPrice(gift.id, sponsorSimulation.day) <= (mentorFund?.balance ?? 0))
      : getAvailableSponsorGifts(sponsorSimulation, mentorDistrict)
    : [];
  const sponsorCatalogPageCount = Math.max(1, Math.ceil(availableSponsorGifts.length / SPONSOR_HARDWARE_SLOT_COUNT));
  const sponsorAvailabilityKey = [
    sponsorSimulation?.id ?? "no-game",
    sponsorSimulation?.day ?? 0,
    mentorDistrict ?? "no-mentor",
    availableSponsorGifts.map((gift) => gift.id).join(",")
  ].join(":");
  useEffect(() => {
    setSponsorCatalogPage(0);
    setActiveSponsorSlot(0);
    setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
  }, [sponsorAvailabilityKey]);
  const activeSponsorGiftId = sponsorPackageSlots[activeSponsorSlot] ?? null;
  const selectedSponsorGift = activeSponsorGiftId ? getSponsorGift(activeSponsorGiftId) : undefined;
  const selectedSponsorGiftAvailable = Boolean(selectedSponsorGift && availableSponsorGifts.some((gift) => gift.id === selectedSponsorGift.id));
  const currentSponsorGiftPrice = sponsorSimulation && selectedSponsorGift ? getSponsorGiftPrice(selectedSponsorGift.id, sponsorSimulation.day) : 0;
  const nextSponsorFunding = sponsorSimulation && mentorDistrict !== null && !multiplayerSession ? getDailySponsorFunding(sponsorSimulation, sponsorSimulationParticipants, mentorDistrict) : 0;
  const selectedDistrictWiki = DISTRICT_ENCYCLOPEDIA.find((entry) => entry.district === districtWikiNumber) ?? DISTRICT_ENCYCLOPEDIA[0];
  const selectedArenaWikiBiome = BIOME_LIBRARY.find((biome) => biome.id === arenaGuideBiome) ?? BIOME_LIBRARY[0];
  const selectedSponsorWikiGift = SPONSOR_GIFTS.find((gift) => gift.id === sponsorGuideGiftId) ?? SPONSOR_GIFTS[0];
  const registeredDistrictTributes = game.tributes.filter((tribute) => tribute.name.trim().length > 0);
  const registeredReserveTributes = game.unassignedTributes.filter((tribute) => tribute.name.trim().length > 0);
  const selectedDistrictTribute = registeredDistrictTributes.find((tribute) => tribute.id === selectedDistrictTributeId) ?? null;
  const selectedReserveTribute = registeredReserveTributes.find((tribute) => tribute.id === selectedDistrictTributeId) ?? null;
  const selectedDistrictTributeBiography = selectedDistrictTribute?.biography?.length
    ? selectedDistrictTribute.biography
    : selectedDistrictTribute
      ? generateTributeBiography(selectedDistrictTribute, getDistrictProfile(selectedDistrictTribute.district), Math.random, game.tributes)
      : [];
  const selectedCreativeDirectoryTribute = namedCreativeTributes.find((tribute) => tribute.id === selectedDistrictTributeId) ?? null;
  const selectedCreativeDirectoryBiography = selectedCreativeDirectoryTribute?.biography?.length
    ? selectedCreativeDirectoryTribute.biography
    : selectedCreativeDirectoryTribute
      ? generateTributeBiography(selectedCreativeDirectoryTribute, getDistrictProfile(selectedCreativeDirectoryTribute.district), Math.random, game.creativeTributes)
      : [];
  function retirePersonalTributesFromMultiplayer(tributeIds: string[]) {
    const ids = Array.from(new Set(tributeIds.filter((id) => typeof id === "string" && id.trim().length > 0)));
    if (ids.length === 0) return;
    const retired = new Set(ids);
    setSoloTributesForMultiplayer((current) => current.filter((tribute) => !retired.has(tribute.id)));
    setPlayerTribute((current) => current && retired.has(current.id) ? null : current);
    setDraft((current) => current && retired.has(current.id) ? null : current);
    setSelectedDistrictTributeId((current) => current && retired.has(current) ? null : current);

    try {
      const knownRetired = new Set(readRetiredPersonalTributeIds());
      ids.forEach((id) => knownRetired.add(id));
      window.localStorage.setItem(RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY, JSON.stringify(Array.from(knownRetired).slice(-1000)));

      const storedSolo = window.localStorage.getItem(STORAGE_KEY);
      if (storedSolo) {
        const soloGame = normalizeSoloGame(parseGame(JSON.parse(storedSolo)));
        const updatedSolo = removeTributesFromSoloRegistry(soloGame, ids);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSolo));
      }
    } catch {
      setNotice("Le tribut a été retiré de cette édition, mais la sauvegarde Solo n'a pas pu être actualisée sur cet appareil.");
    }
  }

  const multiplayerOwnedTributes = useMemo(() => {
    const currentSimulation = game.simulation;
    if (!multiplayerSession || !currentSimulation || currentSimulation.origin !== "multijoueur") return [];
    if (multiplayerSession.role === "joueur") return playerTribute ? [playerTribute] : [];
    if (multiplayerSession.role === "organisateur") {
      const ownedIds = new Set(soloTributesForMultiplayer.map((tribute) => tribute.id));
      if (playerTribute) ownedIds.add(playerTribute.id);
      return currentSimulation.participantTributes.filter((tribute) => ownedIds.has(tribute.id));
    }
    return [];
  }, [multiplayerSession, game.simulation, playerTribute, soloTributesForMultiplayer]);

  useEffect(() => {
    const currentSimulation = game.simulation;
    if (!ready || !currentSimulation || currentSimulation.origin !== "multijoueur" || multiplayerOwnedTributes.length === 0) return;
    const previousIds = new Set(multiplayerMemorial.map((record) => record.id));
    const nextMemorial = multiplayerOwnedTributes.reduce(
      (records, tribute) => recordEliminationInMemorial(records, currentSimulation, tribute.id, {
        allowMultiplayer: true,
        personalTribute: tribute
      }),
      multiplayerMemorial
    );
    const newlyRecorded = nextMemorial.filter((record) => !previousIds.has(record.id));
    if (newlyRecorded.length === 0) return;
    setMultiplayerMemorial(nextMemorial);
    retirePersonalTributesFromMultiplayer(newlyRecorded.map((record) => record.tribute.id));
  }, [ready, game.simulation, multiplayerOwnedTributes, multiplayerMemorial]);

  // Le marqueur partagé évite qu'un tribut éliminé soit réimporté depuis le profil du membre.
  // Il permet aussi de purger le registre Solo du propriétaire lorsqu'il retrouve la salle.
  useEffect(() => {
    if (!ready || gameMode !== "multijoueur" || !multiplayerSession) return;
    const locallyOwnedIds = new Set(soloTributesForMultiplayer.map((tribute) => tribute.id));
    const retiredLocallyOwnedIds = game.retiredMultiplayerTributeIds.filter((id) => locallyOwnedIds.has(id));
    if (retiredLocallyOwnedIds.length > 0) retirePersonalTributesFromMultiplayer(retiredLocallyOwnedIds);
  }, [ready, gameMode, multiplayerSession?.roomId, game.retiredMultiplayerTributeIds, soloTributesForMultiplayer]);

  const memorialRecords = useMemo(() => {
    const recordsById = new Map<string, MemorialRecord>();
    [...game.memorial, ...multiplayerMemorial].forEach((record) => recordsById.set(record.id, record));
    return Array.from(recordsById.values()).sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
  }, [game.memorial, multiplayerMemorial]);
  const selectedMemorial = memorialRecords.find((entry) => entry.id === selectedMemorialId) ?? null;
  const memorialForDistrict = memorialRecords.filter((entry) => entry.district === selectedMemorialDistrict);

  const visibleTributes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    const source = gameMode === "multijoueur"
      ? multiplayerSession?.role === "joueur"
        ? (playerTribute && !game.retiredMultiplayerTributeIds.includes(playerTribute.id) ? [playerTribute] : [])
        : multiplayerSession ? game.tributes : []
      : game.tributes;
    return source.filter((tribute) => {
      const matchesName = !query || tribute.name.toLocaleLowerCase("fr").includes(query);
      const matchesDistrict = districtFilter === "all" || String(tribute.district) === districtFilter;
      return matchesName && matchesDistrict;
    });
  }, [game.tributes, gameMode, multiplayerSession, playerTribute, game.retiredMultiplayerTributeIds, search, districtFilter]);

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

  function exportTributes() {
    const data = {
      format: "hunger-games-multiplayer",
      version: 1,
      exportedAt: new Date().toISOString(),
      game
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "hunger-games-tributs.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setNotice("Export JSON prepare.");
  }

  function importTributes(event: ChangeEvent<HTMLInputElement>) {
    if (game.simulation?.status === "running") {
      setNotice("Impossible de remplacer les tributs pendant une simulation en cours.");
      event.target.value = "";
      return;
    }
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => setNotice("Impossible de lire le fichier JSON.");
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { game?: unknown; tributes?: unknown };
        const candidate = parsed.game ?? parsed;
        if (!candidate || typeof candidate !== "object" || !Array.isArray((candidate as { tributes?: unknown }).tributes)) {
          throw new Error("Format invalide : la liste des tributs est absente.");
        }
        const imported = removeTributesFromSoloRegistry(parseGame(candidate), readRetiredPersonalTributeIds());
        if (!window.confirm("Remplacer les tributs actuellement enregistres par ceux du fichier ?")) return;
        setNotice("Normalisation des portraits du fichier…");
        const squareImport = await normalizePortraitsToSquare(imported);
        setGame(squareImport);
        setNotice("Import termine. Tous les portraits importes ont ete verifies au format 1:1.");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Ce fichier JSON ne peut pas etre importe.");
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function toggleGameSound() {
    const nextEnabled = !gameSoundEnabledRef.current;
    gameSoundEnabledRef.current = nextEnabled;
    setGameSoundEnabled(nextEnabled);

    const audio = cannonAudio.current;
    if (nextEnabled && computerPoweredOnRef.current && gameVolumeRef.current > 0 && audio) {
      cannonAudioUnlocking.current = true;
      audio.pause();
      audio.currentTime = 0;
      audio.muted = true;
      audio.volume = 0;
      const unlock = audio.play();
      if (unlock) {
        void unlock.then(() => {
          audio.pause();
          audio.currentTime = 0;
          cannonAudioUnlocking.current = false;
          const canPlaySound = gameSoundEnabledRef.current && computerPoweredOnRef.current && gameVolumeRef.current > 0;
          audio.muted = !canPlaySound;
          audio.volume = gameVolumeRef.current / 100;
        }).catch(() => {
          cannonAudioUnlocking.current = false;
          const canPlaySound = gameSoundEnabledRef.current && computerPoweredOnRef.current && gameVolumeRef.current > 0;
          audio.muted = !canPlaySound;
          audio.volume = gameVolumeRef.current / 100;
        });
      } else {
        cannonAudioUnlocking.current = false;
      }
    }
  }

  function changeGameVolume(delta: number) {
    const nextVolume = Math.max(0, Math.min(100, gameVolumeRef.current + delta));
    gameVolumeRef.current = nextVolume;
    setGameVolume(nextVolume);
  }

  function resetComputerViewport() {
    const viewport = document.querySelector<HTMLElement>(".panem-terminal-station .panem-computer-viewport");
    if (!viewport) return;
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
  }

  function powerOnComputer() {
    if (computerPoweredOnRef.current) return;
    resetComputerViewport();
    computerPoweredOnRef.current = true;
    setComputerPoweredOn(true);
    setIntroLeaving(false);
    setPcLockVideoSrc(choosePcLockVideo());
    if (!shouldRunComputerStartupIntro(gameRef.current.simulation, introEnabled)) {
      setIntroVisible(false);
      return;
    }
    setIntroVideoSrc(chooseIntroVideo());
    setIntroVideoUnavailable(false);
    setIntroPlaybackStarted(false);
    setIntroPhase("blackout");
    setIntroVisible(true);
  }

  function powerOffComputer() {
    if (!computerPoweredOnRef.current) return;
    computerPoweredOnRef.current = false;
    setComputerPoweredOn(false);
    if (shouldReturnToHomeAfterPowerOff(gameRef.current.simulation)) {
      activeTabRef.current = "home";
      setActiveTab("home");
      navigationHistoryRef.current = [];
      navigationPathRef.current = ["home"];
      navigationIndexRef.current = 0;
      simulationNavigationLockedRef.current = false;
      setArenaPreflightOpen(false);
      if (typeof window !== "undefined") {
        window.history.replaceState({ ...(window.history.state ?? {}), panemTab: "home", panemIndex: 0 }, "");
      }
    }
    introVideo.current?.pause();
    const audio = cannonAudio.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIntroVisible(false);
    setIntroLeaving(false);
    setIntroPhase("blackout");
    setIntroPlaybackStarted(false);
    setIntroVideoUnavailable(false);
  }

  function toggleComputerPower() {
    if (computerPoweredOnRef.current) powerOffComputer();
    else powerOnComputer();
  }

  function startChannelChange() {
    if (introPhase !== "broadcast") return;
    introVideo.current?.pause();
    setIntroPhase("boot");
  }

  function closeIntro() {
    if (introLeaving) return;
    resetComputerViewport();
    if (introVideo.current) introVideo.current.pause();
    setIntroLeaving(true);
    window.setTimeout(() => {
      setIntroVisible(false);
      setIntroLeaving(false);
    }, 480);
  }

  function skipIntro() {
    startChannelChange();
  }


  function updateSetting<K extends keyof GameState["settings"]>(key: K, value: GameState["settings"][K]) {
    setGame((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  }

  function configureRoster(tributeLimit: number) {
    if (game.simulation?.status === "running") {
      setNotice("La taille de la partie ne peut pas changer pendant les Jeux.");
      return;
    }
    setGame((current) => {
      let nextTributes = [...current.tributes];
      let selected = nextTributes.filter((tribute) => tribute.selectedForGame).length;
      if (selected > tributeLimit) {
        let remaining = tributeLimit;
        nextTributes = nextTributes.map((tribute) => {
          if (!tribute.selectedForGame) return tribute;
          if (remaining > 0) { remaining -= 1; return tribute; }
          return { ...tribute, selectedForGame: false };
        });
      } else if (selected < tributeLimit) {
        let needed = tributeLimit - selected;
        nextTributes = nextTributes.map((tribute) => {
          if (tribute.selectedForGame || needed <= 0) return tribute;
          needed -= 1;
          return { ...tribute, selectedForGame: true };
        });
        while (needed > 0 && nextTributes.length < 48) {
          const district = (nextTributes.length % DISTRICT_COUNT) + 1;
          nextTributes.push({ ...emptyTribute(district), selectedForGame: true });
          needed -= 1;
        }
      }
      return { ...current, settings: { ...current.settings, tributeLimit }, tributes: nextTributes };
    });
    setNotice(`Configuration enregistrée : ${tributeLimit} tributs. Les personnages non retenus sont conservés en réserve. Les 12 districts restent disponibles.`);
  }

  function updateArenaCountdownFromAudio() {
    const audio = arenaCountdownAudioRef.current;
    if (!audio) return;
    const elapsed = Math.max(0, audio.currentTime || 0);
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 55.2;
    setArenaCountdownValue(Math.max(0, Math.ceil(50 - elapsed)));
    setArenaAudioRemaining(Math.max(0, duration - elapsed));
    // Le signal du compte à rebours est la seule condition de départ : aucun écran vidéo ne s'intercale.
    if (elapsed >= 50 && arenaCountdownLaunchRef.current && arenaCountdownStatus !== "launching") {
      finishArenaCountdown();
    }
  }

  function beginArenaCountdown(target: ArenaCountdownLaunchTarget) {
    if (["starting", "playing", "launching"].includes(arenaCountdownStatus)) return;
    if (target.kind === "solo" && !hasPersonalSoloTribute) {
      setNotice("Crée d’abord ton personnage dans un district avant de lancer les Jeux.");
      return;
    }
    if (target.kind !== "multiplayer") {
      const prepared = localArenaPreparationRef.current;
      if (!prepared || prepared.target.kind !== target.kind) {
        setNotice("La présentation des sponsors doit être terminée avant le compte à rebours.");
        return;
      }
    }
    if (target.kind === "multiplayer" && (!multiplayerSession || multiplayerSession.role !== "organisateur" || !multiplayerSponsorsPrepared || !canLaunchSimulation)) {
      setNotice("La présentation aux sponsors doit être terminée et tous les tributs doivent être prêts avant le compte à rebours.");
      return;
    }
    if (target.kind === "creative") {
      const createdCount = getSelectedCreativeTributes(game.creativeTributes).length;
      if (createdCount < 2) {
        setNotice("Sélectionne au moins deux personnages créés avant de lancer les Jeux.");
        return;
      }
      if (target.totalLimit !== null && createdCount > target.totalLimit) {
        setNotice("Le format choisi est trop petit pour le nombre de personnages créés retenus.");
        return;
      }
      if (createdCount > 48) {
        setNotice("L’arène ne peut pas accueillir plus de 48 tributs.");
        return;
      }
      const prepared = localArenaPreparationRef.current;
      if (!prepared || prepared.target.kind !== "creative" || !prepared.sponsorPresentation ||
          prepared.mentorDistrict === null || prepared.mentorDistrict === undefined || !prepared.mentorTributeId ||
          !prepared.participants.some((tribute) => tribute.id === prepared.mentorTributeId && tribute.district === prepared.mentorDistrict)) {
        setNotice("Choisis ton district mentor et son tribut représentant, puis valide la présentation aux sponsors.");
        return;
      }
    }

    const audio = arenaCountdownAudioRef.current;
    if (!audio) {
      setArenaCountdownStatus("error");
      setNotice("Le fichier audio du départ est introuvable.");
      return;
    }
    if (!arenaCountdownAudioReady || audio.readyState < 3) {
      setNotice(arenaCountdownAudioLoading ? "Préparation de la bande audio en cours." : "La bande audio n’est pas encore prête.");
      return;
    }

    arenaCountdownLaunchRef.current = target;
    setArenaGameEntryFade(false);
    if (target.kind === "solo") setQuickGeneratedCount(target.generatedTributes);
    setArenaCountdownValue(50);
    setArenaAudioRemaining(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 55.2);
    simulationNavigationLockedRef.current = true;
    setArenaCountdownStatus("starting");
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = Math.max(0, Math.min(1, gameVolume / 100));
    void audio.play().then(() => {
      setArenaCountdownStatus("playing");
      updateArenaCountdownFromAudio();
    }).catch(() => {
      simulationNavigationLockedRef.current = false;
      setArenaCountdownStatus("error");
      setNotice("La lecture du compte à rebours a été bloquée. Appuie à nouveau sur le format choisi pour réessayer.");
    });
  }

  function startArenaCountdown(generatedTributes: 23 | 47) {
    try {
      const player = game.tributes[0];
      if (!player?.name.trim()) throw new Error("Crée d’abord ton personnage dans un district avant de lancer les Jeux.");
      const participants = generateQuickSoloRoster(player, generatedTributes);
      const sponsorPresentation = createSponsorPresentation(participants);
      setPreparedLocalArenaLaunch({
        target: { kind: "solo", generatedTributes },
        participants,
        sponsorPresentation
      });
      setQuickGeneratedCount(generatedTributes);
      setArenaGameEntryFade(false);
      setNotice("La présentation aux sponsors est prête. Le chrono ne commencera qu’après ta validation.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de préparer la présentation aux sponsors.");
    }
  }

  function startCreativeArenaCountdown(totalLimit: 24 | 48 | null) {
    try {
      if (game.creativeSimulation?.status === "running") {
        throw new Error("Une partie Créative est déjà en cours. Reprends le direct existant.");
      }
      const createdParticipants = getSelectedCreativeTributes(game.creativeTributes);
      if (createdParticipants.length < 2) throw new Error("Sélectionne au moins deux personnages créés dans le registre Créatif.");
      if (createdParticipants.length > 48 || (totalLimit !== null && createdParticipants.length > totalLimit)) {
        throw new Error("Le format choisi est trop petit pour les personnages créés retenus.");
      }
      if (new Set(createdParticipants.map((tribute) => tribute.id)).size !== createdParticipants.length) {
        throw new Error("Chaque personnage doit avoir une identité unique.");
      }
      const generatedCount = totalLimit === null ? 0 : totalLimit - createdParticipants.length;
      const participants = generateCreativeRoster(game.creativeTributes, generatedCount);
      const expectedTotal = totalLimit ?? createdParticipants.length;
      if (participants.length !== expectedTotal || participants.length > 48) {
        throw new Error("Le total de participants ne respecte pas le format choisi.");
      }
      setPreparedLocalArenaLaunch({
        target: { kind: "creative", totalLimit },
        participants,
        sponsorPresentation: null,
        mentorDistrict: null,
        mentorTributeId: null
      });
      setArenaGameEntryFade(false);
      setNotice("Choisis d’abord ton district mentor, puis le tribut que tu souhaites accompagner auprès des sponsors.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de préparer le roster Créatif.");
    }
  }

  function updateCreativeMentorDistrict(district: number) {
    const prepared = localArenaPreparationRef.current;
    if (!prepared || prepared.target.kind !== "creative" || prepared.sponsorPresentation) return;
    if (!prepared.participants.some((tribute) => tribute.district === district)) return;
    setPreparedLocalArenaLaunch({ ...prepared, mentorDistrict: district, mentorTributeId: null });
  }

  function updateCreativeMentorTribute(tributeId: string) {
    const prepared = localArenaPreparationRef.current;
    if (!prepared || prepared.target.kind !== "creative" || prepared.sponsorPresentation || prepared.mentorDistrict === null || prepared.mentorDistrict === undefined) return;
    if (!prepared.participants.some((tribute) => tribute.id === tributeId && tribute.district === prepared.mentorDistrict)) return;
    setPreparedLocalArenaLaunch({ ...prepared, mentorTributeId: tributeId });
  }

  function prepareCreativeSponsorPresentation() {
    const prepared = localArenaPreparationRef.current;
    if (!prepared || prepared.target.kind !== "creative" || prepared.sponsorPresentation) return;
    if (prepared.mentorDistrict === null || prepared.mentorDistrict === undefined || !prepared.mentorTributeId) {
      setNotice("Choisis un district puis un tribut de ce district avant la présentation aux sponsors.");
      return;
    }
    const selectedMentorTribute = prepared.participants.find((tribute) =>
      tribute.id === prepared.mentorTributeId && tribute.district === prepared.mentorDistrict
    );
    if (!selectedMentorTribute) {
      setNotice("Le tribut choisi ne fait pas partie du district mentor sélectionné.");
      return;
    }
    try {
      const sponsorPresentation = createSponsorPresentation(prepared.participants);
      setPreparedLocalArenaLaunch({ ...prepared, sponsorPresentation });
      setSelectedSponsorRecipientId(selectedMentorTribute.id);
      setNotice("District " + prepared.mentorDistrict + " confirmé. " + selectedMentorTribute.name + " est ton tribut à accompagner auprès des sponsors.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de préparer la présentation aux sponsors.");
    }
  }

  function changeCreativeMentorSelection() {
    const prepared = localArenaPreparationRef.current;
    if (!prepared || prepared.target.kind !== "creative") return;
    setPreparedLocalArenaLaunch({ ...prepared, sponsorPresentation: null });
  }

  function startMultiplayerArenaCountdown() {
    beginArenaCountdown({ kind: "multiplayer" });
  }

  function finishArenaCountdown() {
    setArenaCountdownValue(0);
    setArenaAudioRemaining(0);
    setArenaCountdownStatus("launching");
    const launchTarget = arenaCountdownLaunchRef.current;
    if (!launchTarget) {
      simulationNavigationLockedRef.current = false;
      setArenaCountdownStatus("error");
      setNotice("Le format de départ a été perdu. Sélectionne à nouveau une option.");
      return;
    }
    if (launchTarget.kind === "multiplayer") {
      launchSimulation();
      return;
    }
    const prepared = localArenaPreparationRef.current;
    if (!prepared || !prepared.sponsorPresentation || prepared.target.kind !== launchTarget.kind ||
        (launchTarget.kind === "solo" && prepared.target.kind === "solo" && prepared.target.generatedTributes !== launchTarget.generatedTributes) ||
        (launchTarget.kind === "creative" && prepared.target.kind === "creative" && prepared.target.totalLimit !== launchTarget.totalLimit)) {
      simulationNavigationLockedRef.current = false;
      setArenaCountdownStatus("error");
      setNotice("La présentation des sponsors ne correspond plus au format préparé. Recommence la préparation.");
      return;
    }
    launchPreparedLocalSimulation(prepared);
  }

  function handleArenaCountdownAudioError() {
    simulationNavigationLockedRef.current = false;
    setArenaCountdownAudioReady(false);
    setArenaCountdownAudioLoading(false);
    setArenaCountdownStatus("error");
    setNotice("Impossible de lire le fichier audio du départ.");
  }

  function launchPreparedLocalSimulation(prepared: PreparedLocalArenaLaunch) {
    try {
      const { target, participants, sponsorPresentation } = prepared;
      if (target.kind === "creative" && game.creativeSimulation?.status === "running") {
        throw new Error("Une partie Créative est déjà en cours. Reprends le direct existant.");
      }
      if (target.kind === "creative" && (
        !sponsorPresentation || prepared.mentorDistrict === null || prepared.mentorDistrict === undefined ||
        !prepared.mentorTributeId ||
        !participants.some((tribute) => tribute.id === prepared.mentorTributeId && tribute.district === prepared.mentorDistrict)
      )) {
        throw new Error("Le district mentor et son tribut représentant doivent être confirmés avant le départ.");
      }
      if (!sponsorPresentation) throw new Error("La présentation aux sponsors n’est pas prête.");
      const nextSimulation = startSimulation(participants, new Date(), undefined, game.settings.weather, {
        origin: target.kind,
        mentorDistrict: target.kind === "solo" ? game.tributes[0].district : prepared.mentorDistrict,
        ...(target.kind === "solo" ? { memorialEligibleTributeIds: [game.tributes[0].id] } : {}),
        sponsorPresentation
      });
      setGame((current) => target.kind === "solo"
        ? {
            ...current,
            settings: { ...current.settings, automaticProgression: true },
            simulation: nextSimulation
          }
        : { ...current, creativeSimulation: nextSimulation });
      if (target.kind === "creative") {
        const mentorDistrict = prepared.mentorDistrict as number;
        const mentorTributeId = prepared.mentorTributeId as string;
        setMentorDistrict(mentorDistrict);
        setSelectedSponsorRecipientId(mentorTributeId);
        try {
          window.localStorage.setItem("hunger-games-mentor-district:" + nextSimulation.id, String(mentorDistrict));
        } catch {
          setNotice("La partie est prête, mais le district mentor ne pourra pas être restauré automatiquement après fermeture du navigateur.");
        }
      }
      setArenaGameEntryFade(true);
      setAutoPaused(false);
      setCreativeAutoPaused(false);
      setArenaCountdownStatus("idle");
      setArenaCountdownValue(50);
      setArenaPreflightOpen(false);
      arenaCountdownLaunchRef.current = null;
      setPreparedLocalArenaLaunch(null);
      if (target.kind === "solo") {
        navigateTo("simulation");
        setNotice("Les Jeux commencent avec " + participants.length + " tributs. Les dons annoncés sont intégrés aux portefeuilles de leurs districts.");
      } else {
        navigateTo("creative-simulation");
        const createdCount = getSelectedCreativeTributes(game.creativeTributes).length;
        const generatedCount = participants.length - createdCount;
        setNotice(target.totalLimit === null
          ? "Les Jeux Créatifs commencent avec tes " + participants.length + " personnages créés, sans adversaires générés."
          : "Les Jeux Créatifs commencent avec " + createdCount + " personnage(s) créé(s) et " +
            generatedCount + " adversaire(s) généré(s), soit " + participants.length + " tributs au total.");
      }
    } catch (error) {
      simulationNavigationLockedRef.current = false;
      setArenaCountdownStatus("error");
      setNotice(error instanceof Error ? error.message : "Impossible de lancer la partie préparée.");
    }
  }

  function launchSimulation() {
    if (!multiplayerSession) {
      setNotice("Le départ doit passer par la présentation aux sponsors et le compte à rebours.");
      return;
    }
    if (multiplayerSession.role !== "organisateur") {
      setNotice("Le créateur de la partie déclenche le départ ; il participe ensuite comme mentor de son district.");
      return;
    }
    if (!multiplayerSponsorsPrepared) {
      setNotice("La présentation aux sponsors doit être terminée avant le départ.");
      return;
    }
    if (!canLaunchSimulation) {
      setNotice("Les tributs apportés par les participants ne sont pas prêts pour le départ.");
      return;
    }
    try {
      const participants = game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim());
      if (participants.length < 2 || participants.length > 48) {
        throw new Error("La partie doit contenir entre 2 et 48 tributs apportés par les joueurs.");
      }
      const nextSimulation = startSimulation(participants, new Date(), undefined, game.settings.weather, { origin: "multijoueur" });
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      setArenaGameEntryFade(true);
      setAutoPaused(false);
      setArenaCountdownStatus("idle");
      setArenaPreflightOpen(false);
      arenaCountdownLaunchRef.current = null;
      navigateTo("simulation");
      setNotice("Les Jeux commencent avec " + participants.length + " tributs apportés par les mentors.");
    } catch (error) {
      simulationNavigationLockedRef.current = false;
      setArenaCountdownStatus("error");
      setNotice(error instanceof Error ? error.message : "Impossible de lancer la simulation multijoueur.");
    }
  }

  function advanceCreativeGame() {
    if (!game.creativeSimulation || game.creativeSimulation.status !== "running") return;
    const before = game.creativeSimulation.events.length;
    const next = advanceSimulation(game.creativeSimulation, game.creativeSimulation.participantTributes);
    setGame((current) => ({ ...current, creativeSimulation: next }));
    const newest = next.events.length > before ? next.events[next.events.length - 1] : undefined;
    if (newest?.outcome === "elimination") playCannonSound();
    if (next.status === "finished") setNotice("La partie Créative est terminée. Les fiches restent dans ton registre Créatif.");
  }

  function resetCreativeSimulation() {
    if (!game.creativeSimulation) return;
    if (!window.confirm("Réinitialiser la simulation Créative ? Les personnages enregistrés dans Créatif seront conservés.")) return;
    setGame((current) => ({
      ...current,
      creativeSimulation: null,
      completedEditions: current.creativeSimulation?.status === "finished"
        ? archiveCompletedEdition(current.completedEditions ?? [], current.creativeSimulation)
        : current.completedEditions ?? []
    }));
    setCreativeAutoPaused(false);
    navigateTo("creative");
    setNotice("La simulation Créative a été effacée. Le registre Créatif est conservé.");
  }

  function playCannonSound() {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0 || cannonAudioUnlocking.current) return;
    const audio = cannonAudio.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = gameVolume / 100;
    void audio.play().catch(() => {
      setNotice("Le navigateur a bloqué le son du canon. Réactive le son avec le bouton SON de la coque.");
    });
  }

  function playParachuteSound() {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0) return;
    try {
      const context = new window.AudioContext();
      activeGameAudioContexts.current.add(context);
      void context.resume();
      const notes = [1174.66, 1567.98, 1975.53];
      notes.forEach((frequency, index) => {
        const start = context.currentTime + index * 0.16;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.16 * (gameVolume / 100), start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.5);
      });
      window.setTimeout(() => {
        activeGameAudioContexts.current.delete(context);
        void context.close();
      }, 1200);
    } catch {
      setNotice("Le colis est livré. Le navigateur n'a pas autorisé le son du parachute.");
    }
  }

  function activateSponsorSlot(slot: number, giftId: string) {
    const safeSlot = Math.max(0, Math.min(SPONSOR_HARDWARE_SLOT_COUNT - 1, slot));
    setActiveSponsorSlot(safeSlot);
    const gift = getSponsorGift(giftId);
    if (!gift) {
      setNotice("Ce colis n'existe pas dans le catalogue sponsor.");
      return;
    }
    if (!availableSponsorGifts.some((availableGift) => availableGift.id === gift.id)) {
      const price = sponsorSimulation ? getSponsorGiftPrice(gift.id, sponsorSimulation.day) : gift.basePrice;
      setNotice(
        gift.name + " coûte " + price.toLocaleString("fr-FR") +
        " crédits. Le fonds du District " + (mentorDistrict ?? "choisi") + " est insuffisant."
      );
      return;
    }
    setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, (_, index) => index === safeSlot ? gift.id : null));
  }

  function changeSponsorCatalogPage(nextPage: number) {
    const safePage = Math.max(0, Math.min(sponsorCatalogPageCount - 1, nextPage));
    if (safePage === sponsorCatalogPage) return;
    setSponsorCatalogPage(safePage);
    setActiveSponsorSlot(0);
    setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
  }

  async function chooseMentorDistrict(value: string) {
    if (mentorDistrict !== null || !sponsorSimulation) return;
    const district = Number(value);
    if (!Number.isInteger(district) || !mentorDistrictChoices.includes(district)) {
      setNotice("Choisis un district représenté dans cette partie.");
      return;
    }
    if (multiplayerSession && multiplayerSession.role !== "spectateur") {
      const { data, error } = await multiplayerSession.client.rpc("set_hg_mentor_district", { p_room_id: multiplayerSession.roomId, p_district: district });
      if (error) { setNotice(error.message); return; }
      setMentorDistrict(Number(data));
      setMultiplayerSession({ ...multiplayerSession, mentorDistrict: Number(data) });
    } else {
      setMentorDistrict(district);
    }
    const creativeSimulationActive = activeTab === "creative-simulation";
    setGame((current) => {
      const currentSimulation = creativeSimulationActive ? current.creativeSimulation : current.simulation;
      if (!currentSimulation) return current;
      const claimed = claimLegacySponsorReserve(currentSimulation, district);
      return creativeSimulationActive
        ? { ...current, creativeSimulation: claimed }
        : { ...current, simulation: claimed };
    });
    try {
      window.localStorage.setItem("hunger-games-mentor-district:" + sponsorSimulation.id, String(district));
    } catch {
      setNotice("Le district est choisi pour cette session, mais son verrouillage local ne peut pas être sauvegardé.");
    }
    setNotice("Tu es désormais le mentor du District " + district + " pour toute cette partie.");
  }

  async function dispatchSponsorGift(tributeId: string) {
    if (!sponsorSimulation || sponsorSimulation.status !== "running") {
      setNotice("Les sponsors ne peuvent envoyer de colis qu'avant la fin des Jeux.");
      return;
    }
    const preparedGift = selectedSponsorGift;
    if (mentorDistrict === null || !preparedGift || !selectedSponsorGiftAvailable) {
      setNotice(sponsorSimulation.origin === "multijoueur"
        ? "Le portefeuille partagé de ton district n'est pas encore chargé ou aucun colis n'est sélectionné."
        : sponsorSimulation.origin === "solo"
          ? "Le district de ton tribut n’est pas disponible ou le colis n’est pas prêt."
          : "Choisis ton district mentor puis touche l’un des huit écrans pour sélectionner son colis.");
      return;
    }
    const target = sponsorSimulationParticipants.find((tribute) => tribute.id === tributeId);
    if (!target) {
      setNotice("Ce tribut n'existe plus dans la partie.");
      return;
    }
    try {
      if (multiplayerSession) {
        if (multiplayerSession.role === "spectateur") throw new Error("Les spectateurs ne peuvent pas envoyer de sponsors.");
        const { error } = await multiplayerSession.client.rpc("request_hg_sponsor_action", {
          p_room_id: multiplayerSession.roomId, p_action: "cadeau",
          p_payload: { tribute_id: tributeId, gift_id: preparedGift.id }
        });
        if (error) throw error;
        setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
        setNotice("Colis commandé : le portefeuille partagé du District " + mentorDistrict + " est débité. La livraison est transmise à l'Arène.");
        return;
      }
      const nextSimulation = sendSponsorGift(sponsorSimulation, target, preparedGift.id, mentorDistrict, sponsorSimulationParticipants);
      const creativeSimulationActive = activeTab === "creative-simulation";
      setGame((current) => creativeSimulationActive
        ? { ...current, creativeSimulation: nextSimulation }
        : { ...current, simulation: nextSimulation });
      setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
      playParachuteSound();
      setNotice("Parachute argenté envoyé à " + target.name + " : " + preparedGift.name + ".");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le colis n'a pas pu être envoyé.");
    }
  }

  function importPlayerTribute(tribute: Tribute) {
    try {
      const current = gameRef.current;
      const completeTribute = tribute.biography?.length ? tribute : {
        ...tribute,
        biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), Math.random, current.tributes)
      };
      const wasAlreadyRegistered = current.tributes.some((entry) => entry.id === completeTribute.id);
      const next = registerPlayerTribute(current, completeTribute);
      gameRef.current = next;
      setGame(next);
      setNotice(wasAlreadyRegistered
        ? "Le tribut modifié par son mentor a été synchronisé."
        : "Le tribut du mentor est inscrit dans les participants de l'arène.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible d'ajouter ce tribut au roster.");
    }
  }

  async function processSponsorRequest(request: SponsorRequest) {
    if (!multiplayerSession || multiplayerSession.role !== "organisateur") return;
    let status: "accepte" | "refuse" = "accepte";
    let result = "Action sponsor appliquée.";
    try {
      const current = gameRef.current;
      if (!current.simulation) throw new Error("Aucune simulation active.");
      let nextSimulation = current.simulation;
      if (request.action === "cadeau") {
        const tributeId = String(request.payload.tribute_id ?? "");
        const giftId = String(request.payload.gift_id ?? "");
        const target = current.tributes.find((entry) => entry.id === tributeId);
        if (!target) throw new Error("Tribut cible introuvable.");
        nextSimulation = sendSponsorGift(current.simulation, target, giftId, request.district, current.tributes, new Date(), { chargeWallet: false });
        result = "Parachute envoyé à " + target.name + ". Le portefeuille commun du District " + request.district + " a déjà été débité.";
      } else {
        throw new Error("Aucun transfert entre districts n'est autorisé.");
      }
      const nextGame = { ...current, simulation: nextSimulation };
      gameRef.current = nextGame;
      setGame(nextGame);
      if (request.action === "cadeau") playParachuteSound();
    } catch (error) {
      status = "refuse";
      result = error instanceof Error ? error.message : "Action sponsor refusée.";
    }
    await multiplayerSession.client.rpc("resolve_hg_sponsor_request", {
      p_request_id: request.id, p_status: status, p_result: result
    });
    setNotice(result);
  }

  function queueSponsorRequest(request: SponsorRequest) {
    sponsorQueue.current = sponsorQueue.current.then(() => processSponsorRequest(request)).catch((error) => {
      setNotice(error instanceof Error ? error.message : "Erreur lors du traitement de la demande sponsor.");
    });
  }

  async function processMentorStrategyRequest(request: MentorStrategyRequest) {
    if (!multiplayerSession || multiplayerSession.role !== "organisateur") return;
    let status: "accepte" | "refuse" = "accepte";
    let result = "Doctrine du district mise à jour.";
    try {
      const current = gameRef.current;
      const simulation = current.simulation;
      const validStrategies: MentorStrategyId[] = ["equilibree", "prudente", "discrete", "diplomate", "opportuniste", "offensive"];
      if (!simulation || simulation.status !== "running") throw new Error("Aucune simulation multijoueur active.");
      if (!validStrategies.includes(request.strategy)) throw new Error("Doctrine stratégique inconnue.");
      if (!Number.isInteger(request.district) || request.district < 1 || request.district > 12) throw new Error("District de mentor invalide.");
      const nextSimulation = {
        ...simulation,
        mentorStrategies: {
          ...(simulation.mentorStrategies ?? {}),
          [String(request.district)]: request.strategy
        }
      };
      const nextGame = { ...current, simulation: nextSimulation };
      gameRef.current = nextGame;
      setGame(nextGame);
      const label = {
        equilibree: "polyvalente", prudente: "prudente", discrete: "discrète",
        diplomate: "diplomate", opportuniste: "opportuniste", offensive: "offensive"
      }[request.strategy];
      result = "Doctrine " + label + " activée pour le District " + String(request.district).padStart(2, "0") + ". Les tributs gardent leur autonomie.";
    } catch (error) {
      status = "refuse";
      result = error instanceof Error ? error.message : "La doctrine n'a pas pu être appliquée.";
    }
    const { error } = await multiplayerSession.client.rpc("resolve_hg_mentor_strategy_request", {
      p_request_id: request.id, p_status: status, p_result: result
    });
    if (error) {
      setNotice("La stratégie a été traitée localement, mais sa confirmation multijoueur a échoué. " + error.message);
      return;
    }
    setNotice(result);
  }

  function queueMentorStrategyRequest(request: MentorStrategyRequest) {
    sponsorQueue.current = sponsorQueue.current.then(() => processMentorStrategyRequest(request)).catch((error) => {
      setNotice(error instanceof Error ? error.message : "Erreur lors du traitement de la doctrine du mentor.");
    });
  }

  async function changeMentorStrategy(strategy: MentorStrategyId) {
    const current = gameRef.current;
    const activeSimulation = activeTab === "creative-simulation"
      ? current.creativeSimulation
      : activeTab === "simulation" ? current.simulation : null;
    if (!activeSimulation || activeSimulation.status !== "running") {
      setNotice("La doctrine ne peut être modifiée que pendant une simulation active.");
      return;
    }
    const district = multiplayerSession?.mentorDistrict ?? mentorDistrict ?? activeSimulation.mentorDistrict ??
      (activeSimulation.origin === "solo"
        ? activeSimulation.participantTributes.find((tribute) => activeSimulation.memorialEligibleTributeIds.includes(tribute.id))?.district
          ?? activeSimulation.participantTributes[0]?.district ?? null
        : null);
    if (district === null) {
      setNotice("Le district du mentor n'est pas encore identifié.");
      return;
    }
    if (activeSimulation.origin === "multijoueur") {
      if (!multiplayerSession || multiplayerSession.role === "spectateur") {
        setNotice("Seuls les mentors joueurs peuvent modifier la doctrine de leur district.");
        return;
      }
      const { error } = await multiplayerSession.client.rpc("request_hg_mentor_strategy", {
        p_room_id: multiplayerSession.roomId,
        p_strategy: strategy
      });
      if (error) {
        setNotice(error.message || "La demande de changement stratégique a échoué.");
        return;
      }
      setNotice("Doctrine proposée à la régie. Elle sera appliquée au prochain état partagé ; tes tributs restent autonomes.");
      return;
    }
    const nextSimulation = {
      ...activeSimulation,
      mentorStrategies: { ...(activeSimulation.mentorStrategies ?? {}), [String(district)]: strategy }
    };
    const nextGame = activeTab === "creative-simulation"
      ? { ...current, creativeSimulation: nextSimulation }
      : { ...current, simulation: nextSimulation };
    gameRef.current = nextGame;
    setGame(nextGame);
    setNotice("Doctrine mise à jour pour le District " + String(district).padStart(2, "0") + ". Les tributs conservent leurs décisions autonomes.");
  }

  function advanceGame(scheduledAt?: Date) {
    if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
    if (!game.simulation || game.simulation.status !== "running") return;
    const previousEventCount = game.simulation.events.length;
    const nextSimulation = advanceSimulation(game.simulation, game.simulation.participantTributes, undefined, scheduledAt ?? new Date());
    const newestEvent = nextSimulation.events.length > previousEventCount
      ? nextSimulation.events[nextSimulation.events.length - 1]
      : undefined;
    setGame((current) => {
      let memorial = current.memorial;
      let tributes = current.tributes;
      let retiredMultiplayerTributeIds = current.retiredMultiplayerTributeIds;
      if (newestEvent?.outcome === "elimination" && newestEvent.eliminatedTributeId) {
        if (nextSimulation.origin === "multijoueur") {
          const retiredGame = retireMultiplayerTributeFromRoster(current, newestEvent.eliminatedTributeId);
          tributes = retiredGame.tributes;
          retiredMultiplayerTributeIds = retiredGame.retiredMultiplayerTributeIds;
        } else {
          const updatedMemorial = recordEliminationInMemorial(memorial, nextSimulation, newestEvent.eliminatedTributeId);
          if (updatedMemorial.length > memorial.length) {
            memorial = updatedMemorial;
            tributes = tributes.filter((tribute) => tribute.id !== newestEvent.eliminatedTributeId);
          }
        }
      }
      return {
        ...current,
        simulation: nextSimulation,
        memorial,
        tributes,
        retiredMultiplayerTributeIds,
        completedEditions: nextSimulation.status === "finished"
          ? archiveCompletedEdition(current.completedEditions ?? [], nextSimulation)
          : current.completedEditions ?? []
      };
    });
    if (newestEvent?.outcome === "elimination" && newestEvent.eliminatedTributeId) playCannonSound();
    if (nextSimulation.status === "finished") {
      const champion = nextSimulation.participantTributes.find((tribute) => tribute.id === nextSimulation.winnerTributeId);
      setNotice(champion ? champion.name + " remporte les Jeux." : "Les Jeux sont terminés.");
    }
  }

  function resetSimulation() {
    if (!game.simulation) return;
    if (game.simulation.origin === "solo" && game.simulation.status === "running") return;
    if (!window.confirm("Réinitialiser cette simulation ? Son historique local sera effacé.")) return;
    setGame((current) => ({
      ...current,
      simulation: null,
      completedEditions: current.simulation?.status === "finished"
        ? archiveCompletedEdition(current.completedEditions ?? [], current.simulation)
        : current.completedEditions ?? []
    }));
    setAutoPaused(false);
    setNotice("La simulation a été réinitialisée. Les fiches de tributs sont conservées.");
  }

  useEffect(() => {
    const activeSimulation = game.simulation;
    const soloLive = activeSimulation?.origin === "solo";
    if (!ready || (multiplayerSession && multiplayerSession.role !== "organisateur") ||
      (!game.settings.automaticProgression && !soloLive) || (!soloLive && autoPaused) ||
      !activeSimulation || activeSimulation.status !== "running") return;
    const intervalMs = getNextEventIntervalSeconds(game.settings.eventIntervalSeconds, activeSimulation) * 1000;
    const previousUpdate = Date.parse(activeSimulation.updatedAt);
    const scheduledAt = Number.isFinite(previousUpdate) ? previousUpdate + intervalMs : Date.now() + intervalMs;
    const timer = window.setTimeout(() => advanceGame(new Date(scheduledAt)), Math.max(0, scheduledAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [ready, multiplayerSession, game.settings.automaticProgression, game.settings.eventIntervalSeconds, autoPaused, game.simulation, game.tributes]);

  useEffect(() => {
    if (!ready || activeTab !== "creative-simulation" || !game.settings.automaticProgression || creativeAutoPaused ||
      !game.creativeSimulation || game.creativeSimulation.status !== "running") return;
    const intervalMs = getNextEventIntervalSeconds(game.settings.eventIntervalSeconds, game.creativeSimulation) * 1000;
    const timer = window.setTimeout(advanceCreativeGame, intervalMs);
    return () => window.clearTimeout(timer);
  }, [ready, activeTab, game.settings.automaticProgression, game.settings.eventIntervalSeconds, creativeAutoPaused, game.creativeSimulation]);

  useEffect(() => {
    gameSoundEnabledRef.current = gameSoundEnabled;
    const canPlaySound = gameSoundEnabled && computerPoweredOn && gameVolume > 0;
    const audio = cannonAudio.current;
    if (audio) {
      audio.muted = !canPlaySound || cannonAudioUnlocking.current;
      audio.volume = gameVolume / 100;
      if (!computerPoweredOn || !gameSoundEnabled || gameVolume === 0) {
        audio.pause();
        audio.currentTime = 0;
      }
    }

    const applyMediaSettings = (root: ParentNode) => {
      const mediaElements = Array.from(root.querySelectorAll<HTMLMediaElement>("video, audio"));
      if (root instanceof HTMLMediaElement) mediaElements.unshift(root);
      for (const media of mediaElements) {
        media.volume = gameVolume / 100;
        media.muted = !canPlaySound;
        if (!computerPoweredOn) {
          media.pause();
        } else if (media instanceof HTMLVideoElement && media.autoplay && media.paused) {
          void media.play().catch(() => undefined);
        }
      }
    };

    applyMediaSettings(document);
    const mediaObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLElement) applyMediaSettings(node);
        }
      }
    });
    mediaObserver.observe(document.documentElement, { childList: true, subtree: true });

    if (!canPlaySound) {
      for (const context of activeGameAudioContexts.current) void context.close();
      activeGameAudioContexts.current.clear();
      if (interfaceAudioContext.current?.state === "running") {
        void interfaceAudioContext.current.suspend();
      }
    } else if (interfaceAudioContext.current?.state === "suspended") {
      void interfaceAudioContext.current.resume();
    }

    return () => mediaObserver.disconnect();
  }, [gameSoundEnabled, computerPoweredOn, gameVolume]);

  useEffect(() => {
    if (!gameSoundEnabled || !computerPoweredOn || gameVolume === 0) return;
    const playSignal = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest("button:not(:disabled), a[href], input[type='checkbox']:not(:disabled), input[type='radio']:not(:disabled), select:not(:disabled)");
      if (!control || typeof window.AudioContext === "undefined") return;
      const context = interfaceAudioContext.current ?? (interfaceAudioContext.current = new window.AudioContext());
      if (context.state === "suspended") void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(720, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(510, context.currentTime + 0.045);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018 * (gameVolume / 100), context.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.065);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.07);
    };
    document.addEventListener("click", playSignal, true);
    return () => document.removeEventListener("click", playSignal, true);
  }, [gameSoundEnabled, computerPoweredOn, gameVolume]);

  useEffect(() => {
    if (typeof navigator.getGamepads !== "function") return;
    let animationFrame = 0;
    let connected = false;
    let previousDirection = "";
    const previousButtons = new Map<number, boolean>();
    const getFocusableControls = () => {
      const overlay = document.querySelector<HTMLElement>(".crt-intro:not(.is-leaving), .modal-backdrop");
      const selector = overlay?.classList.contains("crt-intro")
        ? ".crt-intro button:not(:disabled)"
        : overlay
          ? ".modal-backdrop button:not(:disabled), .modal-backdrop input:not(:disabled), .modal-backdrop select:not(:disabled), .modal-backdrop textarea:not(:disabled)"
          : ".main-panel button:not(:disabled), .main-panel a[href], .main-panel input:not(:disabled), .main-panel select:not(:disabled), .main-panel textarea:not(:disabled)";
      return Array.from(document.querySelectorAll<HTMLElement>(selector))
        .filter((element) => element.getClientRects().length > 0 && !element.closest("[aria-hidden='true']"));
    };
    const moveFocus = (direction: string) => {
      const controls = getFocusableControls();
      if (!controls.length) return;
      const currentIndex = controls.indexOf(document.activeElement as HTMLElement);
      const forward = direction === "right" || direction === "down";
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + (forward ? 1 : -1) + controls.length) % controls.length;
      controls[nextIndex]?.focus({ preventScroll: true });
    };
    const pollController = () => {
      const pad = Array.from(navigator.getGamepads()).find((candidate): candidate is Gamepad => Boolean(candidate?.connected));
      const hasPad = Boolean(pad);
      if (hasPad !== connected) {
        connected = hasPad;
        setGamepadConnected(hasPad);
      }
      if (pad) {
        const edge = (index: number) => {
          const pressed = Boolean(pad.buttons[index]?.pressed);
          const wasPressed = previousButtons.get(index) ?? false;
          previousButtons.set(index, pressed);
          return pressed && !wasPressed;
        };
        let dpadDirection = "";
        if (edge(12)) dpadDirection = "up";
        else if (edge(13)) dpadDirection = "down";
        else if (edge(14)) dpadDirection = "left";
        else if (edge(15)) dpadDirection = "right";
        const axisX = pad.axes[0] ?? 0;
        const axisY = pad.axes[1] ?? 0;
        const direction = dpadDirection || (Math.abs(axisX) > 0.65 ? axisX > 0 ? "right" : "left" : Math.abs(axisY) > 0.65 ? axisY > 0 ? "down" : "up" : "");
        if (direction && direction !== previousDirection) moveFocus(direction);
        previousDirection = direction;
        if (edge(0)) {
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) active.click();
          else {
            const first = getFocusableControls()[0];
            first?.focus({ preventScroll: true });
            first?.click();
          }
        }
        if (edge(1)) {
          if (draft) setDraft(null);
          else {
            const intro = document.querySelector<HTMLElement>(".crt-intro:not(.is-leaving)");
            if (intro) {
              const backControl = intro.querySelector<HTMLElement>(".crt-skip-button, .crt-entry-image-button");
              backControl?.click();
            } else if (activeTab !== "dashboard") {
              navigateTo(gameMode === "multijoueur" ? "multiplayer" : "dashboard");
            }
          }
        }
      } else {
        previousButtons.clear();
        previousDirection = "";
      }
      animationFrame = window.requestAnimationFrame(pollController);
    };
    const onConnected = () => setGamepadConnected(true);
    const onDisconnected = () => setGamepadConnected(Array.from(navigator.getGamepads()).some((candidate) => Boolean(candidate?.connected)));
    window.addEventListener("gamepadconnected", onConnected);
    window.addEventListener("gamepaddisconnected", onDisconnected);
    animationFrame = window.requestAnimationFrame(pollController);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("gamepadconnected", onConnected);
      window.removeEventListener("gamepaddisconnected", onDisconnected);
    };
  }, [draft, activeTab, gameMode]);

  const isPlayer = gameMode === "multijoueur" && Boolean(multiplayerSession && ["joueur", "organisateur"].includes(multiplayerSession.role));
  const editorSource = draftCollection === "creative" ? game.creativeTributes : draftCollection === "reserve" ? game.unassignedTributes : game.tributes;
  const editorRelationshipTributes = draftCollection === "creative"
    ? game.creativeTributes
    : draftCollection === "multiplayer"
      ? game.tributes
      : [...game.tributes, ...game.unassignedTributes];
  const editorIsExisting = draft ? (isPlayer ? playerTribute?.id === draft.id : editorSource.some((tribute) => tribute.id === draft.id)) : false;
  const isArenaFormatTerminal = activeTab === "simulation" && gameMode === "solo" && !multiplayerSession && arenaPreflightOpen;
  const isCreativeArenaFormatTerminal = activeTab === "creative-arena";
  const isSoloLiveSimulation = isLiveSoloSimulation(simulation);
  const isCreativeCountdownLocked = activeTab === "creative-arena" &&
    ["starting", "playing", "launching"].includes(arenaCountdownStatus);
  const isSimulationNavigationLocked = (activeTab === "simulation" && (
    ["starting", "playing", "launching"].includes(arenaCountdownStatus) || isSoloLiveSimulation
  )) || isCreativeCountdownLocked;
  simulationNavigationLockedRef.current = isSimulationNavigationLocked;
  const isArenaBroadcastActive = Boolean(
    (activeTab === "simulation" && simulation && !arenaPreflightOpen) ||
    (activeTab === "creative-simulation" && game.creativeSimulation)
  );
  const isGameExperience = ["tributes", "simulation", "multiplayer", "creative", "creative-records", "creative-simulation", "memorial", "districts"].includes(activeTab) && !isArenaFormatTerminal && !isCreativeArenaFormatTerminal;
  const hasSponsorSimulation = sponsorSimulation !== null;
  const gameMonitorSimulation = activeTab === "creative-simulation"
    ? game.creativeSimulation
    : activeTab === "simulation" ? game.simulation : null;
  const gameMonitorAvailable = Boolean(gameMonitorSimulation && !arenaPreflightOpen &&
    (activeTab === "simulation" || activeTab === "creative-simulation"));
  useEffect(() => { if (gameMonitorAvailable && gameMonitorView === null) setGameMonitorView("live"); }, [gameMonitorSimulation?.id, gameMonitorAvailable]);
  const soloMentorTributeId = gameMonitorSimulation?.memorialEligibleTributeIds[0];
  const soloMentorDistrict = gameMonitorSimulation?.origin === "solo"
    ? gameMonitorSimulation.participantTributes.find((tribute) => tribute.id === soloMentorTributeId)?.district
      ?? gameMonitorSimulation.participantTributes[0]?.district
    : null;
  const gameMonitorDistrict = multiplayerSession?.mentorDistrict ?? mentorDistrict ?? soloMentorDistrict ?? null;
  const gameMonitorOverlay = gameMonitorView && computerPoweredOn && !introVisible
    ? (
      <PanemGameMonitor
        key={(gameMonitorAvailable ? gameMonitorSimulation?.id : "veille") + ":" + gameMonitorView}
        view={gameMonitorView}
        simulation={gameMonitorAvailable ? gameMonitorSimulation : null}
        mentorDistrict={gameMonitorDistrict}
        multiplayerSession={multiplayerSession}
        canChangeStrategy={!multiplayerSession || multiplayerSession.role !== "spectateur"}
        onStrategyChange={changeMentorStrategy}
        archives={game.completedEditions ?? []}
        onClose={() => setGameMonitorView(null)}
      />
    )
    : null;

  const introOverlay = introEnabled && introVisible ? (
        <section
          className={`intro-screen crt-intro crt-phase-${introPhase}${introLeaving ? " is-leaving" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Introduction de L’Expiation"
        >
          <div className="crt-tube">
            {introPhase === "broadcast" && (
              <>
                <div className="crt-broadcast">
                {introVideoSrc && !introVideoUnavailable ? (
                  <video
                    key={introVideoSrc}
                    ref={introVideo}
                    className="crt-broadcast-video"
                    autoPlay
                    muted={!gameSoundEnabled}
                    playsInline
                    preload="auto"
                    onPlay={() => setIntroPlaybackStarted(true)}
                    onEnded={startChannelChange}
                    onError={() => {
                      if (introVideoSrc !== "/media/Intro/Intro_HungerGames.mp4") {
                        setIntroVideoSrc("/media/Intro/Intro_HungerGames.mp4");
                        setIntroPlaybackStarted(false);
                      } else {
                        setIntroVideoUnavailable(true);
                      }
                    }}
                  >
                    <source src={introVideoSrc} type="video/mp4" />
                  </video>
                ) : (
                  <div className="crt-broadcast-fallback" role="status">
                    <span>SÉQUENCE INTROUVABLE</span>
                    <small>Les archives locales ne peuvent pas être lues sur cet appareil.</small>
                  </div>
                )}

                {!introPlaybackStarted && !introVideoUnavailable && (
                  <button
                    className="crt-play-button"
                    type="button"
                    onClick={() => {
                      const playback = introVideo.current?.play();
                      if (playback) void playback.catch(() => setIntroPlaybackStarted(false));
                    }}
                  >
                    Lancer la séquence
                  </button>
                )}

              </div>
              <button
                className="crt-skip-button"
                type="button"
                onClick={skipIntro}
                aria-label="Passer la vidéo et démarrer le PC"
                title="Passer la vidéo et démarrer le PC"
              >
                  PASSER <span aria-hidden="true">›</span>
                </button>
              </>
            )}

            {introPhase === "boot" && (
              <div className="panem-boot-sequence" role="status" aria-live="polite">
                <div className="panem-boot-heading">
                  <strong>DÉMARRAGE DU SYSTÈME</strong>
                  <span>PANEM / TERMINAL CENTRAL</span>
                </div>
                <div className="panem-boot-lines">
                  <div className="panem-boot-line"><span>NOYAU PANEM.SYS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>INDEX DES ARCHIVES</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>REGISTRE DES 12 DISTRICTS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>FICHIER DES TRIBUTS</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>MODULE DE L’ARÈNE</span><b>[ OK ]</b></div>
                  <div className="panem-boot-line"><span>CONSOLE DU CAPITOLE</span><b>[ OK ]</b></div>
                </div>
                <div className="panem-boot-progress" aria-hidden="true"><i /></div>
                <div className="panem-boot-footer">
                  <span>CHARGEMENT DES MODULES SYSTÈME</span>
                  <span>EN COURS</span>
                </div>
                <div className="panem-boot-prompt" aria-hidden="true">
                  <span>PANEM &gt;</span><i className="panem-boot-cursor" />
                </div>
              </div>
            )}

            {introPhase === "title" && (
              <div className="crt-title-screen">
                <video
                  key={pcLockVideoSrc ?? PC_LOCK_VIDEO_PATHS[0]}
                  className="crt-title-video"
                  src={pcLockVideoSrc ?? PC_LOCK_VIDEO_PATHS[0]}
                  autoPlay
                  loop
                  muted={!gameSoundEnabled}
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                />
                <div className="crt-title-shade" aria-hidden="true" />
                <div className="crt-title-layout">
                  <div className="crt-title-identity">
                    <p className="crt-title-slogan">LE SOLEIL SE LÈVE.<br />LA MOISSON COMMENCE.</p>
                    <div className="crt-title-ornament" aria-hidden="true"><span /><i>✦</i><span /></div>
                    <h1>{introTitle}</h1>


                  </div>
                  <button
                    className="crt-entry-image-button"
                    type="button"
                    onClick={(event) => {
                      event.currentTarget.blur();
                      closeIntro();
                    }}
                    aria-label="Entrer dans L’Expiation"
                    title="Entrer dans L’Expiation"
                  >
                    <img
                      className="crt-entry-image"
                      src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest?cb=20250623064923"
                      alt=""
                      width="2500"
                      height="2345"
                      draggable={false}
                      fetchPriority="high"
                    />
                  </button>
                </div>

              </div>
            )}
          </div>

          <div className="crt-glass-reflection" aria-hidden="true" />
          <div className="crt-scanlines" aria-hidden="true" />
          <div className="crt-rgb-fringe" aria-hidden="true" />
          <div className="crt-vignette" aria-hidden="true" />
        </section>
  ) : null;

  return (
    <div className={`hg-edition hg-edition--${edition}`}>
      <PanemTerminalShell
        activeChannel={activeTab}
        stationMode={edition === "pc"}
        gameExperience={isGameExperience}
        gameHardwareEnabled={true}
        soundEnabled={gameSoundEnabled}
        onToggleSound={toggleGameSound}
        volumePercent={gameVolume}
        onVolumeDown={() => changeGameVolume(-10)}
        onVolumeUp={() => changeGameVolume(10)}
        computerPoweredOn={computerPoweredOn}
        onPowerToggle={toggleComputerPower}
        gameMonitorView={gameMonitorView}
        onToggleGameMonitor={setGameMonitorView}
        gameMonitorOverlay={gameMonitorOverlay}
        mentorExpansion={edition === "pc" ? (
          <PanemMentorExpansion
            activeView={gameMonitorView}
            disabled={!computerPoweredOn}
            onSelect={setGameMonitorView}
          />
        ) : undefined}
        gameHardwareStatus={(
          <SponsorHardwareStatus
            gameActive={hasSponsorSimulation}
            mentorDistrict={hasSponsorSimulation ? mentorDistrict : null}
            mentorDistrictDead={hasSponsorSimulation ? mentorDistrictDead : false}
            creditBalance={hasSponsorSimulation ? mentorFund?.balance ?? null : null}
            totalSpent={hasSponsorSimulation ? mentorFund?.totalSpent ?? null : null}
            nextSponsorFunding={hasSponsorSimulation && mentorDistrict !== null ? nextSponsorFunding : null}
          />
        )}
        gameHardwareSide={(
          <SponsorHardwarePreparationRail
            slots={sponsorPackageSlots}
            activeSlot={activeSponsorSlot}
            availableGifts={hasSponsorSimulation ? availableSponsorGifts : []}
            day={sponsorSimulation?.day ?? 1}
            catalogPage={sponsorCatalogPage}
            catalogPageCount={sponsorCatalogPageCount}
            gameActive={hasSponsorSimulation && sponsorSimulation?.status === "running" && mentorDistrict !== null}
            disabled={
              !hasSponsorSimulation ||
              sponsorSimulation?.status !== "running" ||
              !computerPoweredOn ||
              (activeTab !== "simulation" && activeTab !== "creative-simulation") ||
              arenaPreflightOpen ||
              mentorDistrict === null ||
              multiplayerSession?.role === "spectateur"
            }
            recipients={mentorEligibleTributes}
            selectedRecipientId={selectedSponsorRecipientIdForDispatch}
            selectedGiftName={selectedSponsorGift?.name ?? null}
            selectedGiftPrice={selectedSponsorGift ? currentSponsorGiftPrice : null}
            canDispatch={Boolean(selectedSponsorGift && selectedSponsorGiftAvailable && selectedSponsorRecipientIdForDispatch)}
            onActivateSlot={activateSponsorSlot}
            onCatalogPageChange={changeSponsorCatalogPage}
            onRecipientChange={setSelectedSponsorRecipientId}
            onDispatch={() => { if (selectedSponsorRecipientIdForDispatch) void dispatchSponsorGift(selectedSponsorRecipientIdForDispatch); }}
          />
        )}
        appearanceStyle={appearanceStyle}
        screenOverlay={introOverlay}
      >
        <PanemPixiWorkspace
          edition={edition}
          activeTab={activeTab}
          game={game}
          gameMode={gameMode}
          selectedDistrict={selectedDistrict}
          mentorDistrict={multiplayerSession?.mentorDistrict ?? mentorDistrict ?? soloMentorDistrict ?? null}
          notice={notice}
          paused={activeTab === "creative-simulation" ? creativeAutoPaused : autoPaused}
          canControlSimulation={!multiplayerSession || multiplayerSession.role === "organisateur"}
          onNavigate={navigateTo}
          onBack={navigateBack}
          onOpenProgram={openHungerGamesProgram}
          onSwitchMode={switchGameMode}
          onOpenArena={() => activeTab === "creative" ? navigateTo("creative-arena") : openArenaEntry()}
          onSelectDistrict={setSelectedDistrict}
          onCreateTribute={createTributeInDistrict}
          onAddCreativeTribute={(district) => addCreativeTribute(district)}
          onEditTribute={openEditor}
          onAdvance={() => activeTab === "creative-simulation" ? advanceCreativeGame() : advanceGame()}
          onTogglePause={() => activeTab === "creative-simulation"
            ? setCreativeAutoPaused((value) => !value)
            : setAutoPaused((value) => !value)}
          onResetCreative={resetCreativeSimulation}
          onToggleAutomatic={() => {
            if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
            setGame((current) => ({
              ...current,
              settings: { ...current.settings, automaticProgression: !current.settings.automaticProgression }
            }));
          }}
          onCycleEventInterval={() => {
            if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
            const intervals = [5, 10, 15, 20, 30, 45, 60];
            setGame((current) => {
              const currentIndex = intervals.indexOf(current.settings.eventIntervalSeconds);
              return {
                ...current,
                settings: {
                  ...current.settings,
                  eventIntervalSeconds: intervals[(currentIndex < 0 ? 1 : currentIndex + 1) % intervals.length]
                }
              };
            });
          }}
          onToggleWeather={() => {
            if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
            setGame((current) => ({
              ...current,
              settings: { ...current.settings, weather: !current.settings.weather }
            }));
          }}
          overlay={
            <>
              {activeTab === "multiplayer" && deviceStoragePrepared && (
                <div className="pixi-native-overlay pixi-native-overlay--multiplayer">
                  
        <MultiplayerPanel
          active={activeTab === "multiplayer"}
          mode={gameMode}
          game={game}
          availableSavedTributes={soloTributesForMultiplayer}
          onGameState={(next) => { gameRef.current = next; setGame(next); }}
          onSessionChange={handleMultiplayerSessionChange}
          onMentorDistrict={setMentorDistrict}
          onSponsorRequest={queueSponsorRequest}
          onMentorStrategyRequest={queueMentorStrategyRequest}
          onDistrictWallet={setMultiplayerDistrictWallet}
          onSponsorsPrepared={setMultiplayerSponsorsPrepared}
          onPlayerTribute={(tribute) => {
            if (game.retiredMultiplayerTributeIds.includes(tribute.id)) return;
            importPlayerTribute(tribute);
          }}
          onOwnTribute={(tribute) => {
            if (!tribute) {
              setPlayerTribute(null);
              return;
            }
            const eliminatedInLoadedSimulation = Boolean(game.simulation?.roster.some((entry) => entry.tributeId === tribute.id && !entry.alive));
            const alreadyMemorialized = multiplayerMemorial.some((record) => record.tribute.id === tribute.id);
            if (game.retiredMultiplayerTributeIds.includes(tribute.id) && (!eliminatedInLoadedSimulation || alreadyMemorialized)) {
              setPlayerTribute(null);
              return;
            }
            setPlayerTribute((current) => {
              const saved = soloTributesForMultiplayer.find((entry) => entry.id === tribute.id)
                ?? (current?.id === tribute.id ? current : undefined);
              if (saved?.biography?.length) return { ...tribute, biography: [...saved.biography] };
              if (tribute.biography?.length) return tribute;
              return {
                ...tribute,
                biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), Math.random, soloTributesForMultiplayer)
              };
            });
          }}
          onCreateTribute={addTribute}
        />
                </div>
              )}

              {activeTab === "simulation" && (arenaPreflightOpen || !simulation) && !isSimulationNavigationLocked && (
                <div className="pixi-native-overlay pixi-native-overlay--launch">
                  <section className="pixi-launch-screen">
                    {gameMode === "solo" && !multiplayerSession ? (
                      <ArenaLaunchTerminalContents
                        audioRef={arenaCountdownAudioRef}
                        status={arenaCountdownStatus}
                        countdownValue={arenaCountdownValue}
                        onBack={navigateBack}
                        onAudioLoadStart={() => {
                          setArenaCountdownAudioReady(false);
                          setArenaCountdownAudioLoading(true);
                        }}
                        onAudioCanPlay={() => {
                          setArenaCountdownAudioReady(true);
                          setArenaCountdownAudioLoading(false);
                        }}
                        onAudioLoadedMetadata={(duration) => {
                          if (Number.isFinite(duration) && duration > 0) setArenaAudioRemaining(duration);
                        }}
                        onAudioPlay={() => setArenaCountdownStatus("playing")}
                        onAudioTimeUpdate={updateArenaCountdownFromAudio}
                        onAudioEnded={finishArenaCountdown}
                        onAudioError={handleArenaCountdownAudioError}
                        sponsorPresentation={localArenaPreparation?.target.kind === "solo" ? localArenaPreparation.sponsorPresentation : null}
                        canStartCountdown={arenaCountdownAudioReady && !["starting", "playing", "launching"].includes(arenaCountdownStatus)}
                        onStartCountdown={() => {
                          const prepared = localArenaPreparationRef.current;
                          if (prepared?.target.kind === "solo") beginArenaCountdown(prepared.target);
                        }}
                        onChangeSelection={clearLocalArenaPreparation}
                        options={[
                          {
                            id: "solo-24",
                            number: "1.",
                            label: "24 TRIBUTS AU TOTAL",
                            pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "solo" && arenaCountdownLaunchRef.current.generatedTributes === 23,
                            disabled: !hasPersonalSoloTribute || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus),
                            onSelect: () => startArenaCountdown(23)
                          },
                          {
                            id: "solo-48",
                            number: "2.",
                            label: "48 TRIBUTS AU TOTAL",
                            pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "solo" && arenaCountdownLaunchRef.current.generatedTributes === 47,
                            disabled: !hasPersonalSoloTribute || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus),
                            onSelect: () => startArenaCountdown(47)
                          }
                        ]}
                        optionsLabel="Choisir le nombre de tributs"
                      />
                    ) : (
                      <>
                        <h2>{selectedCount} tributs. Une seule victoire.</h2>
                        <p>{multiplayerSponsorsPrepared
                          ? "Le jury a terminé. Les fonds des districts sont disponibles."
                          : "En attente de la sélection des mentors et de la présentation aux sponsors."}</p>
                        {multiplayerSponsorsPrepared ? (
                          <ArenaLaunchTerminalContents
                            audioRef={arenaCountdownAudioRef}
                            status={arenaCountdownStatus}
                            countdownValue={arenaCountdownValue}
                            onBack={navigateBack}
                            onAudioLoadStart={() => {
                              setArenaCountdownAudioReady(false);
                              setArenaCountdownAudioLoading(true);
                            }}
                            onAudioCanPlay={() => {
                              setArenaCountdownAudioReady(true);
                              setArenaCountdownAudioLoading(false);
                            }}
                            onAudioLoadedMetadata={(duration) => {
                              if (Number.isFinite(duration) && duration > 0) setArenaAudioRemaining(duration);
                            }}
                            onAudioPlay={() => setArenaCountdownStatus("playing")}
                            onAudioTimeUpdate={updateArenaCountdownFromAudio}
                            onAudioEnded={finishArenaCountdown}
                            onAudioError={handleArenaCountdownAudioError}
                            options={[{
                              id: "multiplayer-start",
                              number: "1.",
                              label: "LANCER LE COMPTE À REBOURS",
                              pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "multiplayer",
                              disabled: !canLaunchSimulation || multiplayerSession?.role !== "organisateur" || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus),
                              onSelect: startMultiplayerArenaCountdown
                            }]}
                            optionsLabel="Départ des Jeux"
                          />
                        ) : (
                          <p>Retourne dans le réseau des mentors pour terminer les choix et la présentation aux sponsors.</p>
                        )}
                      </>
                    )}
                  </section>
                </div>
              )}

              {activeTab === "creative-arena" && (
                <div className="pixi-native-overlay pixi-native-overlay--launch">
                  <section className="pixi-launch-screen">
                    <ArenaLaunchTerminalContents
                      audioRef={arenaCountdownAudioRef}
                      status={arenaCountdownStatus}
                      countdownValue={arenaCountdownValue}
                      onBack={navigateBack}
                      onAudioLoadStart={() => {
                        setArenaCountdownAudioReady(false);
                        setArenaCountdownAudioLoading(true);
                      }}
                      onAudioCanPlay={() => {
                        setArenaCountdownAudioReady(true);
                        setArenaCountdownAudioLoading(false);
                      }}
                      onAudioLoadedMetadata={(duration) => {
                        if (Number.isFinite(duration) && duration > 0) setArenaAudioRemaining(duration);
                      }}
                      onAudioPlay={() => setArenaCountdownStatus("playing")}
                      onAudioTimeUpdate={updateArenaCountdownFromAudio}
                      onAudioEnded={finishArenaCountdown}
                      onAudioError={handleArenaCountdownAudioError}
                      sponsorPresentation={localArenaPreparation?.target.kind === "creative" ? localArenaPreparation.sponsorPresentation : null}
                      creativeMentorSelection={localArenaPreparation?.target.kind === "creative" ? {
                        districts: [...new Set(localArenaPreparation.participants.map((tribute) => tribute.district))].sort((a, b) => a - b),
                        selectedDistrict: localArenaPreparation.mentorDistrict ?? null,
                        selectedTributeId: localArenaPreparation.mentorTributeId ?? "",
                        tributes: localArenaPreparation.participants
                      } : null}
                      onCreativeMentorDistrictChange={updateCreativeMentorDistrict}
                      onCreativeMentorTributeChange={updateCreativeMentorTribute}
                      onPrepareCreativeSponsors={prepareCreativeSponsorPresentation}
                      onChangeCreativeMentorSelection={changeCreativeMentorSelection}
                      canStartCountdown={arenaCountdownAudioReady && !["starting", "playing", "launching"].includes(arenaCountdownStatus)}
                      onStartCountdown={() => {
                        const prepared = localArenaPreparationRef.current;
                        if (prepared?.target.kind === "creative") beginArenaCountdown(prepared.target);
                      }}
                      onChangeSelection={clearLocalArenaPreparation}
                      options={[
                        {
                          id: "creative-24",
                          number: "1.",
                          label: "24 TRIBUTS AU TOTAL",
                          pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "creative" && arenaCountdownLaunchRef.current.totalLimit === 24,
                          disabled: selectedCreativeTributes.length < 2 || selectedCreativeTributes.length > 24 || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus) || game.creativeSimulation?.status === "running",
                          onSelect: () => startCreativeArenaCountdown(24)
                        },
                        {
                          id: "creative-48",
                          number: "2.",
                          label: "48 TRIBUTS AU TOTAL",
                          pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "creative" && arenaCountdownLaunchRef.current.totalLimit === 48,
                          disabled: selectedCreativeTributes.length < 2 || selectedCreativeTributes.length > 48 || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus) || game.creativeSimulation?.status === "running",
                          onSelect: () => startCreativeArenaCountdown(48)
                        },
                        {
                          id: "creative-created-only",
                          number: "3.",
                          label: "JOUER VOS " + selectedCreativeTributes.length + " TRIBUTS",
                          pressed: arenaCountdownStatus !== "idle" && arenaCountdownLaunchRef.current?.kind === "creative" && arenaCountdownLaunchRef.current.totalLimit === null,
                          disabled: selectedCreativeTributes.length < 2 || selectedCreativeTributes.length > 48 || !arenaCountdownAudioReady || ["starting", "playing", "launching"].includes(arenaCountdownStatus) || game.creativeSimulation?.status === "running",
                          onSelect: () => startCreativeArenaCountdown(null)
                        }
                      ]}
                      optionsLabel="Choisir le nombre de tributs"
                    />
                  </section>
                </div>
              )}

              {draft && (
        <div className="modal-backdrop panem-terminal-editor-overlay pixi-tribute-editor-backdrop"
          onMouseDown={gameMode === "solo" ? undefined : (event) => { if (event.target === event.currentTarget) setDraft(null); }}>
          <section className="editor-modal capitol-editor"
            data-game-form="tribute"
            data-district={draft.district}
            style={{ "--district-accent": getDistrictProfile(draft.district).accent, "--district-deep": getDistrictProfile(draft.district).deep } as CSSProperties}
            role="dialog" aria-modal="true" aria-labelledby="editor-title">
            <div className="modal-header">
              <div><h2 id="editor-title">{draft.name || "Nouveau tribut"}</h2></div>
              <button className="close-button" onClick={() => setDraft(null)} aria-label={gameMode === "solo" ? "Retour aux districts" : "Fermer"}>{gameMode === "solo" ? "↩" : "×"}</button>
            </div>
            <div className="editor-body">
              <div className="editor-identity">
                <div className="editor-portrait">{draft.portrait ? <img src={draft.portrait} alt="Portrait du tribut" /> : <span>♙</span>}</div>
                <div><strong>Portrait</strong><button className="button button-soft" type="button" onClick={() => portraitInput.current?.click()}>Choisir</button>
                  <input ref={portraitInput} className="visually-hidden" type="file" accept="image/*" onChange={handlePortrait} />
                  {draft.portrait && <button className="remove-portrait" type="button" onClick={() => updateDraftField("portrait", "")}>Retirer le portrait</button>}
                </div>
              </div>

              <div className="form-grid">
                <label className="field field-wide">Nom<input autoFocus value={draft.name} onChange={(event) => updateDraftField("name", event.target.value)} placeholder="Ex. Katniss Everdeen" maxLength={48} /></label>
                <label className="field">Âge<input type="number" min="10" max="99" value={draft.age} onChange={(event) => updateDraftField("age", Math.min(99, Math.max(10, Number(event.target.value) || 10)))} /></label>
                <label className="field">District<select value={draft.district} onChange={(event) => updateDraftField("district", Number(event.target.value))}>{Array.from({ length: DISTRICT_COUNT }, (_, index) => <option value={index + 1} key={index}>District {index + 1}</option>)}</select></label>
                <label className="field">Pronoms<input value={draft.pronouns} onChange={(event) => updateDraftField("pronouns", event.target.value)} placeholder="il/elle" maxLength={24} /></label>
                {!isPlayer && <label className="field field-wide editor-participation"><input type="checkbox" checked={draft.selectedForGame} onChange={(event) => updateDraftParticipation(event.target.checked)} /> <span><strong>Participer aux Jeux</strong></span></label>}
                <label className="field field-wide">Description<textarea value={draft.description} onChange={(event) => updateDraftField("description", event.target.value)} placeholder="Histoire, apparence, motivations…" rows={3} maxLength={600} /></label>
              </div>

              <div className="editor-section">
                <div className="editor-section-heading"><h3>Statistiques</h3></div>
                <div className="stat-editor">
                  {STAT_DEFINITIONS.map((stat) => (
                    <label className="stat-control" key={stat.key}>
                      <span><b>{stat.icon}</b>{stat.label}<strong>{draft.stats[stat.key]}</strong></span>
                      <input type="range" min="0" max="10" value={draft.stats[stat.key]} onChange={(event) => updateStatistic(stat.key, Number(event.target.value))} />
                    </label>
                  ))}
                </div>
              </div>

              <div className="editor-section">
                <div className="editor-section-heading"><h3>Traits <small>{draft.traits.length}/3</small></h3></div>
                <div className="trait-list">{draft.traits.map((trait) => <button type="button" key={trait} onClick={() => updateDraftField("traits", draft.traits.filter((entry) => entry !== trait))}>{trait} <b>×</b></button>)}</div>
                <div className="inline-add"><input value={traitInput} onChange={(event) => setTraitInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTrait(); } }} placeholder="Ajouter un trait" maxLength={32} /><button className="button button-soft" type="button" onClick={addTrait} disabled={draft.traits.length >= 3}>Ajouter</button></div>
              </div>

              <div className="editor-section">
                <div className="editor-section-heading"><h3>Relations <small>{draft.relations.length}</small></h3></div>
                <div className="relation-list">
                  {draft.relations.map((relation) => {
                    const target = editorRelationshipTributes.find((tribute) => tribute.id === relation.targetId);
                    return <div className="relation-item" key={relation.targetId}><span>{target?.name || "Tribut sans nom"}</span><small>{RELATION_LABELS[relation.type]}</small><button type="button" onClick={() => updateDraftField("relations", draft.relations.filter((entry) => entry.targetId !== relation.targetId))} aria-label="Supprimer la relation">×</button></div>;
                  })}
                  {draft.relations.length === 0 && <p className="empty-inline">Aucune relation.</p>}
                </div>
                <div className="relation-add">
                  <select value={relationshipTarget} onChange={(event) => setRelationshipTarget(event.target.value)}>
                    <option value="">Personnage</option>
                    {editorRelationshipTributes.filter((tribute) => tribute.id !== draft.id && tribute.name.trim()).map((tribute) => <option key={tribute.id} value={tribute.id}>{tribute.name}</option>)}
                  </select>
                  <select value={relationshipType} onChange={(event) => setRelationshipType(event.target.value as RelationType)}>
                    <option value="alliance">Alliance</option><option value="amitie">Amitie</option><option value="rivalite">Rivalite</option><option value="famille">Famille</option>
                  </select>
                  <button className="button button-soft" type="button" onClick={addRelationship} disabled={!relationshipTarget}>Ajouter</button>
                </div>
              </div>

              {formError && <p className="form-error" role="alert">{formError}</p>}
            </div>
            <div className="modal-footer">
              <div className="modal-footer-left">
                {editorIsExisting && !isPlayer && <button className="danger-text" type="button" onClick={deleteDraft}>Supprimer</button>}
                {editorIsExisting && !isPlayer && <button className="text-button" type="button" onClick={duplicateDraft}>Dupliquer</button>}
              </div>
              <div className="modal-footer-right"><button className="button button-outline" type="button" onClick={() => setDraft(null)}>Annuler</button><button className="button button-primary" type="button" onClick={saveDraft}>{isPlayer ? "Enregistrer et inscrire mon tribut" : "Enregistrer la fiche"}</button></div>
            </div>
          </section>
        </div>
      )}
      {portraitFile && draft && (
        <TributePortraitCropper
          file={portraitFile}
          onCancel={() => setPortraitFile(null)}
          onConfirm={(portrait) => {
            updateDraftField("portrait", portrait);
            setFormError("");
            setPortraitFile(null);
          }}
        />
      )}
            </>
          }
        />
      </PanemTerminalShell>

      {edition === "mobile" && (
        <div className="hg-mobile-orientation-lock" role="status" aria-live="polite">
          <div className="hg-mobile-orientation-lock__panel">
            <span className="hg-mobile-orientation-lock__icon" aria-hidden="true">↻</span>
            <strong>MODE PORTRAIT UNIQUEMENT</strong>
            <p>Pour continuer les Jeux, remets ton téléphone à la verticale.</p>
          </div>
        </div>
      )}

      <audio ref={cannonAudio} src="/audio/canon/The_Hunger_Games_Canon.mp3" preload="auto" />

    </div>
  );
}
