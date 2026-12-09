"use client";

import { ChangeEvent, CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { compressPortrait } from "@/lib/image";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_PROFILES, getDistrictProfile } from "@/lib/districts";
import { chooseIntroVideo } from "@/lib/intro";
import { SPONSOR_GIFTS, claimLegacySponsorReserve, getAvailableSponsorGifts, getDailySponsorFunding, getEligibleSponsorTributes, getMentorDistrictLivingCount, getSponsorDistrictFund, getSponsorGift, getSponsorGiftPrice, getTransferRecipientDistricts, isMentorDistrictEliminated, sendSponsorGift, transferSponsorCredits } from "@/lib/sponsorship";
import {
  createId,
  createInitialGame,
  DISTRICT_COUNT,
  emptyTribute,
  GameState,
  parseGame,
  RelationType,
  registerPlayerTribute,
  STAT_DEFINITIONS,
  StatKey,
  Tribute,
  STORAGE_KEY,
  GameMode,
  getGameStorageKey
} from "@/lib/model";
import { advanceSimulation, getPhaseLabel, startSimulation } from "@/lib/narrative";
import MultiplayerPanel from "@/components/MultiplayerPanel";
import type { MultiplayerSession, SponsorRequest } from "@/components/MultiplayerPanel";

type Tab = "dashboard" | "foundation" | "districts" | "tributes" | "simulation" | "multiplayer" | "settings";

const RELATION_LABELS: Record<RelationType, string> = {
  alliance: "Alliance",
  amitie: "Amitie",
  rivalite: "Rivalite",
  famille: "Famille"
};

export default function Home() {
  const [game, setGame] = useState<GameState>(() => createInitialGame());
  const [ready, setReady] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [selectedDistrict, setSelectedDistrict] = useState(12);
  const [biomeAtlasOpen, setBiomeAtlasOpen] = useState(false);
  const [interfaceSoundEnabled, setInterfaceSoundEnabled] = useState(false);
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>("solo");
  const [draft, setDraft] = useState<Tribute | null>(null);
  const [traitInput, setTraitInput] = useState("");
  const [relationshipTarget, setRelationshipTarget] = useState("");
  const [relationshipType, setRelationshipType] = useState<RelationType>("alliance");
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [siteTheme, setSiteTheme] = useState<"capitole" | "district" | "arena">("capitole");
  const [accentColor, setAccentColor] = useState("#d5a35e");
  const [brandTitle, setBrandTitle] = useState("L'EXPIATION");
  const [brandSubtitle, setBrandSubtitle] = useState("MULTIJOUEUR");
  const [introEnabled, setIntroEnabled] = useState(true);
  const [appearanceReady, setAppearanceReady] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const [introPhase, setIntroPhase] = useState<"blackout" | "broadcast" | "tuning" | "title">("blackout");
  const [introPlaybackStarted, setIntroPlaybackStarted] = useState(false);
  const [introMuted, setIntroMuted] = useState(true);
  const [autoPaused, setAutoPaused] = useState(false);
  const [cannonSoundEnabled, setCannonSoundEnabled] = useState(false);
  const [introVideoUnavailable, setIntroVideoUnavailable] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string | null>(null);
  const [selectedSponsorGiftId, setSelectedSponsorGiftId] = useState("water_bottle");
  const [mentorDistrict, setMentorDistrict] = useState<number | null>(null);
  const [multiplayerSession, setMultiplayerSession] = useState<MultiplayerSession | null>(null);
  const [playerTribute, setPlayerTribute] = useState<Tribute | null>(null);
  const gameRef = useRef(game);
  const interfaceAudioContext = useRef<AudioContext | null>(null);
  const sponsorQueue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => { gameRef.current = game; }, [game]);
  const [transferTargetDistrict, setTransferTargetDistrict] = useState("");
  const [transferCredits, setTransferCredits] = useState("250");
  const introVideo = useRef<HTMLVideoElement | null>(null);
  const crtTitleLayoutRef = useRef<HTMLDivElement | null>(null);
  const crtTitleFirstIRef = useRef<HTMLSpanElement | null>(null);
  const crtTitleHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const crtTitleFooterRef = useRef<HTMLDivElement | null>(null);
  const [crtEntryAnchor, setCrtEntryAnchor] = useState<{ left: number; top: number } | null>(null);
  const introTitle = brandTitle || "L'EXPIATION";
  const firstITitleIndex = Math.max(0, (() => {
    const index = introTitle.toUpperCase().indexOf("I");
    return index >= 0 ? index : introTitle.length - 1;
  })());
  const crtEntryButtonStyle = crtEntryAnchor
    ? ({
        "--crt-entry-anchor-left": `${crtEntryAnchor.left}px`,
        "--crt-entry-anchor-top": `${crtEntryAnchor.top}px`
      } as CSSProperties)
    : undefined;
  const cannonAudio = useRef<HTMLAudioElement | null>(null);
  const portraitInput = useRef<HTMLInputElement | null>(null);
  const importInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setGame(parseGame(JSON.parse(stored)));

      const savedAppearance = window.localStorage.getItem("hunger-games-appearance:v1");
      if (savedAppearance) {
        const appearance = JSON.parse(savedAppearance) as {
          theme?: "capitole" | "district" | "arena";
          accentColor?: string;
          brandTitle?: string;
          brandSubtitle?: string;
          introEnabled?: boolean;
        };
        if (appearance.theme === "capitole" || appearance.theme === "district" || appearance.theme === "arena") setSiteTheme(appearance.theme);
        if (typeof appearance.accentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(appearance.accentColor)) setAccentColor(appearance.accentColor);
        if (typeof appearance.brandTitle === "string") {
          const savedTitle = appearance.brandTitle.slice(0, 32);
          setBrandTitle(savedTitle === "HUNGER GAMES" ? "L'EXPIATION" : savedTitle);
        }
        if (typeof appearance.brandSubtitle === "string") {
          const savedSubtitle = appearance.brandSubtitle.slice(0, 32);
          setBrandSubtitle(savedSubtitle === "MULTIPLAYER" ? "MULTIJOUEUR" : savedSubtitle);
        }
        if (typeof appearance.introEnabled === "boolean") {
          setIntroEnabled(appearance.introEnabled);
          setIntroVisible(appearance.introEnabled);
        }
      }
    } catch {
      setNotice("Une sauvegarde locale n'a pas pu etre lue. Les valeurs par defaut sont chargees.");
    }
    setReady(true);
    setAppearanceReady(true);
  }, []);

  useEffect(() => {
    setIntroVideoSrc(chooseIntroVideo());
  }, []);

  useEffect(() => {
    if (introPhase !== "title") {
      setCrtEntryAnchor(null);
      return;
    }

    const layout = crtTitleLayoutRef.current;
    const letter = crtTitleFirstIRef.current;
    const heading = crtTitleHeadingRef.current;
    const footer = crtTitleFooterRef.current;
    if (!layout || !letter || !heading || !footer) return;

    let animationFrame = 0;
    const measureAnchor = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        const layoutRect = layout.getBoundingClientRect();
        const letterRect = letter.getBoundingClientRect();
        const headingRect = heading.getBoundingClientRect();
        const footerRect = footer.getBoundingClientRect();

        // Horizontalement : axe du premier « I ».
        // Verticalement : milieu exact de l'espace entre le bas du titre et le haut du bandeau Panem.
        setCrtEntryAnchor({
          left: letterRect.left + letterRect.width / 2 - layoutRect.left,
          top: (headingRect.bottom + footerRect.top) / 2 - layoutRect.top
        });
      });
    };

    measureAnchor();
    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(measureAnchor)
      : null;
    observer?.observe(layout);
    observer?.observe(letter);
    observer?.observe(heading);
    observer?.observe(footer);
    layout.addEventListener("animationend", measureAnchor);
    window.addEventListener("resize", measureAnchor, { passive: true });
    window.visualViewport?.addEventListener("resize", measureAnchor);

    return () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      observer?.disconnect();
      layout.removeEventListener("animationend", measureAnchor);
      window.removeEventListener("resize", measureAnchor);
      window.visualViewport?.removeEventListener("resize", measureAnchor);
    };
  }, [introPhase, brandTitle]);

  useEffect(() => {
    if (!appearanceReady || !introEnabled || !introVisible) return;

    if (introPhase === "blackout") {
      const timeout = window.setTimeout(() => setIntroPhase("broadcast"), 3000);
      return () => window.clearTimeout(timeout);
    }

    if (introPhase === "tuning") {
      const timeout = window.setTimeout(() => setIntroPhase("title"), 3000);
      return () => window.clearTimeout(timeout);
    }
  }, [appearanceReady, introEnabled, introVisible, introPhase]);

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
    try {
      const stored = window.localStorage.getItem("hunger-games-mentor-district:" + game.simulation.id);
      const district = stored ? Number(stored) : NaN;
      const represented = new Set(game.simulation.roster.map((entry) => game.tributes.find((tribute) => tribute.id === entry.tributeId)?.district));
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
      if (game.settings.autoSave) window.localStorage.setItem(storageKey, JSON.stringify(game));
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
        brandTitle: brandTitle.slice(0, 32),
        brandSubtitle: brandSubtitle.slice(0, 32),
        introEnabled
      }));
    } catch {
      setNotice("Impossible de sauvegarder les preferences d'apparence sur cet appareil.");
    }
  }, [appearanceReady, siteTheme, accentColor, brandTitle, brandSubtitle, introEnabled]);

  const appearanceStyle = { "--user-accent": accentColor } as CSSProperties;

  function switchGameMode(nextMode: GameMode) {
    if (nextMode === "solo") {
      const mustRestoreSolo = gameMode !== "solo" || Boolean(multiplayerSession);
      if (mustRestoreSolo) {
        try {
          const savedSoloGame = window.localStorage.getItem(STORAGE_KEY);
          const soloGame = savedSoloGame ? parseGame(JSON.parse(savedSoloGame)) : createInitialGame();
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
      // En restant déjà en solo, on garde aussi les changements non sauvegardés si l'auto-save est désactivée.
      setGameMode("solo");
      setActiveTab("dashboard");
      return;
    }

    setDraft(null);
    setGameMode("multijoueur");
    setActiveTab("multiplayer");
  }

  function handleMultiplayerSessionChange(nextSession: MultiplayerSession | null) {
    setMultiplayerSession(nextSession);
    if (nextSession) {
      setGameMode("multijoueur");
      setActiveTab("multiplayer");
    }
  }

  function resetAppearance() {
    setSiteTheme("capitole");
    setAccentColor("#d5a35e");
    setBrandTitle("L'EXPIATION");
    setBrandSubtitle("MULTIJOUEUR");
    setIntroEnabled(true);
    setIntroVisible(true);
    setNotice("L'apparence du site a ete restauree.");
  }

  const selectedTributes = game.tributes.filter((tribute) => tribute.selectedForGame);
  const selectedCount = selectedTributes.length;
  const namedCount = selectedTributes.filter((tribute) => tribute.name.trim().length > 0).length;
  const slotsToFill = Math.max(0, game.settings.tributeLimit - namedCount);
  const reserveCount = game.tributes.length - selectedCount;
  const simulation = game.simulation;
  const livingIds = new Set(simulation?.roster.filter((entry) => entry.alive).map((entry) => entry.tributeId) ?? []);
  const livingTributes = simulation ? game.tributes.filter((tribute) => livingIds.has(tribute.id)) : [];
  const winnerTribute = simulation?.winnerTributeId ? game.tributes.find((tribute) => tribute.id === simulation.winnerTributeId) : undefined;
  const canLaunchSimulation = selectedCount === game.settings.tributeLimit && namedCount === game.settings.tributeLimit;
  const mentorDistrictChoices = simulation
    ? [...new Set(simulation.roster.map((entry) => game.tributes.find((tribute) => tribute.id === entry.tributeId)?.district)
      .filter((district): district is number => typeof district === "number" && Number.isInteger(district)))].sort((a, b) => a - b)
    : [];
  const mentorFund = simulation && mentorDistrict !== null ? getSponsorDistrictFund(simulation, mentorDistrict) : undefined;
  const mentorLivingCount = simulation && mentorDistrict !== null ? getMentorDistrictLivingCount(simulation, game.tributes, mentorDistrict) : 0;
  const mentorDistrictDead = simulation && mentorDistrict !== null ? isMentorDistrictEliminated(simulation, game.tributes, mentorDistrict) : false;
  const mentorEligibleTributes = simulation && mentorDistrict !== null ? getEligibleSponsorTributes(simulation, game.tributes, mentorDistrict) : [];
  const availableSponsorGifts = simulation && mentorDistrict !== null ? getAvailableSponsorGifts(simulation, mentorDistrict) : [];
  const selectedSponsorGift = availableSponsorGifts.find((gift) => gift.id === selectedSponsorGiftId) ?? availableSponsorGifts[0];
  const currentSponsorGiftPrice = simulation && selectedSponsorGift ? getSponsorGiftPrice(selectedSponsorGift.id, simulation.day) : 0;
  const nextSponsorFunding = simulation && mentorDistrict !== null ? getDailySponsorFunding(simulation, game.tributes, mentorDistrict) : 0;
  const transferRecipientDistricts = simulation && mentorDistrict !== null ? getTransferRecipientDistricts(simulation, game.tributes, mentorDistrict) : [];
  const selectedTransferDistrict = Number(transferTargetDistrict) || transferRecipientDistricts[0] || 0;
  const selectedDistrictProfile = getDistrictProfile(selectedDistrict);
  const selectedDistrictTributes = game.tributes.filter((tribute) => tribute.district === selectedDistrict);
  const selectedDistrictParticipants = selectedDistrictTributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim());
  const selectedDistrictReserves = selectedDistrictTributes.filter((tribute) => !tribute.selectedForGame);

  const visibleTributes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    const source = gameMode === "multijoueur"
      ? multiplayerSession?.role === "joueur" ? (playerTribute ? [playerTribute] : []) : multiplayerSession ? game.tributes : []
      : game.tributes;
    return source.filter((tribute) => {
      const matchesName = !query || tribute.name.toLocaleLowerCase("fr").includes(query);
      const matchesDistrict = districtFilter === "all" || String(tribute.district) === districtFilter;
      return matchesName && matchesDistrict;
    });
  }, [game.tributes, gameMode, multiplayerSession, playerTribute, search, districtFilter]);

  function openEditor(tribute: Tribute) {
    if (multiplayerSession?.role === "joueur" && playerTribute?.id !== tribute.id) {
      setNotice("Tu peux uniquement modifier le personnage que tu as inscrit avec ce compte.");
      return;
    }
    if (multiplayerSession?.role === "joueur" && game.simulation) {
      setNotice("Les inscriptions sont fermées : les Jeux ont déjà commencé.");
      return;
    }
    if (game.simulation?.status === "running") {
      setNotice("La simulation est en cours. Termine ou réinitialise les Jeux avant de modifier les tributs.");
      return;
    }
    setDraft(JSON.parse(JSON.stringify(tribute)) as Tribute);
    setTraitInput("");
    setRelationshipTarget("");
    setRelationshipType("alliance");
    setFormError("");
  }

  function addTribute() {
    if (multiplayerSession?.role === "joueur") {
      if (game.simulation) {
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
    if (selected && !draft.selectedForGame && selectedCount >= game.settings.tributeLimit) {
      setFormError("Le nombre de participants prévu est déjà atteint. Augmente la limite ou retire un autre tribut.");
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
    const isPlayer = multiplayerSession?.role === "joueur";
    const saved = { ...draft, name: draft.name.trim(), selectedForGame: isPlayer ? true : draft.selectedForGame };
    if (isPlayer) {
      if (game.simulation) {
        setFormError("Les inscriptions sont fermées : les Jeux ont déjà commencé.");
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
        setNotice("Ton personnage complet a été enregistré et transmis à l'organisateur.");
      } catch (error) {
        setFormError(error instanceof Error ? error.message : "Impossible d'enregistrer ton personnage dans la partie.");
      }
      return;
    }
    setGame((current) => {
      const exists = current.tributes.some((tribute) => tribute.id === saved.id);
      return {
        ...current,
        tributes: exists
          ? current.tributes.map((tribute) => tribute.id === saved.id ? saved : tribute)
          : [...current.tributes, saved]
      };
    });
    setDraft(null);
    setNotice("Fiche de tribut enregistree sur cet appareil.");
  }

  function deleteDraft() {
    if (!draft) return;
    const exists = game.tributes.some((tribute) => tribute.id === draft.id);
    if (!exists) {
      setDraft(null);
      return;
    }
    if (!window.confirm("Supprimer definitivement cette fiche de tribut ?")) return;
    setGame((current) => ({
      ...current,
      tributes: current.tributes
        .filter((tribute) => tribute.id !== draft.id)
        .map((tribute) => ({
          ...tribute,
          relations: tribute.relations.filter((relation) => relation.targetId !== draft.id)
        }))
    }));
    setDraft(null);
    setNotice("Tribut supprime.");
  }

  function duplicateDraft() {
    if (!draft) return;
    if (game.tributes.length >= 48) {
      setFormError("La réserve ne peut pas dépasser 48 personnages.");
      return;
    }
    const copy: Tribute = {
      ...draft,
      id: createId(),
      name: (draft.name || "Tribut") + " (copie)",
      selectedForGame: selectedCount < game.settings.tributeLimit,
      relations: []
    };
    setGame((current) => ({ ...current, tributes: [...current.tributes, copy] }));
    setDraft(copy);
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

  async function handlePortrait(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !draft) return;
    try {
      const portrait = await compressPortrait(file);
      updateDraftField("portrait", portrait);
      setFormError("");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Impossible de charger ce portrait.");
    } finally {
      event.target.value = "";
    }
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
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { game?: unknown; tributes?: unknown };
        const candidate = parsed.game ?? parsed;
        if (!candidate || typeof candidate !== "object" || !Array.isArray((candidate as { tributes?: unknown }).tributes)) {
          throw new Error("Format invalide : la liste des tributs est absente.");
        }
        const imported = parseGame(candidate);
        if (!window.confirm("Remplacer les tributs actuellement enregistres par ceux du fichier ?")) return;
        setGame(imported);
        setNotice("Import termine. Verifie les fiches avant de lancer une partie.");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Ce fichier JSON ne peut pas etre importe.");
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  }

  function startChannelChange() {
    if (introPhase !== "broadcast") return;
    introVideo.current?.pause();
    setIntroPhase("tuning");
  }

  function closeIntro() {
    if (introLeaving) return;
    if (introVideo.current) introVideo.current.pause();
    setIntroLeaving(true);
    window.setTimeout(() => {
      setIntroVisible(false);
      setIntroLeaving(false);
    }, 480);
  }


  function toggleIntroSound() {
    const video = introVideo.current;
    const nextMuted = !introMuted;
    setIntroMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted) void video.play().catch(() => setNotice("Appuie sur le bouton de lecture de la video pour activer le son."));
    }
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

  function launchSimulation() {
    if (multiplayerSession && multiplayerSession.role !== "organisateur") {
      setNotice("Seul l'organisateur peut lancer les Jeux.");
      return;
    }
    try {
      const participants = game.tributes.filter((tribute) => tribute.selectedForGame);
      if (participants.length !== game.settings.tributeLimit) throw new Error(`Sélectionne exactement ${game.settings.tributeLimit} tributs pour cette partie.`);
      if (participants.some((tribute) => !tribute.name.trim())) throw new Error("Chaque participant sélectionné doit avoir un nom.");
      const nextSimulation = startSimulation(participants, new Date(), Math.random, game.settings.weather);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      setAutoPaused(false);
      setActiveTab("simulation");
      setNotice(`Les Jeux commencent. La narration avance automatiquement toutes les ${game.settings.eventIntervalSeconds} secondes ; tu peux la mettre en pause ou passer un événement.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de lancer la simulation.");
    }
  }

  async function toggleCannonSound() {
    const audio = cannonAudio.current;
    if (!audio) return;

    if (cannonSoundEnabled) {
      audio.pause();
      audio.currentTime = 0;
      setCannonSoundEnabled(false);
      setNotice("Le son du canon est désactivé.");
      return;
    }

    try {
      // Déverrouille la lecture audio à partir d'une action explicite de l'utilisateur.
      audio.muted = true;
      audio.volume = 0;
      audio.currentTime = 0;
      await audio.play();
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      audio.volume = 1;
      setCannonSoundEnabled(true);
      setNotice("Le canon est activé. Il retentira à chaque élimination.");
    } catch {
      audio.muted = false;
      audio.volume = 1;
      setCannonSoundEnabled(false);
      setNotice("Impossible de charger le canon. Vérifie que le fichier The_Hunger_Games_Canon.mp3 est bien présent dans public/audio/canon/.");
    }
  }

  function playCannonSound() {
    if (!cannonSoundEnabled) return;
    const audio = cannonAudio.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = 1;
    void audio.play().catch(() => {
      setCannonSoundEnabled(false);
      setNotice("Le navigateur a bloqué le son du canon. Réactive-le avec le bouton prévu.");
    });
  }

  function playParachuteSound() {
    try {
      const context = new window.AudioContext();
      void context.resume();
      const notes = [1174.66, 1567.98, 1975.53];
      notes.forEach((frequency, index) => {
        const start = context.currentTime + index * 0.16;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.48);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.5);
      });
      window.setTimeout(() => { void context.close(); }, 1200);
    } catch {
      setNotice("Le colis est livré. Le navigateur n'a pas autorisé le son du parachute.");
    }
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
    if (mentorDistrict === null || !selectedSponsorGift) {
      setNotice("Choisis d'abord ton district de mentor et un cadeau finançable.");
      return;
    }
    const target = game.tributes.find((tribute) => tribute.id === tributeId);
    if (!target) {
      setNotice("Ce tribut n'existe plus dans la partie.");
      return;
    }
    try {
      if (multiplayerSession?.role === "joueur") {
        const { error } = await multiplayerSession.client.rpc("request_hg_sponsor_action", {
          p_room_id: multiplayerSession.roomId, p_action: "cadeau",
          p_payload: { tribute_id: tributeId, gift_id: selectedSponsorGift.id }
        });
        if (error) throw error;
        setNotice("Demande de parachute transmise à l'organisateur. Livraison après validation des fonds.");
        return;
      }
      if (multiplayerSession?.role === "spectateur") throw new Error("Les spectateurs ne peuvent pas envoyer de sponsors.");
      const nextSimulation = sendSponsorGift(simulation, target, selectedSponsorGift.id, mentorDistrict, game.tributes);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      playParachuteSound();
      setNotice("Parachute argenté envoyé à " + target.name + " : " + selectedSponsorGift.name + ".");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le colis n'a pas pu être envoyé.");
    }
  }

  async function transferMentorCredits() {
    if (!simulation || mentorDistrict === null || !mentorDistrictDead) return;
    const amount = Number(transferCredits);
    try {
      if (multiplayerSession?.role === "joueur") {
        const { error } = await multiplayerSession.client.rpc("request_hg_sponsor_action", {
          p_room_id: multiplayerSession.roomId, p_action: "transfert",
          p_payload: { to_district: selectedTransferDistrict, amount }
        });
        if (error) throw error;
        setNotice("Demande de transfert transmise à l'organisateur.");
        return;
      }
      if (multiplayerSession?.role === "spectateur") throw new Error("Les spectateurs ne peuvent pas transférer de crédits.");
      const nextSimulation = transferSponsorCredits(simulation, game.tributes, mentorDistrict, selectedTransferDistrict, amount);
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
      const wasAlreadyRegistered = current.tributes.some((entry) => entry.id === tribute.id);
      const next = registerPlayerTribute(current, tribute);
      gameRef.current = next;
      setGame(next);
      setNotice(wasAlreadyRegistered
        ? "Le personnage modifié par son joueur a été synchronisé."
        : "Le personnage du joueur est inscrit dans les participants de l'arène.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible d'ajouter ce personnage au roster.");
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
        nextSimulation = sendSponsorGift(current.simulation, target, giftId, request.district, current.tributes);
        result = "Parachute envoyé à " + target.name + ".";
      } else {
        const toDistrict = Number(request.payload.to_district);
        const amount = Number(request.payload.amount);
        nextSimulation = transferSponsorCredits(current.simulation, current.tributes, request.district, toDistrict, amount);
        result = amount.toLocaleString("fr-FR") + " crédits transférés au District " + toDistrict + ".";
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

  function advanceGame() {
    if (multiplayerSession && multiplayerSession.role !== "organisateur") return;
    if (!game.simulation || game.simulation.status !== "running") return;
    const previousEventCount = game.simulation.events.length;
    const nextSimulation = advanceSimulation(game.simulation, game.tributes);
    setGame((current) => ({ ...current, simulation: nextSimulation }));
    const newestEvent = nextSimulation.events.length > previousEventCount
      ? nextSimulation.events[nextSimulation.events.length - 1]
      : undefined;
    if (newestEvent?.outcome === "elimination" && newestEvent.eliminatedTributeId) playCannonSound();
    if (nextSimulation.status === "finished") {
      const champion = game.tributes.find((tribute) => tribute.id === nextSimulation.winnerTributeId);
      setNotice(champion ? champion.name + " remporte les Jeux." : "Les Jeux sont terminés.");
    }
  }

  function resetSimulation() {
    if (!game.simulation) return;
    if (!window.confirm("Réinitialiser cette simulation ? Son historique local sera effacé.")) return;
    setGame((current) => ({ ...current, simulation: null }));
    setAutoPaused(false);
    setNotice("La simulation a été réinitialisée. Les fiches de tributs sont conservées.");
  }

  useEffect(() => {
    if (!ready || (multiplayerSession && multiplayerSession.role !== "organisateur") || !game.settings.automaticProgression || autoPaused || !game.simulation || game.simulation.status !== "running") return;
    const timer = window.setTimeout(advanceGame, game.settings.eventIntervalSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [ready, multiplayerSession, game.settings.automaticProgression, game.settings.eventIntervalSeconds, autoPaused, game.simulation, game.tributes]);

  useEffect(() => {
    if (!interfaceSoundEnabled) return;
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
      gain.gain.exponentialRampToValueAtTime(0.018, context.currentTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.065);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.07);
    };
    document.addEventListener("click", playSignal, true);
    return () => document.removeEventListener("click", playSignal, true);
  }, [interfaceSoundEnabled]);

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
              setActiveTab(gameMode === "multijoueur" ? "multiplayer" : "dashboard");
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

  const isPlayer = multiplayerSession?.role === "joueur";
  const editorIsExisting = draft ? (isPlayer ? playerTribute?.id === draft.id : game.tributes.some((tribute) => tribute.id === draft.id)) : false;

  return (
    <main className={activeTab === "dashboard" && gameMode === "solo" ? "app-shell is-capitol-lobby" : "app-shell"} data-theme={siteTheme} data-scene={activeTab} data-game-mode={gameMode} style={appearanceStyle}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <img src="/icons/panem-192.png" alt="Emblème de Panem" />
          </div>
          <div>
            <strong>{brandTitle || "L'EXPIATION"}</strong>
            <span>{brandSubtitle || "MULTIJOUEUR"}</span>
          </div>
        </div>

        <div className="season-label">RÉGIE NATIONALE · 50e ÉDITION</div>
        <nav className="main-nav" aria-label="Navigation principale">
          <button className={gameMode === "solo" && activeTab === "dashboard" ? "nav-item active" : "nav-item"} onClick={() => switchGameMode("solo")}>
            <span className="nav-icon">♙</span> Édition privée
          </button>
          <button className={activeTab === "foundation" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("foundation")}>
            <span className="nav-icon">▦</span> Archives nationales
          </button>
          <button className={activeTab === "districts" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("districts")}>
            <span className="nav-icon">◈</span> Districts de Panem
            <span className="nav-count">12</span>
          </button>
          <button className={activeTab === "tributes" ? "nav-item active" : "nav-item"} disabled={(gameMode === "multijoueur" && !multiplayerSession) || (!!multiplayerSession && multiplayerSession.role === "spectateur")} onClick={() => setActiveTab("tributes")}>
            <span className="nav-icon">♙</span> {multiplayerSession?.role === "joueur" ? "Mon personnage" : "Registre des tributs"}
            <span className="nav-count">{gameMode === "multijoueur" && !multiplayerSession ? 0 : multiplayerSession?.role === "joueur" ? (playerTribute ? 1 : 0) : game.tributes.length}</span>
          </button>
          <button className={activeTab === "simulation" ? "nav-item active" : "nav-item"} disabled={gameMode === "multijoueur" && !multiplayerSession} onClick={() => setActiveTab("simulation")}>
            <span className="nav-icon">✦</span> L’arène
            {(gameMode === "solo" || multiplayerSession) && simulation && <span className="nav-count">{livingTributes.length}</span>}
          </button>
          <button className={gameMode === "multijoueur" && activeTab === "multiplayer" ? "nav-item active" : "nav-item"} onClick={() => switchGameMode("multijoueur")}>
            <span className="nav-icon">◎</span> Réseau national
            {multiplayerSession && <span className="nav-count">{multiplayerSession.code}</span>}
          </button>
          <button className={activeTab === "settings" ? "nav-item active" : "nav-item"} disabled={(gameMode === "multijoueur" && !multiplayerSession) || (!!multiplayerSession && multiplayerSession.role !== "organisateur")} onClick={() => setActiveTab("settings")}>
            <span className="nav-icon">⚙</span> Régie
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sync-indicator"><span className="status-dot" /> {gameMode === "solo" ? "Sauvegarde solo" : multiplayerSession ? "Partie synchronisée" : "Mode multijoueur · prêt"}</div>
          <p>{gameMode === "solo" ? "Personnages et sauvegarde réservés à ta partie solo." : multiplayerSession ? "Code " + multiplayerSession.code + " · " + multiplayerSession.role : "Crée ou rejoins un salon. Les données solo restent séparées."}</p>
          <div className="version-label">VERSION 0.7.1 · L'EXPIATION</div>
        </div>
      </aside>

      <section className="main-panel">
        {!(activeTab === "dashboard" && gameMode === "solo") && (
          <nav className="world-dock" aria-label="Navigation dans Panem">
            <button className="world-dock-seal" type="button" onClick={() => setActiveTab("dashboard")} aria-label="Retour au canal national" title="Canal national">
              <img src="/icons/panem-192.png" alt="" />
            </button>
            <span className="world-dock-caption">PANEM</span>
            <button className={activeTab === "dashboard" ? "world-dock-link active" : "world-dock-link"} type="button" onClick={() => setActiveTab("dashboard")} title="Canal national"><b>00</b><small>Capitole</small></button>
            <button className={activeTab === "foundation" ? "world-dock-link active" : "world-dock-link"} type="button" onClick={() => setActiveTab("foundation")} title="Archives nationales"><b>01</b><small>Archives</small></button>
            <button className={activeTab === "districts" ? "world-dock-link active" : "world-dock-link"} type="button" onClick={() => setActiveTab("districts")} title="Districts de Panem"><b>02</b><small>Districts</small></button>
            <button className={activeTab === "tributes" ? "world-dock-link active" : "world-dock-link"} type="button" disabled={(gameMode === "multijoueur" && !multiplayerSession) || (!!multiplayerSession && multiplayerSession.role === "spectateur")} onClick={() => setActiveTab("tributes")} title="Registre des tributs"><b>03</b><small>Tributs</small></button>
            <button className={activeTab === "simulation" ? "world-dock-link active" : "world-dock-link"} type="button" disabled={gameMode === "multijoueur" && !multiplayerSession} onClick={() => setActiveTab("simulation")} title="L'arène"><b>04</b><small>Arène</small></button>
            <button className={activeTab === "multiplayer" || gameMode === "multijoueur" ? "world-dock-link active" : "world-dock-link"} type="button" onClick={() => switchGameMode("multijoueur")} title="Réseau national"><b>05</b><small>Réseau</small></button>
            <button className={activeTab === "settings" ? "world-dock-link active" : "world-dock-link"} type="button" disabled={(gameMode === "multijoueur" && !multiplayerSession) || (!!multiplayerSession && multiplayerSession.role !== "organisateur")} onClick={() => setActiveTab("settings")} title="Régie"><b>06</b><small>Régie</small></button>
            <span className="world-dock-signal"><i /> TRANSMISSION ACTIVE</span>
          </nav>
        )}
        {!(activeTab === "dashboard" && gameMode === "solo") && (
          <div className="panem-crt-static" aria-hidden="true">
            <video src="/media/panem/crt-static.mp4" autoPlay loop muted playsInline preload="metadata" />
            <span />
          </div>
        )}
        <header className="topbar">
          <div className="breadcrumb">{gameMode === "solo" ? "ÉDITION INDIVIDUELLE" : "RÉSEAU NATIONAL"} <span>/</span> {activeTab === "dashboard" ? "CANAL NATIONAL" : activeTab === "foundation" ? "ARCHIVES" : activeTab === "districts" ? "UNIVERS DES DISTRICTS" : activeTab === "tributes" ? "DOSSIERS DES TRIBUTS" : activeTab === "simulation" ? "ARÈNE & RÉGIE" : activeTab === "multiplayer" ? "LIAISON PANEM" : "RÉGIE"}</div>
          <div className="topbar-right">
            <span className="save-label"><span className="status-dot" /> {ready ? gameMode === "solo" ? "Sauvegarde solo" : multiplayerSession ? "Partie synchronisée" : "Mode multijoueur" : "Chargement..."}</span>
            {gamepadConnected && <span className="gamepad-indicator">MANETTE ACTIVE</span>}
            <span className="avatar-organizer">{multiplayerSession?.role === "joueur" ? "M" : multiplayerSession?.role === "spectateur" ? "S" : "O"}</span>
            <span className="organizer-name">{multiplayerSession?.role === "joueur" ? "Mentor" : multiplayerSession?.role === "spectateur" ? "Spectateur" : "Organisateur"}</span>
          </div>
        </header>

        <MultiplayerPanel
          active={activeTab === "multiplayer"}
          mode={gameMode}
          game={game}
          onGameState={(next) => { gameRef.current = next; setGame(next); }}
          onSessionChange={handleMultiplayerSessionChange}
          onMentorDistrict={setMentorDistrict}
          onSponsorRequest={queueSponsorRequest}
          onPlayerTribute={importPlayerTribute}
          onOwnTribute={setPlayerTribute}
          onCreateTribute={addTribute}
        />

        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Fermer le message">×</button>
          </div>
        )}

        {activeTab === "dashboard" && gameMode === "solo" && (
          <div className="capitol-lobby">
            <div className="capitol-lobby-grain" aria-hidden="true" />

            <header className="capitol-lobby-header">
              <div className="capitol-identity">
                <span className="capitol-identity-seal"><img src="https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest/scale-to-width/360?cb=20250623064923" alt="Emblème de Panem" /></span>
                <span><strong>CAPITOL TV</strong><small>UNIR LES CITOYENS DE PANEM</small></span>
              </div>
              <div className="capitol-broadcast-status">
                <i className="capitol-signal-light" />
                <span>CANAL NATIONAL 01</span>
                <b>·</b>
                <span>50e ÉDITION</span>
                {gamepadConnected && <><b>·</b><span>MANETTE ACTIVE</span></>}
              </div>
              <button
                className="capitol-audio-toggle"
                type="button"
                onClick={() => setInterfaceSoundEnabled((enabled) => !enabled)}
                aria-pressed={interfaceSoundEnabled}
                aria-label={interfaceSoundEnabled ? "Couper les sons de l’interface" : "Activer les sons de l’interface"}
              >
                <span aria-hidden="true">♫</span>{interfaceSoundEnabled ? "SON ACTIVÉ" : "SON COUPÉ"}
              </button>
              <button
                className="capitol-replay-button"
                type="button"
                onClick={() => { setIntroEnabled(true); setIntroLeaving(false); setIntroVisible(true); }}
              >
                <span aria-hidden="true">◉</span> REVOIR LA TRANSMISSION
              </button>
            </header>

            <div className="capitol-lobby-main capitol-tv-menu">
              <div className="capitol-tv-edition-bar">
                <span><b>CAPITOL TV</b> <i>·</i> CANAL NATIONAL</span>
                <span>50e ÉDITION DES JEUX</span>
                <span className="capitol-tv-edition-live"><i /> À L’ANTENNE</span>
              </div>

              <div className="capitol-tv-lead-layout">
                <article className="capitol-tv-lead">
                  <div className="capitol-tv-lead-screen">
                    <video autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
                      <source src="/media/Panem.mp4" type="video/mp4" />
                    </video>
                    <div className="capitol-tv-lead-shade" />
                    <div className="capitol-tv-lead-copy">
                      <span className="capitol-tv-section-label">VISIONNAGE OBLIGATOIRE <i>·</i> 50e ÉDITION</span>
                      <h1>LA MOISSON<br /><em>APPROCHE.</em></h1>
                      <p>Citoyens de Panem, suivez les préparatifs de la grande Expiation et découvrez les visages qui représenteront les douze districts.</p>
                      <button
                        className="capitol-tv-primary"
                        type="button"
                        onClick={() => setActiveTab(simulation ? "simulation" : "tributes")}
                        disabled={!!multiplayerSession && multiplayerSession.role !== "organisateur"}
                      >
                        {simulation ? (simulation.status === "finished" ? "REVOIR LES JEUX" : "SUIVRE LES JEUX") : "PRÉPARER LA MOISSON"}
                        <span aria-hidden="true">→</span>
                      </button>
                    </div>
                    <span className="capitol-tv-screen-corner">CAPITOL TV <b>·</b> DIRECT</span>
                  </div>
                  <div className="capitol-tv-lead-caption">
                    <span>PROGRAMME OFFICIEL DU CAPITOLE</span>
                    <span>TRANSMISSION 01 <b>·</b> PANEM</span>
                  </div>
                </article>

                <aside className="capitol-tv-editorial-rail">
                  <section className="capitol-tv-headline">
                    <span className="capitol-tv-section-label">À LA UNE <i>·</i> ACTUALITÉS DE PANEM</span>
                    <h2>Unis dans la paix.<br /><em>Unis dans les Jeux.</em></h2>
                    <p>Les douze districts se préparent à la cérémonie. Consultez les informations officielles et les dossiers transmis au Capitole.</p>
                    <button type="button" onClick={() => setActiveTab("districts")}>CONSULTER LES DISTRICTS <span aria-hidden="true">→</span></button>
                  </section>

                  <section className="capitol-tv-edition-record">
                    <div className="capitol-tv-record-heading">
                      <span>ÉTAT DE L’ÉDITION</span>
                      <b>{!simulation ? "PRÉPARATION" : simulation.status === "finished" ? "ARCHIVES" : "EN DIRECT"}</b>
                    </div>
                    <div className="capitol-tv-record-stat">
                      <strong>{String(namedCount).padStart(2, "0")}<small> / {game.settings.tributeLimit}</small></strong>
                      <span>TRIBUTS IDENTIFIÉS</span>
                    </div>
                    <div className="capitol-tv-record-track" role="progressbar" aria-label="Tributs identifiés" aria-valuemin={0} aria-valuemax={game.settings.tributeLimit} aria-valuenow={namedCount}>
                      <i style={{ width: Math.min(100, Math.round((namedCount / Math.max(1, game.settings.tributeLimit)) * 100)) + "%" }} />
                    </div>
                    <small>{slotsToFill === 0 ? "LES DOSSIERS SONT COMPLETS" : slotsToFill + " DOSSIER(S) EN ATTENTE"}</small>
                  </section>

                  <button className="capitol-tv-multiplayer-link" type="button" onClick={() => switchGameMode("multijoueur")}>
                    <span><b>ÉDITION PARTAGÉE</b><small>Rejoindre une transmission multijoueur</small></span>
                    <strong aria-hidden="true">→</strong>
                  </button>
                </aside>
              </div>

              <section className="capitol-tv-programmes">
                <div className="capitol-tv-section-heading">
                  <div>
                    <span>GUIDE DES PROGRAMMES</span>
                    <strong>Les services officiels</strong>
                  </div>
                  <small>CHOISISSEZ VOTRE CANAL</small>
                </div>
                <div className="capitol-tv-programmes-grid">
                  <button className="capitol-tv-program" type="button" onClick={() => setActiveTab("tributes")} disabled={!!multiplayerSession && multiplayerSession.role !== "organisateur"}>
                    <span className="capitol-tv-program-number">01 <i>·</i> DOSSIERS</span>
                    <strong>LA MOISSON</strong>
                    <small>Portraits, inscriptions et sélection des tributs.</small>
                    <b>OUVRIR LE DOSSIER <i>→</i></b>
                  </button>
                  <button className="capitol-tv-program" type="button" onClick={() => setActiveTab("districts")}>
                    <span className="capitol-tv-program-number">02 <i>·</i> PANEM NEWS</span>
                    <strong>LES DISTRICTS</strong>
                    <small>Les douze secteurs et leurs identités.</small>
                    <b>VOIR LES SECTEURS <i>→</i></b>
                  </button>
                  <button className="capitol-tv-program" type="button" onClick={() => setActiveTab("simulation")}>
                    <span className="capitol-tv-program-number">03 <i>·</i> SURVEILLANCE</span>
                    <strong>L’ARÈNE</strong>
                    <small>Simulation, biomes et interventions des sponsors.</small>
                    <b>ACCÉDER À L’ARÈNE <i>→</i></b>
                  </button>
                  <button className="capitol-tv-program" type="button" onClick={() => setActiveTab("settings")} disabled={!!multiplayerSession && multiplayerSession.role !== "organisateur"}>
                    <span className="capitol-tv-program-number">04 <i>·</i> RÉGIE</span>
                    <strong>LA RÉGIE</strong>
                    <small>Règlement, organisation et contrôle de l’édition.</small>
                    <b>OUVRIR LA RÉGIE <i>→</i></b>
                  </button>
                </div>
              </section>

              <section className="capitol-tv-district-network">
                <div className="capitol-tv-section-heading">
                  <div>
                    <span>RÉSEAU NATIONAL</span>
                    <strong>Les douze districts de Panem</strong>
                  </div>
                  <small>SÉLECTIONNER UN SECTEUR</small>
                </div>
                <div className="capitol-tv-district-list">
                  {DISTRICT_PROFILES.map((profile) => (
                    <button
                      className={selectedDistrict === profile.district ? "capitol-tv-district active" : "capitol-tv-district"}
                      key={profile.district}
                      type="button"
                      style={{ "--district-accent": profile.accent } as CSSProperties}
                      onClick={() => setSelectedDistrict(profile.district)}
                      aria-label={"District " + profile.district + " : " + profile.industry}
                      aria-pressed={selectedDistrict === profile.district}
                    >
                      <span>{String(profile.district).padStart(2, "0")}</span>
                      <small>{profile.signal}</small>
                    </button>
                  ))}
                </div>
                <div className="capitol-tv-selected-district">
                  <div className="capitol-tv-selected-mark" style={{ "--district-accent": selectedDistrictProfile.accent } as CSSProperties}>{selectedDistrictProfile.symbol}</div>
                  <div>
                    <span>DISTRICT {String(selectedDistrict).padStart(2, "0")} <i>·</i> {selectedDistrictProfile.signal}</span>
                    <strong>{selectedDistrictProfile.industry}</strong>
                    <small>{selectedDistrictProfile.landscape}</small>
                  </div>
                  <button type="button" onClick={() => setActiveTab("districts")}>OUVRIR LES ARCHIVES <span aria-hidden="true">→</span></button>
                </div>
              </section>

              <div className="capitol-tv-public-notice">
                <span>COMMUNIQUÉ DU CAPITOLE</span>
                <strong>ORDRE <i>·</i> PROSPÉRITÉ <i>·</i> UNITÉ</strong>
                <small>LA SOURCE OFFICIELLE DE PANEM</small>
              </div>
            </div>

            <footer className="capitol-lobby-footer">
              <span>CAPITOL BROADCAST NETWORK <b>·</b> 001</span>
              <span><i /> {simulation ? (simulation.status === "finished" ? "ARCHIVES DE L’ÉDITION PRÊTES" : "SURVEILLANCE DE L’ARÈNE ACTIVE") : "EN ATTENTE DU SIGNAL DE DÉPART"}</span>
              <span>ORDRE · PROSPÉRITÉ · UNITÉ</span>
            </footer>
          </div>
        )}

        {activeTab === "dashboard" && gameMode === "multijoueur" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">LIAISON ENTRE DISTRICTS</div>
                <h1>Une édition <em>partagée.</em></h1>
                <p>Cette partie utilise ses propres tributs et sa propre sauvegarde. Tes personnages solo ne sont ni visibles ni importés ici.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("multiplayer")}>Accéder au réseau national <span>→</span></button>
            </div>
            <section className="panel-card mode-separation-note">
              <span className="eyebrow">REGISTRES DISTINCTS</span>
              <h2>Chaque édition conserve son propre registre.</h2>
              <p>En solo, les fiches restent sur cet appareil. En multijoueur, les tributs sont enregistrés dans le réseau national et visibles par les membres autorisés. Passer d'un mode à l'autre ne supprime pas l'autre partie.</p>
              <button className="button button-primary" onClick={() => switchGameMode("solo")}>Revenir à ma partie solo</button>
            </section>
          </div>
        )}

        {activeTab === "foundation" && (
          <div className="content foundation-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ARCHIVES OFFICIELLES · 50e ÉDITION</div>
                <h1>Registre de la <em>cinquantième.</em></h1>
                <p>Les informations officielles de la cinquantième édition sont conservées dans les archives nationales de Panem.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("dashboard")}>Retour au canal national</button>
            </div>

            <section className="foundation-banner">
              <div className="foundation-banner-mark">50</div>
              <div>
                <span className="eyebrow">CAPITOL TV · CANAL NATIONAL</span>
                <h2>Une édition. Douze districts. Un seul vainqueur.</h2>
                <p>Choisis le nombre de participants et de districts sans supprimer les personnages conservés en réserve.</p>
              </div>
            </section>

            <div className="foundation-grid">
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">⌂</span>
                <span className="eyebrow">01 · CANAL NATIONAL</span>
                <h3>La diffusion nationale</h3>
                <p>Les communiqués du Capitole, les annonces officielles et l’accès aux différentes étapes des Jeux.</p>
                <button className="text-button" onClick={() => setActiveTab("dashboard")}>Revenir au canal national →</button>
              </article>
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">♙</span>
                <span className="eyebrow">02 · REGISTRE DES TRIBUTS</span>
                <h3>Dossiers des tributs</h3>
                <p>Chaque dossier rassemble le portrait, les aptitudes, les liens et le district d’origine de son tribut.</p>
                <button className="text-button" onClick={() => setActiveTab("tributes")}>Consulter les dossiers →</button>
              </article>
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">⚙</span>
                <span className="eyebrow">03 · RÉGIE</span>
                <h3>Protocole de l’édition</h3>
                <p>La régie fixe le nombre de tributs, le rythme du direct, la météo et les conditions de l’arène.</p>
                <button className="text-button" onClick={() => setActiveTab("settings")}>Ouvrir la régie →</button>
              </article>
            </div>

            <section className="panel-card foundation-settings">
              <div className="section-heading">
                <div><span className="eyebrow">PARAMETRES INITIAUX VALIDES</span><h2>Regles de la simulation</h2></div>
                <span className="foundation-state">BASE DU PROJET</span>
              </div>
              <div className="foundation-rules">
                <div><span>Nombre de tributs</span><strong>{game.settings.tributeLimit}</strong><small>De 2 à 48 participants</small></div>
                <div><span>Type d'arene</span><strong>Aleatoire</strong><small>Nouvelle arene par partie</small></div>
                <div><span>Mortalite</span><strong>Normale</strong><small>Reglage standard</small></div>
                <div><span>Deroulement</span><strong>Automatique</strong><small>Pause et passage manuel disponibles</small></div>
                <div><span>Districts</span><strong>{DISTRICT_COUNT}</strong><small>Les 12 districts fixes de Panem</small></div>
                <div><span>Meteo</span><strong>{game.settings.weather ? "Activee" : "Desactivee"}</strong><small>Influence prévue sur les événements</small></div>
                <div><span>Sauvegarde</span><strong>{game.settings.autoSave ? "Locale active" : "Desactivee"}</strong><small>Sur cet appareil uniquement</small></div>
              </div>
            </section>

            <div className="foundation-lower">
              <section className="panel-card foundation-lower-card">
                <span className="eyebrow">INFRASTRUCTURE DE PANEM</span>
                <h2>Le réseau national</h2>
                <div className="architecture-list">
                  <div><b>01</b><span><strong>Canal Capitol TV</strong><small>Diffusion des communiqués officiels</small></span><i>En place</i></div>
                  <div><b>02</b><span><strong>Registre des tributs</strong><small>Dossiers, aptitudes et liens entre personnages</small></span><i>En place</i></div>
                  <div><b>03</b><span><strong>Liaisons interdistricts</strong><small>Inscriptions et archives des éditions partagées</small></span><i>A connecter</i></div>
                  <div><b>04</b><span><strong>Régie en direct</strong><small>Transmission commune des événements de l’arène</small></span><i>A l'etape 5</i></div>
                </div>
              </section>
              <section className="panel-card foundation-lower-card">
                <span className="eyebrow">DIRECTIVES DU CAPITOLE</span>
                <h2>Le protocole de diffusion</h2>
                <ul className="foundation-principles">
                  <li><b>✓</b> Interface integralement en francais</li>
                  <li><b>✓</b> Récits préparés avant la diffusion</li>
                  <li><b>✓</b> Evenements rediges a l'avance</li>
                  <li><b>✓</b> Résultats déterminés par les règles et le hasard</li>
                  <li><b>✓</b> Multijoueur avec un etat commun</li>
                  <li><b>✓</b> Conserver les fonctions validees</li>
                </ul>
              </section>
            </div>

            <section className="foundation-roadmap">
              <div><span className="eyebrow">FEUILLE DE ROUTE</span><h2>Les six etapes de construction</h2></div>
              <div className="foundation-steps">
                <div className="foundation-step current"><b>01</b><strong>Fondation</strong><small>Interface et architecture</small><span>En validation</span></div>
                <div className="foundation-step current"><b>02</b><strong>Personnages</strong><small>Fiches et relations</small><span>En validation</span></div>
                <div className="foundation-step"><b>03</b><strong>Moteur narratif</strong><small>Evenements preecrits</small><span>En validation</span></div>
                <div className="foundation-step current"><b>04</b><strong>Arenes</strong><small>12 biomes, météo et dangers</small><span>En construction</span></div>
                <div className="foundation-step"><b>05</b><strong>Multijoueur</strong><small>Mentors et inscriptions à la diffusion</small><span>A venir</span></div>
                <div className="foundation-step"><b>06</b><strong>Finalisation</strong><small>Tests et deploiement</small><span>A venir</span></div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "districts" && (
          <div className="content district-broadcast-page" data-district={selectedDistrict} style={{ "--district-accent": selectedDistrictProfile.accent, "--district-deep": selectedDistrictProfile.deep } as CSSProperties}>
            <div className="page-heading district-page-heading">
              <div>
                <div className="eyebrow">CANAL 02 · ARCHIVES OFFICIELLES DE PANEM</div>
                <h1>L’univers des <em>districts.</em></h1>
                <p>Douze secteurs, douze signatures chromatiques. Chaque écran ouvre les dossiers des tributs associés à son district.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("dashboard")}>Retour au Capitole</button>
            </div>

            <section className="district-atlas-frame">
              <div className="district-atlas-heading">
                <div><span className="eyebrow">RÉSEAU TÉLÉVISÉ DE PANEM</span><h2>Choisir un secteur</h2></div>
                <span className="district-atlas-signal"><i /> 12 SIGNAUX DISPONIBLES</span>
              </div>
              <div className="district-atlas-grid">
                {DISTRICT_PROFILES.map((profile) => {
                  const residents = game.tributes.filter((tribute) => tribute.district === profile.district);
                  const occupied = residents.filter((tribute) => tribute.name.trim()).length;
                  return (
                    <button className={selectedDistrict === profile.district ? "district-screen selected" : "district-screen"} key={profile.district} type="button" data-district={profile.district}
                      style={{ "--district-accent": profile.accent, "--district-deep": profile.deep } as CSSProperties}
                      onClick={() => setSelectedDistrict(profile.district)} aria-pressed={selectedDistrict === profile.district}>
                      <span className="district-screen-noise" aria-hidden="true" />
                      <span className="district-screen-top"><b>SECTEUR {String(profile.district).padStart(2, "0")}</b><i>{profile.symbol}</i></span>
                      <strong>{profile.industry}</strong>
                      <small>{profile.landscape}</small>
                      <span className="district-screen-foot">{String(occupied).padStart(2, "0")} DOSSIER(S) · {profile.signal}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="district-detail-frame" data-district={selectedDistrict} style={{ "--district-accent": selectedDistrictProfile.accent, "--district-deep": selectedDistrictProfile.deep } as CSSProperties}>
              <div className="district-landscape-art" data-district={selectedDistrict} aria-hidden="true">
                <span className="district-landscape-sun" />
                <span className="district-landscape-ridge district-ridge-back" />
                <span className="district-landscape-ridge district-ridge-front" />
                <span className="district-landscape-gridline" />
                <span className="district-landscape-label">PANEM · SECTEUR {String(selectedDistrict).padStart(2, "0")}</span>
              </div>
              <div className="district-detail-copy">
                <div className="district-detail-kicker"><span>FICHE SECTORIELLE</span><b>TRANSMISSION {String(selectedDistrict).padStart(2, "0")}</b></div>
                <div className="district-detail-title"><span className="district-detail-symbol">{selectedDistrictProfile.symbol}</span><div><span className="eyebrow">DISTRICT {String(selectedDistrict).padStart(2, "0")}</span><h2>{selectedDistrictProfile.industry}</h2><small>{selectedDistrictProfile.landscape}</small></div></div>
                <p>{selectedDistrictProfile.description}</p>
                <div className="district-detail-metrics">
                  <div><strong>{String(selectedDistrictTributes.length).padStart(2, "0")}</strong><span>FICHES</span></div>
                  <div><strong>{String(selectedDistrictParticipants.length).padStart(2, "0")}</strong><span>TRIBUT(S) INSCRIT(S)</span></div>
                  <div><strong>{String(selectedDistrictReserves.length).padStart(2, "0")}</strong><span>EN RÉSERVE</span></div>
                </div>
                <div className="district-detail-actions">
                  <button className="button button-primary" type="button" onClick={() => { setDistrictFilter(String(selectedDistrict)); setSearch(""); setActiveTab("tributes"); }}>Ouvrir les dossiers du district <span>→</span></button>
                  <button className="button button-outline" type="button" onClick={() => { setDistrictFilter("all"); setSearch(""); setActiveTab("tributes"); }}>Tous les dossiers</button>
                </div>
              </div>
            </section>
            <p className="district-canon-note">Les activités industrielles s’inspirent de l’univers des livres. Les couleurs, les écrans et les paysages sont des créations visuelles propres à L’Expiation ; ils ne prétendent pas reproduire une charte officielle des districts.</p>
          </div>
        )}

        {activeTab === "tributes" && (gameMode === "solo" || multiplayerSession) && (
          <div className="content tribute-archive-page">
            <section className="reaping-poster" aria-label="Présentation officielle des tributs">
              <div className="reaping-poster-copy">
                <span className="reaping-poster-kicker">CAPITOL TV · CÉRÉMONIE DE LA MOISSON</span>
                <h2>Les visages de <em>la cinquantième.</em></h2>
                <p>Les dossiers des participants sélectionnés pour la prochaine édition des Jeux.</p>
                <div className="reaping-poster-stats">
                  <span><b>{namedCount.toString().padStart(2, "0")}</b> IDENTIFIÉS</span>
                  <span><b>{selectedCount.toString().padStart(2, "0")}</b> RETENUS</span>
                  <span><b>{reserveCount.toString().padStart(2, "0")}</b> EN RÉSERVE</span>
                </div>
              </div>
              {visibleTributes[0] ? (
                <div className="reaping-feature" data-district={visibleTributes[0].district} style={{ "--district-accent": getDistrictProfile(visibleTributes[0].district).accent, "--district-deep": getDistrictProfile(visibleTributes[0].district).deep } as CSSProperties}>
                  <div className="reaping-feature-portrait">{visibleTributes[0].portrait ? <img src={visibleTributes[0].portrait} alt="" /> : <span>{getDistrictProfile(visibleTributes[0].district).symbol}</span>}</div>
                  <div className="reaping-feature-caption"><small>PREMIER DOSSIER À L’AFFICHE</small><strong>{visibleTributes[0].name || "Identité en attente"}</strong><span>DISTRICT {String(visibleTributes[0].district).padStart(2, "0")}</span></div>
                </div>
              ) : (
                <div className="reaping-feature reaping-feature-empty"><span>50</span><small>REGISTRE EN ATTENTE</small></div>
              )}
              <span className="reaping-poster-stamp">ÉDITION<br />50</span>
            </section>
            <div className="page-heading">
              <div>
                <div className="eyebrow">{isPlayer ? "TON INSCRIPTION AUX JEUX" : "CANAL 03 · DOSSIERS DES TRIBUTS"}</div>
                <h1>{isPlayer ? <>Mon <em>personnage.</em></> : <>Les <em>tributs.</em></>}</h1>
                <p>{isPlayer ? "Crée ton propre tribut avec son portrait, ses statistiques, ses traits et ses relations. Il sera ajouté à la liste commune de la partie." : "Chaque personnage possede son identite, ses aptitudes et ses relations."}</p>
              </div>
              <button className="button button-primary" onClick={addTribute} disabled={isPlayer ? Boolean(game.simulation) : game.tributes.length >= 48}>{isPlayer ? (playerTribute ? "✎ Modifier mon personnage" : "＋ Créer mon personnage") : "＋ Ajouter un personnage"}</button>
            </div>

            <div className="toolbar">
              <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un personnage..." /></label>
              <select className="filter-select" value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)} aria-label="Filtrer par district">
                <option value="all">Tous les districts</option>
                {Array.from({ length: DISTRICT_COUNT }, (_, index) => <option value={String(index + 1)} key={index}>District {index + 1}</option>)}
              </select>
              <div className="toolbar-spacer" />
              {!isPlayer && <>
                <button className="button button-soft" onClick={exportTributes}>↓ Exporter</button>
                <button className="button button-soft" onClick={() => importInput.current?.click()}>↑ Importer</button>
                <input ref={importInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={importTributes} />
              </>}
            </div>

            <div className="roster-summary"><span><strong>{isPlayer ? (playerTribute?.name ? 1 : 0) : namedCount}</strong> / {isPlayer ? 1 : game.settings.tributeLimit} personnage(s) renseigné(s)</span><span>{isPlayer ? (playerTribute ? "Ton inscription est enregistrée" : "Aucun personnage inscrit") : `${selectedCount} retenu(s) · ${reserveCount} en réserve · ${visibleTributes.length} fiche(s) affichée(s)`}</span></div>
            <div className="tribute-grid">
              {visibleTributes.map((tribute, index) => {
                const districtProfile = getDistrictProfile(tribute.district);
                return (
                <button className="tribute-card dossier-card" key={tribute.id} data-district={tribute.district}
                  style={{ "--district-accent": districtProfile.accent, "--district-deep": districtProfile.deep } as CSSProperties}
                  onClick={() => openEditor(tribute)}>
                  <div className="tribute-card-top">
                    <span className="district-pill">DISTRICT {String(tribute.district).padStart(2, "0")}</span>
                    <span className={tribute.selectedForGame ? (tribute.name ? "card-status complete" : "card-status") : "card-status reserve"}>{tribute.selectedForGame ? (tribute.name ? "PARTICIPANT" : "A COMPLETER") : "EN RESERVE"}</span>
                  </div>
                  <div className="tribute-identity">
                    <div className="tribute-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : districtProfile.symbol}</div>
                    <div><strong>{tribute.name || "Emplacement libre"}</strong><span>{tribute.age} ans · {tribute.pronouns}</span></div>
                  </div>
                  <div className="dossier-sector-line"><span>{districtProfile.symbol}</span><strong>{districtProfile.industry}</strong><small>{districtProfile.landscape}</small></div>
                  <div className="stat-preview">
                    {STAT_DEFINITIONS.map((stat) => <div key={stat.key} title={stat.label}><span>{stat.label.slice(0, 3).toUpperCase()}</span><strong>{tribute.stats[stat.key]}</strong></div>)}
                  </div>
                  <div className="trait-preview">{tribute.traits.length ? tribute.traits.map((trait) => <span key={trait}>{trait}</span>) : <span className="muted-trait">Aucun trait defini</span>}</div>
                  <div className="card-footer"><span>{tribute.relations.length} relation(s)</span><span>Ouvrir le dossier →</span></div>
                </button>
              ); })}
            </div>
            {visibleTributes.length === 0 && <div className="empty-state">{isPlayer ? "Tu n'as pas encore créé ton personnage. Appuie sur « Créer mon personnage » pour commencer ton inscription." : "Aucun tribut ne correspond a cette recherche."}</div>}
          </div>
        )}


        {activeTab === "simulation" && (gameMode === "solo" || multiplayerSession) && (
          <div className="content simulation-content">
            <section className="arena-broadcast-opening" data-biome={simulation?.arena.biomeId ?? "unselected"}>
              <div className="arena-opening-landscape" aria-hidden="true">
                <video
                  className="arena-opening-video"
                  src={simulation?.arena.biomeId === "cite_ruinee" ? "/media/panem/district-12-ruins.mp4" : "/media/panem/arena-forest.mp4"}
                  autoPlay loop muted playsInline preload="metadata"
                />
                <span className="arena-opening-grid" />
              </div>
              <div className="arena-opening-copy">
                <span className="arena-opening-kicker">CAPITOL TV · DIFFUSION DES JEUX</span>
                <h2>{simulation ? simulation.arena.arenaName : "L’arène attend son premier signal."}</h2>
                <p>{simulation ? simulation.arena.description : "Douze environnements possibles. Un seul terrain sera révélé au lancement de l’édition."}</p>
              </div>
              <div className="arena-opening-stamp"><b>{simulation ? String(simulation.day).padStart(2, "0") : "12"}</b><span>{simulation ? "JOUR EN COURS" : "BIOMES POSSIBLES"}</span></div>
            </section>
            <div className="page-heading">
              <div>
                <div className="eyebrow">CANAL 04 · TRANSMISSION DE L’ARÈNE</div>
                <h1>Le direct des <em>Jeux.</em></h1>
                <p>Chaque partie reçoit une arène aléatoire : biome, météo, ressources et dangers influencent les événements préécrits.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("dashboard")}>Retour à l'accueil</button>
            </div>

            {!simulation ? (
              <div className="simulation-preflight">
                <section className="panel-card simulation-launch-card">
                  <span className="eyebrow">AVANT LE SIGNAL</span>
                  <h2>{game.settings.tributeLimit} tributs. Une seule victoire.</h2>
                  <p>Une arène parmi douze est tirée au sort à chaque lancement. Son climat, ses ressources et ses dangers orientent les événements. Le moteur déroule ensuite les phases des Jeux.</p>
                  <div className="simulation-readiness">
                    <div className="readiness-count"><strong>{namedCount}</strong><span>/ {game.settings.tributeLimit} participants nommés</span></div>
                    <div className="readiness-track"><span style={{ width: Math.min(100, namedCount / game.settings.tributeLimit * 100) + "%" }} /></div>
                    <div className="readiness-note">{canLaunchSimulation ? "Tous les participants sont prêts." : selectedCount !== game.settings.tributeLimit ? `${selectedCount} participant(s) retenu(s) sur ${game.settings.tributeLimit}.` : `Il manque ${slotsToFill} nom(s) à renseigner.`}</div>
                  </div>
                  <button className="button button-primary simulation-launch-button" onClick={launchSimulation} disabled={!canLaunchSimulation || (!!multiplayerSession && multiplayerSession.role !== "organisateur")}>Lancer les Jeux <span>→</span></button>
                  <p className="simulation-local-note">Défilement automatique : un événement toutes les {game.settings.eventIntervalSeconds} secondes. La pause et le passage manuel restent disponibles. En multijoueur, l’organisateur pilote le direct et les autres membres reçoivent le même état en temps réel.</p>
                </section>
                <section className="panel-card simulation-rules-card">
                  <span className="eyebrow">DÉROULEMENT PRÉVU</span>
                  <div className="phase-preview"><b>01</b><div><strong>Bain de sang</strong><small>Ouverture et premiers événements</small></div></div>
                  <div className="phase-preview"><b>02</b><div><strong>Journée</strong><small>Déplacements, ressources et rencontres</small></div></div>
                  <div className="phase-preview"><b>03</b><div><strong>Nuit</strong><small>Repos, alliances et dangers</small></div></div>
                  <div className="phase-preview"><b>04</b><div><strong>Ravitaillement</strong><small>Colis et affrontements périodiques</small></div></div>
                  <div className="phase-preview"><b>05</b><div><strong>Finale</strong><small>Déclenchée automatiquement à trois survivants</small></div></div>
                  <div className="simulation-rule-note"><strong>Arène vivante</strong><p>Les ressources peuvent rejoindre le sac d’un tribut. Les dangers du biome et la météo du jour rendent certains événements plus probables. Tous les textes restent préécrits.</p></div>
                  <button className="arena-atlas-toggle" type="button" onClick={() => setBiomeAtlasOpen((open) => !open)} aria-expanded={biomeAtlasOpen}>
                    {biomeAtlasOpen ? "Refermer l’atlas des 12 arènes" : "Explorer les 12 décors de l’arène"} <span>{biomeAtlasOpen ? "−" : "+"}</span>
                  </button>
                  {biomeAtlasOpen && (
                    <div className="arena-biome-atlas">
                      <div className="arena-biome-atlas-heading"><span className="eyebrow">ARCHIVES DES ENVIRONNEMENTS</span><small>Le biome est tiré au sort au lancement des Jeux.</small></div>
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
              </div>
            ) : (
              <>
                <section className="simulation-command-panel panel-card">
                  <div className="simulation-command-copy">
                    <span className="eyebrow">{simulation.status === "finished" ? "ÉDITION TERMINÉE" : "JOUR " + String(simulation.day).padStart(2, "0") + " · " + getPhaseLabel(simulation.phase).toUpperCase()}</span>
                    <h2>{simulation.status === "finished" ? "Le vainqueur est connu." : getPhaseLabel(simulation.phase) + " : la partie continue."}</h2>
                    <p>{simulation.status === "finished" ? `La chronologie complète est conservée ${multiplayerSession ? "dans la partie partagée." : "dans l'historique local de cette partie."}` : game.settings.automaticProgression ? (autoPaused ? "La narration est en pause. Reprends le direct ou passe un événement." : `La narration avance automatiquement toutes les ${game.settings.eventIntervalSeconds} secondes.`) : "Le défilement automatique est désactivé : utilise le bouton pour révéler chaque événement."}</p>
                  </div>
                  <div className="simulation-command-actions">
                    <button className="button button-primary" onClick={advanceGame} disabled={simulation.status !== "running" || (!!multiplayerSession && multiplayerSession.role !== "organisateur")}>{simulation.status === "finished" ? "Simulation terminée" : "Passer l'événement maintenant →"}</button>
                    {game.settings.automaticProgression && <button className="button button-soft" onClick={() => setAutoPaused((paused) => !paused)} disabled={simulation.status !== "running" || (!!multiplayerSession && multiplayerSession.role !== "organisateur")}>{autoPaused ? "Reprendre la narration" : "Mettre en pause"}</button>}
                    <button className="button button-soft" onClick={toggleCannonSound}>{cannonSoundEnabled ? "Canon activé · Couper le son" : "Activer le son du canon"}</button>
                    {(!multiplayerSession || multiplayerSession.role === "organisateur") && <button className="text-button" onClick={resetSimulation}>Réinitialiser la partie</button>}
                  </div>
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
                  <p className="sponsor-drop-instructions">Chaque joueur choisit un seul district pour toute la partie. Tant qu'un tribut de ce district vit, le mentor ne peut soutenir que ce district.</p>
                  {mentorDistrict === null ? (
                    <div className="sponsor-district-choice">
                      <label htmlFor="mentor-district-choice">CHOISIR MON DISTRICT DE MENTOR</label>
                      <select id="mentor-district-choice" value="" onChange={(event) => void chooseMentorDistrict(event.target.value)}>
                        <option value="">Sélectionner un district représenté…</option>
                        {mentorDistrictChoices.map((district) => <option value={district} key={district}>District {district}</option>)}
                      </select>
                      <small>{multiplayerSession ? "Choix enregistré sur le serveur et verrouillé pour toute la partie." : "Choix verrouillé pour cette partie sur cet appareil."}</small>
                    </div>
                  ) : (
                    <div className="sponsor-mentor-lock"><span>TON DISTRICT POUR CETTE PARTIE</span><strong>District {mentorDistrict}</strong><small>{mentorDistrictDead ? "Tous les tributs de ton district sont éliminés." : mentorLivingCount + " tribut(s) encore vivant(s) dans ton district."} · Choix verrouillé</small></div>
                  )}
                  <div className="sponsor-budget-summary" aria-label="Réserve du mentor">
                    <div className="sponsor-budget-cell sponsor-budget-primary"><span>FONDS DU DISTRICT {mentorDistrict ?? "—"}</span><strong>{mentorFund?.balance.toLocaleString("fr-FR") ?? "—"} crédits</strong><small>Crédits disponibles pour ton mentorat</small></div>
                    <div className="sponsor-budget-cell"><span>DÉJÀ DÉPENSÉ</span><strong>{mentorFund?.totalSpent.toLocaleString("fr-FR") ?? "—"} crédits</strong><small>{mentorFund?.transferredOut.toLocaleString("fr-FR") ?? 0} transférés · {mentorFund?.transferredIn.toLocaleString("fr-FR") ?? 0} reçus</small></div>
                    <div className="sponsor-budget-cell"><span>PROCHAIN SOUTIEN</span><strong>{mentorDistrictDead ? "Terminé" : mentorDistrict !== null ? "+" + nextSponsorFunding.toLocaleString("fr-FR") : "—"}</strong><small>{mentorDistrictDead ? "District éliminé" : "À l'ouverture du prochain jour"}</small></div>
                  </div>
                  {mentorDistrict !== null && (
                    <>
                      <div className="sponsor-gift-shelf-heading"><strong>{mentorDistrictDead ? "Aider les districts encore en jeu" : "Cadeaux finançables pour ton district"}</strong><span>{availableSponsorGifts.length} / {SPONSOR_GIFTS.length} disponibles</span></div>
                      {availableSponsorGifts.length > 0 ? (
                        <div className="sponsor-gift-shelf" role="group" aria-label="Choisir uniquement parmi les cadeaux finançables">
                          {availableSponsorGifts.map((gift) => {
                            const price = getSponsorGiftPrice(gift.id, simulation.day);
                            const selected = selectedSponsorGift?.id === gift.id;
                            return (
                              <button type="button" className={selected ? "sponsor-gift-pick selected" : "sponsor-gift-pick"} key={gift.id} onClick={() => setSelectedSponsorGiftId(gift.id)} aria-pressed={selected}>
                                <span>{gift.category.toUpperCase()}</span>
                                <strong>{gift.name}</strong>
                                <small>{price.toLocaleString("fr-FR")} crédits · jour {simulation.day}</small>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="sponsor-gift-unavailable">{mentorDistrictDead ? "Aucun cadeau n'est finançable avec ton solde restant." : "Aucun colis n'est actuellement abordable. Prochain soutien estimé : " + nextSponsorFunding.toLocaleString("fr-FR") + " crédits."}</div>
                      )}
                      {mentorDistrictDead && transferRecipientDistricts.length > 0 && (
                        <div className="sponsor-transfer-panel">
                          <div><strong>Transférer des crédits à un autre mentor</strong><small>Ton district étant éliminé, tu peux aider les survivants ou transférer des crédits à un autre mentor de la partie.</small></div>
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
                    <div><span className="eyebrow">CARTE INTERACTIVE DE L'ARÈNE</span><h3>{mentorDistrictDead ? "Choisis un survivant d'un autre district" : "Touche un tribut de ton district"}</h3></div>
                    <div className="sponsor-selected-gift"><span>COLIS SÉLECTIONNÉ</span>{selectedSponsorGift ? <><strong>{selectedSponsorGift.name}</strong><small>Coût : {currentSponsorGiftPrice.toLocaleString("fr-FR")} crédits</small></> : <strong>Aucun colis finançable</strong>}</div>
                  </div>
                  <div className="sponsor-drop-map">
                    {mentorEligibleTributes.map((tribute) => {
                      const status = simulation.roster.find((entry) => entry.tributeId === tribute.id);
                      const inventoryCount = status?.sponsorItems.length ?? 0;
                      return (
                        <button type="button" className="sponsor-map-marker" key={tribute.id} onClick={() => void dispatchSponsorGift(tribute.id)} disabled={simulation.status !== "running" || !selectedSponsorGift || multiplayerSession?.role === "spectateur"} aria-label={selectedSponsorGift ? "Envoyer " + selectedSponsorGift.name + " à " + tribute.name + ", District " + tribute.district : "Aucun cadeau finançable pour le moment"}>
                          <span className="sponsor-map-pin">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : "♙"}</span>
                          <strong>{tribute.name}</strong>
                          <small>District {tribute.district}{status?.condition === "blesse" ? " · Blessé" : ""}</small>
                          <em>{inventoryCount > 0 ? inventoryCount + " colis reçu(s)" : selectedSponsorGift ? "Toucher pour envoyer" : "Aucun cadeau abordable"}</em>
                        </button>
                      );
                    })}
                    {mentorDistrict === null && <p className="sponsor-map-empty">Choisis d'abord ton district de mentor.</p>}
                    {mentorDistrict !== null && mentorEligibleTributes.length === 0 && <p className="sponsor-map-empty">Aucun tribut éligible ne peut recevoir de colis.</p>}
                  </div>
                  <p className="sponsor-drop-footnote">Les fonds sont séparés par district. Tant que ton district a des survivants, aucun autre district n'apparaît sur ta carte. Après son élimination complète, tu peux aider un autre survivant avec ton solde ou transférer des crédits à son mentor. Chaque parachute débite ton fonds et les autres districts gardent leur propre réserve.</p>
                  {mentorDistrict !== null && simulation.sponsorship.transfers.filter((entry) => entry.fromDistrict === mentorDistrict || entry.toDistrict === mentorDistrict).slice(-3).map((entry) => (
                    <div className="sponsor-transfer-history" key={entry.id}>
                      {entry.fromDistrict === mentorDistrict ? "Transfert vers le District " + entry.toDistrict : "Transfert reçu du District " + entry.fromDistrict}
                      {" · " + entry.amount.toLocaleString("fr-FR") + " crédits · Jour " + entry.day}
                    </div>
                  ))}
                  {simulation.sponsorship.deliveries.length > 0 && (() => {
                    const latest = simulation.sponsorship.deliveries[simulation.sponsorship.deliveries.length - 1];
                    const recipient = game.tributes.find((tribute) => tribute.id === latest.tributeId);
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
                      const first = game.tributes.find((tribute) => tribute.id === alliance.memberIds[0]);
                      const second = game.tributes.find((tribute) => tribute.id === alliance.memberIds[1]);
                      return <div className="alliance-row" key={alliance.memberIds.join("-") + index}><span>✦</span><strong>{first?.name ?? "Tribut"} + {second?.name ?? "Tribut"}</strong><small>{alliance.formedAtSequence === 0 ? "Alliance déclarée avant les Jeux" : "Formée à l'événement " + alliance.formedAtSequence}</small></div>;
                    }) : <p className="empty-inline">Aucune alliance n'a encore été formée.</p>}
                  </section>
                </div>

                <section className="panel-card simulation-timeline">
                  <div className="section-heading"><div><span className="eyebrow">ARCHIVES DE L'ARÈNE</span><h2>Chronologie des événements</h2></div><span className="simulation-count">{simulation.events.length} entrée(s)</span></div>
                  <div className="event-timeline">
                    {[...simulation.events].reverse().map((entry) => {
                      const names = entry.participantIds.map((id) => game.tributes.find((tribute) => tribute.id === id)?.name).filter(Boolean);
                      const outcomeLabel = entry.outcome === "elimination" ? "ÉLIMINATION" : entry.outcome === "alliance" ? "ALLIANCE" : entry.outcome === "blessure" ? "BLESSURE" : entry.outcome === "soin" ? "SOIN" : entry.outcome === "ressource" ? "RESSOURCE" : entry.outcome === "cadeau_sponsor" ? "CADEAU SPONSOR" : "ÉVÉNEMENT";
                      return <article className={"event-entry event-" + entry.outcome} key={entry.id}>
                        <div className="event-index">{String(entry.sequence).padStart(2, "0")}</div>
                        <div className="event-entry-main"><div className="event-meta"><span>JOUR {entry.day} · {getPhaseLabel(entry.phase)}</span><b>{outcomeLabel}</b></div><h3>{entry.title}</h3><p>{entry.text}</p><small>{names.join(" · ")}{entry.giftCost ? " · " + entry.giftCost.toLocaleString("fr-FR") + " crédits" : ""}</small>{entry.outcome === "cadeau_sponsor" && <span className="event-parachute-tag">✧ PARACHUTE ARGENTÉ · {entry.mentorName}</span>}</div>
                      </article>;
                    })}
                  </div>
                </section>
              </>
            )}
          </div>
        )}


        {activeTab === "settings" && (
          <div className="content settings-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">RÉGIE DU CAPITOLE · PARAMÈTRES DE L’ÉDITION</div>
                <h1>Paramètres de la <em>diffusion.</em></h1>
                <p>Les valeurs initiales du projet sont conservees ici.</p>
              </div>
            </div>

            <section className="regie-console-hero" aria-label="État de la régie">
              <div className="regie-console-title"><span>CAPITOL TV · SALLE DES MAÎTRES DU JEU</span><strong>CONSOLE DE DIFFUSION</strong><small>ÉDITION 50 · PANEM</small></div>
              <div className="regie-instruments">
                <div className="regie-instrument"><span>TRIBUTS PRÉVUS</span><strong>{String(game.settings.tributeLimit).padStart(2, "0")}</strong><i style={{ "--meter-value": Math.min(100, game.settings.tributeLimit / 48 * 100) + "%" } as CSSProperties} /></div>
                <div className="regie-instrument"><span>SECTEURS</span><strong>12</strong><i style={{ "--meter-value": "100%" } as CSSProperties} /></div>
                <div className="regie-instrument"><span>INTERVALLE</span><strong>{game.settings.eventIntervalSeconds}<small>SEC</small></strong><i style={{ "--meter-value": Math.max(8, Math.min(60, game.settings.eventIntervalSeconds)) / 60 * 100 + "%" } as CSSProperties} /></div>
                <div className="regie-instrument regie-instrument-status"><span>TRANSMISSION</span><strong><i /> PRÊTE</strong><small>CANAL NATIONAL 01</small></div>
              </div>
            </section>

            <section className="panel-card settings-panel">
              <div className="settings-row">
                <div><strong>Nombre de tributs</strong><p>Choisis un groupe de 2 à 48 personnages. Les autres fiches restent dans la réserve.</p></div>
                <select className="filter-select setting-select" value={game.settings.tributeLimit} onChange={(event) => configureRoster(Number(event.target.value))}>
                  {Array.from({ length: 47 }, (_, index) => <option value={index + 2} key={index}>{index + 2} tributs</option>)}
                </select>
              </div>
              <div className="settings-row">
                <div><strong>Districts de Panem</strong><p>Les 12 districts restent fixes. Chaque fiche peut être affectée librement à l'un d'eux ; plusieurs tributs peuvent venir du même district.</p></div>
                <div className="setting-value">12 districts</div>
              </div>
              <div className="settings-row">
                <div><strong>Generation de l'arene</strong><p>Une arene sera tiree aleatoirement pour chaque partie.</p></div>
                <div className="setting-value">Aleatoire</div>
              </div>
              <div className="settings-row">
                <div><strong>Mortalite</strong><p>Frequence standard des eliminations et des dangers.</p></div>
                <div className="setting-value">Normale</div>
              </div>
              <div className="settings-row">
                <div><strong>Narration automatique</strong><p>Les événements se succèdent sans clic. Tu peux suspendre le direct ou passer un événement immédiatement.</p></div>
                <label className="switch"><input type="checkbox" checked={game.settings.automaticProgression} onChange={(event) => updateSetting("automaticProgression", event.target.checked)} /><span /></label>
              </div>
              <div className="settings-row">
                <div><strong>Intervalle entre les événements</strong><p>Un délai plus long laisse le temps de lire chaque scène. Le réglage initial est de 15 secondes.</p></div>
                <select className="filter-select setting-select" value={game.settings.eventIntervalSeconds} onChange={(event) => updateSetting("eventIntervalSeconds", Number(event.target.value))}>
                  {[8, 10, 12, 15, 20, 30, 45, 60].map((seconds) => <option value={seconds} key={seconds}>{seconds} secondes</option>)}
                </select>
              </div>
              <div className="settings-row">
                <div><strong>Meteo dynamique</strong><p>La meteo influencera l'arene et certains evenements.</p></div>
                <label className="switch"><input type="checkbox" checked={game.settings.weather} onChange={(event) => updateSetting("weather", event.target.checked)} /><span /></label>
              </div>
              <div className="settings-row">
                <div><strong>Sauvegarde sur cet appareil</strong><p>Conserve les fiches dans le navigateur actuel. Ce n'est pas encore une sauvegarde en ligne.</p></div>
                <label className="switch"><input type="checkbox" checked={game.settings.autoSave} onChange={(event) => updateSetting("autoSave", event.target.checked)} /><span /></label>
              </div>
              <div className="settings-note"><strong>Textes de la diffusion</strong><p>Les textes des evenements seront rediges a l'avance. Le moteur selectionnera les textes compatibles par tirage aleatoire, sans generation de texte ni appel a une API d'IA.</p></div>
            </section>

            <section className="panel-card appearance-panel">
              <div className="section-heading">
                <div><span className="eyebrow">IDENTITÉ DE LA TRANSMISSION</span><h2>L’habillage de Panem</h2></div>
                <button className="text-button" type="button" onClick={resetAppearance}>Restaurer les valeurs initiales</button>
              </div>

              <div className="appearance-block">
                <strong>Choisir un canal visuel</strong>
                <p>Les couleurs changent immediatement pour te permettre de comparer les styles.</p>
                <div className="theme-choices">
                  <button type="button" className={siteTheme === "capitole" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("capitole")}>
                    <span className="theme-preview theme-preview-capitole"><i /><i /><i /></span>
                    <b>Capitol TV</b><small>Propagande, ivoire et bronze</small>
                  </button>
                  <button type="button" className={siteTheme === "district" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("district")}>
                    <span className="theme-preview theme-preview-district"><i /><i /><i /></span>
                    <b>District 12</b><small>Charbon, olive et cuivre</small>
                  </button>
                  <button type="button" className={siteTheme === "arena" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("arena")}>
                    <span className="theme-preview theme-preview-arena"><i /><i /><i /></span>
                    <b>Arène botanique</b><small>Sauge, végétation et sable</small>
                  </button>
                </div>
              </div>

              <div className="appearance-form">
                <label className="appearance-field">
                  <span>Nom affiche dans l'en-tete</span>
                  <input value={brandTitle} maxLength={32} onChange={(event) => setBrandTitle(event.target.value)} placeholder="L'EXPIATION" />
                </label>
                <label className="appearance-field">
                  <span>Sous-titre</span>
                  <input value={brandSubtitle} maxLength={32} onChange={(event) => setBrandSubtitle(event.target.value)} placeholder="MULTIJOUEUR" />
                </label>
                <label className="appearance-field color-field">
                  <span>Couleur d'accent personnalisee</span>
                  <input type="color" value={accentColor} onChange={(event) => setAccentColor(event.target.value)} />
                </label>
              </div>

              <div className="appearance-row">
                <div><strong>Video d'ouverture</strong><p>Afficher la sequence du Capitole a chaque chargement du site.</p></div>
                <label className="switch"><input type="checkbox" checked={introEnabled} onChange={(event) => { setIntroEnabled(event.target.checked); setIntroVisible(event.target.checked); }} /><span /></label>
              </div>
              <p className="appearance-local-note">Ces preferences sont actuellement sauvegardees sur cet appareil et dans ce navigateur. Elles ne changent pas encore l'apparence des autres visiteurs. Le reglage commun a tous sera ajoute avec les comptes et les sauvegardes partagees.</p>
            </section>

            <section className="panel-card roadmap-card">
              <span className="eyebrow">PROCHAINES CONSTRUCTIONS</span>
              <h2>Les séquences d’une édition</h2>
              <div className="roadmap-mini">
                <div className="roadmap-done"><span>01</span><div><strong>Fondation du site</strong><small>Interface, architecture et configuration</small></div><b>EN COURS</b></div>
                <div><span>02</span><div><strong>Createur de personnages</strong><small>Fiches, portraits, statistiques et relations</small></div><b>EN COURS</b></div>
                <div className="roadmap-done"><span>03</span><div><strong>Moteur narratif</strong><small>Evenements preecrits, probabilites et phases de jeu</small></div><b>EN COURS</b></div>
                <div><span>04</span><div><strong>Generateur d'arenes</strong><small>Biomes, meteo, ressources et dangers</small></div><b>A VENIR</b></div>
                <div><span>05</span><div><strong>Multijoueur</strong><small>Comptes, codes et synchronisation en direct</small></div><b>A VENIR</b></div>
                <div><span>06</span><div><strong>Finalisation</strong><small>Sauvegardes, securite, tests et deploiement</small></div><b>A VENIR</b></div>
              </div>
            </section>
          </div>
        )}

        <footer className="site-footer"><span>{brandTitle} {brandSubtitle}</span><span>CAPITOL TV · UNIS DANS LA PAIX. UNIS DANS LES JEUX.</span></footer>
      </section>

      {draft && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }}>
          <section className="editor-modal" data-district={draft.district} style={{ "--district-accent": getDistrictProfile(draft.district).accent, "--district-deep": getDistrictProfile(draft.district).deep } as CSSProperties} role="dialog" aria-modal="true" aria-labelledby="editor-title">
            <div className="modal-header">
              <div><span className="eyebrow">{isPlayer ? "TON PERSONNAGE · INSCRIPTION MULTIJOUEUR" : "ARCHIVE PANEM · DISTRICT " + String(draft.district).padStart(2, "0")}</span><h2 id="editor-title">{draft.name || "Nouveau tribut"}</h2></div>
              <button className="close-button" onClick={() => setDraft(null)} aria-label="Fermer">×</button>
            </div>
            <div className="editor-body">
              <div className="editor-identity">
                <div className="editor-portrait">{draft.portrait ? <img src={draft.portrait} alt="Portrait du tribut" /> : <span>♙</span>}</div>
                <div><strong>Portrait du tribut</strong><p>Image redimensionnee et compressee avant sauvegarde.</p><button className="button button-soft" type="button" onClick={() => portraitInput.current?.click()}>Choisir une image</button>
                  <input ref={portraitInput} className="visually-hidden" type="file" accept="image/*" onChange={handlePortrait} />
                  {draft.portrait && <button className="remove-portrait" type="button" onClick={() => updateDraftField("portrait", "")}>Retirer le portrait</button>}
                </div>
              </div>

              <div className="form-grid">
                <label className="field field-wide">Nom du personnage<input autoFocus value={draft.name} onChange={(event) => updateDraftField("name", event.target.value)} placeholder="Ex. Katniss Everdeen" maxLength={48} /></label>
                <label className="field">Age<input type="number" min="10" max="99" value={draft.age} onChange={(event) => updateDraftField("age", Math.min(99, Math.max(10, Number(event.target.value) || 10)))} /></label>
                <label className="field">District<select value={draft.district} onChange={(event) => updateDraftField("district", Number(event.target.value))}>{Array.from({ length: DISTRICT_COUNT }, (_, index) => <option value={index + 1} key={index}>District {index + 1}</option>)}</select></label>
                <label className="field">Pronoms<input value={draft.pronouns} onChange={(event) => updateDraftField("pronouns", event.target.value)} placeholder="il/elle" maxLength={24} /></label>
                {!isPlayer && <label className="field field-wide editor-participation"><input type="checkbox" checked={draft.selectedForGame} onChange={(event) => updateDraftParticipation(event.target.checked)} /> <span><strong>Inclure dans la prochaine partie</strong><small>Décoche pour garder ce personnage en réserve, sans le supprimer.</small></span></label>}
                <label className="field field-wide">Description<textarea value={draft.description} onChange={(event) => updateDraftField("description", event.target.value)} placeholder="Personnalite, histoire, apparence, motivations..." rows={3} maxLength={600} /></label>
              </div>

              <div className="editor-section">
                <div className="editor-section-heading"><div><span className="eyebrow">APTITUDES</span><h3>Statistiques</h3></div><span>De 0 a 10</span></div>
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
                <div className="editor-section-heading"><div><span className="eyebrow">PERSONNALITE</span><h3>Traits de caractere</h3></div><span>{draft.traits.length} / 3</span></div>
                <div className="trait-list">{draft.traits.map((trait) => <button type="button" key={trait} onClick={() => updateDraftField("traits", draft.traits.filter((entry) => entry !== trait))}>{trait} <b>×</b></button>)}</div>
                <div className="inline-add"><input value={traitInput} onChange={(event) => setTraitInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTrait(); } }} placeholder="Ajouter un trait (ex. Loyal)" maxLength={32} /><button className="button button-soft" type="button" onClick={addTrait} disabled={draft.traits.length >= 3}>Ajouter</button></div>
              </div>

              <div className="editor-section">
                <div className="editor-section-heading"><div><span className="eyebrow">LIENS ENTRE PERSONNAGES</span><h3>Relations</h3></div><span>{draft.relations.length} relation(s)</span></div>
                <div className="relation-list">
                  {draft.relations.map((relation) => {
                    const target = game.tributes.find((tribute) => tribute.id === relation.targetId);
                    return <div className="relation-item" key={relation.targetId}><span>{target?.name || "Tribut sans nom"}</span><small>{RELATION_LABELS[relation.type]}</small><button type="button" onClick={() => updateDraftField("relations", draft.relations.filter((entry) => entry.targetId !== relation.targetId))} aria-label="Supprimer la relation">×</button></div>;
                  })}
                  {draft.relations.length === 0 && <p className="empty-inline">Aucune relation ajoutee pour le moment.</p>}
                </div>
                <div className="relation-add">
                  <select value={relationshipTarget} onChange={(event) => setRelationshipTarget(event.target.value)}>
                    <option value="">Choisir un tribut</option>
                    {game.tributes.filter((tribute) => tribute.id !== draft.id && tribute.name.trim()).map((tribute) => <option key={tribute.id} value={tribute.id}>{tribute.name}</option>)}
                  </select>
                  <select value={relationshipType} onChange={(event) => setRelationshipType(event.target.value as RelationType)}>
                    <option value="alliance">Alliance</option><option value="amitie">Amitie</option><option value="rivalite">Rivalite</option><option value="famille">Famille</option>
                  </select>
                  <button className="button button-soft" type="button" onClick={addRelationship} disabled={!relationshipTarget}>Lier</button>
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
      <audio ref={cannonAudio} src="/audio/canon/The_Hunger_Games_Canon.mp3" preload="auto" />
      {introEnabled && introVisible && (
        <section
          className={`intro-screen crt-intro crt-phase-${introPhase}${introLeaving ? " is-leaving" : ""}`}
          data-theme={siteTheme}
          role="dialog"
          aria-modal="true"
          aria-label="Introduction de L’Expiation"
        >
          <div className="crt-tube">
            {introPhase === "broadcast" && (
              <div className="crt-broadcast">
                {introVideoSrc && !introVideoUnavailable ? (
                  <video
                    key={introVideoSrc}
                    ref={introVideo}
                    className="crt-broadcast-video"
                    autoPlay
                    muted={introMuted}
                    playsInline
                    preload="auto"
                    onPlay={() => setIntroPlaybackStarted(true)}
                    onEnded={startChannelChange}
                    onError={() => {
                      if (introVideoSrc !== "/media/Intro_HungerGames.mp4") {
                        setIntroVideoSrc("/media/Intro_HungerGames.mp4");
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
                    <span>TRANSMISSION INTERROMPUE</span>
                    <small>L’archive ne peut pas être lue sur cet appareil.</small>
                  </div>
                )}

                <div className="crt-broadcast-header" aria-hidden="true">
                  <span>CAPITOL TELEVISION</span>
                  <strong>50e ÉDITION</strong>
                </div>

                {!introPlaybackStarted && !introVideoUnavailable && (
                  <button
                    className="crt-play-button"
                    type="button"
                    onClick={() => {
                      const playback = introVideo.current?.play();
                      if (playback) void playback.catch(() => setIntroPlaybackStarted(false));
                    }}
                  >
                    Lancer la transmission
                  </button>
                )}

                <div className="crt-broadcast-controls">
                  <button
                    className="crt-sound-button"
                    type="button"
                    onClick={toggleIntroSound}
                    disabled={!introVideoSrc || introVideoUnavailable}
                    aria-label={introMuted ? "Activer le son" : "Couper le son"}
                    aria-pressed={!introMuted}
                  >
                    {introMuted ? "SON : COUPÉ" : "SON : ACTIVÉ"}
                  </button>
                  <button className="crt-skip-button" type="button" onClick={startChannelChange}>
                    Passer <span aria-hidden="true">»</span>
                  </button>
                </div>
              </div>
            )}

            {introPhase === "tuning" && (
              <div className="crt-tuning" aria-live="polite">
                <div className="crt-tuning-noise" aria-hidden="true" />
                <div className="crt-tuning-beam" aria-hidden="true" />
                <div className="crt-tuning-label">
                  <span>CHANGEMENT DE CHAÎNE</span>
                  <strong>02</strong>
                  <small>RECHERCHE DU SIGNAL</small>
                </div>
              </div>
            )}

            {introPhase === "title" && (
              <div className="crt-title-screen">
                <video
                  className="crt-title-video"
                  src="/media/Rue-fond.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                />
                <div className="crt-title-shade" aria-hidden="true" />
                <div className="crt-title-layout" ref={crtTitleLayoutRef}>
                  <div className="crt-title-identity">
                    <p className="crt-title-slogan">LE SOLEIL SE LÈVE.<br />LA MOISSON COMMENCE.</p>
                    <div className="crt-title-ornament" aria-hidden="true"><span /><i>✦</i><span /></div>
                    <h1 ref={crtTitleHeadingRef}>
                      {introTitle.slice(0, firstITitleIndex)}
                      <span className="crt-title-entry-anchor" ref={crtTitleFirstIRef}>{introTitle.slice(firstITitleIndex, firstITitleIndex + 1)}</span>
                      {introTitle.slice(firstITitleIndex + 1)}
                    </h1>


                  </div>
                  <button
                    className="crt-entry-image-button"
                    type="button"
                    style={crtEntryButtonStyle}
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

                <div className="crt-title-footer" ref={crtTitleFooterRef}>
                  <span>PANEM · TRANSMISSION OFFICIELLE</span>
                  <span className="crt-channel-label">CH 02 · PANEM</span>
                </div>
              </div>
            )}
          </div>

          <div className="crt-glass-reflection" aria-hidden="true" />
          <div className="crt-scanlines" aria-hidden="true" />
          <div className="crt-rgb-fringe" aria-hidden="true" />
          <div className="crt-vignette" aria-hidden="true" />
        </section>
      )}
    </main>
  );
}
