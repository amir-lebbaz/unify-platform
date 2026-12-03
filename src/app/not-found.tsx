import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { UnexusLogo } from "@/components/UnexusLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex items-center justify-center rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-5 py-3 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]">
        <UnexusLogo size="md" />
      </div>
      <div className="tabular-nums text-5xl font-bold tracking-tight text-[var(--primary)]">
        404
      </div>
      <h1 className="mt-2 text-xl font-bold text-[var(--text-primary)]">
        الصفحة غير موجودة
      </h1>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-[var(--text-secondary)]">
        عذراً، لم نتمكن من العثور على الصفحة المطلوبة في منصة Unexus الجامعية.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
      >
        العودة إلى الرئيسية
        <ArrowUpLeft className="h-4 w-4" />
      </Link>
    </div>
  );
}
