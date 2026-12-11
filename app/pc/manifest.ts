import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function pcManifest(): MetadataRoute.Manifest {
  return {
    id: "/pc",
    name: "L’Expiation — PC",
    short_name: "Expiation PC",
    description: "L’Expiation : les Jeux de Panem, dans un écran PC au format 4:3.",
    start_url: "/pc",
    scope: "/pc",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#080b08",
    theme_color: "#111c14",
    prefer_related_applications: false,
    icons: [
      { src: "/icons/panem-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/panem-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
    ]
  };
}
