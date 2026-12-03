"use client";

import React, { useState } from "react";
import { ImagePlus, Loader2, Star, UploadCloud, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import type { UnifyProject } from "@/types/unify";

interface SubmitProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (project: UnifyProject) => void;
}

const MAX_FILES = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function SubmitProjectModal({
  open,
  onClose,
  onCreated,
}: SubmitProjectModalProps) {
  const { user, profile } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [department, setDepartment] = useState("إعلام آلي (L2 - S3)");
  const [academicYear, setAcademicYear] = useState("L2");
  const [teamInput, setTeamInput] = useState(profile?.full_name ?? "");
  const [techInput, setTechInput] = useState("Next.js, TypeScript, Supabase");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [realCreatorName, setRealCreatorName] = useState("");
  const [adminContactUrl, setAdminContactUrl] = useState("");
  const isAdmin = profile?.role === "admin";

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const chosen = Array.from(e.target.files ?? []);
    if (chosen.length === 0) return;

    const validFiles: File[] = [];
    for (const file of chosen) {
      if (!file.type.startsWith("image/")) {
        setError("يُسمح برفع ملفات الصور فقط (PNG, JPG, WebP).");
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`حجم الصورة "${file.name}" يتجاوز الحد المسموح (5MB).`);
        return;
      }
      validFiles.push(file);
    }

    const combined = [...files, ...validFiles].slice(0, MAX_FILES);
    const urls = combined.map((f) => URL.createObjectURL(f));
    setFiles(combined);
    setPreviews(urls);
    if (coverIndex >= combined.length) setCoverIndex(0);
  };

  const removeFile = (idx: number) => {
    const nextFiles = files.filter((_, i) => i !== idx);
    const nextPreviews = previews.filter((_, i) => i !== idx);
    setFiles(nextFiles);
    setPreviews(nextPreviews);
    if (coverIndex >= nextFiles.length) setCoverIndex(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError("يجب تسجيل الدخول لنشر مشروع.");
      return;
    }

    if (demoUrl.trim() && !/^https?:\/\//i.test(demoUrl.trim())) {
      setError("يجب أن يبدأ رابط المعاينة الحية بـ https:// أو http://");
      return;
    }
    if (repoUrl.trim() && !/^https?:\/\//i.test(repoUrl.trim())) {
      setError("يجب أن يبدأ رابط GitHub بـ https:// أو http://");
      return;
    }

    setSubmitting(true);

    const uploadedUrls: string[] = [];
    const timestamp = Date.now();

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${user.id}/${timestamp}-${i}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("project-screenshots")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        setSubmitting(false);
        setError("تعذر رفع إحدى الصور: " + uploadError.message);
        return;
      }

      const { data: pub } = supabase.storage
        .from("project-screenshots")
        .getPublicUrl(filePath);
      uploadedUrls.push(pub.publicUrl);
    }

    const coverUrl =
      uploadedUrls[coverIndex] ??
      uploadedUrls[0] ??
      "/demo-projects/laghouat-bus-1.svg";

    const teamMembers = teamInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const techStack = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const effectiveTeam =
      isAdmin && realCreatorName.trim()
        ? [
            realCreatorName.trim(),
            ...teamMembers.filter((m) => m !== realCreatorName.trim()),
          ]
        : teamMembers.length > 0
          ? teamMembers
          : [profile?.full_name ?? "طالب"];

    const effectiveDemoUrl =
      demoUrl.trim() || (isAdmin ? adminContactUrl.trim() : "") || null;

    const { data, error: insertError } = await supabase
      .from("projects")
      .insert({
        title: title.trim(),
        description: description.trim(),
        department: department.trim(),
        academic_year: academicYear,
        team_members: effectiveTeam,
        tech_stack: techStack,
        demo_url: effectiveDemoUrl,
        repo_url: repoUrl.trim() || null,
        cover_image_url: coverUrl,
        screenshots: uploadedUrls.length > 0 ? uploadedUrls : [coverUrl],
        author_id: user.id,
      })
      .select("*")
      .single();

    setSubmitting(false);

    if (insertError || !data) {
      setError("تعذر حفظ المشروع: " + (insertError?.message ?? "خطأ غير معروف"));
      return;
    }

    onCreated(data as UnifyProject);
    setTitle("");
    setDescription("");
    setDemoUrl("");
    setRepoUrl("");
    setRealCreatorName("");
    setAdminContactUrl("");
    setFiles([]);
    setPreviews([]);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#07245F]/55 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            + نشر مشروع جديد
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-[13px]">
          <div>
            <label className="mb-1.5 block font-semibold text-[var(--text-secondary)]">
              صور المشروع (حتى 5 صور · الحد الأقصى 5MB لكل صورة)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] border border-dashed border-[var(--border)] bg-[var(--primary-light)] p-4 text-center transition hover:border-[var(--primary)]">
              <UploadCloud className="h-6 w-6 text-[var(--primary)]" />
              <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                اختر لقطات شاشة المشروع (PNG, JPG, WebP)
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {previews.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {previews.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className={`relative aspect-video overflow-hidden rounded-xl border ${
                      coverIndex === idx
                        ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setCoverIndex(idx)}
                      title="تعيين كصورة غلاف"
                      className={`absolute bottom-1 right-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        coverIndex === idx
                          ? "bg-[var(--primary)] text-white"
                          : "bg-[#07245F]/55 text-[var(--text-primary)]"
                      }`}
                    >
                      <Star className="inline h-2.5 w-2.5" /> غلاف
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute left-1 top-1 rounded-full bg-[#07245F]/55 p-0.5 text-[var(--text-primary)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
              عنوان المشروع
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: UniFlow — مساعد تنظيم المراجعة"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
              وصف المشروع
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اشرح فكرة المشروع والمشكلة التي يعالجها..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                القسم / التخصص
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                المستوى الدراسي
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                <option value="L2">L2</option>
                <option value="L3">L3</option>
                <option value="M1">M1</option>
                <option value="M2">M2</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                أعضاء الفريق (مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={teamInput}
                onChange={(e) => setTeamInput(e.target.value)}
                placeholder="أمين بن سالم, سارة قريشي"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                التقنيات (مفصولة بفاصلة)
              </label>
              <input
                type="text"
                dir="ltr"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Next.js, Supabase, Tailwind"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                رابط المعاينة الحية (Live Demo URL)
              </label>
              <input
                type="url"
                dir="ltr"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://my-project.vercel.app"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--text-secondary)]">
                رابط GitHub (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              />
            </div>
          </div>

          {isAdmin && (
            <div className="grid gap-3 rounded-xl border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-[var(--danger)]">
                  اسم صاحب المشروع الحقيقي
                </label>
                <input
                  type="text"
                  value={realCreatorName}
                  onChange={(e) => setRealCreatorName(e.target.value)}
                  placeholder="الاسم الكامل لصاحب المشروع"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--danger)]">
                  رابط المشروع / صفحة التواصل (GitHub / Live / Telegram)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={adminContactUrl}
                  onChange={(e) => setAdminContactUrl(e.target.value)}
                  placeholder="https://t.me/... أو https://..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري رفع الصور ونشر المشروع...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                نشر المشروع في المعرض
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
