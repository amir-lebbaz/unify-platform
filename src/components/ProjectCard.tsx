"use client";

import React from "react";
import {
  ArrowUpLeft,
  ChevronUp,
  Images,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import type { UnifyProject } from "@/types/unify";

export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

interface ProjectCardProps {
  project: UnifyProject;
  hasUpvoted: boolean;
  onToggleUpvote: (projectId: string) => void;
  onOpenDetail: (project: UnifyProject) => void;
  isAdmin?: boolean;
  onDelete?: (projectId: string) => void;
}

export function ProjectCard({
  project,
  hasUpvoted,
  onToggleUpvote,
  onOpenDetail,
  isAdmin = false,
  onDelete,
}: ProjectCardProps) {
  const coverImage =
    project.cover_image_url ||
    project.screenshots?.[0] ||
    "/demo-projects/laghouat-bus-1.svg";
  const screenshotsCount =
    project.screenshots?.length > 0
      ? project.screenshots.length
      : project.cover_image_url
        ? 1
        : 0;

  const safeDemoUrl = isSafeHttpUrl(project.demo_url) ? project.demo_url : null;

  return (
    <article
      onClick={() => onOpenDetail(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenDetail(project);
        }
      }}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] transition hover:border-[var(--border)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--background)]">
        <img
          src={coverImage}
          alt={project.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2342]/35 via-transparent to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--warning)] px-2.5 py-0.5 text-[13px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              مشروع مميز
            </span>
          ) : (
            <span />
          )}

          {screenshotsCount > 0 && (
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[#07245F]/55 px-2.5 py-0.5 text-[13px] font-medium text-[var(--text-primary)] backdrop-blur-md">
              <Images className="h-3.5 w-3.5 text-[var(--primary)]" />
              {screenshotsCount} صور
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[13px]">
          <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 font-semibold text-[var(--primary)]">
            {project.department}
          </span>
          <span className="tabular-nums rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[var(--text-secondary)]">
            {project.academic_year}
          </span>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[var(--text-primary)] transition group-hover:text-[var(--primary)]">
          {project.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {project.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              dir="ltr"
              className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] font-medium text-[var(--text-secondary)]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3.5">
            <div className="tabular-nums flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)]">
              <Users className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>{project.team_members.length} أعضاء</span>
            </div>

            <div className="flex items-center gap-2">
              {safeDemoUrl && (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <span>معاينة حية</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleUpvote(project.id);
                }}
                aria-label="تصويت للمشروع"
                className={`tabular-nums inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition ${
                  hasUpvoted
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--primary)]/60"
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5" />
                <span>{project.upvotes_count}</span>
              </button>

              {isAdmin && onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(project.id);
                  }}
                  aria-label="حذف المشروع"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-1.5 text-[12px] font-bold text-[var(--danger)] transition hover:bg-[var(--danger)] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف المشروع</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
