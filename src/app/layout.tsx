import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/AppShell";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F3F7FB",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Unexus — القطب الجامعي الثاني بالأغواط",
  description:
    "منصة Unexus الجامعية لطلبة وأساتذة قسم الإعلام الآلي L2 - S3 بجامعة عمار ثليجي بالأغواط",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Unexus",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        className={`${ibmPlexArabic.className} min-h-screen bg-[#F3F7FB] text-[#0F2342] antialiased`}
      >
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
