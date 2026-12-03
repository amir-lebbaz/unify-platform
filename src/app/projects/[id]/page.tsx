"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Loader2,
  Maximize2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { isSafeHttpUrl } from "@/components/ProjectCard";
import type { UnifyProject } from "@/types/unify";

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();

  const [project, setProject] = useState<UnifyProject | null>(null);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    const [projRes, upRes] = await Promise.all([
      supabase.from("projects").select("*").eq("id", id).maybeSingle(),
      user
        ? supabase
            .from("project_upvotes")
            .select("project_id")
            .eq("project_id", id)
            .eq("user_id", user.id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (!projRes.error && projRes.data) {
      setProject(projRes.data as UnifyProject);
    }
    setHasUpvoted(Boolean(upRes.data));
    setLoading(false);
  }, [id, user]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const handleToggleUpvote = async () => {
    if (!user || !project) return;
    const next = !hasUpvoted;
    const delta = next ? 1 : -1;
    setHasUpvoted(next);
    setProject((p) =>
      p ? { ...p, upvotes_count: Math.max(0, p.upvotes_count + delta) } : p
    );

    const { error } = next
      ? await supabase
          .from("project_upvotes")
          .insert({ project_id: project.id, user_id: user.id })
      : await supabase
          .from("project_upvotes")
          .delete()
          .eq("project_id", project.id)
          .eq("user_id", user.id);

    if (error) await fetchDetail();
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#5B6E85]">
        <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-10 text-center">
        <p className="text-[16px] font-bold text-[#0F2342]">
          المشروع غير موجود
        </p>
        <Link
          href="/projects"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-[13px] font-bold text-white"
        >
          العودة للمعرض
        </Link>
      </div>
    );
  }

  const images =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots
      : project.cover_image_url
        ? [project.cover_image_url]
        : ["/demo-projects/laghouat-bus-1.svg"];

  const currentSrc = images[activeIndex] ?? images[0];
  const safeDemoUrl = isSafeHttpUrl(project.demo_url) ? project.demo_url : null;
  const safeRepoUrl = isSafeHttpUrl(project.repo_url) ? project.repo_url : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-4 py-1.5 text-[13px] font-semibold text-[#0F2342] hover:border-[#2563EB]"
        >
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
          معرض المشاريع
        </Link>
      </div>

      <article className="space-y-6 rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#EBF1F8] px-3 py-0.5 text-[13px] font-semibold text-[#2563EB]">
            {project.department}
          </span>
          <span className="tabular-nums rounded-full border border-[#DCE6F2] bg-[#F3F7FB] px-2.5 py-0.5 text-[13px] text-[#5B6E85]">
            {project.academic_year}
          </span>
          {project.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706] px-2.5 py-0.5 text-[13px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              مشروع مميز
            </span>
          )}
        </div>

        {/* 16:9 Carousel */}
        <div className="space-y-3">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#DCE6F2] bg-[#F3F7FB]">
            <img
              src={currentSrc}
              alt={`${project.title} - ${activeIndex + 1}`}
              className="h-full w-full object-cover"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex(
                      (i) => (i - 1 + images.length) % images.length
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 p-2 text-[#0F2342]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((i) => (i + 1) % images.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 p-2 text-[#0F2342]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 px-3.5 py-1.5 text-[13px] font-semibold text-[#0F2342]"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#2563EB]" />
              تكبير الصورة
            </button>
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl border ${
                    idx === activeIndex
                      ? "border-[#2563EB] ring-2 ring-[#2563EB]/30"
                      : "border-[#DCE6F2] opacity-65"
                  }`}
                >
                  <img
                    src={src}
                    alt={`Thumb ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-[#0F2342]">
              {project.title}
            </h1>
            <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#5B6E85]">
              {project.description}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleUpvote}
            className={`tabular-nums inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-[14px] font-bold transition ${
              hasUpvoted
                ? "border-[#2563EB] bg-[#2563EB] text-white"
                : "border-[#DCE6F2] bg-[#EBF1F8] text-[#0F2342]"
            }`}
          >
            <ChevronUp className="h-4 w-4" />
            <span>تصويت ({project.upvotes_count})</span>
          </button>
        </div>

        <div className="grid gap-4 rounded-2xl border border-[#DCE6F2] bg-[#EBF1F8]/50 p-4 sm:grid-cols-2">
          <div>
            <h2 className="mb-2 text-[13px] font-bold text-[#5B6E85]">
              التقنيات المستخدمة
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {project.tech_stack.map((tech) => (
                <span
                  key={tech}
                  dir="ltr"
                  className="rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-3 py-1 text-[13px] font-medium text-[#2563EB]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[#5B6E85]">
              <Users className="h-3.5 w-3.5 text-[#2563EB]" />
              فريق العمل
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {project.team_members.map((m) => (
                <span
                  key={m}
                  className="rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-3 py-1 text-[13px] text-[#0F2342]"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {safeDemoUrl && (
            <a
              href={safeDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-3 text-[14px] font-bold text-white"
            >
              <span>معاينة المشروع (Live Demo)</span>
              <ArrowUpLeft className="h-4 w-4" />
            </a>
          )}
          {safeRepoUrl && (
            <a
              href={safeRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-5 py-3 text-[14px] font-bold text-[#0F2342]"
            >
              <Code2 className="h-4 w-4 text-[#2563EB]" />
              <span>عرض الكود (GitHub)</span>
            </a>
          )}
        </div>
      </article>

      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F3F7FB]/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute left-4 top-4 rounded-full border border-[rgba(234,239,237,0.15)] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-2.5 text-[#0F2342]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={currentSrc}
            alt={project.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-2xl border border-[#DCE6F2] object-contain"
          />
        </div>
      )}
    </div>
  );
}
