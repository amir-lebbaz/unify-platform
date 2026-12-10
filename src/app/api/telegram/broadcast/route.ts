import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/cleanEnv";

interface BroadcastPayload {
  title: string;
  body: string;
  category?: "EXAM" | "URGENT" | "GENERAL";
  targetGroup?: string;
  room?: string;
  timeSlot?: string;
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      { ok: false, error: "غير مصرح: مفقود رمز الدخول." },
      { status: 401 }
    );
  }

  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseAnonKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { ok: false, error: "إعدادات Supabase غير مكتملة." },
      { status: 500 }
    );
  }

  // Safeguard 1: Per-request Supabase client forwarding Authorization header for RLS
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: { Authorization: authHeader },
    },
  });

  const token = authHeader.slice("Bearer ".length).trim();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return NextResponse.json(
      { ok: false, error: "جلسة غير صالحة." },
      { status: 401 }
    );
  }

  const { data: profile, error: profError } = await supabase
    .from("unify_profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profError || !profile || profile.role !== "professor") {
    return NextResponse.json(
      { ok: false, error: "ممنوع: البث متاح للأساتذة فقط." },
      { status: 403 }
    );
  }

  let payload: BroadcastPayload;
  try {
    payload = (await request.json()) as BroadcastPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "صيغة الطلب غير صالحة." },
      { status: 400 }
    );
  }

  const categoryLabel =
    payload.category === "EXAM"
      ? "📝 فرض / اختبار"
      : payload.category === "URGENT"
        ? "🚨 تنبيه عاجل"
        : "📢 إعلان رسمي";

  const groupLabel =
    !payload.targetGroup || payload.targetGroup === "ALL"
      ? "جميع الأفواج (ف1–ف4)"
      : `فوج ${payload.targetGroup}`;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const deepLink = payload.room
    ? `${baseUrl}/map?room=${encodeURIComponent(payload.room)}`
    : `${baseUrl}/schedule/alerts`;

  // Safeguard 1: Clean UTF-8 plain text (no brittle MarkdownV2 escaping)
  const lines = [
    `${categoryLabel} — ${payload.title}`,
    `👨‍🏫 الأستاذ: ${profile.full_name}`,
    `👥 الفوج: ${groupLabel}`,
  ];
  if (payload.timeSlot) lines.push(`🕒 التوقيت: ${payload.timeSlot}`);
  if (payload.room) lines.push(`📍 القاعة: ${payload.room}`);
  lines.push("", payload.body, "", `🔗 التفاصيل عبر Unexus:`, deepLink);

  const formattedMessage = lines.join("\n");

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return NextResponse.json({
      ok: true,
      mode: "preview",
      formattedMessage,
    });
  }

  const tgRes = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formattedMessage,
        disable_web_page_preview: true,
      }),
    }
  );

  if (!tgRes.ok) {
    return NextResponse.json({
      ok: true,
      mode: "preview",
      formattedMessage,
      warning: "تعذر الإرسال التلقائي إلى Telegram، يمكنك نسخ النص يدوياً.",
    });
  }

  return NextResponse.json({
    ok: true,
    mode: "sent",
    formattedMessage,
  });
}
