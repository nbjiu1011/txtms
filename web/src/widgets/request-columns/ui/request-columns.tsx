import { formatDate } from "@/shared/lib";
import { Avatar, AvatarStack, Tag } from "@/shared/ui";
import type { DataTableColumn } from "@/shared/common";
import { ContentTypeChip, type RequestSummary } from "@/entities/request";
import type { UserDirectory } from "@/entities/user";

/**
 * Columns every request list shows the same way (요청 목록, 내 검수, 승인 대기, 내가 처리한 요청): content type, requester,
 * primary / assigned reviewers and the confirmed due date with its 긴급·지연 tags (QA_012). Each builder takes any row that
 * carries the summary fields it reads.
 */
export function typeColumn<T extends Pick<RequestSummary, "type">>(): DataTableColumn<T> {
  return { id: "type", name: "유형", width: "100px", cell: (r) => <ContentTypeChip type={r.type} showLabel /> };
}

export function requesterColumn<T extends Pick<RequestSummary, "requesterId">>(users: UserDirectory): DataTableColumn<T> {
  return {
    id: "requester",
    name: "요청자",
    width: "112px",
    cell: (r) => {
      const requester = users.get(r.requesterId);
      return (
        <span className="flex items-center gap-2">
          <Avatar name={requester?.name ?? "-"} color={requester?.avatarColor} size={22} />
          {requester?.name ?? "-"}
        </span>
      );
    },
  };
}

export function reviewersColumn<T extends Pick<RequestSummary, "primaryReviewerId" | "reviewerIds">>(
  users: UserDirectory,
): DataTableColumn<T> {
  return {
    id: "reviewers",
    name: "주담당 / 배정 검수자",
    width: "160px",
    cell: (r) => {
      if (r.primaryReviewerId === null) return <span className="text-fg-placeholder">미배정</span>;
      const assigned = [r.primaryReviewerId, ...r.reviewerIds.filter((id) => id !== r.primaryReviewerId)];
      return (
        <span className="flex items-center gap-2">
          <AvatarStack people={assigned.map((id) => ({ name: users.name(id), color: users.get(id)?.avatarColor }))} />
          <b className="font-medium">{users.name(r.primaryReviewerId)}</b>
        </span>
      );
    },
  };
}

type DueFields = "dueDate" | "urgency" | "overdue" | "dueSoon";

/** Tags after the confirmed due date: 긴급, then 지연 (or 임박 when `soon` and not overdue). */
export function DueTags({ request, soon = false }: { request: Pick<RequestSummary, DueFields>; soon?: boolean }) {
  const late = request.overdue ? "지연" : soon && request.dueSoon ? "임박" : null;
  return (
    <>
      {request.urgency === "URGENT" ? <Tag variant="hot">긴급</Tag> : null}
      {request.urgency === "URGENT" && late ? " " : null}
      {late ? <Tag variant="hot">{late}</Tag> : null}
    </>
  );
}

export function dueColumn<T extends Pick<RequestSummary, DueFields>>(options: { soon?: boolean } = {}): DataTableColumn<T> {
  return {
    id: "due",
    name: "확정 납기",
    width: "150px",
    cell: (r) => (
      <span className="whitespace-nowrap">
        {formatDate(r.dueDate)} <DueTags request={r} soon={options.soon} />
      </span>
    ),
  };
}
