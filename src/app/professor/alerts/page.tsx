"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  BookOpen,
  CalendarClock,
  Loader2,
  Megaphone,
  Pencil,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { supabase } from "@/lib/supabase";
import { ProfessorNav } from "@/components/ProfessorNav";
import {
  dispatchTelegramBroadcast,
  TelegramBroadcastToggle,
  TelegramPreviewPanel,
  type TelegramBroadcastResult,
} from "@/components/TelegramBroadcastBox";
import type {
  NotificationCategory,
  TargetGroup,
  TemplateType,
  TimetableSession,
  UnifyNotification,
} from "@/types/unify";

const TEMPLATE_TABS: {
  id: TemplateType;
  shortLabel: string;
  icon: React.ElementType;
  accent: string;
}[] = [
  {
    id: "ABSENCE",
    shortLabel: "إلغاء حصة",
    icon: AlertOctagon,
    accent: "text-[var(--danger)] border-[var(--danger)]/40 bg-[var(--danger)]/12",
  },
  {
    id: "EXAM",
    shortLabel: "Test / Interro",
    icon: BookOpen,
    accent: "text-[var(--warning)] border-[var(--warning)]/40 bg-[var(--warning)]/12",
  },
  {
    id: "RESCHEDULE",
    shortLabel: "تغيير قاعة/وقت",
    icon: CalendarClock,
    accent: "text-[var(--primary)] border-[var(--border)] bg-[var(--primary)]/12",
  },
  {
    id: "GENERAL",
    shortLabel: "تنبيه / رابط",
    icon: Megaphone,
    accent: "text-[var(--primary)] border-[var(--border)] bg-[var(--primary)]/12",
  },
];

export default function ProfessorAlertsPage() {
  const { user, profile } = useAuth();
  const { notifications, timetables, refetch } = useLiveAcademicData();

  const [activeTab, setActiveTab] = useState<TemplateType>("ABSENCE");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [broadcastTelegram, setBroadcastTelegram] = useState(true);
  const [telegramResult, setTelegramResult] =
    useState<TelegramBroadcastResult | null>(null);

  const [absSessionId, setAbsSessionId] = useState("");
  const [absGroup, setAbsGroup] = useState<TargetGroup>("ALL");
  const [absDate, setAbsDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [absNote, setAbsNote] = useState("");

  const [examSubject, setExamSubject] = useState("");
  const [examGroup, setExamGroup] = useState<TargetGroup>("ALL");
  const [examDateTime, setExamDateTime] = useState("");
  const [examRoom, setExamRoom] = useState("المدرج B");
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

  const uniqueSubjects = useMemo(
    () => Array.from(new Set(timetables.map((t) => t.subject))),
    [timetables]
  );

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

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 5000);
  };

  const handlePublishAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAbsSession || !user || !profile) return;
    setSubmitting(true);

    const groupText =
      absGroup === "ALL" ? "جميع الأفواج" : `فوج ${absGroup}`;
    const noteText =
      absNote.trim() ||
      `تم إلغاء حصة ${selectedAbsSession.session_type} ليوم ${absDate} (${groupText}).`;

    const notifTitle = `إلغاء حصة ${selectedAbsSession.subject} (${selectedAbsSession.session_type})`;
    const notifBody = `يعلم الأستاذ ${profile.full_name} طلبة ${groupText} بإلغاء حصة ${selectedAbsSession.subject} (${selectedAbsSession.session_type}) المبرمجة يوم ${absDate} (${selectedAbsSession.start_time} - ${selectedAbsSession.end_time}، ${selectedAbsSession.room}).\n${absNote ? `ملاحظة: ${absNote}` : ""}`.trim();

    const { error: notifError } = await supabase.from("notifications").insert({
      title: notifTitle,
      body: notifBody,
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

    await supabase
      .from("timetables")
      .update({
        status: "CANCELLED",
        status_note: noteText,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedAbsSession.id);

    if (broadcastTelegram) {
      const tg = await dispatchTelegramBroadcast({
        title: notifTitle,
        body: notifBody,
        category: "URGENT",
        targetGroup: absGroup,
        room: selectedAbsSession.room,
        timeSlot: `${selectedAbsSession.start_time} - ${selectedAbsSession.end_time}`,
      });
      setTelegramResult(tg);
    }

    setSubmitting(false);
    setAbsNote("");
    await refetch();
    showToast("success", "تم نشر إعلان الإلغاء وتحديث حالة الحصة مباشرة.");
  };

  const handlePublishExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !examSubject || !examDateTime) return;
    setSubmitting(true);

    const groupText =
      examGroup === "ALL" ? "جميع الأفواج" : `فوج ${examGroup}`;
    const examTitle = `برمجة Test / Interro — ${examSubject}`;
    const examBody = `يُعلم الأستاذ ${profile.full_name} طلبة ${groupText} ببرمجة فرض/اختبار في مقياس ${examSubject} بتاريخ ${examDateTime.replace("T", " ")} في ${examRoom}.${examTopics ? `\nالمحاور: ${examTopics}` : ""}`;

    const { error } = await supabase.from("notifications").insert({
      title: examTitle,
      body: examBody,
      category: "EXAM",
      target_group: examGroup,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      event_date: new Date(examDateTime).toISOString(),
      template_type: "EXAM",
    });

    if (!error && broadcastTelegram) {
      const tg = await dispatchTelegramBroadcast({
        title: examTitle,
        body: examBody,
        category: "EXAM",
        targetGroup: examGroup,
        room: examRoom,
        timeSlot: examDateTime.replace("T", " "),
      });
      setTelegramResult(tg);
    }

    setSubmitting(false);
    if (error) {
      showToast("error", "تعذر نشر الاختبار: " + error.message);
      return;
    }
    setExamTopics("");
    await refetch();
    showToast("success", "تمت برمجة الاختبار وإرسال عداد تنازلي للطلبة.");
  };

  const handlePublishReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResSession || !user || !profile) return;
    setSubmitting(true);

    const newRoom = resRoom.trim() || selectedResSession.room;
    const newStart = resStartTime.trim() || selectedResSession.start_time;
    const newEnd = resEndTime.trim() || selectedResSession.end_time;

    await supabase
      .from("timetables")
      .update({
        room: newRoom,
        start_time: newStart,
        end_time: newEnd,
        status: "RESCHEDULED",
        status_note: `تم التعديل إلى: ${newRoom} (${newStart} - ${newEnd})`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedResSession.id);

    const groupText =
      selectedResSession.group_number === "ALL"
        ? "جميع الأفواج"
        : `فوج ${selectedResSession.group_number}`;

    const resTitle = `تغيير توقيت/قاعة: ${selectedResSession.subject} (${selectedResSession.session_type})`;
    const resBody = `أعلم الأستاذ ${profile.full_name} طلبة ${groupText} بتعديل حصة ${selectedResSession.subject} لتصبح في ${newRoom} من ${newStart} إلى ${newEnd}.`;

    await supabase.from("notifications").insert({
      title: resTitle,
      body: resBody,
      category: "URGENT",
      target_group: selectedResSession.group_number,
      author_id: user.id,
      author_name: profile.full_name,
      author_role: "professor",
      template_type: "RESCHEDULE",
    });

    if (broadcastTelegram) {
      const tg = await dispatchTelegramBroadcast({
        title: resTitle,
        body: resBody,
        category: "URGENT",
        targetGroup: selectedResSession.group_number,
        room: newRoom,
        timeSlot: `${newStart} - ${newEnd}`,
      });
      setTelegramResult(tg);
    }

    setSubmitting(false);
    await refetch();
    showToast("success", "تم تحديث القاعة/التوقيت وإرسال تنبيه عاجل للطلبة.");
  };

  const handlePublishGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !genTitle.trim() || !genBody.trim()) return;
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

    if (!error && broadcastTelegram) {
      const tg = await dispatchTelegramBroadcast({
        title: genTitle.trim(),
        body: genBody.trim(),
        category: "GENERAL",
        targetGroup: genGroup,
      });
      setTelegramResult(tg);
    }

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
    await supabase
      .from("timetables")
      .update({
        status: "ACTIVE",
        status_note: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", session.id);
    await refetch();
    showToast("success", `تمت استعادة حصة ${session.subject} إلى ACTIVE.`);
  };

  const handleDeleteAlert = async (id: string) => {
    await supabase.from("notifications").delete().eq("id", id);
    await refetch();
    showToast("success", "تم حذف الإعلان.");
  };

  const handleSaveAlertEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAlert) return;
    await supabase
      .from("notifications")
      .update({
        title: editTitle.trim(),
        body: editBody.trim(),
        category: editCategory,
      })
      .eq("id", editingAlert.id);
    setEditingAlert(null);
    await refetch();
    showToast("success", "تم تحديث الإعلان بنجاح.");
  };

  const groupOptions = (
    <>
      <option value="ALL">الجميع (ف1–ف4)</option>
      <option value="1">فوج 1</option>
      <option value="2">فوج 2</option>
      <option value="3">فوج 3</option>
      <option value="4">فوج 4</option>
    </>
  );

  return (
    <div className="space-y-6">
      <ProfessorNav />

      {feedback && (
        <div
          className={`rounded-[20px] border px-4 py-3 text-[14px] font-medium ${
            feedback.type === "success"
              ? "border-[var(--border)] bg-[var(--primary-light)] text-[var(--primary)]"
              : "border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* 4 One-Tap Smart Templates */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <h2 className="mb-4 text-[16px] font-bold text-[var(--text-primary)]">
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
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[13px] font-bold">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="mb-4">
          <TelegramBroadcastToggle
            enabled={broadcastTelegram}
            onChange={setBroadcastTelegram}
          />
        </div>

        {activeTab === "ABSENCE" && (
          <form onSubmit={handlePublishAbsence} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]">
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
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
                >
                  {timetables.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.subject} ({s.session_type} ·{" "}
                      {s.group_number === "ALL"
                        ? "الجميع"
                        : `فوج ${s.group_number}`}
                      ) · {s.day_of_week} {s.start_time}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]">
                    الفوج المستهدف
                  </label>
                  <select
                    value={absGroup}
                    onChange={(e) => setAbsGroup(e.target.value as TargetGroup)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
                  >
                    {groupOptions}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]">
                    التاريخ
                  </label>
                  <input
                    type="date"
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    required
                    className="tabular-nums w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>
            <input
              type="text"
              value={absNote}
              onChange={(e) => setAbsNote(e.target.value)}
              placeholder="ملاحظة إضافية (اختياري)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--danger)] px-5 py-3 text-[14px] font-bold text-white disabled:opacity-60"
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

        {activeTab === "EXAM" && (
          <form onSubmit={handlePublishExam} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <select
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                {uniqueSubjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              <select
                value={examGroup}
                onChange={(e) => setExamGroup(e.target.value as TargetGroup)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                {groupOptions}
              </select>
              <input
                type="datetime-local"
                required
                value={examDateTime}
                onChange={(e) => setExamDateTime(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
              <input
                type="text"
                required
                value={examRoom}
                onChange={(e) => setExamRoom(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
            <input
              type="text"
              value={examTopics}
              onChange={(e) => setExamTopics(e.target.value)}
              placeholder="محاور الاختبار (اختياري)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--warning)] px-5 py-3 text-[14px] font-bold text-white disabled:opacity-60"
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

        {activeTab === "RESCHEDULE" && (
          <form onSubmit={handlePublishReschedule} className="space-y-4">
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
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
            >
              {timetables.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject} ({s.session_type} ·{" "}
                  {s.group_number === "ALL" ? "الجميع" : `فوج ${s.group_number}`}
                  ) · {s.room} ({s.start_time})
                </option>
              ))}
            </select>
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={resRoom}
                onChange={(e) => setResRoom(e.target.value)}
                placeholder="القاعة الجديدة"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
              <input
                type="text"
                dir="ltr"
                required
                value={resStartTime}
                onChange={(e) => setResStartTime(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
              <input
                type="text"
                dir="ltr"
                required
                value={resEndTime}
                onChange={(e) => setResEndTime(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[14px] font-bold text-white disabled:opacity-60"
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

        {activeTab === "GENERAL" && (
          <form onSubmit={handlePublishGeneral} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={genTitle}
                onChange={(e) => setGenTitle(e.target.value)}
                placeholder="عنوان التنبيه"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
              <select
                value={genGroup}
                onChange={(e) => setGenGroup(e.target.value as TargetGroup)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                {groupOptions}
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={genBody}
              onChange={(e) => setGenBody(e.target.value)}
              placeholder="محتوى الإعلان..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
            />
            <input
              type="url"
              dir="ltr"
              value={genUrl}
              onChange={(e) => setGenUrl(e.target.value)}
              placeholder="https://elearning.lagh-univ.dz/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[14px] font-bold text-white disabled:opacity-60"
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

      <TelegramPreviewPanel
        result={telegramResult}
        onClose={() => setTelegramResult(null)}
      />

      {/* Restore Sessions */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <h2 className="tabular-nums mb-3 flex items-center gap-2 text-[16px] font-bold text-[var(--text-primary)]">
          <RotateCcw className="h-4 w-4 text-[var(--primary)]" />
          الحصص المعدلة أو الملغاة ({modifiedSessions.length})
        </h2>
        {modifiedSessions.length === 0 ? (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-4 text-center text-[13px] text-[var(--text-secondary)]">
            جميع الحصص في الحالة النشطة (ACTIVE).
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/50">
            {modifiedSessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5"
              >
                <div>
                  <span className="text-[15px] font-bold text-[var(--text-primary)]">
                    {s.subject} ({s.session_type})
                  </span>
                  <p className="tabular-nums text-[13px] text-[var(--text-secondary)]">
                    {s.day_of_week} · {s.start_time}-{s.end_time} · {s.room}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleResetSession(s)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[13px] font-bold text-[var(--primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  إعادة للحالة النشطة
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* My Published Alerts */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <h2 className="tabular-nums mb-3 text-[16px] font-bold text-[var(--text-primary)]">
          منشوراتي السابقة ({myAlerts.length})
        </h2>
        {myAlerts.length === 0 ? (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-4 text-center text-[13px] text-[var(--text-secondary)]">
            لم تنشر أي إعلانات بعد.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/40">
            {myAlerts.map((alert) => (
              <div key={alert.id} className="p-4">
                {editingAlert?.id === alert.id ? (
                  <form onSubmit={handleSaveAlertEdit} className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                    />
                    <textarea
                      rows={2}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingAlert(null)}
                        className="rounded-full border border-[var(--border)] px-3.5 py-1.5 text-[13px] text-[var(--text-secondary)]"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-[13px] font-bold text-white"
                      >
                        حفظ
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-[var(--surface)] shadow-[var(--card-shadow)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--primary)]">
                        {alert.category}
                      </span>
                      <h3 className="mt-1 text-[15px] font-bold text-[var(--text-primary)]">
                        {alert.title}
                      </h3>
                      <p className="mt-0.5 text-[14px] text-[var(--text-secondary)]">
                        {alert.body}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAlert(alert);
                          setEditTitle(alert.title);
                          setEditBody(alert.body);
                          setEditCategory(alert.category);
                        }}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 text-[var(--text-secondary)] hover:text-[var(--primary)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAlert(alert.id)}
                        className="rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 text-[var(--text-secondary)] hover:text-[var(--danger)]"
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
