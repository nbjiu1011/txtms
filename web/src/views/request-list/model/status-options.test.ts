import { describe, expect, it } from "vitest";
import { statusFilterOptions } from "./status-options";

describe("statusFilterOptions (QA_008)", () => {
  it("offers 작성 중 to requesters only", () => {
    expect(statusFilterOptions({ requester: true, approvalEnabled: true })).toContain("DRAFT");
    expect(statusFilterOptions({ requester: false, approvalEnabled: true })).not.toContain("DRAFT");
  });

  it("follows the customer's flow: approval states or 검수 완료, never both", () => {
    expect(statusFilterOptions({ requester: false, approvalEnabled: true })).toEqual([
      "WAITING",
      "IN_REVIEW",
      "CONFIRMING",
      "APPROVAL_WAITING",
      "APPROVED",
    ]);
    expect(statusFilterOptions({ requester: true, approvalEnabled: false })).toEqual([
      "DRAFT",
      "WAITING",
      "IN_REVIEW",
      "CONFIRMING",
      "REVIEW_COMPLETED",
    ]);
    expect(statusFilterOptions({ requester: false, approvalEnabled: null })).toHaveLength(6);
  });
});
