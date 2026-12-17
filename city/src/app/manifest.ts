import type { MetadataRoute } from "next";
import { PAPER } from "@/lib/paper";

// Emitted at build time as /manifest.webmanifest, so the city installs as its
// own app. The splash screen and the window frame are the map's paper.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "DevOps City",
    short_name: "DevOps City",
    description:
      "Explore DevOps concepts as buildings in an open-world city, one district per topic.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: PAPER,
    theme_color: PAPER,
    categories: ["education", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
