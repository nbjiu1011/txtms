import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SmsNoticeNumbers } from "../model/sms";
import type { ChannelSpec, SmsPayload } from "../model/types";
import { ContentMockup } from "./content-mockup";

const SMS_SPEC: ChannelSpec["sms"] = { smsMaxBytes: 90, lmsMaxBytes: 2000, encoding: "EUC-KR" };

function renderSms(payload: SmsPayload, numbers: SmsNoticeNumbers | null) {
  render(
    <ContentMockup type="SMS" payload={payload} mockEnabled customerName="한빛카드" smsSpec={SMS_SPEC} smsNumbers={numbers} />,
  );
  // the bubble text (one span without variables); textContent keeps the line breaks
  return screen.getByText((content) => content.startsWith(payload.body)).textContent ?? "";
}

describe("ContentMockup (SMS)", () => {
  it("previews the notice lines with the customer's numbers", () => {
    const text = renderSms(
      { sender: "1588-0000", body: "안녕하세요", customerCenter: true, optOut: true },
      { customerCenterNumber: "02-123-4567", optOutNumber: "080-111-2222" },
    );
    expect(text).toBe("안녕하세요\n고객센터 02-123-4567\n무료 수신거부 080-111-2222");
    expect(screen.getByText("1588-0000 SMS")).toBeTruthy();
  });

  it("marks a checked notice whose number is not set and labels the bubble by the counted bytes", () => {
    const body = "a".repeat(80);
    const text = renderSms(
      { sender: "", body, customerCenter: true, optOut: true },
      { customerCenterNumber: null, optOutNumber: null },
    );
    expect(text).toBe(`${body}\n고객센터 (번호 미설정)\n무료 수신거부 (번호 미설정)`);
    // the unset lines are not counted: 80 bytes stays SMS
    expect(screen.getByText("발신번호 SMS")).toBeTruthy();
  });

  it("leaves unchecked notices out", () => {
    const text = renderSms({ sender: "", body: "본문", customerCenter: false, optOut: false }, null);
    expect(text).toBe("본문");
  });
});
