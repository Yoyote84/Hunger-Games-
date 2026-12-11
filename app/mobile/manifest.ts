import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function mobileManifest(): MetadataRoute.Manifest {
  return {
    id: "/mobile",
    name: "L’Expiation",
    short_name: "Expiation",
    description: "L’Expiation : les Jeux de Panem, en mode portrait.",
    start_url: "/mobile",
    scope: "/mobile/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#080b08",
    theme_color: "#111c14",
    prefer_related_applications: false,
    icons: [
      { src: "/icons/panem-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/panem-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
    ]
  };
}
