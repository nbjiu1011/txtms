import type { ReactNode } from "react";
import { formatDate } from "@/shared/lib";
import { Tag } from "@/shared/ui";
import { DataTable, RowLink, type DataTableColumn, type DataTablePage } from "@/shared/common";
import { RequestStatusChip, type RequestSummary } from "@/entities/request";
import type { UserDirectory } from "@/entities/user";
import { dueColumn, requesterColumn, reviewersColumn, typeColumn } from "@/widgets/request-columns";

export interface RequestTableProps {
  rows: RequestSummary[];
  users: UserDirectory;
  onOpen: (id: string) => void;
  page?: DataTablePage;
  onPage?: (page: number) => void;
  loading?: boolean;
  empty?: ReactNode;
}

/** Request list: a row click (or the title, by keyboard) opens the request. */
export function RequestTable({ rows, users, onOpen, page, onPage, loading, empty }: RequestTableProps) {
  const columns: DataTableColumn<RequestSummary>[] = [
    { id: "id", name: "요청 ID", width: "128px", cell: (r) => <span className="whitespace-nowrap text-fg-secondary">{r.id}</span> },
    {
      id: "title",
      name: "제목",
      grow: 1,
      minWidth: "240px",
      rowAction: true,
      cell: (r) => (
        <span>
          <RowLink onClick={() => onOpen(r.id)} label={`${r.id} ${r.title || "제목 없는 요청"} 열기`}>
            {r.title || "제목 없는 요청"}
          </RowLink>
          {r.recallRequested ? (
            <>
              {" "}
              <Tag variant="recall">회수 요청됨</Tag>
            </>
          ) : null}
          {r.parentRequestId ? (
            <>
              {" "}
              <Tag>후속</Tag>
            </>
          ) : null}
        </span>
      ),
    },
    typeColumn(),
    { id: "status", name: "상태", width: "104px", cell: (r) => <RequestStatusChip status={r.status} /> },
    { id: "round", name: "차수", width: "56px", cell: (r) => `${r.round}차` },
    requesterColumn(users),
    reviewersColumn(users),
    dueColumn(),
    { id: "submitted", name: "접수일", width: "84px", cell: (r) => formatDate(r.submittedAt) },
  ];
  return (
    <DataTable
      label="요청 목록"
      columns={columns}
      data={rows}
      onRowClick={(r) => onOpen(r.id)}
      page={page}
      onPage={onPage}
      loading={loading}
      empty={empty}
    />
  );
}
