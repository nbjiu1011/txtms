import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useViewIntent } from "@/shared/lib";
import type { Me } from "@/entities/me";
import type { WorkViewProps } from "@/widgets/app-shell";
import { GuideView } from "./guide-view";

function setup(me: Partial<Me> = {}) {
  const props: WorkViewProps = {
    tab: { id: "t1", route: "guide", params: {}, dirty: false, title: null },
    active: true,
    me: { id: 1, operator: false, adminCustomerIds: [], memberships: [{ projectId: 1, roles: ["REQUESTER"] }], ...me } as unknown as Me,
    context: {
      customers: [],
      projects: [],
      customer: { id: 1, name: "한빛카드", approvalEnabled: true } as WorkViewProps["context"]["customer"],
      project: null,
      customerId: 1,
      projectId: 1,
      projectsLoading: false,
    },
    setDirty: vi.fn(),
    setTitle: vi.fn(),
    openTab: vi.fn(),
  };
  render(<GuideView {...props} />);
  return props;
}

const index = () => screen.getByRole("navigation", { name: "가이드 목차" });

afterEach(() => useViewIntent.setState({ intents: {} }));

describe("GuideView", () => {
  it("starts with the service flow and lists only the menus the user can open", () => {
    setup();
    expect(screen.getByRole("heading", { name: "업무 흐름 한눈에 보기" })).toBeTruthy();
    expect(screen.getByText("요청 한 건의 흐름")).toBeTruthy();
    expect(within(index()).getByRole("button", { name: "요청" })).toBeTruthy();
    // a requester has no 검수 / 고객사 관리 / 운영 menus …
    expect(within(index()).queryByRole("button", { name: "검수" })).toBeNull();
    expect(within(index()).queryByRole("button", { name: "프로젝트 관리" })).toBeNull();
    // … until every menu is asked for
    fireEvent.click(screen.getByRole("checkbox", { name: "내가 쓸 수 있는 메뉴만" }));
    expect(within(index()).getByRole("button", { name: "프로젝트 관리" })).toBeTruthy();
    expect(index().textContent).toContain("운영 관리");
  });

  it("shows a topic with its jobs and opens its menu", () => {
    const props = setup();
    fireEvent.click(within(index()).getByRole("button", { name: "요청" }));
    expect(screen.getByRole("heading", { name: "요청", level: 2 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "요청 작성하고 검수 요청하기 (요청자)" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "이 화면 열기" }));
    expect(props.openTab).toHaveBeenCalledWith({ route: "requests", params: {} });
    // related topics move within the guide
    fireEvent.click(within(screen.getByRole("navigation", { name: "관련 안내" })).getByRole("button", { name: "콘텐츠" }));
    expect(screen.getByRole("heading", { name: "콘텐츠", level: 2 })).toBeTruthy();
  });

  it("opens on the menu named by the top bar and says when the menu cannot be opened", () => {
    useViewIntent.getState().request("guide", "adminUser");
    setup();
    expect(screen.getByRole("heading", { name: "사용자·권한 관리", level: 2 })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "이 화면 열기" })).toBeNull();
    expect(screen.getByText(/열 수 없는 메뉴입니다/)).toBeTruthy();
  });
});
