import type { RequestSummary } from "@/entities/request";

/** One row of the 승인 대기 table (reference `vApproval`), with the shared request columns (QA_012). */
export interface ApprovalQueueRow
  extends Pick<
    RequestSummary,
    "type" | "requesterId" | "primaryReviewerId" | "reviewerIds" | "dueDate" | "urgency" | "overdue" | "dueSoon"
  > {
  id: string;
  title: string;
  round: string;
  /** `{n}건 v1 v2 …` */
  contents: string;
  /** I am an eligible approver of this request (`RequestSummary.approvable`, contract §14.2). */
  canProcess: boolean;
}

export function toApprovalQueueRow(r: RequestSummary): ApprovalQueueRow {
  return {
    id: r.id,
    title: r.title || "제목 없는 요청",
    round: `${r.round}차`,
    contents: [`${r.contentCount}건`, ...r.contentVersions.map((v) => `v${v}`)].join(" "),
    canProcess: r.approvable,
    type: r.type,
    requesterId: r.requesterId,
    primaryReviewerId: r.primaryReviewerId,
    reviewerIds: r.reviewerIds,
    dueDate: r.dueDate,
    urgency: r.urgency,
    overdue: r.overdue,
    dueSoon: r.dueSoon,
  };
}

/** The project has at least one active approver (else completion cannot move to 승인 대기). */
export function hasActiveApprover(
  members: readonly { userId: number; roles: readonly string[] }[],
  isActive: (userId: number) => boolean,
): boolean {
  return members.some((m) => m.roles.includes("APPROVER") && isActive(m.userId));
}
