"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  Moon,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { GroupSelectorModal } from "@/components/GroupSelectorModal";
import { UnexusLogo } from "@/components/UnexusLogo";
import { PageLockedScreen } from "@/components/PageLockedScreen";
import { PageVisibilityModal } from "@/components/PageVisibilityModal";
import {
  DEFAULT_PRE_LAUNCH_FLAGS,
  resolvePageKey,
  type PageVisibilityFlags,
} from "@/lib/pageVisibility";
import type { GroupNumber } from "@/types/unify";

const STUDENT_TABS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/schedule", label: "التوقيت", icon: CalendarClock },
  { href: "/map", label: "الخريطة", icon: MapPin },
  { href: "/projects", label: "المشاريع", icon: FolderKanban },
  { href: "/lost-found", label: "المفقودات", icon: Search },
];

const PROFESSOR_TABS = [
  { href: "/professor/alerts", label: "لوحتي", icon: LayoutDashboard },
  { href: "/schedule", label: "جدولي", icon: CalendarClock },
  { href: "/map", label: "الخريطة", icon: MapPin },
  { href: "/projects", label: "المشاريع", icon: FolderKanban },
  { href: "/lost-found", label: "المفقودات", icon: Search },
];

const ALERTS_SEEN_KEY = "unexus_alerts_seen_at";
const THEME_STORAGE_KEY = "unexus_theme";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut, updateGroup } = useAuth();

  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [unreadCount, setUnreadCount] = useState(0);
  const [pageFlags, setPageFlags] = useState<PageVisibilityFlags>(
    DEFAULT_PRE_LAUNCH_FLAGS
  );
  const [flagsModalOpen, setFlagsModalOpen] = useState(false);

  const isLoginPage = pathname === "/login";
  const isWelcomePage = pathname === "/welcome";
  const isLandingPage = pathname === "/landing";
  const isHomeRoute = pathname === "/";
  const isProfessor = profile?.role === "professor";
  const isAdmin = profile?.role === "admin";
  const navTabs = isProfessor ? PROFESSOR_TABS : STUDENT_TABS;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const next = saved === "dark" ? "dark" : "light";
      setTheme(next);
      document.documentElement.dataset.theme = next;
    } catch {
      document.documentElement.dataset.theme = "light";
    }
  }, []);

  useEffect(() => {
    fetch("/api/settings/page-visibility", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.flags) setPageFlags(d.flags as PageVisibilityFlags);
      })
      .catch(() => {});
  }, []);

  const handleSavePageFlags = async (next: PageVisibilityFlags) => {
    setPageFlags(next);
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const res = await fetch("/api/settings/page-visibility", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(session?.access_token
          ? { Authorization: `Bearer ${session.access_token}` }
          : {}),
      },
      body: JSON.stringify({ flags: next }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.flags) setPageFlags(data.flags as PageVisibilityFlags);
    }
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
  };

  const refreshUnreadCount = useCallback(async () => {
    if (!user || isProfessor) {
      setUnreadCount(0);
      return;
    }
    try {
      const seenAt = localStorage.getItem(ALERTS_SEEN_KEY);
      const group = profile?.group_number;
      let query = supabase
        .from("notifications")
        .select("id, created_at, target_group")
        .order("created_at", { ascending: false })
        .limit(50);

      if (seenAt) {
        query = query.gt("created_at", seenAt);
      }

      const { data, error } = await query;
      if (error || !data) return;

      const count = data.filter((row) => {
        if (!group) return true;
        return row.target_group === "ALL" || row.target_group === group;
      }).length;
      setUnreadCount(count);
    } catch {}
  }, [user, isProfessor, profile?.group_number]);

  useEffect(() => {
    refreshUnreadCount();

    const handleReadEvent = () => setUnreadCount(0);
    window.addEventListener("unexus-alerts-read", handleReadEvent);

    const channel = supabase
      .channel("unexus-header-alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => {
          refreshUnreadCount();
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("unexus-alerts-read", handleReadEvent);
      supabase.removeChannel(channel);
    };
  }, [refreshUnreadCount]);

  useEffect(() => {
    if (
      !loading &&
      !user &&
      !isLoginPage &&
      !isWelcomePage &&
      !isLandingPage &&
      !isHomeRoute
    ) {
      router.replace("/login");
    }
  }, [loading, user, isLoginPage, isWelcomePage, isLandingPage, isHomeRoute, router]);

  if (
    isLoginPage ||
    isWelcomePage ||
    isLandingPage ||
    (isHomeRoute && !loading && !user)
  ) {
    return <>{children}</>;
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--background)] text-[var(--text-secondary)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
        <p className="text-[14px]">جاري تحميل الهوية الجامعية...</p>
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  const handleToggleGroup = async () => {
    if (!profile || profile.role === "professor") return;
    const order: GroupNumber[] = ["1", "2", "3", "4"];
    const idx = order.indexOf(profile.group_number ?? "1");
    const nextGroup = order[(idx + 1) % order.length];
    await updateGroup(nextGroup);
  };

  const isTabActive = (href: string) => {
    if (href === "/professor/alerts") {
      return pathname.startsWith("/professor");
    }
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <GroupSelectorModal />

      {/* Desktop Floating Pill Top Navigation (1440px) */}
      <header className="pointer-events-none fixed left-0 right-0 top-4 z-30 hidden justify-center px-6 md:flex print:hidden">
        <div className="glass-surface pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-2 rounded-full border border-[var(--border)] px-3.5 py-2 backdrop-blur-xl">
          {/* Brand */}
          <Link href={isProfessor ? "/professor/alerts" : "/"} className="flex shrink-0 items-center gap-2 pr-1">
            <UnexusLogo size="sm" />
            <span className="tabular-nums shrink-0 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--text-secondary)]">
              L2 · S3
            </span>
          </Link>

          {/* Center Pill Links */}
          <nav className="flex items-center gap-0.5">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = isTabActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[24px] px-3 py-1.5 text-[13px] font-medium transition ${
                    active
                      ? "bg-[var(--primary)] font-bold text-white shadow-sm"
                      : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href="/showcase"
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[24px] px-3 py-1.5 text-[13px] font-medium transition ${
                pathname.startsWith("/showcase")
                  ? "bg-[var(--primary)] font-bold text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>معرض المشاريع</span>
            </Link>
          </nav>

          {/* Right Controls: Theme Toggle, Student Bell, Role/Group Pill, Identity, Logout */}
          <div className="flex shrink-0 items-center gap-1.5 pl-1">
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
              aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] transition hover:border-[var(--primary)]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--warning)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
            </button>

            {!isProfessor && (
              <Link
                href="/schedule/alerts"
                title="سجل الإشعارات"
                aria-label="سجل الإشعارات"
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] transition hover:border-[var(--primary)]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="tabular-nums absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setFlagsModalOpen(true)}
                title="التحكم في ظهور الصفحات (Feature Flags)"
                className="shrink-0 whitespace-nowrap rounded-full border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-1 text-[12px] font-bold text-[var(--danger)] transition hover:opacity-90"
              >
                وضع الإدارة ⚙
              </button>
            )}

            {isProfessor ? (
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[13px] font-bold text-[var(--text-primary)]">
                فضاء الأستاذ
              </span>
            ) : (
              profile && (
                <button
                  type="button"
                  onClick={handleToggleGroup}
                  title="تبديل الفوج"
                  className="tabular-nums shrink-0 whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--warning-soft)] px-3 py-1 text-[13px] font-semibold text-[var(--warning)] transition hover:opacity-90"
                >
                  فوج {profile.group_number ?? "1"}
                </button>
              )
            )}

            {profile && (
              <div className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1">
                <span
                  dir="ltr"
                  className="max-w-[125px] truncate text-[13px] font-semibold text-[var(--text-primary)]"
                >
                  {profile.full_name}
                </span>
                {isProfessor && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleSignOut}
              title="تسجيل الخروج"
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] transition hover:border-[var(--danger)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Header (375px) — locked 60px height, 2-anchor symmetry */}
      <header className="glass-surface sticky top-0 z-30 flex h-[60px] items-center border-b border-[var(--border)] px-3.5 backdrop-blur-xl md:hidden print:hidden">
        <div className="flex w-full items-center justify-between gap-2">
          <Link
            href={isProfessor ? "/professor/alerts" : "/"}
            className="flex shrink-0 items-center gap-2"
          >
            <UnexusLogo size="sm" />
          </Link>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--primary-light)]/75 p-1">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text-primary)] transition active:scale-[0.95]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--warning)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
            </button>

            {!isProfessor && (
              <Link
                href="/schedule/alerts"
                aria-label="سجل الإشعارات"
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text-primary)] transition active:scale-[0.95]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="tabular-nums absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setFlagsModalOpen(true)}
                className="whitespace-nowrap rounded-full bg-[var(--danger-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--danger)]"
              >
                إدارة ⚙
              </button>
            )}

            {isProfessor ? (
              <span className="whitespace-nowrap rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)]">
                فضاء الأستاذ
              </span>
            ) : (
              profile && (
                <button
                  type="button"
                  onClick={handleToggleGroup}
                  className="tabular-nums whitespace-nowrap rounded-full bg-[var(--warning-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--warning)] active:scale-[0.96]"
                >
                  فوج {profile.group_number ?? "1"}
                </button>
              )
            )}

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="تسجيل الخروج"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text-secondary)] transition active:scale-[0.95]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Safe Top/Bottom Clearance */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-24">
        {profile?.professor_request_status === "pending" &&
          profile?.role === "student" && (
            <div className="mb-4 rounded-[16px] border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-4 py-3 text-[13px] font-semibold text-[var(--warning)] print:hidden">
              طلب تفعيل حساب الأستاذ قيد المراجعة من طرف الإدارة. سيتم تفعيل
              صلاحياتك فور الموافقة.
            </div>
          )}
        {(() => {
          const pageKey = resolvePageKey(pathname);
          if (!isAdmin && pageKey && !pageFlags[pageKey]) {
            return <PageLockedScreen />;
          }
          return children;
        })()}
      </main>

      {isAdmin && (
        <PageVisibilityModal
          open={flagsModalOpen}
          onClose={() => setFlagsModalOpen(false)}
          flags={pageFlags}
          onSaveFlags={handleSavePageFlags}
        />
      )}

      {/* Mobile Floating Bottom Dock — strictly 5 core tabs with whitespace-nowrap */}
      <nav
        aria-label="التنقل الرئيسي"
        className="glass-surface fixed bottom-3 left-3 right-3 z-30 rounded-[20px] border border-[var(--border)] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden print:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = isTabActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[13px] font-medium transition ${
                  active
                    ? "bg-[var(--primary-light)] font-bold text-[var(--primary)]"
                    : "text-[var(--text-secondary)]"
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
