"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Assets, Container, Graphics, Rectangle, Sprite, Texture } from "pixi.js";
import type { GameMode, GameState, Tribute } from "@/lib/model";
import type { MentorMonitorView, SponsorOfficeControl } from "@/components/panem/os/types";

export type WorkspaceTab =
  | "home" | "dashboard" | "rules" | "district-guide" | "arena-guide"
  | "sponsors-guide" | "foundation" | "districts" | "tributes"
  | "simulation" | "mentor" | "multiplayer" | "creative" | "creative-records"
  | "creative-arena" | "creative-simulation" | "memorial" | "settings";

export type Edition = "pc" | "mobile";

export type Props = {
  edition: Edition;
  activeTab: WorkspaceTab;
  game: GameState;
  gameMode: GameMode;
  selectedDistrict: number;
  mentorDistrict: number | null;
  notice: string;
  paused: boolean;
  canControlSimulation: boolean;
  canControlMentorInventory: boolean;
  sponsorOffice: SponsorOfficeControl;
  onOpenMentorMonitor: (view: MentorMonitorView) => void;
  gameSoundEnabled: boolean;
  gameVolume: number;
  onToggleGameSound: () => void;
  onChangeGameVolume: (volume: number) => void;
  onMentorInventoryAction: (action: "use" | "equip" | "unequip", tributeId: string, itemId: string) => void;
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

export const W = 800;
export const H = 600;

export const palette = {
  shell: 0x071019,
  shellLight: 0x0d1b25,
  olive: 0x07110f,
  oliveDeep: 0x02060b,
  oliveRaised: 0x0c1d1b,
  paper: 0x09151a,
  paperLight: 0xd9ffe9,
  paperDark: 0x102720,
  ink: 0xd9ffe9,
  mutedInk: 0x8db7a4,
  brass: 0xe9b64d,
  brassLight: 0xffd878,
  burgundy: 0x512033,
  burgundyDark: 0x210c17,
  line: 0x55dca1,
  white: 0xf0fff7
};

export const labels: Record<WorkspaceTab, string> = {
  home: "Centre de commandement",
  dashboard: "Bureau des éditions",
  rules: "Bibliothèque réglementaire",
  "district-guide": "Atlas des districts",
  "arena-guide": "Atlas des arènes",
  "sponsors-guide": "Bureau des sponsors",
  foundation: "Archives nationales",
  districts: "Registre des tributs",
  tributes: "Administration des districts",
  simulation: "Régie centrale des arènes",
  mentor: "Poste du mentor",
  multiplayer: "Réseau des mentors",
  creative: "Atelier de création",
  "creative-records": "Réserve créative",
  "creative-arena": "Préparation de l'arène",
  "creative-simulation": "Direct de l’édition créative",
  memorial: "Mémorial des tributs",
  settings: "Administration système"
};

export const pageDescriptions: Partial<Record<WorkspaceTab, string>> = {
  dashboard: "Créer, préparer et gérer les éditions de Panem.",
  rules: "Protocoles officiels, règlements et procédures des Jeux.",
  "district-guide": "Atlas documentaire des douze districts.",
  "arena-guide": "Biomes, conditions, ressources et dangers des arènes.",
  "sponsors-guide": "Catalogue, fonds, soutiens et livraisons du Capitole.",
  foundation: "Chroniques, éditions terminées et dossiers conservés.",
  districts: "Registre, sélection et gestion des dossiers de tributs.",
  tributes: "Administration des districts et désignation du mentor.",
  simulation: "Direct, tableau des tributs et commandes de progression.",
  mentor: "Dossiers du district, transmissions autorisées et inventaire du mentor.",
  multiplayer: "Salons, rôles, votes et communications entre mentors humains.",
  creative: "Créer des personnages et composer une édition personnalisée.",
  "creative-records": "Registre et réserve des personnages personnalisés.",
  "creative-arena": "Constitution du roster et préparation avant le départ.",
  "creative-simulation": "Direct et suivi de l’édition personnalisée.",
  memorial: "Dossiers commémoratifs et histoire des tributs.",
  settings: "Paramètres de la station et de l’édition."
};

export const navItems: Array<{ tab: WorkspaceTab; label: string; group: string }> = [
  { tab: "dashboard", label: "ÉDITIONS", group: "COMMANDES" },
  { tab: "tributes", label: "DISTRICTS", group: "REGISTRES" },
  { tab: "districts", label: "TRIBUTS", group: "REGISTRES" },
  { tab: "simulation", label: "DIRECT", group: "RÉGIE" },
  { tab: "mentor", label: "MENTOR", group: "RÉGIE" },
  { tab: "multiplayer", label: "RÉSEAU", group: "LIAISONS" },
  { tab: "foundation", label: "ARCHIVES", group: "MÉMOIRE" },
  { tab: "settings", label: "SYSTÈME", group: "ADMINISTRATION" }
];

export function drawBox(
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

export function Panel({
  x, y, width, height, title, detail, lines = [], tone = "paper"
}: {
  x: number; y: number; width: number; height: number; title: string;
  detail?: string; lines?: string[]; tone?: "paper" | "olive" | "burgundy";
}) {
  const fill = tone === "olive" ? palette.oliveRaised : tone === "burgundy" ? palette.burgundyDark : palette.paper;
  const text = tone === "paper" ? palette.ink : palette.paperLight;
  const muted = tone === "paper" ? palette.mutedInk : 0xd7c8a9;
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
    drawBox(g, width, height, fill, tone === "paper" ? palette.line : palette.brass, 3);
    g.rect(0, 0, width, 5).fill({ color: tone === "burgundy" ? palette.brassLight : palette.brass });
  }, [fill, height, tone, width]);

  return (
    <pixiContainer x={x} y={y}>
      <pixiGraphics draw={draw} />
      <pixiText
        text={titleRows.join("\n")}
        x={16}
        y={titleY}
        style={{
          fontFamily: "Georgia",
          fontSize: titleFontSize,
          lineHeight: titleFontSize * 1.15,
          fill: text,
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
            fill: muted
          }}
        />
      ) : null}
      {bodyRows.length > 0 ? (
        <pixiText
          text={bodyRows.join("\n")}
          x={16}
          y={bodyY}
          style={{
            fontFamily: "Georgia",
            fontSize: bodyFontSize,
            lineHeight: bodyLineHeight,
            fill: text
          }}
        />
      ) : null}
    </pixiContainer>
  );
}

export function CanvasButton({
  x, y, width, height, label, detail, accessibilityLabel, onPress, variant = "olive", compact = false
}: {
  x: number; y: number; width: number; height: number; label: string;
  detail?: string; accessibilityLabel?: string; onPress: () => void; variant?: "olive" | "paper" | "burgundy";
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
    node.accessibleTitle = accessibilityLabel ?? label;
    const onTap = () => callbackRef.current();
    node.on("pointertap", onTap);
    return () => {
      node.off("pointertap", onTap);
    };
  }, [accessibilityLabel, height, label, width]);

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
          fill: foreground
        }}
      />
      {detailRows.length > 0 ? (
        <pixiText
          text={detailRows.join("\n")}
          x={10}
          y={Math.max(30, height - detailRows.length * detailLineHeight - 6)}
          style={{
            fontFamily: "Georgia",
            fontSize: detailFontSize,
            lineHeight: detailLineHeight,
            fill: foreground
          }}
        />
      ) : null}
    </pixiContainer>
  );
}

export function TributePortrait({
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

export function DistrictPoster({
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

export function Background({ width, height }: { width: number; height: number }) {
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

