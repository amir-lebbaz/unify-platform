import type { Metadata } from "next";
import { LandingPage } from "@/components/LandingPage";

export const metadata: Metadata = {
  title: "Unexus — منصة القطب الجامعي الثاني تيكنو (L2DD)",
  description:
    "كل حياتك الجامعية في القطب 2 تيكنو في منصة واحدة: توقيت L2DD الرسمي، خريطة القطب 2D و3D، وخزنة المقاييس السبعة دون إنترنت.",
};

export default function LandingRoutePage() {
  return <LandingPage />;
}
