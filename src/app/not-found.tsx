import Link from "next/link";
import { GraduationCap, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#06B6D4]">
        <GraduationCap className="h-8 w-8" />
      </div>
      <div className="text-4xl font-bold text-[#06B6D4]">404</div>
      <h1 className="mt-2 text-xl font-bold text-[#F1F5F9]">
        الصفحة غير موجودة
      </h1>
      <p className="mt-1.5 max-w-md text-sm text-[#94A3B8]">
        عذراً، لم نتمكن من العثور على الصفحة المطلوبة في منصة Unify الجامعية.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#06B6D4] px-5 py-2.5 text-sm font-bold text-[#0B1120] transition hover:bg-cyan-400"
      >
        <Home className="h-4 w-4" />
        العودة إلى الرئيسية
      </Link>
    </div>
  );
}
