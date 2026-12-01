"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertOctagon,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Megaphone,
  Pencil,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { supabase } from "@/lib/supabase";
import type {
  NotificationCategory,
  TargetGroup,
  TemplateType,
  TimetableSession,
  UnifyNotification,
} from "@/types/unify";

const TEMPLATE_TABS: {
  id: TemplateType;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  accent: string;
}[] = [
  {
    id: "ABSENCE",
    label: "إعلان غياب / إلغاء حصة",
    shortLabel: "إلغاء حصة",
    icon: AlertOctagon,
    accent: "text-[#D47A7A] border-[rgba(212,122,122,0.45)] bg-[#D47A7A]/12",
  },
  {
    id: "EXAM",
    label: "برمجة فرض أو اختبار",
    shortLabel: "Test / Interro",
    icon: BookOpen,
    accent: "text-[#D6B47E] border-[rgba(214,180,126,0.45)] bg-[#D6B47E]/12",
  },
  {
    id: "RESCHEDULE",
    label: "تغيير توقيت أو قاعة",
    shortLabel: "تغيير قاعة/وقت",
    icon: CalendarClock,
    accent: "text-[#8FB2C4] border-[rgba(143,178,196,0.45)] bg-[#8FB2C4]/12",
  },
  {
    id: "GENERAL",
    label: "تنبيه عام أو رابط درس",
    shortLabel: "تنبيه / رابط",
    icon: Megaphone,
    accent: "text-[#76A87E] border-[rgba(118,168,126,0.45)] bg-[#76A87E]/12",
  },
];

export default function ProfessorConsolePage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { notifications, timetables, refetch } = useLiveAcademicData();

  const [activeTab, setActiveTab] = useState<TemplateType>("ABSENCE");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [absSessionId, setAbsSessionId] = useState("");
  const [absGroup, setAbsGroup] = useState<TargetGroup>("ALL");
  const [absDate, setAbsDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [absNote, setAbsNote] = useState("");

  const [examSubject, setExamSubject] = useState("");
  const [examGroup, setExamGroup] = useState<TargetGroup>("ALL");
  const [examDateTime, setExamDateTime] = useState("");
  const [examRoom, setExamRoom] = useState("Amphi A - قطب علوم الحاسوب");
  const [examTopics, setExamTopics] = useState("");

  const [resSessionId, setResSessionId] = useState("");
  const [resRoom, setResRoom] = useState("");
  const [resStartTime, setResStartTime] = useState("");
  const [resEndTime, setResEndTime] = useState("");

  const [genTitle, setGenTitle] = useState("");
  const [genBody, setGenBody] = useState("");
  const [genGroup, setGenGroup] = useState<TargetGroup>("ALL");
  const [genUrl, setGenUrl] = useState("");

  const [editingAlert, setEditingAlert] = useState<UnifyNotification | null>(
    null
  );
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editCategory, setEditCategory] =
    useState<NotificationCategory>("GENERAL");

  useEffect(() => {
    if (!authLoading && profile && profile.role !== "professor") {
      router.replace("/");
    }
  }, [authLoading, profile, router]);

  useEffect(() => {
    if (timetables.length > 0 && !absSessionId) {
      setAbsSessionId(timetables[0].id);
      setAbsGroup(timetables[0].group_number);
    }
    if (timetables.length > 0 && !resSessionId) {
      setResSessionId(timetables[0].id);
      setResRoom(timetables[0].room);
      setResStartTime(timetables[0].start_time);
      setResEndTime(timetables[0].end_time);
    }
  }, [timetables, absSessionId, resSessionId]);

  const uniqueSubjects = useMemo(() => {
    return Array.from(new Set(timetables.map((t) => t.subject)));
  }, [timetables]);

  useEffect(() => {
    if (uniqueSubjects.length > 0 && !examSubject) {
      setExamSubject(uniqueSubjects[0]);
    }
  }, [uniqueSubjects, examSubject]);

  const selectedAbsSession = useMemo(
    () => timetables.find((t) => t.id === absSessionId) ?? null,
    [timetables, absSessionId]
  );

  const selectedResSession = useMemo(
    () => timetables.find((t) => t.id === resSessionId) ?? null,
    [timetables, resSessionId]
  );

  const modifiedSessions = useMemo(
    () => timetables.filter((t) => t.status !== "ACTIVE"),
    [timetables]
  );

  const myAlerts = useMemo(
    () => notifications.filter((n) => user && n.author_id === user.id),
    [notifications, user]
  );

  if (authLoading || !profile || profile.role !== "professor") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#8F9FA3]">
        <Loader2 className="h-6 w-6 animate-spin text-[#76A87E]" />
      </div>
    );
  }

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handlePublishAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAbsSession || !user) return;
    setSubmitting(true);

    const groupText =
      absGroup === "ALL" ? "جميع الأفواج" : `Groupe ${absGroup}`;
    const noteText =
      absNote.trim() ||
      `تم إلغاء حصة ${selectedAbsSession.session_type} ليوم ${absDate} (${groupText}).`;

    const title = `إلغاء حصة ${selectedAbsSession.subject} (${selectedAbsSession.session_type})`;
    const body = `يعلم الأستاذ ${profile.full_name} طلبة ${groupText} بإلغاء حصة ${selectedAbsSession.subject} (${selectedAbsSession.session_type}) المبرمجة يوم ${absDate} (${selectedAbsSession.start_time} - ${selectedAbsSession.end_time}، ${selectedAbsSession.room}).\n${absNote ? `ملاحظة: ${absNote}` : ""}`.trim();

    const { error: notifError } = await supabase.from("notifications").insert({
      title,
      body,
      category: "URGENT",
      target_group: absGroup,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      template_type: "ABSENCE",
    });

    if (notifError) {
      setSubmitting(false);
      showToast("error", "تعذر نشر الإعلان: " + notifError.message);
      return;
    }

    const { error: timeError } = await supabase
      .from("timetables")
      .update({
        status: "CANCELLED",
        status_note: noteText,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedAbsSession.id);

    setSubmitting(false);
    if (timeError) {
      showToast("error", "نُشر التنبيه لكن تعذر تحديث الحصة: " + timeError.message);
      return;
    }

    setAbsNote("");
    await refetch();
    showToast("success", "تم نشر إعلان الإلغاء وتحديث حالة الحصة مباشرة.");
  };

  const handlePublishExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !examSubject || !examDateTime) return;
    setSubmitting(true);

    const groupText =
      examGroup === "ALL" ? "جميع الأفواج" : `Groupe ${examGroup}`;
    const formattedDate = examDateTime.replace("T", " ");
    const title = `برمجة Test / Interro — ${examSubject}`;
    const body = `يُعلم الأستاذ ${profile.full_name} طلبة ${groupText} ببرمجة فرض/اختبار في مقياس ${examSubject} بتاريخ ${formattedDate} في القاعة ${examRoom}.${examTopics ? `\nالمحاور المطلوبة: ${examTopics}` : ""}`;

    const { error } = await supabase.from("notifications").insert({
      title,
      body,
      category: "EXAM",
      target_group: examGroup,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      event_date: new Date(examDateTime).toISOString(),
      template_type: "EXAM",
    });

    setSubmitting(false);
    if (error) {
      showToast("error", "تعذر نشر إعلان الاختبار: " + error.message);
      return;
    }

    setExamTopics("");
    await refetch();
    showToast("success", "تمت برمجة الاختبار وإرسال عداد تنازلي للطلبة.");
  };

  const handlePublishReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResSession || !user) return;
    setSubmitting(true);

    const newRoom = resRoom.trim() || selectedResSession.room;
    const newStart = resStartTime.trim() || selectedResSession.start_time;
    const newEnd = resEndTime.trim() || selectedResSession.end_time;
    const noteText = `تم التعديل إلى: ${newRoom} (${newStart} - ${newEnd})`;

    const groupText =
      selectedResSession.group_number === "ALL"
        ? "جميع الأفواج"
        : `Groupe ${selectedResSession.group_number}`;

    const { error: timeError } = await supabase
      .from("timetables")
      .update({
        room: newRoom,
        start_time: newStart,
        end_time: newEnd,
        status: "RESCHEDULED",
        status_note: noteText,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedResSession.id);

    if (timeError) {
      setSubmitting(false);
      showToast("error", "تعذر تحديث التوقيت: " + timeError.message);
      return;
    }

    const { error: notifError } = await supabase.from("notifications").insert({
      title: `تغيير توقيت/قاعة: ${selectedResSession.subject} (${selectedResSession.session_type})`,
      body: `أعلم الأستاذ ${profile.full_name} طلبة ${groupText} بتعديل حصة ${selectedResSession.subject} لتصبح في ${newRoom} من ${newStart} إلى ${newEnd}.`,
      category: "URGENT",
      target_group: selectedResSession.group_number,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      template_type: "RESCHEDULE",
    });

    setSubmitting(false);
    if (notifError) {
      showToast("error", "تحدثت الحصة لكن تعذر نشر التنبيه: " + notifError.message);
      return;
    }

    await refetch();
    showToast("success", "تم تحديث القاعة/التوقيت وإرسال تنبيه عاجل للطلبة.");
  };

  const handlePublishGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !genTitle.trim() || !genBody.trim()) return;
    setSubmitting(true);

    const { error } = await supabase.from("notifications").insert({
      title: genTitle.trim(),
      body: genBody.trim(),
      category: "GENERAL",
      target_group: genGroup,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      resource_url: genUrl.trim() || null,
      template_type: "GENERAL",
    });

    setSubmitting(false);
    if (error) {
      showToast("error", "تعذر نشر الإعلان: " + error.message);
      return;
    }

    setGenTitle("");
    setGenBody("");
    setGenUrl("");
    await refetch();
    showToast("success", "تم نشر التنبيه العام بنجاح.");
  };

  const handleResetSession = async (session: TimetableSession) => {
    const { error } = await supabase
      .from("timetables")
      .update({
        status: "ACTIVE",
        status_note: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", session.id);

    if (error) {
      showToast("error", "تعذر استعادة الحصة: " + error.message);
      return;
    }
    await refetch();
    showToast("success", `تمت استعادة حصة ${session.subject} إلى الحالة النشطة.`);
  };

  const handleDeleteAlert = async (id: string) => {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id);
    if (error) {
      showToast("error", "تعذر حذف الإعلان: " + error.message);
      return;
    }
    await refetch();
    showToast("success", "تم حذف الإعلان.");
  };

  const handleSaveAlertEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlert) return;
    const { error } = await supabase
      .from("notifications")
      .update({
        title: editTitle.trim(),
        body: editBody.trim(),
        category: editCategory,
      })
      .eq("id", editingAlert.id);

    if (error) {
      showToast("error", "تعذر تعديل الإعلان: " + error.message);
      return;
    }
    setEditingAlert(null);
    await refetch();
    showToast("success", "تم تحديث الإعلان بنجاح.");
  };

  return (
    <div className="space-y-6">
      {/* Professor Identity Banner */}
      <section className="rounded-2xl border border-[rgba(118,168,126,0.28)] bg-[#1A2428] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#76A87E] px-3 py-0.5 text-[13px] font-bold text-[#0F1714]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              أستاذ مقياس ✓
            </div>
            <h1 className="text-xl font-bold text-[#EAEFED]">
              لوحة تحكم الأستاذ —{" "}
              <span dir="ltr" className="text-[#76A87E]">
                {profile.full_name}
              </span>
            </h1>
            <p className="mt-1 text-[14px] text-[#8F9FA3]">
              نشر فوري للتنبيهات وتحديث حي لجدول الطلبة خلال 15 ثانية
            </p>
          </div>
          <div className="tabular-nums flex items-center gap-2 rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3.5 py-2 text-[13px] text-[#EAEFED]">
            <ShieldCheck className="h-4 w-4 text-[#76A87E]" />
            <span>L2 · Semester 3</span>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-[14px] font-medium ${
            feedback.type === "success"
              ? "border-[rgba(118,168,126,0.35)] bg-[#76A87E]/15 text-[#76A87E]"
              : "border-[rgba(212,122,122,0.35)] bg-[#D47A7A]/15 text-[#D47A7A]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 4 One-Tap Smart Templates */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <h2 className="mb-4 text-[16px] font-bold text-[#EAEFED]">
          قوالب النشر السريع (One-Tap Smart Templates)
        </h2>

        <div className="mb-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TEMPLATE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-right transition ${
                  active
                    ? tab.accent
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:border-[rgba(234,239,237,0.16)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[13px] font-bold">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Template 1: Absence / Cancellation */}
        {activeTab === "ABSENCE" && (
          <form onSubmit={handlePublishAbsence} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  اختر الحصة المراد إلغاؤها
                </label>
                <select
                  value={absSessionId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setAbsSessionId(id);
                    const found = timetables.find((t) => t.id === id);
                    if (found) setAbsGroup(found.group_number);
                  }}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] focus:border-[#76A87E] focus:outline-none"
                >
                  {timetables.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subject} ({s.session_type} -{" "}
                      {s.group_number === "ALL"
                        ? "الجميع"
                        : `G${s.group_number}`}
                      ) · {s.day_of_week} {s.start_time}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                    الفوج المستهدف
                  </label>
                  <select
                    value={absGroup}
                    onChange={(e) => setAbsGroup(e.target.value as TargetGroup)}
                    className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] focus:border-[#76A87E] focus:outline-none"
                  >
                    <option value="ALL">الجميع (ALL)</option>
                    <option value="1">Groupe 1</option>
                    <option value="2">Groupe 2</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                    التاريخ
                  </label>
                  <input
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    required
                    className="tabular-nums w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] focus:border-[#76A87E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                ملاحظة إضافية (اختياري)
              </label>
              <input
                type="text"
                value={absNote}
                onChange={(e) => setAbsNote(e.target.value)}
                placeholder="مثال: سيتم تعويض الحصة لاحقاً"
                className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50 focus:border-[#76A87E] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D47A7A] px-5 py-3 text-[14px] font-bold text-[#0F1714] transition hover:opacity-90 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              نشر الإلغاء وتحديث الجدول فوراً
            </button>
          </form>
        )}

        {/* Template 2: Exam / Interro */}
        {activeTab === "EXAM" && (
          <form onSubmit={handlePublishExam} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  المقياس
                </label>
                <select
                  value={examSubject}
                  onChange={(e) => setExamSubject(e.target.value)}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                >
                  {uniqueSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  الفوج المستهدف
                </label>
                <select
                  value={examGroup}
                  onChange={(e) => setExamGroup(e.target.value as TargetGroup)}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                >
                  <option value="ALL">الجميع (ALL)</option>
                  <option value="1">Groupe 1</option>
                  <option value="2">Groupe 2</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  تاريخ وتوقيت الاختبار (للعداد التنازلي)
                </label>
                <input
                  type="datetime-local"
                  required
                  value={examDateTime}
                  onChange={(e) => setExamDateTime(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  القاعة / المدرج
                </label>
                <input
                  type="text"
                  required
                  value={examRoom}
                  onChange={(e) => setExamRoom(e.target.value)}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                محاور الاختبار (اختياري)
              </label>
              <input
                type="text"
                value={examTopics}
                onChange={(e) => setExamTopics(e.target.value)}
                placeholder="مثال: Chapitre 1 & 2 + TD Série 1"
                className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D6B47E] px-5 py-3 text-[14px] font-bold text-[#0F1714] transition hover:opacity-90 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              برمجة الاختبار ونشر الإعلان
            </button>
          </form>
        )}

        {/* Template 3: Reschedule / Room Change */}
        {activeTab === "RESCHEDULE" && (
          <form onSubmit={handlePublishReschedule} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                اختر الحصة المراد تعديلها
              </label>
              <select
                value={resSessionId}
                onChange={(e) => {
                  const id = e.target.value;
                  setResSessionId(id);
                  const found = timetables.find((t) => t.id === id);
                  if (found) {
                    setResRoom(found.room);
                    setResStartTime(found.start_time);
                    setResEndTime(found.end_time);
                  }
                }}
                className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
              >
                {timetables.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.subject} ({s.session_type} -{" "}
                    {s.group_number === "ALL"
                      ? "الجميع"
                      : `G${s.group_number}`}
                    ) · {s.room} ({s.start_time})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  القاعة الجديدة
                </label>
                <input
                  type="text"
                  required
                  value={resRoom}
                  onChange={(e) => setResRoom(e.target.value)}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  توقيت البداية
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={resStartTime}
                  onChange={(e) => setResStartTime(e.target.value)}
                  placeholder="10:15"
                  className="tabular-nums w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  توقيت النهاية
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={resEndTime}
                  onChange={(e) => setResEndTime(e.target.value)}
                  placeholder="11:45"
                  className="tabular-nums w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8FB2C4] px-5 py-3 text-[14px] font-bold text-[#0F1714] transition hover:opacity-90 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              تحديث الجدول وإرسال تنبيه عاجل
            </button>
          </form>
        )}

        {/* Template 4: General Notice / Resource Link */}
        {activeTab === "GENERAL" && (
          <form onSubmit={handlePublishGeneral} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  عنوان التنبيه
                </label>
                <input
                  type="text"
                  required
                  value={genTitle}
                  onChange={(e) => setGenTitle(e.target.value)}
                  placeholder="مثال: رفع ملخص الدرس الثالث + سلسلة التمارين"
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                  الفوج المستهدف
                </label>
                <select
                  value={genGroup}
                  onChange={(e) => setGenGroup(e.target.value as TargetGroup)}
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED]"
                >
                  <option value="ALL">الجميع (ALL)</option>
                  <option value="1">Groupe 1</option>
                  <option value="2">Groupe 2</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                محتوى الإعلان
              </label>
              <textarea
                rows={3}
                required
                value={genBody}
                onChange={(e) => setGenBody(e.target.value)}
                placeholder="اكتب تفاصيل التنبيه للطلبة..."
                className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-[14px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]">
                رابط الدرس أو المرجع (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={genUrl}
                onChange={(e) => setGenUrl(e.target.value)}
                placeholder="https://elearning.lagh-univ.dz/..."
                className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-left text-[14px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#76A87E] px-5 py-3 text-[14px] font-bold text-[#0F1714] transition hover:bg-[#88B890] disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              نشر التنبيه العام
            </button>
          </form>
        )}
      </section>

      {/* Restore Session Control */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <div className="mb-3">
          <h2 className="tabular-nums flex items-center gap-2 text-[16px] font-bold text-[#EAEFED]">
            <RotateCcw className="h-4 w-4 text-[#76A87E]" />
            الحصص المعدلة أو الملغاة ({modifiedSessions.length})
          </h2>
          <p className="mt-0.5 text-[13px] text-[#8F9FA3]">
            إعادة تفعيل أي حصة إلى حالتها الأصلية (ACTIVE) بضغطة واحدة
          </p>
        </div>

        {modifiedSessions.length === 0 ? (
          <p className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] p-4 text-center text-[13px] text-[#8F9FA3]">
            جميع الحصص حالياً في الحالة النشطة (ACTIVE).
          </p>
        ) : (
          <div className="divide-y divide-[rgba(234,239,237,0.08)] rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33]/50">
            {modifiedSessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[13px] font-bold ${
                        s.status === "CANCELLED"
                          ? "bg-[#D47A7A]/15 text-[#D47A7A]"
                          : "bg-[#D6B47E]/15 text-[#D6B47E]"
                      }`}
                    >
                      {s.status === "CANCELLED" ? "حصة ملغاة" : "تم التعديل"}
                    </span>
                    <span className="text-[15px] font-bold text-[#EAEFED]">
                      {s.subject} ({s.session_type})
                    </span>
                  </div>
                  <p className="tabular-nums mt-1 text-[13px] text-[#8F9FA3]">
                    {s.day_of_week} · {s.start_time}-{s.end_time} · {s.room}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleResetSession(s)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(118,168,126,0.35)] bg-[#76A87E]/15 px-3.5 py-1.5 text-[13px] font-bold text-[#76A87E] transition hover:bg-[#76A87E] hover:text-[#0F1714]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  إعادة للحالة النشطة (ACTIVE)
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Published Alerts */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <h2 className="tabular-nums mb-3 text-[16px] font-bold text-[#EAEFED]">
          منشوراتي السابقة ({myAlerts.length})
        </h2>

        {myAlerts.length === 0 ? (
          <p className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] p-4 text-center text-[13px] text-[#8F9FA3]">
            لم تنشر أي إعلانات بعد من هذا الحساب.
          </p>
        ) : (
          <div className="divide-y divide-[rgba(234,239,237,0.08)] rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33]/40">
            {myAlerts.map((alert) => (
              <div key={alert.id} className="p-4">
                {editingAlert?.id === alert.id ? (
                  <form onSubmit={handleSaveAlertEdit} className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[rgba(234,239,237,0.12)] bg-[#1A2428] px-3 py-2 text-[14px] text-[#EAEFED]"
                    />
                    <textarea
                      rows={2}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[rgba(234,239,237,0.12)] bg-[#1A2428] px-3 py-2 text-[14px] text-[#EAEFED]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) =>
                          setEditCategory(
                            e.target.value as NotificationCategory
                          )
                        }
                        className="rounded-xl border border-[rgba(234,239,237,0.12)] bg-[#1A2428] px-3 py-1.5 text-[13px] text-[#EAEFED]"
                      >
                        <option value="GENERAL">GENERAL</option>
                        <option value="URGENT">URGENT</option>
                        <option value="EXAM">EXAM</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingAlert(null)}
                          className="rounded-full border border-[rgba(234,239,237,0.12)] px-3.5 py-1.5 text-[13px] text-[#8F9FA3]"
                        >
                          إلغاء
                        </button>
                        <button
                          type="submit"
                          className="rounded-full bg-[#76A87E] px-4 py-1.5 text-[13px] font-bold text-[#0F1714]"
                        >
                          حفظ التعديل
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="rounded-full bg-[#1A2428] px-2.5 py-0.5 text-[13px] font-semibold text-[#8FB2C4]">
                          {alert.category}
                        </span>
                        <span className="text-[13px] text-[#8F9FA3]">
                          {alert.target_group === "ALL"
                            ? "الجميع"
                            : `Groupe ${alert.target_group}`}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-bold text-[#EAEFED]">
                        {alert.title}
                      </h3>
                      <p className="mt-1 text-[14px] text-[#8F9FA3]">
                        {alert.body}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAlert(alert);
                          setEditTitle(alert.title);
                          setEditBody(alert.body);
                          setEditCategory(alert.category);
                        }}
                        title="تعديل"
                        className="rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] p-2 text-[#8F9FA3] transition hover:text-[#76A87E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAlert(alert.id)}
                        title="حذف"
                        className="rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] p-2 text-[#8F9FA3] transition hover:border-[rgba(212,122,122,0.4)] hover:text-[#D47A7A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
