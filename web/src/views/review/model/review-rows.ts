import { formatDate } from "@/shared/lib";
import { URGENCY_LABEL, formatVolume, type RequestSummary } from "@/entities/request";

export type ReviewSub = "mine" | "assign";
export type MineFilter = "active" | "done";

/** Sub tabs of the 검수 screen: reviewers get 내 검수, the lead 배정 관리 (both when both). */
export function reviewSubTabs(roles: { reviewer: boolean; lead: boolean }): ReviewSub[] {
  return [...(roles.reviewer ? (["mine"] as const) : []), ...(roles.lead ? (["assign"] as const) : [])];
}

/** Summary fields of the shared request columns (type, requester, reviewers, due date with 긴급·지연, QA_012). */
type SharedColumnFields =
  | "type"
  | "requesterId"
  | "primaryReviewerId"
  | "reviewerIds"
  | "dueDate"
  | "urgency"
  | "overdue"
  | "dueSoon";

/** One row of the 내 검수 table (reference `vReview` mine table). */
export interface MyReviewRow extends Pick<RequestSummary, SharedColumnFields> {
  id: string;
  title: string;
  recall: boolean;
  status: RequestSummary["status"];
  /** 주담당 (bold) or 공동 검수. */
  role: "주담당" | "공동 검수";
  round: string;
  volume: string;
}

export function toMyReviewRow(r: RequestSummary, meId: number): MyReviewRow {
  return {
    id: r.id,
    title: r.title || "제목 없는 요청",
    recall: r.recallRequested,
    status: r.status,
    role: r.primaryReviewerId === meId ? "주담당" : "공동 검수",
    round: `${r.round}차`,
    volume: formatVolume(r.volume),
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

/** One row of a 배정 관리 queue (배정 대기 / 지연 / 납기 임박). */
export interface AssignQueueRow {
  id: string;
  title: string;
  status: RequestSummary["status"];
  requesterId: number;
  hope: string;
  due: string;
  urgency: string;
  reviewerIds: number[];
}

export function toAssignQueueRow(r: RequestSummary): AssignQueueRow {
  return {
    id: r.id,
    title: r.title || "제목 없는 요청",
    status: r.status,
    requesterId: r.requesterId,
    hope: formatDate(r.hopeDueDate),
    due: formatDate(r.dueDate),
    urgency: URGENCY_LABEL[r.urgency],
    reviewerIds: r.reviewerIds,
  };
}
