import type { CustomerSettingsPatch } from "./types";

/** SMS notice number fields of the customer settings. */
export type NoticeNumberField = keyof Pick<CustomerSettingsPatch, "customerCenterNumber" | "optOutNumber">;

/** Digits and hyphens, e.g. `1588-0000`, `080-000-0000`, `02-123-4567` (same rule as the server). */
const NOTICE_NUMBER = /^\d{2,4}(-?\d{3,4}){1,2}$/;

export const NOTICE_NUMBER_ERROR: Record<NoticeNumberField, string> = {
  customerCenterNumber: "고객센터 번호 형식을 확인하세요 (예: 1588-0000)",
  optOutNumber: "수신거부 번호 형식을 확인하세요 (예: 080-000-0000)",
};

/** Value sent for the field: trimmed, blank = `null` (not set). */
export function noticeNumberValue(input: string): string | null {
  const trimmed = input.trim();
  return trimmed ? trimmed : null;
}

/** Error message of a typed number, or `null` when it is valid or blank (blank clears the number). */
export function noticeNumberError(field: NoticeNumberField, input: string): string | null {
  const value = noticeNumberValue(input);
  return value === null || NOTICE_NUMBER.test(value) ? null : NOTICE_NUMBER_ERROR[field];
}
