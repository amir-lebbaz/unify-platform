"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ProfessorIndexPage() {
  const router = useRouter();
  const { profile, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!profile) {
      router.replace("/login");
    } else if (profile.role !== "professor") {
      router.replace("/");
    } else {
      router.replace("/professor/alerts");
    }
  }, [loading, profile, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-[var(--text-secondary)]">
      <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
    </div>
  );
}
