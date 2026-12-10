import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/cleanEnv";

const MAX_FILE_BYTES = 500 * 1024; // 500 KB
const EXPECTED_PIN = process.env.NEXT_PUBLIC_CAPTURE_PIN ?? "2026";

export async function POST(req: Request) {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);

  if (!supabaseUrl || !anonKey) {
    return NextResponse.json(
      { error: "إعدادات Supabase غير مكتملة على الخادم." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "صيغة الطلب غير صالحة (multipart/form-data مطلوب)." },
      { status: 400 }
    );
  }

  const locationId = String(formData.get("locationId") ?? "").trim();
  const pin = String(formData.get("pin") ?? "").trim();
  const file = formData.get("file");

  if (!locationId || !/^[a-zA-Z0-9-]+$/.test(locationId)) {
    return NextResponse.json(
      { error: "معرف المعلم غير صالح." },
      { status: 400 }
    );
  }

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "يرجى اختيار صورة صالحة." },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "حجم الصورة يتجاوز الحد المسموح (500 KB)." },
      { status: 413 }
    );
  }

  // Server-side authorization: valid PIN OR active professor/admin session
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  let isTeacherSession = false;
  if (bearerToken) {
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${bearerToken}` } },
    });
    const {
      data: { user },
    } = await authClient.auth.getUser(bearerToken);
    if (user) {
      const { data: profile } = await authClient
        .from("unify_profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile?.role === "professor" || profile?.role === "admin") {
        isTeacherSession = true;
      }
    }
  }

  const hasValidPin = pin.length > 0 && pin === EXPECTED_PIN;
  if (!hasValidPin && !isTeacherSession) {
    return NextResponse.json(
      { error: "غير مصرح: يتطلب رمز الأستاذ/الإدارة (PIN) أو جلسة أستاذ نشطة." },
      { status: 401 }
    );
  }

  const storageClient = serviceKey
    ? createClient(supabaseUrl, serviceKey)
    : createClient(
        supabaseUrl,
        anonKey,
        bearerToken
          ? { global: { headers: { Authorization: `Bearer ${bearerToken}` } } }
          : undefined
      );

  const objectPath = `${locationId}.webp`;
  const arrayBuf = await file.arrayBuffer();
  const contentType =
    file.type === "image/jpeg" ? "image/jpeg" : "image/webp";

  const { error: uploadError } = await storageClient.storage
    .from("campus-photos")
    .upload(objectPath, arrayBuf, {
      upsert: true,
      contentType,
      cacheControl: "3600",
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `فشل رفع الصورة إلى التخزين: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = storageClient.storage.from("campus-photos").getPublicUrl(objectPath);

  const versionedUrl = `${publicUrl}?v=${Date.now()}`;

  // Update public.campus_locations.photo_url if column exists
  const { error: updateError } = await storageClient
    .from("campus_locations")
    .update({ photo_url: versionedUrl, updated_at: new Date().toISOString() })
    .eq("id", locationId);

  return NextResponse.json({
    photo_url: versionedUrl,
    persisted_in_db: !updateError,
  });
}
