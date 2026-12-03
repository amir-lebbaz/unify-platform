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
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#07245F]/55 p-3 backdrop-blur-md sm:p-6"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-5 py-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[13px] font-semibold text-[var(--primary)]">
                {project.department}
              </span>
              <span className="tabular-nums rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[13px] text-[var(--text-secondary)]">
                {project.academic_year}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--warning)] px-2.5 py-0.5 text-[13px] font-bold text-white">
                  <Sparkles className="h-3 w-3" />
                  مشروع مميز
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 p-5">
            <div className="space-y-2.5">
              <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--background)]">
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
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-[var(--surface)]/95 p-2 text-[var(--text-primary)] backdrop-blur-md transition hover:border-[var(--primary)]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="الصورة التالية"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[rgba(234,239,237,0.15)] bg-[var(--surface)]/95 p-2 text-[var(--text-primary)] backdrop-blur-md transition hover:border-[var(--primary)]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.15)] bg-[var(--surface)]/95 px-3.5 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] backdrop-blur-md transition hover:border-[var(--primary)]"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[var(--primary)]" />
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
                          ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30"
                          : "border-[var(--border)] opacity-65 hover:opacity-100"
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
                <h2 className="text-xl font-bold text-[var(--text-primary)]">
                  {project.title}
                </h2>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[var(--text-secondary)]">
                  {project.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleUpvote(project.id)}
                className={`tabular-nums inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-[14px] font-bold transition ${
                  hasUpvoted
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--primary)]/60"
                }`}
              >
                <ChevronUp className="h-4 w-4" />
                <span>تصويت ({project.upvotes_count})</span>
              </button>
            </div>

            <div className="grid gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--primary-light)]/50 p-4 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-[13px] font-bold text-[var(--text-secondary)]">
                  التقنيات المستخدمة
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      dir="ltr"
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-3 py-1 text-[13px] font-medium text-[var(--primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[var(--text-secondary)]">
                  <Users className="h-3.5 w-3.5 text-[var(--primary)]" />
                  فريق العمل
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.team_members.map((member) => (
                    <span
                      key={member}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-3 py-1 text-[13px] text-[var(--text-primary)]"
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-5 py-3 text-[14px] font-bold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
                >
                  <Code2 className="h-4 w-4 text-[var(--primary)]" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--background)]/95 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="إغلاق التكبير"
            className="absolute left-4 top-4 rounded-full border border-[rgba(234,239,237,0.15)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2.5 text-[var(--text-primary)] hover:border-[var(--primary)]"
          >
            <X className="h-5 w-5" />
          </button>

          <img
            src={currentSrc}
            alt={project.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-[20px] border border-[var(--border)] object-contain"
          />
        </div>
      )}
    </>
  );
}
