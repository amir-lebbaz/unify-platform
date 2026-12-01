import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Unify — منصة طلبة جامعة الأغواط",
    short_name: "Unify",
    description:
      "منصة طلبة وأساتذة قسم الإعلام الآلي بجامعة عمار ثليجي بالأغواط (التوقيت، الخريطة التفاعلية، المشاريع، والمفقودات).",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar",
    background_color: "#0B1120",
    theme_color: "#06B6D4",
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
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
