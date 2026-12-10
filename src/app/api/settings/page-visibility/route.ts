import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/cleanEnv";
import {
  DEFAULT_PRE_LAUNCH_FLAGS,
  type PageVisibilityFlags,
} from "@/lib/pageVisibility";

const FALLBACK_PATH = path.join(
  os.tmpdir(),
  "unexus_page_visibility_v1.json"
);

function readFallback(): PageVisibilityFlags {
  try {
    if (fs.existsSync(FALLBACK_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(FALLBACK_PATH, "utf8"));
      return { ...DEFAULT_PRE_LAUNCH_FLAGS, ...parsed };
    }
  } catch {}
  return { ...DEFAULT_PRE_LAUNCH_FLAGS };
}

function writeFallback(flags: PageVisibilityFlags): void {
  try {
    fs.writeFileSync(FALLBACK_PATH, JSON.stringify(flags, null, 2), "utf8");
  } catch {}
}

export async function GET() {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (supabaseUrl && anonKey) {
    try {
      const sb = createClient(supabaseUrl, anonKey);
      const { data, error } = await sb
        .from("site_settings")
        .select("value")
        .eq("key", "page_visibility")
        .maybeSingle();

      if (!error && data?.value && typeof data.value === "object") {
        const merged = {
          ...DEFAULT_PRE_LAUNCH_FLAGS,
          ...(data.value as Partial<PageVisibilityFlags>),
        };
        writeFallback(merged);
        return NextResponse.json({ flags: merged });
      }
    } catch {}
  }

  return NextResponse.json({ flags: readFallback() });
}

export async function PATCH(req: Request) {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!supabaseUrl || !anonKey) {
    return NextResponse.json(
      { error: "إعدادات Supabase غير مكتملة." },
      { status: 500 }
    );
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    return NextResponse.json({ error: "غير مصرح." }, { status: 401 });
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const {
    data: { user },
  } = await authClient.auth.getUser(token);

  if (!user) {
    return NextResponse.json({ error: "جلسة غير صالحة." }, { status: 401 });
  }

  const { data: profile } = await authClient
    .from("unify_profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json(
      { error: "ممنوع: هذه الصلاحية للإدارة فقط." },
      { status: 403 }
    );
  }

  let body: { flags?: Partial<PageVisibilityFlags> } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const nextFlags: PageVisibilityFlags = {
    ...DEFAULT_PRE_LAUNCH_FLAGS,
    ...readFallback(),
    ...(body.flags ?? {}),
  };

  writeFallback(nextFlags);

  // Best-effort persist to Supabase site_settings if table exists
  try {
    await authClient
      .from("site_settings")
      .upsert(
        {
          key: "page_visibility",
          value: nextFlags,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
  } catch {}

  return NextResponse.json({ flags: nextFlags });
}
