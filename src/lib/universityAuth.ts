import type { UserRole } from "@/types/unify";

export type ParsedUniversityEmail =
  | {
      valid: true;
      email: string;
      domain: string;
      role: UserRole;
      fullName: string;
    }
  | {
      valid: false;
      email: string;
      error: string;
    };

function formatNameToken(rawToken: string): string {
  const cleaned = rawToken.replace(/\d+$/g, "").trim();
  if (!cleaned) return "";

  const capitalized =
    cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();

  return cleaned.length === 1 ? `${capitalized}.` : capitalized;
}

/**
 * Pure, deterministic parser for user emails.
 * Accepts @lagh-univ.dz, @etu.lagh-univ.dz, and standard personal emails.
 * Every new signup strictly defaults to role: "student" (never auto-assigns professor).
 */
export function parseUniversityEmail(rawEmail: string): ParsedUniversityEmail {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return {
      valid: false,
      email: normalized,
      error: "يرجى إدخال بريد إلكتروني صالح.",
    };
  }

  const [localPart, domain] = normalized.split("@");
  if (!localPart || !domain) {
    return {
      valid: false,
      email: normalized,
      error: "يرجى التحقق من صيغة البريد الإلكتروني.",
    };
  }

  const tokens = localPart
    .split(/[._-]+/)
    .map(formatNameToken)
    .filter(Boolean);

  const fullName = tokens.length > 0 ? tokens.join(" ") : localPart;

  return {
    valid: true,
    email: normalized,
    domain,
    role: "student",
    fullName,
  };
}
