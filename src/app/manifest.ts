import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Unexus — القطب الجامعي الثاني بالأغواط",
    short_name: "Unexus",
    description:
      "منصة Unexus الجامعية لطلبة وأساتذة قسم الإعلام الآلي بجامعة عمار ثليجي بالأغواط (التوقيت، الخريطة التفاعلية، المشاريع، والمفقودات).",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar",
    background_color: "#F3F7FB",
    theme_color: "#F3F7FB",
    icons: [
      {
        src: "/icon",
        sizes: "64x64",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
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
    ],
  };
}
