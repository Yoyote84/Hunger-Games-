import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./styles/panem/hardware.css";
import "./styles/panem/peripherals.css";
import "./styles/pixi/game-overlays.css";
import "./styles/panem/dossier-editor.css";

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
  return <html lang="fr"><body>{children}</body></html>;
}
