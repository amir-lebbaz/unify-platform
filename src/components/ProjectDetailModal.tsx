"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  ExternalLink,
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

  // Safeguard 4: Escape key closes lightbox first, then modal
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
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1120]/85 p-3 backdrop-blur-sm sm:p-6"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#1E293B] bg-[#111827] shadow-2xl"
        >
          {/* Top Bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#1E293B] bg-[#111827]/95 px-5 py-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-0.5 text-xs font-semibold text-[#06B6D4]">
                {project.department}
              </span>
              <span className="rounded-md border border-[#1E293B] bg-[#0B1120] px-2.5 py-0.5 text-xs text-[#94A3B8]">
                {project.academic_year}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  <Sparkles className="h-3 w-3" />
                  مشروع مميز
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="rounded-xl border border-[#1E293B] bg-[#0B1120] p-2 text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 p-5">
            {/* Interactive 16:9 Carousel */}
            <div className="space-y-2.5">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0B1120]">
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[#1E293B] bg-[#0B1120]/80 p-2 text-[#F1F5F9] backdrop-blur-md transition hover:border-[#06B6D4]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="الصورة التالية"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#1E293B] bg-[#0B1120]/80 p-2 text-[#F1F5F9] backdrop-blur-md transition hover:border-[#06B6D4]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#0B1120]/85 px-3 py-1.5 text-xs font-semibold text-[#F1F5F9] backdrop-blur-md transition hover:border-[#06B6D4]"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                  تكبير الصورة
                </button>
              </div>

              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl border transition ${
                        idx === activeIndex
                          ? "border-[#06B6D4] ring-2 ring-[#06B6D4]/30"
                          : "border-[#1E293B] opacity-65 hover:opacity-100"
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

            {/* Title, Upvote & CTAs */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-[#F1F5F9]">
                  {project.title}
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#94A3B8]">
                  {project.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleUpvote(project.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  hasUpvoted
                    ? "border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]"
                    : "border-[#1E293B] bg-[#0B1120] text-[#F1F5F9] hover:border-[#06B6D4]/60"
                }`}
              >
                <ChevronUp className="h-4 w-4" />
                <span>تصويت ({project.upvotes_count})</span>
              </button>
            </div>

            {/* Tech Stack & Team */}
            <div className="grid gap-4 rounded-xl border border-[#1E293B] bg-[#0B1120] p-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-bold text-[#94A3B8]">
                  التقنيات المستخدمة
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      dir="ltr"
                      className="rounded-lg border border-[#1E293B] bg-[#111827] px-2.5 py-1 text-xs font-medium text-[#06B6D4]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#94A3B8]">
                  <Users className="h-3.5 w-3.5 text-[#06B6D4]" />
                  فريق العمل
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.team_members.map((member) => (
                    <span
                      key={member}
                      className="rounded-lg border border-[#1E293B] bg-[#111827] px-2.5 py-1 text-xs text-[#F1F5F9]"
                    >
                      {member}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* External CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              {safeDemoUrl && (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-3 text-sm font-bold text-[#0B1120] transition hover:bg-cyan-400"
                >
                  <ExternalLink className="h-4 w-4" />
                  معاينة المشروع (Live Demo)
                </a>
              )}

              {safeRepoUrl && (
                <a
                  href={safeRepoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1E293B] bg-[#0B1120] px-4 py-3 text-sm font-bold text-[#F1F5F9] transition hover:border-[#06B6D4]/60"
                >
                  <Code2 className="h-4 w-4 text-[#06B6D4]" />
                  عرض الكود (GitHub)
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox (Escape + Click-outside dismissal) */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="إغلاق التكبير"
            className="absolute left-4 top-4 rounded-xl border border-[#1E293B] bg-[#111827] p-2.5 text-[#F1F5F9] hover:border-[#06B6D4]"
          >
            <X className="h-5 w-5" />
          </button>

          <img
            src={currentSrc}
            alt={project.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-xl border border-[#1E293B] object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
