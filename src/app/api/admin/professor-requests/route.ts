import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const cleanEnv = (val?: string) =>
  (val ?? "").replace(/^\uFEFF/, "").replace(/[^\x20-\x7E]/g, "").trim();

async function authenticateAdmin(req: Request) {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!supabaseUrl || !anonKey) {
    return {
      error: NextResponse.json(
        { error: "إعدادات Supabase غير مكتملة." },
        { status: 500 }
      ),
    };
  }

  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    return {
      error: NextResponse.json({ error: "غير مصرح." }, { status: 401 }),
    };
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const {
    data: { user },
  } = await authClient.auth.getUser(token);

  if (!user) {
    return {
      error: NextResponse.json({ error: "جلسة غير صالحة." }, { status: 401 }),
    };
  }

  const { data: profile } = await authClient
    .from("unify_profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "ممنوع: هذه الصلاحية للإدارة فقط." },
        { status: 403 }
      ),
    };
  }

  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const dbClient = serviceKey
    ? createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
    : authClient;

  return { dbClient };
}

export async function GET(req: Request) {
  const auth = await authenticateAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  const { data, error } = await auth.dbClient
    .from("unify_profiles")
    .select("id, email, full_name, role, professor_request_status, created_at")
    .eq("professor_request_status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message, requests: [] }, { status: 200 });
  }

  return NextResponse.json({ requests: data ?? [] });
}

export async function PATCH(req: Request) {
  const auth = await authenticateAdmin(req);
  if ("error" in auth && auth.error) return auth.error;

  let body: { userId?: string; decision?: "approve" | "reject" } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const userId = body.userId?.trim();
  const decision = body.decision;
  if (!userId || (decision !== "approve" && decision !== "reject")) {
    return NextResponse.json({ error: "بيانات القرار غير صالحة." }, { status: 400 });
  }

  const updates =
    decision === "approve"
      ? { role: "professor", professor_request_status: "approved" }
      : { role: "student", professor_request_status: "rejected" };

  const { error } = await auth.dbClient
    .from("unify_profiles")
    .update(updates)
    .eq("id", userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, ...updates });
}
