import { describe, expect, it } from "vitest";
import type { DeactivationImpact } from "@/entities/user";
import { removedRoles, roleRemovalProblem } from "./role-removal";

const impact = (patch: Partial<DeactivationImpact>): DeactivationImpact =>
  ({ reviewing: [], requesting: [], leadProjects: [], lastApproverProjects: [], lastAdmin: false, substitutes: [], ...patch }) as DeactivationImpact;

const base = { name: "오세린", projectId: 1, approvalEnabled: true, otherApprover: false };

describe("roleRemovalProblem (QA_013)", () => {
  it("keeps the reviewer role of a review in progress in that project only", () => {
    const work = impact({ reviewing: [{ id: "REQ-1", projectId: 1 }, { id: "REQ-2", projectId: 2 }] as never });
    expect(roleRemovalProblem(work, { ...base, removed: ["REVIEWER"] })).toBe(
      "오세린님은 진행 중인 검수 1건(REQ-1)이 있어 검수자 역할을 해제할 수 없습니다. 먼저 해당 요청의 검수자를 변경하세요",
    );
    expect(roleRemovalProblem(work, { ...base, projectId: 3, removed: ["REVIEWER"] })).toBeNull();
    expect(roleRemovalProblem(work, { ...base, removed: ["APPROVER"] })).toBeNull();
  });

  it("keeps the last approver unless another approver is checked", () => {
    const last = impact({ lastApproverProjects: [{ id: 1 }] as never });
    expect(roleRemovalProblem(last, { ...base, removed: ["APPROVER"] })).toContain("마지막 승인자라");
    expect(roleRemovalProblem(last, { ...base, removed: ["APPROVER"], otherApprover: true })).toBeNull();
    expect(roleRemovalProblem(last, { ...base, removed: ["APPROVER"], approvalEnabled: false })).toBeNull();
  });

  it("only saved roles being taken away count", () => {
    expect(removedRoles(["REVIEWER", "APPROVER"], ["REVIEWER", "APPROVER"], ["APPROVER"])).toEqual(["REVIEWER"]);
    expect(removedRoles([], ["REQUESTER"], [])).toEqual([]);
  });
});
