import type { UserRole } from "@/types/unify";

export type ParsedUniversityEmail =
  | {
      valid: true;
      email: string;
      domain: "etu.lagh-univ.dz" | "lagh-univ.dz";
      role: UserRole;
      fullName: string;
    }
  | {
      valid: false;
      email: string;
      error: string;
    };

const STUDENT_DOMAIN = "etu.lagh-univ.dz";
const PROFESSOR_DOMAIN = "lagh-univ.dz";

function formatNameToken(rawToken: string): string {
  const cleaned = rawToken.replace(/\d+$/g, "").trim();
  if (!cleaned) return "";

  const capitalized =
    cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();

  return cleaned.length === 1 ? `${capitalized}.` : capitalized;
}

/**
 * Pure, deterministic parser for Amar Telidji University of Laghouat emails.
 * Accepts only @etu.lagh-univ.dz (student) and @lagh-univ.dz (professor).
 */
export function parseUniversityEmail(rawEmail: string): ParsedUniversityEmail {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized || !normalized.includes("@")) {
    return {
      valid: false,
      email: normalized,
      error: "يرجى إدخال بريد إلكتروني جامعي صحيح.",
    };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2) {
    return {
      valid: false,
      email: normalized,
      error: "صيغة البريد الإلكتروني غير صالحة.",
    };
  }

  const [localPart, domain] = parts;
  if (!localPart || !domain) {
    return {
      valid: false,
      email: normalized,
      error: "يرجى التحقق من اسم المستخدم والنطاق الجامعي.",
    };
  }

  let role: UserRole | null = null;
  if (domain === STUDENT_DOMAIN) {
    role = "student";
  } else if (domain === PROFESSOR_DOMAIN) {
    role = "professor";
  }

  if (!role) {
    return {
      valid: false,
      email: normalized,
      error:
        "عذراً، يُسمح فقط بالبريد الجامعي الرسمي (@etu.lagh-univ.dz للطلبة أو @lagh-univ.dz للأساتذة).",
    };
  }

  const tokens = localPart
    .split(/[._-]+/)
    .map(formatNameToken)
    .filter(Boolean);

  if (tokens.length === 0) {
    return {
      valid: false,
      email: normalized,
      error: "تعذر استخراج الاسم من البريد الجامعي.",
    };
  }

  return {
    valid: true,
    email: normalized,
    domain: domain as "etu.lagh-univ.dz" | "lagh-univ.dz",
    role,
    fullName: tokens.join(" "),
  };
}
