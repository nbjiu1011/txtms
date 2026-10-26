"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ErrorDetails, Table, tableClasses, toast } from "@/shared/ui";
import { Modal, useServerError } from "@/shared/common";
import type { Customer } from "@/entities/customer";
import { PROJECT_ROLES, type Project } from "@/entities/project";
import { memberApi, type Member } from "@/entities/user";
import { invalidateUserData } from "../model/invalidate";
import {
  changedProjects,
  initialRoleMatrix,
  roleCells,
  roleMatrixProblem,
  toggleRole,
  type RoleMatrix,
} from "../model/role-matrix";
import { removedRoles, roleRemovalProblem } from "../model/role-removal";
import { useImpactLoader } from "../model/use-impact-loader";

export interface RoleEditDialogProps {
  open: boolean;
  onClose: () => void;
  customer: Pick<Customer, "id" | "approvalEnabled">;
  projects: Project[];
  member: Member | null;
}

const ROLE_COLUMN_LABEL = { REQUESTER: "요청자", REVIEWER: "검수자", APPROVER: "승인자" } as const;

/** `{이름} 역할 관리` (reference `roleEdit`): project × role checkboxes with live exclusivity. */
export function RoleEditDialog(props: RoleEditDialogProps) {
  if (!props.open || !props.member) return null;
  return <RoleEditBody {...props} member={props.member} />;
}

function RoleEditBody({ onClose, customer, projects, member }: RoleEditDialogProps & { member: Member }) {
  const client = useQueryClient();
  const [matrix, setMatrix] = useState<RoleMatrix>(() => initialRoleMatrix(projects, member.projects));
  const server = useServerError("역할을 저장하지 못했습니다");
  const loadImpact = useImpactLoader(customer.id);

  /** Same immediate check as the 구성원 modal (QA_013): a saved role this user cannot lose now stays checked. */
  const change = async (project: Project, next: RoleMatrix[number]) => {
    const saved = member.projects.find((m) => m.projectId === project.id)?.roles ?? [];
    const removed = removedRoles(saved, matrix[project.id] ?? [], next);
    if (removed.length) {
      const impact = await loadImpact(member.user.id);
      const problem = impact
        ? roleRemovalProblem(impact, {
            name: member.user.name,
            projectId: project.id,
            removed,
            approvalEnabled: customer.approvalEnabled,
            otherApprover: false,
          })
        : null;
      if (problem) {
        toast(`${project.name}: ${problem}`);
        return;
      }
    }
    setMatrix((m) => ({ ...m, [project.id]: next }));
  };

  const submit = async () => {
    const problem = roleMatrixProblem(matrix);
    if (problem) {
      toast(problem);
      return false;
    }
    const changes = changedProjects(matrix, member.projects);
    if (changes.length === 0) return undefined;
    server.clear();
    try {
      await memberApi.setProjectRoles(customer.id, member.user.id, changes);
    } catch (error) {
      return server.fail(error);
    }
    await invalidateUserData(client);
    return undefined;
  };

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={`${member.user.name} 역할 관리`}
      description="요청자와 검수자는 둘 중 하나만 줄 수 있어 하나를 고르면 다른 하나가 해제됩니다. 대표 검수자는 프로젝트 관리에서 지정합니다."
      okLabel="저장"
      onOk={submit}
    >
      <Table>
        <thead>
          <tr>
            <th>프로젝트</th>
            <th>요청자</th>
            <th>검수자</th>
            <th>승인자</th>
            <th>대표 검수자</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => {
            const lead = p.leadUserId === member.user.id;
            const cells = roleCells(matrix[p.id] ?? [], lead, customer.approvalEnabled);
            return (
              <tr key={p.id}>
                <td className={tableClasses.ttl}>{p.name}</td>
                {PROJECT_ROLES.map((role) => (
                  <td key={role}>
                    <input
                      type="checkbox"
                      aria-label={`${p.name} ${ROLE_COLUMN_LABEL[role]}`}
                      checked={cells[role].checked}
                      disabled={cells[role].disabled}
                      title={cells[role].title}
                      onChange={(e) => void change(p, toggleRole(matrix[p.id] ?? [], role, e.target.checked))}
                    />
                  </td>
                ))}
                <td>{lead ? "예" : "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <ErrorDetails message={server.inline.message} items={server.inline.items} />
    </Modal>
  );
}
