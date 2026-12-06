import type { CampusLocation, LocationCategory } from "@/types/unify";

export interface LockedCampusLandmark
  extends Omit<CampusLocation, "x_percent" | "y_percent" | "updated_at"> {
  latitude: number;
  longitude: number;
  verified_gps: true;
  slug: string;
  photoUrl: string;
  category: LocationCategory;
  x_percent?: number;
  y_percent?: number;
  updated_at?: string;
}

export const LOCKED_CAMPUS_LANDMARKS: readonly LockedCampusLandmark[] = [
  {
    "id": "397bb209-92c2-4885-b612-539d35d6cd80",
    "name": "amphi  sport A",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7794895461022,
    "longitude": 2.82592445611954,
    "verified_gps": true,
    "slug": "amphi-sport-a",
    "photoUrl": "/campus-photos/amphi-sport-a.webp"
  },
  {
    "id": "2e35ee68-36ea-4cc4-abc3-3ea27e118925",
    "name": "amphi  sport B",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7795006931416,
    "longitude": 2.82558649778366,
    "verified_gps": true,
    "slug": "amphi-sport-b",
    "photoUrl": "/campus-photos/amphi-sport-b.webp"
  },
  {
    "id": "e1700322-4a9c-4b83-b2dd-d4ed459cd9a2",
    "name": "ST",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7740919792177,
    "longitude": 2.82555431127548,
    "verified_gps": true,
    "slug": "st-building",
    "photoUrl": "/campus-photos/st-building.webp"
  },
  {
    "id": "25e9ca41-ef17-4b46-8dbe-18aad47057e8",
    "name": "البوابة الخلفية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7793045050361,
    "longitude": 2.82637238502502,
    "verified_gps": true,
    "slug": "back-gate",
    "photoUrl": "/campus-photos/back-gate.webp"
  },
  {
    "id": "8fd6f9b2-e6d7-4b0c-8e6b-f42cfd36796d",
    "name": "البوابة الرئيسية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7747215994587,
    "longitude": 2.82718010349949,
    "verified_gps": true,
    "slug": "main-gate",
    "photoUrl": "/campus-photos/main-gate.webp"
  },
  {
    "id": "53961758-22f6-4782-8dfc-21a38a0033b0",
    "name": "المجمع الإداري",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7758590686615,
    "longitude": 2.82723865628339,
    "verified_gps": true,
    "slug": "admin-complex",
    "photoUrl": "/campus-photos/admin-complex.webp"
  },
  {
    "id": "7714939c-16eb-490a-bd37-b89ce953244e",
    "name": "المسبح",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7790927105542,
    "longitude": 2.82535314559937,
    "verified_gps": true,
    "slug": "swimming-pool",
    "photoUrl": "/campus-photos/swimming-pool.webp"
  },
  {
    "id": "848b68d4-e1f3-493f-9935-f092a8365fea",
    "name": "المطعم",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7762691056692,
    "longitude": 2.82467722892761,
    "verified_gps": true,
    "slug": "university-restaurant",
    "photoUrl": "/campus-photos/university-restaurant.webp"
  },
  {
    "id": "4713f798-8b6d-49c7-bdf2-b59a6b2680ad",
    "name": "المكتبة المركزية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7754547799022,
    "longitude": 2.8260438144207,
    "verified_gps": true,
    "slug": "central-library",
    "photoUrl": "/campus-photos/central-library.webp"
  },
  {
    "id": "0273b182-2129-4ebf-947a-848ed7939b81",
    "name": "الملعب",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.778262248191,
    "longitude": 2.82388865947723,
    "verified_gps": true,
    "slug": "stadium",
    "photoUrl": "/campus-photos/stadium.webp"
  },
  {
    "id": "d96c9849-14d2-4f99-b58c-13fdfbe82562",
    "name": "النادي",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7754207798216,
    "longitude": 2.8265842795372,
    "verified_gps": true,
    "slug": "student-club",
    "photoUrl": "/campus-photos/student-club.webp"
  },
  {
    "id": "5653af7a-9e67-4d9b-9f37-250bd52ca2ac",
    "name": "دار المقاولاتية",
    "category": "ADMIN",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": "دار المقاولاتية",
    "latitude": 33.7749822263431,
    "longitude": 2.82613098621368,
    "verified_gps": true,
    "slug": "entrepreneurship-house",
    "photoUrl": "/campus-photos/entrepreneurship-house.webp"
  },
  {
    "id": "5ed4acae-abc2-4eb5-92c0-cc2828391bbd",
    "name": "كلية الرياضيات والاعلام الالي",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7771151936461,
    "longitude": 2.82761156558991,
    "verified_gps": true,
    "slug": "faculty-math-cs",
    "photoUrl": "/campus-photos/faculty-math-cs.webp"
  },
  {
    "id": "e8b4c85e-9078-4ea0-8ab9-8fbb16cb9b89",
    "name": "كلية العلوم -المجمع البيداغوجي_B",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7754876296634,
    "longitude": 2.82791592848028,
    "verified_gps": true,
    "slug": "faculty-sciences-b",
    "photoUrl": "/campus-photos/faculty-sciences-b.webp"
  },
  {
    "id": "dd67d270-bbe1-4d6c-b0d1-55c313bdea4f",
    "name": "كلية العلوم المجمع البيداغوجي_A",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7764084487962,
    "longitude": 2.82661914825439,
    "verified_gps": true,
    "slug": "faculty-sciences-a",
    "photoUrl": "/campus-photos/faculty-sciences-a.webp"
  },
  {
    "id": "d02ee385-8350-468f-9445-3dbc53a03896",
    "name": "مبنى إداري",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7747335609088,
    "longitude": 2.82653852819737,
    "verified_gps": true,
    "slug": "admin-building",
    "photoUrl": "/campus-photos/admin-building.webp"
  },
  {
    "id": "d6a405e4-3eae-493d-946a-d8e5bd5008fc",
    "name": "مجمع مخابر قسم الهندسة الميكانيكية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7763257694873,
    "longitude": 2.82869028370702,
    "verified_gps": true,
    "slug": "mechanical-eng-labs",
    "photoUrl": "/campus-photos/mechanical-eng-labs.webp"
  },
  {
    "id": "c109a422-3c14-4006-9470-7ae96200517a",
    "name": "مدرج",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7766256736994,
    "longitude": 2.82810322476923,
    "verified_gps": true,
    "slug": "amphi-main",
    "photoUrl": "/campus-photos/amphi-main.webp"
  },
  {
    "id": "9032a221-0e57-4dba-aee8-d21030cff95c",
    "name": "مدرج_A",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7769797714896,
    "longitude": 2.82698340651067,
    "verified_gps": true,
    "slug": "amphi-a",
    "photoUrl": "/campus-photos/amphi-a.webp"
  },
  {
    "id": "fae079c8-b576-4e68-9769-b761d60ec722",
    "name": "مدرج_B",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7768299352096,
    "longitude": 2.82715687226731,
    "verified_gps": true,
    "slug": "amphi-b",
    "photoUrl": "/campus-photos/amphi-b.webp"
  },
  {
    "id": "37029ab5-b097-4d56-8b1a-d5c5a81a790d",
    "name": "مدرج_C",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7767094959721,
    "longitude": 2.82732859528628,
    "verified_gps": true,
    "slug": "amphi-c",
    "photoUrl": "/campus-photos/amphi-c.webp"
  },
  {
    "id": "6109626c-d2fc-45a6-a6d0-c821034421fc",
    "name": "مدرج_D",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7765085729184,
    "longitude": 2.82765051185192,
    "verified_gps": true,
    "slug": "amphi-d",
    "photoUrl": "/campus-photos/amphi-d.webp"
  },
  {
    "id": "6a98c208-f3b8-4219-b5c9-e0f2f966961c",
    "name": "مدرج_E",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.776389447628,
    "longitude": 2.82782149019728,
    "verified_gps": true,
    "slug": "amphi-e",
    "photoUrl": "/campus-photos/amphi-e.webp"
  },
  {
    "id": "58f5fa61-fe19-4f5e-b83c-d166f56c8108",
    "name": "مدرج_F",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7762725085523,
    "longitude": 2.82800288254662,
    "verified_gps": true,
    "slug": "amphi-f",
    "photoUrl": "/campus-photos/amphi-f.webp"
  },
  {
    "id": "eba603c1-678a-4e5b-be21-c27030a637e0",
    "name": "مدرج_G",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7768047750886,
    "longitude": 2.82795219541449,
    "verified_gps": true,
    "slug": "amphi-g",
    "photoUrl": "/campus-photos/amphi-g.webp"
  },
  {
    "id": "972d43eb-f954-4291-887b-3819435ae9a6",
    "name": "مصلى الذكور",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7755092501939,
    "longitude": 2.82647000010852,
    "verified_gps": true,
    "slug": "male-prayer-room",
    "photoUrl": "/campus-photos/male-prayer-room.webp"
  },
  {
    "id": "3dd74c46-3c07-4087-ba23-aebe0f00678e",
    "name": "معهد العلوم وتقنيات النشاطات البدنية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7801160074668,
    "longitude": 2.82484352588654,
    "verified_gps": true,
    "slug": "sports-institute",
    "photoUrl": "/campus-photos/sports-institute.webp"
  },
  {
    "id": "693bb746-a673-4e1c-8065-fd6ab29e9713",
    "name": "مكتبة المعهد",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7794315814739,
    "longitude": 2.82476305961609,
    "verified_gps": true,
    "slug": "sports-institute-library",
    "photoUrl": "/campus-photos/sports-institute-library.webp"
  },
  {
    "id": "a7610f45-215a-472f-aac1-2e656875d781",
    "name": "نيابة رئاسة الجامعة المكلفة بالبحث العلمي",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7751617358039,
    "longitude": 2.82690930254139,
    "verified_gps": true,
    "slug": "vice-rectorate-research",
    "photoUrl": "/campus-photos/vice-rectorate-research.webp"
  },
  {
    "id": "ef059bea-3255-4497-a0fb-5a30199420f0",
    "name": "وحدة البحث في النباتات الطبية",
    "category": "AMPHI",
    "floor_or_zone": "الحرم الجامعي",
    "description": "موقع مضاف ميدانياً",
    "room_code": null,
    "latitude": 33.7761442540349,
    "longitude": 2.82242953777313,
    "verified_gps": true,
    "slug": "medicinal-plants-unit",
    "photoUrl": "/campus-photos/medicinal-plants-unit.webp"
  }
] as const;

const LANDMARK_BY_ID = new Map(LOCKED_CAMPUS_LANDMARKS.map((l) => [l.id, l]));
const LANDMARK_BY_NAME = new Map(LOCKED_CAMPUS_LANDMARKS.map((l) => [l.name.trim(), l]));

export function getLandmarkPhotoUrl(
  location: Pick<CampusLocation, "id" | "name" | "photo_url">
): string | null {
  if (location.photo_url && location.photo_url.trim().length > 0) {
    return location.photo_url.trim();
  }
  const byId = LANDMARK_BY_ID.get(location.id);
  if (byId) return byId.photoUrl;
  const byName = LANDMARK_BY_NAME.get(location.name.trim());
  return byName ? byName.photoUrl : null;
}
