import { haversineMeters } from "./campusGeo.ts";
import type { LostItem } from "../types/unify.ts";

export interface LostFoundMatch {
  candidate: LostItem;
  score: number;
  distanceMeters: number | null;
  reason: string;
}

const STOP_WORDS = new Set([
  "في",
  "من",
  "على",
  "عن",
  "الى",
  "إلى",
  "قاعه",
  "قاعة",
  "مدخل",
  "بجانب",
  "قرب",
  "مع",
  "تم",
  "العثور",
  "فقدان",
  "غرض",
  "the",
  "and",
  "near",
]);

export function normalizeArabicText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

function tokenize(input: string): string[] {
  const norm = normalizeArabicText(input);
  return norm
    .split(/[\s,.;:!?()\-_/\\]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

/**
 * Finds potential matches for a given ACTIVE LostItem against opposite-type ACTIVE items
 * sharing the same category + either <= 250m GPS proximity or shared location/title tokens.
 */
export function findLostFoundMatches(
  target: LostItem,
  allItems: LostItem[]
): LostFoundMatch[] {
  if (target.status !== "ACTIVE") return [];

  const oppositeType = target.item_type === "LOST" ? "FOUND" : "LOST";
  const targetTokens = new Set([
    ...tokenize(target.title),
    ...tokenize(target.location),
  ]);

  const matches: LostFoundMatch[] = [];

  for (const candidate of allItems) {
    if (
      candidate.id === target.id ||
      candidate.status !== "ACTIVE" ||
      candidate.item_type !== oppositeType ||
      candidate.category !== target.category
    ) {
      continue;
    }

    // Safeguard 2: Null-safe GPS proximity check
    let distanceMeters: number | null = null;
    if (
      target.latitude != null &&
      target.longitude != null &&
      candidate.latitude != null &&
      candidate.longitude != null
    ) {
      distanceMeters = haversineMeters(
        target.latitude,
        target.longitude,
        candidate.latitude,
        candidate.longitude
      );
    }

    const candTokens = new Set([
      ...tokenize(candidate.title),
      ...tokenize(candidate.location),
    ]);

    let sharedTokens = 0;
    for (const tok of targetTokens) {
      if (candTokens.has(tok)) sharedTokens++;
    }

    const withinGeo = distanceMeters !== null && distanceMeters <= 250;
    const hasTextMatch = sharedTokens >= 1;

    if (!withinGeo && !hasTextMatch) continue;

    let score = sharedTokens * 20;
    if (withinGeo && distanceMeters !== null) {
      score += Math.max(10, 100 - Math.floor(distanceMeters / 3));
    }

    const reason = withinGeo
      ? `نفس الفئة · على بُعد ${distanceMeters} م`
      : "نفس الفئة والموقع أو الوصف";

    matches.push({
      candidate,
      score,
      distanceMeters,
      reason,
    });
  }

  return matches.sort((a, b) => b.score - a.score);
}
