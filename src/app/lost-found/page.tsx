"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, MapPin, Plus, Search, Sparkles, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  findLostFoundMatches,
  type LostFoundMatch,
} from "@/lib/lostFoundMatcher";
import {
  LOST_CATEGORY_LABELS,
  LostItemCard,
} from "@/components/LostItemCard";
import { ReportLostItemModal } from "@/components/ReportLostItemModal";
import type {
  CampusLocation,
  LostItem,
  LostItemCategory,
} from "@/types/unify";

type StatusTab = "ALL" | "LOST" | "FOUND" | "RESOLVED";

const STATUS_TABS: { id: StatusTab; label: string }[] = [
  { id: "ALL", label: "الكل" },
  { id: "LOST", label: "مفقود" },
  { id: "FOUND", label: "موجود" },
  { id: "RESOLVED", label: "تم الاسترجاع" },
];

const CATEGORY_CHIPS: { id: LostItemCategory | "ALL"; label: string }[] = [
  { id: "ALL", label: "كل الفئات" },
  { id: "ELECTRONICS", label: LOST_CATEGORY_LABELS.ELECTRONICS },
  { id: "ID_CARDS", label: LOST_CATEGORY_LABELS.ID_CARDS },
  { id: "KEYS", label: LOST_CATEGORY_LABELS.KEYS },
  { id: "BOOKS", label: LOST_CATEGORY_LABELS.BOOKS },
  { id: "PERSONAL", label: LOST_CATEGORY_LABELS.PERSONAL },
];

export default function LostFoundPage() {
  const { user, profile } = useAuth();

  const [items, setItems] = useState<LostItem[]>([]);
  const [campusLocations, setCampusLocations] = useState<CampusLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<StatusTab>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<
    LostItemCategory | "ALL"
  >("ALL");
  const [reportOpen, setReportOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<{
    item: LostItem;
    matches: LostFoundMatch[];
  } | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [itemsRes, locRes] = await Promise.all([
      supabase
        .from("lost_items")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("campus_locations")
        .select("*")
        .order("name", { ascending: true }),
    ]);

    if (!itemsRes.error && itemsRes.data) {
      setItems(itemsRes.data as LostItem[]);
    }
    if (!locRes.error && locRes.data) {
      setCampusLocations(locRes.data as CampusLocation[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const kpis = useMemo(() => {
    const lostActive = items.filter(
      (i) => i.status === "ACTIVE" && i.item_type === "LOST"
    ).length;
    const foundActive = items.filter(
      (i) => i.status === "ACTIVE" && i.item_type === "FOUND"
    ).length;
    const resolved = items.filter((i) => i.status === "RESOLVED").length;
    return { lostActive, foundActive, resolved };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (statusTab === "LOST") {
        if (item.status !== "ACTIVE" || item.item_type !== "LOST") return false;
      } else if (statusTab === "FOUND") {
        if (item.status !== "ACTIVE" || item.item_type !== "FOUND")
          return false;
      } else if (statusTab === "RESOLVED") {
        if (item.status !== "RESOLVED") return false;
      }

      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.title} ${item.description} ${item.location} ${item.author_name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusTab, categoryFilter, searchQuery]);

  const matchesByItemId = useMemo(() => {
    const map = new Map<string, LostFoundMatch[]>();
    for (const item of items) {
      if (item.status !== "ACTIVE") continue;
      const m = findLostFoundMatches(item, items);
      if (m.length > 0) map.set(item.id, m);
    }
    return map;
  }, [items]);

  const handleResolve = async (id: string) => {
    const resolvedAt = new Date().toISOString();
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: "RESOLVED", resolved_at: resolvedAt } : i
      )
    );

    const { error } = await supabase
      .from("lost_items")
      .update({ status: "RESOLVED", resolved_at: resolvedAt })
      .eq("id", id);

    if (error) {
      await fetchAll();
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (profile?.role !== "admin") return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from("lost_items").delete().eq("id", id);
  };

  const canResolveItem = (item: LostItem) => {
    if (!user) return false;
    return profile?.role === "admin";
  };

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
              <Search className="h-5 w-5 text-[var(--primary)]" />
              المفقودات والموجودات
            </h1>
            <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
              بلاغات محددة جغرافياً عبر القمر الصناعي داخل الحرم الجامعي
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
          >
            <Plus className="h-4 w-4" />
            الإبلاغ عن مفقود / موجود
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-[var(--border)] border-t border-[var(--border)] pt-4">
          <div className="pl-3">
            <div className="text-[13px] text-[var(--text-secondary)]">مفقود حالياً</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[var(--danger)]">
              {kpis.lostActive}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[13px] text-[var(--text-secondary)]">تم العثور عليه</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[var(--primary)]">
              {kpis.foundActive}
            </div>
          </div>
          <div className="pr-3">
            <div className="text-[13px] text-[var(--text-secondary)]">تم استرجاعها</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[var(--warning)]">
              {kpis.resolved}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الغرض، الوصف، أو المكان (Amphi A, Labo...)"
              className="w-full rounded-full border border-[var(--border)] bg-[var(--primary-light)] py-2 pl-4 pr-10 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  statusTab === tab.id
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategoryFilter(chip.id)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-semibold transition active:scale-[0.985] ${
                categoryFilter === chip.id
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {/* Feed Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-10 text-center text-[15px] text-[var(--text-secondary)]">
          لا توجد بلاغات مطابقة لخيارات البحث الحالية.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <LostItemCard
              key={item.id}
              item={item}
              canResolve={canResolveItem(item)}
              onResolve={handleResolve}
              isAdmin={profile?.role === "admin"}
              onDelete={handleDeleteItem}
              matches={matchesByItemId.get(item.id)}
              onInspectMatches={(it, ms) =>
                setInspectTarget({ item: it, matches: ms })
              }
            />
          ))}
        </div>
      )}

      {inspectTarget && (
        <div
          onClick={() => setInspectTarget(null)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#07245F]/55 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-[var(--warning)]/40 bg-[var(--surface)] shadow-[var(--card-shadow)] p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[var(--warning)]" />
                <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
                  تطابقات محتملة لـ «{inspectTarget.item.title}»
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-3.5 text-[13px]">
              <span className="font-bold text-[var(--primary)]">
                {inspectTarget.item.item_type === "LOST"
                  ? "البلاغ المفقود:"
                  : "البلاغ الموجود:"}
              </span>{" "}
              <span className="font-semibold text-[var(--text-primary)]">
                {inspectTarget.item.title}
              </span>{" "}
              <span className="text-[var(--text-secondary)]">
                · {inspectTarget.item.location}
              </span>
            </div>

            <div className="space-y-3">
              {inspectTarget.matches.map((match) => (
                <div
                  key={match.candidate.id}
                  className="rounded-xl border border-[rgba(214,180,126,0.28)] bg-[var(--background)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                          match.candidate.item_type === "FOUND"
                            ? "bg-[var(--primary)] text-white"
                            : "bg-[var(--danger)] text-white"
                        }`}
                      >
                        {match.candidate.item_type === "FOUND"
                          ? "موجود"
                          : "مفقود"}
                      </span>
                      <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                        {match.candidate.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--warning)]">
                      {match.reason}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {match.candidate.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <span className="flex items-center gap-1.5 text-[var(--warning)]">
                      <MapPin className="h-3.5 w-3.5" />
                      {match.candidate.location}
                    </span>
                    <span className="text-[var(--text-primary)]">
                      التواصل: {match.candidate.contact_info}
                    </span>
                  </div>

                  {match.candidate.latitude != null &&
                    match.candidate.longitude != null && (
                      <Link
                        href={`/map?lat=${match.candidate.latitude}&lng=${match.candidate.longitude}&label=${encodeURIComponent(match.candidate.title)}`}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                      >
                        عرض موقع المرشح على الخريطة
                        <ArrowUpLeft className="h-3.5 w-3.5" />
                      </Link>
                    )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ReportLostItemModal
        open={reportOpen}
        campusLocations={campusLocations}
        onClose={() => setReportOpen(false)}
        onCreated={(created) => setItems((prev) => [created, ...prev])}
      />
    </div>
  );
}
