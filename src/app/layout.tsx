import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/AppShell";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F7FF" },
    { media: "(prefers-color-scheme: dark)", color: "#0A1426" },
  ],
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

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('unexus_theme');document.documentElement.dataset.theme=(t==='dark')?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`${ibmPlexArabic.className} relative min-h-screen bg-[var(--background)] text-[var(--text-primary)] antialiased`}
      >
        <AmbientBackdrop />
        <div className="relative z-10">
          <AuthProvider>
            <AppShell>{children}</AppShell>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
