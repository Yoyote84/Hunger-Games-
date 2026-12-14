import { useCallback, useReducer, useRef, useMemo } from "react";
import type {
  OsState,
  OsActions,
  OsContextValue,
  OsWindow,
  OsAppDefinition,
  OsFile,
  OsProcess,
  OsNotification,
  OsTheme,
  GameBridge
} from "./types";

/* ------------------------------------------------------------------ */
/* État initial                                                       */
/* ------------------------------------------------------------------ */

const DESKTOP_WIDTH = 800;
const DESKTOP_HEIGHT = 600;

const initialFiles: OsFile[] = [
  {
    id: "fs-001",
    name: "ARCHIVES",
    type: "folder",
    size: 0,
    createdAt: Date.now(),
    modifiedAt: Date.now(),
    parentId: null,
    metadata: { description: "Chroniques et éditions conservées" }
  },
  {
    id: "fs-002",
    name: "REGISTRE DES TRIBUTS",
    type: "folder",
    size: 0,
    createdAt: Date.now(),
    modifiedAt: Date.now(),
    parentId: null,
    metadata: { description: "Fiches et dossiers des tributs" }
  },
  {
    id: "fs-003",
    name: "CARTOGRAPHIE",
    type: "folder",
    size: 0,
    createdAt: Date.now(),
    modifiedAt: Date.now(),
    parentId: null,
    metadata: { description: "Districts et arènes de Panem" }
  },
  {
    id: "fs-004",
    name: "TERMINAL",
    type: "application",
    size: 42,
    createdAt: Date.now(),
    modifiedAt: Date.now(),
    parentId: null,
    metadata: { description: "Interface ligne de commande PANEM OS" }
  },
  {
    id: "fs-005",
    name: "README.OS",
    type: "document",
    size: 1024,
    createdAt: Date.now(),
    modifiedAt: Date.now(),
    parentId: null,
    content:
      "PANEM OS — Système d'exploitation expérimental v1.0\n\nOrdinateur militaire et scientifique des années 1980.\nToutes les applications partagent les services du système central.\nLe jeu Hunger Games s'exécute comme une application parmi d'autres."
  }
];

const initialState: OsState = {
  theme: "phosphor-green",
  desktopIcons: ["fs-004", "fs-001", "fs-002", "fs-003", "fs-005"],
  openWindows: [],
  focusedWindowId: null,
  nextZIndex: 10,
  files: initialFiles,
  processes: [],
  notifications: [],
  clipboard: null,
  wallpaper: "stars",
  soundEnabled: true,
  volume: 70
};

/* ------------------------------------------------------------------ */
/* Réduiseur                                                          */
/* ------------------------------------------------------------------ */

function osReducer(state: OsState, action: OsAction): OsState {
  switch (action.type) {
    case "OPEN_WINDOW": {
      const app = action.app;
      if (!app) return state;
      const id = `win-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const window: OsWindow = {
        id,
        appId: app.id,
        title: app.name,
        x: 40 + (state.openWindows.length * 22) % (DESKTOP_WIDTH - app.defaultWidth - 40),
        y: 40 + (state.openWindows.length * 22) % (DESKTOP_HEIGHT - app.defaultHeight - 80),
        width: app.defaultWidth,
        height: app.defaultHeight,
        minWidth: app.minWidth,
        minHeight: app.minHeight,
        maximized: false,
        minimized: false,
        focused: true,
        zIndex: state.nextZIndex + 1,
        createdAt: Date.now()
      };
      const next = {
        ...state,
        openWindows: state.openWindows.map((w) => ({ ...w, focused: false })).concat(window),
        focusedWindowId: id,
        nextZIndex: state.nextZIndex + 1
      };
      // Démarrer le processus de l'application
      next.processes = next.processes.filter((p) => p.appId !== app.id);
      next.processes.push({
        id: `proc-${id}`,
        appId: app.id,
        name: app.name,
        state: "running",
        cpu: 5,
        memory: app.id === "game" ? 40 : 12,
        startedAt: Date.now()
      });
      return next;
    }
    case "CLOSE_WINDOW": {
      const id = action.windowId;
      const win = state.openWindows.find((w) => w.id === id);
      const next = {
        ...state,
        openWindows: state.openWindows.filter((w) => w.id !== id),
        focusedWindowId: state.focusedWindowId === id
          ? state.openWindows.find((w) => w.id !== id)?.id ?? null
          : state.focusedWindowId
      };
      if (win) {
        next.processes = next.processes.filter((p) => p.appId !== win.appId);
      }
      return next;
    }
    case "FOCUS_WINDOW": {
      const id = action.windowId;
      return {
        ...state,
        openWindows: state.openWindows.map((w) =>
          w.id === id ? { ...w, focused: true, minimized: false, zIndex: state.nextZIndex + 1 } : { ...w, focused: false }
        ),
        focusedWindowId: id,
        nextZIndex: state.nextZIndex + 1
      };
    }
    case "MINIMIZE_WINDOW": {
      return {
        ...state,
        openWindows: state.openWindows.map((w) =>
          w.id === action.windowId ? { ...w, minimized: true, focused: false } : w
        ),
        focusedWindowId: state.focusedWindowId === action.windowId ? null : state.focusedWindowId
      };
    }
    case "MAXIMIZE_WINDOW": {
      return {
        ...state,
        openWindows: state.openWindows.map((w) =>
          w.id === action.windowId
            ? { ...w, maximized: !w.maximized, x: 0, y: 0, width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT }
            : w
        )
      };
    }
    case "MOVE_WINDOW": {
      return {
        ...state,
        openWindows: state.openWindows.map((w) =>
          w.id === action.windowId ? { ...w, x: action.x, y: action.y } : w
        )
      };
    }
    case "RESIZE_WINDOW": {
      return {
        ...state,
        openWindows: state.openWindows.map((w) =>
          w.id === action.windowId
            ? { ...w, width: Math.max(w.minWidth, action.width), height: Math.max(w.minHeight, action.height) }
            : w
        )
      };
    }
    case "CREATE_FILE": {
      const file: OsFile = {
        ...action.file,
        id: `fs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
        modifiedAt: Date.now()
      };
      return { ...state, files: [...state.files, file] };
    }
    case "DELETE_FILE": {
      return {
        ...state,
        files: state.files.filter((f) => f.id !== action.fileId),
        desktopIcons: state.desktopIcons.filter((id) => id !== action.fileId)
      };
    }
    case "NOTIFY": {
      const notification: OsNotification = {
        id: `notif-${Date.now()}`,
        title: action.title,
        body: action.body,
        appId: action.appId,
        timestamp: Date.now(),
        read: false,
        action: action.action
      };
      return { ...state, notifications: [notification, ...state.notifications].slice(0, 50) };
    }
    case "MARK_NOTIFICATION_READ": {
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.notificationId ? { ...n, read: true } : n
        )
      };
    }
    case "SET_THEME": {
      return { ...state, theme: action.theme };
    }
    case "SET_VOLUME": {
      return { ...state, volume: Math.max(0, Math.min(100, action.volume)) };
    }
    case "SET_SOUND_ENABLED": {
      return { ...state, soundEnabled: action.enabled };
    }
    case "SET_CLIPBOARD": {
      return { ...state, clipboard: action.clipboard };
    }
    default:
      return state;
  }
}

type OsAction =
  | { type: "OPEN_WINDOW"; app: OsAppDefinition }
  | { type: "CLOSE_WINDOW"; windowId: string }
  | { type: "FOCUS_WINDOW"; windowId: string }
  | { type: "MINIMIZE_WINDOW"; windowId: string }
  | { type: "MAXIMIZE_WINDOW"; windowId: string }
  | { type: "MOVE_WINDOW"; windowId: string; x: number; y: number }
  | { type: "RESIZE_WINDOW"; windowId: string; width: number; height: number }
  | { type: "CREATE_FILE"; file: Omit<OsFile, "id" | "createdAt" | "modifiedAt"> }
  | { type: "DELETE_FILE"; fileId: string }
  | { type: "NOTIFY"; title: string; body: string; appId: string; action?: () => void }
  | { type: "MARK_NOTIFICATION_READ"; notificationId: string }
  | { type: "SET_THEME"; theme: OsTheme }
  | { type: "SET_VOLUME"; volume: number }
  | { type: "SET_SOUND_ENABLED"; enabled: boolean }
  | { type: "SET_CLIPBOARD"; clipboard: { type: string; data: unknown } | null };

/* ------------------------------------------------------------------ */
/* Hook et contexte                                                   */
/* ------------------------------------------------------------------ */

export function usePanemOs(bridge?: GameBridge): OsContextValue {
  const [state, dispatch] = useReducer(osReducer, { ...initialState, soundEnabled: bridge?.gameSoundEnabled ?? false });

  const openWindow = useCallback(
    (appId: string, props?: Record<string, unknown>) => {
      const app = APP_REGISTRY.find((a) => a.id === appId);
      if (!app) return;
      dispatch({ type: "OPEN_WINDOW", app });
    },
    []
  );

  const closeWindow = useCallback((windowId: string) => {
    dispatch({ type: "CLOSE_WINDOW", windowId });
  }, []);

  const focusWindow = useCallback((windowId: string) => {
    dispatch({ type: "FOCUS_WINDOW", windowId });
  }, []);

  const minimizeWindow = useCallback((windowId: string) => {
    dispatch({ type: "MINIMIZE_WINDOW", windowId });
  }, []);

  const maximizeWindow = useCallback((windowId: string) => {
    dispatch({ type: "MAXIMIZE_WINDOW", windowId });
  }, []);

  const moveWindow = useCallback((windowId: string, x: number, y: number) => {
    dispatch({ type: "MOVE_WINDOW", windowId, x, y });
  }, []);

  const resizeWindow = useCallback((windowId: string, width: number, height: number) => {
    dispatch({ type: "RESIZE_WINDOW", windowId, width, height });
  }, []);

  const createFile = useCallback((file: Omit<OsFile, "id" | "createdAt" | "modifiedAt">) => {
    dispatch({ type: "CREATE_FILE", file });
  }, []);

  const deleteFile = useCallback((fileId: string) => {
    dispatch({ type: "DELETE_FILE", fileId });
  }, []);

  const notify = useCallback(
    (title: string, body: string, appId: string, action?: () => void) => {
      dispatch({ type: "NOTIFY", title, body, appId, action });
    },
    []
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    dispatch({ type: "MARK_NOTIFICATION_READ", notificationId });
  }, []);

  const setTheme = useCallback((theme: OsTheme) => {
    dispatch({ type: "SET_THEME", theme });
  }, []);

  const setVolume = useCallback((volume: number) => {
    dispatch({ type: "SET_VOLUME", volume });
    if (bridge) bridge.changeGameVolume(volume - (bridge.gameVolume || 0));
  }, [bridge]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    dispatch({ type: "SET_SOUND_ENABLED", enabled });
    if (bridge && bridge.gameSoundEnabled !== enabled) bridge.toggleGameSound();
  }, [bridge]);

  const actions: OsActions = {
    openWindow, closeWindow, focusWindow, minimizeWindow, maximizeWindow,
    moveWindow, resizeWindow, createFile, deleteFile, notify,
    markNotificationRead, setTheme, setVolume, setSoundEnabled
  };

  return useMemo(
    () => ({ state, actions }),
    [state, actions]
  );
}

import { createContext, useContext } from "react";

export const PanemOsContext = createContext<OsContextValue | null>(null);

export function usePanemOsContext(): OsContextValue {
  const ctx = useContext(PanemOsContext);
  if (!ctx) throw new Error("usePanemOsContext must be used within a PanemOsProvider");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Registre des applications                                          */
/* ------------------------------------------------------------------ */

export const APP_REGISTRY: OsAppDefinition[] = [];

export function registerApp(app: OsAppDefinition) {
  const existingIndex = APP_REGISTRY.findIndex((entry) => entry.id === app.id);
  if (existingIndex === -1) APP_REGISTRY.push(app);
  else APP_REGISTRY[existingIndex] = app;
}

export function getApp(appId: string): OsAppDefinition | undefined {
  return APP_REGISTRY.find((a) => a.id === appId);
}
