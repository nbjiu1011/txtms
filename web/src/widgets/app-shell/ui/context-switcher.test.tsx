import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useWorkContextStore } from "@/entities/me";
import type { WorkContext } from "../model/use-work-context";
import { Sidebar } from "./sidebar";

const context = {
  customers: [
    { id: 1, name: "한빛카드", active: true },
    { id: 2, name: "도담생명", active: false },
  ],
  projects: [
    { id: 1, name: "카드 혜택 알림", active: true },
    { id: 3, name: "test", active: false },
  ],
  customer: { id: 1, name: "한빛카드", approvalEnabled: true },
  project: null,
  customerId: 1,
  projectId: 1,
  projectsLoading: false,
} as unknown as WorkContext;

afterEach(() => vi.restoreAllMocks());

describe("Sidebar context switcher (QA_003)", () => {
  it("puts the customer / project the menus follow above the menu", () => {
    const setProject = vi.fn();
    const setCustomer = vi.fn();
    vi.spyOn(useWorkContextStore, "getState").mockReturnValue({
      ...useWorkContextStore.getState(),
      setProject,
      setCustomer,
    });
    render(
      <Sidebar activeRoute="home" visibleRoutes={new Set(["home"])} onNavigate={vi.fn()} context={context} open={false} />,
    );
    const group = screen.getByRole("group", { name: "메뉴 기준 고객사·프로젝트" });
    expect(group.closest("aside")).toBeTruthy();
    expect(screen.getByRole("option", { name: "도담생명 (비활성)" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "test (중지)" })).toBeTruthy();
    expect(screen.getByText("승인 단계 사용")).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox", { name: "프로젝트" }), { target: { value: "3" } });
    expect(setProject).toHaveBeenCalledWith(3);
    fireEvent.change(screen.getByRole("combobox", { name: "고객사" }), { target: { value: "2" } });
    expect(setCustomer).toHaveBeenCalledWith(2, null);
  });
});
