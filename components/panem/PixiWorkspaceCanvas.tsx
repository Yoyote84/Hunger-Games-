"use client";

import "@pixi/layout";
import "@pixi/layout/react";
import "pixi.js/accessibility";

import { Application, extend, useApplication } from "@pixi/react";
import { LayoutContainer } from "@pixi/layout/components";
import {
  Container,
  Graphics,
  Rectangle,
  Text
} from "pixi.js";
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";
import type { GameMode, GameState, Tribute } from "@/lib/model";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_ENCYCLOPEDIA, DISTRICT_GUIDE_SECTIONS } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { SPONSOR_GIFTS } from "@/lib/sponsorship";

extend({ Container, Graphics, LayoutContainer, Text });

type WorkspaceTab =
  | "home" | "dashboard" | "rules" | "district-guide" | "arena-guide"
  | "sponsors-guide" | "foundation" | "districts" | "tributes"
  | "simulation" | "multiplayer" | "creative" | "creative-records"
  | "creative-arena" | "creative-simulation" | "memorial" | "settings";

type Edition = "pc" | "mobile";

type Props = {
  edition: Edition;
  activeTab: WorkspaceTab;
  game: GameState;
  gameMode: GameMode;
  selectedDistrict: number;
  mentorDistrict: number | null;
  notice: string;
  paused: boolean;
  canControlSimulation: boolean;
  multiplayerContent?: React.ReactNode;
  onNavigate: (tab: WorkspaceTab) => void;
  onBack: () => void;
  onOpenProgram: () => void;
  onSwitchMode: (mode: GameMode, destination?: WorkspaceTab) => void;
  onOpenArena: () => void;
  onSelectDistrict: (district: number) => void;
  onCreateTribute: (district: number) => void;
  onAddCreativeTribute: (district: number) => void;
  onEditTribute: (tribute: Tribute) => void;
  onAdvance: () => void;
  onTogglePause: () => void;
  onResetCreative: () => void;
  onToggleAutomatic: () => void;
  onCycleEventInterval: () => void;
  onToggleWeather: () => void;
};

const W = 800;
const H = 600;

const palette = {
  shell: 0x34372e,
  shellLight: 0x55584a,
  olive: 0x303a2d,
  oliveDeep: 0x20291f,
  oliveRaised: 0x414939,
  paper: 0xe6dcc2,
  paperLight: 0xf0e7d2,
  paperDark: 0xd3c5a5,
  ink: 0x28291f,
  mutedInk: 0x68634e,
  brass: 0xa88e5d,
  brassLight: 0xc3aa77,
  burgundy: 0x783c39,
  burgundyDark: 0x532c2b,
  line: 0x9b895f,
  white: 0xf5eddc
};

const labels: Record<WorkspaceTab, string> = {
  home: "Bureau personnel",
  dashboard: "L'Expiation",
  rules: "Règlement des Jeux",
  "district-guide": "Encyclopédie de Panem",
  "arena-guide": "Atlas des arènes",
  "sponsors-guide": "Registre des sponsors",
  foundation: "Archives nationales",
  districts: "Dossiers des tributs",
  tributes: "Choix du district",
  simulation: "Édition en cours",
  multiplayer: "Salle multijoueur",
  creative: "Atelier créatif",
  "creative-records": "Registre créatif",
  "creative-arena": "Préparation de l'arène",
  "creative-simulation": "Édition créative",
  memorial: "Commémoration",
  settings: "Préférences"
};

const pageDescriptions: Partial<Record<WorkspaceTab, string>> = {
  dashboard: "Choisissez votre mode de participation.",
  rules: "Règlement et déroulement d'une édition.",
  "district-guide": "Dossiers documentaires des douze districts.",
  "arena-guide": "Environnements, ressources et dangers connus.",
  "sponsors-guide": "Catalogue des soutiens et des livraisons.",
  foundation: "Chroniques et éditions conservées.",
  districts: "Registres personnels et fiches en réserve.",
  tributes: "Choisissez le district de votre personnage.",
  simulation: "Suivi de l'édition et des transmissions publiques.",
  multiplayer: "Une salle de mentors, avec les participants réellement présents.",
  creative: "Créez les personnages et composez votre propre édition.",
  "creative-records": "Personnages créés et fiches en réserve.",
  "creative-arena": "Format, mentorat et présentation avant le départ.",
  "creative-simulation": "Suivi des faits publics de votre édition.",
  memorial: "Histoire individuelle des tributs éliminés.",
  settings: "Préférences du programme et de la simulation."
};

const navItems: Array<{ tab: WorkspaceTab; label: string; group: string }> = [
  { tab: "dashboard", label: "JEUX", group: "PROGRAMME" },
  { tab: "tributes", label: "DISTRICTS", group: "PROGRAMME" },
  { tab: "districts", label: "DOSSIERS", group: "PROGRAMME" },
  { tab: "simulation", label: "ARÈNE", group: "PROGRAMME" },
  { tab: "multiplayer", label: "RÉSEAU", group: "PROGRAMME" },
  { tab: "foundation", label: "ARCHIVES", group: "CONSULTATION" },
  { tab: "settings", label: "RÉGLAGES", group: "SYSTÈME" }
];

function drawBox(
  graphics: Graphics,
  width: number,
  height: number,
  fill: number,
  border = palette.line,
  radius = 3
) {
  graphics.clear();
  graphics.roundRect(0, 0, width, height, radius).fill({ color: fill });
  graphics.roundRect(0.5, 0.5, width - 1, height - 1, radius).stroke({
    color: border,
    width: 1
  });
}

function Panel({
  x, y, width, height, title, detail, lines = [], tone = "paper"
}: {
  x: number; y: number; width: number; height: number; title: string;
  detail?: string; lines?: string[]; tone?: "paper" | "olive" | "burgundy";
}) {
  const fill = tone === "olive" ? palette.oliveRaised : tone === "burgundy" ? palette.burgundyDark : palette.paper;
  const text = tone === "paper" ? palette.ink : palette.paperLight;
  const muted = tone === "paper" ? palette.mutedInk : 0xd7c8a9;
  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, fill, tone === "paper" ? palette.line : palette.brass, 3);
    g.rect(0, 0, width, 5).fill({ color: tone === "burgundy" ? palette.brassLight : palette.brass });
  }, [fill, height, tone, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={title}
        x={16}
        y={14}
        style={{ fontFamily: "Georgia", fontSize: 24, fill: text, fontWeight: "bold" }}
      />
      {detail ? (
        <pixiText
          text={detail}
          x={16}
          y={45}
          style={{ fontFamily: "Courier New", fontSize: 14, fill: muted }}
        />
      ) : null}
      {lines.slice(0, 5).map((line, index) => (
        <pixiText
          key={index}
          text={line}
          x={16}
          y={detail ? 75 + index * 25 : 52 + index * 25}
          style={{ fontFamily: "Georgia", fontSize: 17, fill: text }}
        />
      ))}
    </pixiContainer>
  );
}

function CanvasButton({
  x, y, width, height, label, detail, onPress, variant = "olive", compact = false
}: {
  x: number; y: number; width: number; height: number; label: string;
  detail?: string; onPress: () => void; variant?: "olive" | "paper" | "burgundy";
  compact?: boolean;
}) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;

  const background = variant === "paper"
    ? palette.paperDark
    : variant === "burgundy" ? palette.burgundy : palette.olive;
  const foreground = variant === "paper" ? palette.ink : palette.paperLight;
  const border = variant === "paper" ? palette.brass : palette.brassLight;

  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, background, border, 3);
    g.rect(2, 2, width - 4, 2).fill({ color: 0xffffff, alpha: 0.12 });
    g.rect(2, height - 4, width - 4, 2).fill({ color: 0x000000, alpha: 0.12 });
  }, [background, border, height, width]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.eventMode = "static";
    node.cursor = "pointer";
    node.hitArea = new Rectangle(0, 0, width, height);
    node.accessible = true;
    node.accessibleType = "button";
    node.accessibleTitle = label;
    const onTap = () => callbackRef.current();
    node.on("pointertap", onTap);
    return () => {
      node.off("pointertap", onTap);
    };
  }, [height, label, width]);

  return (
    <pixiContainer ref={ref} x={x} y={y} eventMode="static">
      <pixiGraphics draw={draw} />
      <pixiText
        text={label}
        x={compact ? 8 : 14}
        y={detail ? (height > 56 ? 9 : 3) : Math.max(3, height / 2 - (compact ? 6 : 12))}
        style={{
          fontFamily: "Courier New",
          fontSize: compact ? (height < 40 ? 11 : height < 48 ? 12 : 15) : 17,
          fontWeight: "bold",
          fill: foreground
        }}
      />
      {detail ? (
        <pixiText
          text={detail}
          x={compact ? 10 : 14}
          y={height > 56 ? 36 : Math.max(18, height - 12)}
          style={{ fontFamily: "Georgia", fontSize: compact ? (height < 40 ? 8 : 10) : 15, fill: foreground }}
        />
      ) : null}
    </pixiContainer>
  );
}

function Background({ width, height }: { width: number; height: number }) {
  const draw = useCallback((g: Graphics) => {
    g.clear();
    g.rect(0, 0, width, height).fill({ color: palette.oliveDeep });
    g.rect(0, 0, width, 62).fill({ color: palette.shell });
    g.rect(0, 60, width, 3).fill({ color: palette.brass });
    g.rect(0, height - 26, width, 26).fill({ color: palette.shell });
    g.rect(0, height - 27, width, 1).fill({ color: palette.brass });
    for (let x = 10; x < width; x += 22) {
      g.rect(x, 8, 1, 44).fill({ color: 0xffffff, alpha: 0.025 });
    }
  }, [height, width]);
  return <pixiGraphics draw={draw} />;
}


function MobilePanel({
  x, y, width, height, title, detail, tone = "paper"
}: {
  x: number; y: number; width: number; height: number; title: string;
  detail?: string; tone?: "paper" | "olive" | "burgundy";
}) {
  const fill = tone === "olive" ? palette.oliveRaised : tone === "burgundy" ? palette.burgundyDark : palette.paper;
  const foreground = tone === "paper" ? palette.ink : palette.paperLight;
  const muted = tone === "paper" ? palette.mutedInk : 0xd7c8a9;
  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, fill, tone === "paper" ? palette.line : palette.brass, 2);
    g.rect(0, 0, width, 3).fill({ color: tone === "burgundy" ? palette.brassLight : palette.brass });
  }, [fill, height, tone, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText text={title} x={8} y={height < 40 ? 4 : 7}
        style={{ fontFamily: "Georgia", fontSize: height < 40 ? 10 : 12, fontWeight: "bold", fill: foreground, wordWrap: true, wordWrapWidth: width - 16 }} />
      {detail ? (
        <pixiText text={detail} x={8} y={height < 40 ? 20 : 26}
          style={{ fontFamily: "Courier New", fontSize: 8, fill: muted, wordWrap: true, wordWrapWidth: width - 16 }} />
      ) : null}
    </pixiContainer>
  );
}

function MobileWorkspaceScene({
  width, height, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
  paused, canControlSimulation, onNavigate, onOpenProgram, onSwitchMode,
  onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute,
  onEditTribute, onAdvance, onTogglePause, onResetCreative,
  onToggleAutomatic, onCycleEventInterval, onToggleWeather
}: Props & { width: number; height: number }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPage, setMenuPage] = useState(0);
  const [recordsPage, setRecordsPage] = useState(0);
  const [archivePage, setArchivePage] = useState(0);
  const [memorialPage, setMemorialPage] = useState(0);
  const [selectedArchiveId, setSelectedArchiveId] = useState<string | null>(null);
  const [archiveEventPage, setArchiveEventPage] = useState(0);
  const [biomeIndex, setBiomeIndex] = useState(0);
  const [sponsorIndex, setSponsorIndex] = useState(0);

  useEffect(() => {
    setRecordsPage(0);
    setArchivePage(0);
    setMemorialPage(0);
    setMenuOpen(false);
  }, [activeTab]);

  const screenWidth = Math.max(280, width);
  const screenHeight = Math.max(210, height);
  const navX = 8;
  const navGap = 4;
  const navWidth = Math.max(44, (screenWidth - navX * 2 - navGap * 4) / 5);
  const navY = 38;
  const titleY = 82;
  const copyY = 101;
  const contentY = 114;
  const pageControlY = screenHeight - 34;
  const buttonWidth = screenWidth - 20;
  const simulation = activeTab === "creative-simulation" ? game.creativeSimulation : game.simulation;
  const living = simulation?.roster.filter((entry) => entry.alive).length ?? 0;
  const eliminated = (simulation?.roster.length ?? 0) - living;
  const lastEvent = simulation?.events[simulation.events.length - 1];
  const selectedTribute = game.tributes.find((tribute) => tribute.district === selectedDistrict);
  const firstCreative = game.creativeTributes.find((tribute) => tribute.district === selectedDistrict);
  const districtInfo = DISTRICT_ENCYCLOPEDIA.find((entry) => entry.district === selectedDistrict);
  const currentBiome = BIOME_LIBRARY[biomeIndex % BIOME_LIBRARY.length];
  const sponsorGifts = SPONSOR_GIFTS;
  const currentGift = sponsorGifts[sponsorIndex % sponsorGifts.length];

  const allTributeRecords = game.tributes.concat(game.unassignedTributes);
  const recordPageCount = Math.max(1, allTributeRecords.length);
  const visibleTributeRecords = allTributeRecords.slice(recordsPage, recordsPage + 1);
  const creativePageCount = Math.max(1, game.creativeTributes.length);
  const visibleCreativeRecords = game.creativeTributes.slice(recordsPage, recordsPage + 1);
  const archives = [...(game.completedEditions ?? [])].reverse();
  const archivePageCount = Math.max(1, archives.length);
  const visibleArchives = archives.slice(archivePage, archivePage + 1);
  const selectedArchive = archives.find((entry) => entry.id === selectedArchiveId) ?? null;
  const archivedEvents = selectedArchive?.simulation.events ?? [];
  const archiveEventPageCount = Math.max(1, archivedEvents.length);
  const visibleArchivedEvent = archivedEvents[archiveEventPage] ?? null;
  const memorials = [...game.memorial].reverse();
  const memorialPageCount = Math.max(1, memorials.length);
  const visibleMemorial = memorials[memorialPage] ?? null;
  const archiveWinner = selectedArchive
    ? selectedArchive.simulation.participantTributes.find((tribute) => tribute.id === selectedArchive.simulation.winnerTributeId)?.name ?? "Vainqueur non renseigné"
    : "Vainqueur non renseigné";

  const menuItems: Array<{ label: string; tab: WorkspaceTab }> = [
    { label: "BUREAU", tab: "home" },
    { label: "JEUX", tab: "dashboard" },
    { label: "RÈGLEMENT", tab: "rules" },
    { label: "DISTRICTS", tab: "tributes" },
    { label: "DOSSIERS", tab: "districts" },
    { label: "ATELIER", tab: "creative" },
    { label: "REGISTRE CRÉATIF", tab: "creative-records" },
    { label: "ARÈNE", tab: "simulation" },
    { label: "RÉSEAU", tab: "multiplayer" },
    { label: "ARCHIVES", tab: "foundation" },
    { label: "COMMÉMORATION", tab: "memorial" },
    { label: "GUIDE DES DISTRICTS", tab: "district-guide" },
    { label: "ATLAS DES ARÈNES", tab: "arena-guide" },
    { label: "SPONSORS", tab: "sponsors-guide" },
    { label: "RÉGLAGES", tab: "settings" }
  ];
  const menuPageCount = Math.ceil(menuItems.length / 4);
  const visibleMenuItems = menuItems.slice(menuPage * 4, menuPage * 4 + 4);

  const navItemsMobile: Array<{ label: string; tab: WorkspaceTab; menu?: boolean }> = [
    { label: "JEUX", tab: "dashboard" },
    { label: "TRIB.", tab: "tributes" },
    { label: "ARÈNE", tab: "simulation" },
    { label: "DOS.", tab: "districts" },
    { label: "MENU", tab: activeTab, menu: true }
  ];

  const changeRecordsPage = (delta: number, count: number) =>
    setRecordsPage((current) => Math.min(count - 1, Math.max(0, current + delta)));
  const short = (value: string, limit = 54) => value.length > limit ? value.slice(0, limit - 1) + "…" : value;

  return (
    <pixiContainer>
      <Background width={screenWidth} height={screenHeight} />
      <pixiText
        text={activeTab === "home" ? "PANEM PC · ORDINATEUR PERSONNEL" : "PANEM PC  /  L'EXPIATION"}
        x={9}
        y={8}
        style={{ fontFamily: "Courier New", fontSize: 11, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 0.5 }}
      />
      <pixiText
        text={activeTab === "home" ? "VOTRE BUREAU · VOS DOSSIERS · VOS PROGRAMMES" : "SYSTÈME LOCAL · SESSION PERSONNELLE"}
        x={9}
        y={24}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: palette.brassLight }}
      />
      {navItemsMobile.map((item, index) => (
        <CanvasButton
          key={item.label}
          x={navX + index * (navWidth + navGap)}
          y={navY}
          width={navWidth}
          height={35}
          label={item.label}
          compact
          variant={item.menu ? (menuOpen ? "burgundy" : "paper") :
            (activeTab === item.tab || (item.tab === "simulation" && activeTab === "creative-simulation") ? "burgundy" : "olive")}
          onPress={() => item.menu ? setMenuOpen((open) => !open) : onNavigate(item.tab)}
        />
      ))}
      <pixiText
        text={labels[activeTab].toUpperCase()}
        x={10}
        y={titleY}
        style={{ fontFamily: "Georgia", fontSize: 16, fontWeight: "bold", fill: palette.paperLight }}
      />
      <pixiText
        text={short(pageDescriptions[activeTab] ?? "Programme personnel · édition Panem.", 62)}
        x={10}
        y={copyY}
        style={{ fontFamily: "Georgia", fontSize: 9, fill: 0xd4c7ad }}
      />

      {!menuOpen && activeTab === "home" && (
        <>
          <CanvasButton x={10} y={contentY} width={buttonWidth} height={38}
            label="OUVRIR L'EXPIATION" variant="burgundy" compact onPress={onOpenProgram} />
          <pixiText text="Votre ordinateur personnel. Vos choix restent sur votre poste."
            x={12} y={contentY + 45} style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
        </>
      )}

      {!menuOpen && activeTab === "dashboard" && (
        <>
          <CanvasButton x={10} y={contentY} width={(buttonWidth - 8) / 3} height={38}
            label="SOLO" compact variant="olive" onPress={() => onSwitchMode("solo")} />
          <CanvasButton x={14 + (buttonWidth - 8) / 3} y={contentY} width={(buttonWidth - 8) / 3} height={38}
            label="MULTI" compact variant="burgundy" onPress={() => onSwitchMode("multijoueur")} />
          <CanvasButton x={18 + 2 * (buttonWidth - 8) / 3} y={contentY} width={(buttonWidth - 8) / 3} height={38}
            label="CRÉA" compact variant="paper" onPress={() => onSwitchMode("solo", "creative")} />
          <pixiText text="Choisissez votre mode de jeu depuis votre ordinateur."
            x={12} y={contentY + 45} style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
        </>
      )}

      {!menuOpen && activeTab === "rules" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={58}
            title="LE MENTOR" detail="Conseiller, soutenir et défendre les intérêts de son district."
            tone="paper" />
          <pixiText text="Les tributs agissent selon leur état, leurs traits et leurs relations. Les décisions et blessures persistent."
            x={13} y={contentY + 64} style={{ fontFamily: "Georgia", fontSize: 9, fill: palette.paperLight, wordWrap: true, wordWrapWidth: buttonWidth - 12 }} />
        </>
      )}

      {!menuOpen && activeTab === "tributes" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={43}
            title={"DISTRICT " + String(selectedDistrict).padStart(2, "0")}
            detail={selectedTribute?.name || "Aucun tribut personnel enregistré"} />
          <CanvasButton x={10} y={contentY + 49} width={42} height={35} label="‹" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={58} y={contentY + 49} width={42} height={35} label="›" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict >= 12 ? 1 : selectedDistrict + 1)} />
          <CanvasButton x={106} y={contentY + 49} width={Math.max(130, screenWidth - 116)} height={35}
            label="CRÉER / MODIFIER" compact variant="burgundy" onPress={() => onCreateTribute(selectedDistrict)} />
        </>
      )}

      {!menuOpen && activeTab === "districts" && (
        <>
          <pixiText text={allTributeRecords.length + " dossier(s) · " + (recordsPage + 1) + "/" + recordPageCount}
            x={11} y={contentY + 2} style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }} />
          {visibleTributeRecords.map((tribute, index) => (
            <CanvasButton key={tribute.id} x={10} y={contentY + 19}
              width={buttonWidth} height={34}
              label={short(tribute.name || "TRIBUT SANS NOM", 26)}
              detail={"DIST. " + String(tribute.district).padStart(2, "0") + " · " + tribute.age + " ANS"}
              compact variant="paper" onPress={() => onEditTribute(tribute)} />
          ))}
          {allTributeRecords.length === 0 && (
            <pixiText text="Aucun dossier enregistré." x={12} y={contentY + 28}
              style={{ fontFamily: "Georgia", fontSize: 11, fill: palette.paperLight }} />
          )}
          {recordPageCount > 1 && (
            <>
              <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="PRÉCÉDENT" compact variant="olive" onPress={() => changeRecordsPage(-1, recordPageCount)} />
              <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="SUIVANT" compact variant="olive" onPress={() => changeRecordsPage(1, recordPageCount)} />
            </>
          )}
        </>
      )}

      {!menuOpen && activeTab === "simulation" && (
        <>
          {!simulation ? (
            <CanvasButton x={10} y={contentY} width={buttonWidth} height={38}
              label="PRÉPARER L'ARÈNE" compact variant="burgundy" onPress={onOpenArena} />
          ) : (
            <>
              <MobilePanel x={10} y={contentY} width={buttonWidth} height={44}
                title={simulation.status === "finished" ? "ÉDITION TERMINÉE" : "ÉDITION EN COURS"}
                detail={"JOUR " + simulation.day + " · " + living + " EN JEU · " + eliminated + " ÉLIMINÉ(S) · " + (mentorDistrict === null ? "SANS DISTRICT" : "DIST. " + mentorDistrict)} />
              <pixiText text={short(lastEvent?.title ?? "Aucune transmission récente", 48)}
                x={12} y={contentY + 49} style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="ÉVÉNEMENT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label={paused ? "REPRENDRE" : "PAUSE"} compact variant="olive" onPress={onTogglePause} />
                </>
              )}
              {simulation.status === "finished" && (
                <pixiText text={"VAINQUEUR · " + (simulation.winnerTributeId
                  ? simulation.participantTributes.find((tribute) => tribute.id === simulation.winnerTributeId)?.name ?? "NON RENSEIGNÉ"
                  : "NON RENSEIGNÉ")}
                  x={12} y={contentY + 75} style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
              )}
            </>
          )}
        </>
      )}

      {!menuOpen && activeTab === "creative" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={46}
            title="ATELIER CRÉATIF" detail={game.creativeTributes.length + " personnage(s) dans votre registre"} />
          <CanvasButton x={10} y={contentY + 53} width={buttonWidth} height={34}
            label="CRÉER UN PERSONNAGE" compact variant="olive" onPress={() => onAddCreativeTribute(selectedDistrict)} />
        </>
      )}

      {!menuOpen && activeTab === "creative-records" && (
        <>
          <pixiText text={game.creativeTributes.length + " personnage(s) · " + (recordsPage + 1) + "/" + creativePageCount}
            x={11} y={contentY + 2} style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }} />
          {visibleCreativeRecords.map((tribute) => (
            <CanvasButton key={tribute.id} x={10} y={contentY + 19}
              width={buttonWidth} height={34} label={short(tribute.name || "TRIBUT SANS NOM", 25)}
              detail={"DIST. " + String(tribute.district).padStart(2, "0") + (tribute.selectedForGame ? " · SÉLECTIONNÉ" : " · RÉSERVE")}
              compact variant="paper" onPress={() => onEditTribute(tribute)} />
          ))}
          {game.creativeTributes.length === 0 && (
            <pixiText text="Le registre créatif est vide." x={12} y={contentY + 28}
              style={{ fontFamily: "Georgia", fontSize: 11, fill: palette.paperLight }} />
          )}
          {creativePageCount > 1 && (
            <>
              <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="PRÉCÉDENT" compact variant="olive" onPress={() => changeRecordsPage(-1, creativePageCount)} />
              <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="SUIVANT" compact variant="olive" onPress={() => changeRecordsPage(1, creativePageCount)} />
            </>
          )}
        </>
      )}

      {!menuOpen && (activeTab === "creative-simulation") && (
        <>
          {!simulation ? (
            <CanvasButton x={10} y={contentY} width={buttonWidth} height={38}
              label="AUCUNE ÉDITION CRÉATIVE" compact variant="paper" onPress={() => onNavigate("creative")} />
          ) : (
            <>
              <MobilePanel x={10} y={contentY} width={buttonWidth} height={44}
                title={simulation.status === "finished" ? "ÉDITION TERMINÉE" : "ÉDITION CRÉATIVE"}
                detail={"JOUR " + simulation.day + " · " + living + " ENCORE EN JEU"} />
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="ÉVÉNEMENT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label={paused ? "REPRENDRE" : "PAUSE"} compact variant="olive" onPress={onTogglePause} />
                </>
              )}
              {simulation.status === "finished" && (
                <CanvasButton x={10} y={pageControlY} width={buttonWidth} height={26}
                  label="EFFACER L'ÉDITION" compact variant="burgundy" onPress={onResetCreative} />
              )}
            </>
          )}
        </>
      )}

      {!menuOpen && activeTab === "multiplayer" && (
        <MobilePanel x={10} y={contentY} width={buttonWidth} height={55}
          title="RÉSEAU DES MENTORS" detail="La salle interactive s'ouvre dans cette fenêtre." />
      )}

      {!menuOpen && activeTab === "foundation" && (
        <>
          {selectedArchive ? (
            <>
              <pixiText text={short(selectedArchive.simulation.arena.arenaName, 34)}
                x={11} y={contentY + 1} style={{ fontFamily: "Georgia", fontSize: 12, fontWeight: "bold", fill: palette.paperLight }} />
              <pixiText text={"Vainqueur · " + short(archiveWinner, 22) + " · FAIT " + (archiveEventPage + 1) + "/" + archiveEventPageCount}
                x={11} y={contentY + 18} style={{ fontFamily: "Courier New", fontSize: 8, fill: palette.brassLight }} />
              {visibleArchivedEvent ? (
                <>
                  <pixiText text={short(visibleArchivedEvent.title, 48)} x={11} y={contentY + 36}
                    style={{ fontFamily: "Georgia", fontSize: 11, fontWeight: "bold", fill: palette.paperLight }} />
                  <pixiText text={short(visibleArchivedEvent.text, 92)} x={11} y={contentY + 48}
                    style={{ fontFamily: "Georgia", fontSize: 9, fill: palette.paperLight, wordWrap: true, wordWrapWidth: buttonWidth - 12 }} />
                </>
              ) : (
                <pixiText text="Aucun événement conservé." x={11} y={contentY + 40}
                  style={{ fontFamily: "Georgia", fontSize: 9, fill: palette.paperLight }} />
              )}
              {archiveEventPageCount > 1 && (
                <>
                  <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="FAIT −" compact variant="olive"
                    onPress={() => setArchiveEventPage((page) => Math.max(0, page - 1))} />
                  <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="FAIT +" compact variant="olive"
                    onPress={() => setArchiveEventPage((page) => Math.min(archiveEventPageCount - 1, page + 1))} />
                </>
              )}
            </>
          ) : (
            <>
              <pixiText text={archives.length + " édition(s) · " + (archivePage + 1) + "/" + archivePageCount}
                x={11} y={contentY + 2} style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }} />
              {visibleArchives.map((entry) => {
                const snapshot = entry.simulation;
                const winner = snapshot.participantTributes.find((tribute) => tribute.id === snapshot.winnerTributeId)?.name ?? "Vainqueur inconnu";
                return (
                  <CanvasButton key={entry.id} x={10} y={contentY + 19}
                    width={buttonWidth} height={34}
                    label={short(snapshot.arena.arenaName || "ÉDITION ARCHIVÉE", 27)}
                    detail={"J" + snapshot.day + " · " + short(winner, 28)}
                    compact variant="paper"
                    onPress={() => { setSelectedArchiveId(entry.id); setArchiveEventPage(0); }} />
                );
              })}
              {archives.length === 0 && (
                <pixiText text="Aucune édition terminée n'est archivée."
                  x={12} y={contentY + 29} style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
              )}
              {archivePageCount > 1 && (
                <>
                  <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="PRÉCÉDENT" compact variant="olive"
                    onPress={() => setArchivePage((page) => Math.max(0, page - 1))} />
                  <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                    label="SUIVANT" compact variant="olive"
                    onPress={() => setArchivePage((page) => Math.min(archivePageCount - 1, page + 1))} />
                </>
              )}
            </>
          )}
        </>
      )}

      {!menuOpen && activeTab === "memorial" && (
        <>
          <pixiText text={memorials.length + " histoire(s) · " + (memorialPage + 1) + "/" + memorialPageCount}
            x={11} y={contentY + 2} style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }} />
          {visibleMemorial ? (
            <MobilePanel key={visibleMemorial.id} x={10} y={contentY + 19} width={buttonWidth} height={42}
              title={short(visibleMemorial.tribute.name, 28)}
              detail={"DIST. " + String(visibleMemorial.district).padStart(2, "0") + " · JOUR " + visibleMemorial.day}
              tone="paper" />
          ) : (
            <pixiText text="Aucune commémoration enregistrée." x={12} y={contentY + 29}
              style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight }} />
          )}
          {memorialPageCount > 1 && (
            <>
              <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="PRÉCÉDENT" compact variant="olive"
                onPress={() => setMemorialPage((page) => Math.max(0, page - 1))} />
              <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
                label="SUIVANT" compact variant="olive"
                onPress={() => setMemorialPage((page) => Math.min(memorialPageCount - 1, page + 1))} />
            </>
          )}
        </>
      )}

      {!menuOpen && activeTab === "settings" && (
        <>
          <CanvasButton x={10} y={contentY} width={(buttonWidth - 6) / 2} height={34}
            label={game.settings.automaticProgression ? "AUTO · OUI" : "AUTO · NON"}
            compact variant="olive" onPress={onToggleAutomatic} />
          <CanvasButton x={16 + (buttonWidth - 6) / 2} y={contentY} width={(buttonWidth - 6) / 2} height={34}
            label={game.settings.weather ? "MÉTÉO · OUI" : "MÉTÉO · NON"}
            compact variant="paper" onPress={onToggleWeather} />
          <CanvasButton x={10} y={contentY + 38} width={buttonWidth} height={31}
            label={"INTERVALLE · " + game.settings.eventIntervalSeconds + " S"}
            compact variant="burgundy" onPress={onCycleEventInterval} />
          <pixiText text={"MODE · " + gameMode.toUpperCase()}
            x={12} y={contentY + 74}
            style={{ fontFamily: "Courier New", fontSize: 9, fill: palette.paperLight }} />
        </>
      )}

      {!menuOpen && activeTab === "district-guide" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={55}
            title={"DISTRICT " + String(selectedDistrict).padStart(2, "0")}
            detail={short(districtInfo?.specialty ?? "Spécialité non renseignée", 38)} />
          <pixiText text={short(districtInfo?.summary ?? "Dossier documentaire non disponible.", 108)}
            x={12} y={contentY + 47}
            style={{ fontFamily: "Georgia", fontSize: 10, fill: palette.paperLight, wordWrap: true, wordWrapWidth: buttonWidth - 12 }} />
          <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="DIST. −" compact variant="olive"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="DIST. +" compact variant="olive"
            onPress={() => onSelectDistrict(selectedDistrict >= 12 ? 1 : selectedDistrict + 1)} />
        </>
      )}

      {!menuOpen && activeTab === "arena-guide" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={43}
            title={short(currentBiome.name, 30)} detail={"BIOME " + (biomeIndex + 1) + "/" + BIOME_LIBRARY.length + " · " + currentBiome.climate} />
          <pixiText text={short(currentBiome.description, 100)}
            x={12} y={contentY + 45} style={{ fontFamily: "Georgia", fontSize: 8, fill: palette.paperLight, wordWrap: true, wordWrapWidth: buttonWidth - 12 }} />
          <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="PRÉCÉDENT" compact variant="olive" onPress={() => setBiomeIndex((index) => (index - 1 + BIOME_LIBRARY.length) % BIOME_LIBRARY.length)} />
          <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="SUIVANT" compact variant="olive" onPress={() => setBiomeIndex((index) => (index + 1) % BIOME_LIBRARY.length)} />
        </>
      )}

      {!menuOpen && activeTab === "sponsors-guide" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={43}
            title={short(currentGift.name, 30)} detail={currentGift.category + " · " + currentGift.basePrice.toLocaleString("fr-FR") + " CRÉDITS"} />
          <pixiText text={short(currentGift.description, 100)}
            x={12} y={contentY + 48} style={{ fontFamily: "Georgia", fontSize: 9, fill: palette.paperLight, wordWrap: true, wordWrapWidth: buttonWidth - 12 }} />
          <CanvasButton x={10} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="PRÉCÉDENT" compact variant="olive" onPress={() => setSponsorIndex((index) => (index - 1 + sponsorGifts.length) % sponsorGifts.length)} />
          <CanvasButton x={16 + (buttonWidth - 6) / 2} y={pageControlY} width={(buttonWidth - 6) / 2} height={26}
            label="SUIVANT" compact variant="olive" onPress={() => setSponsorIndex((index) => (index + 1) % sponsorGifts.length)} />
        </>
      )}

      {!menuOpen && activeTab === "creative-arena" && (
        <>
          <MobilePanel x={10} y={contentY} width={buttonWidth} height={55}
            title="PRÉPARATION DE L'ÉDITION"
            detail="Sélection, mentorat et présentation aux sponsors." />
          <CanvasButton x={10} y={pageControlY} width={buttonWidth} height={26}
            label="OUVRIR LA PRÉPARATION" compact variant="burgundy" onPress={onOpenArena} />

        </>
      )}

      {menuOpen && (
        <>
          <MobilePanel x={8} y={76} width={screenWidth - 16} height={screenHeight - 88}
            title="MENU DU PANEM PC" detail={"RUBRIQUES · PAGE " + (menuPage + 1) + "/" + menuPageCount}
            tone="paper" />
          {visibleMenuItems.map((item, index) => {
            const column = index % 2;
            const row = Math.floor(index / 2);
            const cellWidth = (screenWidth - 38) / 2;
            return (
              <CanvasButton key={item.tab} x={12 + column * (cellWidth + 6)} y={103 + row * 31}
                width={cellWidth} height={28} label={item.label}
                compact variant={activeTab === item.tab ? "burgundy" : "olive"}
                onPress={() => { setMenuOpen(false); if (item.tab === "foundation") setSelectedArchiveId(null); onNavigate(item.tab); }} />
            );
          })}
          {menuPageCount > 1 && (
            <>
              <CanvasButton x={12} y={screenHeight - 35} width={(screenWidth - 30) / 2} height={26}
                label="PAGE −" compact variant="paper" onPress={() => setMenuPage((page) => (page - 1 + menuPageCount) % menuPageCount)} />
              <CanvasButton x={18 + (screenWidth - 30) / 2} y={screenHeight - 34} width={(screenWidth - 30) / 2} height={26}
                label="PAGE +" compact variant="paper" onPress={() => setMenuPage((page) => (page + 1) % menuPageCount)} />
            </>
          )}
        </>
      )}

      <pixiText text={notice ? short(notice, 55) : ""}
        x={9} y={screenHeight - 7}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: palette.paperLight }}
      />
    </pixiContainer>
  );
}

function WorkspaceScene({
  edition, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
  paused, canControlSimulation, onNavigate, onBack, onOpenProgram, onSwitchMode,
  onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute, onEditTribute, onAdvance,
  onTogglePause, onResetCreative,
  onToggleAutomatic, onCycleEventInterval, onToggleWeather
}: Props) {
  const { app } = useApplication();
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

  useEffect(() => {
    const resize = () => {
      setViewport({
        width: Math.max(1, app.screen.width),
        height: Math.max(1, app.screen.height)
      });
    };
    resize();
    app.renderer.on("resize", resize);
    return () => {
      app.renderer.off("resize", resize);
    };
  }, [app]);

  const scale = Math.min(viewport.width / W, viewport.height / H);
  const offsetX = Math.max(0, (viewport.width - W * scale) / 2);
  const offsetY = Math.max(0, (viewport.height - H * scale) / 2);
  const mobile = edition === "mobile";

  const simulation = activeTab === "creative-simulation" ? game.creativeSimulation : game.simulation;
  const living = simulation?.roster.filter((entry) => entry.alive).length ?? 0;
  const eliminated = (simulation?.roster.length ?? 0) - living;
  const events = simulation?.events.slice(-5).reverse() ?? [];
  const currentTitle = labels[activeTab] ?? "L'Expiation";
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
  const visibleDistrictRecords = districtRecords.slice(districtPage * 5, districtPage * 5 + 5);
  const creativePageCount = Math.max(1, Math.ceil(game.creativeTributes.length / 4));
  const visibleCreativeRecords = game.creativeTributes.slice(creativeRecordPage * 4, creativeRecordPage * 4 + 4);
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
  const visibleArchiveEntries = archiveEntries.slice(desktopArchivePage * 3, desktopArchivePage * 3 + 3);
  const selectedDesktopArchive = archiveEntries.find((entry) => entry.id === desktopArchiveId) ?? null;
  const desktopArchiveEvents = selectedDesktopArchive?.simulation.events ?? [];
  const desktopArchiveEventPageCount = Math.max(1, desktopArchiveEvents.length);
  const visibleDesktopArchiveEvent = desktopArchiveEvents[desktopArchiveEventPage] ?? null;
  const desktopArchiveWinner = selectedDesktopArchive
    ? selectedDesktopArchive.simulation.participantTributes.find((tribute) => tribute.id === selectedDesktopArchive.simulation.winnerTributeId)?.name ?? "Vainqueur inconnu"
    : "Vainqueur inconnu";
  const memorialEntries = [...game.memorial].reverse();
  const desktopMemorialPageCount = Math.max(1, Math.ceil(memorialEntries.length / 5));
  const visibleDesktopMemorials = memorialEntries.slice(desktopMemorialPage * 5, desktopMemorialPage * 5 + 5);
  const districtGuideSectionIndex = Math.max(0, DISTRICT_GUIDE_SECTIONS.findIndex((section) => section.id === districtGuideSection));
  const desktopMenuItems: Array<{ tab: WorkspaceTab; label: string; detail: string }> = [
    { tab: "home", label: "BUREAU", detail: "Vos dossiers et applications." },
    { tab: "dashboard", label: "JEUX", detail: "Modes de participation." },
    { tab: "rules", label: "RÈGLEMENT", detail: "Règles et déroulement." },
    { tab: "tributes", label: "DISTRICTS", detail: "Choix du district." },
    { tab: "districts", label: "DOSSIERS", detail: "Fiches personnelles." },
    { tab: "creative", label: "ATELIER", detail: "Votre registre créatif." },
    { tab: "creative-records", label: "REGISTRE CRÉATIF", detail: "Personnages et réserves." },
    { tab: "simulation", label: "ARÈNE", detail: "Suivi de l'édition." },
    { tab: "multiplayer", label: "RÉSEAU", detail: "Salle des mentors." },
    { tab: "foundation", label: "ARCHIVES", detail: "Chroniques des éditions." },
    { tab: "memorial", label: "COMMÉMORATION", detail: "Histoires des tributs." },
    { tab: "district-guide", label: "GUIDE DES DISTRICTS", detail: "Encyclopédie de Panem." },
    { tab: "arena-guide", label: "ATLAS DES ARÈNES", detail: "Biomes et dangers." },
    { tab: "sponsors-guide", label: "SPONSORS", detail: "Catalogue des soutiens." },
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

  const navButtons = navItems.filter((item) => {
    if (item.tab === "multiplayer") return true;
    if (item.tab === "simulation") return Boolean(game.simulation);
    return true;
  });

  const contentX = mobile ? 18 : 190;
  const contentY = mobile ? 164 : 92;
  const contentWidth = mobile ? W - 36 : W - 210;
  const contentHeight = mobile ? H - 190 : H - 122;

  if (mobile) {
    return (
      <MobileWorkspaceScene
        {...{
          edition, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
          paused, canControlSimulation, onNavigate, onBack, onOpenProgram, onSwitchMode,
          onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute,
          onEditTribute, onAdvance, onTogglePause, onResetCreative,
          onToggleAutomatic, onCycleEventInterval, onToggleWeather
        }}
        width={viewport.width}
        height={viewport.height}
      />
    );
  }

  return (
    <pixiContainer x={offsetX} y={offsetY} scale={scale}>
      <layoutContainer layout={{ width: W, height: H, flexDirection: "column" }}>
        <Background width={W} height={H} />
        <pixiText
          text={activeTab === "home" ? "PANEM PERSONAL COMPUTER" : "PANEM PERSONAL COMPUTER  /  L'EXPIATION"}
          x={18}
          y={11}
          style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 2 }}
        />
        <pixiText
          text={activeTab === "home" ? "BUREAU PERSONNEL · SYSTÈME LOCAL" : "APPLICATION · LES JEUX DE PANEM"}
          x={18}
          y={36}
          style={{ fontFamily: "Courier New", fontSize: 12, fill: 0xc9bea3, letterSpacing: 1 }}
        />
        <CanvasButton
          x={W - 145} y={10} width={126} height={40}
          label="BUREAU PERSONNEL" compact variant="paper"
          onPress={() => { setDesktopMenuOpen(false); onNavigate("home"); }}
        />

        {activeTab === "home" ? (
          <>
            <pixiText
              text="BUREAU PERSONNEL"
              x={42}
              y={103}
              style={{ fontFamily: "Georgia", fontSize: 35, fontWeight: "bold", fill: palette.ink }}
            />
            <pixiText
              text="Votre ordinateur. Vos programmes. Vos dossiers."
              x={44}
              y={145}
              style={{ fontFamily: "Georgia", fontSize: 19, fill: palette.mutedInk }}
            />
            <pixiContainer x={44} y={198}>
              <pixiGraphics draw={(g) => drawBox(g, 300, 240, palette.paperLight, palette.brass, 4)} />
              <pixiGraphics draw={(g) => {
                g.clear();
                g.roundRect(28, 22, 86, 86, 6).fill({ color: palette.olive });
                g.roundRect(34, 28, 74, 74, 3).stroke({ color: palette.brassLight, width: 2 });
                g.circle(71, 65, 20).stroke({ color: palette.paper, width: 2 });
                g.rect(48, 91, 48, 4).fill({ color: palette.brassLight });
              }} />
              <pixiText text="L'EXPIATION" x={132} y={30} style={{ fontFamily: "Georgia", fontSize: 24, fontWeight: "bold", fill: palette.ink }} />
              <pixiText text="JEUX DE PANEM" x={132} y={62} style={{ fontFamily: "Courier New", fontSize: 14, fill: palette.burgundy }} />
              <pixiText text="Programme installé" x={132} y={86} style={{ fontFamily: "Georgia", fontSize: 17, fill: palette.mutedInk }} />
              <CanvasButton
                x={28} y={148} width={244} height={66}
                label="OUVRIR LE PROGRAMME"
                onPress={onOpenProgram}
                variant="burgundy"
              />
            </pixiContainer>
            <Panel
              x={388} y={198} width={360} height={240}
              title="ÉTAT DE L'ORDINATEUR"
              detail="PANEM · SYSTÈME PERSONNEL"
              tone="olive"
              lines={[
                "Périphériques et commandes disponibles.",
                "Sons du programme : réglables.",
                "Dossiers et sauvegardes : locaux.",
                mobile ? "Édition Android · mode portrait." : "Édition PC · vitre 4:3."
              ]}
            />
            <CanvasButton x={44} y={477} width={170} height={62} label="AIDE" onPress={() => onNavigate("rules")} variant="paper" />
            <CanvasButton x={232} y={477} width={170} height={62} label="ARCHIVES" onPress={() => onNavigate("foundation")} variant="paper" />
            <CanvasButton x={420} y={477} width={170} height={62} label="PRÉFÉRENCES" onPress={() => onNavigate("settings")} variant="paper" />
          </>
        ) : (
          <>
            {!mobile ? (
              <>
                <pixiContainer x={18} y={82}>
                  <pixiGraphics draw={drawSidebar} />
                  <pixiText text="APPLICATION" x={14} y={12} style={{ fontFamily: "Courier New", fontSize: 12, fontWeight: "bold", fill: palette.brassLight }} />
                  {navButtons.map((item, index) => (
                    <CanvasButton
                      key={item.tab}
                      x={8} y={34 + index * 54} width={144} height={46}
                      label={item.label}
                      compact
                      variant={activeTab === item.tab ? "burgundy" : "olive"}
                      onPress={() => { setDesktopMenuOpen(false); onNavigate(item.tab); }}
                    />
                  ))}
                  <CanvasButton x={8} y={H - 198} width={144} height={28}
                    label="AUTRES RUBRIQUES" compact variant="paper"
                    onPress={() => setDesktopMenuOpen(true)} />
                  <CanvasButton x={8} y={H - 164} width={144} height={42}
                    label="BUREAU PERSONNEL" compact variant="paper"
                    onPress={() => { setDesktopMenuOpen(false); onNavigate("home"); }} />
                </pixiContainer>
              </>
            ) : (
              <>
                <CanvasButton x={18} y={74} width={118} height={58} label="JEUX" compact variant={activeTab === "dashboard" ? "burgundy" : "olive"} onPress={() => onNavigate("dashboard")} />
                <CanvasButton x={145} y={74} width={118} height={58} label="TRIBUTS" compact variant={activeTab === "tributes" ? "burgundy" : "olive"} onPress={() => onNavigate("tributes")} />
                <CanvasButton x={272} y={74} width={118} height={58} label="ARÈNE" compact variant={activeTab === "simulation" ? "burgundy" : "olive"} onPress={() => onNavigate("simulation")} />
                <CanvasButton x={399} y={74} width={118} height={58} label="ARCHIVES" compact variant={activeTab === "foundation" ? "burgundy" : "olive"} onPress={() => onNavigate("foundation")} />
                <CanvasButton x={526} y={74} width={118} height={58} label="RÉGLAGES" compact variant={activeTab === "settings" ? "burgundy" : "olive"} onPress={() => onNavigate("settings")} />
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
              <pixiText text={pageDescriptions[activeTab] ?? "Programme personnel · édition Panem"} x={18} y={55} style={{ fontFamily: "Georgia", fontSize: 16, fill: palette.mutedInk }} />

              {activeTab === "dashboard" && (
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

              {activeTab === "rules" && (
                <>
                  <Panel x={18} y={104} width={contentWidth - 36} height={124} title="01 · LES MENTORS" lines={["Chaque joueur incarne un mentor et soutient les tributs de son district.", "Les décisions de mentor influencent la partie sans contrôler les gestes du tribut."]} />
                  <Panel x={18} y={240} width={contentWidth - 36} height={124} title="02 · DÉROULEMENT" lines={["Bain de sang, journée, nuit, ravitaillement et finale.", "Les événements changent durablement la situation des participants."]} />
                  <Panel x={18} y={376} width={contentWidth - 36} height={124} title="03 · VICTOIRE" lines={["L'édition s'achève lorsqu'un seul tribut reste vainqueur.", "La chronique et les résultats sont conservés dans les archives."]} />
                </>
              )}

              {activeTab === "tributes" && (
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

              {activeTab === "districts" && (
                <>
                  <pixiText text={districtRecords.length + " dossier(s) · PAGE " + (districtPage + 1) + "/" + districtPageCount}
                    x={18} y={104} style={{ fontFamily: "Courier New", fontSize: 13, fill: palette.mutedInk }} />
                  {visibleDistrictRecords.map((tribute, index) => (
                    <CanvasButton key={tribute.id}
                      x={18} y={130 + index * 62} width={contentWidth - 36} height={54}
                      label={tribute.name || "TRIBUT SANS NOM"}
                      detail={"DISTRICT " + String(tribute.district).padStart(2, "0") + " · " + tribute.age + " ANS"}
                      compact variant="paper" onPress={() => onEditTribute(tribute)} />
                  ))}
                  {districtRecords.length === 0 && (
                    <Panel x={18} y={140} width={contentWidth - 36} height={120}
                      title="REGISTRE VIDE" detail="Aucun personnage n'est encore enregistré." />
                  )}
                  {districtPageCount > 1 && (
                    <>
                      <CanvasButton x={18} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="PRÉCÉDENT" compact variant="olive"
                        onPress={() => setDistrictPage((page) => Math.max(0, page - 1))} />
                      <CanvasButton x={28 + (contentWidth - 46) / 2} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="SUIVANT" compact variant="olive"
                        onPress={() => setDistrictPage((page) => Math.min(districtPageCount - 1, page + 1))} />
                    </>
                  )}
                </>
              )}

              {activeTab === "creative" && (
                <>
                  <Panel x={18} y={105} width={contentWidth - 36} height={94} title="ATELIER DE PERSONNAGES" detail={game.creativeTributes.length + " personnage(s) enregistré(s) · 48 maximum"} />
                  <CanvasButton x={18} y={216} width={contentWidth - 36} height={74} label="CRÉER UN PERSONNAGE" detail="Choisir le district et remplir sa fiche." variant="olive" onPress={() => onAddCreativeTribute(selectedDistrict)} />
                  <CanvasButton x={18} y={302} width={contentWidth - 36} height={74} label="PRÉPARER UNE ÉDITION" detail="Choisir vos participants et votre district de mentor." variant="burgundy" onPress={() => onNavigate("creative-arena")} />
                  {game.creativeSimulation && (
                    <CanvasButton x={18} y={388} width={contentWidth - 36} height={74} label="REPRENDRE LE DIRECT" detail="Consulter l'édition créative existante." variant="paper" onPress={() => onNavigate("creative-simulation")} />
                  )}
                </>
              )}

              {(activeTab === "simulation" || activeTab === "creative-simulation") && (
                <>
                  {!simulation ? (
                    <>
                      <Panel x={18} y={110} width={contentWidth - 36} height={140} title="AUCUNE ÉDITION EN COURS" detail="Préparez vos tributs avant le lancement." />
                      <CanvasButton x={18} y={274} width={contentWidth - 36} height={76} label="PRÉPARER L'ARÈNE" detail="Choisir le format et lancer la présentation." variant="burgundy" onPress={onOpenArena} />
                    </>
                  ) : (
                    <>
                      <Panel
                        x={18} y={104} width={contentWidth - 36} height={104}
                        title={simulation.status === "finished" ? "ÉDITION TERMINÉE" : "ÉDITION EN COURS"}
                        detail={"JOUR " + simulation.day + " · " + simulation.phase.toUpperCase() + " · " + living + " ENCORE EN JEU · " + eliminated + " ÉLIMINATION(S)"}
                      />
                      <Panel
                        x={18} y={222} width={contentWidth - 36} height={120}
                        title="DERNIÈRES TRANSMISSIONS"
                        lines={events.length ? events.slice(0, 3).map((event) => "J" + event.day + " · " + event.title + " — " + event.text.slice(0, 76)) : ["Aucun événement enregistré."]}
                      />
                      <CanvasButton x={18} y={360} width={(contentWidth - 46) / 2} height={72} label="FAIT SUIVANT" onPress={onAdvance} variant="burgundy" />
                      <CanvasButton x={28 + (contentWidth - 46) / 2} y={360} width={(contentWidth - 46) / 2} height={72} label={paused ? "REPRENDRE" : "PAUSE"} onPress={onTogglePause} variant="olive" />
                      <pixiText text={mentorDistrict === null ? "DISTRICT MENTOR : NON ASSOCIÉ" : "VOTRE DISTRICT : " + String(mentorDistrict).padStart(2, "0")} x={18} y={454} style={{ fontFamily: "Courier New", fontSize: 16, fill: palette.ink }} />
                      <pixiText text="Seuls les faits publics et les observations transmises sont affichés." x={18} y={480} style={{ fontFamily: "Georgia", fontSize: 15, fill: palette.mutedInk }} />
                      <CanvasButton x={18} y={518} width={148} height={48} label="RETOUR" compact variant="paper" onPress={onBack} />
                      {activeTab === "creative-simulation" && simulation.status === "finished" ? (
                        <CanvasButton x={177} y={518} width={contentWidth - 195} height={48} label="EFFACER L'ÉDITION" compact variant="burgundy" onPress={onResetCreative} />
                      ) : null}
                    </>
                  )}
                </>
              )}

              {activeTab === "multiplayer" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={122} title="RÉSEAU DES MENTORS" detail="La salle multijoueur s'affiche dans le panneau de gestion ci-dessous." lines={["Les mentors humains choisissent leurs tributs et les représentants de district.", "Les salons, rôles, votes et décisions restent synchronisés."]} />
                </>
              )}

              {activeTab === "foundation" && (
                <>
                  {selectedDesktopArchive ? (
                    <>
                      <Panel x={18} y={108} width={contentWidth - 36} height={84}
                        title={selectedDesktopArchive.simulation.arena.arenaName}
                        detail={"VAINQUEUR · " + desktopArchiveWinner + " · " + desktopArchiveEvents.length + " FAITS"} />
                      {visibleDesktopArchiveEvent ? (
                        <Panel x={18} y={205} width={contentWidth - 36} height={175}
                          title={"JOUR " + visibleDesktopArchiveEvent.day + " · " + visibleDesktopArchiveEvent.title}
                          detail={visibleDesktopArchiveEvent.phase.toUpperCase()}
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
                            onPress={() => setDesktopArchiveEventPage((page) => Math.max(0, page - 1))} />
                          <CanvasButton x={198 + (contentWidth - 224) / 2} y={395} width={(contentWidth - 224) / 2} height={42}
                            label="FAIT SUIVANT" compact variant="burgundy"
                            onPress={() => setDesktopArchiveEventPage((page) => Math.min(desktopArchiveEventPageCount - 1, page + 1))} />
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <Panel x={18} y={108} width={contentWidth - 36} height={75}
                        title="ARCHIVES DES ÉDITIONS"
                        detail={archiveEntries.length + " édition(s) complète(s) conservée(s)"} />
                      {visibleArchiveEntries.map((entry, index) => {
                        const simulationSnapshot = entry.simulation;
                        const winner = simulationSnapshot.participantTributes.find((tribute) => tribute.id === simulationSnapshot.winnerTributeId)?.name ?? "Vainqueur inconnu";
                        return (
                          <CanvasButton key={entry.id} x={18} y={196 + index * 72}
                            width={contentWidth - 36} height={60}
                            label={simulationSnapshot.arena.arenaName || "ÉDITION ARCHIVÉE"}
                            detail={"JOUR " + simulationSnapshot.day + " · " + simulationSnapshot.arena.biomeName + " · VAINQUEUR · " + winner}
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
                            onPress={() => setDesktopArchivePage((page) => Math.max(0, page - 1))} />
                          <CanvasButton x={28 + (contentWidth - 46) / 2} y={435} width={(contentWidth - 46) / 2} height={30}
                            label="SUIVANT" compact variant="olive"
                            onPress={() => setDesktopArchivePage((page) => Math.min(desktopArchivePageCount - 1, page + 1))} />
                        </>
                      )}
                    </>
                  )}
                </>
              )}

              {activeTab === "memorial" && (
                <>
                  <pixiText text={memorialEntries.length + " histoire(s) conservée(s) · PAGE " + (desktopMemorialPage + 1) + "/" + desktopMemorialPageCount}
                    x={18} y={104} style={{ fontFamily: "Courier New", fontSize: 13, fill: palette.mutedInk }} />
                  {visibleDesktopMemorials.map((record, index) => (
                    <Panel key={record.id} x={18} y={130 + index * 61} width={contentWidth - 36} height={53}
                      title={record.tribute.name}
                      detail={"DISTRICT " + String(record.district).padStart(2, "0") + " · JOUR " + record.day + " · " + record.eventTitle} />
                  ))}
                  {memorialEntries.length === 0 && (
                    <Panel x={18} y={150} width={contentWidth - 36} height={120}
                      title="AUCUNE COMMÉMORATION" detail="Les récits individuels apparaîtront ici." />
                  )}
                  {desktopMemorialPageCount > 1 && (
                    <>
                      <CanvasButton x={18} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="PRÉCÉDENT" compact variant="olive"
                        onPress={() => setDesktopMemorialPage((page) => Math.max(0, page - 1))} />
                      <CanvasButton x={28 + (contentWidth - 46) / 2} y={440} width={(contentWidth - 46) / 2} height={30}
                        label="SUIVANT" compact variant="olive"
                        onPress={() => setDesktopMemorialPage((page) => Math.min(desktopMemorialPageCount - 1, page + 1))} />
                    </>
                  )}
                </>
              )}

              {activeTab === "settings" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={115} title="PRÉFÉRENCES DU PROGRAMME" lines={[
                    "Progression automatique : " + (game.settings.automaticProgression ? "activée" : "désactivée"),
                    "Intervalle des événements : " + game.settings.eventIntervalSeconds + " secondes",
                    "Météo dynamique : " + (game.settings.weather ? "activée" : "désactivée")
                  ]} />
                  <Panel x={18} y={240} width={contentWidth - 36} height={95} title="ORDINATEUR PANEM" detail={edition === "pc" ? "Édition PC · écran 4:3." : "Édition Android · écran tactile portrait."} />
                </>
              )}

              {activeTab === "district-guide" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={245}
                    title={districtInfo?.title ?? ("DISTRICT " + selectedDistrict)}
                    detail={districtGuideTitle}
                    lines={districtGuideLines.slice(0, 5)} />
                  <CanvasButton x={18} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="SECTION PRÉCÉDENTE" compact variant="olive"
                    onPress={() => setDistrictGuideSection(DISTRICT_GUIDE_SECTIONS[(districtGuideSectionIndex - 1 + DISTRICT_GUIDE_SECTIONS.length) % DISTRICT_GUIDE_SECTIONS.length].id)} />
                  <CanvasButton x={28 + (contentWidth - 46) / 2} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="SECTION SUIVANTE" compact variant="burgundy"
                    onPress={() => setDistrictGuideSection(DISTRICT_GUIDE_SECTIONS[(districtGuideSectionIndex + 1) % DISTRICT_GUIDE_SECTIONS.length].id)} />
                  <CanvasButton x={18} y={435} width={contentWidth - 36} height={30}
                    label="OUVRIR LES DOSSIERS DU DISTRICT" compact variant="paper"
                    onPress={() => onNavigate("tributes")} />
                </>
              )}

              {activeTab === "arena-guide" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={245}
                    title={selectedBiome.name} detail={selectedBiome.climate} lines={biomeLines} />
                  <CanvasButton x={18} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="BIOME PRÉCÉDENT" compact variant="olive"
                    onPress={() => setArenaGuideIndex((index) => (index - 1 + BIOME_LIBRARY.length) % BIOME_LIBRARY.length)} />
                  <CanvasButton x={28 + (contentWidth - 46) / 2} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="BIOME SUIVANT" compact variant="burgundy"
                    onPress={() => setArenaGuideIndex((index) => (index + 1) % BIOME_LIBRARY.length)} />
                </>
              )}

              {activeTab === "sponsors-guide" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={245}
                    title={selectedSponsorGift.name}
                    detail={"CATÉGORIE · " + selectedSponsorGift.category + " · PRIX · " + selectedSponsorGift.basePrice.toLocaleString("fr-FR") + " CRÉDITS"}
                    lines={sponsorLines} />
                  <CanvasButton x={18} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="OBJET PRÉCÉDENT" compact variant="olive"
                    onPress={() => setSponsorGuideIndex((index) => (index - 1 + SPONSOR_GIFTS.length) % SPONSOR_GIFTS.length)} />
                  <CanvasButton x={28 + (contentWidth - 46) / 2} y={375} width={(contentWidth - 46) / 2} height={48}
                    label="OBJET SUIVANT" compact variant="burgundy"
                    onPress={() => setSponsorGuideIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
                </>
              )}

              {activeTab === "creative-records" && (
                <>
                  <pixiText text={game.creativeTributes.length + " personnage(s) · PAGE " + (creativeRecordPage + 1) + "/" + creativePageCount}
                    x={18} y={104} style={{ fontFamily: "Courier New", fontSize: 13, fill: palette.mutedInk }} />
                  {visibleCreativeRecords.map((tribute, index) => (
                    <CanvasButton key={tribute.id}
                      x={18} y={130 + index * 68} width={contentWidth - 36} height={58}
                      label={tribute.name || "TRIBUT SANS NOM"}
                      detail={"DISTRICT " + String(tribute.district).padStart(2, "0") + (tribute.selectedForGame ? " · SÉLECTIONNÉ" : " · RÉSERVE")}
                      compact variant="paper" onPress={() => onEditTribute(tribute)} />
                  ))}
                  {game.creativeTributes.length === 0 && (
                    <Panel x={18} y={140} width={contentWidth - 36} height={120}
                      title="REGISTRE CRÉATIF VIDE" detail="Créez un personnage pour commencer." />
                  )}
                  {creativePageCount > 1 && (
                    <>
                      <CanvasButton x={18} y={420} width={(contentWidth - 46) / 2} height={30}
                        label="PRÉCÉDENT" compact variant="olive"
                        onPress={() => setCreativeRecordPage((page) => Math.max(0, page - 1))} />
                      <CanvasButton x={28 + (contentWidth - 46) / 2} y={420} width={(contentWidth - 46) / 2} height={30}
                        label="SUIVANT" compact variant="olive"
                        onPress={() => setCreativeRecordPage((page) => Math.min(creativePageCount - 1, page + 1))} />
                    </>
                  )}
                </>
              )}

              {activeTab === "creative-arena" && (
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
                  <pixiText text="MENU DU PANEM PC" x={18} y={20}
                    style={{ fontFamily: "Georgia", fontSize: 29, fontWeight: "bold", fill: palette.ink }} />
                  <pixiText text="ORDINATEUR PERSONNEL · APPLICATIONS ET DOSSIERS"
                    x={18} y={58} style={{ fontFamily: "Courier New", fontSize: 12, fill: palette.mutedInk }} />
                  {desktopMenuItems.map((item, index) => {
                    const column = index % 3;
                    const row = Math.floor(index / 3);
                    const cellWidth = (contentWidth - 52) / 3;
                    const conciseLabels: Record<WorkspaceTab, string> = {
                      home: "BUREAU",
                      dashboard: "JEUX",
                      rules: "RÈGLEMENT",
                      tributes: "DISTRICTS",
                      districts: "DOSSIERS",
                      creative: "ATELIER",
                      "creative-records": "REGISTRE CRÉA",
                      simulation: "ARÈNE",
                      multiplayer: "RÉSEAU",
                      foundation: "ARCHIVES",
                      memorial: "COMMÉMORATION",
                      "district-guide": "GUIDE DISTRICTS",
                      "arena-guide": "ATLAS ARÈNES",
                      "sponsors-guide": "SPONSORS",
                      settings: "RÉGLAGES",
                      "creative-arena": "PRÉPARATION",
                      "creative-simulation": "DIRECT CRÉATIF"
                    };
                    return (
                      <CanvasButton key={item.tab}
                        x={18 + column * (cellWidth + 8)} y={104 + row * 66}
                        width={cellWidth} height={58}
                        label={conciseLabels[item.tab]} detail={item.detail}
                        compact variant={activeTab === item.tab ? "burgundy" : (row % 2 === 0 ? "olive" : "paper")}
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

export default function PixiWorkspaceCanvas(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={hostRef}
      data-pixi-workspace={props.activeTab}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        overflow: "hidden",
        background: "#20291f"
      }}
    >
      <Application
        resizeTo={hostRef}
        background={palette.oliveDeep}
        antialias
        autoDensity
        resolution={1}
        preference="webgl"
        powerPreference="high-performance"
      >
        <WorkspaceScene {...props} />
      </Application>
    </div>
  );
}
