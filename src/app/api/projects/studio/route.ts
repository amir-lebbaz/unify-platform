import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isProfessorSessionValid } from "@/lib/studioAuthCookie";
import { STUDIO_PRESETS } from "@/data/studioPresets";
import type { StudioProject } from "@/lib/projectScheduler";

const UNEXUS_TEAM_SEED: StudioProject = {
  ...STUDIO_PRESETS[0],
  id: "proj-unexus-team",
  isPreset: false,
  owner_id: "unexus-team",
  is_approved_for_peers: false,
};

interface StudioStore {
  globalPeerSharingEnabled: boolean;
  projects: StudioProject[];
}

const STORE_PATH = path.join(os.tmpdir(), "unexus_studio_store_v1.json");

const cleanEnv = (val?: string) =>
  (val ?? "").replace(/^\uFEFF/, "").replace(/[^\x20-\x7E]/g, "").trim();

function getSupabaseServerClient(req: Request): SupabaseClient | null {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!url) return null;

  if (serviceKey) {
    return createClient(url, serviceKey, { auth: { persistSession: false } });
  }
  if (!anonKey) return null;

  const authHeader = req.headers.get("authorization") ?? "";
  return createClient(url, anonKey, {
    auth: { persistSession: false },
    ...(authHeader.startsWith("Bearer ")
      ? { global: { headers: { Authorization: authHeader } } }
      : {}),
  });
}

async function getAuthenticatedUser(req: Request): Promise<{
  userId: string | null;
  role: "admin" | "professor" | "student" | null;
}> {
  const url = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!url || !anonKey) return { userId: null, role: null };

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!token) return { userId: null, role: null };

  try {
    const authClient = createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const {
      data: { user },
    } = await authClient.auth.getUser(token);
    if (!user) return { userId: null, role: null };

    const { data: profile } = await authClient
      .from("unify_profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (
      profile?.role === "admin" ||
      profile?.role === "professor" ||
      profile?.role === "student"
    ) {
      return { userId: user.id, role: profile.role };
    }
    return { userId: user.id, role: "student" };
  } catch (err) {
    console.error("[studio/getAuthenticatedUser]", err);
    return { userId: null, role: null };
  }
}

function readFallbackStore(): StudioStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(STORE_PATH, "utf8")
      ) as StudioStore;
      if (parsed && Array.isArray(parsed.projects)) {
        return {
          globalPeerSharingEnabled: Boolean(parsed.globalPeerSharingEnabled),
          projects: parsed.projects,
        };
      }
    }
  } catch {}
  return { globalPeerSharingEnabled: false, projects: [UNEXUS_TEAM_SEED] };
}

function writeFallbackStore(store: StudioStore): void {
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch {}
}

async function getGlobalPeerSharing(sb: SupabaseClient | null): Promise<boolean> {
  if (sb) {
    try {
      const { data, error } = await sb
        .from("site_settings")
        .select("value")
        .eq("key", "global_peer_sharing")
        .maybeSingle();
      if (error) {
        console.error("[studio/getGlobalPeerSharing]", error.message);
      } else if (data?.value && typeof data.value === "object") {
        return Boolean((data.value as { enabled?: boolean }).enabled);
      }
    } catch (err) {
      console.error("[studio/getGlobalPeerSharing]", err);
    }
  }
  return readFallbackStore().globalPeerSharingEnabled;
}

async function setGlobalPeerSharing(
  sb: SupabaseClient | null,
  enabled: boolean
): Promise<"supabase" | "fallback"> {
  const store = readFallbackStore();
  store.globalPeerSharingEnabled = enabled;
  writeFallbackStore(store);

  if (sb) {
    try {
      const { error } = await sb.from("site_settings").upsert(
        {
          key: "global_peer_sharing",
          value: { enabled },
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
      if (!error) return "supabase";
      console.error("[studio/setGlobalPeerSharing]", error.message);
    } catch (err) {
      console.error("[studio/setGlobalPeerSharing]", err);
    }
  }
  return "fallback";
}

function filterVisibleProjects(
  projects: StudioProject[],
  isPrivileged: boolean,
  ownerId: string,
  globalPeerSharingEnabled: boolean
): StudioProject[] {
  if (isPrivileged) return projects;
  return projects.filter(
    (p) =>
      (ownerId.length > 0 && p.owner_id === ownerId) ||
      (globalPeerSharingEnabled && p.is_approved_for_peers === true)
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const sb = getSupabaseServerClient(req);
  const [isProfCookie, auth, globalPeerSharingEnabled] = await Promise.all([
    isProfessorSessionValid(),
    getAuthenticatedUser(req),
    getGlobalPeerSharing(sb),
  ]);
  const ownerId = auth.userId || url.searchParams.get("ownerId")?.trim() || "";
  const isAdmin = auth.role === "admin";
  const isProfessorRole = auth.role === "professor";
  const effectiveProfUnlocked = isAdmin || (isProfCookie && isProfessorRole);
  const isPrivileged = effectiveProfUnlocked;

  if (sb) {
    try {
      let query = sb
        .from("studio_projects")
        .select("id, owner_id, is_approved_for_peers, payload");

      if (!isPrivileged) {
        if (globalPeerSharingEnabled && ownerId) {
          query = query.or(
            `owner_id.eq.${ownerId},is_approved_for_peers.eq.true`
          );
        } else if (globalPeerSharingEnabled) {
          query = query.eq("is_approved_for_peers", true);
        } else if (ownerId) {
          query = query.eq("owner_id", ownerId);
        } else {
          return NextResponse.json({
            professorUnlocked: false,
            isAdmin: false,
            globalPeerSharingEnabled,
            storageMode: "supabase",
            projects: [],
          });
        }
      }

      const { data, error } = await query;
      if (error) {
        console.error("[studio/GET] Supabase query error:", error.message, error);
      } else if (Array.isArray(data)) {
        const projects = data
          .map((row): StudioProject | null => {
            const p = row.payload as StudioProject | null;
            if (!p || !p.id) return null;
            return {
              ...p,
              id: String(row.id ?? p.id),
              owner_id: String(row.owner_id ?? p.owner_id ?? ""),
              is_approved_for_peers: Boolean(
                row.is_approved_for_peers ?? p.is_approved_for_peers
              ),
            };
          })
          .filter((p): p is StudioProject => Boolean(p))
          .sort((a, b) =>
            String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
          );

        if (
          isPrivileged &&
          !projects.some((p) => p.id === UNEXUS_TEAM_SEED.id)
        ) {
          try {
            const { error: seedErr } = await sb.from("studio_projects").upsert(
              {
                id: UNEXUS_TEAM_SEED.id,
                owner_id: UNEXUS_TEAM_SEED.owner_id,
                is_approved_for_peers: false,
                payload: UNEXUS_TEAM_SEED,
              },
              { onConflict: "id" }
            );
            if (seedErr) {
              console.error("[studio/GET:seed]", seedErr.message);
            } else {
              projects.unshift(UNEXUS_TEAM_SEED);
            }
          } catch {}
        }

        const visible = filterVisibleProjects(
          projects,
          isPrivileged,
          ownerId,
          globalPeerSharingEnabled
        );
        return NextResponse.json({
          professorUnlocked: effectiveProfUnlocked,
          isAdmin,
          globalPeerSharingEnabled,
          storageMode: "supabase",
          projects: visible,
        });
      }
    } catch (err) {
      console.error("[studio/GET]", err);
    }
  }

  const store = readFallbackStore();
  return NextResponse.json({
    professorUnlocked: effectiveProfUnlocked,
    isAdmin,
    globalPeerSharingEnabled: store.globalPeerSharingEnabled,
    storageMode: "fallback",
    projects: filterVisibleProjects(
      store.projects,
      isPrivileged,
      ownerId,
      store.globalPeerSharingEnabled
    ),
  });
}

export async function POST(req: Request) {
  let body: { project?: StudioProject; ownerId?: string } = {};
  try {
    body = (await req.json()) as { project?: StudioProject; ownerId?: string };
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  if (!body.project || !body.project.id || !body.project.title) {
    return NextResponse.json({ error: "بيانات المشروع ناقصة." }, { status: 400 });
  }

  const auth = await getAuthenticatedUser(req);
  if (!auth.userId) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول لإنشاء مشروع" },
      { status: 401 }
    );
  }
  const newProj: StudioProject = {
    ...body.project,
    owner_id: auth.userId,
    is_approved_for_peers: false, // Always Private by default
    isPreset: false,
  };

  const store = readFallbackStore();
  store.projects = [
    ...store.projects.filter((p) => p.id !== newProj.id),
    newProj,
  ];
  writeFallbackStore(store);

  let storageMode: "supabase" | "fallback" = "fallback";
  const sb = getSupabaseServerClient(req);
  if (sb) {
    try {
      const { error } = await sb.from("studio_projects").upsert(
        {
          id: newProj.id,
          owner_id: newProj.owner_id,
          is_approved_for_peers: false,
          payload: newProj,
        },
        { onConflict: "id" }
      );
      if (error) {
        console.error("[studio/POST]", error.message);
      } else {
        storageMode = "supabase";
      }
    } catch (err) {
      console.error("[studio/POST]", err);
    }
  }

  return NextResponse.json({ project: newProj, storageMode });
}

async function handleProjectUpdate(
  req: Request,
  project: StudioProject,
  verifiedUserId: string | null,
  isPrivileged: boolean
) {
  const sb = getSupabaseServerClient(req);
  let dbRow: {
    id: string;
    owner_id: string;
    is_approved_for_peers: boolean;
  } | null = null;

  if (sb) {
    try {
      const { data, error } = await sb
        .from("studio_projects")
        .select("id, owner_id, is_approved_for_peers")
        .eq("id", project.id)
        .maybeSingle();
      if (error) {
        console.error("[studio/update:select]", error.message);
      } else if (data?.id) {
        dbRow = {
          id: String(data.id),
          owner_id: String(data.owner_id ?? ""),
          is_approved_for_peers: Boolean(data.is_approved_for_peers),
        };
      }
    } catch (err) {
      console.error("[studio/update:select]", err);
    }
  }

  const store = readFallbackStore();

  if (dbRow) {
    const isOwner = Boolean(verifiedUserId) && dbRow.owner_id === verifiedUserId;
    if (!isPrivileged && !isOwner) {
      return NextResponse.json(
        { error: "غير مصرح لك بتعديل مشروع غيرك" },
        { status: 403 }
      );
    }

    const updatedProj: StudioProject = {
      ...project,
      owner_id: dbRow.owner_id,
      is_approved_for_peers: dbRow.is_approved_for_peers,
      isPreset: false,
    };

    store.projects = [
      ...store.projects.filter((p) => p.id !== updatedProj.id),
      updatedProj,
    ];
    writeFallbackStore(store);

    let storageMode: "supabase" | "fallback" = "fallback";
    if (sb) {
      try {
        const { error } = await sb
          .from("studio_projects")
          .update({ payload: updatedProj })
          .eq("id", dbRow.id);
        if (error) {
          console.error("[studio/update:patch]", error.message);
        } else {
          storageMode = "supabase";
        }
      } catch (err) {
        console.error("[studio/update:patch]", err);
      }
    }

    return NextResponse.json({ ok: true, project: updatedProj, storageMode });
  }

  // Row does NOT exist in Supabase yet (e.g. legacy localStorage project from fallback mode)
  if (!verifiedUserId) {
    return NextResponse.json(
      { error: "يجب تسجيل الدخول لحفظ المشروع" },
      { status: 401 }
    );
  }

  const newProj: StudioProject = {
    ...project,
    owner_id: verifiedUserId,
    is_approved_for_peers: false,
    isPreset: false,
  };

  store.projects = [
    ...store.projects.filter((p) => p.id !== newProj.id),
    newProj,
  ];
  writeFallbackStore(store);

  let storageMode: "supabase" | "fallback" = "fallback";
  if (sb) {
    try {
      const { error } = await sb.from("studio_projects").upsert(
        {
          id: newProj.id,
          owner_id: newProj.owner_id,
          is_approved_for_peers: false,
          payload: newProj,
        },
        { onConflict: "id" }
      );
      if (error) {
        console.error("[studio/update:upsert-missing]", error.message);
      } else {
        storageMode = "supabase";
      }
    } catch (err) {
      console.error("[studio/update:upsert-missing]", err);
    }
  }

  return NextResponse.json({ ok: true, project: newProj, storageMode });
}

export async function PUT(req: Request) {
  let body: { project?: StudioProject; ownerId?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }
  if (!body.project?.id) {
    return NextResponse.json({ error: "بيانات المشروع ناقصة." }, { status: 400 });
  }
  const [isProfCookie, auth] = await Promise.all([
    isProfessorSessionValid(),
    getAuthenticatedUser(req),
  ]);
  const isPrivileged =
    auth.role === "admin" || (isProfCookie && auth.role === "professor");
  return handleProjectUpdate(req, body.project, auth.userId, isPrivileged);
}

export async function PATCH(req: Request) {
  let body: {
    action?: "toggle_approval" | "toggle_global" | "update_project";
    projectId?: string;
    approved?: boolean;
    globalEnabled?: boolean;
    project?: StudioProject;
    ownerId?: string;
  } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const [isProfCookie, auth] = await Promise.all([
    isProfessorSessionValid(),
    getAuthenticatedUser(req),
  ]);
  const isPrivileged =
    auth.role === "admin" || (isProfCookie && auth.role === "professor");
  const sb = getSupabaseServerClient(req);

  if (body.action === "toggle_global") {
    if (!isPrivileged) {
      return NextResponse.json({ error: "يتطلب صلاحية الأستاذ أو الإدارة." }, { status: 401 });
    }
    const enabled = Boolean(body.globalEnabled);
    const storageMode = await setGlobalPeerSharing(sb, enabled);
    return NextResponse.json({ globalPeerSharingEnabled: enabled, storageMode });
  }

  if (body.action === "toggle_approval") {
    if (!isPrivileged) {
      return NextResponse.json({ error: "يتطلب صلاحية الأستاذ أو الإدارة." }, { status: 401 });
    }
    const approved = Boolean(body.approved);
    const store = readFallbackStore();
    store.projects = store.projects.map((p) =>
      p.id === body.projectId ? { ...p, is_approved_for_peers: approved } : p
    );
    writeFallbackStore(store);

    let storageMode: "supabase" | "fallback" = "fallback";
    if (sb && body.projectId) {
      try {
        const { data } = await sb
          .from("studio_projects")
          .select("payload")
          .eq("id", body.projectId)
          .maybeSingle();
        const nextPayload = data?.payload
          ? { ...(data.payload as StudioProject), is_approved_for_peers: approved }
          : undefined;
        const { error } = await sb
          .from("studio_projects")
          .update({
            is_approved_for_peers: approved,
            ...(nextPayload ? { payload: nextPayload } : {}),
          })
          .eq("id", body.projectId);
        if (error) {
          console.error("[studio/toggle_approval]", error.message);
        } else {
          storageMode = "supabase";
        }
      } catch (err) {
        console.error("[studio/toggle_approval]", err);
      }
    }

    return NextResponse.json({ ok: true, storageMode });
  }

  if (body.action === "update_project" && body.project) {
    return handleProjectUpdate(req, body.project, auth.userId, isPrivileged);
  }

  return NextResponse.json({ error: "عملية غير معروفة." }, { status: 400 });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  let projectId = url.searchParams.get("projectId")?.trim() || "";
  let ownerId = url.searchParams.get("ownerId")?.trim() || "";

  if (!projectId) {
    try {
      const body = (await req.json()) as {
        projectId?: string;
        ownerId?: string;
      };
      projectId = body.projectId?.trim() || "";
      ownerId = body.ownerId?.trim() || ownerId;
    } catch {}
  }

  if (!projectId) {
    return NextResponse.json({ error: "معرف المشروع مطلوب." }, { status: 400 });
  }

  const [isProfCookie, auth] = await Promise.all([
    isProfessorSessionValid(),
    getAuthenticatedUser(req),
  ]);
  const isPrivileged =
    auth.role === "admin" || (isProfCookie && auth.role === "professor");
  const sb = getSupabaseServerClient(req);
  let existingOwner = "";

  if (sb) {
    try {
      const { data, error } = await sb
        .from("studio_projects")
        .select("owner_id")
        .eq("id", projectId)
        .maybeSingle();
      if (error) {
        console.error("[studio/DELETE:select]", error.message);
      } else if (data?.owner_id) {
        existingOwner = String(data.owner_id);
      }
    } catch (err) {
      console.error("[studio/DELETE:select]", err);
    }
  }

  const store = readFallbackStore();
  if (!existingOwner) {
    const found = store.projects.find((p) => p.id === projectId);
    if (found) existingOwner = found.owner_id ?? "";
  }

  if (!existingOwner) {
    return NextResponse.json({ error: "المشروع غير موجود." }, { status: 404 });
  }

  const isOwner = Boolean(auth.userId) && existingOwner === auth.userId;
  if (!isPrivileged && !isOwner) {
    return NextResponse.json(
      { error: "غير مصرح لك بتعديل مشروع غيرك" },
      { status: 403 }
    );
  }

  store.projects = store.projects.filter((p) => p.id !== projectId);
  writeFallbackStore(store);

  let storageMode: "supabase" | "fallback" = "fallback";
  if (sb) {
    try {
      const { error } = await sb
        .from("studio_projects")
        .delete()
        .eq("id", projectId);
      if (error) {
        console.error("[studio/DELETE]", error.message);
      } else {
        storageMode = "supabase";
      }
    } catch (err) {
      console.error("[studio/DELETE]", err);
    }
  }

  return NextResponse.json({ ok: true, storageMode });
}
