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
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[#EAEFED]">
              <Search className="h-5 w-5 text-[#76A87E]" />
              المفقودات والموجودات
            </h1>
            <p className="mt-1 text-[14px] text-[#8F9FA3]">
              بلاغات محددة جغرافياً عبر القمر الصناعي داخل الحرم الجامعي
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#76A87E] px-5 py-2.5 text-[13px] font-bold text-[#0F1714] transition hover:bg-[#88B890]"
          >
            <Plus className="h-4 w-4" />
            الإبلاغ عن مفقود / موجود
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-x-reverse divide-[rgba(234,239,237,0.08)] border-t border-[rgba(234,239,237,0.08)] pt-4">
          <div className="pl-3">
            <div className="text-[13px] text-[#8F9FA3]">مفقود حالياً</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[#D47A7A]">
              {kpis.lostActive}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[13px] text-[#8F9FA3]">تم العثور عليه</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[#76A87E]">
              {kpis.foundActive}
            </div>
          </div>
          <div className="pr-3">
            <div className="text-[13px] text-[#8F9FA3]">تم استرجاعها</div>
            <div className="tabular-nums mt-1 text-2xl font-bold text-[#D6B47E]">
              {kpis.resolved}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="space-y-3 rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[#8F9FA3]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم الغرض، الوصف، أو المكان (Amphi A, Labo...)"
              className="w-full rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] py-2 pl-4 pr-10 text-[13px] text-[#EAEFED] placeholder:text-[#8F9FA3] focus:border-[#76A87E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusTab(tab.id)}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  statusTab === tab.id
                    ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:text-[#EAEFED]"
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
              className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                categoryFilter === chip.id
                  ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                  : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:text-[#EAEFED]"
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
              className="h-80 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-10 text-center text-[15px] text-[#8F9FA3]">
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
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#131B1E]/85 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[rgba(214,180,126,0.35)] bg-[#1A2428] p-5"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[rgba(234,239,237,0.08)] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#D6B47E]" />
                <h2 className="text-[16px] font-bold text-[#EAEFED]">
                  تطابقات محتملة لـ «{inspectTarget.item.title}»
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] p-1.5 text-[#8F9FA3] hover:text-[#EAEFED]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] p-3.5 text-[13px]">
              <span className="font-bold text-[#8FB2C4]">
                {inspectTarget.item.item_type === "LOST"
                  ? "البلاغ المفقود:"
                  : "البلاغ الموجود:"}
              </span>{" "}
              <span className="font-semibold text-[#EAEFED]">
                {inspectTarget.item.title}
              </span>{" "}
              <span className="text-[#8F9FA3]">
                · {inspectTarget.item.location}
              </span>
            </div>

            <div className="space-y-3">
              {inspectTarget.matches.map((match) => (
                <div
                  key={match.candidate.id}
                  className="rounded-xl border border-[rgba(214,180,126,0.28)] bg-[#131B1E] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                          match.candidate.item_type === "FOUND"
                            ? "bg-[#76A87E] text-[#0F1714]"
                            : "bg-[#D47A7A] text-[#0F1714]"
                        }`}
                      >
                        {match.candidate.item_type === "FOUND"
                          ? "موجود"
                          : "مفقود"}
                      </span>
                      <h3 className="text-[15px] font-bold text-[#EAEFED]">
                        {match.candidate.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#D6B47E]/15 px-2.5 py-0.5 text-[12px] font-bold text-[#D6B47E]">
                      {match.reason}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-relaxed text-[#8F9FA3]">
                    {match.candidate.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                    <span className="flex items-center gap-1.5 text-[#D6B47E]">
                      <MapPin className="h-3.5 w-3.5" />
                      {match.candidate.location}
                    </span>
                    <span className="text-[#EAEFED]">
                      التواصل: {match.candidate.contact_info}
                    </span>
                  </div>

                  {match.candidate.latitude != null &&
                    match.candidate.longitude != null && (
                      <Link
                        href={`/map?lat=${match.candidate.latitude}&lng=${match.candidate.longitude}&label=${encodeURIComponent(match.candidate.title)}`}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] px-3.5 py-1.5 text-[12px] font-bold text-[#EAEFED] hover:border-[#76A87E] hover:text-[#76A87E]"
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
