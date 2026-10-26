import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, http } from "@/shared/api";
import { useToastStore } from "@/shared/ui";
import type { Customer } from "@/entities/customer";
import { CustomerSettingsForm } from "@/features/customer-admin";

const CUSTOMER: Customer = {
  id: 1,
  name: "한빛카드",
  domain: "hanbitcard.co.kr",
  approvalEnabled: true,
  active: true,
  sample: true,
  notifyChannel: "IN_APP",
  dueSoonDays: 3,
  customerCenterNumber: "1588-0000",
  optOutNumber: null,
  createdAt: "2026-06-10T01:00:00Z",
};

function renderForm(customer: Customer = CUSTOMER) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <CustomerSettingsForm customer={customer} />
    </QueryClientProvider>,
  );
}

const centerInput = () => screen.getByLabelText("고객센터 번호") as HTMLInputElement;
const optOutInput = () => screen.getByLabelText("무료 수신거부 번호") as HTMLInputElement;
const alerts = () => screen.queryAllByRole("alert").map((a) => a.textContent);

function type(input: HTMLInputElement, value: string) {
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
}

afterEach(() => {
  vi.restoreAllMocks();
  useToastStore.getState().dismiss();
});

describe("CustomerSettingsForm — SMS notice numbers", () => {
  it("shows the stored numbers with placeholders and the SMS hint", () => {
    renderForm();
    expect(centerInput().value).toBe("1588-0000");
    expect(optOutInput().value).toBe("");
    expect(optOutInput().placeholder).toBe("예: 080-000-0000");
    expect(screen.getByText("문자 「수신거부 안내」 문구에 씁니다. 비워 두면 안내를 넣을 수 없습니다.")).toBeTruthy();
  });

  it("saves a valid number (trimmed) with only that key", async () => {
    const patch = vi.spyOn(http, "patch").mockResolvedValue({ ...CUSTOMER, optOutNumber: "080-000-0000" });
    renderForm();
    type(optOutInput(), " 080-000-0000 ");
    await waitFor(() => expect(patch).toHaveBeenCalledWith("/customers/1/settings", { optOutNumber: "080-000-0000" }));
    await waitFor(() => expect(useToastStore.getState().message).toBe("문자 안내 번호를 저장했습니다"));
    expect(optOutInput().value).toBe("080-000-0000");
  });

  it("clears a number with a blank value (null)", async () => {
    const patch = vi.spyOn(http, "patch").mockResolvedValue({ ...CUSTOMER, customerCenterNumber: null });
    renderForm();
    type(centerInput(), "  ");
    await waitFor(() => expect(patch).toHaveBeenCalledWith("/customers/1/settings", { customerCenterNumber: null }));
  });

  it("refuses a bad format under the field without saving, and drops the message once fixed", async () => {
    const patch = vi.spyOn(http, "patch").mockResolvedValue(CUSTOMER);
    renderForm();
    type(centerInput(), "1588-00");
    expect(alerts()).toEqual(["고객센터 번호 형식을 확인하세요 (예: 1588-0000)"]);
    expect(centerInput().getAttribute("aria-invalid")).toBe("true");
    type(optOutInput(), "080");
    expect(alerts()).toEqual([
      "고객센터 번호 형식을 확인하세요 (예: 1588-0000)",
      "수신거부 번호 형식을 확인하세요 (예: 080-000-0000)",
    ]);
    expect(patch).not.toHaveBeenCalled();
    type(centerInput(), "1588-0000");
    expect(alerts()).toEqual(["수신거부 번호 형식을 확인하세요 (예: 080-000-0000)"]);
    // unchanged from the stored value: nothing to save
    expect(patch).not.toHaveBeenCalled();
  });

  it("shows the server's field error under the field", async () => {
    vi.spyOn(http, "patch").mockRejectedValue(
      new ApiError(400, {
        code: "VALIDATION_FAILED",
        message: "입력값을 확인하세요",
        fieldErrors: [{ field: "optOutNumber", message: "수신거부 번호 형식을 확인하세요 (예: 080-000-0000)" }],
      }),
    );
    renderForm();
    type(optOutInput(), "080-000-0000");
    await waitFor(() => expect(alerts()).toEqual(["수신거부 번호 형식을 확인하세요 (예: 080-000-0000)"]));
  });
});
