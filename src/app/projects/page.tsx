"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  FolderKanban,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectDetailModal } from "@/components/ProjectDetailModal";
import { SubmitProjectModal } from "@/components/SubmitProjectModal";
import type { UnifyProject } from "@/types/unify";

const YEAR_CHIPS = ["الكل", "L2", "L3", "M1", "M2"] as const;

export default function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState<UnifyProject[]>([]);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("الكل");
  const [deptFilter, setDeptFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"upvotes" | "newest">("upvotes");

  const [selectedProject, setSelectedProject] = useState<UnifyProject | null>(
    null
  );
  const [submitOpen, setSubmitOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [projRes, upvoteRes] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .order("upvotes_count", { ascending: false })
        .order("created_at", { ascending: false }),
      user
        ? supabase
            .from("project_upvotes")
            .select("project_id")
            .eq("user_id", user.id)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (!projRes.error && projRes.data) {
      setProjects(projRes.data as UnifyProject[]);
    }
    if (!upvoteRes.error && upvoteRes.data) {
      setUpvotedIds(
        new Set(
          (upvoteRes.data as { project_id: string }[]).map((r) => r.project_id)
        )
      );
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const departments = useMemo(() => {
    return Array.from(new Set(projects.map((p) => p.department)));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const list = projects.filter((p) => {
      if (yearFilter !== "الكل") {
        const matchYear =
          p.academic_year.toUpperCase().includes(yearFilter) ||
          p.department.toUpperCase().includes(yearFilter);
        if (!matchYear) return false;
      }

      if (deptFilter !== "ALL" && p.department !== deptFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${p.title} ${p.description} ${p.department} ${p.tech_stack.join(" ")} ${p.team_members.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "upvotes") {
        if (b.upvotes_count !== a.upvotes_count) {
          return b.upvotes_count - a.upvotes_count;
        }
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [projects, yearFilter, deptFilter, searchQuery, sortBy]);

  const handleToggleUpvote = async (projectId: string) => {
    if (!user) return;
    const currentlyUpvoted = upvotedIds.has(projectId);
    const delta = currentlyUpvoted ? -1 : 1;

    // Optimistic update
    setUpvotedIds((prev) => {
      const next = new Set(prev);
      if (currentlyUpvoted) next.delete(projectId);
      else next.add(projectId);
      return next;
    });

    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, upvotes_count: Math.max(0, p.upvotes_count + delta) }
          : p
      )
    );

    setSelectedProject((prev) =>
      prev && prev.id === projectId
        ? { ...prev, upvotes_count: Math.max(0, prev.upvotes_count + delta) }
        : prev
    );

    const { error } = currentlyUpvoted
      ? await supabase
          .from("project_upvotes")
          .delete()
          .eq("project_id", projectId)
          .eq("user_id", user.id)
      : await supabase.from("project_upvotes").insert({
          project_id: projectId,
          user_id: user.id,
        });

    if (error) {
      // Revert on failure
      await fetchData();
    }
  };

  const handleProjectCreated = (created: UnifyProject) => {
    setProjects((prev) => [created, ...prev]);
    setSortBy("newest");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1E293B] bg-gradient-to-l from-[#111827] via-[#111827] to-[#06B6D4]/10 p-5">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#06B6D4]">
            <Sparkles className="h-3 w-3" />
            معرض ابتكارات قسم الإعلام الآلي
          </div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#F1F5F9]">
            <FolderKanban className="h-5 w-5 text-[#06B6D4]" />
            مشاريع الطلبة
          </h1>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            استكشف مشاريع زملائك، جرّب المعاينات الحية، وصوّت لأفضل الأعمال
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-2.5 text-xs font-bold text-[#0B1120] shadow-lg transition hover:bg-cyan-400"
        >
          <Plus className="h-4 w-4" />
          نشر مشروع جديد
        </button>
      </section>

      {/* Search, Filters & Sort */}
      <section className="space-y-3 rounded-2xl border border-[#1E293B] bg-[#111827] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان، التقنية (Next.js, Flutter...)، أو اسم الطالب..."
              className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] py-2 pl-3 pr-10 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
          >
            <option value="ALL">كل التخصصات</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#0B1120] p-1">
            <ArrowUpDown className="mx-1.5 h-3.5 w-3.5 text-[#06B6D4]" />
            <button
              type="button"
              onClick={() => setSortBy("upvotes")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                sortBy === "upvotes"
                  ? "bg-[#06B6D4] text-[#0B1120]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              الأعلى تصويتاً
            </button>
            <button
              type="button"
              onClick={() => setSortBy("newest")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                sortBy === "newest"
                  ? "bg-[#06B6D4] text-[#0B1120]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              الأحدث
            </button>
          </div>
        </div>

        {/* Academic Year Chips */}
        <div className="flex flex-wrap gap-2">
          {YEAR_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setYearFilter(chip)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                yearFilter === chip
                  ? "border-[#06B6D4] bg-[#06B6D4]/15 text-[#06B6D4]"
                  : "border-[#1E293B] bg-[#0B1120] text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-10 text-center text-sm text-[#94A3B8]">
          لا توجد مشاريع مطابقة لخيارات البحث الحالية.
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              hasUpvoted={upvotedIds.has(project.id)}
              onToggleUpvote={handleToggleUpvote}
              onOpenDetail={setSelectedProject}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <ProjectDetailModal
        project={selectedProject}
        hasUpvoted={
          selectedProject ? upvotedIds.has(selectedProject.id) : false
        }
        onToggleUpvote={handleToggleUpvote}
        onClose={() => setSelectedProject(null)}
      />

      <SubmitProjectModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onCreated={handleProjectCreated}
      />
    </div>
  );
}
