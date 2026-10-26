import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { RequestSummary } from "@/entities/request";
import { DueTags } from "./request-columns";

type Due = Pick<RequestSummary, "dueDate" | "urgency" | "overdue" | "dueSoon">;
const due = (over: Partial<Due>): Due => ({ dueDate: "2026-10-09", urgency: "NORMAL", overdue: false, dueSoon: false, ...over });
const tags = (request: Due, soon?: boolean) => {
  const { container } = render(<DueTags request={request} soon={soon} />);
  return container.textContent?.trim() ?? "";
};

describe("DueTags (QA_012)", () => {
  it("shows 긴급 and 지연 together", () => {
    expect(tags(due({ urgency: "URGENT", overdue: true }))).toBe("긴급 지연");
    expect(tags(due({ urgency: "URGENT" }))).toBe("긴급");
    expect(tags(due({ overdue: true }))).toBe("지연");
    expect(tags(due({}))).toBe("");
  });

  it("shows 임박 only where asked (내 검수), and 지연 wins over it", () => {
    expect(tags(due({ dueSoon: true }))).toBe("");
    expect(tags(due({ dueSoon: true }), true)).toBe("임박");
    expect(tags(due({ dueSoon: true, overdue: true }), true)).toBe("지연");
    expect(tags(due({ urgency: "URGENT", dueSoon: true }), true)).toBe("긴급 임박");
  });
});
