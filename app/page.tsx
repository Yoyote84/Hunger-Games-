"use client";

import { ChangeEvent, CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import TributePortraitCropper from "@/components/TributePortraitCropper";
import { normalizePortraitsToSquare } from "@/lib/image";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_PROFILES, getDistrictProfile } from "@/lib/districts";
import { generateTributeBiography } from "@/lib/tribute-biography";
import { generateCreativeRoster, generateQuickSoloRoster } from "@/lib/tribute-roster";
import { recordEliminationInMemorial } from "@/lib/memorial";
import { DISTRICT_ENCYCLOPEDIA, DISTRICT_GUIDE_SECTIONS } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { chooseIntroVideo, choosePcLockVideo, PC_LOCK_VIDEO_PATHS } from "@/lib/intro";
import { SPONSOR_GIFTS, claimLegacySponsorReserve, createSponsorPresentation, getAvailableSponsorGifts, getDailySponsorFunding, getEligibleSponsorTributes, getMentorDistrictLivingCount, getSponsorDistrictFund, getSponsorGift, getSponsorGiftPrice, getTransferRecipientDistricts, isMentorDistrictEliminated, sendSponsorGift, transferSponsorCredits } from "@/lib/sponsorship";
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
import { advanceSimulation, getPhaseLabel, startSimulation } from "@/lib/narrative";
import MultiplayerPanel from "@/components/MultiplayerPanel";
import ArenaCommandConsole from "@/components/panem/ArenaCommandConsole";
import PanemTerminalShell from "@/components/panem/PanemTerminalShell";
import ArenaLaunchTerminalContents from "@/components/panem/ArenaLaunchTerminal";
import { SponsorHardwarePreparationRail, SponsorHardwareStatus, SPONSOR_HARDWARE_SLOT_COUNT } from "@/components/panem/SponsorHardwareConsole";
import type { MultiplayerSession, SponsorDistrictWallet, SponsorRequest } from "@/components/MultiplayerPanel";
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
  sponsorPresentation: SponsorPresentationState;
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

export default function Home() {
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
  const [siteTheme, setSiteTheme] = useState<"capitole" | "district" | "arena">("capitole");
  const [accentColor, setAccentColor] = useState("#d5a35e");
  const [introEnabled, setIntroEnabled] = useState(true);
  const [appearanceReady, setAppearanceReady] = useState(false);
  const [introVisible, setIntroVisible] = useState(false);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introPhase, setIntroPhase] = useState<"blackout" | "broadcast" | "boot" | "title">("blackout");
  const [introPlaybackStarted, setIntroPlaybackStarted] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [creativeAutoPaused, setCreativeAutoPaused] = useState(false);
  const [introVideoUnavailable, setIntroVideoUnavailable] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string | null>(null);
  const [pcLockVideoSrc, setPcLockVideoSrc] = useState<string | null>(null);
  const [sponsorPackageSlots, setSponsorPackageSlots] = useState<Array<string | null>>(() => Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
  const [activeSponsorSlot, setActiveSponsorSlot] = useState(0);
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
    if (!sponsorGiftPageOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSponsorGiftPageOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [sponsorGiftPageOpen]);
  const [transferTargetDistrict, setTransferTargetDistrict] = useState("");
  const [transferCredits, setTransferCredits] = useState("250");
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
          theme?: "capitole" | "district" | "arena";
          accentColor?: string;
          introEnabled?: boolean;
        };
        if (appearance.theme === "capitole" || appearance.theme === "district" || appearance.theme === "arena") setSiteTheme(appearance.theme);
        if (typeof appearance.accentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(appearance.accentColor)) setAccentColor(appearance.accentColor);
        if (typeof appearance.introEnabled === "boolean") {
          setIntroEnabled(appearance.introEnabled);
        }
      }
    } catch {
      setNotice("Une sauvegarde locale n'a pas pu etre lue. Les valeurs par defaut sont chargees.");
    }
    setReady(true);
    setAppearanceReady(true);
  }, []);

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
    if (!game.simulation) {
      setMentorDistrict(null);
      setTransferTargetDistrict("");
      return;
    }
    if (game.simulation.origin === "solo") {
      const personalTributeId = game.simulation.memorialEligibleTributeIds[0];
      const personalTribute = game.tributes.find((tribute) => tribute.id === personalTributeId)
        ?? game.simulation.participantTributes.find((tribute) => tribute.id === personalTributeId)
        ?? game.tributes[0];
      const district = personalTribute?.district ?? NaN;
      const represented = game.simulation.participantTributes.some((tribute) =>
        tribute.district === district && game.simulation?.roster.some((entry) => entry.tributeId === tribute.id)
      );
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented;
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && game.simulation.sponsorship.legacyReserve) {
        setGame((current) => current.simulation
          ? { ...current, simulation: claimLegacySponsorReserve(current.simulation, district) }
          : current);
      }
      return;
    }
    try {
      const stored = window.localStorage.getItem("hunger-games-mentor-district:" + game.simulation.id);
      const district = stored ? Number(stored) : NaN;
      const represented = new Set(game.simulation.roster.map((entry) => game.simulation?.participantTributes.find((tribute) => tribute.id === entry.tributeId)?.district));
      const validDistrict = Number.isInteger(district) && district >= 1 && district <= 12 && represented.has(district);
      setMentorDistrict(validDistrict ? district : null);
      if (validDistrict && game.simulation.sponsorship.legacyReserve) {
        setGame((current) => current.simulation
          ? { ...current, simulation: claimLegacySponsorReserve(current.simulation, district) }
          : current);
      }
    } catch {
      setMentorDistrict(null);
    }
  }, [ready, game.simulation?.id, multiplayerSession]);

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
      window.localStorage.setItem("hunger-games-appearance:v1", JSON.stringify({
        theme: siteTheme,
        accentColor,
        introEnabled
      }));
    } catch {
      setNotice("Impossible de sauvegarder les preferences d'apparence sur cet appareil.");
    }
  }, [appearanceReady, siteTheme, accentColor, introEnabled]);

  const appearanceStyle = { "--user-accent": accentColor } as CSSProperties;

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
    setSiteTheme("capitole");
    setAccentColor("#d5a35e");
    setIntroEnabled(true);
    setNotice("L'apparence du site a ete restauree.");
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
  const livingIds = new Set(simulation?.roster.filter((entry) => entry.alive).map((entry) => entry.tributeId) ?? []);
  const livingTributes = simulation ? simulationParticipants.filter((tribute) => livingIds.has(tribute.id)) : [];
  const winnerTribute = simulation?.winnerTributeId ? simulationParticipants.find((tribute) => tribute.id === simulation.winnerTributeId) : undefined;
  const hasPersonalSoloTribute = gameMode === "solo" && !multiplayerSession && game.tributes.length === 1 && Boolean(game.tributes[0]?.name.trim());
  const canLaunchSimulation = multiplayerSession
    ? selectedCount >= 2 && selectedCount <= 48 && namedCount === selectedCount && multiplayerSponsorsPrepared
    : hasPersonalSoloTribute;
  const mentorDistrictChoices = simulation
    ? [...new Set(simulation.roster.map((entry) => simulationParticipants.find((tribute) => tribute.id === entry.tributeId)?.district)
      .filter((district): district is number => typeof district === "number" && Number.isInteger(district)))].sort((a, b) => a - b)
    : [];
  const mentorFund = simulation && mentorDistrict !== null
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
      : getSponsorDistrictFund(simulation, mentorDistrict)
    : undefined;
  const mentorLivingCount = simulation && mentorDistrict !== null ? getMentorDistrictLivingCount(simulation, simulationParticipants, mentorDistrict) : 0;
  const mentorDistrictDead = simulation && mentorDistrict !== null ? isMentorDistrictEliminated(simulation, simulationParticipants, mentorDistrict) : false;
  const mentorEligibleTributes = simulation && mentorDistrict !== null ? getEligibleSponsorTributes(simulation, simulationParticipants, mentorDistrict) : [];
  const availableSponsorGifts = simulation && simulation.status === "running" && mentorDistrict !== null
    ? multiplayerSession
      ? SPONSOR_GIFTS.filter((gift) => getSponsorGiftPrice(gift.id, simulation.day) <= (mentorFund?.balance ?? 0))
      : getAvailableSponsorGifts(simulation, mentorDistrict)
    : [];
  const sponsorCatalogPageCount = Math.max(1, Math.ceil(availableSponsorGifts.length / SPONSOR_HARDWARE_SLOT_COUNT));
  const sponsorAvailabilityKey = [
    simulation?.id ?? "no-game",
    simulation?.day ?? 0,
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
  const currentSponsorGiftPrice = simulation && selectedSponsorGift ? getSponsorGiftPrice(selectedSponsorGift.id, simulation.day) : 0;
  const nextSponsorFunding = simulation && mentorDistrict !== null && !multiplayerSession ? getDailySponsorFunding(simulation, simulationParticipants, mentorDistrict) : 0;
  const transferRecipientDistricts = simulation && mentorDistrict !== null && !multiplayerSession ? getTransferRecipientDistricts(simulation, simulationParticipants, mentorDistrict) : [];
  const selectedTransferDistrict = Number(transferTargetDistrict) || transferRecipientDistricts[0] || 0;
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
      const sponsorPresentation = createSponsorPresentation(participants);
      setPreparedLocalArenaLaunch({
        target: { kind: "creative", totalLimit },
        participants,
        sponsorPresentation
      });
      setArenaGameEntryFade(false);
      setNotice("Les sponsors ont évalué ton roster Créatif. Le chrono est prêt à être lancé.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de préparer la présentation aux sponsors.");
    }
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
    if (!prepared || prepared.target.kind !== launchTarget.kind ||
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
      const nextSimulation = startSimulation(participants, new Date(), Math.random, game.settings.weather, {
        origin: target.kind,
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
      const nextSimulation = startSimulation(participants, new Date(), Math.random, game.settings.weather, { origin: "multijoueur" });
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
    setGame((current) => ({ ...current, creativeSimulation: null }));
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
      const price = simulation ? getSponsorGiftPrice(gift.id, simulation.day) : gift.basePrice;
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
    if (mentorDistrict !== null || !simulation) return;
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
    setGame((current) => current.simulation
      ? { ...current, simulation: claimLegacySponsorReserve(current.simulation, district) }
      : current);
    try {
      window.localStorage.setItem("hunger-games-mentor-district:" + simulation.id, String(district));
    } catch {
      setNotice("Le district est choisi pour cette session, mais son verrouillage local ne peut pas être sauvegardé.");
    }
    setNotice("Tu es désormais le mentor du District " + district + " pour toute cette partie.");
  }

  async function dispatchSponsorGift(tributeId: string) {
    if (!simulation || simulation.status !== "running") {
      setNotice("Les sponsors ne peuvent envoyer de colis qu'avant la fin des Jeux.");
      return;
    }
    const preparedGift = selectedSponsorGift;
    if (mentorDistrict === null || !preparedGift || !selectedSponsorGiftAvailable) {
      setNotice(simulation.origin === "multijoueur"
        ? "Le portefeuille partagé de ton district n'est pas encore chargé ou aucun colis n'est sélectionné."
        : simulation.origin === "solo"
          ? "Le district de ton tribut n’est pas disponible ou le colis n’est pas prêt."
          : "Choisis ton district mentor puis touche l’un des huit écrans pour sélectionner son colis.");
      return;
    }
    const target = simulationParticipants.find((tribute) => tribute.id === tributeId);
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
      const nextSimulation = sendSponsorGift(simulation, target, preparedGift.id, mentorDistrict, simulationParticipants);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      setSponsorPackageSlots(Array.from({ length: SPONSOR_HARDWARE_SLOT_COUNT }, () => null));
      playParachuteSound();
      setNotice("Parachute argenté envoyé à " + target.name + " : " + preparedGift.name + ".");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le colis n'a pas pu être envoyé.");
    }
  }

  async function transferMentorCredits() {
    if (!simulation || mentorDistrict === null || !mentorDistrictDead) return;
    const amount = Number(transferCredits);
    try {
      if (multiplayerSession) throw new Error("Les crédits du portefeuille restent réservés aux tributs de ton propre district. Aucun transfert entre districts n'est autorisé.");
      const nextSimulation = transferSponsorCredits(simulation, simulationParticipants, mentorDistrict, selectedTransferDistrict, amount);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      setNotice(amount.toLocaleString("fr-FR") + " crédits transférés au mentor du District " + selectedTransferDistrict + ".");
      setTransferCredits("250");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le transfert de crédits a échoué.");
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
        throw new Error("Les crédits d'un district ne peuvent pas être transférés vers un autre district.");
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

  function advanceGame(scheduledAt?: Date) {
    if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
    if (!game.simulation || game.simulation.status !== "running") return;
    const previousEventCount = game.simulation.events.length;
    const nextSimulation = advanceSimulation(game.simulation, game.simulation.participantTributes, Math.random, scheduledAt ?? new Date());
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
      return { ...current, simulation: nextSimulation, memorial, tributes, retiredMultiplayerTributeIds };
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
    setGame((current) => ({ ...current, simulation: null }));
    setAutoPaused(false);
    setNotice("La simulation a été réinitialisée. Les fiches de tributs sont conservées.");
  }

  useEffect(() => {
    const activeSimulation = game.simulation;
    const soloLive = activeSimulation?.origin === "solo";
    if (!ready || (multiplayerSession && multiplayerSession.role !== "organisateur") ||
      (!game.settings.automaticProgression && !soloLive) || (!soloLive && autoPaused) ||
      !activeSimulation || activeSimulation.status !== "running") return;
    const intervalMs = game.settings.eventIntervalSeconds * 1000;
    const previousUpdate = Date.parse(activeSimulation.updatedAt);
    const scheduledAt = Number.isFinite(previousUpdate) ? previousUpdate + intervalMs : Date.now() + intervalMs;
    const timer = window.setTimeout(() => advanceGame(new Date(scheduledAt)), Math.max(0, scheduledAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [ready, multiplayerSession, game.settings.automaticProgression, game.settings.eventIntervalSeconds, autoPaused, game.simulation, game.tributes]);

  useEffect(() => {
    if (!ready || activeTab !== "creative-simulation" || !game.settings.automaticProgression || creativeAutoPaused ||
      !game.creativeSimulation || game.creativeSimulation.status !== "running") return;
    const timer = window.setTimeout(advanceCreativeGame, game.settings.eventIntervalSeconds * 1000);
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
        media.muted = !canPlaySound || media.classList.contains("national-switchboard-static");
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
  const isGameExperience = ["tributes", "simulation", "multiplayer", "creative", "creative-records", "creative-simulation", "memorial", "districts"].includes(activeTab) && !isArenaFormatTerminal && !isCreativeArenaFormatTerminal;
  const hasSponsorSimulation = simulation !== null;

  const introOverlay = introEnabled && introVisible ? (
        <section
          className={`intro-screen crt-intro crt-phase-${introPhase}${introLeaving ? " is-leaving" : ""}`}
          data-theme={siteTheme}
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
    <>
      <PanemTerminalShell
        activeChannel={activeTab}
        gameExperience={isGameExperience}
        gameHardwareEnabled={true}
        soundEnabled={gameSoundEnabled}
        onToggleSound={toggleGameSound}
        volumePercent={gameVolume}
        onVolumeDown={() => changeGameVolume(-10)}
        onVolumeUp={() => changeGameVolume(10)}
        computerPoweredOn={computerPoweredOn}
        onPowerToggle={toggleComputerPower}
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
            day={simulation?.day ?? 1}
            catalogPage={sponsorCatalogPage}
            catalogPageCount={sponsorCatalogPageCount}
            gameActive={hasSponsorSimulation && simulation?.status === "running" && mentorDistrict !== null}
            disabled={
              !hasSponsorSimulation ||
              simulation?.status !== "running" ||
              !computerPoweredOn ||
              activeTab !== "simulation" ||
              arenaPreflightOpen ||
              mentorDistrict === null ||
              multiplayerSession?.role === "spectateur"
            }
            onActivateSlot={activateSponsorSlot}
            onCatalogPageChange={changeSponsorCatalogPage}
          />
        )}
        appearanceStyle={appearanceStyle}
        siteTheme={siteTheme}
        screenOverlay={introOverlay}
      >
        {activeTab !== "home" && !isArenaFormatTerminal && !isCreativeArenaFormatTerminal && !isSimulationNavigationLocked && (
          <nav className="hunger-games-workspace-nav" aria-label="Navigation de l’espace">
            <button type="button" onClick={navigateBack} disabled={navigationHistoryRef.current.length === 0}>← RETOUR</button>
            <button type="button" onClick={() => navigateTo("home")}>⌂ MENU</button>
          </nav>
        )}
        <MultiplayerPanel
          active={activeTab === "multiplayer"}
          mode={gameMode}
          game={game}
          availableSavedTributes={soloTributesForMultiplayer}
          onGameState={(next) => { gameRef.current = next; setGame(next); }}
          onSessionChange={handleMultiplayerSessionChange}
          onMentorDistrict={setMentorDistrict}
          onSponsorRequest={queueSponsorRequest}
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

        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Fermer le message">×</button>
          </div>
        )}

        {activeTab === "home" && (
          <section className="panem-os-panel panem-home-panel" aria-label="Menu du terminal">
            <nav className="panem-os-menu" aria-label="Menu principal">
              <div className="panem-os-menu-options panem-home-options" role="group" aria-label="Rubriques">
                <button className="panem-os-option" type="button" onClick={openHungerGamesProgram}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">1.</span>
                  <span className="panem-os-option-copy"><strong>HUNGER GAMES</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => navigateTo("rules")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">2.</span>
                  <span className="panem-os-option-copy"><strong>RÈGLES</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => navigateTo("district-guide")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">3.</span>
                  <span className="panem-os-option-copy"><strong>DISTRICTS</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => navigateTo("arena-guide")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">4.</span>
                  <span className="panem-os-option-copy"><strong>ARÈNE</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => navigateTo("sponsors-guide")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">5.</span>
                  <span className="panem-os-option-copy"><strong>SPONSORS</strong></span>
                </button>
              </div>
            </nav>
          </section>
        )}

        {activeTab === "rules" && (
          <article className="panem-reference-panel panem-reference-rules">
            <header className="panem-reference-header">
              <h1>RÈGLES DU JEU</h1>
            </header>
            <nav className="panem-reference-subnav" aria-label="Chapitres des règles">
              {([["modes","Modes de jeu"],["tributes","Les tributs"],["phases","Déroulement"],["simulation","Simulation"],["victory","Victoire"]] as const).map(([id,label]) => <button key={id} type="button" className={rulesGuideSection===id?"is-active":""} aria-pressed={rulesGuideSection===id} onClick={()=>setRulesGuideSection(id)}>{label}</button>)}
            </nav>
            {rulesGuideSection==="modes" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 01 · ORGANISATION</span><h2>Choisir son mode de jeu</h2><p><strong>Solo :</strong> une partie est organisée sur cet appareil. Le registre démarre avec 12 emplacements ; le nombre de participants peut être modifié dans les paramètres.</p><p><strong>Multijoueur :</strong> un organisateur ouvre une salle et les joueurs y inscrivent leur propre tribut. Une salle commence avec deux places et peut accueillir jusqu'à 48 participants.</p><p>Les sauvegardes Solo et Multijoueur restent séparées.</p></section>}
            {rulesGuideSection==="tributes" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 02 · PERSONNAGES</span><h2>Créer un tribut</h2><p>Chaque fiche comporte un nom, un âge, un district, un portrait, une description et six caractéristiques : force, agilité, intelligence, survie, charisme et discrétion.</p><p>Trois traits au maximum peuvent compléter le profil. Les relations disponibles sont l'alliance, l'amitié, la rivalité et la famille ; elles influencent les rencontres possibles pendant la simulation.</p><p>En multijoueur, chaque mentor inscrit son propre tribut dans la partie.</p></section>}
            {rulesGuideSection==="phases" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 03 · CHRONOLOGIE</span><h2>Les phases d'une édition</h2><ol className="panem-reference-steps"><li><strong>Bain de sang</strong><span>La ruée initiale autour de la Cornucopia et les premiers choix des tributs.</span></li><li><strong>Journée</strong><span>Déplacements, rencontres, ressources, alliances et dangers.</span></li><li><strong>Nuit</strong><span>Repos, vigilance, blessures et rencontres dans l'obscurité.</span></li><li><strong>Ravitaillement</strong><span>Arrivée possible de colis et compétition autour des provisions.</span></li><li><strong>Finale</strong><span>Les derniers affrontements déterminent l'issue de l'édition.</span></li></ol></section>}
            {rulesGuideSection==="simulation" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 04 · MOTEUR DE JEU</span><h2>Une histoire qui évolue</h2><p>Les événements sont sélectionnés dans une bibliothèque de récits préécrits. Ils peuvent entraîner une élimination, une blessure, un soin, une alliance, la découverte d'une ressource ou la livraison d'un cadeau sponsor.</p><p>La progression automatique est activée par défaut : un événement est révélé toutes les 15 secondes. L'organisateur peut aussi mettre la narration en pause ou avancer manuellement.</p><p>Le terrain est choisi parmi douze biomes. Lorsque la météo dynamique est activée, les conditions possibles dépendent de l'environnement sélectionné.</p></section>}
            {rulesGuideSection==="victory" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 05 · FIN DE PARTIE</span><h2>Le dernier tribut</h2><p>La simulation se poursuit jusqu'à ce qu'un seul tribut soit déclaré vainqueur. Son identité et la chronologie complète des événements sont conservées dans la partie.</p><p>L'organisateur peut consulter l'historique ou réinitialiser une simulation terminée.</p></section>}
          </article>
        )}

        {activeTab === "district-guide" && (
          <article className="panem-reference-panel panem-reference-districts">
            <header className="panem-reference-header"><h1>LES 12 DISTRICTS</h1></header>
            <div className="panem-reference-district-selector" role="group" aria-label="Sélectionner un district">
              {DISTRICT_ENCYCLOPEDIA.map(entry => <button key={entry.district} type="button" className={districtWikiNumber===entry.district?"is-active":""} aria-pressed={districtWikiNumber===entry.district} onClick={()=>{setDistrictWikiNumber(entry.district);setDistrictWikiSection("identity");}}><strong>{String(entry.district).padStart(2,"0")}</strong></button>)}
            </div>
            <div className="panem-reference-district-current"><h2>{selectedDistrictWiki.title}</h2></div>
            <nav className="panem-reference-subnav" aria-label="Chapitres du dossier du district">
              {DISTRICT_GUIDE_SECTIONS.map(section=><button key={section.id} type="button" className={districtWikiSection===section.id?"is-active":""} aria-pressed={districtWikiSection===section.id} onClick={()=>setDistrictWikiSection(section.id)}>{section.label}</button>)}
            </nav>
            {districtWikiSection==="identity" && <section className="panem-reference-section"><span className="panem-reference-index">FICHE SIGNALÉTIQUE</span><h2>{selectedDistrictWiki.specialty}</h2><p>{selectedDistrictWiki.summary}</p><div className="panem-reference-confidence"><strong>NIVEAU DE DOCUMENTATION</strong><span>Activité confirmée par le guide officiel Scholastic. Les détails complémentaires sont signalés dans chaque chapitre.</span></div></section>}
            {districtWikiSection!=="identity" && districtWikiSection!=="sources" && <section className="panem-reference-section"><span className="panem-reference-index">DISTRICT {String(selectedDistrictWiki.district).padStart(2,"0")} · {DISTRICT_GUIDE_SECTIONS.find(section=>section.id===districtWikiSection)?.label.toUpperCase()}</span><h2>{selectedDistrictWiki[districtWikiSection].title}</h2>{selectedDistrictWiki[districtWikiSection].paragraphs.map((p,i)=><p key={i}>{p}</p>)}{selectedDistrictWiki[districtWikiSection].facts && <ul className="panem-reference-facts">{selectedDistrictWiki[districtWikiSection].facts?.map((fact,i)=><li key={i}>{fact}</li>)}</ul>}{selectedDistrictWiki[districtWikiSection].reliability && <div className="panem-reference-confidence"><strong>NOTE DE FIABILITÉ</strong><span>{selectedDistrictWiki[districtWikiSection].reliability}</span></div>}</section>}
            {districtWikiSection==="sources" && <section className="panem-reference-section"><span className="panem-reference-index">RÉFÉRENCES ET FIABILITÉ</span><h2>Sources du dossier</h2><p>Les romans et les documents éditoriaux officiels priment. Les wikis communautaires servent à retrouver des détails complémentaires, mais leurs estimations et interprétations ne sont pas toutes canoniques.</p><ul className="panem-reference-sources">{selectedDistrictWiki.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a><span>{source.nature}</span></li>)}</ul></section>}
            <footer className="panem-reference-footer">WIKIPANEM · FICHE {String(selectedDistrictWiki.district).padStart(2,"0")} / 12 · CONSULTATION</footer>
          </article>
        )}

        {activeTab === "arena-guide" && (
          <article className="panem-reference-panel panem-reference-arena">
            <header className="panem-reference-header"><h1>L’ARÈNE</h1></header>
            <div className="panem-reference-district-selector panem-reference-biome-selector" role="group" aria-label="Sélectionner un environnement">
              {BIOME_LIBRARY.map((biome,index)=><button key={biome.id} type="button" className={arenaGuideBiome===biome.id?"is-active":""} aria-pressed={arenaGuideBiome===biome.id} onClick={()=>{setArenaGuideBiome(biome.id);setArenaGuideSection("overview");}}><strong>{String(index+1).padStart(2,"0")}</strong><span>{biome.name}</span></button>)}
            </div>
            <nav className="panem-reference-subnav" aria-label="Chapitres de l'environnement">
              {([["overview","Présentation"],["resources","Ressources"],["hazards","Dangers"],["weather","Météo"]] as const).map(([id,label])=><button key={id} type="button" className={arenaGuideSection===id?"is-active":""} aria-pressed={arenaGuideSection===id} onClick={()=>setArenaGuideSection(id)}>{label}</button>)}
            </nav>
            {arenaGuideSection==="overview" && <section className="panem-reference-section"><span className="panem-reference-index">DESCRIPTION DU BIOME</span><h2>{selectedArenaWikiBiome.name}</h2><p>{selectedArenaWikiBiome.description}</p></section>}
            {arenaGuideSection==="resources" && <section className="panem-reference-section"><span className="panem-reference-index">RESSOURCES POSSIBLES</span><h2>Ce que l'arène peut offrir</h2><ul className="panem-reference-facts">{selectedArenaWikiBiome.resources.map(item=><li key={item.id}><strong>{item.label}.</strong> {item.description}</li>)}</ul></section>}
            {arenaGuideSection==="hazards" && <section className="panem-reference-section"><span className="panem-reference-index">DANGERS IDENTIFIÉS</span><h2>Les risques de cet environnement</h2><ul className="panem-reference-facts">{selectedArenaWikiBiome.hazards.map(item=><li key={item.id}><strong>{item.label}.</strong> {item.description}</li>)}</ul></section>}
            {arenaGuideSection==="weather" && <section className="panem-reference-section"><span className="panem-reference-index">MÉTÉO COMPATIBLE</span><h2>Conditions possibles</h2><p>La météo est tirée dans le groupe de conditions prévu pour ce biome. Si la météo dynamique est désactivée, l'environnement reste sous un ciel neutre.</p><ul className="panem-reference-facts">{selectedArenaWikiBiome.weatherPool.map(weather=><li key={weather.id}>{weather.id.replaceAll("_"," ").toLocaleUpperCase("fr")}</li>)}</ul></section>}
            <footer className="panem-reference-footer">DOSSIER DE L’ARÈNE · {selectedArenaWikiBiome.name.toUpperCase()} · CONSULTATION</footer>
          </article>
        )}

        {activeTab === "sponsors-guide" && (
          <article className="panem-reference-panel panem-reference-sponsors">
            <header className="panem-reference-header"><h1>LES SPONSORS</h1></header>
            <nav className="panem-reference-subnav" aria-label="Chapitres des sponsors">
              {([["principles","Principe"],["funds","Crédits"],["delivery","Envois"],["catalog","Catalogue"]] as const).map(([id,label])=><button key={id} type="button" className={sponsorGuideSection===id?"is-active":""} aria-pressed={sponsorGuideSection===id} onClick={()=>setSponsorGuideSection(id)}>{label}</button>)}
            </nav>
            {sponsorGuideSection==="principles" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 01 · PARRAINAGE</span><h2>Le soutien des sponsors</h2><p>Les sponsors financent des colis envoyés aux tributs vivants par parachute argenté. Le mentor décide quel tribut aider et quel objet lui faire parvenir.</p><p>Les fonds sont séparés par district afin que chaque mentor gère son propre budget. Les crédits disponibles et les envois déjà effectués sont suivis dans la partie.</p></section>}
            {sponsorGuideSection==="funds" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 02 · COMPTES DES DISTRICTS</span><h2>Crédits et financement</h2><p>Chaque district représenté dans l'arène commence avec un fonds de 2 000 crédits. Tant qu'il possède au moins un tribut vivant, il reçoit ensuite un financement quotidien.</p><p>Le versement quotidien dépend du charisme moyen de ses tributs et du nombre d'éliminations de son équipe : 100 crédits de base, 15 crédits par point de charisme moyen et 35 crédits par élimination, dans la limite de trois éliminations comptabilisées.</p><p>Les fonds restent indépendants. Lorsqu'un district n'a plus de tribut vivant, son mentor peut transférer ses crédits vers le fonds d'un autre district de la même édition.</p></section>}
            {sponsorGuideSection==="delivery" && <section className="panem-reference-section"><span className="panem-reference-index">CHAPITRE 03 · LIVRAISON</span><h2>Qui peut recevoir un colis ?</h2><p>Tant qu'un tribut de ton district est vivant, tu peux uniquement parrainer un survivant de ce district. Lorsque ton district n'a plus de survivant, les colis peuvent soutenir les tributs vivants des autres districts.</p><p>Le prix d'un cadeau augmente de 28 % à chaque nouveau jour de la simulation. Les livraisons sont ajoutées à la chronologie et les objets rejoignent l'équipement du tribut. Un colis de soin peut remettre un tribut blessé en état indemne.</p><p>Un transfert de crédits est possible après l'élimination du dernier tribut de ton district. Il ne crée pas de nouveaux crédits : il déplace une partie du solde existant.</p></section>}
            {sponsorGuideSection === "catalog" && (
              <section className="panem-reference-section">
                {sponsorGiftPageOpen ? (
                  <article className="panem-reference-gift-page" aria-labelledby="panem-sponsor-gift-title">
                    <header className="panem-reference-gift-page-header">
                      <div>
                        <span className="panem-reference-index">{selectedSponsorWikiGift.category.toUpperCase()} · FICHE OBJET</span>
                        <h2 id="panem-sponsor-gift-title">{selectedSponsorWikiGift.name}</h2>
                      </div>
                      <button
                        className="panem-reference-gift-close"
                        type="button"
                        onClick={() => setSponsorGiftPageOpen(false)}
                        aria-label="Fermer la fiche et revenir au catalogue"
                        title="Retour au catalogue"
                      >
                        ×
                      </button>
                    </header>
                    <div className="panem-reference-gift-page-body">
                      <p>{selectedSponsorWikiGift.description}</p>
                      <div className="panem-reference-gift-price">
                        PRIX DE BASE · {selectedSponsorWikiGift.basePrice.toLocaleString("fr-FR")} CRÉDITS
                      </div>
                      <p>
                        Effet : {selectedSponsorWikiGift.effect === "soin" ? "soin" : selectedSponsorWikiGift.effect === "protection" ? "protection" : selectedSponsorWikiGift.effect === "eau" ? "apport d'eau" : selectedSponsorWikiGift.effect === "vivres" ? "ravitaillement alimentaire" : selectedSponsorWikiGift.effect === "outil" ? "outil de survie" : "équipement offensif"}.
                      </p>
                    </div>
                  </article>
                ) : (
                  <>
                    <span className="panem-reference-index">CHAPITRE 04 · OBJETS DISPONIBLES</span>
                    <h2>Catalogue des cadeaux</h2>
                    <div className="panem-reference-subnav panem-reference-subnav--nested" aria-label="Catégories de cadeaux">
                      {(["Eau", "Nourriture", "Médecine", "Outil", "Arme"] as const).map(category => (
                        <button
                          key={category}
                          type="button"
                          className={sponsorGuideCategory === category ? "is-active" : ""}
                          aria-pressed={sponsorGuideCategory === category}
                          onClick={() => {
                            setSponsorGuideCategory(category);
                            setSponsorGiftPageOpen(false);
                            const first = SPONSOR_GIFTS.find(gift => gift.category === category);
                            if (first) setSponsorGuideGiftId(first.id);
                          }}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                    <div className="panem-reference-choice-grid" role="group" aria-label="Choisir un cadeau">
                      {SPONSOR_GIFTS.filter(gift => gift.category === sponsorGuideCategory).map(gift => (
                        <button
                          key={gift.id}
                          type="button"
                          className={sponsorGuideGiftId === gift.id ? "is-active" : ""}
                          onClick={() => {
                            setSponsorGuideGiftId(gift.id);
                            setSponsorGiftPageOpen(true);
                          }}
                          aria-label={`Ouvrir la fiche de ${gift.name}`}
                        >
                          {gift.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </section>
            )}
          </article>
        )}

        {activeTab === "dashboard" && (
          <section className="panem-os-panel panem-home-panel" aria-label="Choix du mode de jeu">
            <nav className="panem-os-menu" aria-label="Choisir un mode de jeu">
              <div className="panem-os-menu-options panem-home-options" role="group" aria-label="Modes de jeu">
                <button className="panem-os-option" type="button" onClick={() => switchGameMode("solo")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">1.</span>
                  <span className="panem-os-option-copy"><strong>SOLO</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => switchGameMode("multijoueur")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">2.</span>
                  <span className="panem-os-option-copy"><strong>MULTIJOUEUR</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => { switchGameMode("solo", "creative"); }}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">3.</span>
                  <span className="panem-os-option-copy"><strong>CRÉATIF</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => { switchGameMode("solo", "memorial"); setSelectedMemorialId(null); }}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">4.</span>
                  <span className="panem-os-option-copy"><strong>COMMÉMORATION</strong></span>
                </button>
                <button className="panem-os-option" type="button" onClick={() => navigateTo("home")}>
                  <span className="panem-os-option-cursor" aria-hidden="true">&gt;</span><span className="panem-os-option-number">0.</span>
                  <span className="panem-os-option-copy"><strong>RETOUR AU MENU PRINCIPAL</strong></span>
                </button>
              </div>
            </nav>
          </section>
        )}

        {activeTab === "foundation" && (
          <div className="content archive-station">
            <header className="archive-station-masthead">
              <div><span className="eyebrow">BASE DE DONNÉES · ARCHIVES DU CAPITOLE</span><h1>Les mémoires <em>de Panem.</em></h1><p>Registre officiel de la cinquantième Expiation.</p></div>
              <div className="archive-station-seal"><span>50</span><small>ÉDITION<br />NATIONALE</small></div>
            </header>
            <section className="archive-film-reel" aria-label="Film d'archives du Capitole">
              <video className="archive-film-video" src="/media/panem/district-12-ruins.mp4" autoPlay loop muted={!gameSoundEnabled} playsInline preload="metadata" />
              <div className="archive-film-shade" />
              <div className="archive-film-copy">
                <span>FILM D’ARCHIVES · PANEM · 50e ÉDITION</span>
                <h2>Un pays.<br /><em>Douze districts.</em></h2>
                <p>Les images officielles, les dossiers des participants et les précédentes éditions de la cérémonie sont conservés dans le registre national.</p>
                <button className="archive-film-action" type="button" onClick={() => navigateTo("districts")}>Consulter les secteurs <b>→</b></button>
              </div>
              <div className="archive-film-counter"><b>50</b><span>ANNÉES DE JEUX<br />ENREGISTRÉES</span></div>
              <div className="archive-film-caption"><span>ARCHIVE PANEM · BANDE 050-A</span><span>LECTURE ANALOGIQUE · IMAGE D’ORIGINE</span></div>
            </section>
            <section className="archive-edition-ledger" aria-label="État des registres">
              <div className="archive-ledger-heading"><span>ÉTAT DES REGISTRES</span><span>INDEX 01 · PANEM</span></div>
              <div className="archive-ledger-numbers">
                <div><strong>{String(namedCount).padStart(2, "0")}<small> / {String(game.settings.tributeLimit).padStart(2, "0")}</small></strong><span>TRIBUTS IDENTIFIÉS</span></div>
                <div><strong>{String(selectedCount).padStart(2, "0")}</strong><span>PARTICIPANTS RETENUS</span></div>
                <div><strong>{String(reserveCount).padStart(2, "0")}</strong><span>FICHES EN RÉSERVE</span></div>
                <div><strong>{simulation ? String(simulation.events.length - 1).padStart(2, "0") : "—"}</strong><span>ÉVÉNEMENTS ARCHIVÉS</span></div>
              </div>
              <div className="archive-ledger-rule">
                <span>PROGRESSION DE LA MOISSON</span>
                <div><i style={{ width: Math.min(100, namedCount / Math.max(1, game.settings.tributeLimit) * 100) + "%" }} /></div>
                <b>{Math.round(namedCount / Math.max(1, game.settings.tributeLimit) * 100)}%</b>
              </div>
            </section>
            <section className="archive-channel-guide">
              <div className="archive-guide-heading"><h2>Dossiers</h2></div>
              <button className="archive-program archive-program-reaping" type="button" onClick={() => navigateTo("tributes")}><span className="archive-program-image" /><span className="archive-program-index">MODULE 03 · LA MOISSON</span><strong>Les tributs</strong><b>OUVRIR →</b></button>
              <button className="archive-program archive-program-districts" type="button" onClick={() => navigateTo("districts")}><span className="archive-program-image" /><span className="archive-program-index">MODULE 02 · PANEM</span><strong>Les districts</strong><b>OUVRIR →</b></button>
              <button className="archive-program archive-program-arena" type="button" onClick={openArenaEntry}><span className="archive-program-image" /><span className="archive-program-index">MODULE 04 · L’ARÈNE</span><strong>L’arène</strong><b>OUVRIR →</b></button>
              <button className="archive-program archive-program-regie" type="button" onClick={() => navigateTo("settings")}><span className="archive-program-image" /><span className="archive-program-index">POSTE DE RÉGIE</span><strong>Les commandes</strong><b>OUVRIR →</b></button>
            </section>
            <footer className="archive-station-footer"><span>PANEM · ARCHIVES NATIONALES</span><span>ORDRE · PROSPÉRITÉ · UNITÉ</span></footer>
          </div>
        )}


        {activeTab === "districts" && (
          <div className="content district-broadcast-station district-tribute-dossier" data-district={selectedDistrict}
            style={{ "--district-accent": getDistrictProfile(selectedDistrict).accent, "--district-deep": getDistrictProfile(selectedDistrict).deep } as CSSProperties}>
            <header className="district-station-masthead">
              <div><span className="eyebrow">ARCHIVES DE PANEM · REGISTRES PERSONNELS</span><h1>Registre des <em>tributs.</em></h1>
</div>
              <div className="district-tuner-status"><i /> {districtSubTab === "dossier" ? "DOSSIER ACTIF" : "RÉSERVE"} <b>{String(registeredDistrictTributes.length + registeredReserveTributes.length).padStart(2, "0")} / 48</b></div>
            </header>
            <nav className="district-module-tabs" aria-label="Registres des personnages">
              <button type="button" className={districtSubTab === "dossier" ? "is-active" : ""} aria-pressed={districtSubTab === "dossier"}
                onClick={() => { setDistrictSubTab("dossier"); setSelectedDistrictTributeId(null); }}>TRIBUTS</button>
              <button type="button" className={districtSubTab === "reserve" ? "is-active" : ""} aria-pressed={districtSubTab === "reserve"}
                onClick={() => { setDistrictSubTab("reserve"); setSelectedDistrictTributeId(null); }}>RÉSERVE <span>{registeredReserveTributes.length}</span></button>
            </nav>

            {districtSubTab === "dossier" ? (
              <section className="district-tribute-directory" aria-label="Personnage personnel affecté à un district">
                {selectedDistrictTribute ? (
                  <article className="district-tribute-biography">
                    <button className="district-tribute-back" type="button" onClick={() => setSelectedDistrictTributeId(null)}>← RETOUR AU DOSSIER</button>
                    <div className="district-tribute-biography-layout">
                      <div className="district-tribute-biography-portrait">{selectedDistrictTribute.portrait ? <img src={selectedDistrictTribute.portrait} alt={"Portrait de " + selectedDistrictTribute.name} /> : <span aria-hidden="true">♙</span>}</div>
                      <div className="district-tribute-biography-copy">
                        <span className="eyebrow">PERSONNAGE SOLO · HISTOIRE INDIVIDUELLE</span><h2>{selectedDistrictTribute.name}</h2>
                        <p className="district-tribute-biography-meta">DISTRICT {String(selectedDistrictTribute.district).padStart(2, "0")} · {selectedDistrictTribute.age} ANS · PRONOMS {selectedDistrictTribute.pronouns || "NON PRÉCISÉS"}</p>
                        {selectedDistrictTribute.traits.length > 0 && <div className="district-tribute-traits">{selectedDistrictTribute.traits.map((trait) => <span key={trait}>{trait}</span>)}</div>}
                        <div className="district-tribute-biography-text">{selectedDistrictTributeBiography.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
                        <div className="district-tribute-stats">{STAT_DEFINITIONS.map((stat) => <div key={stat.key}><span>{stat.label}</span><strong>{selectedDistrictTribute.stats[stat.key]}<small>/10</small></strong></div>)}</div>
                        <button className="button button-outline" type="button" onClick={() => openEditor(selectedDistrictTribute)}>MODIFIER CE PERSONNAGE</button>
                      </div>
                    </div>
                  </article>
                ) : (
                  <>
                    <header className="district-tribute-directory-heading"><div><span className="eyebrow">DOSSIER SOLO · PERSONNAGE PERSONNEL</span>
                      <h2>Personnage affecté</h2></div>
                      <strong>{String(registeredDistrictTributes.length).padStart(2, "0")} <small>FICHE(S)</small></strong>
                    </header>
                    {registeredDistrictTributes.length > 0 ? (
                      <div className="district-tribute-directory-grid">{registeredDistrictTributes.map((tribute) => (
                        <button className="district-tribute-directory-card" key={tribute.id} type="button"
                          onClick={() => { setSelectedDistrict(tribute.district); setSelectedDistrictTributeId(tribute.id); }}
                          aria-label={"Consulter la fiche de " + tribute.name + ", district " + tribute.district}>
                          <span className="district-tribute-directory-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span aria-hidden="true">♙</span>}</span>
                          <strong>{tribute.name}</strong>
                        </button>
                      ))}</div>
                    ) : (
                      <div className="district-tribute-directory-empty">
                        AUCUN PERSONNAGE
                        <button className="button button-primary" type="button" onClick={() => createTributeInDistrict(selectedDistrict)}>＋ CRÉER</button>
                      </div>
                    )}
                  </>
                )}
              </section>
            ) : (
              <section className="district-reserve-station" aria-label="Tributs enregistrés en attente d'affectation">
                <header className="district-tribute-directory-heading">
                  <div><h2>Réserve</h2></div>
                  <button className="button button-primary" type="button" onClick={addReserveTribute} disabled={game.unassignedTributes.length + game.tributes.length >= 48}>＋ CRÉER</button>
                </header>
                <div className="district-reserve-assign-bar">
                  <label>District
                    <select className="filter-select" value={selectedReserveDistrict} onChange={(event) => setSelectedReserveDistrict(Number(event.target.value))}>
                      {DISTRICT_PROFILES.map((profile) => <option key={profile.district} value={profile.district}>District {String(profile.district).padStart(2, "0")}</option>)}
                    </select>
                  </label>

                </div>
                {registeredReserveTributes.length > 0 ? (
                  <div className="district-reserve-grid">{registeredReserveTributes.map((tribute) => (
                    <article className="district-reserve-card" key={tribute.id}>
                      <button className="district-reserve-identity" type="button" onClick={() => openEditor(tribute)} aria-label={"Modifier " + tribute.name}>
                        <span className="district-tribute-directory-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span aria-hidden="true">♙</span>}</span>
                        <strong>{tribute.name}</strong>
                      </button>
                      <div className="district-reserve-card-actions">
                        <button className="button button-soft" type="button" onClick={() => openEditor(tribute)}>MODIFIER</button>
                        <button className="button button-primary" type="button" onClick={() => assignReserveTribute(tribute.id, selectedReserveDistrict)}>AFFECTER</button>
                      </div>
                    </article>
                  ))}</div>
                ) : <div className="district-tribute-directory-empty">RÉSERVE VIDE</div>}
              </section>
            )}
          </div>
        )}

        {activeTab === "tributes" && gameMode === "solo" && !draft && (
          <div className="content solo-district-roster">
            <header className="solo-district-roster-heading">
              <div>
                <h1>Choisis ton <em>district.</em></h1>
              </div>
              <div className="solo-district-roster-actions">
                <button className="button button-primary arena-entry-action" type="button" onClick={openArenaEntry}>ENTRER DANS L’ARÈNE →</button>
                <button className="button button-outline" type="button" onClick={() => { setSelectedDistrictTributeId(null); setDistrictSubTab("dossier"); navigateTo("districts"); }}>REGISTRE ↗</button>
                <button className="button button-soft" type="button" onClick={() => { setSelectedDistrictTributeId(null); setDistrictSubTab("reserve"); navigateTo("districts"); }}>RÉSERVE ↗</button>
              </div>
            </header>
            <div className="solo-district-roster-summary">
              <span>{game.tributes.length ? "PERSONNAGE 1 / 1" : "PERSONNAGE 0 / 1"}</span>
            </div>
            <div className="solo-district-roster-grid" aria-label="Sélectionner un district pour créer ou modifier un personnage">
              {DISTRICT_PROFILES.map((profile) => {
                const residents = game.tributes.filter((tribute) => tribute.district === profile.district && tribute.name.trim());
                return (
                  <article className="solo-district-card" key={profile.district} style={{ "--district-accent": profile.accent, "--district-deep": profile.deep } as CSSProperties}>
                    <header><span>DISTRICT {String(profile.district).padStart(2, "0")}</span><strong>{String(residents.length).padStart(2, "0")}</strong></header>
                    <div className="solo-district-card-portraits">
                      {residents.length > 0 ? residents.map((tribute) => (
                        <button className="solo-district-portrait" key={tribute.id} type="button"
                          onClick={() => { setSelectedDistrict(profile.district); openEditor(tribute); }}
                          aria-label={"Modifier le personnage du District " + profile.district}>
                          {tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span className="solo-district-portrait-placeholder" aria-hidden="true">♙</span>}
                        </button>
                      )) : (
                        <button className="solo-district-empty" type="button" onClick={() => createTributeInDistrict(profile.district)}
                          aria-label={"Créer un personnage du District " + profile.district}><span aria-hidden="true">＋</span></button>
                      )}
                    </div>
                    {/* Le Solo conserve un seul personnage personnel : sa photo est son unique point d'édition. */}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "tributes" && gameMode === "multijoueur" && multiplayerSession && (
          <div className="content reaping-broadcast-studio tribute-terminal">
            <header className="tribute-terminal-heading">
              <h1>{isPlayer ? "MON TRIBUT" : "TRIBUTS"}</h1>
              <button
                className="button button-primary"
                type="button"
                onClick={addTribute}
                disabled={isPlayer ? Boolean(game.simulation) : game.simulation?.status === "running" || game.tributes.length >= 48}
              >
                {isPlayer ? (playerTribute ? "MODIFIER" : "CRÉER") : "AJOUTER"}
              </button>
            </header>

            <div className="tribute-terminal-tools">
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nom…"
                  aria-label="Rechercher un tribut"
                />
              </label>
              <select
                className="filter-select"
                value={districtFilter}
                onChange={(event) => setDistrictFilter(event.target.value)}
                aria-label="Filtrer par district"
              >
                <option value="all">TOUS LES DISTRICTS</option>
                {Array.from({ length: DISTRICT_COUNT }, (_, index) => (
                  <option value={String(index + 1)} key={index}>DISTRICT {String(index + 1).padStart(2, "0")}</option>
                ))}
              </select>

              {!isPlayer && (
                <details className="tribute-terminal-transfer">
                  <summary>OUTILS</summary>
                  <div className="tribute-terminal-transfer-menu">
                    <button className="button button-soft" type="button" onClick={exportTributes}>EXPORTER</button>
                    <button className="button button-soft" type="button" onClick={() => importInput.current?.click()}>IMPORTER</button>
                  </div>
                </details>
              )}
              <input
                ref={importInput}
                className="visually-hidden"
                type="file"
                accept="application/json,.json"
                onChange={importTributes}
              />
            </div>

            <div className="reaping-contact-sheet tribute-terminal-list" aria-label="Liste des tributs">
              {visibleTributes.map((tribute) => {
                return (
                  <button
                    className="reaping-contact-frame tribute-terminal-row"
                    key={tribute.id}
                    type="button"
                    onClick={() => openEditor(tribute)}
                    aria-label={`Modifier ${tribute.name || "le tribut sans nom"}, district ${tribute.district}`}
                  >
                    <span className="tribute-terminal-portrait">
                      {tribute.portrait
                        ? <img src={tribute.portrait} alt="" />
                        : <span className="tribute-terminal-district-number">{String(tribute.district).padStart(2, "0")}</span>}
                    </span>
                    <strong className="tribute-terminal-name">{tribute.name || "SANS NOM"}</strong>
                    <span className="tribute-terminal-district">{tribute.portrait ? "DISTRICT " + String(tribute.district).padStart(2, "0") : "DISTRICT"}</span>
                    <span className={tribute.selectedForGame ? "tribute-terminal-state is-selected" : "tribute-terminal-state"}>
                      {tribute.selectedForGame ? "RETENU" : "RÉSERVE"}
                    </span>
                    <span className="tribute-terminal-arrow" aria-hidden="true">›</span>
                  </button>
                );
              })}
            </div>

            {visibleTributes.length === 0 && (
              <div className="tribute-terminal-empty">
                {isPlayer ? "AUCUN TRIBUT INSCRIT" : "AUCUN RÉSULTAT"}
              </div>
            )}
          </div>
        )}

        {activeTab === "simulation" && (gameMode === "solo" || multiplayerSession) && (
          <div className={[
            isArenaFormatTerminal ? "content arena-live-studio arena-format-terminal-view" : "content arena-live-studio",
            !arenaPreflightOpen && simulation && arenaGameEntryFade ? "arena-game-entry-fade" : ""
          ].filter(Boolean).join(" ")}>
{!isArenaFormatTerminal && (
            <section className="arena-broadcast-opening" data-biome={arenaPreflightOpen ? "unselected" : simulation?.arena.biomeId ?? "unselected"}>
              <div className="arena-opening-landscape" aria-hidden="true">
                <video
                  className="arena-opening-video"
                  src={!arenaPreflightOpen && simulation?.arena.biomeId === "cite_ruinee" ? "/media/panem/district-12-ruins.mp4" : "/media/panem/arena-forest.mp4"}
                  autoPlay loop muted={!gameSoundEnabled} playsInline preload="metadata"
                />
                <span className="arena-opening-grid" />
                <span className="arena-terminal-reticle" />
              </div>
              <div className="arena-terminal-topline">
                <span>PANEM / ARENA CONTROL</span>
                <span>HG-04 · CORE TERMINAL</span>
                <span className="arena-terminal-link">{simulation && !arenaPreflightOpen ? "● SIGNAL ACTIF" : "● VEILLE"}</span>
              </div>
              <div className="arena-opening-copy">
                <span className="arena-opening-kicker">UNITÉ DE CONTRÔLE 04</span>
                <h2>{simulation && !arenaPreflightOpen ? simulation.arena.arenaName : "ARÈNE / EN ATTENTE"}</h2>
                {simulation && !arenaPreflightOpen && <p>{simulation.arena.biomeName} · {simulation.arena.climate}</p>}
              </div>
              <div className="arena-opening-stamp"><b>{simulation && !arenaPreflightOpen ? String(simulation.day).padStart(2, "0") : "12"}</b><span>{simulation && !arenaPreflightOpen ? "JOUR" : "BIOMES"}</span></div>
            </section>
            )}
{!isArenaFormatTerminal && !isSimulationNavigationLocked && (
            <div className="page-heading">
              <div>
                <div className="eyebrow">CANAL 04 // SYSTÈME D’ARÈNE</div>
                <h1>Contrôle <em>tactique.</em></h1>
              </div>
              <button className="button button-outline" onClick={() => navigateTo("dashboard")}>Retour au menu</button>
            </div>
            )}

            {(!simulation || arenaPreflightOpen) ? (
              <>
              <div className={isArenaFormatTerminal ? "simulation-preflight arena-format-terminal-layout" : "simulation-preflight"}>
                <section
                  className={gameMode === "solo" && !multiplayerSession ? "panem-os-panel panem-home-panel arena-launch-selection-panel" : "panel-card simulation-launch-card"}
                  aria-label={gameMode === "solo" && !multiplayerSession ? "Menu du format de l’arène" : "Avant le lancement"}
                >
                  {(gameMode !== "solo" || multiplayerSession) && <span className="eyebrow">AVANT LE LANCEMENT</span>}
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
                      <h2>{multiplayerSession ? selectedCount : game.settings.tributeLimit} tributs. Une seule victoire.</h2>
                      <div className="simulation-readiness">
                        <div className="readiness-count"><strong>{namedCount}</strong><span>/ {multiplayerSession ? selectedCount : game.settings.tributeLimit} tributs préparés</span></div>
                        <div className="readiness-track"><span style={{ width: Math.min(100, namedCount / Math.max(1, multiplayerSession ? selectedCount : game.settings.tributeLimit) * 100) + "%" }} /></div>
                        <div className="readiness-note">{multiplayerSponsorsPrepared ? "Le jury a terminé. Les sponsors ont financé les portefeuilles des districts." : "En attente de la sélection des mentors et de la présentation aux sponsors."}</div>
                      </div>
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
                        <p className="multiplayer-message">Retourne dans Réseau national pour que le créateur présente les tributs au jury et aux sponsors. Le compte à rebours sera disponible ensuite.</p>
                      )}
                    </>
                  )}
                </section>
                <ArenaCommandConsole
                  status="idle"
                  canLaunch={false}
                  canControl={!multiplayerSession || multiplayerSession.role === "organisateur"}
                  automaticProgression={game.settings.automaticProgression}
                  paused={autoPaused}
                  arenaName="Arène en préparation"
                  biomeName="Les douze biomes"
                  climate="En attente"
                  weather="En attente des tributs"
                  day={0}
                  phase="Préparation"
                  alive={game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim()).length}
                  total={game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim()).length}
                  events={0}
                  onLaunch={launchSimulation}
                  onAdvance={advanceGame}
                  onTogglePause={() => setAutoPaused((paused) => !paused)}
                />
{!isArenaFormatTerminal && (
                <section className="panel-card simulation-rules-card">
                  <span className="eyebrow">DÉROULEMENT PRÉVU</span>
                  <div className="phase-preview"><b>01</b><div><strong>Bain de sang</strong></div></div>
                  <div className="phase-preview"><b>02</b><div><strong>Journée</strong></div></div>
                  <div className="phase-preview"><b>03</b><div><strong>Nuit</strong></div></div>
                  <div className="phase-preview"><b>04</b><div><strong>Ravitaillement</strong></div></div>
                  <div className="phase-preview"><b>05</b><div><strong>Finale</strong></div></div>
                  
                  <button className="arena-atlas-toggle" type="button" onClick={() => setBiomeAtlasOpen((open) => !open)} aria-expanded={biomeAtlasOpen}>
                    {biomeAtlasOpen ? "Refermer l’atlas des 12 arènes" : "Explorer les 12 décors de l’arène"} <span>{biomeAtlasOpen ? "−" : "+"}</span>
                  </button>
                  {biomeAtlasOpen && (
                    <div className="arena-biome-atlas">
                      <div className="arena-biome-atlas-heading"><span className="eyebrow">12 ARÈNES</span></div>
                      <div className="arena-biome-atlas-grid">
                        {BIOME_LIBRARY.map((biome, index) => (
                          <article className="arena-biome-screen" key={biome.id} data-biome={biome.id}>
                            <span>{String(index + 1).padStart(2, "0")} / 12</span>
                            <strong>{biome.name}</strong>
                            <small>{biome.climate}</small>
                            <p>{biome.description}</p>
                          </article>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
                )}
              </div>
              </>
            ) : (
              <>
                <section className="simulation-command-panel panel-card">
                  <div className="simulation-command-copy">
                    <span className="eyebrow">{simulation.status === "finished" ? "ÉDITION TERMINÉE" : "JOUR " + String(simulation.day).padStart(2, "0") + " · " + getPhaseLabel(simulation.phase).toUpperCase()}</span>
                    <h2>{simulation.status === "finished" ? "Le vainqueur est connu." : getPhaseLabel(simulation.phase) + " : la partie continue."}</h2>
                    <p>{simulation.status === "finished" ? `La chronologie complète est conservée ${multiplayerSession ? "dans la partie partagée." : "dans l'historique local de cette partie."}` : game.settings.automaticProgression ? (autoPaused ? "La narration est en pause. Reprends le direct ou passe un événement." : `La narration avance automatiquement toutes les ${game.settings.eventIntervalSeconds} secondes.`) : "Le défilement automatique est désactivé : utilise le bouton pour révéler chaque événement."}</p>
                  </div>
                  {!(simulation.origin === "solo" && simulation.status === "running") && (
<div className="simulation-command-actions">
                    <button className="button button-primary" onClick={() => advanceGame()} disabled={simulation.status !== "running" || (!!multiplayerSession && multiplayerSession.role !== "organisateur")}>{simulation.status === "finished" ? "Simulation terminée" : "Passer l'événement maintenant →"}</button>
                    {game.settings.automaticProgression && <button className="button button-soft" onClick={() => setAutoPaused((paused) => !paused)} disabled={simulation.status !== "running" || (!!multiplayerSession && multiplayerSession.role !== "organisateur")}>{autoPaused ? "Reprendre la narration" : "Mettre en pause"}</button>}
                    {(!multiplayerSession || multiplayerSession.role === "organisateur") && <button className="text-button" onClick={resetSimulation}>Réinitialiser la partie</button>}
                  </div>
                  )}
                </section>

                {simulation.status === "finished" && (
                  <section className="simulation-winner panel-card">
                    <span className="winner-seal">✦</span>
                    <div><span className="eyebrow">VAINQUEUR DES JEUX</span><h2>{winnerTribute?.name ?? "Vainqueur inconnu"}</h2><p>District {winnerTribute?.district ?? "—"} · {simulation.events.length - 1} événements archivés</p></div>
                  </section>
                )}

                <div className="simulation-metrics">
                  <article className="metric-card"><span className="metric-caption">SURVIVANTS</span><div className="metric-value">{String(livingTributes.length).padStart(2, "0")}<small> / {simulation.roster.length}</small></div><div className="metric-foot">Tributs encore en vie</div></article>
                  <article className="metric-card"><span className="metric-caption">ÉLIMINATIONS</span><div className="metric-value">{String(simulation.roster.filter((entry) => !entry.alive).length).padStart(2, "0")}</div><div className="metric-foot">Sorties de l'arène</div></article>
                  <article className="metric-card"><span className="metric-caption">ALLIANCES</span><div className="metric-value">{String(simulation.alliances.length).padStart(2, "0")}</div><div className="metric-foot">Liens formés en jeu</div></article>
                  <article className="metric-card"><span className="metric-caption">ÉVÉNEMENTS</span><div className="metric-value">{String(simulation.events.length - 1).padStart(2, "0")}</div><div className="metric-foot">Événements après le prologue</div></article>
                </div>

                <section className="panel-card simulation-arena-card" data-biome={simulation.arena.biomeId}>
                  <div className="section-heading">
                    <div><span className="eyebrow">CARTE DE L’ARÈNE · JOUR {simulation.day}</span><h2>{simulation.arena.arenaName}</h2></div>
                    <span className="simulation-count">{simulation.arena.biomeName}</span>
                  </div>
                  <div className="simulation-arena-layout">
                    <div className="simulation-arena-overview">
                      <span className="arena-biome-stamp">✦</span>
                      <p>{simulation.arena.description}</p>
                      <div className="arena-facts"><span>Climat : {simulation.arena.climate}</span><span>{simulation.arena.resources.length} ressources identifiées</span><span>{simulation.arena.hazards.length} dangers signalés</span></div>
                    </div>
                    <div className="simulation-weather-card">
                      <div className="simulation-weather-heading"><span className="weather-icon">{simulation.arena.weather.icon}</span><div><strong>{simulation.arena.weather.label}</strong><small>{simulation.arena.weatherEnabled ? "Météo du jour" : "Météo désactivée"}</small></div><b>{simulation.arena.weather.temperatureC}°C</b></div>
                      <p>{simulation.arena.weather.description}</p>
                      {simulation.arena.weatherHistory.length > 1 && <small className="weather-history-note">Dernier changement : jour {simulation.arena.weatherHistory[simulation.arena.weatherHistory.length - 1].day}</small>}
                    </div>
                  </div>
                  <div className="arena-assets-grid">
                    <div className="arena-assets-block">
                      <div className="arena-assets-title"><strong>Ressources de l’arène</strong><span>À découvrir</span></div>
                      {simulation.arena.resources.map((resource) => {
                        const abundance = resource.abundance === "abondante" ? "Abondante" : resource.abundance === "rare" ? "Rare" : "Modérée";
                        return <div className="arena-asset-row" key={resource.id}><span className="arena-asset-icon">◇</span><div><strong>{resource.label}</strong><small>{resource.description}</small></div><b>{abundance}</b></div>;
                      })}
                    </div>
                    <div className="arena-assets-block">
                      <div className="arena-assets-title"><strong>Dangers recensés</strong><span>Risques du terrain</span></div>
                      {simulation.arena.hazards.map((hazard) => {
                        const severity = hazard.severity === "extreme" ? "Extrême" : hazard.severity === "elevee" ? "Élevé" : "Modéré";
                        return <div className="arena-asset-row hazard-row" key={hazard.id}><span className="arena-asset-icon">⚠</span><div><strong>{hazard.label}</strong><small>{hazard.description}</small></div><b>{severity}</b></div>;
                      })}
                    </div>
                  </div>
                  {simulation.arena.weatherHistory.length > 1 && <div className="arena-weather-history"><strong>Historique météo</strong>{simulation.arena.weatherHistory.map((entry) => <span key={entry.day}>J{entry.day} · {entry.weather.icon} {entry.weather.label}</span>)}</div>}
                </section>

                <section className="panel-card sponsor-drop-panel" aria-label="Envoyer un cadeau sponsor" data-district={mentorDistrict ?? "capitole"}
                  style={{ "--district-accent": getDistrictProfile(mentorDistrict ?? 1).accent, "--district-deep": getDistrictProfile(mentorDistrict ?? 1).deep } as CSSProperties}>
                  <div className="section-heading">
                    <div><span className="eyebrow">LE CAPITOLE · CADEAUX AUX TRIBUTS</span><h2>Envoyer un parachute sponsor</h2></div>
                    <span className="simulation-count">{simulation.sponsorship.deliveries.length} colis livrés</span>
                  </div>
                  <p className="sponsor-drop-instructions">{simulation.origin === "multijoueur"
                    ? "Ton tribut détermine automatiquement ton district. Tous les mentors de ce district partagent le même portefeuille."
                    : "Le district mentor suit automatiquement le district de ton tribut."}</p>
                  {mentorDistrict !== null ? (
                    <div className="sponsor-mentor-lock"><span>DISTRICT</span><strong>District {mentorDistrict}</strong><small>{mentorDistrictDead ? "Éliminé" : mentorLivingCount + " vivant(s)"}</small></div>
                  ) : (
                    <div className="sponsor-district-choice"><small>Le district est chargé depuis la fiche du tribut sélectionné.</small></div>
                  )}

                  {mentorDistrict !== null && (
                    <>
                      <div className="sponsor-gift-unavailable sponsor-gift-slot-guidance">
                        {selectedSponsorGift
                          ? "Canal " + String(activeSponsorSlot + 1).padStart(2, "0") + " prêt : " + selectedSponsorGift.name + (selectedSponsorGiftAvailable ? "." : " · Fonds insuffisants, modifie le colis dans la coque.")
                          : "Prépare un colis dans l'un des six écrans de la coque, puis sélectionne un tribut sur la carte."}
                      </div>
                      {simulation.origin !== "multijoueur" && mentorDistrictDead && transferRecipientDistricts.length > 0 && (
                        <div className="sponsor-transfer-panel">
                          <div><strong>Transférer des crédits</strong><small>District éliminé : solde transférable.</small></div>
                          <div className="sponsor-transfer-controls">
                            <select aria-label="Mentor destinataire" value={String(selectedTransferDistrict)} onChange={(event) => setTransferTargetDistrict(event.target.value)}>
                              {transferRecipientDistricts.map((district) => <option value={district} key={district}>Mentor du District {district}</option>)}
                            </select>
                            <input aria-label="Montant à transférer" type="number" min="1" max={mentorFund?.balance ?? 0} step="1" value={transferCredits} onChange={(event) => setTransferCredits(event.target.value)} />
                            <button type="button" onClick={() => void transferMentorCredits()} disabled={!selectedTransferDistrict || !Number.isSafeInteger(Number(transferCredits)) || Number(transferCredits) <= 0 || Number(transferCredits) > (mentorFund?.balance ?? 0)}>Transférer</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  <div className="sponsor-map-heading">
                    <div><span className="eyebrow">CARTE INTERACTIVE DE L'ARÈNE</span><h3>Touche un tribut de ton district</h3></div>
                    <div className="sponsor-selected-gift"><span>CANAL {String(activeSponsorSlot + 1).padStart(2, "0")} · COLIS SÉLECTIONNÉ</span>{selectedSponsorGift ? <><strong>{selectedSponsorGift.name}</strong><small>Coût : {currentSponsorGiftPrice.toLocaleString("fr-FR")} crédits · {selectedSponsorGiftAvailable ? "PRÊT À ENVOYER" : "FONDS INSUFFISANTS"}</small></> : <strong>Aucun colis préparé</strong>}</div>
                  </div>
                  <div className="sponsor-drop-map">
                    {mentorEligibleTributes.map((tribute) => {
                      const status = simulation.roster.find((entry) => entry.tributeId === tribute.id);
                      const inventoryCount = status?.sponsorItems.length ?? 0;
                      return (
                        <button type="button" className="sponsor-map-marker" key={tribute.id} onClick={() => void dispatchSponsorGift(tribute.id)} disabled={simulation.status !== "running" || !selectedSponsorGift || !selectedSponsorGiftAvailable || multiplayerSession?.role === "spectateur"} aria-label={selectedSponsorGift && selectedSponsorGiftAvailable ? "Envoyer " + selectedSponsorGift.name + " à " + tribute.name + ", District " + tribute.district : "Aucun colis finançable sélectionné"}>
                          <span className="sponsor-map-pin">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span className="sponsor-district-number">{String(tribute.district).padStart(2, "0")}</span>}</span>
                          <strong>{tribute.name}</strong>
                          <small>District {tribute.district}{status?.condition === "blesse" ? " · Blessé" : ""}</small>
                          <em>{inventoryCount > 0 ? inventoryCount + " colis reçu(s)" : selectedSponsorGift && selectedSponsorGiftAvailable ? "Toucher pour envoyer" : "Aucun colis prêt"}</em>
                        </button>
                      );
                    })}
                    {mentorDistrict === null && <p className="sponsor-map-empty">En attente du district associé à ton tribut.</p>}
                    {mentorDistrict !== null && mentorEligibleTributes.length === 0 && <p className="sponsor-map-empty">Aucun tribut éligible ne peut recevoir de colis.</p>}
                  </div>
                  <p className="sponsor-drop-footnote">{simulation.origin === "multijoueur"
                    ? "Tu peux envoyer des colis uniquement aux tributs de ton district. Tous ses mentors partagent le même solde, les mêmes sponsors et le même inventaire. Les onze autres portefeuilles restent confidentiels et aucun transfert entre districts n'est possible."
                    : "Les fonds sont séparés par district. Tant que ton district a des survivants, aucun autre district n'apparaît sur ta carte. Après son élimination complète, tu peux aider un autre survivant avec ton solde ou transférer des crédits à son mentor. Chaque parachute débite ton fonds et les autres districts gardent leur propre réserve."}</p>
                  {simulation.origin !== "multijoueur" && mentorDistrict !== null && simulation.sponsorship.transfers.filter((entry) => entry.fromDistrict === mentorDistrict || entry.toDistrict === mentorDistrict).slice(-3).map((entry) => (
                    <div className="sponsor-transfer-history" key={entry.id}>
                      {entry.fromDistrict === mentorDistrict ? "Transfert vers le District " + entry.toDistrict : "Transfert reçu du District " + entry.fromDistrict}
                      {" · " + entry.amount.toLocaleString("fr-FR") + " crédits · Jour " + entry.day}
                    </div>
                  ))}
                  {simulation.sponsorship.deliveries.length > 0 && (() => {
                    const latest = simulation.sponsorship.deliveries[simulation.sponsorship.deliveries.length - 1];
                    const recipient = simulationParticipants.find((tribute) => tribute.id === latest.tributeId);
                    return <div className="sponsor-drop-latest"><strong>Dernière livraison</strong><span>🪂 {latest.giftName} → {recipient?.name ?? "Tribut"} · Jour {latest.day}</span></div>;
                  })()}
                </section>

                <div className="simulation-columns">
                  <section className="panel-card simulation-survivors">
                    <div className="section-heading"><div><span className="eyebrow">ENCORE EN JEU</span><h2>Les survivants</h2></div><span className="simulation-count">{livingTributes.length} vivant(s)</span></div>
                    <div className="survivor-grid">
                      {livingTributes.map((tribute) => {
                        const status = simulation.roster.find((entry) => entry.tributeId === tribute.id);
                        const inventory = (status?.resources ?? []).map((resourceId) => simulation.arena.resources.find((resource) => resource.id === resourceId)?.label).filter(Boolean);
                        const sponsorInventory = (status?.sponsorItems ?? []).map((giftId) => getSponsorGift(giftId)?.name).filter(Boolean);
                        return <div className="survivor-item" key={tribute.id}>
                          <div className="survivor-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : "♙"}</div>
                          <div className="survivor-copy"><strong>{tribute.name}</strong><span>District {tribute.district} · {status?.kills ?? 0} élimination(s)</span>{inventory.length > 0 && <small className="survivor-inventory">Sac : {inventory.join(" · ")}</small>}{sponsorInventory.length > 0 && <small className="survivor-inventory sponsor-inventory">Sponsors : {sponsorInventory.join(" · ")}</small>}</div>
                          <span className={status?.condition === "blesse" ? "survivor-condition injured" : "survivor-condition"}>{status?.condition === "blesse" ? "Blessé" : "Indemne"}</span>
                        </div>;
                      })}
                    </div>
                  </section>

                  <section className="panel-card simulation-alliances">
                    <div className="section-heading"><div><span className="eyebrow">LIENS FORMÉS EN ARÈNE</span><h2>Les alliances</h2></div></div>
                    {simulation.alliances.length ? simulation.alliances.map((alliance, index) => {
                      const first = simulationParticipants.find((tribute) => tribute.id === alliance.memberIds[0]);
                      const second = simulationParticipants.find((tribute) => tribute.id === alliance.memberIds[1]);
                      return <div className="alliance-row" key={alliance.memberIds.join("-") + index}><span>✦</span><strong>{first?.name ?? "Tribut"} + {second?.name ?? "Tribut"}</strong><small>{alliance.formedAtSequence === 0 ? "Alliance déclarée avant les Jeux" : "Formée à l'événement " + alliance.formedAtSequence}</small></div>;
                    }) : <p className="empty-inline">Aucune alliance n'a encore été formée.</p>}
                  </section>
                </div>

                <section className="panel-card simulation-timeline">
                  <div className="section-heading"><div><span className="eyebrow">ARCHIVES DE L'ARÈNE</span><h2>Chronologie des événements</h2></div><span className="simulation-count">{simulation.events.length} entrée(s)</span></div>
                  <div className="event-timeline">
                    {[...simulation.events].reverse().map((entry) => {
                      const names = entry.participantIds.map((id) => simulationParticipants.find((tribute) => tribute.id === id)?.name).filter(Boolean);
                      const outcomeLabel = entry.outcome === "elimination" ? "ÉLIMINATION" : entry.outcome === "alliance" ? "ALLIANCE" : entry.outcome === "blessure" ? "BLESSURE" : entry.outcome === "soin" ? "SOIN" : entry.outcome === "ressource" ? "RESSOURCE" : entry.outcome === "cadeau_sponsor" ? "CADEAU SPONSOR" : "ÉVÉNEMENT";
                      return <article className={"event-entry event-" + entry.outcome} key={entry.id}>
                        <div className="event-index">{String(entry.sequence).padStart(2, "0")}</div>
                        <div className="event-entry-main"><div className="event-meta"><span>JOUR {entry.day} · {getPhaseLabel(entry.phase)}</span><b>{outcomeLabel}</b></div><h3>{entry.title}</h3><p>{entry.text}</p><small>{names.join(" · ")}{entry.giftCost ? " · " + entry.giftCost.toLocaleString("fr-FR") + " crédits" : ""}</small>{entry.outcome === "cadeau_sponsor" && <span className="event-parachute-tag">✧ PARACHUTE ARGENTÉ · {entry.mentorName}</span>}</div>
                      </article>;
                    })}
                  </div>
                </section>
                <ArenaCommandConsole
                  status={simulation.status}
                  canLaunch={false}
                  canControl={!multiplayerSession || multiplayerSession.role === "organisateur"}
                  automaticProgression={game.settings.automaticProgression}
                  paused={autoPaused}
                  arenaName={simulation.arena.arenaName}
                  biomeName={simulation.arena.biomeName}
                  climate={simulation.arena.climate}
                  weather={simulation.arena.weather.label}
                  day={simulation.day}
                  phase={getPhaseLabel(simulation.phase)}
                  alive={livingTributes.length}
                  total={simulation.roster.length}
                  events={simulation.events.length}
                  onLaunch={launchSimulation}
                  onAdvance={advanceGame}
                  onTogglePause={() => setAutoPaused((paused) => !paused)}
                />
              </>
            )}
          </div>
        )}


        {activeTab === "creative" && (
          <section className="content solo-district-roster creative-district-roster">
            <header className="solo-district-roster-heading">
              <div>
                <span className="eyebrow">ATELIER CRÉATIF</span>
                <h1>Choisis les <em>districts.</em></h1>
              </div>
              <div className="solo-district-roster-actions">
                <button
                  className="button button-primary arena-entry-action"
                  type="button"
                  onClick={() => navigateTo("creative-arena")}
                  disabled={game.creativeSimulation?.status === "running"}
                >
                  ENTRER DANS L’ARÈNE →
                </button>
                <button className="button button-outline" type="button" onClick={() => { setSelectedDistrictTributeId(null); setCreativeRecordSubTab("register"); navigateTo("creative-records"); }}>
                  GÉRER LES PERSONNAGES →
                </button>
                {game.creativeSimulation && (
                  <button className="button button-soft" type="button" onClick={() => navigateTo("creative-simulation")}>
                    {game.creativeSimulation.status === "running" ? "REPRENDRE LE DIRECT ↗" : "VOIR LES RÉSULTATS ↗"}
                  </button>
                )}
              </div>
            </header>
            <div className="solo-district-roster-summary">
              <span>PERSONNAGES {String(namedCreativeTributes.length).padStart(2, "0")} / 48</span>
              <span>{selectedCreativeTributes.length} RETENU(S) POUR LES JEUX</span>
            </div>
            <div className="solo-district-roster-grid" aria-label="Choisir le district de chaque personnage Créatif">
              {DISTRICT_PROFILES.map((profile) => {
                const residents = getCreativeTributesForDistrict(game.creativeTributes, profile.district);
                return (
                  <article className="solo-district-card" key={profile.district} style={{ "--district-accent": profile.accent, "--district-deep": profile.deep } as CSSProperties}>
                    <header>
                      <span>DISTRICT {String(profile.district).padStart(2, "0")}</span>
                      <strong>{String(residents.length).padStart(2, "0")}</strong>
                    </header>
                    <div className="solo-district-card-portraits">
                      {residents.length > 0 ? residents.map((tribute) => (
                        <button
                          className="solo-district-portrait"
                          key={tribute.id}
                          type="button"
                          onClick={() => { setSelectedDistrict(profile.district); openEditor(tribute); }}
                          aria-label={"Modifier " + tribute.name + ", District " + profile.district}
                          title={tribute.name}
                        >
                          {tribute.portrait
                            ? <img src={tribute.portrait} alt={tribute.name} />
                            : <span className="solo-district-portrait-placeholder" aria-hidden="true">♙</span>}
                        </button>
                      )) : (
                        <button
                          className="solo-district-empty"
                          type="button"
                          onClick={() => addCreativeTribute(profile.district)}
                          disabled={game.creativeTributes.length >= 48 || game.creativeSimulation?.status === "running"}
                          aria-label={"Créer un personnage Créatif du District " + profile.district}
                        >
                          <span aria-hidden="true">＋</span>
                        </button>
                      )}
                    </div>
                    {residents.length > 0 && (
                      <button
                        className="solo-district-add"
                        type="button"
                        onClick={() => addCreativeTribute(profile.district)}
                        disabled={game.creativeTributes.length >= 48 || game.creativeSimulation?.status === "running"}
                        aria-label={"Ajouter un personnage au District " + profile.district}
                        title={"Ajouter un personnage au District " + profile.district}
                      >
                        ＋
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "creative-records" && (
          <section className="content district-broadcast-station district-tribute-dossier">
            <header className="district-station-masthead">
              <div>
                <span className="eyebrow">ATELIER CRÉATIF</span>
                <h1>Les <em>personnages.</em></h1>
              </div>
              <button className="button button-outline" type="button" onClick={() => navigateTo("creative")}>← RETOUR AUX DISTRICTS</button>
            </header>
            <nav className="district-module-tabs" aria-label="Registre et réserve Créatifs">
              <button type="button" className={creativeRecordSubTab === "register" ? "is-active" : ""} aria-pressed={creativeRecordSubTab === "register"} onClick={() => { setSelectedDistrictTributeId(null); setCreativeRecordSubTab("register"); }}>
                RETENUS <span>{selectedCreativeTributes.length}</span>
              </button>
              <button type="button" className={creativeRecordSubTab === "reserve" ? "is-active" : ""} aria-pressed={creativeRecordSubTab === "reserve"} onClick={() => { setSelectedDistrictTributeId(null); setCreativeRecordSubTab("reserve"); }}>
                RÉSERVE <span>{reservedCreativeTributes.length}</span>
              </button>
            </nav>
            {creativeRecordSubTab === "register" && (
              <div className="district-tribute-directory-heading">
                <button className="button button-primary" type="button" onClick={() => addCreativeTribute()} disabled={game.creativeSimulation?.status === "running" || game.creativeTributes.length >= 48}>
                  ＋ CRÉER UN PERSONNAGE
                </button>
              </div>
            )}
            {selectedCreativeDirectoryTribute ? (
              <section className="district-tribute-directory" aria-label="Biographie du personnage Créatif">
                <article className="district-tribute-biography">
                  <button className="district-tribute-back" type="button" onClick={() => setSelectedDistrictTributeId(null)}>← RETOUR AU REGISTRE</button>
                  <div className="district-tribute-biography-layout">
                    <div className="district-tribute-biography-portrait">
                      {selectedCreativeDirectoryTribute.portrait
                        ? <img src={selectedCreativeDirectoryTribute.portrait} alt={"Portrait de " + selectedCreativeDirectoryTribute.name} />
                        : <span aria-hidden="true">♙</span>}
                    </div>
                    <div className="district-tribute-biography-copy">
                      <span className="eyebrow">PERSONNAGE CRÉATIF · HISTOIRE INDIVIDUELLE</span>
                      <h2>{selectedCreativeDirectoryTribute.name}</h2>
                      <p className="district-tribute-biography-meta">
                        DISTRICT {String(selectedCreativeDirectoryTribute.district).padStart(2, "0")} · {selectedCreativeDirectoryTribute.age} ANS · PRONOMS {selectedCreativeDirectoryTribute.pronouns || "NON PRÉCISÉS"}
                      </p>
                      {selectedCreativeDirectoryTribute.traits.length > 0 && (
                        <div className="district-tribute-traits">{selectedCreativeDirectoryTribute.traits.map((trait) => <span key={trait}>{trait}</span>)}</div>
                      )}
                      <div className="district-tribute-biography-text">
                        {selectedCreativeDirectoryBiography.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                      </div>
                      <div className="district-tribute-stats">
                        {STAT_DEFINITIONS.map((stat) => (
                          <div key={stat.key}><span>{stat.label}</span><strong>{selectedCreativeDirectoryTribute.stats[stat.key]}<small>/10</small></strong></div>
                        ))}
                      </div>
                      <p className="district-tribute-biography-meta">
                        {selectedCreativeDirectoryTribute.selectedForGame ? "PERSONNAGE RETENU POUR LES JEUX" : "PERSONNAGE CONSERVÉ EN RÉSERVE"}
                      </p>
                      <button className="button button-outline" type="button" onClick={() => openEditor(selectedCreativeDirectoryTribute)} disabled={game.creativeSimulation?.status === "running"}>
                        MODIFIER CE PERSONNAGE
                      </button>
                    </div>
                  </div>
                </article>
              </section>
            ) : (() => {
              const records = creativeRecordSubTab === "register" ? selectedCreativeTributes : reservedCreativeTributes;
              return records.length > 0 ? (
                <div className="district-reserve-grid">
                  {records.slice().sort((a, b) => a.district - b.district || a.name.localeCompare(b.name, "fr")).map((tribute) => (
                    <article className="district-reserve-card" key={tribute.id}>
                      <button
                        className="district-reserve-identity"
                        type="button"
                        onClick={() => setSelectedDistrictTributeId(tribute.id)}
                        aria-label={"Consulter la biographie de " + tribute.name}
                        title="Consulter la biographie"
                      >
                        <span className="district-tribute-directory-portrait">
                          {tribute.portrait ? <img src={tribute.portrait} alt="" /> : <span aria-hidden="true">♙</span>}
                        </span>
                        <span><strong>{tribute.name}</strong><small>DISTRICT {String(tribute.district).padStart(2, "0")} · {tribute.age} ANS</small></span>
                      </button>
                      <div className="district-reserve-card-actions">
                        {creativeRecordSubTab === "reserve" ? (
                          <button type="button" className="button button-primary" disabled={game.creativeSimulation?.status === "running"} onClick={() => setGame((current) => ({
                            ...current,
                            creativeTributes: current.creativeTributes.map((entry) => entry.id === tribute.id ? { ...entry, selectedForGame: true } : entry)
                          }))}>RÉINTÉGRER</button>
                        ) : (
                          <button type="button" className="button button-soft" disabled={game.creativeSimulation?.status === "running"} onClick={() => setGame((current) => ({
                            ...current,
                            creativeTributes: current.creativeTributes.map((entry) => entry.id === tribute.id ? { ...entry, selectedForGame: false } : entry)
                          }))}>METTRE EN RÉSERVE</button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="district-tribute-directory-empty">
                  <strong>{creativeRecordSubTab === "register" ? "AUCUN PERSONNAGE RETENU" : "RÉSERVE VIDE"}</strong>
                  <p>{creativeRecordSubTab === "register" ? "Crée un personnage ou réintègre une fiche depuis la réserve." : "Les personnages placés en réserve apparaîtront ici."}</p>
                </div>
              );
            })()}
          </section>
        )}

        {activeTab === "creative-arena" && (
          <div className="content arena-live-studio arena-format-terminal-view">
            <div className="simulation-preflight arena-format-terminal-layout">
              <section className="panem-os-panel panem-home-panel arena-launch-selection-panel" aria-label="Menu du format de l’arène">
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
          </div>
        )}

        {activeTab === "creative-simulation" && (
          <section className={["content creative-live-studio", game.creativeSimulation && arenaGameEntryFade ? "arena-game-entry-fade" : ""].filter(Boolean).join(" ")}>
            {!game.creativeSimulation ? (
              <div className="creative-live-empty">
                <h1>Aucun direct <em>créatif.</em></h1>
                
                <button className="button button-primary" type="button" onClick={() => navigateTo("creative")}>RETOUR AUX DISTRICTS</button>
              </div>
            ) : (
              <>
                <header className="creative-live-heading">
                  <div><span className="eyebrow">ARÈNE CRÉATIVE · {game.creativeSimulation.status === "finished" ? "ÉDITION TERMINÉE" : "JOUR " + game.creativeSimulation.day}</span>
                    <h1>{game.creativeSimulation.arena.arenaName}</h1>
                    <p>{game.creativeSimulation.arena.description}</p></div>
                  <span className="creative-live-total">{game.creativeSimulation.roster.filter((entry) => entry.alive).length} / {game.creativeSimulation.roster.length} VIVANTS</span>
                </header>
                <div className="creative-live-actions">
                  <button className="button button-outline" type="button" onClick={() => navigateTo("creative")}>← DISTRICTS CRÉATIFS</button>
                  <button className="button button-primary" type="button" onClick={advanceCreativeGame} disabled={game.creativeSimulation.status !== "running"}>PASSER L'ÉVÉNEMENT →</button>
                  {game.settings.automaticProgression && <button className="button button-soft" type="button" onClick={() => setCreativeAutoPaused((paused) => !paused)} disabled={game.creativeSimulation.status !== "running"}>{creativeAutoPaused ? "REPRENDRE" : "PAUSE"}</button>}
                  <button className="text-button" type="button" onClick={resetCreativeSimulation}>RÉINITIALISER</button>
                </div>
                {game.creativeSimulation.status === "finished" && (
                  <section className="creative-live-winner">
                    <span className="eyebrow">VAINQUEUR DE L'ÉDITION CRÉATIVE</span>
                    <h2>{game.creativeSimulation.participantTributes.find((tribute) => tribute.id === game.creativeSimulation?.winnerTributeId)?.name ?? "Aucun vainqueur"}</h2>
                    <p>Les personnages, y compris ceux éliminés, restent dans le registre Créatif.</p>
                  </section>
                )}
                <div className="creative-live-columns">
                  <section className="creative-live-roster">
                    <div className="section-heading"><div><span className="eyebrow">ÉTAT DE L'ARÈNE</span><h2>Les tributs</h2></div></div>
                    {game.creativeSimulation.participantTributes.map((tribute) => {
                      const status = game.creativeSimulation?.roster.find((entry) => entry.tributeId === tribute.id);
                      return <article className={status?.alive ? "creative-live-tribute" : "creative-live-tribute is-eliminated"} key={tribute.id}>
                        <span className="creative-live-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : "♙"}</span>
                        <span><strong>{tribute.name}</strong><small>District {String(tribute.district).padStart(2, "0")} · {tribute.age} ans</small></span>
                        <b>{status?.alive ? "VIVANT" : "ÉLIMINÉ"}</b>
                      </article>;
                    })}
                  </section>
                  <section className="creative-live-timeline">
                    <div className="section-heading"><div><span className="eyebrow">CHRONOLOGIE</span><h2>Les événements</h2></div><span>{game.creativeSimulation.events.length}</span></div>
                    {[...game.creativeSimulation.events].reverse().map((entry) => (
                      <article className={"creative-live-event event-" + entry.outcome} key={entry.id}>
                        <small>JOUR {entry.day} · {getPhaseLabel(entry.phase)} · {entry.outcome === "elimination" ? "ÉLIMINATION" : entry.outcome.toUpperCase()}</small>
                        <strong>{entry.title}</strong><p>{entry.text}</p>
                      </article>
                    ))}
                  </section>
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === "memorial" && (
          <section className="content memorial-station">
            <header className="memorial-station-heading">
              <div><h1>Commémoration.</h1></div>
              <span className="memorial-station-total"><strong>{String(memorialRecords.length).padStart(2, "0")}</strong><small>HISTOIRE(S)</small></span>
            </header>
            <nav className="memorial-district-selector" aria-label="Filtrer les commémorations par district">
              {DISTRICT_PROFILES.map((profile) => {
                const count = memorialRecords.filter((entry) => entry.district === profile.district).length;
                return <button key={profile.district} type="button" className={selectedMemorialDistrict === profile.district ? "is-active" : ""}
                  aria-pressed={selectedMemorialDistrict === profile.district} onClick={() => { setSelectedMemorialDistrict(profile.district); setSelectedMemorialId(null); }}>
                  <strong>{String(profile.district).padStart(2, "0")}</strong>
                </button>;
              })}
            </nav>
            {selectedMemorial ? (
              <article className="memorial-record-page">
                <button className="memorial-back" type="button" onClick={() => setSelectedMemorialId(null)}>← RETOUR</button>
                <div className="memorial-record-layout">
                  <div className="memorial-record-portrait">{selectedMemorial.tribute.portrait ? <img src={selectedMemorial.tribute.portrait} alt={"Portrait de " + selectedMemorial.tribute.name} /> : <span aria-hidden="true">♙</span>}</div>
                  <div className="memorial-record-copy">
                    <span className="eyebrow">DISTRICT {String(selectedMemorial.district).padStart(2, "0")}</span>
                    <h2>{selectedMemorial.tribute.name}</h2>
                    <p className="memorial-record-meta">{selectedMemorial.tribute.age} ANS · JOUR {selectedMemorial.day} · {getPhaseLabel(selectedMemorial.phase).toUpperCase()}</p>
                    <div className="memorial-record-circumstance"><strong>{selectedMemorial.eventTitle}</strong><p>{selectedMemorial.eventText}</p></div>
                    <div className="district-tribute-traits">{selectedMemorial.tribute.traits.map((trait) => <span key={trait}>{trait}</span>)}</div>
                    <div className="district-tribute-biography-text">{(selectedMemorial.tribute.biography ?? []).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
                    <div className="district-tribute-stats">{STAT_DEFINITIONS.map((stat) => <div key={stat.key}><span>{stat.label}</span><strong>{selectedMemorial.tribute.stats[stat.key]}<small>/10</small></strong></div>)}</div>
                  </div>
                </div>
              </article>
            ) : memorialForDistrict.length > 0 ? (
              <div className="memorial-gallery">
                <header><h2>District {String(selectedMemorialDistrict).padStart(2, "0")}</h2></header>
                <div className="memorial-gallery-grid">{memorialForDistrict.map((record) => (
                  <button className="memorial-gallery-card" key={record.id} type="button" onClick={() => setSelectedMemorialId(record.id)}>
                    <span className="memorial-gallery-portrait">{record.tribute.portrait ? <img src={record.tribute.portrait} alt="" /> : "♙"}</span>
                    <strong>{record.tribute.name}</strong><small>{record.origin === "multijoueur" ? "MULTI" : "SOLO"} · JOUR {record.day} · {record.tribute.age} ANS</small>
                  </button>
                ))}</div>
              </div>
            ) : (
              <div className="memorial-empty"><span aria-hidden="true">✦</span><strong>Aucune commémoration.</strong></div>
            )}
          </section>
        )}

        {activeTab === "settings" && (
          <div className="content capitol-regie-studio">
            <div className="page-heading"><h1>Paramètres</h1></div>

            <section className="regie-console-hero" aria-label="État de la régie">
              <div className="regie-console-title"><strong>RÉGLAGES</strong></div>
              <div className="regie-instruments">
                <div className="regie-instrument"><span>TRIBUTS PRÉVUS</span><strong>{String(game.settings.tributeLimit).padStart(2, "0")}</strong><i style={{ "--meter-value": Math.min(100, game.settings.tributeLimit / 48 * 100) + "%" } as CSSProperties} /></div>
                <div className="regie-instrument"><span>SECTEURS</span><strong>12</strong><i style={{ "--meter-value": "100%" } as CSSProperties} /></div>
                <div className="regie-instrument"><span>INTERVALLE</span><strong>{game.settings.eventIntervalSeconds}<small>SEC</small></strong><i style={{ "--meter-value": Math.max(8, Math.min(60, game.settings.eventIntervalSeconds)) / 60 * 100 + "%" } as CSSProperties} /></div>
                <div className="regie-instrument regie-instrument-status"><span>ÉTAT DU SYSTÈME</span><strong><i /> PRÊTE</strong><small>MODULE PRINCIPAL 01</small></div>
              </div>
            </section>

            <section className="regie-control-board">
              {gameMode === "multijoueur" ? (
                <div className="settings-row">
                  <div><strong>Nombre de tributs</strong></div>
                  <select className="filter-select setting-select" value={game.settings.tributeLimit} onChange={(event) => configureRoster(Number(event.target.value))}>
                    {Array.from({ length: 47 }, (_, index) => <option value={index + 2} key={index}>{index + 2} tributs</option>)}
                  </select>
                </div>
              ) : null}
              <div className="settings-row">
                <div><strong>Narration automatique</strong></div>
                <label className="switch"><input type="checkbox" checked={game.settings.automaticProgression} onChange={(event) => updateSetting("automaticProgression", event.target.checked)} /><span /></label>
              </div>
              <div className="settings-row">
                <div><strong>Intervalle entre les événements</strong></div>
                <select className="filter-select setting-select" value={game.settings.eventIntervalSeconds} onChange={(event) => updateSetting("eventIntervalSeconds", Number(event.target.value))}>
                  {[8, 10, 12, 15, 20, 30, 45, 60].map((seconds) => <option value={seconds} key={seconds}>{seconds} secondes</option>)}
                </select>
              </div>
              <div className="settings-row">
                <div><strong>Météo</strong></div>
                <label className="switch"><input type="checkbox" checked={game.settings.weather} onChange={(event) => updateSetting("weather", event.target.checked)} /><span /></label>
              </div>
              <div className="settings-row">
                <div><strong>Sauvegarde locale</strong></div>
                <label className="switch"><input type="checkbox" checked={game.settings.autoSave} onChange={(event) => updateSetting("autoSave", event.target.checked)} /><span /></label>
              </div>
            </section>

            <section className="regie-picture-board">
              <div className="section-heading">
                <div><h2>Apparence</h2></div>
                <button className="text-button" type="button" onClick={resetAppearance}>Réinitialiser</button>
              </div>

              <div className="appearance-block">
                 
                <div className="theme-choices">
                  <button type="button" className={siteTheme === "capitole" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("capitole")}>
                    <span className="theme-preview theme-preview-capitole"><i /><i /><i /></span>
                    <b>Capitol TV</b>
                  </button>
                  <button type="button" className={siteTheme === "district" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("district")}>
                    <span className="theme-preview theme-preview-district"><i /><i /><i /></span>
                    <b>District 12</b>
                  </button>
                  <button type="button" className={siteTheme === "arena" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("arena")}>
                    <span className="theme-preview theme-preview-arena"><i /><i /><i /></span>
                    <b>Arène botanique</b>
                  </button>
                </div>
              </div>

              <div className="appearance-form">
                <div className="appearance-field appearance-field--fixed-identity">
                  <span>Identité de l’écran de verrouillage</span>
                  <strong>L’EXPIATION</strong>
                </div>
                <label className="appearance-field color-field">
                  <span>Accent</span>
                  <input type="color" value={accentColor} onChange={(event) => setAccentColor(event.target.value)} />
                </label>
              </div>

              <div className="appearance-row">
                <div><strong>Vidéo d’ouverture</strong></div>
                <label className="switch"><input type="checkbox" checked={introEnabled} onChange={(event) => setIntroEnabled(event.target.checked)} /><span /></label>
              </div>
            </section>

          </div>
        )}

        
      {draft && (
        <div className={gameMode === "solo" ? "content solo-tribute-editor-page" : "modal-backdrop panem-terminal-editor-overlay"}
          onMouseDown={gameMode === "solo" ? undefined : (event) => { if (event.target === event.currentTarget) setDraft(null); }}>
          <section className={gameMode === "solo" ? "editor-modal editor-modal-page" : "editor-modal"}
            data-district={draft.district}
            style={{ "--district-accent": getDistrictProfile(draft.district).accent, "--district-deep": getDistrictProfile(draft.district).deep } as CSSProperties}
            role={gameMode === "solo" ? "region" : "dialog"} aria-modal={gameMode === "solo" ? undefined : true} aria-labelledby="editor-title">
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
      </PanemTerminalShell>

      <audio ref={cannonAudio} src="/audio/canon/The_Hunger_Games_Canon.mp3" preload="auto" />

    </>
  );
}
