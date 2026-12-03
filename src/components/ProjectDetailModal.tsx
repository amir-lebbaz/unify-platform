"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Maximize2,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { UnifyProject } from "@/types/unify";
import { isSafeHttpUrl } from "@/components/ProjectCard";

interface ProjectDetailModalProps {
  project: UnifyProject | null;
  hasUpvoted: boolean;
  onToggleUpvote: (projectId: string) => void;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  hasUpvoted,
  onToggleUpvote,
  onClose,
}: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, lightboxOpen, onClose]);

  if (!project) return null;

  const images =
    project.screenshots && project.screenshots.length > 0
      ? project.screenshots
      : project.cover_image_url
        ? [project.cover_image_url]
        : ["/demo-projects/laghouat-bus-1.svg"];

  const currentSrc = images[activeIndex] ?? images[0];
  const safeDemoUrl = isSafeHttpUrl(project.demo_url) ? project.demo_url : null;
  const safeRepoUrl = isSafeHttpUrl(project.repo_url) ? project.repo_url : null;

  const prevSlide = () =>
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
  const nextSlide = () => setActiveIndex((i) => (i + 1) % images.length);

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#0F2342]/45 p-3 backdrop-blur-md sm:p-6"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#DCE6F2] bg-white/95 px-5 py-3.5 backdrop-blur-md">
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

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="rounded-full border border-[#DCE6F2] bg-[#EBF1F8] p-2 text-[#5B6E85] hover:text-[#0F2342]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 p-5">
            <div className="space-y-2.5">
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
                      onClick={prevSlide}
                      aria-label="الصورة السابقة"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 p-2 text-[#0F2342] backdrop-blur-md transition hover:border-[#2563EB]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="الصورة التالية"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 p-2 text-[#0F2342] backdrop-blur-md transition hover:border-[#2563EB]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.15)] bg-white/95 px-3.5 py-1.5 text-[13px] font-semibold text-[#0F2342] backdrop-blur-md transition hover:border-[#2563EB]"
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
                      className={`relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl border transition ${
                        idx === activeIndex
                          ? "border-[#2563EB] ring-2 ring-[#2563EB]/30"
                          : "border-[#DCE6F2] opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={src}
                        alt={`Thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-[#0F2342]">
                  {project.title}
                </h2>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#5B6E85]">
                  {project.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleUpvote(project.id)}
                className={`tabular-nums inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-bold transition ${
                  hasUpvoted
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#0F2342] hover:border-[#2563EB]/60"
                }`}
              >
                <ChevronUp className="h-4 w-4" />
                <span>تصويت ({project.upvotes_count})</span>
              </button>
            </div>

            <div className="grid gap-4 rounded-2xl border border-[#DCE6F2] bg-[#EBF1F8]/50 p-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-[13px] font-bold text-[#5B6E85]">
                  التقنيات المستخدمة
                </h3>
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
                <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[#5B6E85]">
                  <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                  فريق العمل
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.team_members.map((member) => (
                    <span
                      key={member}
                      className="rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-3 py-1 text-[13px] text-[#0F2342]"
                    >
                      {member}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {safeDemoUrl && (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-3 text-[14px] font-bold text-white transition hover:bg-[#1D4ED8]"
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-5 py-3 text-[14px] font-bold text-[#0F2342] transition hover:border-[#2563EB]"
                >
                  <Code2 className="h-4 w-4 text-[#2563EB]" />
                  <span>عرض الكود (GitHub)</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F3F7FB]/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="إغلاق التكبير"
            className="absolute left-4 top-4 rounded-full border border-[rgba(234,239,237,0.15)] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-2.5 text-[#0F2342] hover:border-[#2563EB]"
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
    </>
  );
}
