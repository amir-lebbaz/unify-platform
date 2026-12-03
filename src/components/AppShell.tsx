"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  Home,
  Loader2,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { GroupSelectorModal } from "@/components/GroupSelectorModal";
import { UnexusLogo } from "@/components/UnexusLogo";
import type { GroupNumber } from "@/types/unify";

const CORE_TABS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/schedule", label: "التوقيت", icon: CalendarClock },
  { href: "/map", label: "الخريطة", icon: MapPin },
  { href: "/projects", label: "المشاريع", icon: FolderKanban },
  { href: "/lost-found", label: "المفقودات", icon: Search },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut, updateGroup } = useAuth();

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
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F3F7FB] text-[#5B6E85]">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
        <p className="text-[14px]">جاري تحميل الهوية الجامعية...</p>
      </div>
    );
  }

  const isProfessor = profile?.role === "professor";

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const handleToggleGroup = async () => {
    if (!profile || profile.role !== "student") return;
    const order: GroupNumber[] = ["1", "2", "3", "4"];
    const idx = order.indexOf(profile.group_number ?? "1");
    const nextGroup = order[(idx + 1) % order.length];
    await updateGroup(nextGroup);
  };

  return (
    <div className="min-h-screen bg-[#F3F7FB] text-[#0F2342]">
      <GroupSelectorModal />

      {/* Desktop Floating Pill Top Navigation (1440px) */}
      <header className="pointer-events-none fixed left-0 right-0 top-4 z-30 hidden justify-center px-6 md:flex print:hidden">
        <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full border border-[#DCE6F2] bg-white/95 px-4 py-2 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] backdrop-blur-md">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 pr-1">
            <UnexusLogo size="sm" />
            <span className="tabular-nums rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-0.5 text-[12px] font-semibold text-[#5B6E85]">
              L2 · S3
            </span>
          </Link>

          {/* Center Pill Links */}
          <nav className="flex items-center gap-1">
            {CORE_TABS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "bg-[#2563EB] font-bold text-white shadow-sm"
                      : "text-[#5B6E85] hover:bg-[#EBF1F8] hover:text-[#0F2342]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {isProfessor && (
              <Link
                href="/professor"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                  pathname.startsWith("/professor")
                    ? "bg-[#2563EB] font-bold text-white shadow-sm"
                    : "border border-[#BFDBFE] bg-[#DBEAFE]/60 text-[#2563EB] hover:bg-[#DBEAFE]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>لوحة الأستاذ</span>
              </Link>
            )}
          </nav>

          {/* Identity & Group Switcher & Logout */}
          <div className="flex items-center gap-2 pl-1">
            {profile && profile.role === "student" && profile.group_number && (
              <button
                type="button"
                onClick={handleToggleGroup}
                title="تبديل الفوج"
                className="tabular-nums rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 text-[13px] font-semibold text-[#D97706] transition hover:bg-[#FDE68A]/70"
              >
                فوج {profile.group_number}
              </button>
            )}

            {profile && (
              <div className="flex items-center gap-2 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-1">
                <span
                  dir="ltr"
                  className="max-w-[130px] truncate text-[13px] font-semibold text-[#0F2342]"
                >
                  {profile.full_name}
                </span>
                {isProfessor && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85] transition hover:border-[#FECACA] hover:bg-[#FEE2E2] hover:text-[#DC2626]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Header (375px) */}
      <header className="sticky top-0 z-30 border-b border-[#DCE6F2] bg-white/95 px-4 py-3 backdrop-blur-md md:hidden print:hidden">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <UnexusLogo size="sm" />
          </Link>

          <div className="flex items-center gap-1.5">
            {isProfessor && (
              <Link
                href="/professor"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                  pathname.startsWith("/professor")
                    ? "bg-[#2563EB] text-white"
                    : "border border-[#BFDBFE] bg-[#DBEAFE]/70 text-[#2563EB]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>الأستاذ</span>
              </Link>
            )}

            {profile && profile.role === "student" && profile.group_number && (
              <button
                type="button"
                onClick={handleToggleGroup}
                className="tabular-nums rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-2.5 py-1 text-[12px] font-semibold text-[#D97706]"
              >
                فوج {profile.group_number}
              </button>
            )}

            {profile && (
              <span
                dir="ltr"
                className="max-w-[90px] truncate rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-1 text-[12px] font-medium text-[#0F2342]"
              >
                {profile.full_name}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Safe Top/Bottom Clearance */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-24">
        {children}
      </main>

      {/* Mobile Floating Bottom Dock — strictly 5 core tabs with whitespace-nowrap */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-3 left-3 right-3 z-30 rounded-2xl border border-[#DCE6F2] bg-white/95 px-2 py-2 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.1)] backdrop-blur-md md:hidden print:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {CORE_TABS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[13px] font-medium transition ${
                  active
                    ? "bg-[#DBEAFE] font-bold text-[#2563EB]"
                    : "text-[#5B6E85]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap text-[11px] leading-none">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
