import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RequestDetail } from "@/entities/request";
import type { UserDirectory, UserSummary } from "@/entities/user";
import { request088U1, request101U2 } from "@fixtures/api-snapshot";
import type { RequestPage } from "../model/use-request-page";
import { RequestHeader } from "./request-header";

const NAMES: Record<number, string> = { 1: "김서연", 2: "박지훈", 3: "이도현", 4: "최민아" };

const users: UserDirectory = {
  get: (id) => (id && NAMES[id] ? ({ id, name: NAMES[id], avatarColor: "#000" } as UserSummary) : undefined),
  name: (id) => (id && NAMES[id]) || "-",
  ready: true,
};

function renderHeader(request: RequestDetail) {
  const page: RequestPage = {
    request,
    project: null,
    customer: null,
    users,
    variableValues: new Map(),
    mockEnabled: false,
    channelSpec: null,
  };
  render(
    <RequestHeader
      page={page}
      approvalEnabled
      sub="contents"
      onSub={vi.fn()}
      performable={new Set()}
      onAction={vi.fn()}
      onOpenRequest={vi.fn()}
      onOpenList={vi.fn()}
    />,
  );
}

describe("RequestHeader meta", () => {
  it("names the approver of an approved request (QA_008)", () => {
    const approved: RequestDetail = {
      ...request088U1,
      status: "APPROVED",
      bundle: { ...request088U1.bundle!, status: "APPROVED", completedBy: 4 },
    };
    renderHeader(approved);
    const approver = screen.getByText("승인자");
    expect(approver.textContent).toBe("승인자최민아");
  });

  it("has no approver line before approval", () => {
    renderHeader(request101U2);
    expect(screen.queryByText("승인자")).toBeNull();
  });
});
