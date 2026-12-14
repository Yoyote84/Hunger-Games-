import type { GameState, Tribute, GameMode } from "@/lib/model";
import type { MultiplayerSession } from "@/components/MultiplayerPanel";
import type { SponsorGiftCategory } from "@/lib/sponsorship";

export type OsTheme = "capitol" | "phosphor-green" | "amber" | "cyan" | "orange";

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
    bg: 0x080d18, panel: 0x101a29, panelRaised: 0x1b2939,
    green: 0x79c6b5, greenDim: 0x315e58, amber: 0xd8b875,
    orange: 0xc76c58, cyan: 0x84c8d7, turquoise: 0xa2d7ca,
    text: 0xf2ecdf, border: 0xb69b67, scanline: 0x9ca9b4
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

// Application bridge: Panem OS can call into the existing Hunger Games engine
export interface GameBridge {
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
