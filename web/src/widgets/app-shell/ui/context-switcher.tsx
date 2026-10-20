"use client";

import { Tag } from "@/shared/ui";
import { useWorkContextStore } from "@/entities/me";
import type { WorkContext } from "../model/use-work-context";
import styles from "./context-switcher.module.css";

export interface ContextSwitcherProps {
  context: WorkContext;
}

/**
 * 고객사 / 프로젝트 selection above the menu (QA_003): it decides what the menus (dashboard, lists, admin screens)
 * show. Open request and content tabs keep their own request's customer and project, whatever is chosen here.
 */
export function ContextSwitcher({ context }: ContextSwitcherProps) {
  const { customers, projects, customer, customerId, projectId } = context;
  return (
    <div className={styles.ctx} role="group" aria-label="메뉴 기준 고객사·프로젝트">
      <label className={styles.field}>
        <span>고객사</span>
        <select
          aria-label="고객사"
          value={customerId ?? ""}
          onChange={(event) => useWorkContextStore.getState().setCustomer(Number(event.target.value), null)}
        >
          {customerId === null ? <option value="" /> : null}
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.active ? "" : " (비활성)"}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.field}>
        <span>프로젝트</span>
        <select
          aria-label="프로젝트"
          value={projectId ?? ""}
          onChange={(event) => useWorkContextStore.getState().setProject(Number(event.target.value))}
        >
          {projects.length === 0 ? <option value="">참여 프로젝트 없음</option> : null}
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.active ? "" : " (중지)"}
            </option>
          ))}
        </select>
      </label>
      {customer ? (
        <Tag variant="fill" className={styles.approval} title="고객사 설정">
          {customer.approvalEnabled ? "승인 단계 사용" : "승인 단계 미사용"}
        </Tag>
      ) : null}
    </div>
  );
}
