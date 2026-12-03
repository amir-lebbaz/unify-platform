"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";
import { ProfessorNav } from "@/components/ProfessorNav";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import {
  generateSampleCsv,
  parseTimetableCsv,
  type ParsedCsvTimetableRow,
} from "@/lib/csvTimetable";
import { supabase } from "@/lib/supabase";

export default function ProfessorImportPage() {
  const { refetch } = useLiveAcademicData();

  const [rawCsv, setRawCsv] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const parsedRows: ParsedCsvTimetableRow[] = useMemo(() => {
    if (!rawCsv.trim()) return [];
    return parseTimetableCsv(rawCsv);
  }, [rawCsv]);

  const validRows = useMemo(
    () => parsedRows.filter((row) => row.valid && row.data),
    [parsedRows]
  );

  const invalidCount = parsedRows.length - validRows.length;

  const handleDownloadSample = () => {
    const csv = generateSampleCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "unify-l2dd-timetable-template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFeedback(null);
    const text = await file.text();
    setRawCsv(text);
  };

  const handleImportValid = async () => {
    if (validRows.length === 0) return;
    setImporting(true);
    setFeedback(null);

    const payload = validRows
      .map((r) => r.data)
      .filter((d): d is NonNullable<ParsedCsvTimetableRow["data"]> =>
        Boolean(d)
      );

    const { error } = await supabase.from("timetables").insert(payload);

    setImporting(false);
    if (error) {
      setFeedback({
        type: "error",
        text: "تعذر استيراد الحصص: " + error.message,
      });
      return;
    }

    await refetch();
    setFeedback({
      type: "success",
      text: `تم استيراد ${payload.length} حصة بنجاح إلى جدول التوقيت الحي ✓`,
    });
    setRawCsv("");
    setFileName(null);
  };

  return (
    <div className="space-y-6">
      <ProfessorNav />

      {feedback && (
        <div
          className={`rounded-2xl border px-4 py-3 text-[14px] font-medium ${
            feedback.type === "success"
              ? "border-[#BFDBFE] bg-[#DBEAFE] text-[#2563EB]"
              : "border-[#FECACA] bg-[#FEE2E2] text-[#DC2626]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-[17px] font-bold text-[#0F2342]">
              <FileSpreadsheet className="h-5 w-5 text-[#2563EB]" />
              استيراد جدول التوقيت في 60 ثانية (CSV)
            </h2>
            <p className="mt-1 text-[14px] text-[#5B6E85]">
              ارفع ملف CSV أو الصق الصفوف مباشرة. يدعم النظام العربية والفرنسية/الإنجليزية للأيام والأوقات بصيغة{" "}
              <code dir="ltr" className="text-[#0F2342]">
                HH:MM
              </code>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EBF1F8] px-4 py-2 text-[13px] font-bold text-[#2563EB] transition hover:border-[#2563EB]"
          >
            <Download className="h-4 w-4" />
            تحميل قالب CSV جاهز
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCE6F2] bg-[#EBF1F8]/70 p-6 text-center transition hover:border-[#2563EB]">
            <Upload className="mb-2 h-6 w-6 text-[#2563EB]" />
            <span className="text-[14px] font-bold text-[#0F2342]">
              {fileName ? `الملف المختار: ${fileName}` : "اختر ملف CSV من جهازك"}
            </span>
            <span className="mt-1 text-[12px] text-[#5B6E85]">
              يدعم UTF-8 مع BOM (متوافق مع Excel)
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#5B6E85]">
              أو الصق محتوى CSV مباشرة هنا
            </label>
            <textarea
              dir="ltr"
              rows={5}
              value={rawCsv}
              onChange={(e) => {
                setRawCsv(e.target.value);
                setFeedback(null);
              }}
              placeholder="day_of_week,start_time,end_time,subject,module_code,session_type,group_number,room,professor_name&#10;Sunday,08:00,09:30,Algorithmique & Structures de Données 2,algo,Cours,ALL,Amphi A,د. منصوري"
              className="w-full rounded-xl border border-[#DCE6F2] bg-[#F3F7FB] p-3 font-mono text-[12px] text-[#0F2342] placeholder:text-[#7A8999]/60 focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {parsedRows.length > 0 && (
        <section className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-bold text-[#0F2342]">
                معاينة الصفوف ({parsedRows.length})
              </h3>
              <span className="tabular-nums rounded-full bg-[#DBEAFE] px-3 py-0.5 text-[12px] font-bold text-[#2563EB]">
                صالح: {validRows.length}
              </span>
              {invalidCount > 0 && (
                <span className="tabular-nums rounded-full bg-[#FEE2E2] px-3 py-0.5 text-[12px] font-bold text-[#DC2626]">
                  أخطاء: {invalidCount}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={validRows.length === 0 || importing}
              onClick={handleImportValid}
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-[13px] font-bold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              استيراد الصفوف الصالحة ({validRows.length})
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#DCE6F2]">
            <table className="w-full min-w-[680px] text-right text-[13px]">
              <thead className="bg-[#EBF1F8] text-[#5B6E85]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">الحالة</th>
                  <th className="px-3 py-2.5 font-semibold">اليوم والتوقيت</th>
                  <th className="px-3 py-2.5 font-semibold">المقياس</th>
                  <th className="px-3 py-2.5 font-semibold">النوع / الفوج</th>
                  <th className="px-3 py-2.5 font-semibold">القاعة / الأستاذ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F2] bg-[#F3F7FB]">
                {parsedRows.map((row) => (
                  <tr key={row.rowNumber}>
                    <td className="tabular-nums px-3 py-2.5 text-[#5B6E85]">
                      {row.rowNumber}
                    </td>
                    <td className="px-3 py-2.5">
                      {row.valid ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[12px] font-bold text-[#2563EB]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          صالح
                        </span>
                      ) : (
                        <div className="space-y-0.5 text-[12px] text-[#DC2626]">
                          <span className="inline-flex items-center gap-1 font-bold">
                            <AlertCircle className="h-3.5 w-3.5" />
                            خطأ
                          </span>
                          <p>{row.errors.join(" · ")}</p>
                        </div>
                      )}
                    </td>
                    <td className="tabular-nums px-3 py-2.5 text-[#0F2342]">
                      {row.data
                        ? `${row.data.day_of_week} · ${row.data.start_time} - ${row.data.end_time}`
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-[#0F2342]">
                      {row.data ? row.data.subject : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-[#2563EB]">
                      {row.data
                        ? `${row.data.session_type} · ${
                            row.data.group_number === "ALL"
                              ? "الجميع"
                              : `فوج ${row.data.group_number}`
                          }`
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-[#5B6E85]">
                      {row.data
                        ? `${row.data.room} · ${row.data.professor}`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
