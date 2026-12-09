import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "L’Expiation — Hunger Games Multiplayer",
  description: "L’Expiation : crée tes tributs et partage une simulation multijoueur des Jeux de Panem.",
  applicationName: "L’Expiation",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icons/panem-192.png", type: "image/png", sizes: "192x192" }],
    apple: [{ url: "/icons/panem-192.png", type: "image/png", sizes: "192x192" }]
  },
  appleWebApp: { capable: true, title: "L’Expiation", statusBarStyle: "black-translucent" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#11130f",
  viewportFit: "cover"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
