"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  Globe,
  Loader2,
  PlayCircle,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  computeProjectSchedule,
  type StudioProject,
} from "@/lib/projectScheduler";

export default function ShowcasePage() {
  const { user, profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isProfessor = profile?.role === "professor";

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [globalPeerSharingEnabled, setGlobalPeerSharingEnabled] =
    useState(false);
  const [professorUnlocked, setProfessorUnlocked] = useState(false);
  const [selectedProject, setSelectedProject] = useState<StudioProject | null>(
    null
  );

  const cacheKey = useMemo(
    () => `unexus_showcase_cache_v1_${user?.id || "anon"}_${profile?.role || "student"}`,
    [user?.id, profile?.role]
  );

  const fetchShowcase = useCallback(async () => {
    let hasCache = false;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as {
          globalPeerSharingEnabled?: boolean;
          professorUnlocked?: boolean;
          projects?: StudioProject[];
        };
        if (Array.isArray(cached.projects)) {
          setProjects(cached.projects);
          setGlobalPeerSharingEnabled(Boolean(cached.globalPeerSharingEnabled));
          setProfessorUnlocked(Boolean(cached.professorUnlocked));
          setLoading(false);
          hasCache = true;
        }
      }
    } catch {}

    if (hasCache) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const headers: Record<string, string> = session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : {};
      const ownerParam = user?.id ? `?ownerId=${encodeURIComponent(user.id)}` : "";
      const res = await fetch(`/api/projects/studio${ownerParam}`, {
        cache: "no-store",
        headers,
      });
      if (!res.ok) return;
      const data = await res.json();
      setGlobalPeerSharingEnabled(Boolean(data.globalPeerSharingEnabled));
      setProfessorUnlocked(Boolean(data.professorUnlocked));
      if (Array.isArray(data.projects)) {
        setProjects(data.projects as StudioProject[]);
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({
              globalPeerSharingEnabled: Boolean(data.globalPeerSharingEnabled),
              professorUnlocked: Boolean(data.professorUnlocked),
              projects: data.projects,
            })
          );
        } catch {}
      }
    } catch {
      // keep empty/cached state on network failure
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, cacheKey]);

  useEffect(() => {
    fetchShowcase();
  }, [fetchShowcase, isAdmin]);

  const isPrivileged = isAdmin || (isProfessor && professorUnlocked);

  const visibleProjects = useMemo(() => {
    if (isPrivileged) return projects;
    if (!globalPeerSharingEnabled) return [];
    return projects.filter((p) => p.is_approved_for_peers === true);
  }, [projects, isPrivileged, globalPeerSharingEnabled]);

  const getDurationDays = (proj: StudioProject) => {
    const sched = computeProjectSchedule(proj.tasks);
    if (sched.ok) return sched.projectDuration;
    return proj.tasks.reduce((sum, t) => sum + (t.duration || 0), 0);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[12px] font-semibold text-[var(--primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>معرض المشاريع المعتمد · L2DD</span>
            </span>
            <h1 className="text-[22px] font-bold text-[var(--text-primary)] sm:text-[26px]">
              معرض مشاريع الطلبة
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              تصفح المشاريع المعتمدة للعرض العام من طرف الإدارة والأستاذ (للقراءة
              فقط)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {refreshing && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                <Loader2 className="h-3 w-3 animate-spin text-[var(--primary)]" />
                <span>تحديث</span>
              </span>
            )}
            {isPrivileged && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold ${
                  globalPeerSharingEnabled
                    ? "border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]"
                    : "border-[var(--warning)]/40 bg-[var(--warning-soft)] text-[var(--warning)]"
                }`}
              >
                {globalPeerSharingEnabled ? (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>العرض العام مفتوح للطلبة</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>العرض العام مغلق للطلبة</span>
                  </>
                )}
              </span>
            )}

            <Link
              href="/projects"
              className="inline-flex h-10 items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--background)] px-4 text-[12px] font-bold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>استوديو المشاريع</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] py-16 text-[14px] text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" />
          <span>جاري تحميل المعرض...</span>
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className="rounded-[20px] border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center shadow-[var(--card-shadow)]">
          <Globe className="mx-auto mb-3 h-10 w-10 text-[var(--text-secondary)] opacity-60" />
          <p className="text-[15px] font-semibold text-[var(--text-primary)]">
            لا توجد مشاريع معروضة للعامة حالياً — سيتم فتح المعرض من طرف
            الإدارة والأستاذ.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((proj) => {
            const days = getDurationDays(proj);
            const approved = Boolean(proj.is_approved_for_peers);
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProject(proj)}
                className="group flex flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-right shadow-[var(--card-shadow)] transition hover:-translate-y-0.5 hover:border-[var(--primary)]"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                      {proj.group_label || proj.badge || "L2DD"}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isPrivileged && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            approved
                              ? "bg-[var(--success-soft)] text-[var(--success)]"
                              : "bg-[var(--warning-soft)] text-[var(--warning)]"
                          }`}
                        >
                          {approved ? "معروض للطلبة" : "مخفي"}
                        </span>
                      )}
                      <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--text-primary)]">
                        <CalendarClock className="h-3 w-3 text-[var(--warning)]" />
                        <span>{days} أيام</span>
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-[16px] font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                      {proj.title}
                    </h2>
                    <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                      {proj.scope?.objective || proj.subtitle}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[var(--border)] pt-3">
                  {proj.roles.slice(0, 5).map((r, idx) => (
                    <span
                      key={`${r.code}-${idx}`}
                      className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                    >
                      {r.memberName}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Read-Only Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6 text-[var(--text-primary)] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                    {selectedProject.group_label ||
                      selectedProject.badge ||
                      "L2DD"}
                  </span>
                  <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-[var(--warning-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--warning)]">
                    <CalendarClock className="h-3 w-3" />
                    <span>{getDurationDays(selectedProject)} أيام</span>
                  </span>
                </div>
                <h2 className="text-[20px] font-bold">
                  {selectedProject.title}
                </h2>
                {selectedProject.subtitle && (
                  <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                    {selectedProject.subtitle}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="إغلاق"
                className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--primary-light)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Team Members */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[var(--text-primary)]">
                  <Users className="h-4 w-4 text-[var(--primary)]" />
                  <span>فريق العمل</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.roles.map((r, idx) => (
                    <span
                      key={`${r.code}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-3 py-1 text-[12px] font-semibold"
                    >
                      <span>{r.memberName}</span>
                      <span className="font-mono text-[10px] text-[var(--primary)]">
                        ({r.code})
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Objective */}
              {selectedProject.scope?.objective && (
                <div>
                  <h3 className="mb-1.5 text-[13px] font-bold text-[var(--text-primary)]">
                    هدف المشروع
                  </h3>
                  <p className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {selectedProject.scope.objective}
                  </p>
                </div>
              )}

              {/* Deliverables */}
              {selectedProject.scope?.deliverables?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-[13px] font-bold text-[var(--text-primary)]">
                    المخرجات الأساسية
                  </h3>
                  <ul className="space-y-1.5">
                    {selectedProject.scope.deliverables.map((d, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--success)]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Live Links */}
              {(selectedProject.dossier?.links?.demoUrl ||
                selectedProject.dossier?.links?.repoUrl ||
                selectedProject.dossier?.links?.videoUrl ||
                selectedProject.dossier?.pdfUrl) && (
                <div>
                  <h3 className="mb-2 text-[13px] font-bold text-[var(--text-primary)]">
                    الروابط والملفات
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.dossier?.links?.demoUrl && (
                      <a
                        href={selectedProject.dossier.links.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--primary)] hover:border-[var(--primary)]"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        <span>فتح المشروع ↗</span>
                      </a>
                    )}
                    {selectedProject.dossier?.links?.repoUrl && (
                      <a
                        href={selectedProject.dossier.links.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-[12px] font-semibold hover:border-[var(--primary)]"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>GitHub ↗</span>
                      </a>
                    )}
                    {selectedProject.dossier?.links?.videoUrl && (
                      <a
                        href={selectedProject.dossier.links.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-[12px] font-semibold hover:border-[var(--primary)]"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        <span>العرض التقديمي ↗</span>
                      </a>
                    )}
                    {selectedProject.dossier?.pdfUrl && (
                      <a
                        href={selectedProject.dossier.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-[12px] font-semibold hover:border-[var(--primary)]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>ملف PDF ↗</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Written Report */}
              {selectedProject.dossier?.reportMarkdown?.trim() && (
                <div>
                  <h3 className="mb-1.5 text-[13px] font-bold text-[var(--text-primary)]">
                    التقرير الموجز
                  </h3>
                  <pre className="whitespace-pre-wrap rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 font-sans text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {selectedProject.dossier.reportMarkdown}
                  </pre>
                </div>
              )}

              {/* Screenshots */}
              {(selectedProject.dossier?.photos?.length ?? 0) > 0 && (
                <div>
                  <h3 className="mb-2 text-[13px] font-bold text-[var(--text-primary)]">
                    لقطات المشروع
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedProject.dossier?.photos?.map((photo) => (
                      <figure
                        key={photo.id}
                        className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]"
                      >
                        <img
                          src={photo.url}
                          alt={photo.caption || selectedProject.title}
                          loading="lazy"
                          className="h-44 w-full object-cover"
                        />
                        {photo.caption && (
                          <figcaption className="px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                            {photo.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
