"use client";

import { registerApp } from "../OsEngine";
import type { OsAppDefinition } from "../types";
import { Terminal } from "./Terminal";
import { Explorer } from "./Explorer";
import { Settings } from "./Settings";
import { Media } from "./Media";
import { Archives } from "./Archives";
import { Game } from "./Game";

/**
 * Registre des applications Panem OS.
 * Chaque application est déclarée ici avec son icône, sa catégorie,
 * ses dimensions par défaut et son composant React.
 *
 * Les composants sont importés directement. PanemPixiWorkspace (moteur de jeu)
 * est déjà chargé dynamiquement en interne, donc aucune dépendance lourde
 * n'est ajoutée au chargement initial du bureau.
 */

const APPS: OsAppDefinition[] = [
  {
    id: "terminal",
    name: "Terminal",
    icon: "⟹",
    category: "system",
    component: Terminal,
    defaultWidth: 520,
    defaultHeight: 360,
    minWidth: 260,
    minHeight: 200,
    resizable: true,
    movable: true,
    closable: true
  },
  {
    id: "explorer",
    name: "Explorateur",
    icon: "◱",
    category: "utility",
    component: Explorer,
    defaultWidth: 560,
    defaultHeight: 400,
    minWidth: 280,
    minHeight: 200,
    resizable: true,
    movable: true,
    closable: true
  },
  {
    id: "settings",
    name: "Paramètres",
    icon: "⚙",
    category: "system",
    component: Settings,
    defaultWidth: 500,
    defaultHeight: 380,
    minWidth: 300,
    minHeight: 240,
    resizable: true,
    movable: true,
    closable: true
  },
  {
    id: "media",
    name: "Lecteur",
    icon: "▶",
    category: "media",
    component: Media,
    defaultWidth: 560,
    defaultHeight: 400,
    minWidth: 300,
    minHeight: 220,
    resizable: true,
    movable: true,
    closable: true
  },
  {
    id: "archives",
    name: "Archives",
    icon: "🗄",
    category: "archive",
    component: Archives,
    defaultWidth: 560,
    defaultHeight: 420,
    minWidth: 300,
    minHeight: 240,
    resizable: true,
    movable: true,
    closable: true
  },
  {
    id: "game",
    name: "Hunger Games",
    icon: "▲",
    category: "game",
    component: Game,
    defaultWidth: 760,
    defaultHeight: 560,
    minWidth: 320,
    minHeight: 240,
    resizable: true,
    movable: true,
    closable: true
  }
];

/**
 * Enregistre toutes les applications Panem OS dans le registre central.
 * À appeler une fois au montage du bureau (PanemOsDesktop).
 */
export function registerOsApps() {
  APPS.forEach((app) => registerApp(app));
}

export { APPS };
