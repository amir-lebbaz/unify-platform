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
    background_color: "#131B1E",
    theme_color: "#76A87E",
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
