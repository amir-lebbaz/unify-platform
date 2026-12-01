"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  CalendarClock,
  ShieldCheck,
  Search,
  FolderKanban,
  MapPin,
  LogOut,
  GraduationCap,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { GroupSelectorModal } from "@/components/GroupSelectorModal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (!loading && !user && !isLoginPage) {
      router.replace("/login");
    }
  }, [loading, user, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0B1120] text-[#94A3B8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#06B6D4]" />
        <p className="text-sm">جاري تحميل الهوية الجامعية...</p>
      </div>
    );
  }

  const isProfessor = profile?.role === "professor";

  const navItems = [
    { href: "/", label: "الرئيسية", icon: Home },
    { href: "/schedule", label: "التوقيت والإشعارات", icon: CalendarClock },
    ...(isProfessor
      ? [{ href: "/professor", label: "لوحة الأستاذ", icon: ShieldCheck }]
      : []),
    { href: "/lost-found", label: "المفقودات", icon: Search },
    { href: "/projects", label: "المشاريع", icon: FolderKanban },
    { href: "/map", label: "خريطة الحرم", icon: MapPin },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9]">
      <GroupSelectorModal />

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#06B6D4]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-[#F1F5F9]">
                  Unify
                </span>
                <span className="rounded-md border border-[#1E293B] bg-[#111827] px-1.5 py-0.5 text-[10px] font-semibold text-[#06B6D4]">
                  L2 • S3
                </span>
              </div>
              <p className="hidden text-[11px] text-[#94A3B8] sm:block">
                قسم الإعلام الآلي — جامعة عمار ثليجي
              </p>
            </div>
          </Link>

          {/* Identity & Logout */}
          <div className="flex items-center gap-2.5">
            {profile && (
              <div className="flex items-center gap-2 rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-1.5">
                <div className="text-left sm:text-right">
                  <div
                    dir="ltr"
                    className="max-w-[120px] truncate text-xs font-bold text-[#F1F5F9] sm:max-w-none"
                  >
                    {profile.full_name}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    {isProfessor ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        أستاذ مقياس ✓
                      </span>
                    ) : (
                      <span className="text-[#06B6D4]">
                        طالب{" "}
                        {profile.group_number
                          ? `• فوج ${profile.group_number}`
                          : ""}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title="تسجيل الخروج"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-2 text-xs font-medium text-[#94A3B8] transition hover:border-rose-500/40 hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="mx-auto flex max-w-7xl gap-6 px-4 pb-24 pt-5 sm:px-6 md:pb-10">
        {/* Desktop Sidebar */}
        <aside className="hidden w-60 shrink-0 md:block">
          <nav className="sticky top-20 space-y-1.5 rounded-2xl border border-[#1E293B] bg-[#111827] p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#06B6D4]/15 text-[#06B6D4]"
                      : "text-[#94A3B8] hover:bg-[#0B1120] hover:text-[#F1F5F9]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Page Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#1E293B] bg-[#0B1120]/95 px-2 py-1.5 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {navItems.slice(0, isProfessor ? 4 : 4).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition ${
                  active ? "text-[#06B6D4]" : "text-[#94A3B8]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="max-w-[70px] truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
