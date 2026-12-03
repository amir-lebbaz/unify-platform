"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, FolderKanban, Plus, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ProjectCard } from "@/components/ProjectCard";
import { SubmitProjectModal } from "@/components/SubmitProjectModal";
import type { UnifyProject } from "@/types/unify";

const YEAR_CHIPS = ["الكل", "L2", "L3", "M1", "M2"] as const;

export default function ProjectsPage() {
  const router = useRouter();
  const { user, profile } = useAuth();

  const [projects, setProjects] = useState<UnifyProject[]>([]);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("الكل");
  const [deptFilter, setDeptFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"upvotes" | "newest">("upvotes");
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
      await fetchData();
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (profile?.role !== "admin") return;
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    await supabase.from("projects").delete().eq("id", projectId);
  };

  const handleProjectCreated = (created: UnifyProject) => {
    setProjects((prev) => [created, ...prev]);
    setSortBy("newest");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <div>
          <span className="mb-2 inline-block rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[13px] font-semibold text-[var(--warning)]">
            معرض ابتكارات قسم الإعلام الآلي
          </span>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
            <FolderKanban className="h-5 w-5 text-[var(--primary)]" />
            مشاريع الطلبة
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            استكشف مشاريع زملائك، جرّب المعاينات الحية، وصوّت لأفضل الأعمال
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          نشر مشروع جديد
        </button>
      </section>

      {/* Search, Filters & Sort */}
      <section className="space-y-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعنوان، التقنية (Next.js, Flutter...)، أو اسم الطالب..."
              className="w-full rounded-full border border-[var(--border)] bg-[var(--primary-light)] py-2 pl-4 pr-10 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-2 text-[13px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
          >
            <option value="ALL">كل التخصصات</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1">
            <ArrowUpDown className="mx-1.5 h-3.5 w-3.5 text-[var(--primary)]" />
            <button
              type="button"
              onClick={() => setSortBy("upvotes")}
              className={`rounded-full px-3 py-1 text-[13px] font-semibold transition ${
                sortBy === "upvotes"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              الأعلى تصويتاً
            </button>
            <button
              type="button"
              onClick={() => setSortBy("newest")}
              className={`rounded-full px-3 py-1 text-[13px] font-semibold transition ${
                sortBy === "newest"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              الأحدث
            </button>
          </div>
        </div>

        <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1">
          {YEAR_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setYearFilter(chip)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-[13px] font-semibold transition active:scale-[0.985] ${
                yearFilter === chip
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
              className="h-80 animate-pulse rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]"
            />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-10 text-center text-[15px] text-[var(--text-secondary)]">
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
              onOpenDetail={(p) => router.push(`/projects/${p.id}`)}
              isAdmin={profile?.role === "admin"}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      )}

      <SubmitProjectModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onCreated={handleProjectCreated}
      />
    </div>
  );
}
