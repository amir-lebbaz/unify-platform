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
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] transition hover:border-[rgba(234,239,237,0.18)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#131B1E]">
        <img
          src={coverImage}
          alt={project.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A2428]/70 via-transparent to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          {project.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D6B47E] px-2.5 py-0.5 text-[13px] font-bold text-[#0F1714]">
              <Sparkles className="h-3 w-3" />
              مشروع مميز
            </span>
          ) : (
            <span />
          )}

          {screenshotsCount > 0 && (
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[rgba(234,239,237,0.12)] bg-[#131B1E]/85 px-2.5 py-0.5 text-[13px] font-medium text-[#EAEFED] backdrop-blur-md">
              <Images className="h-3.5 w-3.5 text-[#8FB2C4]" />
              {screenshotsCount} صور
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[13px]">
          <span className="rounded-full bg-[#212E33] px-2.5 py-0.5 font-semibold text-[#8FB2C4]">
            {project.department}
          </span>
          <span className="tabular-nums rounded-full border border-[rgba(234,239,237,0.08)] bg-[#131B1E] px-2.5 py-0.5 text-[#8F9FA3]">
            {project.academic_year}
          </span>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[#EAEFED] transition group-hover:text-[#76A87E]">
          {project.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#8F9FA3]">
          {project.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              dir="ltr"
              className="rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-2.5 py-0.5 text-[13px] font-medium text-[#8F9FA3]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[rgba(234,239,237,0.08)] pt-3.5">
            <div className="tabular-nums flex items-center gap-1.5 text-[13px] text-[#8F9FA3]">
              <Users className="h-3.5 w-3.5 text-[#76A87E]" />
              <span>{project.team_members.length} أعضاء</span>
            </div>

            <div className="flex items-center gap-2">
              {safeDemoUrl && (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] px-3 py-1.5 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#76A87E] hover:text-[#76A87E]"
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
                    ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.1)] bg-[#212E33] text-[#EAEFED] hover:border-[#76A87E]/60"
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
