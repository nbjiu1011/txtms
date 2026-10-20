import { REQUEST_STATUSES, type RequestStatus } from "@/entities/request";

export interface StatusOptionContext {
  /** Requester of the project: only they can see drafts (their own). */
  requester: boolean;
  /** Approval step of the customer; null while the customer is unknown (every status is offered). */
  approvalEnabled: boolean | null;
}

/**
 * The 요청 상태 filter offers only states the user can actually find (QA_008): 작성 중 for requesters, and the final
 * state of the customer's flow — 승인 대기 / 승인 완료 with approval, 검수 완료 without.
 */
export function statusFilterOptions({ requester, approvalEnabled }: StatusOptionContext): RequestStatus[] {
  return REQUEST_STATUSES.filter((s) => {
    if (s === "DRAFT") return requester;
    if (approvalEnabled === true) return s !== "REVIEW_COMPLETED";
    if (approvalEnabled === false) return s !== "APPROVAL_WAITING" && s !== "APPROVED";
    return true;
  });
}
