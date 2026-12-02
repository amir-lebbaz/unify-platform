import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { generateSampleCsv, parseTimetableCsv } from "../csvTimetable.ts";

describe("csvTimetable", () => {
  it("parses UTF-8 BOM, Windows CRLF, and Arabic/English days cleanly", () => {
    const csv =
      "\uFEFFday_of_week,start_time,end_time,subject,module_code,session_type,group_number,room,professor_name\r\n" +
      'السبت,08:00,09:25,"Algorithmique et SDD 3",algo,Cours,ALL,المدرج B,الياس عامر\r\n' +
      "Sunday,09:35,11:00,Méthodes Numérique,methodes,TD,1,R2,سماعيل\r\n";

    const rows = parseTimetableCsv(csv);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].valid, true);
    assert.equal(rows[0].data?.day_of_week, "Saturday");
    assert.equal(rows[0].data?.professor, "الياس عامر");
    assert.equal(rows[1].valid, true);
    assert.equal(rows[1].data?.day_of_week, "Sunday");
  });

  it("flags invalid time ordering, unknown group, and missing professor", () => {
    const csv =
      "day_of_week,start_time,end_time,subject,module_code,session_type,group_number,room,professor_name\n" +
      "Monday,11:00,09:00,Proba stat,proba,TD,9,R7,\n";

    const rows = parseTimetableCsv(csv);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].valid, false);
    assert.ok(rows[0].errors.length >= 3);
  });

  it("prepends UTF-8 BOM in downloadable sample CSV", () => {
    const sample = generateSampleCsv();
    assert.ok(sample.startsWith("\uFEFF"));
    const parsed = parseTimetableCsv(sample);
    assert.equal(parsed.length, 3);
    assert.ok(parsed.every((r) => r.valid));
  });
});
