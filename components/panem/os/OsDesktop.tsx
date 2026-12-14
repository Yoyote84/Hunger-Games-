"use client";

import { useCallback, useRef, useState } from "react";
import { usePanemOsContext } from "./OsContext";
import { APP_REGISTRY } from "./OsEngine";
import type { OsWindow, OsColorPalette, OsTheme, GameBridge } from "./types";
import { OS_PALETTES, toCss } from "./types";
import { OsIcon } from "./OsIcon";
import { OsWindowComponent } from "./OsWindow";
import { OsGameWorkspace } from "./OsGameWorkspace";
import { OsTaskbar } from "./OsTaskbar";
import { OsStartMenu } from "./OsStartMenu";
import { OsWallpaper } from "./OsWallpaper";
import { OsNotificationList } from "./OsNotificationList";
import styles from "./os.module.css";

// Enregistre les applications Panem OS (effet de bord : remplit APP_REGISTRY)
import "./apps/registry";

interface OsDesktopProps {
  bridge?: GameBridge;
  isDesktop?: boolean;
}

/**
 * Bureau PANEM OS — poste administratif rétrofuturiste du Capitole.
 * L'espace PixiJS des Jeux constitue directement le bureau jouable ; les outils
 * système restent accessibles depuis le menu Démarrer et en fenêtres superposées.
 * Le châssis physique, les vidéos d'intro et les sons restent intacts.
 */
export function OsDesktop({ bridge, isDesktop = true }: OsDesktopProps) {
  const { state, actions } = usePanemOsContext();
  const palette = OS_PALETTES[state.theme];
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);

  // Ouvrir une application depuis une icône de bureau ou le menu démarrer
  const openApp = useCallback(
    (appId: string) => {
      actions.openWindow(appId);
      setStartMenuOpen(false);
    },
    [actions]
  );

  // Fermer toutes les fenêtres d'une application
  const closeAppWindows = useCallback(
    (appId: string) => {
      state.openWindows
        .filter((w) => w.appId === appId)
        .forEach((w) => actions.closeWindow(w.id));
    },
    [state.openWindows, actions]
  );

  // Fermer le menu démarrer quand on clique sur le bureau
  const handleDesktopClick = useCallback(() => {
    setStartMenuOpen(false);
  }, []);

  // Gérer le clic sur une notification
  const handleNotificationAction = useCallback(
    (notificationId: string) => {
      const notif = state.notifications.find((n) => n.id === notificationId);
      if (notif?.action) {
        notif.action();
        actions.markNotificationRead(notificationId);
      }
    },
    [state.notifications, actions]
  );

  // Outils système du menu Démarrer ; le bureau lui-même est l'espace de jeu.
  const desktopApps = [
    { id: "terminal", label: "TERMINAL" },
    { id: "explorer", label: "EXPLORATEUR" },
    { id: "settings", label: "PARAMÈTRES" },
    { id: "media", label: "LECTEUR" },
    { id: "archives", label: "ARCHIVES" }
  ];

  return (
    <div
      ref={desktopRef}
      className={`os-desktop ${styles.root}`}
      data-os-theme={state.theme}
      aria-label="Bureau PANEM OS du Capitole"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: toCss(palette.bg)
      }}
      onClick={handleDesktopClick}
    >
      {/* Fond d'écran 1980s (grille fil de fer, étoiles, scanlines) */}
      <OsWallpaper palette={palette} theme={state.theme} />

      {/* Identité de l'ordinateur : institutionnelle, sans toucher au châssis physique. */}
      <div className="os-command-header" aria-label="Identité de la station du Capitole">
        <span className="os-command-seal" aria-hidden="true">
          <span className="os-command-seal-core" />
        </span>
        <div className="os-command-identity">
          <span className="os-command-kicker">CAPITOLE DE PANEM · ADMINISTRATION CENTRALE</span>
          <strong>PANEM OS</strong>
          <span className="os-command-subtitle">SYSTÈME INFORMATIQUE DE SUPERVISION</span>
        </div>
        <div className="os-command-station">
          <span>DIRECTION DES JEUX</span>
          <strong>STATION PANEM</strong>
        </div>
      </div>

      {/* Notifications (coin supérieur droit) */}
      <OsNotificationList
        notifications={state.notifications}
        palette={palette}
        onAction={handleNotificationAction}
        onMarkRead={actions.markNotificationRead}
      />

      {/* Le jeu est l'espace de travail principal, pas une application à lancer. */}
      <div
        className="os-native-workspace"
        aria-label="Espace principal des Jeux de Panem"
        style={{
          background: "#20291f",
          borderColor: toCss(palette.border)
        }}
      >
        <OsGameWorkspace bridge={bridge} />
      </div>

      {/* Gestionnaire de fenêtres — chaque fenêtre ouverte est rendue ici */}
      {state.openWindows.map((window) => {
        const App = getAppComponent(window.appId);
        return (
          <OsWindowComponent
            key={window.id}
            window={window}
            palette={palette}
            isDesktop={isDesktop}
            onClose={() => actions.closeWindow(window.id)}
            onFocus={() => actions.focusWindow(window.id)}
            onMinimize={() => actions.minimizeWindow(window.id)}
            onMaximize={() => actions.maximizeWindow(window.id)}
            onMove={(x, y) => actions.moveWindow(window.id, x, y)}
            onResize={(width, height) => actions.resizeWindow(window.id, width, height)}
            headerHeight={28}
          >
            {App ? (
              <App bridge={bridge} window={window} onClose={() => actions.closeWindow(window.id)} />
            ) : (
              <div style={{ padding: 12, color: toCss(palette.text), fontFamily: '"Courier New", monospace', fontSize: 11 }}>
                Application "{window.appId}" introuvable.
              </div>
            )}
          </OsWindowComponent>
        );
      })}

      {/* Menu démarrer (overlay) */}
      {startMenuOpen && (
        <OsStartMenu
          palette={palette}
          apps={desktopApps}
          onAppClick={openApp}
          onClose={() => setStartMenuOpen(false)}
          theme={state.theme}
          setTheme={(next: string) => actions.setTheme(next as OsTheme)}
          volume={state.volume}
          setVolume={actions.setVolume}
          soundEnabled={state.soundEnabled}
          setSoundEnabled={actions.setSoundEnabled}
        />
      )}

      <OsTaskbar
        palette={palette}
        openWindows={state.openWindows}
        focusedWindowId={state.focusedWindowId}
        theme={state.theme}
        startMenuOpen={startMenuOpen}
        setStartMenuOpen={setStartMenuOpen}
        onAppClick={openApp}
        onFocusWindow={actions.focusWindow}
        onCloseWindow={actions.closeWindow}
        onMinimizeWindow={actions.minimizeWindow}
        onMaximizeWindow={actions.maximizeWindow}
        onCloseAppWindows={closeAppWindows}
      />
    </div>
  );
}

/**
 * Résout le composant React d'une application depuis son identifiant.
 * Les applications sont enregistrées via registerApp (apps/registry.ts).
 */
function getAppComponent(appId: string): React.ComponentType<any> | null {
  const def = APP_REGISTRY.find((a) => a.id === appId);
  return def ? def.component : null;
}
