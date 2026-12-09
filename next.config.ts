import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Export HTML/CSS/JS statiques pour Cloudflare Pages.
  // Le jeu garde ses fonctions multijoueurs : Supabase est appelé côté navigateur.
  output: "export",
  poweredByHeader: false,
  images: {
    dangerouslyAllowSVG: false,
    unoptimized: true
  }
};

export default nextConfig;
