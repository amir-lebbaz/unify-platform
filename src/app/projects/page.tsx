"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  CalendarRange,
  Check,
  Code2,
  Edit3,
  Eye,
  FileSpreadsheet,
  GitBranch,
  Globe,
  Layers,
  Loader2,
  Lock,
  PlayCircle,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Unlock,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { STUDIO_PRESETS } from "@/data/studioPresets";
import {
  computeProjectSchedule,
  parsePredecessors,
  type ProjectDossier,
  type RaciValue,
  type StudioProject,
} from "@/lib/projectScheduler";
import { AonNetworkDiagram } from "@/components/studio/AonNetworkDiagram";
import { GanttChartView } from "@/components/studio/GanttChartView";
import { RaciMatrixView } from "@/components/studio/RaciMatrixView";
import { ScopeWbsView } from "@/components/studio/ScopeWbsView";
import { DossierMediaView } from "@/components/studio/DossierMediaView";
import { NewStudioProjectModal } from "@/components/studio/NewStudioProjectModal";
import { ProfessorPinModal } from "@/components/studio/ProfessorPinModal";
import { ProfessorDashboardPanel } from "@/components/studio/ProfessorDashboardPanel";
import { SimpleProjectView } from "@/components/studio/SimpleProjectView";
import { PredecessorsInput } from "@/components/studio/PredecessorsInput";

type StudioTab = "aon" | "gantt" | "raci" | "wbs" | "dossier";

const SESSION_OWNER_KEY = "unexus_studio_owner_id";
const LOCAL_MY_PROJECTS_KEY = "unexus_studio_my_projects_v1";
const LOCAL_EDITED_PRESETS_KEY = "unexus_studio_edited_presets_v1";

export default function ProjectsStudioPage() {
  const { user, profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const isProfessorRole = profile?.role === "professor";
  const isProfessorOrAdmin = isProfessorRole || isAdmin;
  const [sessionOwnerId, setSessionOwnerId] = useState<string>("");
  const [serverProjects, setServerProjects] = useState<StudioProject[]>([]);
  const [localMyProjects, setLocalMyProjects] = useState<StudioProject[]>([]);
  const [editedPresets, setEditedPresets] = useState<Record<string, StudioProject>>({});
  const [selectedId, setSelectedId] = useState<string>("preset-lecture-ag");
  const [viewMode, setViewMode] = useState<"simple" | "full">("simple");
  const [activeTab, setActiveTab] = useState<StudioTab>("aon");

  const [newModalOpen, setNewModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [professorUnlocked, setProfessorUnlocked] = useState(false);
  const [globalPeerSharingEnabled, setGlobalPeerSharingEnabled] = useState(false);
  const [headerEditMode, setHeaderEditMode] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [storageMode, setStorageMode] = useState<"supabase" | "fallback" | undefined>(
    undefined
  );

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        return { Authorization: `Bearer ${session.access_token}` };
      }
    } catch {}
    return {};
  }, []);

  // Resolve stable ownerId (logged-in user.id or anonymous session id)
  useEffect(() => {
    if (user?.id) {
      setSessionOwnerId(user.id);
      return;
    }
    try {
      let stored = localStorage.getItem(SESSION_OWNER_KEY);
      if (!stored) {
        stored = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        localStorage.setItem(SESSION_OWNER_KEY, stored);
      }
      setSessionOwnerId(stored);
    } catch {
      setSessionOwnerId("sess-local");
    }
  }, [user?.id]);

  // Load local offline backup of own projects & edited presets
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCAL_MY_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioProject[];
        if (Array.isArray(parsed)) setLocalMyProjects(parsed);
      }
      const rawPresets = localStorage.getItem(LOCAL_EDITED_PRESETS_KEY);
      if (rawPresets) {
        const parsedPresets = JSON.parse(rawPresets) as Record<
          string,
          StudioProject
        >;
        if (parsedPresets && typeof parsedPresets === "object") {
          setEditedPresets(parsedPresets);
        }
      }
    } catch {}
  }, []);

  const studioCacheKey = useMemo(
    () =>
      sessionOwnerId
        ? `unexus_studio_cache_v1_${sessionOwnerId}_${profile?.role || "anon"}`
        : "",
    [sessionOwnerId, profile?.role]
  );

  // Instant cache hydration (< 50ms) before background API sync
  useEffect(() => {
    if (!studioCacheKey) return;
    try {
      const raw = localStorage.getItem(studioCacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as {
          professorUnlocked?: boolean;
          globalPeerSharingEnabled?: boolean;
          projects?: StudioProject[];
        };
        if (typeof cached.professorUnlocked === "boolean") {
          setProfessorUnlocked(cached.professorUnlocked);
        }
        if (typeof cached.globalPeerSharingEnabled === "boolean") {
          setGlobalPeerSharingEnabled(cached.globalPeerSharingEnabled);
        }
        if (Array.isArray(cached.projects)) {
          setServerProjects(cached.projects);
        }
      }
    } catch {}
  }, [studioCacheKey]);

  const fetchStudioData = useCallback(async () => {
    if (!sessionOwnerId) return;
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(
        `/api/projects/studio?ownerId=${encodeURIComponent(sessionOwnerId)}`,
        {
          cache: "no-store",
          headers: authHeaders,
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      setProfessorUnlocked(Boolean(data.professorUnlocked));
      setGlobalPeerSharingEnabled(Boolean(data.globalPeerSharingEnabled));
      if (data.storageMode === "supabase" || data.storageMode === "fallback") {
        setStorageMode(data.storageMode);
      }
      if (Array.isArray(data.projects)) {
        setServerProjects(data.projects as StudioProject[]);
        if (studioCacheKey) {
          try {
            localStorage.setItem(
              studioCacheKey,
              JSON.stringify({
                professorUnlocked: Boolean(data.professorUnlocked),
                globalPeerSharingEnabled: Boolean(data.globalPeerSharingEnabled),
                projects: data.projects,
              })
            );
          } catch {}
        }
      }
    } catch {
      // Offline fallback uses localMyProjects + STUDIO_PRESETS
    }
  }, [sessionOwnerId, getAuthHeaders, studioCacheKey]);

  useEffect(() => {
    fetchStudioData();
  }, [fetchStudioData, isAdmin]);

  // Merge server-authorized projects + user's own local fallback
  const studentProjects = useMemo(() => {
    const byId = new Map<string, StudioProject>();
    for (const p of localMyProjects) {
      if (!sessionOwnerId || p.owner_id === sessionOwnerId) {
        byId.set(p.id, p);
      }
    }
    for (const p of serverProjects) {
      byId.set(p.id, p);
    }
    return Array.from(byId.values());
  }, [serverProjects, localMyProjects, sessionOwnerId]);

  const myProjects = useMemo(
    () =>
      studentProjects.filter(
        (p) => sessionOwnerId && p.owner_id === sessionOwnerId
      ),
    [studentProjects, sessionOwnerId]
  );

  const effectiveProfUnlocked = isProfessorRole && professorUnlocked;

  const approvedPeerProjects = useMemo(
    () =>
      studentProjects.filter(
        (p) =>
          p.owner_id !== sessionOwnerId &&
          p.is_approved_for_peers === true &&
          (globalPeerSharingEnabled || effectiveProfUnlocked)
      ),
    [studentProjects, sessionOwnerId, globalPeerSharingEnabled, effectiveProfUnlocked]
  );

  const visiblePresets = useMemo(
    () =>
      STUDIO_PRESETS.filter(
        (p) => p.id !== "preset-unexus" || isAdmin || effectiveProfUnlocked
      ),
    [isAdmin, effectiveProfUnlocked]
  );

  const allProjects = useMemo(() => {
    const presets = visiblePresets.map((p) => editedPresets[p.id] ?? p);
    return [...presets, ...studentProjects];
  }, [visiblePresets, editedPresets, studentProjects]);

  const activeProject = useMemo(
    () => allProjects.find((p) => p.id === selectedId) ?? allProjects[0],
    [allProjects, selectedId]
  );

  const canEditActive = Boolean(
    isAdmin ||
      (!activeProject.isPreset &&
        sessionOwnerId &&
        activeProject.owner_id === sessionOwnerId)
  );

  const schedule = useMemo(
    () => computeProjectSchedule(activeProject.tasks),
    [activeProject.tasks]
  );

  const saveLocalOwn = (next: StudioProject[]) => {
    setLocalMyProjects(next);
    try {
      localStorage.setItem(LOCAL_MY_PROJECTS_KEY, JSON.stringify(next));
    } catch {}
  };

  const persistProjectNow = useCallback(
    async (proj: StudioProject) => {
      setSaveState("saving");
      if (proj.isPreset) {
        try {
          const next = { ...editedPresets, [proj.id]: proj };
          localStorage.setItem(LOCAL_EDITED_PRESETS_KEY, JSON.stringify(next));
        } catch {}
        setSaveState("saved");
        return;
      }

      try {
        const authHeaders = await getAuthHeaders();
        await fetch("/api/projects/studio", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            action: "update_project",
            project: proj,
            ownerId: sessionOwnerId,
          }),
        });
      } catch {}
      setSaveState("saved");
    },
    [editedPresets, sessionOwnerId, getAuthHeaders]
  );

  const updateActiveProject = (updater: (proj: StudioProject) => StudioProject) => {
    if (!canEditActive) return;
    const updated = updater(activeProject);
    setSaveState("saving");

    if (activeProject.isPreset) {
      const next = { ...editedPresets, [activeProject.id]: updated };
      setEditedPresets(next);
      try {
        localStorage.setItem(LOCAL_EDITED_PRESETS_KEY, JSON.stringify(next));
      } catch {}
      setTimeout(() => setSaveState("saved"), 250);
      return;
    }

    if (updated.owner_id === sessionOwnerId) {
      const existsLocal = localMyProjects.some((p) => p.id === updated.id);
      saveLocalOwn(
        existsLocal
          ? localMyProjects.map((p) => (p.id === updated.id ? updated : p))
          : [...localMyProjects, updated]
      );
    }

    setServerProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );

    getAuthHeaders()
      .then((authHeaders) =>
        fetch("/api/projects/studio", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            action: "update_project",
            project: updated,
            ownerId: sessionOwnerId,
          }),
        })
      )
      .then(() => setSaveState("saved"))
      .catch(() => setSaveState("saved"));
  };

  const handleCreateProject = async (proj: StudioProject) => {
    const withOwner: StudioProject = {
      ...proj,
      owner_id: sessionOwnerId || "anonymous",
      is_approved_for_peers: false,
    };
    saveLocalOwn([...localMyProjects, withOwner]);
    setServerProjects((prev) => [...prev, withOwner]);
    setSelectedId(withOwner.id);

    try {
      const authHeaders = await getAuthHeaders();
      await fetch("/api/projects/studio", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ project: withOwner, ownerId: sessionOwnerId }),
      });
      await fetchStudioData();
    } catch {}
  };

  const handleLockProfessor = async () => {
    await fetch("/api/projects/professor-auth", { method: "DELETE" });
    setProfessorUnlocked(false);
    await fetchStudioData();
  };

  const handleToggleGlobal = async (enabled: boolean) => {
    setGlobalPeerSharingEnabled(enabled);
    const authHeaders = await getAuthHeaders();
    await fetch("/api/projects/studio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({ action: "toggle_global", globalEnabled: enabled }),
    });
    await fetchStudioData();
  };

  const handleToggleApproval = async (projectId: string, approved: boolean) => {
    setServerProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, is_approved_for_peers: approved } : p
      )
    );
    const authHeaders = await getAuthHeaders();
    await fetch("/api/projects/studio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({
        action: "toggle_approval",
        projectId,
        approved,
      }),
    });
    await fetchStudioData();
  };

  const handleDeleteProject = async (projectId: string) => {
    setServerProjects((prev) => prev.filter((p) => p.id !== projectId));
    saveLocalOwn(localMyProjects.filter((p) => p.id !== projectId));
    if (selectedId === projectId) {
      setSelectedId("preset-lecture-ag");
    }
    const authHeaders = await getAuthHeaders();
    await fetch(
      `/api/projects/studio?projectId=${encodeURIComponent(projectId)}&ownerId=${encodeURIComponent(sessionOwnerId)}`,
      {
        method: "DELETE",
        headers: authHeaders,
      }
    );
    await fetchStudioData();
  };

  const handleTaskFieldChange = (
    idx: number,
    field: "id" | "name" | "duration" | "predecessors",
    value: string
  ) => {
    updateActiveProject((proj) => {
      const nextTasks = proj.tasks.map((t, i) => {
        if (i !== idx) return t;
        if (field === "id") return { ...t, id: value.toUpperCase().slice(0, 4) };
        if (field === "name") return { ...t, name: value };
        if (field === "duration") {
          return { ...t, duration: Math.max(1, parseInt(value, 10) || 1) };
        }
        return { ...t, predecessors: parsePredecessors(value) };
      });
      return { ...proj, tasks: nextTasks };
    });
  };

  const handleAddTask = () => {
    updateActiveProject((proj) => {
      const used = new Set(proj.tasks.map((t) => t.id));
      let nextId = "T1";
      for (let code = 65; code <= 90; code++) {
        const ch = String.fromCharCode(code);
        if (!used.has(ch)) {
          nextId = ch;
          break;
        }
      }
      return {
        ...proj,
        tasks: [
          ...proj.tasks,
          { id: nextId, name: `مهمة ${nextId}`, duration: 2, predecessors: [] },
        ],
      };
    });
  };

  const handleDeleteTask = (idx: number) => {
    updateActiveProject((proj) => ({
      ...proj,
      tasks: proj.tasks.filter((_, i) => i !== idx),
    }));
  };

  const handleResetPreset = () => {
    if (!activeProject.isPreset) return;
    setEditedPresets((prev) => {
      const copy = { ...prev };
      delete copy[activeProject.id];
      return copy;
    });
  };

  const handleRaciChange = (
    taskId: string,
    roleCode: string,
    nextVal: RaciValue
  ) => {
    if (!canEditActive) return;
    updateActiveProject((proj) => ({
      ...proj,
      raci: {
        ...proj.raci,
        [taskId]: {
          ...(proj.raci[taskId] ?? {}),
          [roleCode]: nextVal,
        },
      },
    }));
  };

  const activeDossier: ProjectDossier = activeProject.dossier ?? {
    links: {},
    photos: [],
    pdfUrl: "",
    reportMarkdown: "",
  };

  const handleDossierChange = (nextDossier: ProjectDossier) => {
    updateActiveProject((proj) => ({ ...proj, dossier: nextDossier }));
  };

  const scheduledById = useMemo(() => {
    if (!schedule.ok) return new Map();
    return new Map(schedule.tasks.map((t) => [t.id, t]));
  }, [schedule]);

  return (
    <div className="space-y-6 pb-8 print:bg-white print:text-black">
      {/* Top Bar & Grouped Project Selector */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] print:hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="mb-2 inline-block rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[12px] font-semibold text-[var(--primary)] print:hidden">
              استوديو إدارة المشاريع · {activeProject.badge}
            </span>
            <h1 className="text-[22px] font-bold text-[var(--text-primary)] sm:text-[26px] print:text-black">
              {activeProject.title}
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] sm:text-[14px] print:text-gray-700">
              {activeProject.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            {!canEditActive && (
              <span className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 text-[12px] font-bold text-[var(--text-secondary)]">
                <Eye className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>وضع القراءة فقط</span>
              </span>
            )}

            <Link
              href="/showcase"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3.5 text-[12px] font-bold text-[var(--primary)] transition duration-150 hover:border-[var(--primary)]"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>معرض المشاريع</span>
            </Link>

            {canEditActive && (
              <>
                <button
                  type="button"
                  onClick={() => setHeaderEditMode((prev) => !prev)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[12px] font-bold transition duration-150 ${
                    headerEditMode
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--primary)] hover:border-[var(--primary)]"
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{headerEditMode ? "إنهاء وضع التعديل" : "وضع التعديل"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => persistProjectNow(activeProject)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 text-[12px] font-bold text-[var(--text-primary)] transition duration-150 hover:border-[var(--primary)]"
                >
                  {saveState === "saving" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : saveState === "saved" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                      <span className="text-[var(--success)]">تم الحفظ ✓</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>حفظ التغييرات</span>
                    </>
                  )}
                </button>
              </>
            )}

            {activeProject.isPreset && editedPresets[activeProject.id] && (
              <button
                type="button"
                onClick={handleResetPreset}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3.5 text-[12px] font-bold text-[var(--text-secondary)] transition duration-150 hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>إعادة الضبط</span>
              </button>
            )}

            {!isProfessorOrAdmin && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === "simple" ? "full" : "simple"))
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 text-[12px] font-semibold text-[var(--text-secondary)] transition duration-150 hover:border-[var(--primary)] hover:text-[var(--primary)]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>
                  {viewMode === "simple"
                    ? "معاينة المخططات الأكاديمية (AON / GANTT / RACI)"
                    : "العودة للعرض البسيط"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-4 text-[12px] font-bold text-[var(--text-primary)] transition duration-150 hover:border-[var(--primary)]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>طباعة / تصدير التقرير الكامل PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setNewModalOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-[12px] font-bold text-white transition duration-150 hover:bg-[var(--primary-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>+ مشروع جديد</span>
            </button>

            {profile?.role === "professor" &&
              (professorUnlocked ? (
                <button
                  type="button"
                  onClick={handleLockProfessor}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[24px] border border-[var(--success)]/40 bg-[var(--success-soft)] px-4 text-[12px] font-bold text-[var(--success)]"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>لوحة الأستاذ (مفتوحة)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--background)] px-4 text-[12px] font-bold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
                >
                  <Lock className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>لوحة الأستاذ</span>
                </button>
              ))}
          </div>
        </div>

        {/* Inline Header, Metadata & Team Members Editor */}
        {canEditActive && headerEditMode && (
          <div className="mt-4 space-y-4 rounded-2xl border border-[var(--primary)]/30 bg-[var(--background)] p-4 print:hidden">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
                  عنوان المشروع
                </label>
                <input
                  type="text"
                  value={activeProject.title}
                  onChange={(e) =>
                    updateActiveProject((p) => ({ ...p, title: e.target.value }))
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
                  الوسم / السنة الدراسية / المقياس
                </label>
                <input
                  type="text"
                  value={activeProject.badge}
                  onChange={(e) =>
                    updateActiveProject((p) => ({ ...p, badge: e.target.value }))
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
                  الوصف المختصر
                </label>
                <input
                  type="text"
                  value={activeProject.subtitle}
                  onChange={(e) =>
                    updateActiveProject((p) => ({ ...p, subtitle: e.target.value }))
                  }
                  className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
                  اسم / رقم الفوج
                </label>
                <input
                  type="text"
                  value={activeProject.group_label ?? ""}
                  onChange={(e) =>
                    updateActiveProject((p) => ({
                      ...p,
                      group_label: e.target.value,
                    }))
                  }
                  placeholder="مثال: الفوج 02 - L2DD"
                  className="h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                />
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-bold text-[var(--text-primary)]">
                  أعضاء الفريق والأدوار (ينعكس مباشرة في RACI و WBS)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateActiveProject((p) => ({
                      ...p,
                      roles: [
                        ...p.roles,
                        {
                          code: `M${p.roles.length + 1}`,
                          label: "عضو",
                          memberName: `عضو ${p.roles.length + 1}`,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]"
                >
                  <Plus className="h-3 w-3" />
                  <span>إضافة عضو</span>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activeProject.roles.map((role, rIdx) => (
                  <div
                    key={rIdx}
                    className="flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
                  >
                    <input
                      type="text"
                      value={role.code}
                      onChange={(e) =>
                        updateActiveProject((p) => ({
                          ...p,
                          roles: p.roles.map((r, i) =>
                            i === rIdx
                              ? { ...r, code: e.target.value.toUpperCase().slice(0, 6) }
                              : r
                          ),
                        }))
                      }
                      placeholder="الرمز"
                      className="h-8 w-16 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-center font-mono text-[11px] font-bold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                    />
                    <input
                      type="text"
                      value={role.memberName}
                      onChange={(e) =>
                        updateActiveProject((p) => ({
                          ...p,
                          roles: p.roles.map((r, i) =>
                            i === rIdx ? { ...r, memberName: e.target.value } : r
                          ),
                        }))
                      }
                      placeholder="اسم العضو"
                      className="h-8 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 text-[12px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                    />
                    {activeProject.roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveProject((p) => ({
                            ...p,
                            roles: p.roles.filter((_, i) => i !== rIdx),
                          }))
                        }
                        className="rounded-lg p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                        aria-label="حذف العضو"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* One-Click Live Links Bar */}
        {(activeDossier.links.demoUrl ||
          activeDossier.links.repoUrl ||
          activeDossier.links.videoUrl) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
            {activeDossier.links.demoUrl && (
              <a
                href={activeDossier.links.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--primary)] transition duration-150 hover:border-[var(--primary)]"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>فتح المشروع ↗</span>
              </a>
            )}
            {activeDossier.links.repoUrl && (
              <a
                href={activeDossier.links.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--text-primary)] transition duration-150 hover:border-[var(--primary)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>GitHub ↗</span>
              </a>
            )}
            {activeDossier.links.videoUrl && (
              <a
                href={activeDossier.links.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--text-primary)] transition duration-150 hover:border-[var(--primary)]"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>العرض التقديمي ↗</span>
              </a>
            )}
          </div>
        )}

        {/* Clean Grouped Project Selector */}
        <div className="mt-5 space-y-2.5 border-t border-[var(--border)] pt-4 print:hidden">
          {myProjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-bold text-[var(--text-secondary)]">
                مشاريعي:
              </span>
              {myProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-[12px] font-semibold transition duration-150 ${
                    proj.id === activeProject.id
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                  }`}
                >
                  <span>{proj.title}</span>
                  <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
                    {proj.is_approved_for_peers ? "معتمد" : "خاص"}
                  </span>
                </button>
              ))}
            </div>
          )}

          {approvedPeerProjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-bold text-[var(--text-secondary)]">
                مشاريع معتمدة من الأستاذ:
              </span>
              {approvedPeerProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-[12px] font-semibold transition duration-150 ${
                    proj.id === activeProject.id
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                  }`}
                >
                  <span>{proj.title}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-bold text-[var(--text-secondary)]">
              أمثلة مرجعية:
            </span>
            {visiblePresets.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedId(proj.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-[12px] font-semibold transition duration-150 ${
                  proj.id === activeProject.id
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                }`}
              >
                <span>{proj.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Admin (immediate) or Professor (PIN-unlocked) Dashboard */}
      {(isAdmin || (profile?.role === "professor" && professorUnlocked)) && (
        <div className="print:hidden">
          <ProfessorDashboardPanel
            studentProjects={studentProjects}
            globalPeerSharingEnabled={globalPeerSharingEnabled}
            isAdmin={isAdmin}
            professorUnlocked={effectiveProfUnlocked}
            storageMode={storageMode}
            onToggleGlobal={handleToggleGlobal}
            onToggleApproval={handleToggleApproval}
            onSelectProject={(id) => setSelectedId(id)}
            onDeleteProject={handleDeleteProject}
            onLock={handleLockProfessor}
          />
        </div>
      )}

      {/* Professor & Admin Segmented Dual Presentation Mode Switcher */}
      {isProfessorOrAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--card-shadow)] print:hidden">
          <div className="grid w-full grid-cols-1 gap-1.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setViewMode("simple")}
              className={`rounded-[14px] px-4 py-2.5 text-[13px] font-bold transition ${
                viewMode === "simple"
                  ? "bg-[var(--primary)] text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--text-primary)]"
              }`}
            >
              عرض بسيط (ملخص الفكرة)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("full")}
              className={`rounded-[14px] px-4 py-2.5 text-[13px] font-bold transition ${
                viewMode === "full"
                  ? "bg-[var(--primary)] text-white shadow-sm"
                  : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--text-primary)]"
              }`}
            >
              عرض أكاديمي كامل (AON • GANTT • RACI • WBS)
            </button>
          </div>
        </div>
      )}

      {viewMode === "simple" ? (
        <SimpleProjectView
          project={activeProject}
          schedule={schedule}
          dossier={activeDossier}
          canEdit={canEditActive}
          onUpdateProject={updateActiveProject}
          onTaskFieldChange={handleTaskFieldChange}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onDossierChange={handleDossierChange}
        />
      ) : (
        <div className="space-y-6 print:hidden">
          {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)]">
          <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
            إجمالي المهام
          </div>
          <div className="tabular-nums mt-1 text-[22px] font-bold text-[var(--text-primary)]">
            {activeProject.tasks.length}
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)]">
          <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
            المدة الإجمالية (t_e)
          </div>
          <div className="tabular-nums mt-1 text-[22px] font-bold text-[var(--warning)]">
            {schedule.ok ? `${schedule.projectDuration} يوم` : "—"}
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)]">
          <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
            المستويات الطوبولوجية
          </div>
          <div className="tabular-nums mt-1 text-[22px] font-bold text-[var(--text-primary)]">
            {schedule.ok ? `L0 → L${schedule.maxLevel + 1}` : "—"}
          </div>
        </div>
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)]">
          <div className="text-[12px] font-semibold text-[var(--text-secondary)]">
            المسار الحرج (Critical Path)
          </div>
          <div
            dir="ltr"
            className="tabular-nums mt-1 truncate text-right font-mono text-[15px] font-bold text-[var(--danger)]"
          >
            {schedule.ok ? schedule.criticalPath.join(" → ") : "خطأ اعتماد"}
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {[
          { id: "aon", label: "شبكة AON & PERT", icon: GitBranch },
          { id: "gantt", label: "مخطط GANTT", icon: CalendarRange },
          { id: "raci", label: "مصفوفة RACI", icon: Users },
          { id: "wbs", label: "النطاق و WBS", icon: Layers },
          { id: "dossier", label: "التقرير والملفات", icon: BookOpenCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as StudioTab)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[13px] font-bold transition duration-150 ${
                active
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div className="print:hidden">
        {activeTab === "aon" && <AonNetworkDiagram schedule={schedule} />}
        {activeTab === "gantt" && <GanttChartView schedule={schedule} />}
        {activeTab === "raci" && (
          <RaciMatrixView
            tasks={activeProject.tasks}
            roles={activeProject.roles}
            raci={activeProject.raci}
            onChangeCell={handleRaciChange}
          />
        )}
        {activeTab === "wbs" && (
          <ScopeWbsView
            scope={activeProject.scope}
            wbs={activeProject.wbs}
            roles={activeProject.roles}
            canEdit={canEditActive}
            onChangeScope={(scope) => updateActiveProject((p) => ({ ...p, scope }))}
            onChangeWbs={(wbs) => updateActiveProject((p) => ({ ...p, wbs }))}
          />
        )}
        {activeTab === "dossier" && (
          <DossierMediaView
            dossier={activeDossier}
            onChange={handleDossierChange}
            canEdit={canEditActive}
          />
        )}
      </div>

      {/* Live Editable Task & PERT Table */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[var(--primary)]" />
            <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
              جدول المهام والحسابات التلقائية (1-Based Indexing)
            </h2>
          </div>
          {canEditActive && (
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--primary)] print:hidden"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة مهمة</span>
            </button>
          )}
        </div>

        <div className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)]">
          <table className="w-full min-w-[820px] border-collapse text-right text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)]">
                <th className="px-3 py-3 font-bold">ID</th>
                <th className="px-3 py-3 font-bold">اسم المهمة</th>
                <th className="px-3 py-3 text-center font-bold">الأيام (D)</th>
                <th className="px-3 py-3 text-center font-bold">السوابق (Pred)</th>
                <th className="px-3 py-3 text-center font-bold">اللواحق (Succ)</th>
                <th className="px-3 py-3 text-center font-bold">Level</th>
                <th className="px-3 py-3 text-center font-bold">ES</th>
                <th className="px-3 py-3 text-center font-bold">EF</th>
                <th className="px-3 py-3 text-center font-bold">LS</th>
                <th className="px-3 py-3 text-center font-bold">LF</th>
                <th className="px-3 py-3 text-center font-bold">Slack</th>
                {canEditActive && (
                  <th className="px-3 py-3 text-center font-bold print:hidden">حذف</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {activeProject.tasks.map((task, idx) => {
                const computed = scheduledById.get(task.id.trim().toUpperCase());
                const isCrit = computed?.isCritical ?? false;
                return (
                  <tr
                    key={`${idx}-${task.id}`}
                    className={
                      isCrit
                        ? "bg-[var(--danger-soft)]/50"
                        : "hover:bg-[var(--primary-light)]/30"
                    }
                  >
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        disabled={!canEditActive}
                        value={task.id}
                        onChange={(e) =>
                          handleTaskFieldChange(idx, "id", e.target.value)
                        }
                        dir="ltr"
                        className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center font-mono font-bold text-[var(--text-primary)] disabled:opacity-75"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        disabled={!canEditActive}
                        value={task.name}
                        onChange={(e) =>
                          handleTaskFieldChange(idx, "name", e.target.value)
                        }
                        className="w-full min-w-[160px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text-primary)] disabled:opacity-75"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <input
                        type="number"
                        min={1}
                        disabled={!canEditActive}
                        value={task.duration}
                        onChange={(e) =>
                          handleTaskFieldChange(idx, "duration", e.target.value)
                        }
                        dir="ltr"
                        className="tabular-nums w-14 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center font-mono text-[var(--text-primary)] disabled:opacity-75"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <PredecessorsInput
                        disabled={!canEditActive}
                        value={task.predecessors}
                        onChangeRaw={(raw) =>
                          handleTaskFieldChange(idx, "predecessors", raw)
                        }
                        placeholder="-"
                        className="w-24 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center font-mono text-[var(--text-secondary)] disabled:opacity-75"
                      />
                    </td>
                    <td
                      dir="ltr"
                      className="px-3 py-2 text-center font-mono text-[var(--text-secondary)]"
                    >
                      {computed?.successors.length
                        ? computed.successors.join(", ")
                        : "—"}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-center font-mono text-[var(--text-secondary)]">
                      {computed ? `L${computed.level}` : "—"}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-center font-mono font-bold text-[var(--text-primary)]">
                      {computed ? computed.es : "—"}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-center font-mono font-bold text-[var(--text-primary)]">
                      {computed ? computed.ef : "—"}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-center font-mono text-[var(--text-secondary)]">
                      {computed ? computed.ls : "—"}
                    </td>
                    <td className="tabular-nums px-3 py-2 text-center font-mono text-[var(--text-secondary)]">
                      {computed ? computed.lf : "—"}
                    </td>
                    <td
                      className={`tabular-nums px-3 py-2 text-center font-mono font-bold ${
                        isCrit ? "text-[var(--danger)]" : "text-[var(--success)]"
                      }`}
                    >
                      {computed ? computed.slack : "—"}
                    </td>
                    {canEditActive && (
                      <td className="px-3 py-2 text-center print:hidden">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(idx)}
                          aria-label="حذف المهمة"
                          className="text-[var(--text-secondary)] transition-colors hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
        </div>
      )}

      {/* Printable Full Dossier (available in both Simple & Full view) */}
      <div className="hidden space-y-4 print:block">
        {/* Formal Print-Only Academic Header */}
        <header className="print-section rounded-xl border border-slate-300 bg-white p-4 text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 text-[11px] font-bold text-slate-600">
            <span>جامعة عمار ثليجي — الأغواط | قسم الإعلام الآلي (L2DD)</span>
            <span className="tabular-nums">
              تاريخ التقرير: {new Date().toLocaleDateString("fr-DZ")}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-[19px] font-bold text-slate-900">
                {activeProject.title}
              </h1>
              {activeProject.subtitle && (
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {activeProject.subtitle}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="rounded-md border border-slate-300 px-2.5 py-1">
                {activeProject.group_label || activeProject.badge}
              </span>
              <span className="tabular-nums rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-amber-800">
                المدة الإجمالية (t_e):{" "}
                {schedule.ok ? `${schedule.projectDuration} يوم` : "—"}
              </span>
              <span
                dir="ltr"
                className="tabular-nums rounded-md border border-red-300 bg-red-50 px-2.5 py-1 font-mono text-red-700"
              >
                CP: {schedule.ok ? schedule.criticalPath.join(" → ") : "—"}
              </span>
            </div>
          </div>
          {activeProject.roles.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 text-[10px]">
              <span className="font-bold text-slate-700">فريق العمل:</span>
              {activeProject.roles.map((r, i) => (
                <span
                  key={`${r.code}-${i}`}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-semibold"
                >
                  {r.memberName} ({r.code})
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Read-Only Tasks & PERT Calculations Table (100% A4 Fit) */}
        <section className="print-section rounded-xl border border-slate-300 bg-white p-3">
          <h2 className="mb-2 text-[13px] font-bold text-slate-900">
            جدول المهام والحسابات التلقائية (1-Based Indexing)
          </h2>
          <table className="w-full table-fixed border-collapse text-right text-[9px]">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-100 text-slate-900">
                <th className="w-[6%] px-1.5 py-1 font-bold">ID</th>
                <th className="w-[26%] px-1.5 py-1 font-bold">اسم المهمة</th>
                <th className="w-[6%] px-1 py-1 text-center font-bold">D</th>
                <th className="w-[10%] px-1 py-1 text-center font-bold">Pred</th>
                <th className="w-[10%] px-1 py-1 text-center font-bold">Succ</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">Level</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">ES</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">EF</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">LS</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">LF</th>
                <th className="w-[7%] px-1 py-1 text-center font-bold">Slack</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {activeProject.tasks.map((task, idx) => {
                const computed = scheduledById.get(task.id.trim().toUpperCase());
                const isCrit = computed?.isCritical ?? false;
                return (
                  <tr
                    key={`print-${idx}-${task.id}`}
                    className={isCrit ? "bg-red-50/70" : ""}
                  >
                    <td className="px-1.5 py-1 font-mono font-bold text-slate-900">
                      {task.id}
                    </td>
                    <td className="px-1.5 py-1 font-semibold text-slate-800 break-words">
                      {task.name}
                    </td>
                    <td className="tabular-nums px-1 py-1 text-center font-mono">
                      {task.duration}
                    </td>
                    <td dir="ltr" className="px-1 py-1 text-center font-mono">
                      {task.predecessors.length > 0
                        ? task.predecessors.join(", ")
                        : "-"}
                    </td>
                    <td dir="ltr" className="px-1 py-1 text-center font-mono">
                      {computed && computed.successors.length > 0
                        ? computed.successors.join(", ")
                        : "—"}
                    </td>
                    <td dir="ltr" className="px-1 py-1 text-center font-mono">
                      {computed ? `L${computed.level}` : "—"}
                    </td>
                    <td className="tabular-nums px-1 py-1 text-center font-mono">
                      {computed ? computed.es : "—"}
                    </td>
                    <td className="tabular-nums px-1 py-1 text-center font-mono font-bold">
                      {computed ? computed.ef : "—"}
                    </td>
                    <td className="tabular-nums px-1 py-1 text-center font-mono">
                      {computed ? computed.ls : "—"}
                    </td>
                    <td className="tabular-nums px-1 py-1 text-center font-mono">
                      {computed ? computed.lf : "—"}
                    </td>
                    <td
                      className={`tabular-nums px-1 py-1 text-center font-mono font-bold ${
                        isCrit ? "text-red-700" : "text-emerald-700"
                      }`}
                    >
                      {computed ? computed.slack : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <ScopeWbsView
          scope={activeProject.scope}
          wbs={activeProject.wbs}
          roles={activeProject.roles}
        />
        <AonNetworkDiagram schedule={schedule} />
        <GanttChartView schedule={schedule} />
        <RaciMatrixView
          tasks={activeProject.tasks}
          roles={activeProject.roles}
          raci={activeProject.raci}
          onChangeCell={handleRaciChange}
        />

        {/* Report Markdown, Links & Photos */}
        {(activeDossier.reportMarkdown.trim().length > 0 ||
          activeDossier.links.demoUrl ||
          activeDossier.links.repoUrl ||
          activeDossier.links.videoUrl ||
          activeDossier.pdfUrl ||
          (activeDossier.photos?.length ?? 0) > 0) && (
          <section className="print-section space-y-3 rounded-xl border border-slate-300 bg-white p-4">
            <h2 className="text-[14px] font-bold text-slate-900">
              التقرير الأكاديمي والملفات المرفقة
            </h2>

            {activeDossier.reportMarkdown.trim().length > 0 && (
              <pre className="whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-800">
                {activeDossier.reportMarkdown}
              </pre>
            )}

            {(activeDossier.links.demoUrl ||
              activeDossier.links.repoUrl ||
              activeDossier.links.videoUrl ||
              activeDossier.pdfUrl) && (
              <div className="space-y-1 border-t border-slate-200 pt-2 text-[10px] text-slate-700">
                {activeDossier.links.demoUrl && (
                  <div>
                    <strong>رابط المشروع:</strong>{" "}
                    <span dir="ltr" className="font-mono">
                      {activeDossier.links.demoUrl}
                    </span>
                  </div>
                )}
                {activeDossier.links.repoUrl && (
                  <div>
                    <strong>GitHub:</strong>{" "}
                    <span dir="ltr" className="font-mono">
                      {activeDossier.links.repoUrl}
                    </span>
                  </div>
                )}
                {activeDossier.links.videoUrl && (
                  <div>
                    <strong>العرض التقديمي:</strong>{" "}
                    <span dir="ltr" className="font-mono">
                      {activeDossier.links.videoUrl}
                    </span>
                  </div>
                )}
                {activeDossier.pdfUrl && (
                  <div>
                    <strong>ملف PDF:</strong>{" "}
                    <span dir="ltr" className="font-mono">
                      {activeDossier.pdfUrl}
                    </span>
                  </div>
                )}
              </div>
            )}

            {(activeDossier.photos?.length ?? 0) > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-2">
                {activeDossier.photos?.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-lg border border-slate-200"
                  >
                    <img
                      src={photo.url}
                      alt={photo.caption || activeProject.title}
                      className="h-28 w-full object-cover"
                    />
                    {photo.caption && (
                      <figcaption className="px-2 py-1 text-[9px] text-slate-600">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <NewStudioProjectModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateProject}
        ownerId={sessionOwnerId || "anonymous"}
        defaultGroupLabel={
          profile?.group_number ? `فوج ${profile.group_number}` : "فوج 1"
        }
      />

      {isProfessorOrAdmin && (
        <ProfessorPinModal
          open={pinModalOpen}
          onClose={() => setPinModalOpen(false)}
          onUnlocked={() => {
            setProfessorUnlocked(true);
            fetchStudioData();
          }}
        />
      )}
    </div>
  );
}
