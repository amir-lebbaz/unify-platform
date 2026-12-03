"use client";

import React from "react";
import {
  ArrowUpLeft,
  ChevronUp,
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
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] transition hover:border-[#DCE6F2]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#F3F7FB]">
        <img
          src={coverImage}
          alt={project.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2342]/35 via-transparent to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D97706] px-2.5 py-0.5 text-[13px] font-bold text-white">
              <Sparkles className="h-3 w-3" />
              مشروع مميز
            </span>
          ) : (
            <span />
          )}

          {screenshotsCount > 0 && (
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[#DCE6F2] bg-[#0F2342]/45 px-2.5 py-0.5 text-[13px] font-medium text-[#0F2342] backdrop-blur-md">
              <Images className="h-3.5 w-3.5 text-[#2563EB]" />
              {screenshotsCount} صور
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[13px]">
          <span className="rounded-full bg-[#EBF1F8] px-2.5 py-0.5 font-semibold text-[#2563EB]">
            {project.department}
          </span>
          <span className="tabular-nums rounded-full border border-[#DCE6F2] bg-[#F3F7FB] px-2.5 py-0.5 text-[#5B6E85]">
            {project.academic_year}
          </span>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[#0F2342] transition group-hover:text-[#2563EB]">
          {project.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#5B6E85]">
          {project.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              dir="ltr"
              className="rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-0.5 text-[13px] font-medium text-[#5B6E85]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[#DCE6F2] pt-3.5">
            <div className="tabular-nums flex items-center gap-1.5 text-[13px] text-[#5B6E85]">
              <Users className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{project.team_members.length} أعضاء</span>
            </div>

            <div className="flex items-center gap-2">
              {safeDemoUrl && (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-1.5 text-[13px] font-semibold text-[#0F2342] transition hover:border-[#2563EB] hover:text-[#2563EB]"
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
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#0F2342] hover:border-[#2563EB]/60"
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5" />
                <span>{project.upvotes_count}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
