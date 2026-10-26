import { describe, expect, it } from "vitest";
import { noticeNumberError, noticeNumberValue } from "./notice-number";

describe("noticeNumberError", () => {
  it("accepts digits with optional hyphens (2–4 digits, then one or two groups of 3–4)", () => {
    for (const n of ["1588-0000", "15880000", "080-000-0000", "02-123-4567", "0801234567", " 1588-0000 "]) {
      expect(noticeNumberError("customerCenterNumber", n)).toBeNull();
    }
  });

  it("allows a blank value (clears the number)", () => {
    expect(noticeNumberError("customerCenterNumber", "")).toBeNull();
    expect(noticeNumberError("optOutNumber", "   ")).toBeNull();
  });

  it("refuses other formats with the field's message", () => {
    for (const n of ["1588", "1588-00", "1588--0000", "(02)123-4567", "02 123 4567", "1588-0000-0000-0000", "abc-defg"]) {
      expect(noticeNumberError("customerCenterNumber", n)).toBe("고객센터 번호 형식을 확인하세요 (예: 1588-0000)");
    }
    expect(noticeNumberError("optOutNumber", "080-00")).toBe("수신거부 번호 형식을 확인하세요 (예: 080-000-0000)");
  });
});

describe("noticeNumberValue", () => {
  it("trims and sends blank as null", () => {
    expect(noticeNumberValue(" 080-000-0000 ")).toBe("080-000-0000");
    expect(noticeNumberValue("  ")).toBeNull();
  });
});
