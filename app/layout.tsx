import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./interfaces/shared.css";
import "./interfaces/archives.css";
import "./interfaces/districts.css";
import "./interfaces/tributes.css";
import "./interfaces/network.css";
import "./interfaces/settings.css";
import "./interfaces/panem-television.css";
import "./interfaces/panem-terminal.css";
import "./interfaces/panem-terminal-game.css";
import "./interfaces/panem-computer-hardware.css";
import "./interfaces/solo-creative-memorial.css";
import "./interfaces/arena.css";
import "./interfaces/sponsor-hardware.css";
import "./interfaces/panem-station-reimagined.css";
// Dernière couche de styles : ne cible que l'interface rendue dans la vitre.
import "./interfaces/game-interface-redesign.css";

export const metadata: Metadata = {
  title: "L’Expiation — Hunger Games Multiplayer",
  description: "L’Expiation : crée tes tributs et partage une simulation multijoueur des Jeux de Panem.",
  applicationName: "L’Expiation",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/panem-192.png", type: "image/png", sizes: "192x192" }],
    apple: [{ url: "/icons/panem-192.png", type: "image/png", sizes: "180x180" }]
  },
  appleWebApp: { capable: true, title: "L’Expiation", statusBarStyle: "black-translucent" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#34352e",
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
