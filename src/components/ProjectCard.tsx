"use client";

import React from "react";
import {
  ChevronUp,
  ExternalLink,
  Images,
  Sparkles,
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
}

export function ProjectCard({
  project,
  hasUpvoted,
  onToggleUpvote,
  onOpenDetail,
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
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827] transition hover:border-[#06B6D4]/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.08)]"
    >
      {/* 16:9 Cover Screenshot (Safeguard 2: standard <img>) */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#0B1120]">
        <img
          src={coverImage}
          alt={project.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827]/80 via-transparent to-transparent" />

        {/* Badges Overlay */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-[#0B1120]/85 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              مشروع مميز
            </span>
          ) : (
            <span />
          )}

          {screenshotsCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#1E293B] bg-[#0B1120]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#F1F5F9] backdrop-blur-md">
              <Images className="h-3 w-3 text-[#06B6D4]" />
              {screenshotsCount} صور
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2 py-0.5 font-semibold text-[#06B6D4]">
            {project.department}
          </span>
          <span className="rounded-md border border-[#1E293B] bg-[#0B1120] px-2 py-0.5 text-[#94A3B8]">
            {project.academic_year}
          </span>
        </div>

        <h3 className="text-base font-bold leading-snug text-[#F1F5F9] transition group-hover:text-[#06B6D4]">
          {project.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
          {project.description}
        </p>

        {/* Tech Stack Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              dir="ltr"
              className="rounded-lg border border-[#1E293B] bg-[#0B1120] px-2 py-0.5 text-[10px] font-medium text-[#94A3B8]"
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Footer: Team + Actions (Safeguard 3: stopPropagation) */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#1E293B]/80 pt-3.5 mt-4">
          <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Users className="h-3.5 w-3.5 text-[#06B6D4]" />
            <span>{project.team_members.length} أعضاء</span>
          </div>

          <div className="flex items-center gap-2">
            {safeDemoUrl && (
              <a
                href={safeDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#0B1120] px-2.5 py-1.5 text-[11px] font-semibold text-[#F1F5F9] transition hover:border-[#06B6D4] hover:text-[#06B6D4]"
              >
                <ExternalLink className="h-3 w-3" />
                معاينة حية
              </a>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleUpvote(project.id);
              }}
              aria-label="تصويت للمشروع"
              className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                hasUpvoted
                  ? "border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]"
                  : "border-[#1E293B] bg-[#0B1120] text-[#F1F5F9] hover:border-[#06B6D4]/50"
              }`}
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span>{project.upvotes_count}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
