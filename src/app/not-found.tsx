import Link from "next/link";
import { ArrowUpLeft, GraduationCap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(234,239,237,0.12)] bg-[#1A2428] text-[#76A87E]">
        <GraduationCap className="h-7 w-7" />
      </div>
      <div className="tabular-nums text-5xl font-bold tracking-tight text-[#D6B47E]">
        404
      </div>
      <h1 className="mt-2 text-xl font-bold text-[#EAEFED]">
        الصفحة غير موجودة
      </h1>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[#8F9FA3]">
        عذراً، لم نتمكن من العثور على الصفحة المطلوبة في منصة Unify الجامعية.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#76A87E] px-6 py-2.5 text-[14px] font-bold text-[#0F1714] transition hover:bg-[#88B890]"
      >
        العودة إلى الرئيسية
        <ArrowUpLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}
