import type { MetadataRoute } from "next";

/** Lets people install Samjho on their phone's home screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Samjho: legal papers, explained simply",
    short_name: "Samjho",
    description:
      "Take a photo of a legal document and understand it in plain words, in your own language.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Mirrors --paper and --accent in globals.css (the manifest can't read CSS variables).
    background_color: "#f7f4ee",
    theme_color: "#f7f4ee",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
