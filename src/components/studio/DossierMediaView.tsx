"use client";

import React, { useRef, useState } from "react";
import {
  BookOpenCheck,
  Code2,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  Loader2,
  PlayCircle,
  Trash2,
  X,
} from "lucide-react";
import { compressLandmarkImage } from "@/lib/compressImage";
import {
  toEmbeddablePdfUrl,
  type ProjectDossier,
  type ProjectPhoto,
} from "@/lib/projectScheduler";

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 100 * 1024;
const MAX_REPORT_CHARS = 10000;

const SECTION_TEMPLATES = [
  {
    label: "المقدمة والإشكالية",
    snippet: "\n\n## المقدمة والإشكالية\nصف المشكلة الجامعية أو التقنية التي يعالجها المشروع...",
  },
  {
    label: "الأهداف والمنهجية",
    snippet: "\n\n## الأهداف والمنهجية\n- الهدف الأول...\n- المنهجية المعتمدة (AON / RACI / WBS)...",
  },
  {
    label: "الهندسة التقنية",
    snippet: "\n\n## الهندسة التقنية\nالتقنيات المستعملة وهيكلة النظام...",
  },
  {
    label: "النتائج والخاتمة",
    snippet: "\n\n## النتائج والخاتمة\nأهم النتائج المحققة وآفاق التطوير...",
  },
] as const;

export function DossierMediaView({
  dossier,
  onChange,
  canEdit = true,
}: {
  dossier: ProjectDossier;
  onChange: (next: ProjectDossier) => void;
  canEdit?: boolean;
}) {
  const [editMode, setEditMode] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<ProjectPhoto | null>(null);
  const [showInlinePdf, setShowInlinePdf] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveEdit = canEdit && editMode;
  const embedPdfUrl = toEmbeddablePdfUrl(dossier.pdfUrl ?? "");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError(null);

    const remainingSlots = MAX_PHOTOS - dossier.photos.length;
    if (remainingSlots <= 0) {
      setPhotoError("الحد الأقصى هو 3 صور فقط لكل مشروع.");
      return;
    }

    setUploading(true);
    try {
      const added: ProjectPhoto[] = [];
      const selected = Array.from(files).slice(0, remainingSlots);
      for (const file of selected) {
        const res = await compressLandmarkImage(file, 800, 0.65, MAX_PHOTO_BYTES);
        added.push({
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: res.dataUrl,
          caption: file.name.replace(/\.[^.]+$/, ""),
          sizeKb: res.sizeKb,
        });
      }
      onChange({
        ...dossier,
        photos: [...dossier.photos, ...added],
      });
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "فشل ضغط الصورة المختارة."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const renderMarkdownBlocks = (text: string) => {
    const lines = text.split(/\r?\n/);
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-2" />;
      if (trimmed.startsWith("## ")) {
        return (
          <h4
            key={i}
            className="mt-4 border-b border-[var(--border)] pb-1.5 text-[16px] font-bold text-[var(--text-primary)] first:mt-0"
          >
            {trimmed.slice(3)}
          </h4>
        );
      }
      if (trimmed.startsWith("- ")) {
        return (
          <li key={i} className="mr-4 list-disc text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {trimmed.slice(2)}
          </li>
        );
      }
      return (
        <p key={i} className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {trimmed}
        </p>
      );
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[var(--card-shadow)]">
        <div>
          <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
            ملف المشروع الكامل (Dossier & Media Hub)
          </h3>
          <p className="text-[12px] text-[var(--text-secondary)]">
            الروابط الحية، معرض الصور (حتى 3 صور &lt; 100 KB)، عارض PDF الخارجي، والتقرير الأكاديمي
          </p>
        </div>

        {canEdit && (
          <div className="inline-flex rounded-[24px] border border-[var(--border)] bg-[var(--background)] p-1">
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className={`inline-flex items-center gap-1.5 rounded-[24px] px-3.5 py-1.5 text-[12px] font-semibold transition ${
                !editMode
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>وضع القراءة (Professor View)</span>
            </button>
            <button
              type="button"
              onClick={() => setEditMode(true)}
              className={`inline-flex items-center gap-1.5 rounded-[24px] px-3.5 py-1.5 text-[12px] font-semibold transition ${
                editMode
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>وضع التحرير</span>
            </button>
          </div>
        )}
      </div>

      {/* 1. Live Links Bar */}
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <h4 className="mb-3 text-[14px] font-bold text-[var(--text-primary)]">
          الروابط الحية (Live Links)
        </h4>
        {effectiveEdit ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط الموقع / التجربة الحية
              </label>
              <input
                type="url"
                dir="ltr"
                value={dossier.links.demoUrl ?? ""}
                onChange={(e) =>
                  onChange({
                    ...dossier,
                    links: { ...dossier.links, demoUrl: e.target.value },
                  })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط الكود (GitHub / Repo)
              </label>
              <input
                type="url"
                dir="ltr"
                value={dossier.links.repoUrl ?? ""}
                onChange={(e) =>
                  onChange({
                    ...dossier,
                    links: { ...dossier.links, repoUrl: e.target.value },
                  })
                }
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط العرض أو الفيديو
              </label>
              <input
                type="url"
                dir="ltr"
                value={dossier.links.videoUrl ?? ""}
                onChange={(e) =>
                  onChange({
                    ...dossier,
                    links: { ...dossier.links, videoUrl: e.target.value },
                  })
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {dossier.links.demoUrl ? (
              <a
                href={dossier.links.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[24px] bg-[var(--primary)] px-4 py-2 text-[12px] font-bold text-white hover:bg-[var(--primary-hover)]"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>فتح المشروع ↗</span>
              </a>
            ) : null}
            {dossier.links.repoUrl ? (
              <a
                href={dossier.links.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-4 py-2 text-[12px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>الكود المصدري (GitHub) ↗</span>
              </a>
            ) : null}
            {dossier.links.videoUrl ? (
              <a
                href={dossier.links.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-4 py-2 text-[12px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)]"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>فيديو / عرض تقديمي ↗</span>
              </a>
            ) : null}
            {!dossier.links.demoUrl &&
              !dossier.links.repoUrl &&
              !dossier.links.videoUrl && (
                <span className="text-[13px] text-[var(--text-secondary)]">
                  لم تتم إضافة روابط بعد.
                </span>
              )}
          </div>
        )}
      </div>

      {/* 2. Project Photo Gallery */}
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[14px] font-bold text-[var(--text-primary)]">
            معرض صور المشروع (
            <span className="tabular-nums">
              {dossier.photos.length}/{MAX_PHOTOS}
            </span>
            )
          </h4>
          {effectiveEdit && dossier.photos.length < MAX_PHOTOS && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--primary)] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>إضافة صورة (&lt; 100 KB)</span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {photoError && (
          <div className="mb-3 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[12px] text-[var(--danger)]">
            {photoError}
          </div>
        )}

        {effectiveEdit && dossier.photos.length < MAX_PHOTOS && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="mb-4 cursor-pointer rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] p-4 text-center text-[12px] text-[var(--text-secondary)] hover:border-[var(--primary)]"
          >
            اسحب الصور وأفلتها هنا أو اضغط للاختيار (WebP · أقصى عرض 800px · أقل من 100 KB)
          </div>
        )}

        {dossier.photos.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-6 text-center text-[13px] text-[var(--text-secondary)]">
            لا توجد صور مرفقة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {dossier.photos.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="block aspect-video w-full overflow-hidden bg-black/10"
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || "صورة المشروع"}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-200 hover:scale-105"
                  />
                </button>
                <div className="flex items-center justify-between gap-2 px-3 py-2">
                  {effectiveEdit ? (
                    <input
                      type="text"
                      value={photo.caption ?? ""}
                      onChange={(e) =>
                        onChange({
                          ...dossier,
                          photos: dossier.photos.map((p) =>
                            p.id === photo.id
                              ? { ...p, caption: e.target.value }
                              : p
                          ),
                        })
                      }
                      placeholder="وصف الصورة..."
                      className="min-w-0 flex-1 bg-transparent text-[11px] text-[var(--text-primary)] focus:outline-none"
                    />
                  ) : (
                    <span className="truncate text-[11px] text-[var(--text-secondary)]">
                      {photo.caption || "معاينة المشروع"}
                    </span>
                  )}
                  <div className="flex shrink-0 items-center gap-2">
                    {photo.sizeKb ? (
                      <span className="tabular-nums text-[10px] text-[var(--text-secondary)]">
                        {photo.sizeKb} KB
                      </span>
                    ) : null}
                    {effectiveEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...dossier,
                            photos: dossier.photos.filter(
                              (p) => p.id !== photo.id
                            ),
                          })
                        }
                        aria-label="حذف الصورة"
                        className="text-[var(--text-secondary)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. External PDF Viewer */}
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--primary)]" />
            <h4 className="text-[14px] font-bold text-[var(--text-primary)]">
              ملف التقرير PDF (رابط خارجي — 0 بايت تخزين)
            </h4>
          </div>
          {embedPdfUrl && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowInlinePdf((v) => !v)}
                className="rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--text-primary)]"
              >
                {showInlinePdf ? "إخفاء المعاينة" : "معاينة مباشرة"}
              </button>
              <a
                href={dossier.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[24px] bg-[var(--primary)] px-3 py-1 text-[11px] font-bold text-white"
              >
                <span>فتح في تبويب جديد</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>

        {effectiveEdit && (
          <div className="mb-3">
            <input
              type="url"
              dir="ltr"
              value={dossier.pdfUrl ?? ""}
              onChange={(e) => onChange({ ...dossier, pdfUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/.../view"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-[12px] text-[var(--text-primary)]"
            />
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              يتم تحويل روابط Google Drive (/view) تلقائياً إلى (/preview) للعرض المباشر.
            </p>
          </div>
        )}

        {embedPdfUrl ? (
          showInlinePdf && (
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]">
              <iframe
                src={embedPdfUrl}
                title="معاينة ملف التقرير PDF"
                loading="lazy"
                className="h-full w-full border-0"
              />
            </div>
          )
        ) : (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5 text-center text-[13px] text-[var(--text-secondary)]">
            لم يتم ربط ملف PDF خارجي بعد.
          </div>
        )}
      </div>

      {/* 4. Built-in Academic Report Editor */}
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-[var(--primary)]" />
            <h4 className="text-[14px] font-bold text-[var(--text-primary)]">
              التقرير الأكاديمي المكتوب
            </h4>
          </div>
          <span className="tabular-nums text-[11px] text-[var(--text-secondary)]">
            {dossier.reportMarkdown.length} / {MAX_REPORT_CHARS} حرف
          </span>
        </div>

        {effectiveEdit ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-secondary)]">قوالب جاهزة:</span>
              {SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...dossier,
                      reportMarkdown: (dossier.reportMarkdown + tpl.snippet).slice(
                        0,
                        MAX_REPORT_CHARS
                      ),
                    })
                  }
                  className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]"
                >
                  + {tpl.label}
                </button>
              ))}
            </div>
            <textarea
              rows={10}
              maxLength={MAX_REPORT_CHARS}
              value={dossier.reportMarkdown}
              onChange={(e) =>
                onChange({ ...dossier, reportMarkdown: e.target.value })
              }
              placeholder="اكتب التقرير الأكاديمي هنا باستخدام عناوين ## ..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3.5 text-[13px] leading-relaxed text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5">
            {dossier.reportMarkdown.trim().length > 0 ? (
              <div className="space-y-1.5">
                {renderMarkdownBlocks(dossier.reportMarkdown)}
              </div>
            ) : (
              <p className="text-[13px] text-[var(--text-secondary)]">
                لا يوجد تقرير مكتوب بعد.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <span className="text-[14px] font-bold text-[var(--text-primary)]">
                {lightboxPhoto.caption || "صورة المشروع"}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="إغلاق"
                className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--primary-light)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.caption || "صورة المشروع"}
              className="max-h-[75vh] w-full bg-black object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
