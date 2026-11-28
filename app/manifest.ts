import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FEAST Works",
    short_name: "FEAST Works",
    description: "An app to manage your restaurant operations.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#fd6f3b",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
