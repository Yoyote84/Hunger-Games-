import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PANEM OS — Station Panem",
    short_name: "PANEM OS",
    description: "Système dédié aux Hunger Games : préparation, régie, mentorat et archives.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#11130f",
    theme_color: "#11130f",
    prefer_related_applications: false,
    icons: [
      { src: "/icons/panem-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/panem-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
    ]
  };
}
