"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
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

  const handleResolve = async (id: string) => {
    const resolvedAt = new Date().toISOString();
    // Optimistic update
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

  const canResolveItem = (item: LostItem) => {
    if (!user) return false;
    return (
      item.author_id === user.id ||
      item.author_id === null ||
      profile?.role === "professor"
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <section className="rounded-2xl border border-[#1E293B] bg-gradient-to-l from-[#111827] via-[#111827] to-[#06B6D4]/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[#F1F5F9]">
              <Search className="h-5 w-5 text-[#06B6D4]" />
              المفقودات والموجودات
            </h1>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              بلاغات محددة جغرافياً عبر القمر الصناعي داخل الحرم الجامعي
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-2.5 text-xs font-bold text-[#0B1120] shadow-lg transition hover:bg-cyan-400"
          >
            <Plus className="h-4 w-4" />
            الإبلاغ عن مفقود / موجود
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-rose-500/25 bg-[#0B1120]/85 p-3">
            <div className="text-[11px] text-[#94A3B8]">مفقود حالياً</div>
            <div className="mt-1 text-lg font-bold text-rose-400">
              {kpis.lostActive}
            </div>
          </div>
          <div className="rounded-xl border border-emerald-500/25 bg-[#0B1120]/85 p-3">
            <div className="text-[11px] text-[#94A3B8]">تم العثور عليه</div>
            <div className="mt-1 text-lg font-bold text-emerald-400">
              {kpis.foundActive}
            </div>
          </div>
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/85 p-3">
            <div className="text-[11px] text-[#94A3B8]">تم استرجاعها</div>
            <div className="mt-1 text-lg font-bold text-[#06B6D4]">
              {kpis.resolved}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-3 rounded-2xl border border-[#1E293B] bg-[#111827] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الغرض، الوصف، أو المكان (Amphi A, Labo...)"
              className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] py-2 pl-3 pr-10 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  statusTab === tab.id
                    ? "border-[#06B6D4] bg-[#06B6D4] text-[#0B1120]"
                    : "border-[#1E293B] bg-[#0B1120] text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setCategoryFilter(chip.id)}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                categoryFilter === chip.id
                  ? "border-[#06B6D4] bg-[#06B6D4]/15 text-[#06B6D4]"
                  : "border-[#1E293B] bg-[#0B1120] text-[#94A3B8] hover:text-[#F1F5F9]"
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
              className="h-80 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-10 text-center text-sm text-[#94A3B8]">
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
            />
          ))}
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
