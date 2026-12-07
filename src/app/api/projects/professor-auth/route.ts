import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  createProfessorSessionToken,
  getExpectedProfessorPin,
  isProfessorSessionValid,
  PROFESSOR_COOKIE_NAME,
} from "@/lib/studioAuthCookie";

export async function GET() {
  const unlocked = await isProfessorSessionValid();
  return NextResponse.json({ unlocked });
}

export async function POST(req: Request) {
  let body: { pin?: string } = {};
  try {
    body = (await req.json()) as { pin?: string };
  } catch {
    return NextResponse.json({ error: "طلب غير صالح." }, { status: 400 });
  }

  const submittedPin = String(body.pin ?? "").trim();
  const expectedPin = getExpectedProfessorPin();

  const a = Buffer.from(submittedPin, "utf8");
  const b = Buffer.from(expectedPin, "utf8");
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return NextResponse.json({ error: "رمز غير صحيح" }, { status: 401 });
  }

  const token = createProfessorSessionToken();
  const res = NextResponse.json({ unlocked: true });
  res.cookies.set(PROFESSOR_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ unlocked: false });
  res.cookies.set(PROFESSOR_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
