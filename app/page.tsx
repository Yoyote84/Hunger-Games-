"use client";

import { ChangeEvent, CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { compressPortrait } from "@/lib/image";
import { chooseIntroVideo } from "@/lib/intro";
import { SPONSOR_GIFTS, contributeToTribute, getSponsorGift, getSponsorGiftPrice, sendSponsorGift } from "@/lib/sponsorship";
import {
  createId,
  createInitialGame,
  DISTRICT_COUNT,
  emptyTribute,
  GameState,
  parseGame,
  RelationType,
  STAT_DEFINITIONS,
  StatKey,
  Tribute,
  STORAGE_KEY
} from "@/lib/model";
import { advanceSimulation, getPhaseLabel, startSimulation } from "@/lib/narrative";

type Tab = "dashboard" | "foundation" | "tributes" | "simulation" | "sponsors" | "settings";

const SPONSOR_PROFILE_KEY = "hunger-games-sponsor-profile:v1";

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
  const [brandTitle, setBrandTitle] = useState("HUNGER GAMES");
  const [brandSubtitle, setBrandSubtitle] = useState("MULTIPLAYER");
  const [introEnabled, setIntroEnabled] = useState(true);
  const [appearanceReady, setAppearanceReady] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);
  const [introMuted, setIntroMuted] = useState(true);
  const [autoPaused, setAutoPaused] = useState(false);
  const [cannonSoundEnabled, setCannonSoundEnabled] = useState(false);
  const [introVideoUnavailable, setIntroVideoUnavailable] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string | null>(null);
  const [sponsorProfile, setSponsorProfile] = useState({ name: "Habitant du Capitole", credits: 15000 });
  const [sponsorProfileReady, setSponsorProfileReady] = useState(false);
  const [sponsorTributeId, setSponsorTributeId] = useState("");
  const [sponsorContributionAmount, setSponsorContributionAmount] = useState(1000);
  const [mentorDistrict, setMentorDistrict] = useState(12);
  const [mentorTributeId, setMentorTributeId] = useState("");
  const [mentorGiftId, setMentorGiftId] = useState("water_bottle");
  const introVideo = useRef<HTMLVideoElement | null>(null);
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
        if (typeof appearance.brandTitle === "string") setBrandTitle(appearance.brandTitle.slice(0, 32));
        if (typeof appearance.brandSubtitle === "string") setBrandSubtitle(appearance.brandSubtitle.slice(0, 32));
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
    try {
      const storedSponsor = window.localStorage.getItem(SPONSOR_PROFILE_KEY);
      if (storedSponsor) {
        const profile = JSON.parse(storedSponsor) as { name?: unknown; credits?: unknown };
        setSponsorProfile({
          name: typeof profile.name === "string" && profile.name.trim() ? profile.name.slice(0, 32) : "Habitant du Capitole",
          credits: typeof profile.credits === "number" && Number.isFinite(profile.credits) ? Math.min(1000000, Math.max(0, Math.floor(profile.credits))) : 15000
        });
      }
    } catch {
      setNotice("Le profil de sponsor local n'a pas pu être lu. Un nouveau portefeuille fictif est chargé.");
    }
    setSponsorProfileReady(true);
  }, []);

  useEffect(() => {
    if (!sponsorProfileReady) return;
    try {
      window.localStorage.setItem(SPONSOR_PROFILE_KEY, JSON.stringify({
        name: sponsorProfile.name.slice(0, 32),
        credits: sponsorProfile.credits
      }));
    } catch {
      setNotice("Impossible de sauvegarder le portefeuille sponsor sur cet appareil.");
    }
  }, [sponsorProfile, sponsorProfileReady]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (game.settings.autoSave) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      setNotice("Stockage local plein : exporte tes tributs pour conserver une copie.");
    }
  }, [game, ready]);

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

  function resetAppearance() {
    setSiteTheme("capitole");
    setAccentColor("#d5a35e");
    setBrandTitle("HUNGER GAMES");
    setBrandSubtitle("MULTIPLAYER");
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
  const sponsorEligibleTributes = simulation
    ? game.tributes.filter((tribute) => livingIds.has(tribute.id))
    : [];
  const selectedSponsorTributeId = sponsorEligibleTributes.some((tribute) => tribute.id === sponsorTributeId)
    ? sponsorTributeId
    : sponsorEligibleTributes[0]?.id ?? "";
  const sponsorTargetTribute = sponsorEligibleTributes.find((tribute) => tribute.id === selectedSponsorTributeId);
  const mentorEligibleTributes = sponsorEligibleTributes.filter((tribute) => tribute.district === mentorDistrict);
  const selectedMentorTributeId = mentorEligibleTributes.some((tribute) => tribute.id === mentorTributeId)
    ? mentorTributeId
    : mentorEligibleTributes[0]?.id ?? "";
  const mentorTargetTribute = mentorEligibleTributes.find((tribute) => tribute.id === selectedMentorTributeId);
  const currentMentorName = simulation?.sponsorship.mentors[String(mentorDistrict)]
    ?? (mentorDistrict === 12 ? "Haymitch Abernathy" : "Mentor du District " + mentorDistrict);
  const selectedSponsorGift = getSponsorGift(mentorGiftId) ?? SPONSOR_GIFTS[0];
  const currentSponsorGiftPrice = simulation ? getSponsorGiftPrice(selectedSponsorGift.id, simulation.day) : selectedSponsorGift.basePrice;
  const mentorAvailableFunds = simulation && mentorTargetTribute
    ? simulation.sponsorship.fundsByTribute[mentorTargetTribute.id] ?? 0
    : 0;

  const visibleTributes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return game.tributes.filter((tribute) => {
      const matchesName = !query || tribute.name.toLocaleLowerCase("fr").includes(query);
      const matchesDistrict = districtFilter === "all" || String(tribute.district) === districtFilter;
      return matchesName && matchesDistrict;
    });
  }, [game.tributes, search, districtFilter]);

  function openEditor(tribute: Tribute) {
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

  function saveDraft() {
    if (!draft) return;
    if (!draft.name.trim()) {
      setFormError("Donne un nom a ce tribut avant de l'enregistrer.");
      return;
    }
    const saved = { ...draft, name: draft.name.trim() };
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

  function closeIntro() {
    if (introVideo.current) introVideo.current.pause();
    setIntroVisible(false);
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

  function contributeSponsorCredits() {
    if (!simulation || !sponsorTargetTribute) {
      setNotice("Aucun tribut vivant n'est disponible pour recevoir un soutien.");
      return;
    }
    const amount = Math.floor(Number(sponsorContributionAmount));
    if (!Number.isFinite(amount) || amount < 100 || amount > sponsorProfile.credits) {
      setNotice("Choisis un don d'au moins 100 crédits, sans dépasser ton portefeuille.");
      return;
    }
    try {
      const nextSimulation = contributeToTribute(simulation, sponsorTargetTribute.id, sponsorProfile.name, amount);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      setSponsorProfile((current) => ({ ...current, credits: current.credits - amount }));
      setNotice(amount.toLocaleString("fr-FR") + " crédits versés au fonds de " + sponsorTargetTribute.name + ".");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le don n'a pas pu être enregistré.");
    }
  }

  function updateMentorName(value: string) {
    setGame((current) => {
      if (!current.simulation) return current;
      return {
        ...current,
        simulation: {
          ...current.simulation,
          sponsorship: {
            ...current.simulation.sponsorship,
            mentors: { ...current.simulation.sponsorship.mentors, [String(mentorDistrict)]: value.slice(0, 48) }
          }
        }
      };
    });
  }

  function dispatchSponsorGift() {
    if (!simulation || !mentorTargetTribute) {
      setNotice("Aucun tribut vivant de ce district ne peut recevoir de colis.");
      return;
    }
    try {
      const nextSimulation = sendSponsorGift(simulation, mentorTargetTribute, selectedSponsorGift.id, currentMentorName);
      setGame((current) => ({ ...current, simulation: nextSimulation }));
      playParachuteSound();
      setNotice("Colis expédié par " + currentMentorName + " : " + selectedSponsorGift.name + ".");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le colis n'a pas pu être envoyé.");
    }
  }

  function advanceGame() {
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
    if (!ready || !game.settings.automaticProgression || autoPaused || !game.simulation || game.simulation.status !== "running") return;
    const timer = window.setTimeout(advanceGame, game.settings.eventIntervalSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [ready, game.settings.automaticProgression, game.settings.eventIntervalSeconds, autoPaused, game.simulation, game.tributes]);

  const editorIsExisting = draft ? game.tributes.some((tribute) => tribute.id === draft.id) : false;

  return (
    <main className="app-shell" data-theme={siteTheme} style={appearanceStyle}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">H</div>
          <div>
            <strong>{brandTitle || "HUNGER GAMES"}</strong>
            <span>{brandSubtitle || "MULTIPLAYER"}</span>
          </div>
        </div>

        <div className="season-label">ESPACE DE SIMULATION</div>
        <nav className="main-nav" aria-label="Navigation principale">
          <button className={activeTab === "dashboard" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("dashboard")}>
            <span className="nav-icon">⌂</span> Accueil
          </button>
          <button className={activeTab === "foundation" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("foundation")}>
            <span className="nav-icon">▦</span> Fondation
          </button>
          <button className={activeTab === "tributes" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("tributes")}>
            <span className="nav-icon">♙</span> Mes tributs
            <span className="nav-count">{game.tributes.length}</span>
          </button>
          <button className={activeTab === "simulation" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("simulation")}>
            <span className="nav-icon">✦</span> Simulation
            {simulation && <span className="nav-count">{livingTributes.length}</span>}
          </button>
          <button className={activeTab === "sponsors" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("sponsors")}>
            <span className="nav-icon">◇</span> Sponsors
            {simulation && <span className="nav-count">{simulation.sponsorship.deliveries.length}</span>}
          </button>
          <button className={activeTab === "settings" ? "nav-item active" : "nav-item"} onClick={() => setActiveTab("settings")}>
            <span className="nav-icon">⚙</span> Configuration
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sync-indicator"><span className="status-dot" /> Sauvegarde locale</div>
          <p>La synchronisation multijoueur sera activee a l'etape 5.</p>
          <div className="version-label">VERSION 0.5.0 · GÉNÉRATEUR D’ARÈNES</div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">LES JEUX <span>/</span> {activeTab === "dashboard" ? "TABLEAU DE BORD" : activeTab === "foundation" ? "FONDATION" : activeTab === "tributes" ? "TRIBUTS" : activeTab === "simulation" ? "SIMULATION" : activeTab === "sponsors" ? "SPONSORS" : "PARAMETRES"}</div>
          <div className="topbar-right">
            <span className="save-label"><span className="status-dot" /> {ready ? "Sauvegarde active" : "Chargement..."}</span>
            <span className="avatar-organizer">O</span>
            <span className="organizer-name">Organisateur</span>
          </div>
        </header>

        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Fermer le message">×</button>
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">BIENVENUE DANS L'ARENE</div>
                <h1>Prepare tes <em>Jeux.</em></h1>
                <p>Compose les tributs et configure la prochaine simulation.</p>
              </div>
              <button className="button button-primary" onClick={() => setActiveTab("tributes")}>Composer les tributs <span>→</span></button>
            </div>

            <div className="stats-grid">
              <article className="metric-card">
                <span className="metric-caption">TRIBUTS NOMMES</span>
                <div className="metric-value">{String(namedCount).padStart(2, "0")}<small> / {game.settings.tributeLimit}</small></div>
                <div className="metric-foot">{slotsToFill === 0 && selectedCount === game.settings.tributeLimit ? "Tous les participants sont prêts" : slotsToFill + " fiche(s) à personnaliser"}</div>
              </article>
              <article className="metric-card">
                <span className="metric-caption">DISTRICTS</span>
                <div className="metric-value">{DISTRICT_COUNT}</div>
                <div className="metric-foot">Les 12 districts de Panem sont disponibles</div>
              </article>
              <article className="metric-card">
                <span className="metric-caption">MORTALITE</span>
                <div className="metric-value metric-word">Normale</div>
                <div className="metric-foot">Parametre initial de la simulation</div>
              </article>
              <article className="metric-card">
                <span className="metric-caption">ETAT DE LA PARTIE</span>
                <div className="metric-value metric-word">{!simulation ? "Preparation" : simulation.status === "finished" ? "Terminee" : "En cours"}</div>
                <div className="metric-foot"><span className="mini-dot" /> {!simulation ? "Partie non demarree" : "Jour " + simulation.day + " · " + livingTributes.length + " survivant(s)"}</div>
              </article>
            </div>

            <div className="dashboard-columns">
              <section className="panel-card roster-panel">
                <div className="section-heading">
                  <div><span className="eyebrow">PARTICIPANTS</span><h2>{game.settings.tributeLimit} emplacements retenus</h2></div>
                  <button className="text-button" onClick={() => setActiveTab("tributes")}>Tout afficher →</button>
                </div>
                <div className="roster-grid">
                  {game.tributes.filter((tribute) => tribute.selectedForGame).slice(0, 12).map((tribute, index) => (
                    <button className="roster-slot" key={tribute.id} onClick={() => openEditor(tribute)}>
                      <span className="slot-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="slot-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : "♙"}</span>
                      <span className="slot-copy"><strong>{tribute.name || "Emplacement libre"}</strong><small>District {tribute.district}</small></span>
                      <span className={tribute.name ? "slot-state filled" : "slot-state"}>{tribute.name ? "PRET" : "A CREER"}</span>
                    </button>
                  ))}
                </div>
              </section>

              <aside className="panel-card arena-card">
                <div className="arena-art"><div className="arena-sun" /><div className="arena-tree tree-one" /><div className="arena-tree tree-two" /><div className="arena-tree tree-three" /><span>{simulation ? "ARÈNE TIRÉE AU SORT" : "APERÇU ALÉATOIRE"}</span></div>
                <div className="arena-info">
                  <span className="eyebrow">{simulation ? "ARÈNE ACTUELLE" : "PROCHAINE ARÈNE"}</span>
                  <h2>{simulation ? simulation.arena.biomeName : "12 biomes possibles"}</h2>
                  <p>{simulation ? simulation.arena.arenaName + " · " + simulation.arena.weather.label : "Chaque partie reçoit un biome, des ressources, des dangers et une météo propres au tirage."}</p>
                  <div className="arena-tags"><span>12 biomes</span><span>{game.settings.weather ? "Météo dynamique" : "Météo désactivée"}</span></div>
                </div>
              </aside>
            </div>

            <section className="preparation-strip">
              <div className="strip-icon">✦</div>
              <div><strong>{simulation ? "La simulation est " + (simulation.status === "finished" ? "terminee." : "en cours.") : "La preparation est en cours."}</strong><p>{simulation ? "Les evenements restent sous le controle de l'organisateur." : "Personnalise les {game.settings.tributeLimit} participants avant de lancer les Jeux."}</p></div>
              <button className="button button-outline" onClick={() => setActiveTab(simulation ? "simulation" : "tributes")}>{simulation ? "Voir la simulation" : "Préparer les tributs"}</button>
            </section>
          </div>
        )}

        {activeTab === "foundation" && (
          <div className="content foundation-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ETAPE 1 / 6 · FONDATION DU SITE</div>
                <h1>Le centre de <em>controle.</em></h1>
                <p>La base des Jeux reste accessible independamment du createur de personnages.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("dashboard")}>Retour a l'accueil</button>
            </div>

            <section className="foundation-banner">
              <div className="foundation-banner-mark">H</div>
              <div>
                <span className="eyebrow">HUNGER GAMES MULTIPLAYER</span>
                <h2>Une partie. Un groupe choisi. Une arene.</h2>
                <p>Choisis le nombre de participants et de districts sans supprimer les personnages conservés en réserve.</p>
              </div>
            </section>

            <div className="foundation-grid">
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">⌂</span>
                <span className="eyebrow">01 · ACCUEIL</span>
                <h3>Tableau de bord</h3>
                <p>Vue d'ensemble de la preparation, des participants, de l'arene et de l'etat de la partie.</p>
                <button className="text-button" onClick={() => setActiveTab("dashboard")}>Ouvrir le tableau de bord →</button>
              </article>
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">♙</span>
                <span className="eyebrow">02 · PERSONNAGES</span>
                <h3>Gestion des tributs</h3>
                <p>Les fiches, portraits, statistiques, traits et relations sont geres dans une section dediee.</p>
                <button className="text-button" onClick={() => setActiveTab("tributes")}>Ouvrir les tributs →</button>
              </article>
              <article className="panel-card foundation-card">
                <span className="foundation-symbol">⚙</span>
                <span className="eyebrow">03 · REGLES</span>
                <h3>Configuration des Jeux</h3>
                <p>Les reglages de depart sont fixes et consultables sans entrer dans le createur.</p>
                <button className="text-button" onClick={() => setActiveTab("settings")}>Voir la configuration →</button>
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
                <span className="eyebrow">ARCHITECTURE TECHNIQUE</span>
                <h2>Une base evolutive</h2>
                <div className="architecture-list">
                  <div><b>01</b><span><strong>Next.js</strong><small>Interface et rendu du site</small></span><i>En place</i></div>
                  <div><b>02</b><span><strong>TypeScript</strong><small>Modeles et logique applicative</small></span><i>En place</i></div>
                  <div><b>03</b><span><strong>Supabase / PostgreSQL</strong><small>Comptes et sauvegardes partagees</small></span><i>A connecter</i></div>
                  <div><b>04</b><span><strong>Supabase Realtime</strong><small>Synchronisation de la partie</small></span><i>A l'etape 5</i></div>
                </div>
              </section>
              <section className="panel-card foundation-lower-card">
                <span className="eyebrow">REGLES DE CONCEPTION</span>
                <h2>Ce qui ne changera pas</h2>
                <ul className="foundation-principles">
                  <li><b>✓</b> Interface integralement en francais</li>
                  <li><b>✓</b> Aucune intelligence artificielle narrative</li>
                  <li><b>✓</b> Evenements rediges a l'avance</li>
                  <li><b>✓</b> Moteur base sur des regles et le hasard</li>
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
                <div className="foundation-step"><b>05</b><strong>Multijoueur</strong><small>Realtime et inscriptions</small><span>A venir</span></div>
                <div className="foundation-step"><b>06</b><strong>Finalisation</strong><small>Tests et deploiement</small><span>A venir</span></div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "tributes" && (
          <div className="content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ETAPE 2 · CREATION DES PERSONNAGES</div>
                <h1>Les <em>tributs.</em></h1>
                <p>Chaque personnage possede son identite, ses aptitudes et ses relations.</p>
              </div>
              <button className="button button-primary" onClick={addTribute} disabled={game.tributes.length >= 48}>＋ Ajouter un personnage</button>
            </div>

            <div className="toolbar">
              <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un personnage..." /></label>
              <select className="filter-select" value={districtFilter} onChange={(event) => setDistrictFilter(event.target.value)} aria-label="Filtrer par district">
                <option value="all">Tous les districts</option>
                {Array.from({ length: DISTRICT_COUNT }, (_, index) => <option value={String(index + 1)} key={index}>District {index + 1}</option>)}
              </select>
              <div className="toolbar-spacer" />
              <button className="button button-soft" onClick={exportTributes}>↓ Exporter</button>
              <button className="button button-soft" onClick={() => importInput.current?.click()}>↑ Importer</button>
              <input ref={importInput} className="visually-hidden" type="file" accept="application/json,.json" onChange={importTributes} />
            </div>

            <div className="roster-summary"><span><strong>{namedCount}</strong> / {game.settings.tributeLimit} participants nommés</span><span>{selectedCount} retenu(s) · {reserveCount} en réserve · {visibleTributes.length} fiche(s) affichée(s)</span></div>
            <div className="tribute-grid">
              {visibleTributes.map((tribute, index) => (
                <button className="tribute-card" key={tribute.id} onClick={() => openEditor(tribute)}>
                  <div className="tribute-card-top">
                    <span className="district-pill">DISTRICT {String(tribute.district).padStart(2, "0")}</span>
                    <span className={tribute.selectedForGame ? (tribute.name ? "card-status complete" : "card-status") : "card-status reserve"}>{tribute.selectedForGame ? (tribute.name ? "PARTICIPANT" : "A COMPLETER") : "EN RESERVE"}</span>
                  </div>
                  <div className="tribute-identity">
                    <div className="tribute-portrait">{tribute.portrait ? <img src={tribute.portrait} alt="" /> : "♙"}</div>
                    <div><strong>{tribute.name || "Emplacement libre"}</strong><span>{tribute.age} ans · {tribute.pronouns}</span></div>
                  </div>
                  <div className="stat-preview">
                    {STAT_DEFINITIONS.map((stat) => <div key={stat.key} title={stat.label}><span>{stat.label.slice(0, 3).toUpperCase()}</span><strong>{tribute.stats[stat.key]}</strong></div>)}
                  </div>
                  <div className="trait-preview">{tribute.traits.length ? tribute.traits.map((trait) => <span key={trait}>{trait}</span>) : <span className="muted-trait">Aucun trait defini</span>}</div>
                  <div className="card-footer"><span>{tribute.relations.length} relation(s)</span><span>Modifier la fiche →</span></div>
                </button>
              ))}
            </div>
            {visibleTributes.length === 0 && <div className="empty-state">Aucun tribut ne correspond a cette recherche.</div>}
          </div>
        )}


        {activeTab === "simulation" && (
          <div className="content simulation-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ETAPE 4 / 6 · GÉNÉRATEUR D’ARÈNES</div>
                <h1>Le cours des <em>Jeux.</em></h1>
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
                  <button className="button button-primary simulation-launch-button" onClick={launchSimulation} disabled={!canLaunchSimulation}>Lancer les Jeux <span>→</span></button>
                  <p className="simulation-local-note">Défilement automatique : un événement toutes les {game.settings.eventIntervalSeconds} secondes. La pause et le passage manuel restent disponibles. La synchronisation entre appareils arrivera à l'étape 5.</p>
                </section>
                <section className="panel-card simulation-rules-card">
                  <span className="eyebrow">DÉROULEMENT PRÉVU</span>
                  <div className="phase-preview"><b>01</b><div><strong>Bain de sang</strong><small>Ouverture et premiers événements</small></div></div>
                  <div className="phase-preview"><b>02</b><div><strong>Journée</strong><small>Déplacements, ressources et rencontres</small></div></div>
                  <div className="phase-preview"><b>03</b><div><strong>Nuit</strong><small>Repos, alliances et dangers</small></div></div>
                  <div className="phase-preview"><b>04</b><div><strong>Ravitaillement</strong><small>Colis et affrontements périodiques</small></div></div>
                  <div className="phase-preview"><b>05</b><div><strong>Finale</strong><small>Déclenchée automatiquement à trois survivants</small></div></div>
                  <div className="simulation-rule-note"><strong>Arène vivante</strong><p>Les ressources peuvent rejoindre le sac d’un tribut. Les dangers du biome et la météo du jour rendent certains événements plus probables. Tous les textes restent préécrits.</p></div>
                </section>
              </div>
            ) : (
              <>
                <section className="simulation-command-panel panel-card">
                  <div className="simulation-command-copy">
                    <span className="eyebrow">{simulation.status === "finished" ? "ÉDITION TERMINÉE" : "JOUR " + String(simulation.day).padStart(2, "0") + " · " + getPhaseLabel(simulation.phase).toUpperCase()}</span>
                    <h2>{simulation.status === "finished" ? "Le vainqueur est connu." : getPhaseLabel(simulation.phase) + " : la partie continue."}</h2>
                    <p>{simulation.status === "finished" ? "La chronologie complète est conservée dans l'historique local de cette partie." : game.settings.automaticProgression ? (autoPaused ? "La narration est en pause. Reprends le direct ou passe un événement." : `La narration avance automatiquement toutes les ${game.settings.eventIntervalSeconds} secondes.`) : "Le défilement automatique est désactivé : utilise le bouton pour révéler chaque événement."}</p>
                  </div>
                  <div className="simulation-command-actions">
                    <button className="button button-primary" onClick={advanceGame} disabled={simulation.status !== "running"}>{simulation.status === "finished" ? "Simulation terminée" : "Passer l'événement maintenant →"}</button>
                    {game.settings.automaticProgression && <button className="button button-soft" onClick={() => setAutoPaused((paused) => !paused)} disabled={simulation.status !== "running"}>{autoPaused ? "Reprendre la narration" : "Mettre en pause"}</button>}
                    <button className="button button-soft" onClick={toggleCannonSound}>{cannonSoundEnabled ? "Canon activé · Couper le son" : "Activer le son du canon"}</button>
                    <button className="text-button" onClick={resetSimulation}>Réinitialiser la partie</button>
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

                <section className="panel-card simulation-arena-card">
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


        {activeTab === "sponsors" && (
          <div className="content sponsor-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">LE CAPITOLE · MÉCÉNAT DES JEUX</div>
                <h1>Les <em>sponsors.</em></h1>
                <p>Les habitants soutiennent leurs favoris. Les mentors contrôlent les fonds et choisissent le moment des livraisons.</p>
              </div>
              <button className="button button-outline" onClick={() => setActiveTab("simulation")}>Retour à la simulation</button>
            </div>

            <section className="sponsor-intro panel-card">
              <div className="sponsor-intro-emblem">✧</div>
              <div>
                <span className="eyebrow">FONDS DE SOUTIEN DU CAPITOLE</span>
                <h2>Un cadeau peut tout changer.</h2>
                <p>Les dons sont attribués à un tribut précis. Son mentor décide quand acheter un article et le faire descendre dans l'arène. Le coût augmente chaque jour.</p>
              </div>
              <div className="sponsor-wallet">
                <small>TON PORTEFEUILLE</small>
                <strong>{sponsorProfile.credits.toLocaleString("fr-FR")}</strong>
                <span>crédits capitoliens</span>
              </div>
            </section>

            {!simulation ? (
              <section className="panel-card sponsor-locked">
                <span className="eyebrow">LES JEUX N'ONT PAS COMMENCÉ</span>
                <h2>Les sponsors attendent le signal.</h2>
                <p>Lance une partie pour permettre aux joueurs de choisir leur tribut favori et de financer son fonds de soutien.</p>
                <button className="button button-primary" onClick={() => setActiveTab("simulation")}>Ouvrir la simulation</button>
              </section>
            ) : (
              <>
                <div className="sponsor-columns">
                  <section className="panel-card sponsor-panel">
                    <div className="section-heading">
                      <div><span className="eyebrow">01 · CITOYEN DU CAPITOLE</span><h2>Soutenir un tribut</h2></div>
                      <span className="sponsor-status">JOUEUR SPONSOR</span>
                    </div>
                    <label className="sponsor-field">Nom du sponsor
                      <input value={sponsorProfile.name} maxLength={32} onChange={(event) => setSponsorProfile((current) => ({ ...current, name: event.target.value }))} placeholder="Ton nom au Capitole" />
                    </label>
                    <label className="sponsor-field">Ton tribut favori
                      <select value={selectedSponsorTributeId} onChange={(event) => setSponsorTributeId(event.target.value)} disabled={sponsorEligibleTributes.length === 0}>
                        {sponsorEligibleTributes.map((tribute) => <option value={tribute.id} key={tribute.id}>{tribute.name} · District {tribute.district}</option>)}
                      </select>
                    </label>
                    <div className="sponsor-target-card">
                      {sponsorTargetTribute?.portrait ? <img src={sponsorTargetTribute.portrait} alt="" /> : <span>♙</span>}
                      <div><strong>{sponsorTargetTribute?.name ?? "Aucun tribut disponible"}</strong><small>{sponsorTargetTribute ? "District " + sponsorTargetTribute.district + " · " + (simulation.roster.find((entry) => entry.tributeId === sponsorTargetTribute.id)?.condition === "blesse" ? "Blessé" : "Indemne") : "Tous les tributs ont été éliminés."}</small></div>
                    </div>
                    <label className="sponsor-field">Montant de ton don
                      <input type="number" min="100" max={Math.max(100, sponsorProfile.credits)} step="100" value={sponsorContributionAmount} onChange={(event) => setSponsorContributionAmount(Math.max(0, Math.floor(Number(event.target.value) || 0)))} />
                    </label>
                    <div className="sponsor-donation-preview"><span>Ton solde après ce don</span><strong>{Math.max(0, sponsorProfile.credits - sponsorContributionAmount).toLocaleString("fr-FR")} crédits</strong></div>
                    <button className="button button-primary sponsor-action" onClick={contributeSponsorCredits} disabled={simulation.status !== "running" || !sponsorTargetTribute || sponsorProfile.credits < 100 || sponsorContributionAmount < 100 || sponsorContributionAmount > sponsorProfile.credits}>Verser au fonds du tribut <span>→</span></button>
                    <p className="sponsor-help">Chaque appareil possède actuellement son propre profil local de sponsor. Les comptes et dons partagés entre joueurs arriveront avec la synchronisation multijoueur de l'étape 5.</p>
                  </section>

                  <section className="panel-card sponsor-panel mentor-panel">
                    <div className="section-heading">
                      <div><span className="eyebrow">02 · ESPACE DES MENTORS</span><h2>Préparer un colis</h2></div>
                      <span className="sponsor-status mentor-status">DÉCISION DU MENTOR</span>
                    </div>
                    <label className="sponsor-field">District pris en charge
                      <select value={mentorDistrict} onChange={(event) => { setMentorDistrict(Number(event.target.value)); setMentorTributeId(""); }}>
                        {Array.from({ length: DISTRICT_COUNT }, (_, index) => <option value={index + 1} key={index}>District {index + 1}</option>)}
                      </select>
                    </label>
                    <label className="sponsor-field">Nom du mentor
                      <input value={currentMentorName} maxLength={48} onChange={(event) => updateMentorName(event.target.value)} />
                    </label>
                    <label className="sponsor-field">Tribut à aider
                      <select value={selectedMentorTributeId} onChange={(event) => setMentorTributeId(event.target.value)} disabled={mentorEligibleTributes.length === 0}>
                        {mentorEligibleTributes.map((tribute) => <option value={tribute.id} key={tribute.id}>{tribute.name}</option>)}
                      </select>
                    </label>
                    {mentorEligibleTributes.length === 0 ? (
                      <div className="sponsor-empty-mentor">Aucun tribut vivant de ce district n'est actuellement dans l'arène.</div>
                    ) : (
                      <>
                        <div className="mentor-fund-line"><span>Fonds disponibles pour ce tribut</span><strong>{mentorAvailableFunds.toLocaleString("fr-FR")} crédits</strong></div>
                        <label className="sponsor-field">Catalogue des cadeaux
                          <select value={selectedSponsorGift.id} onChange={(event) => setMentorGiftId(event.target.value)}>
                            {SPONSOR_GIFTS.map((gift) => <option value={gift.id} key={gift.id}>{gift.name} · {gift.category}</option>)}
                          </select>
                        </label>
                        <p className="sponsor-gift-description">{selectedSponsorGift.description}</p>
                        <div className="sponsor-price-box">
                          <div><small>PRIX INITIAL</small><strong>{selectedSponsorGift.basePrice.toLocaleString("fr-FR")}</strong></div>
                          <div><small>PRIX AU JOUR {simulation.day}</small><strong>{currentSponsorGiftPrice.toLocaleString("fr-FR")}</strong></div>
                          <span>+28 % par jour composé</span>
                        </div>
                        <button className="button button-primary sponsor-action" onClick={dispatchSponsorGift} disabled={simulation.status !== "running" || mentorAvailableFunds < currentSponsorGiftPrice}>Envoyer par parachute argenté <span>✧</span></button>
                        {mentorAvailableFunds < currentSponsorGiftPrice && <p className="sponsor-help">Le fonds est insuffisant pour cet article. Le mentor peut attendre de nouveaux dons ou choisir un colis moins cher.</p>}
                      </>
                    )}
                    <p className="sponsor-help">Chaque district possède son propre mentor. Le mentor dépense uniquement les fonds attribués au tribut choisi ; il peut attendre pour envoyer le colis au meilleur moment.</p>
                  </section>
                </div>

                <div className="sponsor-columns sponsor-history-columns">
                  <section className="panel-card sponsor-panel">
                    <div className="section-heading"><div><span className="eyebrow">SOUTIEN DU PUBLIC</span><h2>Derniers dons reçus</h2></div><span className="simulation-count">{simulation.sponsorship.contributions.length} don(s)</span></div>
                    {simulation.sponsorship.contributions.length ? (
                      <div className="sponsor-history-list">
                        {[...simulation.sponsorship.contributions].reverse().slice(0, 8).map((entry) => {
                          const tribute = game.tributes.find((item) => item.id === entry.tributeId);
                          return <div className="sponsor-history-row" key={entry.id}><span className="sponsor-history-icon">◇</span><div><strong>{entry.sponsorName}</strong><small>Jour {entry.day} · Pour {tribute?.name ?? "un tribut"}</small></div><b>+{entry.amount.toLocaleString("fr-FR")}</b></div>;
                        })}
                      </div>
                    ) : <p className="empty-inline">Aucun sponsor n'a encore effectué de don.</p>}
                  </section>
                  <section className="panel-card sponsor-panel">
                    <div className="section-heading"><div><span className="eyebrow">LIVRAISONS DANS L'ARÈNE</span><h2>Parachutes expédiés</h2></div><span className="simulation-count">{simulation.sponsorship.deliveries.length} colis</span></div>
                    {simulation.sponsorship.deliveries.length ? (
                      <div className="sponsor-history-list">
                        {[...simulation.sponsorship.deliveries].reverse().slice(0, 8).map((entry) => {
                          const tribute = game.tributes.find((item) => item.id === entry.tributeId);
                          return <div className="sponsor-history-row sponsor-delivery-row" key={entry.id}><span className="sponsor-parachute">🪂</span><div><strong>{entry.giftName}</strong><small>Jour {entry.day} · {tribute?.name ?? "Tribut"} · {entry.mentorName}</small></div><b>{entry.cost.toLocaleString("fr-FR")}</b></div>;
                        })}
                      </div>
                    ) : <p className="empty-inline">Aucun cadeau n'a encore été envoyé dans l'arène.</p>}
                  </section>
                </div>
              </>
            )}

            <section className="panel-card sponsor-catalog">
              <div className="section-heading"><div><span className="eyebrow">ARCHIVES DES JEUX</span><h2>Catalogue des cadeaux sponsors</h2></div><span className="simulation-count">{SPONSOR_GIFTS.length} articles</span></div>
              <p className="sponsor-catalog-note">Le catalogue rassemble les cadeaux nommés dans les différentes éditions et les catégories d'aide citées dans les récits. Le même catalogue est disponible aux mentors de tous les districts.</p>
              <div className="sponsor-catalog-grid">
                {SPONSOR_GIFTS.map((gift) => (
                  <article className="sponsor-gift-card" key={gift.id}>
                    <span>{gift.category.toUpperCase()}</span>
                    <strong>{gift.name}</strong>
                    <p>{gift.description}</p>
                    <small>{gift.source}</small>
                    <b>{gift.basePrice.toLocaleString("fr-FR")} crédits · prix initial</b>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="content settings-content">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ETAPE 1 · CONFIGURATION INITIALE</div>
                <h1>Regles des <em>Jeux.</em></h1>
                <p>Les valeurs initiales du projet sont conservees ici.</p>
              </div>
            </div>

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
              <div className="settings-note"><strong>Narration sans intelligence artificielle</strong><p>Les textes des evenements seront rediges a l'avance. Le moteur selectionnera les textes compatibles par tirage aleatoire, sans generation de texte ni appel a une API d'IA.</p></div>
            </section>

            <section className="panel-card appearance-panel">
              <div className="section-heading">
                <div><span className="eyebrow">PERSONNALISATION DU SITE</span><h2>Ton identite visuelle</h2></div>
                <button className="text-button" type="button" onClick={resetAppearance}>Restaurer les valeurs initiales</button>
              </div>

              <div className="appearance-block">
                <strong>Choisir une ambiance</strong>
                <p>Les couleurs changent immediatement pour te permettre de comparer les styles.</p>
                <div className="theme-choices">
                  <button type="button" className={siteTheme === "capitole" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("capitole")}>
                    <span className="theme-preview theme-preview-capitole"><i /><i /><i /></span>
                    <b>Capitole</b><small>Rouge, bleu poudre et or</small>
                  </button>
                  <button type="button" className={siteTheme === "district" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("district")}>
                    <span className="theme-preview theme-preview-district"><i /><i /><i /></span>
                    <b>District 12</b><small>Charbon, olive et cuivre</small>
                  </button>
                  <button type="button" className={siteTheme === "arena" ? "theme-choice selected" : "theme-choice"} onClick={() => setSiteTheme("arena")}>
                    <span className="theme-preview theme-preview-arena"><i /><i /><i /></span>
                    <b>Arene florale</b><small>Sauge, rose et sable</small>
                  </button>
                </div>
              </div>

              <div className="appearance-form">
                <label className="appearance-field">
                  <span>Nom affiche dans l'en-tete</span>
                  <input value={brandTitle} maxLength={32} onChange={(event) => setBrandTitle(event.target.value)} placeholder="HUNGER GAMES" />
                </label>
                <label className="appearance-field">
                  <span>Sous-titre</span>
                  <input value={brandSubtitle} maxLength={32} onChange={(event) => setBrandSubtitle(event.target.value)} placeholder="MULTIPLAYER" />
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
              <h2>Les six etapes du projet</h2>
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

        <footer className="site-footer"><span>{brandTitle} {brandSubtitle}</span><span>Une simulation partagee, des histoires imprevisibles.</span></footer>
      </section>

      {draft && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null); }}>
          <section className="editor-modal" role="dialog" aria-modal="true" aria-labelledby="editor-title">
            <div className="modal-header">
              <div><span className="eyebrow">DOSSIER PERSONNAGE</span><h2 id="editor-title">{draft.name || "Nouveau tribut"}</h2></div>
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
                <label className="field field-wide editor-participation"><input type="checkbox" checked={draft.selectedForGame} onChange={(event) => updateDraftParticipation(event.target.checked)} /> <span><strong>Inclure dans la prochaine partie</strong><small>Décoche pour garder ce personnage en réserve, sans le supprimer.</small></span></label>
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
                {editorIsExisting && <button className="danger-text" type="button" onClick={deleteDraft}>Supprimer</button>}
                {editorIsExisting && <button className="text-button" type="button" onClick={duplicateDraft}>Dupliquer</button>}
              </div>
              <div className="modal-footer-right"><button className="button button-outline" type="button" onClick={() => setDraft(null)}>Annuler</button><button className="button button-primary" type="button" onClick={saveDraft}>Enregistrer la fiche</button></div>
            </div>
          </section>
        </div>
      )}
      <audio ref={cannonAudio} src="/audio/canon/The_Hunger_Games_Canon.mp3" preload="auto" />
      {introEnabled && introVisible && (
        <section className="intro-screen" data-theme={siteTheme} role="dialog" aria-modal="true" aria-label="Introduction des Jeux">
          <div className="intro-grain" aria-hidden="true" />
          <div className="intro-topline">
            <span>CAPITOL BROADCAST <b>·</b> PANEM</span>
            <span>ARCHIVES OFFICIELLES <b>·</b> 001</span>
          </div>

          <div className="intro-layout">
            <div className="intro-copy">
              <div className="intro-sun-seal" aria-hidden="true"><span>✦</span><b>H</b></div>
              <p className="intro-kicker">LE CAPITOLE VOUS SOUHAITE LA BIENVENUE</p>
              <h1>LE SOLEIL SE LÈVE.<br /><em>LA MOISSON COMMENCE.</em></h1>
              <p className="intro-description">Une nouvelle édition des Jeux s'ouvre. Choisis tes districts, réunis tes tributs et découvre une histoire qui n'appartient qu'à vous.</p>
              <div className="intro-actions">
                <button className="intro-enter-button" onClick={closeIntro}>Entrer dans Panem <span>→</span></button>
                <button className="intro-skip-button" onClick={closeIntro}>Passer l'introduction</button>
              </div>
              <div className="intro-motto"><span>ORDRE</span><i>✦</i><span>PROSPERITE</span><i>✦</i><span>UNITE</span></div>
            </div>

            <div className="intro-media-card">
              <div className="intro-media-heading"><span>TRANSMISSION DU CAPITOLE</span><b>REC ●</b></div>
              <div className="intro-video-frame">
                {introVideoSrc && !introVideoUnavailable ? (
                  <video
                    key={introVideoSrc}
                    ref={introVideo}
                    className="intro-video"
                    autoPlay
                    muted={introMuted}
                    loop
                    playsInline
                    preload="auto"
                    onError={() => {
                      if (introVideoSrc !== "/media/Intro_HungerGames.mp4") {
                        setIntroVideoSrc("/media/Intro_HungerGames.mp4");
                      } else {
                        setIntroVideoUnavailable(true);
                      }
                    }}
                  >
                    <source src={introVideoSrc} type="video/mp4" />
                  </video>
                ) : (
                  <div className="intro-video-fallback">
                    <div className="fallback-sun" />
                    <div className="fallback-spire" />
                    <span>{introVideoSrc ? "TRANSMISSION EN ATTENTE" : "SELECTION DE LA TRANSMISSION"}</span>
                    <small>{introVideoSrc ? "Cette archive ne peut pas etre lue. La video originale est utilisee en secours." : "Une archive de Panem est en cours de selection."}</small>
                  </div>
                )}
                <div className="intro-video-vignette" aria-hidden="true" />
              </div>
              <div className="intro-media-footer">
                <span>ENREGISTREMENT OFFICIEL <b>·</b> 19 SEC.</span>
                <button onClick={toggleIntroSound} disabled={!introVideoSrc || introVideoUnavailable}>{introMuted ? "Activer le son" : "Couper le son"} <span>{introMuted ? "◖" : "◗"}</span></button>
              </div>
              <div className="intro-film-line"><span /></div>
            </div>
          </div>

          <div className="intro-bottomline">
            <span>HUNGER GAMES MULTIPLAYER</span>
            <span>LE SPECTACLE COMMENCE A L'AUBE</span>
            <span>50<sup>e</sup> EDITION <b>·</b> PANEM</span>
          </div>
        </section>
      )}
    </main>
  );
}
