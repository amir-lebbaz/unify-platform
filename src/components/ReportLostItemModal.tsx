"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Crosshair, Loader2, UploadCloud, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import type {
  CampusLocation,
  LostItem,
  LostItemCategory,
  LostItemType,
} from "@/types/unify";
import { LOST_CATEGORY_LABELS } from "@/components/LostItemCard";

const MiniSatellitePicker = dynamic(
  () => import("@/components/MiniSatellitePicker"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-48 w-full items-center justify-center rounded-xl border border-[#1E293B] bg-[#0B1120] text-[#94A3B8]">
        <Loader2 className="h-5 w-5 animate-spin text-[#06B6D4]" />
      </div>
    ),
  }
);

const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface ReportLostItemModalProps {
  open: boolean;
  campusLocations: CampusLocation[];
  onClose: () => void;
  onCreated: (item: LostItem) => void;
}

export function ReportLostItemModal({
  open,
  campusLocations,
  onClose,
  onCreated,
}: ReportLostItemModalProps) {
  const { user, profile } = useAuth();

  const [itemType, setItemType] = useState<LostItemType>("LOST");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<LostItemCategory>("ELECTRONICS");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Safeguard 3: Revoke object URL on replacement or modal close
  const clearPreview = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreviewUrl(null);
    setFile(null);
  };

  useEffect(() => {
    if (!open) {
      clearPreview();
    }
  }, [open]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const chosen = e.target.files?.[0];
    if (!chosen) return;

    if (!chosen.type.startsWith("image/")) {
      setError("يُسمح برفع ملفات الصور فقط (PNG, JPG, WebP).");
      return;
    }
    if (chosen.size > MAX_FILE_BYTES) {
      setError("حجم الصورة يتجاوز الحد المسموح (5MB).");
      return;
    }

    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
    }
    const url = URL.createObjectURL(chosen);
    previewRef.current = url;
    setFile(chosen);
    setPreviewUrl(url);
  };

  const handleUseCurrentGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("المتصفح لا يدعم تحديد الموقع، يرجى النقر على الخريطة.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setError("تعذر الوصول إلى GPS، يمكنك النقر مباشرة على الخريطة.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleQuickPickLocation = (loc: CampusLocation) => {
    setLocationText(loc.name);
    if (loc.latitude != null && loc.longitude != null) {
      setCoords({ lat: loc.latitude, lng: loc.longitude });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setError("يجب تسجيل الدخول لنشر بلاغ.");
      return;
    }

    setSubmitting(true);
    let uploadedImageUrl: string | null = null;

    if (file) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("lost-items-images")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (uploadErr) {
        setSubmitting(false);
        setError("تعذر رفع الصورة: " + uploadErr.message);
        return;
      }

      const { data: pub } = supabase.storage
        .from("lost-items-images")
        .getPublicUrl(filePath);
      uploadedImageUrl = pub.publicUrl;
    }

    const { data, error: insertErr } = await supabase
      .from("lost_items")
      .insert({
        title: title.trim(),
        description: description.trim(),
        item_type: itemType,
        category,
        location: locationText.trim(),
        contact_info: contactInfo.trim(),
        image_url: uploadedImageUrl,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        author_id: user.id,
        author_name: profile?.full_name ?? "طالب جامعي",
        status: "ACTIVE",
      })
      .select("*")
      .single();

    setSubmitting(false);

    if (insertErr || !data) {
      setError("تعذر نشر البلاغ: " + (insertErr?.message ?? "خطأ غير معروف"));
      return;
    }

    onCreated(data as LostItem);
    setTitle("");
    setDescription("");
    setLocationText("");
    setContactInfo("");
    setCoords(null);
    clearPreview();
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0B1120]/85 p-3 backdrop-blur-sm sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#1E293B] bg-[#111827] p-5 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#1E293B] pb-3">
          <h2 className="text-lg font-bold text-[#F1F5F9]">
            + الإبلاغ عن مفقود / موجود
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#1E293B] bg-[#0B1120] p-1.5 text-[#94A3B8] hover:text-[#F1F5F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Segmented Switch */}
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-[#1E293B] bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => setItemType("LOST")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                itemType === "LOST"
                  ? "bg-rose-500 text-white"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              أضعت غرضاً (مفقود)
            </button>
            <button
              type="button"
              onClick={() => setItemType("FOUND")}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                itemType === "FOUND"
                  ? "bg-emerald-500 text-[#0B1120]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              وجدت غرضاً (موجود)
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[#94A3B8]">
                اسم الغرض
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: مفاتيح سيارة / بطاقة طالب"
                className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[#94A3B8]">
                الفئة
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as LostItemCategory)
                }
                className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F1F5F9]"
              >
                {(Object.keys(LOST_CATEGORY_LABELS) as LostItemCategory[]).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {LOST_CATEGORY_LABELS[cat]}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#94A3B8]">
              التفاصيل والوصف
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اللون، العلامة المميزة، التوقيت التقريبي..."
              className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          {/* Photo Uploader */}
          <div>
            <label className="mb-1 block font-semibold text-[#94A3B8]">
              صورة الغرض (اختياري · بحد أقصى 5MB)
            </label>
            {previewUrl ? (
              <div className="relative aspect-video w-48 overflow-hidden rounded-xl border border-[#1E293B]">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearPreview}
                  className="absolute left-1.5 top-1.5 rounded-full bg-black/75 p-1 text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#06B6D4]/40 bg-[#0B1120] p-3 text-[#F1F5F9] transition hover:border-[#06B6D4]">
                <UploadCloud className="h-4 w-4 text-[#06B6D4]" />
                <span>اختر صورة (PNG, JPG, WebP)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Location + Quick-Pick Campus Chips */}
          <div className="space-y-2">
            <label className="block font-semibold text-[#94A3B8]">
              المكان التقريبي
            </label>
            <input
              type="text"
              required
              value={locationText}
              onChange={(e) => setLocationText(e.target.value)}
              placeholder="مثال: مدخل Amphi A أو Labo Info 02"
              className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
            />
            {campusLocations.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {campusLocations.slice(0, 6).map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleQuickPickLocation(loc)}
                    className="rounded-full border border-[#1E293B] bg-[#0B1120] px-2.5 py-1 text-[11px] text-[#94A3B8] transition hover:border-[#06B6D4] hover:text-[#06B6D4]"
                  >
                    {loc.room_code || loc.name.split("—")[0].trim()}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mini Satellite Pin-Drop Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#94A3B8]">
                تحديد الموقع الدقيق على القمر الصناعي (انقر على الخريطة)
              </label>
              <button
                type="button"
                onClick={handleUseCurrentGps}
                className="inline-flex items-center gap-1 rounded-lg border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-2.5 py-1 text-[11px] font-bold text-[#06B6D4]"
              >
                <Crosshair className="h-3 w-3" />
                موقعي الحالي (GPS)
              </button>
            </div>
            <MiniSatellitePicker value={coords} onChange={setCoords} />
            {coords && (
              <p dir="ltr" className="text-[11px] text-[#06B6D4]">
                Pin: {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#94A3B8]">
              وسيلة التواصل (رقم الهاتف أو معرف تيليغرام @username)
            </label>
            <input
              type="text"
              required
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="0661-00-00-00 أو @username"
              className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-3 text-sm font-bold text-[#0B1120] transition hover:bg-cyan-400 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري نشر البلاغ...
              </>
            ) : (
              "نشر البلاغ الآن"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
