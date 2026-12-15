import type { ReactNode } from "react";
import type { GameState, Tribute, GameMode } from "@/lib/model";
import type { MultiplayerSession } from "@/components/MultiplayerPanel";
import type { SponsorGiftCategory } from "@/lib/sponsorship";

export type MentorMonitorView =
  | "tributes" | "live" | "observation" | "health" | "equipment"
  | "strategy" | "arena" | "events" | "journal" | "archive";

export type OsTheme = "capitol" | "phosphor-green" | "amber" | "cyan" | "orange" | "midnight" | "ivory" | "pearl" | "gold" | "chrome";

export interface OsColorPalette {
  bg: number;
  panel: number;
  panelRaised: number;
  green: number;
  greenDim: number;
  amber: number;
  orange: number;
  cyan: number;
  turquoise: number;
  text: number;
  border: number;
  scanline: number;
}

export const OS_PALETTES: Record<OsTheme, OsColorPalette> = {
  capitol: {
    bg: 0x02060b, panel: 0x08121a, panelRaised: 0x0d1d25,
    green: 0x62f5a5, greenDim: 0x245d49, amber: 0xe9b64d,
    orange: 0xff6d83, cyan: 0x59d9f2, turquoise: 0x45e6c1,
    text: 0xd9ffe9, border: 0x55dca1, scanline: 0x59d9a8
  },
  "phosphor-green": {
    bg: 0x020204,
    panel: 0x070b08,
    panelRaised: 0x0c1410,
    green: 0x4dff88,
    greenDim: 0x1d5c3a,
    amber: 0xffb000,
    orange: 0xff4d2e,
    cyan: 0x00e5ff,
    turquoise: 0x00ffcc,
    text: 0xcfeee0,
    border: 0x4dff88,
    scanline: 0x4dff88
  },
  amber: {
    bg: 0x0a0502,
    panel: 0x140a04,
    panelRaised: 0x1c0e06,
    green: 0xffb000,
    greenDim: 0x5c3a1d,
    amber: 0xffb000,
    orange: 0xff6b2e,
    cyan: 0xffd000,
    turquoise: 0xffcc00,
    text: 0xffefd0,
    border: 0xffb000,
    scanline: 0xffb000
  },
  cyan: {
    bg: 0x02040a,
    panel: 0x040a14,
    panelRaised: 0x060e1c,
    green: 0x00e5ff,
    greenDim: 0x1d5c7a,
    amber: 0x00ffcc,
    orange: 0x2e6bff,
    cyan: 0x00e5ff,
    turquoise: 0x00ffcc,
    text: 0xd0eeff,
    border: 0x00e5ff,
    scanline: 0x00e5ff
  },
  orange: {
    bg: 0x0a0502,
    panel: 0x140a04,
    panelRaised: 0x1c0e06,
    green: 0xff4d2e,
    greenDim: 0x5c1d1d,
    amber: 0xffb000,
    orange: 0xff4d2e,
    cyan: 0xff8040,
    turquoise: 0xffaa66,
    text: 0xffd0c0,
    border: 0xff4d2e,
    scanline: 0xff4d2e
  },
  // Nouveaux thèmes inspirés de l'identité du Capitole
  midnight: {
    bg: 0x050510,
    panel: 0x0a0a14,
    panelRaised: 0x101020,
    green: 0x4dff88,
    greenDim: 0x1a5c3a,
    amber: 0xffd700,
    orange: 0xff8c00,
    cyan: 0x00e5ff,
    turquoise: 0x00ffcc,
    text: 0xe0e8f0,
    border: 0x9999ff,
    scanline: 0x5566aa
  },
  ivory: {
    bg: 0xf5f0e0,
    panel: 0xebe5d0,
    panelRaised: 0xd4c8bc,
    green: 0x2a7a44,
    greenDim: 0x1a5c3a,
    amber: 0xc9a966,
    orange: 0xe57373,
    cyan: 0x81a1c1,
    turquoise: 0x78c8d8,
    text: 0x2c3e50,
    border: 0x84a98c,
    scanline: 0x84a98c
  },
  pearl: {
    bg: 0xe8e4f0,
    panel: 0xd0c8dc,
    panelRaised: 0xb5a0c4,
    green: 0x7df9ff,
    greenDim: 0x5c96d6,
    amber: 0xffd18a,
    orange: 0xff9ff2,
    cyan: 0x7dcfea,
    turquoise: 0x5bbdd9,
    text: 0x2c3e50,
    border: 0x5d6d7e,
    scanline: 0x5d6d7e
  },
  gold: {
    bg: 0x202010,
    panel: 0x303020,
    panelRaised: 0x404030,
    green: 0x32cd32,
    greenDim: 0x2e8b57,
    amber: 0xffbf00,
    orange: 0xff6b6b,
    cyan: 0x00e5ff,
    turquoise: 0x50c878,
    text: 0xfff2c2,
    border: 0xffd700,
    scanline: 0xff8c00
  },
  chrome: {
    bg: 0x18181b,
    panel: 0x202025,
    panelRaised: 0x2a2a30,
    green: 0x2ecc71,
    greenDim: 0x1e8449,
    amber: 0xf1c40f,
    orange: 0xe67e22,
    cyan: 0x00e5ff,
    turquoise: 0x1abc9c,
    text: 0xecf0f1,
    border: 0x95a5a6,
    scanline: 0x7f8c8d
  }
};

export interface OsWindow {
  id: string;
  appId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  maximized: boolean;
  minimized: boolean;
  focused: boolean;
  zIndex: number;
  createdAt: number;
}

export interface OsAppDefinition {
  id: string;
  name: string;
  icon: string;
  category: "system" | "utility" | "game" | "communications" | "media" | "archive";
  component: React.ComponentType<any>;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  resizable: boolean;
  movable: boolean;
  closable: boolean;
}

export interface OsFile {
  id: string;
  name: string;
  type: "folder" | "document" | "image" | "video" | "audio" | "application" | "system";
  size: number;
  createdAt: number;
  modifiedAt: number;
  parentId: string | null;
  content?: string;
  metadata?: Record<string, unknown>;
}

export interface OsProcess {
  id: string;
  appId: string;
  name: string;
  state: "running" | "paused" | "stopped";
  cpu: number;
  memory: number;
  startedAt: number;
}

export interface OsNotification {
  id: string;
  title: string;
  body: string;
  appId: string;
  timestamp: number;
  read: boolean;
  action?: () => void;
}

/**
 * Convertit une valeur couleur Pixi (0xRRGGBB) en chaîne CSS rgb().
 */
export function toCss(color: number): string {
  return `rgb(${(color >> 16) & 255},${(color >> 8) & 255},${color & 255})`;
}

export interface OsState {
  theme: OsTheme;
  desktopIcons: string[]; // appIds
  openWindows: OsWindow[];
  focusedWindowId: string | null;
  nextZIndex: number;
  files: OsFile[];
  processes: OsProcess[];
  notifications: OsNotification[];
  clipboard: { type: string; data: unknown } | null;
  wallpaper: string;
  soundEnabled: boolean;
  volume: number;
}

export interface OsActions {
  openWindow: (appId: string, props?: Record<string, unknown>) => void;
  closeWindow: (windowId: string) => void;
  focusWindow: (windowId: string) => void;
  minimizeWindow: (windowId: string) => void;
  maximizeWindow: (windowId: string) => void;
  moveWindow: (windowId: string, x: number, y: number) => void;
  resizeWindow: (windowId: string, width: number, height: number) => void;
  createFile: (file: Omit<OsFile, "id" | "createdAt" | "modifiedAt">) => void;
  deleteFile: (fileId: string) => void;
  notify: (title: string, body: string, appId: string, action?: () => void) => void;
  markNotificationRead: (notificationId: string) => void;
  setTheme: (theme: OsTheme) => void;
  setVolume: (volume: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
}

export interface OsContextValue {
  state: OsState;
  actions: OsActions;
}

// Pont du moteur : l'espace de jeu natif et les outils PANEM OS partagent le moteur des Jeux.
export interface SponsorOfficeControl {
  availableGiftIds: string[];
  recipients: Tribute[];
  day: number;
  balance: number | null;
  selectedGiftId: string | null;
  selectedRecipientId: string;
  disabled: boolean;
  canDispatch: boolean;
  onSelectGift: (giftId: string) => void;
  onSelectRecipient: (tributeId: string) => void;
  onDispatch: () => void;
}

export interface GameBridge {
  /** Overlay de suivi Panem affiché au-dessus du jeu, si un moniteur est ouvert. */
  overlay?: ReactNode;
  game: GameState;
  setGame: (next: GameState | ((prev: GameState) => GameState)) => void;
  activeTab: string;
  navigateTo: (tab: string) => void;
  navigateBack: () => void;
  gameMode: GameMode;
  setGameMode: (mode: GameMode, destination?: string) => void;
  multiplayerSession: MultiplayerSession | null;
  mentorDistrict: number | null;
  setMentorDistrict: (district: number | null) => void;
  notice: string;
  setNotice: (msg: string) => void;
  gameSoundEnabled: boolean;
  gameVolume: number;
  toggleGameSound: () => void;
  changeGameVolume: (delta: number) => void;
  computerPoweredOn: boolean;
  onPowerToggle: () => void;
  selectedDistrict: number;
  paused: boolean;
  canControlSimulation: boolean;
  canControlMentorInventory: boolean;
  onMentorInventoryAction: (action: "use" | "equip" | "unequip", tributeId: string, itemId: string) => void;
  sponsorOffice: SponsorOfficeControl;
  openMentorMonitor: (view: MentorMonitorView) => void;
  onOpenProgram: () => void;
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
}
