import { inferModuleCode, MODULE_MAP } from "./l2ddModules.ts";
import type { DayOfWeek, SessionType, TargetGroup } from "../types/unify.ts";

export interface ParsedCsvTimetableRow {
  rowNumber: number;
  valid: boolean;
  errors: string[];
  data?: {
    day_of_week: DayOfWeek;
    start_time: string;
    end_time: string;
    subject: string;
    module_code: string;
    session_type: SessionType;
    group_number: TargetGroup;
    room: string;
    professor: string;
    status: "ACTIVE";
  };
}

const DAY_ALIASES: Record<string, DayOfWeek> = {
  saturday: "Saturday",
  السبت: "Saturday",
  sunday: "Sunday",
  الأحد: "Sunday",
  الاحد: "Sunday",
  monday: "Monday",
  الإثنين: "Monday",
  الاثنين: "Monday",
  tuesday: "Tuesday",
  الثلاثاء: "Tuesday",
  wednesday: "Wednesday",
  الأربعاء: "Wednesday",
  الاربعاء: "Wednesday",
  thursday: "Thursday",
  الخميس: "Thursday",
};

const VALID_TYPES: Record<string, SessionType> = {
  cours: "Cours",
  td: "TD",
  tp: "TP",
  rattrapage: "Rattrapage",
};

const VALID_GROUPS: Record<string, TargetGroup> = {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  all: "ALL",
  الجميع: "ALL",
};

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function toMinutes(hhmm: string): number | null {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function normalizeHHMM(hhmm: string): string {
  const m = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return hhmm;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

export function parseTimetableCsv(rawCsv: string): ParsedCsvTimetableRow[] {
  // Safeguard 4: Strip UTF-8 BOM and Windows \r line endings
  const clean = rawCsv.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const firstCells = parseCsvLine(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCells.includes("day_of_week") ||
    firstCells.includes("subject") ||
    firstCells.includes("start_time");

  const dataLines = hasHeader ? lines.slice(1) : lines;

  return dataLines.map((line, idx) => {
    const rowNumber = hasHeader ? idx + 2 : idx + 1;
    const cells = parseCsvLine(line);
    const errors: string[] = [];

    if (cells.length < 9) {
      return {
        rowNumber,
        valid: false,
        errors: [
          `عدد الأعمدة غير مكتمل (${cells.length}/9). المطلوب: day_of_week,start_time,end_time,subject,module_code,session_type,group_number,room,professor_name`,
        ],
      };
    }

    const [
      rawDay,
      rawStart,
      rawEnd,
      rawSubject,
      rawModCode,
      rawType,
      rawGroup,
      rawRoom,
      rawProf,
    ] = cells;

    const day = DAY_ALIASES[rawDay.trim().toLowerCase()] ?? DAY_ALIASES[rawDay.trim()];
    if (!day) {
      errors.push(`يوم غير صالح: "${rawDay}"`);
    }

    const startMins = toMinutes(rawStart);
    const endMins = toMinutes(rawEnd);
    if (startMins === null) errors.push(`توقيت بداية غير صالح: "${rawStart}"`);
    if (endMins === null) errors.push(`توقيت نهاية غير صالح: "${rawEnd}"`);
    if (startMins !== null && endMins !== null && startMins >= endMins) {
      errors.push("يجب أن يكون توقيت البداية قبل النهاية");
    }

    if (!rawSubject.trim()) errors.push("اسم المادة مفقود");

    const sessionType = VALID_TYPES[rawType.trim().toLowerCase()];
    if (!sessionType) {
      errors.push(`نوع الحصة غير صالح: "${rawType}"`);
    }

    const groupNum = VALID_GROUPS[rawGroup.trim().toLowerCase()] ?? VALID_GROUPS[rawGroup.trim()];
    if (!groupNum) {
      errors.push(`الفوج غير صالح (1-4 أو ALL): "${rawGroup}"`);
    }

    if (!rawRoom.trim()) errors.push("اسم القاعة مفقود");
    if (!rawProf.trim()) errors.push("اسم الأستاذ مفقود");

    const modCode =
      rawModCode.trim() && rawModCode.trim() in MODULE_MAP
        ? rawModCode.trim()
        : inferModuleCode(null, rawSubject);

    if (errors.length > 0 || !day || !sessionType || !groupNum) {
      return { rowNumber, valid: false, errors };
    }

    return {
      rowNumber,
      valid: true,
      errors: [],
      data: {
        day_of_week: day,
        start_time: normalizeHHMM(rawStart),
        end_time: normalizeHHMM(rawEnd),
        subject: rawSubject.trim(),
        module_code: modCode,
        session_type: sessionType,
        group_number: groupNum,
        room: rawRoom.trim(),
        professor: rawProf.trim(),
        status: "ACTIVE",
      },
    };
  });
}

export function generateSampleCsv(): string {
  const header =
    "day_of_week,start_time,end_time,subject,module_code,session_type,group_number,room,professor_name";
  const rows = [
    "السبت,08:00,09:25,Algorithmique et SDD 3,algo,Cours,ALL,المدرج B,الياس عامر",
    "Sunday,08:00,09:25,Système d'information,si,TD,1,R2,كشنة",
    "الخميس,09:35,11:00,Programmation Orientée Objet,poo,Rattrapage,2,TP4,شريقن",
  ];
  // Safeguard 4: Prepend UTF-8 BOM for Excel Arabic compatibility
  return "\uFEFF" + [header, ...rows].join("\r\n");
}
