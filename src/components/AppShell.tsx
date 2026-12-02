"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Home,
  Loader2,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { GroupSelectorModal } from "@/components/GroupSelectorModal";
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#131B1E] text-[#8F9FA3]">
        <Loader2 className="h-6 w-6 animate-spin text-[#76A87E]" />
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
    <div className="min-h-screen bg-[#131B1E] text-[#EAEFED]">
      <GroupSelectorModal />

      {/* Desktop Floating Pill Top Navigation (1440px) */}
      <header className="pointer-events-none fixed left-0 right-0 top-4 z-30 hidden justify-center px-6 md:flex print:hidden">
        <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428]/85 px-4 py-2 backdrop-blur-md">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 pr-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#212E33] text-[#76A87E]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-[#EAEFED]">
              Unify
            </span>
            <span className="tabular-nums rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] px-2.5 py-0.5 text-[13px] font-medium text-[#8F9FA3]">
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
                      ? "bg-[#76A87E] font-bold text-[#0F1714]"
                      : "text-[#8F9FA3] hover:bg-[#212E33] hover:text-[#EAEFED]"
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
                  pathname === "/professor"
                    ? "bg-[#76A87E] font-bold text-[#0F1714]"
                    : "border border-[rgba(118,168,126,0.3)] bg-[#212E33] text-[#76A87E] hover:bg-[#76A87E]/15"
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
                className="tabular-nums rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] px-3 py-1 text-[13px] font-semibold text-[#D6B47E] transition hover:border-[rgba(214,180,126,0.4)]"
              >
                فوج {profile.group_number}
              </button>
            )}

            {profile && (
              <div className="flex items-center gap-2 rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33]/70 px-3 py-1">
                <span
                  dir="ltr"
                  className="max-w-[130px] truncate text-[13px] font-semibold text-[#EAEFED]"
                >
                  {profile.full_name}
                </span>
                {isProfessor && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#76A87E]" />
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] transition hover:border-[rgba(212,122,122,0.4)] hover:text-[#D47A7A]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Header (375px) */}
      <header className="sticky top-0 z-30 border-b border-[rgba(234,239,237,0.08)] bg-[#131B1E]/90 px-4 py-3 backdrop-blur-md md:hidden print:hidden">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1A2428] border border-[rgba(234,239,237,0.08)] text-[#76A87E]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-[15px] font-bold text-[#EAEFED]">Unify</span>
          </Link>

          <div className="flex items-center gap-1.5">
            {isProfessor && (
              <Link
                href="/professor"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-semibold ${
                  pathname === "/professor"
                    ? "bg-[#76A87E] text-[#0F1714]"
                    : "border border-[rgba(118,168,126,0.3)] bg-[#1A2428] text-[#76A87E]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>لوحة الأستاذ</span>
              </Link>
            )}

            {profile && profile.role === "student" && profile.group_number && (
              <button
                type="button"
                onClick={handleToggleGroup}
                className="tabular-nums rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] px-2.5 py-1 text-[13px] font-semibold text-[#D6B47E]"
              >
                فوج {profile.group_number}
              </button>
            )}

            {profile && (
              <span
                dir="ltr"
                className="max-w-[96px] truncate rounded-full border border-[rgba(234,239,237,0.08)] bg-[#1A2428] px-2.5 py-1 text-[13px] font-medium text-[#EAEFED]"
              >
                {profile.full_name}
              </span>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(234,239,237,0.08)] bg-[#1A2428] text-[#8F9FA3]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Safe Top/Bottom Clearance (Safeguard 1) */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-24">
        {children}
      </main>

      {/* Mobile Floating Bottom Dock — strictly 5 core tabs with whitespace-nowrap (Safeguard 1) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="fixed bottom-3 left-3 right-3 z-30 rounded-2xl border border-[rgba(234,239,237,0.1)] bg-[#1A2428]/90 px-2 py-2 backdrop-blur-md md:hidden print:hidden"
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
                    ? "bg-[#212E33] font-bold text-[#76A87E]"
                    : "text-[#8F9FA3]"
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
