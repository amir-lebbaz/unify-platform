import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseUniversityEmail } from "../universityAuth.ts";

describe("parseUniversityEmail", () => {
  it("parses student email and assigns student role", () => {
    const res = parseUniversityEmail("amir.lebbaz@etu.lagh-univ.dz");
    assert.equal(res.valid, true);
    if (res.valid) {
      assert.equal(res.role, "student");
      assert.equal(res.fullName, "Amir Lebbaz");
      assert.equal(res.domain, "etu.lagh-univ.dz");
    }
  });

  it("parses professor email with initial and assigns professor role", () => {
    const res = parseUniversityEmail("k.benali@lagh-univ.dz");
    assert.equal(res.valid, true);
    if (res.valid) {
      assert.equal(res.role, "professor");
      assert.equal(res.fullName, "K. Benali");
      assert.equal(res.domain, "lagh-univ.dz");
    }
  });

  it("strips trailing digits and handles underscores and hyphens", () => {
    const res = parseUniversityEmail("  SARAH_BENALI2024@ETU.LAGH-UNIV.DZ ");
    assert.equal(res.valid, true);
    if (res.valid) {
      assert.equal(res.role, "student");
      assert.equal(res.fullName, "Sarah Benali");
    }

    const res2 = parseUniversityEmail("m-khaldi3@lagh-univ.dz");
    assert.equal(res2.valid, true);
    if (res2.valid) {
      assert.equal(res2.role, "professor");
      assert.equal(res2.fullName, "M. Khaldi");
    }
  });

  it("rejects personal email domains like gmail.com and yahoo.com", () => {
    const gmail = parseUniversityEmail("test@gmail.com");
    assert.equal(gmail.valid, false);
    if (!gmail.valid) {
      assert.match(gmail.error, /etu\.lagh-univ\.dz/);
    }

    const yahoo = parseUniversityEmail("student@yahoo.com");
    assert.equal(yahoo.valid, false);
  });

  it("rejects malformed or empty emails", () => {
    assert.equal(parseUniversityEmail("").valid, false);
    assert.equal(parseUniversityEmail("invalid-email").valid, false);
    assert.equal(parseUniversityEmail("@etu.lagh-univ.dz").valid, false);
  });
});
