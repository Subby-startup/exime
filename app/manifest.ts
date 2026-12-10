import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RankFlix — Gamified SSC, RRB & PCS Prep",
    short_name: "RankFlix",
    description:
      "Netflix-style competitive exam discovery with 6 interactive game modes, multi-costume mascot, and Indian meme SFX.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090B",
    theme_color: "#F97316",
    icons: [
      { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
