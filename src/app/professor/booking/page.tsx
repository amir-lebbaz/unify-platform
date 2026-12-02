"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalendarPlus, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { supabase } from "@/lib/supabase";
import { L2DD_MODULES, MODULE_MAP, type ModuleCode } from "@/lib/l2ddModules";
import { findGroupFreeSlots, type FreeGroupSlot } from "@/lib/roomRadar";
import { ProfessorNav } from "@/components/ProfessorNav";
import {
  dispatchTelegramBroadcast,
  TelegramBroadcastToggle,
  TelegramPreviewPanel,
  type TelegramBroadcastResult,
} from "@/components/TelegramBroadcastBox";
import type {
  CampusLocation,
  SessionType,
  TargetGroup,
} from "@/types/unify";

export default function ProfessorBookingPage() {
  const { user, profile } = useAuth();
  const { timetables, refetch } = useLiveAcademicData();

  const [targetGroup, setTargetGroup] = useState<TargetGroup>("1");
  const [moduleCode, setModuleCode] = useState<ModuleCode>("algo");
  const [sessionType, setSessionType] = useState<SessionType>("Rattrapage");
  const [selectedSlot, setSelectedSlot] = useState<FreeGroupSlot | null>(null);
  const [roomInput, setRoomInput] = useState("R2");
  const [locations, setLocations] = useState<CampusLocation[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [broadcastTelegram, setBroadcastTelegram] = useState(true);
  const [telegramResult, setTelegramResult] =
    useState<TelegramBroadcastResult | null>(null);

  useEffect(() => {
    supabase
      .from("campus_locations")
      .select("*")
      .order("room_code", { ascending: true })
      .then(({ data }) => {
        if (data) setLocations(data as CampusLocation[]);
      });
  }, []);

  const freeSlots = useMemo(
    () => findGroupFreeSlots({ sessions: timetables, targetGroup }),
    [timetables, targetGroup]
  );

  const quickRooms = useMemo(() => {
    const codes = locations
      .map((l) => l.room_code)
      .filter((c): c is string => Boolean(c));
    return Array.from(new Set(codes));
  }, [locations]);

  const handleBookSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !user || !profile || !roomInput.trim()) return;
    setSubmitting(true);

    const mod = MODULE_MAP[moduleCode];
    const groupText =
      targetGroup === "ALL" ? "جميع الأفواج (ف1–ف4)" : `فوج ${targetGroup}`;

    const { error: timeErr } = await supabase.from("timetables").insert({
      module_code: moduleCode,
      subject: mod.name,
      session_type: sessionType,
      group_number: targetGroup,
      day_of_week: selectedSlot.day,
      start_time: selectedSlot.start,
      end_time: selectedSlot.end,
      room: roomInput.trim(),
      professor: profile.full_name,
      status: "ACTIVE",
    });

    if (timeErr) {
      setSubmitting(false);
      setToast("تعذر تسجيل الحصة: " + timeErr.message);
      return;
    }

    const notifTitle = `برمجة ${sessionType} — ${mod.name}`;
    const notifBody = `يعلم الأستاذ ${profile.full_name} طلبة ${groupText} ببرمجة حصة ${sessionType} في مقياس ${mod.name} يوم ${selectedSlot.dayLabel} (${selectedSlot.start} - ${selectedSlot.end}) بالقاعة ${roomInput.trim()}.`;

    await supabase.from("notifications").insert({
      title: notifTitle,
      body: notifBody,
      category: "URGENT",
      target_group: targetGroup,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      template_type: "RESCHEDULE",
    });

    if (broadcastTelegram) {
      const tg = await dispatchTelegramBroadcast({
        title: notifTitle,
        body: notifBody,
        category: "URGENT",
        targetGroup,
        room: roomInput.trim(),
        timeSlot: `${selectedSlot.dayLabel} ${selectedSlot.start} - ${selectedSlot.end}`,
      });
      setTelegramResult(tg);
    }

    setSubmitting(false);
    setSelectedSlot(null);
    await refetch();
    setToast("تم حجز الحصة وإرسال إشعار رسمي للطلبة بنجاح ✓");
    setTimeout(() => setToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      <ProfessorNav />

      {toast && (
        <div className="rounded-2xl border border-[rgba(118,168,126,0.35)] bg-[#76A87E]/15 px-4 py-3 text-[14px] font-medium text-[#76A87E]">
          {toast}
        </div>
      )}

      {/* Selection Controls */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#EAEFED]">
          <CalendarPlus className="h-5 w-5 text-[#76A87E]" />
          منسّق التعويض الذكي (الأوقات الخالية من أي تعارض)
        </h2>
        <p className="mt-1 text-[14px] text-[#8F9FA3]">
          اختر الفوج والمقياس، وسيعرض النظام الأوقات المؤكدة التي يكون فيها
          الطلبة متفرغين تماماً دون تعارض مع أي حصة أخرى.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
              الفوج المستهدف
            </label>
            <select
              value={targetGroup}
              onChange={(e) => {
                setTargetGroup(e.target.value as TargetGroup);
                setSelectedSlot(null);
              }}
              className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
            >
              <option value="1">فوج 1</option>
              <option value="2">فوج 2</option>
              <option value="3">فوج 3</option>
              <option value="4">فوج 4</option>
              <option value="ALL">الجميع (ف1–ف4 معاً)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
              المقياس
            </label>
            <select
              value={moduleCode}
              onChange={(e) => setModuleCode(e.target.value as ModuleCode)}
              className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
            >
              {L2DD_MODULES.map((m) => (
                <option key={m.code} value={m.code}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
              نوع الحصة
            </label>
            <select
              value={sessionType}
              onChange={(e) => setSessionType(e.target.value as SessionType)}
              className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
            >
              <option value="Rattrapage">Rattrapage (تعويض)</option>
              <option value="Cours">Cours</option>
              <option value="TD">TD</option>
              <option value="TP">TP</option>
            </select>
          </div>
        </div>
      </section>

      {/* Conflict-Free Slots Grid */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <h3 className="tabular-nums mb-3 text-[15px] font-bold text-[#EAEFED]">
          الأوقات المتاحة بدون تعارض ({freeSlots.length} فترة)
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {freeSlots.map((sl) => {
            const active =
              selectedSlot?.day === sl.day && selectedSlot?.start === sl.start;
            return (
              <button
                key={`${sl.day}-${sl.start}`}
                type="button"
                onClick={() => setSelectedSlot(sl)}
                className={`flex flex-col items-start rounded-xl border p-3 text-right transition ${
                  active
                    ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                    : sl.isThursday
                      ? "border-[rgba(214,180,126,0.3)] bg-[#212E33] text-[#EAEFED] hover:border-[#D6B47E]"
                      : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#EAEFED] hover:border-[#76A87E]"
                }`}
              >
                <span className="text-[13px] font-bold">
                  {sl.dayLabel} {sl.isThursday ? "· يوم حر" : ""}
                </span>
                <span
                  dir="ltr"
                  className={`tabular-nums mt-1 text-[13px] font-medium ${
                    active ? "text-[#0F1714]" : "text-[#8FB2C4]"
                  }`}
                >
                  {sl.start} - {sl.end}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Room Picker & 1-Tap Confirm */}
      {selectedSlot && (
        <form
          onSubmit={handleBookSlot}
          className="space-y-4 rounded-2xl border border-[rgba(118,168,126,0.35)] bg-[#1A2428] p-5"
        >
          <h3 className="text-[16px] font-bold text-[#76A87E]">
            تأكيد الحجز: {selectedSlot.dayLabel} ({selectedSlot.start} -{" "}
            {selectedSlot.end})
          </h3>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
              القاعة المنسّقة مع القسم
            </label>
            <input
              type="text"
              required
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="مثال: R2 أو المدرج B أو TP4"
              className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
            />
            {quickRooms.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {quickRooms.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setRoomInput(code)}
                    className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                      roomInput === code
                        ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                        : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}
          </div>

          <TelegramBroadcastToggle
            enabled={broadcastTelegram}
            onChange={setBroadcastTelegram}
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-[#76A87E] px-6 py-3 text-[14px] font-bold text-[#0F1714] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            تثبيت الحصة ونشر الإشعار للطلبة
          </button>
        </form>
      )}

      <TelegramPreviewPanel
        result={telegramResult}
        onClose={() => setTelegramResult(null)}
      />
    </div>
  );
}
