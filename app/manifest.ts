import type { MetadataRoute } from "next";

// Manifest PWA agar admin bisa menambahkan aplikasi ke Home Screen (termasuk iOS untuk Web Push)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dauroh Ilmiah Kalbar",
    short_name: "Dauroh Kalbar",
    description:
      "Portal informasi dan pendaftaran Dauroh Ilmiah Kalimantan Barat di Manis Raya, Sintang",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#132238",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
