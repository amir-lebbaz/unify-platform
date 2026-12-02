import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findLostFoundMatches, normalizeArabicText } from "../lostFoundMatcher.ts";
import type { LostItem } from "../../types/unify.ts";

const baseItem: LostItem = {
  id: "1",
  title: "شاحن Lenovo أسود",
  description: "نسيته في قاعة الأعمال التطبيقية",
  item_type: "LOST",
  location: "Labo Info 02",
  contact_info: "0555-00-00-00",
  image_url: null,
  status: "ACTIVE",
  latitude: null,
  longitude: null,
  author_id: "u1",
  author_name: "Amir",
  category: "ELECTRONICS",
  resolved_at: null,
  created_at: "2026-12-02T10:00:00Z",
};

describe("lostFoundMatcher", () => {
  it("normalizes Arabic alef, ta marbuta, and diacritics", () => {
    assert.equal(normalizeArabicText("أَخْذُ بِطَاقَةٍ"), "اخذ بطاقه");
  });

  it("matches by shared tokens even when GPS coordinates are NULL", () => {
    const foundSameTokens: LostItem = {
      ...baseItem,
      id: "2",
      item_type: "FOUND",
      title: "شاحن حاسوب Lenovo",
      location: "مخبر Labo Info",
      latitude: null,
      longitude: null,
    };
    const diffCategory: LostItem = {
      ...baseItem,
      id: "3",
      item_type: "FOUND",
      category: "KEYS",
      location: "Labo Info 02",
    };

    const matches = findLostFoundMatches(baseItem, [
      baseItem,
      foundSameTokens,
      diffCategory,
    ]);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].candidate.id, "2");
    assert.equal(matches[0].distanceMeters, null);
  });

  it("matches by 250m GPS proximity when both items have coordinates", () => {
    const lostGeo: LostItem = {
      ...baseItem,
      id: "10",
      location: "الساحة",
      latitude: 33.7754,
      longitude: 2.8266,
    };
    const foundNear: LostItem = {
      ...baseItem,
      id: "11",
      item_type: "FOUND",
      title: "سماعات لاسلكية",
      location: "قرب المدرج",
      latitude: 33.7758,
      longitude: 2.8269,
    };
    const foundFar: LostItem = {
      ...baseItem,
      id: "12",
      item_type: "FOUND",
      title: "سماعات",
      location: "مكان بعيد",
      latitude: 33.79,
      longitude: 2.85,
    };

    const matches = findLostFoundMatches(lostGeo, [
      lostGeo,
      foundNear,
      foundFar,
    ]);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].candidate.id, "11");
    assert.ok(
      matches[0].distanceMeters !== null && matches[0].distanceMeters <= 250
    );
  });
});
