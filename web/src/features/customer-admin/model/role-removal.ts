import type { ProjectRole } from "@/entities/project";
import type { DeactivationImpact } from "@/entities/user";

const ids = (list: readonly { id: string }[]) =>
  list.length > 3 ? `${list.slice(0, 3).map((r) => r.id).join(", ")} 외 ${list.length - 3}건` : list.map((r) => r.id).join(", ");

export interface RoleRemoval {
  /** Who loses the roles (message subject). */
  name: string;
  projectId: number;
  /** Saved roles being taken away. */
  removed: readonly ProjectRole[];
  approvalEnabled: boolean;
  /** Another user still holds the approver role in the unsaved form (the last approver may then move). */
  otherApprover: boolean;
}

/**
 * Why the saved roles cannot be taken away now (QA_013), with the server's rules: a reviewer assigned to a review in
 * progress, the requester of a request in progress, the project's last active approver. Shown as soon as the box is
 * unchecked instead of only on 저장; the server checks again on save.
 */
export function roleRemovalProblem(impact: DeactivationImpact, removal: RoleRemoval): string | null {
  const { name, projectId, removed } = removal;
  if (removed.includes("REVIEWER")) {
    const reviewing = impact.reviewing.filter((r) => r.projectId === projectId);
    if (reviewing.length) {
      return `${name}님은 진행 중인 검수 ${reviewing.length}건(${ids(reviewing)})이 있어 검수자 역할을 해제할 수 없습니다. 먼저 해당 요청의 검수자를 변경하세요`;
    }
  }
  if (removed.includes("REQUESTER")) {
    const requesting = impact.requesting.filter((r) => r.projectId === projectId);
    if (requesting.length) {
      return `${name}님은 진행 중인 요청 ${requesting.length}건(${ids(requesting)})의 요청자라 요청자 역할을 해제할 수 없습니다. 요청을 완료하거나 취소한 뒤 해제하세요`;
    }
  }
  if (
    removed.includes("APPROVER") &&
    removal.approvalEnabled &&
    !removal.otherApprover &&
    impact.lastApproverProjects.some((p) => p.id === projectId)
  ) {
    return `${name}님은 이 프로젝트의 마지막 승인자라 승인자 역할을 해제할 수 없습니다. 새 승인자를 먼저 지정하세요`;
  }
  return null;
}

/** Saved roles that `next` takes away. */
export function removedRoles(saved: readonly ProjectRole[], current: readonly ProjectRole[], next: readonly ProjectRole[]): ProjectRole[] {
  return saved.filter((role) => current.includes(role) && !next.includes(role));
}
