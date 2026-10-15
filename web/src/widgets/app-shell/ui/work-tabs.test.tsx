import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RouteKey } from "@/shared/config/routes";
import type { WorkTab } from "../model/tab-model";
import { WorkTabs } from "./work-tabs";

const tab = (id: string, route: WorkTab["route"], dirty = false): WorkTab =>
  ({ id, route, params: {}, title: null, dirty }) as WorkTab;

function setup(tabs: WorkTab[]) {
  const onCloseAll = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <WorkTabs
        tabs={tabs}
        activeId={tabs[0]?.id ?? null}
        visibleRoutes={new Set<RouteKey>(["home", "requests"])}
        projectId={null}
        onSelect={vi.fn()}
        onClose={vi.fn()}
        onCloseAll={onCloseAll}
        onOpen={vi.fn()}
      />
    </QueryClientProvider>,
  );
  return onCloseAll;
}

describe("WorkTabs 전체 닫기", () => {
  it("is offered from two tabs on and closes them at once when nothing is unsaved", () => {
    const onCloseAll = setup([tab("t1", "home"), tab("t2", "requests")]);
    fireEvent.click(screen.getByRole("button", { name: "전체 닫기" }));
    expect(onCloseAll).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks first when a tab has unsaved changes", () => {
    const onCloseAll = setup([tab("t1", "home"), tab("t2", "requests", true)]);
    fireEvent.click(screen.getByRole("button", { name: "전체 닫기" }));
    expect(onCloseAll).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "저장하지 않은 탭이 1개 있습니다. 모두 닫을까요?" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "저장하지 않고 모두 닫기" }));
    expect(onCloseAll).toHaveBeenCalledTimes(1);
  });

  it("is not offered for a single tab", () => {
    setup([tab("t1", "home")]);
    expect(screen.queryByRole("button", { name: "전체 닫기" })).toBeNull();
  });
});
