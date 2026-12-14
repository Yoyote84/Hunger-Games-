"use client";

import "@pixi/layout";
import "@pixi/layout/react";
import "pixi.js/accessibility";

import { getYoga, setYoga, setYogaConfig } from "@pixi/layout";
import { Application, extend, useApplication } from "@pixi/react";
import { LayoutContainer } from "@pixi/layout/components";
import { loadYoga } from "yoga-layout/load";
import {
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture
} from "pixi.js";
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";
import type { GameMode, GameState, Tribute } from "@/lib/model";
import { BIOME_LIBRARY } from "@/lib/arena";
import { DISTRICT_ENCYCLOPEDIA } from "@/lib/district-encyclopedia";
import type { DistrictGuideSectionId } from "@/lib/district-encyclopedia";
import { SPONSOR_GIFTS } from "@/lib/sponsorship";

extend({ Container, Graphics, LayoutContainer, Sprite, Text });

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

/*
 * @pixi/layout charge Yoga de façon asynchrone depuis sa version 3.2. La scène
 * React peut être montée avant la fin de ce chargement, et LayoutContainer
 * échoue alors avec « Cannot read properties of undefined (reading 'Node') ».
 * On attend donc que Yoga soit disponible avant de monter l'Application.
 */
let yogaLoader: Promise<void> | null = null;

function loadYogaOnce(): Promise<void> {
  if (getYoga()) return Promise.resolve();

  if (!yogaLoader) {
    yogaLoader = loadYoga().then((yoga) => {
      if (!getYoga()) {
        setYoga(yoga);
        setYogaConfig(yoga.Config.create());
      }
    });
  }

  return yogaLoader;
}

function useYogaReady(): boolean {
  const [ready, setReady] = useState(() => Boolean(getYoga()));

  useEffect(() => {
    if (ready) return;

    let active = true;
    loadYogaOnce()
      .then(() => {
        if (active) setReady(true);
      })
      .catch((error) => {
        console.error("Impossible de préparer le moteur de mise en page PixiJS.", error);
      });

    return () => {
      active = false;
    };
  }, [ready]);

  return ready;
}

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

// Palette direction artistique 1980s Retro-Futurism / CRT Phosphor.
// Appliquée uniquement aux menus (le PC Panem reste inchangé).
const retroPalette = {
  bg: 0x020204,
  panel: 0x070b08,
  panelRaised: 0x0c1410,
  green: 0x4dff88,
  greenDim: 0x1d5c3a,
  amber: 0xffb000,
  orange: 0xff4d2e,
  cyan: 0x00e5ff,
  turquoise: 0x00ffcc,
  text: 0xcfeee0
};

function drawScanlines(
  graphics: Graphics,
  width: number,
  height: number,
  options: { step?: number; alpha?: number } = {}
) {
  const step = options.step ?? 4;
  const alpha = options.alpha ?? 0.05;
  for (let y = step; y < height; y += step) {
    graphics.lineStyle(1, retroPalette.green, alpha);
    graphics.moveTo(0, y);
    graphics.lineTo(width, y);
    graphics.stroke();
  }
}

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

function wrapCanvasRows(paragraphs: string[], maxChars: number, maxLines: number): string[] {
  if (maxLines <= 0 || maxChars <= 0) return [];
  const rows: string[] = [];
  let truncated = false;

  for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex += 1) {
    const words = (paragraphs[paragraphIndex] ?? "").trim().split(/\s+/).filter(Boolean);
    let current = "";

    for (const word of words) {
      const characters = Array.from(word);
      const chunks: string[] = [];
      for (let offset = 0; offset < characters.length; offset += maxChars) {
        chunks.push(characters.slice(offset, offset + maxChars).join(""));
      }

      for (const chunk of chunks) {
        const candidate = current ? current + " " + chunk : chunk;
        if (candidate.length <= maxChars) {
          current = candidate;
        } else {
          if (current) rows.push(current);
          current = chunk;
        }

        if (rows.length >= maxLines) {
          truncated = true;
          break;
        }
      }
      if (truncated) break;
    }

    if (current && !truncated && rows.length < maxLines) rows.push(current);
    if (truncated || rows.length >= maxLines && paragraphIndex < paragraphs.length - 1) {
      truncated = true;
      break;
    }
  }

  if (truncated && rows.length) {
    const last = rows[maxLines - 1] ?? rows[rows.length - 1];
    const shortened = Array.from(last).slice(0, Math.max(1, maxChars - 1)).join("").trimEnd();
    rows[Math.min(maxLines - 1, rows.length - 1)] = shortened + "…";
  }

  return rows.slice(0, maxLines);
}

function Panel({
  x, y, width, height, title, detail, lines = [], tone = "paper", retro = false
}: {
  x: number; y: number; width: number; height: number; title: string;
  detail?: string; lines?: string[]; tone?: "paper" | "olive" | "burgundy"; retro?: boolean;
}) {
  const fill = tone === "olive" ? palette.oliveRaised : tone === "burgundy" ? palette.burgundyDark : palette.paper;
  const text = tone === "paper" ? palette.ink : palette.paperLight;
  const muted = tone === "paper" ? palette.mutedInk : 0xd7c8a9;
  const retroFill = retro ? retroPalette.panel : fill;
  const retroBorder = retro ? retroPalette.green : (tone === "paper" ? palette.line : palette.brass);
  const retroText = retro ? retroPalette.text : text;
  const retroMuted = retro ? retroPalette.cyan : muted;
  const retroTitleFont = retro ? "Courier New" : "Georgia";
  const retroBodyFont = retro ? "Courier New" : "Georgia";
  const retroTopBar = retro ? retroPalette.cyan : (tone === "burgundy" ? palette.brassLight : palette.brass);
  const compact = height < 74;
  const titleFontSize = Math.max(compact ? 10 : 12, Math.min(24, width * 0.06, height * 0.28));
  const titleY = compact ? 7 : 12;
  const titleCapacity = Math.max(5, Math.floor((width - 32) / (titleFontSize * 0.62)));
  const titleRows = wrapCanvasRows([title], titleCapacity, height < 54 ? 1 : 2);
  const titleHeight = Math.max(1, titleRows.length) * titleFontSize * 1.15;

  const detailFontSize = Math.max(8, Math.min(12, width * 0.03));
  const detailMaxLines = !detail || height < 40 ? 0 : height < 112 ? 1 : 2;
  const detailCapacity = Math.max(8, Math.floor((width - 32) / (detailFontSize * 0.58)));
  const detailRows = wrapCanvasRows(detail ? [detail] : [], detailCapacity, detailMaxLines);
  const detailY = titleY + titleHeight + (compact ? 2 : 4);
  const detailHeight = detailRows.length * detailFontSize * 1.2;

  const bodyY = detailY + detailHeight + (detailRows.length ? 4 : 2);
  const bodyFontSize = Math.max(9, Math.min(16, width * 0.027));
  const bodyLineHeight = bodyFontSize * 1.28;
  const bodyCapacity = Math.max(8, Math.floor((width - 32) / (bodyFontSize * 0.58)));
  const bodyMaxLines = height < 100 ? 0 : Math.min(5, Math.max(0, Math.floor((height - bodyY - 8) / bodyLineHeight)));
  const bodyRows = wrapCanvasRows(lines, bodyCapacity, bodyMaxLines);

  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, retroFill, retroBorder, 3);
    g.rect(0, 0, width, 5).fill({ color: retroTopBar });
    if (retro) drawScanlines(g, width, height);
  }, [retroFill, retroBorder, retro, retroTopBar, width, height]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={titleRows.join("\n")}
        x={16}
        y={titleY}
        style={{
          fontFamily: retroTitleFont,
          fontSize: titleFontSize,
          lineHeight: titleFontSize * 1.15,
          fill: retroText,
          fontWeight: "bold"
        }}
      />
      {detailRows.length > 0 ? (
        <pixiText
          text={detailRows.join("\n")}
          x={16}
          y={detailY}
          style={{
            fontFamily: "Courier New",
            fontSize: detailFontSize,
            lineHeight: detailFontSize * 1.2,
            fill: retroMuted
          }}
        />
      ) : null}
      {bodyRows.length > 0 ? (
        <pixiText
          text={bodyRows.join("\n")}
          x={16}
          y={bodyY}
          style={{
            fontFamily: retroBodyFont,
            fontSize: bodyFontSize,
            lineHeight: bodyLineHeight,
            fill: retroText
          }}
        />
      ) : null}
    </pixiContainer>
  );
}

function CanvasButton({
  x, y, width, height, label, detail, onPress, variant = "olive", compact = false, retro = false
}: {
  x: number; y: number; width: number; height: number; label: string;
  detail?: string; onPress: () => void; variant?: "olive" | "paper" | "burgundy";
  compact?: boolean; retro?: boolean;
}) {
  const ref = useRef<Container>(null);
  const callbackRef = useRef(onPress);
  callbackRef.current = onPress;

  const background = variant === "paper"
    ? palette.paperDark
    : variant === "burgundy" ? palette.burgundy : palette.olive;
  const foreground = variant === "paper" ? palette.ink : palette.paperLight;
  const border = variant === "paper" ? palette.brass : palette.brassLight;
  const effBackground = retro ? retroPalette.panelRaised : background;
  const effForeground = retro ? retroPalette.text : foreground;
  const effBorder = retro ? retroPalette.green : border;
  const effDetailFont = retro ? "Courier New" : "Georgia";

  const labelFontSize = Math.max(8, Math.min(compact ? 15 : 17, (width - 20) / Math.max(1, Array.from(label).length * 0.62)));
  const labelCapacity = Math.max(4, Math.floor((width - 20) / (labelFontSize * 0.62)));
  const labelRows = wrapCanvasRows([label], labelCapacity, detail && height > 60 ? 1 : 2);
  const labelLineHeight = labelFontSize * 1.2;
  const labelY = detail ? 7 : Math.max(5, (height - labelRows.length * labelLineHeight) / 2);

  const detailFontSize = detail
    ? Math.max(8, Math.min(13, (width - 20) / Math.max(1, Array.from(detail).length * 0.55)))
    : 0;
  const detailCapacity = Math.max(8, Math.floor((width - 20) / Math.max(1, detailFontSize * 0.58)));
  const detailRows = detail && height > 60
    ? wrapCanvasRows([detail], detailCapacity, height > 82 ? 2 : 1)
    : [];
  const detailLineHeight = detailFontSize * 1.2;

  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, effBackground, effBorder, 3);
    g.rect(2, 2, width - 4, 2).fill({ color: retro ? retroPalette.green : 0xffffff, alpha: 0.15 });
    g.rect(2, height - 4, width - 4, 2).fill({ color: retro ? retroPalette.cyan : 0x000000, alpha: 0.15 });
  }, [effBackground, effBorder, height, retro, width]);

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
        text={labelRows.join("\n")}
        x={10}
        y={labelY}
        style={{
          fontFamily: "Courier New",
          fontSize: labelFontSize,
          lineHeight: labelLineHeight,
          fontWeight: "bold",
          fill: effForeground
        }}
      />
      {detailRows.length > 0 ? (
        <pixiText
          text={detailRows.join("\n")}
          x={10}
          y={Math.max(30, height - detailRows.length * detailLineHeight - 6)}
          style={{
            fontFamily: effDetailFont,
            fontSize: detailFontSize,
            lineHeight: detailLineHeight,
            fill: retro ? retroPalette.cyan : foreground
          }}
        />
      ) : null}
    </pixiContainer>
  );
}

function TributePortrait({
  source, name, x, y, size
}: {
  source?: string; name: string; x: number; y: number; size: number;
}) {
  const [texture, setTexture] = useState<Texture | null>(null);
  useEffect(() => {
    let active = true;
    if (!source) {
      setTexture(null);
      return () => { active = false; };
    }
    Assets.load<Texture>(source).then((loaded) => {
      if (active) setTexture(loaded);
    }).catch(() => {
      if (active) setTexture(null);
    });
    return () => {
      active = false;
    };
  }, [source]);

  const draw = useCallback((g: Graphics) => {
    drawBox(g, size, size, palette.paperDark, palette.brass, 2);
    g.rect(3, 3, size - 6, size - 6).stroke({ color: palette.olive, width: 1 });
  }, [size]);

  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "—";
  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      {texture ? (
        <pixiSprite texture={texture} x={4} y={4} width={size - 8} height={size - 8} />
      ) : (
        <>
          <pixiGraphics draw={(g) => {
            g.clear();
            g.rect(4, 4, size - 8, size - 8).fill({ color: palette.olive });
            g.circle(size / 2, size * 0.39, size * 0.16).fill({ color: palette.paperDark, alpha: 0.88 });
            g.roundRect(size * 0.22, size * 0.57, size * 0.56, size * 0.27, size * 0.12).fill({ color: palette.paperDark, alpha: 0.88 });
          }} />
          <pixiText
            text={initials}
            x={size / 2 - 12}
            y={size - 18}
            style={{ fontFamily: "Courier New", fontSize: Math.min(13, size * 0.22), fill: palette.brassLight, fontWeight: "bold" }}
          />
        </>
      )}
    </pixiContainer>
  );
}

function DistrictPoster({
  district, x, y, width, height
}: {
  district: number; x: number; y: number; width: number; height: number;
}) {
  const [texture, setTexture] = useState<Texture | null>(null);
  const url = "/media/panem/emblems/district-" + String(district).padStart(2, "0") + "-poster.jpg";

  useEffect(() => {
    let active = true;
    setTexture(null);
    Assets.load<Texture>(url).then((loaded) => {
      if (active) setTexture(loaded);
    }).catch(() => {
      if (active) setTexture(null);
    });
    return () => {
      active = false;
    };
  }, [url]);

  const draw = useCallback((g: Graphics) => {
    drawBox(g, width, height, palette.paperDark, palette.brass, 2);
    g.rect(4, 4, width - 8, height - 8).stroke({ color: palette.olive, width: 1 });
  }, [height, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      {texture ? (
        <pixiSprite
          texture={texture}
          x={5}
          y={5}
          width={Math.max(1, width - 10)}
          height={Math.max(1, height - 10)}
        />
      ) : (
        <>
          <pixiGraphics draw={(g) => {
            g.clear();
            g.rect(7, 7, width - 14, height - 14).fill({ color: palette.olive });
            g.circle(width / 2, height / 2, Math.min(width, height) * 0.22).stroke({ color: palette.brassLight, width: 2 });
            g.circle(width / 2, height / 2, Math.min(width, height) * 0.14).stroke({ color: palette.paper, width: 1 });
          }} />
          <pixiText
            text={String(district).padStart(2, "0")}
            x={width / 2 - 12}
            y={height / 2 - 11}
            style={{ fontFamily: "Georgia", fontSize: Math.min(24, width * 0.22), fill: palette.paperLight, fontWeight: "bold" }}
          />
        </>
      )}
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

function MobileWorkspaceScene({
  width, height, activeTab, game, gameMode, selectedDistrict, mentorDistrict, notice,
  paused, canControlSimulation, onNavigate, onOpenProgram, onSwitchMode,
  onOpenArena, onSelectDistrict, onCreateTribute, onAddCreativeTribute,
  onEditTribute, onAdvance, onTogglePause, onResetCreative,
  onToggleAutomatic, onCycleEventInterval, onToggleWeather
}: Props & { width: number; height: number }) {
  const screenWidth = Math.max(1, width);
  const screenHeight = Math.max(1, height);
  const navGap = 5;
  const navX = 9;
  const navWidth = Math.max(30, (screenWidth - navX * 2 - navGap * 4) / 5);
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
  const mobileMentorTribute = simulation?.participantTributes.find((tribute) =>
    mentorDistrict !== null && tribute.district === mentorDistrict
  ) ?? null;
  const mobileMentorState = mobileMentorTribute
    ? simulation?.roster.find((entry) => entry.tributeId === mobileMentorTribute.id) ?? null
    : null;
  const firstCreative = game.creativeTributes.find((tribute) => tribute.district === selectedDistrict);
  const [mobileDistrictSection, setMobileDistrictSection] = useState<DistrictGuideSectionId>("identity");
  const [mobileBiomeIndex, setMobileBiomeIndex] = useState(0);
  const [mobileSponsorIndex, setMobileSponsorIndex] = useState(0);
  const mobileDistrictInfo = DISTRICT_ENCYCLOPEDIA.find((entry) => entry.district === selectedDistrict);
  const mobileBiome = BIOME_LIBRARY[mobileBiomeIndex % BIOME_LIBRARY.length];
  const mobileSponsorGift = SPONSOR_GIFTS[mobileSponsorIndex % SPONSOR_GIFTS.length];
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
  const showDescription = (notice || pageDescriptions[activeTab] || "Programme personnel · édition Panem.").slice(0, descriptionMaxChars);

  const mobileNav: Array<{ label: string; tab: WorkspaceTab; menu?: boolean }> = [
    { label: "JEUX", tab: "dashboard" },
    { label: "TRIB.", tab: "tributes" },
    { label: "ARÈNE", tab: "simulation" },
    { label: "CRÉA", tab: "creative" },
    { label: "MENU", tab: activeTab, menu: true }
  ];
  const mobileMenuItems: Array<{ tab: WorkspaceTab; label: string }> = [
    { tab: "home", label: "BUREAU" }, { tab: "dashboard", label: "JEUX" }, { tab: "rules", label: "RÈGLES" },
    { tab: "tributes", label: "DISTRICTS" }, { tab: "districts", label: "DOSSIERS" }, { tab: "creative", label: "ATELIER" },
    { tab: "creative-records", label: "REGISTRE CRÉA" }, { tab: "simulation", label: "ARÈNE" },
    { tab: "creative-simulation", label: "DIRECT CRÉA" }, { tab: "creative-arena", label: "PRÉPARATION" },
    { tab: "multiplayer", label: "RÉSEAU" }, { tab: "foundation", label: "ARCHIVES" },
    { tab: "memorial", label: "MÉMOIRE" }, { tab: "district-guide", label: "GUIDE DIST." },
    { tab: "arena-guide", label: "ATLAS" }, { tab: "sponsors-guide", label: "SPONSORS" },
    { tab: "settings", label: "RÉGLAGES" }
  ];
  const mobileMenuPageCount = Math.ceil(mobileMenuItems.length / 4);
  const visibleMobileMenuItems = mobileMenuItems.slice(mobileMenuPage * 4, mobileMenuPage * 4 + 4);

  return (
    <pixiContainer>
      <Background width={screenWidth} height={screenHeight} />
      <pixiText
        text={activeTab === "home" ? "ORDINATEUR PERSONNEL · SYSTÈME LOCAL" : "APPLICATION · LES JEUX DE PANEM"}
        x={10}
        y={10}
        style={{ fontFamily: "Courier New", fontSize: 12, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 0.7 }}
      />
      <pixiText
        text={activeTab === "home" ? "POSTE DE TRAVAIL · PROPRIÉTÉ PERSONNELLE" : "APPLICATION · LES JEUX DE PANEM"}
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
        <>
          <CanvasButton x={12} y={contentY} width={buttonWidth} height={48}
            label="OUVRIR L'EXPIATION" variant="burgundy" compact onPress={onOpenProgram} />
          <CanvasButton x={12} y={contentY + 54} width={(buttonWidth - 8) / 2} height={44}
            label="ARCHIVES" variant="paper" compact onPress={() => onNavigate("foundation")} />
          <CanvasButton x={20 + (buttonWidth - 8) / 2} y={contentY + 54} width={(buttonWidth - 8) / 2} height={44}
            label="PRÉFÉRENCES" variant="olive" compact onPress={() => onNavigate("settings")} />
        </>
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
          <CanvasButton x={10} y={contentY + 49} width={48} height={44} label="‹" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={66} y={contentY + 49} width={48} height={44} label="›" compact variant="paper"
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
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" compact variant="paper"
                onPress={() => setMobileDistrictRecordIndex((index) => index <= 0 ? mobileDistrictRecords.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" compact variant="paper"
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
                </>
              )}
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={contentY + (compactViewport ? 76 : 158)} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label="FAIT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={18 + (buttonWidth - 8) / 2} y={contentY + (compactViewport ? 76 : 158)} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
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
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" compact variant="paper"
                onPress={() => setMobileCreativeRecordIndex((index) => index <= 0 ? game.creativeTributes.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" compact variant="paper"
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
                </>
              )}
              {canControlSimulation && simulation.status === "running" && (
                <>
                  <CanvasButton x={10} y={contentY + (compactViewport ? 76 : 158)} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label="FAIT SUIVANT" compact variant="burgundy" onPress={onAdvance} />
                  <CanvasButton x={18 + (buttonWidth - 8) / 2} y={contentY + (compactViewport ? 76 : 158)} width={(buttonWidth - 8) / 2} height={compactViewport ? 22 : 42}
                    label={paused ? "REPRENDRE" : "PAUSE"} compact variant="olive" onPress={onTogglePause} />
                </>
              )}
              {simulation.status === "finished" && (
                <CanvasButton x={10} y={contentY + (compactViewport ? 76 : 158)} width={buttonWidth} height={compactViewport ? 22 : 42}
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
                  <CanvasButton x={10} y={archiveControlY} width={48} height={archiveControlHeight} label="‹" compact variant="paper"
                    onPress={() => setMobileArchiveEventIndex((index) => index <= 0 ? mobileArchiveEvents.length - 1 : index - 1)} />
                  <CanvasButton x={66} y={archiveControlY} width={48} height={archiveControlHeight} label="›" compact variant="paper"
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
                  <CanvasButton x={10} y={archiveControlY} width={48} height={archiveControlHeight} label="‹" compact variant="paper"
                    onPress={() => setMobileArchiveIndex((index) => index <= 0 ? mobileArchives.length - 1 : index - 1)} />
                  <CanvasButton x={66} y={archiveControlY} width={48} height={archiveControlHeight} label="›" compact variant="paper"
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
              <CanvasButton x={10} y={contentY + 94} width={48} height={44} label="‹" compact variant="paper"
                onPress={() => setMobileMemorialIndex((index) => index <= 0 ? game.memorial.length - 1 : index - 1)} />
              <CanvasButton x={66} y={contentY + 94} width={48} height={44} label="›" compact variant="paper"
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
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" compact variant="paper"
            onPress={() => onSelectDistrict(selectedDistrict <= 1 ? 12 : selectedDistrict - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" compact variant="paper"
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
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" compact variant="paper"
            onPress={() => setMobileBiomeIndex((index) => index <= 0 ? BIOME_LIBRARY.length - 1 : index - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" compact variant="paper"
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
          <CanvasButton x={10} y={contentY + 84} width={48} height={44} label="‹" compact variant="paper"
            onPress={() => setMobileSponsorIndex((index) => index <= 0 ? SPONSOR_GIFTS.length - 1 : index - 1)} />
          <CanvasButton x={66} y={contentY + 84} width={48} height={44} label="›" compact variant="paper"
            onPress={() => setMobileSponsorIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
          <CanvasButton x={122} y={contentY + 84} width={Math.max(120, screenWidth - 134)} height={44}
            label="CADEAU SUIVANT" compact variant="burgundy"
            onPress={() => setMobileSponsorIndex((index) => (index + 1) % SPONSOR_GIFTS.length)} />
        </>
      )}


      {mobileMenuOpen && (
        <>
          <Panel x={8} y={84} width={screenWidth - 16} height={screenHeight - 94}
            title="MENU DU POSTE"
            detail={"APPLICATIONS · PAGE " + (mobileMenuPage + 1) + "/" + mobileMenuPageCount}
            tone="paper" retro />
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
                retro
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
                height={screenHeight < 250 ? 22 : 28} label="PAGE −" compact variant="paper" retro
                onPress={() => setMobileMenuPage((page) => page <= 0 ? mobileMenuPageCount - 1 : page - 1)} />
              <CanvasButton x={18 + (screenWidth - 30) / 2} y={screenHeight - (screenHeight < 250 ? 27 : 39)} width={(screenWidth - 30) / 2}
                height={screenHeight < 250 ? 22 : 28} label="PAGE +" compact variant="paper" retro
                onPress={() => setMobileMenuPage((page) => (page + 1) % mobileMenuPageCount)} />
            </>
          )}
        </>
      )}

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
  const selectedMentorRecord = mentorTributeRecords.find((entry) => entry.tribute.id === selectedSimulationTributeId)
    ?? mentorTributeRecords[0]
    ?? null;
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
          text={activeTab === "home" ? "ORDINATEUR PERSONNEL · SYSTÈME LOCAL" : "APPLICATION · LES JEUX DE PANEM"}
          x={18}
          y={11}
          style={{ fontFamily: "Courier New", fontSize: 17, fontWeight: "bold", fill: palette.paperLight, letterSpacing: 2 }}
        />
        <pixiText
          text={activeTab === "home" ? "POSTE DE TRAVAIL · PROPRIÉTÉ PERSONNELLE" : "APPLICATION · LES JEUX DE PANEM"}
          x={18}
          y={36}
          style={{ fontFamily: "Courier New", fontSize: 12, fill: 0xc9bea3, letterSpacing: 1 }}
        />
        <CanvasButton
          x={W - 145} y={10} width={126} height={40}
          label="POSTE DE TRAVAIL" compact variant="paper"
          onPress={() => { setDesktopMenuOpen(false); onNavigate("home"); }}
        />

        {activeTab === "home" ? (
          <>
            <pixiText
              text="POSTE DE TRAVAIL"
              x={42}
              y={102}
              style={{ fontFamily: "Courier New", fontSize: 35, fontWeight: "bold", fill: palette.paperLight }}
            />
            <pixiText
              text="Vos applications, vos dossiers et vos archives."
              x={44}
              y={145}
              style={{ fontFamily: "Georgia", fontSize: 18, fill: palette.mutedInk }}
            />
            <pixiText
              text="PROGRAMMES INSTALLÉS"
              x={44}
              y={177}
              style={{ fontFamily: "Courier New", fontSize: 11, fontWeight: "bold", fill: palette.burgundy, letterSpacing: 1.2 }}
            />
            <CanvasButton
              x={42} y={198} width={158} height={72}
              label="L'EXPIATION" detail="Jeux et mentorat"
              variant="burgundy" onPress={onOpenProgram}
            />
            <CanvasButton
              x={211} y={198} width={158} height={72}
              label="FICHES" detail={game.tributes.length + game.unassignedTributes.length + " dossier(s)"}
              variant="paper" onPress={() => onNavigate("districts")}
            />
            <CanvasButton
              x={380} y={198} width={158} height={72}
              label="DISTRICTS" detail="Registre des 12 districts"
              variant="olive" onPress={() => onNavigate("tributes")}
            />
            <CanvasButton
              x={42} y={283} width={158} height={72}
              label="ENCYCLOPÉDIE" detail="Histoire de Panem"
              variant="paper" onPress={() => onNavigate("district-guide")}
            />
            <CanvasButton
              x={211} y={283} width={158} height={72}
              label="ATLAS DES ARÈNES" detail="Biomes et dangers"
              variant="olive" onPress={() => onNavigate("arena-guide")}
            />
            <CanvasButton
              x={380} y={283} width={158} height={72}
              label="RÉSEAU" detail="Salle des mentors"
              variant="burgundy" onPress={() => onNavigate("multiplayer")}
            />
            <CanvasButton
              x={42} y={368} width={158} height={72}
              label="ARCHIVES" detail={(game.completedEditions?.length ?? 0) + " édition(s)"}
              variant="paper" onPress={() => onNavigate("foundation")}
            />
            <CanvasButton
              x={211} y={368} width={158} height={72}
              label="COMMÉMORATION" detail={game.memorial.length + " histoire(s)"}
              variant="paper" onPress={() => onNavigate("memorial")}
            />
            <CanvasButton
              x={380} y={368} width={158} height={72}
              label="PRÉFÉRENCES" detail="Système et sauvegardes"
              variant="olive" onPress={() => onNavigate("settings")}
            />

            <Panel
              x={556} y={198} width={200} height={242}
              title="ÉTAT DU POSTE"
              detail="ORDINATEUR PERSONNEL · LOCAL"
              tone="olive"
              lines={[
                "Programme : installé",
                "Tributs : " + game.tributes.length,
                "Réserve : " + game.unassignedTributes.length,
                "Atelier : " + game.creativeTributes.length,
                "Archives : " + (game.completedEditions?.length ?? 0)
              ]}
            />
            <Panel
              x={42} y={458} width={714} height={78}
              title="ESPACE PERSONNEL"
              detail="Les dossiers et préférences sont conservés sur cet appareil."
              lines={["Ouvrez une application depuis le bureau. Vos éditions restent indépendantes des autres mentors."]}
            />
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
                  <CanvasButton x={8} y={H - 190} width={144} height={24}
                    label="AUTRES RUBRIQUES" compact variant="paper"
                    onPress={() => setDesktopMenuOpen(true)} />
                  <CanvasButton x={8} y={H - 164} width={144} height={42}
                    label="POSTE DE TRAVAIL" compact variant="paper"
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

              {activeTab === "creative" && (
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

              {(activeTab === "simulation" || activeTab === "creative-simulation") && (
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
                        {mentorTributeRecords.slice(0, 4).map((entry, index) => (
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
                      </pixiContainer>
                      <Panel
                        x={Math.max(255, contentWidth * 0.46)} y={202}
                        width={contentWidth - Math.max(273, contentWidth * 0.46 + 18)}
                        height={188}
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
                            : "Aucune donnée de besoin enregistrée"),
                          "INVENTAIRE · " + ((selectedMentorRecord.state.inventory ?? []).slice(0, 3).map((item) => item.label + " ×" + item.quantity).join(" · ") || selectedMentorRecord.state.resources.slice(0, 3).join(" · ") || "Aucun objet enregistré")
                        ] : ["Les informations de suivi apparaîtront ici lorsque des tributs seront inscrits dans votre district."]}
                      />
                      <Panel
                        x={18} y={396} width={contentWidth - 36} height={40}
                        title="DERNIÈRES TRANSMISSIONS"
                        detail={events.slice(0, 2).map((event) => "J" + event.day + " · " + event.title).join("   /   ") || "Aucun événement enregistré."}
                      />
                      {canControlSimulation && simulation.status === "running" ? (
                        <>
                          <CanvasButton x={18} y={442} width={(contentWidth - 46) / 2} height={34}
                            label="FAIT SUIVANT" compact onPress={onAdvance} variant="burgundy" />
                          <CanvasButton x={28 + (contentWidth - 46) / 2} y={442} width={(contentWidth - 46) / 2} height={34}
                            label={paused ? "REPRENDRE" : "PAUSE"} compact onPress={onTogglePause} variant="olive" />
                        </>
                      ) : activeTab === "creative-simulation" && simulation.status === "finished" ? (
                        <CanvasButton x={18} y={442} width={contentWidth - 36} height={34}
                          label="EFFACER L'ÉDITION CRÉATIVE" compact onPress={onResetCreative} variant="burgundy" />
                      ) : (
                        <pixiText text="CONSULTATION · JOURNAL ET DOSSIERS CONSERVÉS"
                          x={18} y={450} style={{ fontFamily: "Courier New", fontSize: 10, fill: palette.mutedInk }} />
                      )}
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

              {activeTab === "memorial" && (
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

              {activeTab === "settings" && (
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
                    title="ORDINATEUR PERSONNEL" detail={edition === "pc" ? "Ordinateur personnel · écran 4:3." : "Ordinateur personnel · édition Android."} />
                </>
              )}

              {activeTab === "district-guide" && (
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

              {activeTab === "arena-guide" && (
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

              {activeTab === "sponsors-guide" && (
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

              {activeTab === "creative-records" && (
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

              {activeTab === "creative-arena" && (
                <>
                  <Panel x={18} y={108} width={contentWidth - 36} height={135} title="PRÉPARATION DE L'ÉDITION" detail="Les personnages créés restent dans votre registre." lines={["Sélection du format, choix du district mentor et tribut représentant.", "Présentation aux sponsors, puis compte à rebours."]} />
                  <CanvasButton x={18} y={270} width={contentWidth - 36} height={72} label="LANCER LA PRÉPARATION" variant="burgundy" onPress={onOpenArena} />
                  <CanvasButton x={18} y={354} width={contentWidth - 36} height={64} label="RETOUR À L'ATELIER" variant="paper" onPress={() => onNavigate("creative")} />
                </>
              )}
              {desktopMenuOpen && (
                <pixiContainer>
                  <pixiGraphics draw={(g) => drawBox(g, contentWidth, contentHeight, retroPalette.bg, retroPalette.green, 3)} />
                  <pixiGraphics draw={(g) => {
                    g.clear();
                    g.rect(0, 0, contentWidth, 8).fill({ color: retroPalette.green });
                    g.rect(0, 8, contentWidth, 2).fill({ color: retroPalette.cyan });
                  }} />
                  <pixiGraphics draw={(g) => drawScanlines(g, contentWidth, contentHeight)} />
                  <pixiText text="MENU DU POSTE" x={18} y={20}
                    style={{ fontFamily: "Courier New", fontSize: 29, fontWeight: "bold", fill: retroPalette.green }} />
                  <pixiText text="ORDINATEUR PERSONNEL · APPLICATIONS ET DOSSIERS"
                    x={18} y={58} style={{ fontFamily: "Courier New", fontSize: 12, fill: retroPalette.cyan }} />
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
                        retro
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
  const yogaReady = useYogaReady();

  if (!yogaReady) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          minHeight: "100%",
          display: "grid",
          placeItems: "center",
          color: "#e6dcc2",
          background: "#20291f",
          fontFamily: "Georgia, serif"
        }}
      >
        Préparation de l’interface…
      </div>
    );
  }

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
