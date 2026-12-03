import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { UnexusLogo } from "@/components/UnexusLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex items-center justify-center rounded-2xl border border-[#DCE6F2] bg-white px-5 py-3 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]">
        <UnexusLogo size="md" />
      </div>
      <div className="tabular-nums text-5xl font-bold tracking-tight text-[#2563EB]">
        404
      </div>
      <h1 className="mt-2 text-xl font-bold text-[#0F2342]">
        الصفحة غير موجودة
      </h1>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[#5B6E85]">
        عذراً، لم نتمكن من العثور على الصفحة المطلوبة في منصة Unexus الجامعية.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 text-[14px] font-bold text-white transition hover:bg-[#1D4ED8]"
      >
        العودة إلى الرئيسية
        <ArrowUpLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}
