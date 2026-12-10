import crypto from "node:crypto";
import { cookies } from "next/headers";
import { cleanEnv } from "@/lib/cleanEnv";

export const PROFESSOR_COOKIE_NAME = "unexus_prof_studio";

function getSigningSecret(): string {
  return (
    cleanEnv(process.env.PROFESSOR_SESSION_SECRET) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    "unexus-studio-prof-secret-v1"
  );
}

export function getExpectedProfessorPin(): string {
  return process.env.PROFESSOR_PIN || "2026";
}

export function createProfessorSessionToken(): string {
  const issuedAt = String(Date.now());
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(issuedAt)
    .digest("hex");
  return `${issuedAt}.${sig}`;
}

export function verifyProfessorSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  if (!issuedAt || !sig) return false;

  const ageMs = Date.now() - Number(issuedAt);
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 12 * 60 * 60 * 1000) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(issuedAt)
    .digest("hex");

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isProfessorSessionValid(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PROFESSOR_COOKIE_NAME)?.value;
  return verifyProfessorSessionToken(token);
}
