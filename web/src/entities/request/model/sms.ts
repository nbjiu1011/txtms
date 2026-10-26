import type { SmsPayload } from "./types";

/**
 * Numbers of the SMS notice lines: the settings of the request's customer (the `Customer` resource
 * has these keys, so a customer can be passed as is). `null` or blank = not set.
 */
export interface SmsNoticeNumbers {
  customerCenterNumber: string | null;
  optOutNumber: string | null;
}

/** Which notice numbers are not set. */
export interface SmsMissingNumbers {
  customerCenter: boolean;
  optOut: boolean;
}

type SmsNoticeFields = Pick<SmsPayload, "body" | "customerCenter" | "optOut">;

/** Shown in the preview in place of a number that is not set (never counted). */
export const SMS_NUMBER_UNSET = "(번호 미설정)";

function numberOf(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function noticeNumbers(numbers: SmsNoticeNumbers | null | undefined): [string | null, string | null] {
  return [numberOf(numbers?.customerCenterNumber), numberOf(numbers?.optOutNumber)];
}

/** Notice numbers the customer has not set (unknown customer = none set). */
export function smsMissingNumbers(numbers: SmsNoticeNumbers | null | undefined): SmsMissingNumbers {
  const [center, optOut] = noticeNumbers(numbers);
  return { customerCenter: center === null, optOut: optOut === null };
}

/**
 * Characters added to KS X 1001 in 1998/2002 (€ ® ㉾ at 0xA2E6–0xA2E8). Browsers decode them, some
 * ICU builds (Node) do not; the server (Java EUC-KR) encodes them, so they are always included.
 */
const KS_X_1001_ADDITIONS = [0x20ac, 0x00ae, 0x327e];

let eucKr: ReadonlySet<number> | null | undefined;

/**
 * Code points (above ASCII) representable in EUC-KR = KS X 1001: every two-byte sequence with lead and
 * trail bytes in 0xA1–0xFE decoded once. Browsers implement "euc-kr" as windows-949, so the extended
 * 0x81–0xA0 ranges are deliberately not decoded. User-defined rows decode to the private use area
 * in some decoders and are excluded. `null` when the runtime has no EUC-KR decoder.
 */
function eucKrSet(): ReadonlySet<number> | null {
  if (eucKr !== undefined) return eucKr;
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder("euc-kr");
  } catch {
    eucKr = null;
    return eucKr;
  }
  const set = new Set<number>(KS_X_1001_ADDITIONS);
  const pair = new Uint8Array(2);
  for (let lead = 0xa1; lead <= 0xfe; lead++) {
    for (let trail = 0xa1; trail <= 0xfe; trail++) {
      pair[0] = lead;
      pair[1] = trail;
      const s = decoder.decode(pair);
      const cp = s.codePointAt(0) ?? 0xfffd;
      if (s.length === 1 && cp !== 0xfffd && cp >= 0x80 && !(cp >= 0xe000 && cp <= 0xf8ff)) set.add(cp);
    }
  }
  eucKr = set;
  return eucKr;
}

/** Whether EUC-KR can represent the code point (ASCII always; unknown runtime support counts as yes). */
export function eucKrEncodable(codePoint: number): boolean {
  if (codePoint < 0x80) return true;
  const set = eucKrSet();
  return set === null || set.has(codePoint);
}

/** Character count: Unicode code points, spaces and line breaks included. */
export function textChars(text: string): number {
  return Array.from(text).length;
}

/** EUC-KR byte length: ASCII 1, any other code point 2 (unsupported characters too). */
export function textBytes(text: string): number {
  let bytes = 0;
  for (const ch of text) bytes += (ch.codePointAt(0) ?? 0) < 0x80 ? 1 : 2;
  return bytes;
}

/** Distinct characters EUC-KR cannot represent, in order of first appearance. */
export function unsupportedChars(text: string): string[] {
  const out = new Set<string>();
  for (const ch of text) if (!eucKrEncodable(ch.codePointAt(0) ?? 0)) out.add(ch);
  return [...out];
}

/**
 * Text actually sent (and counted): body plus each enabled notice line whose number the customer has
 * set — `\n고객센터 {번호}`, `\n무료 수신거부 {번호}`. A line without a number is left out.
 */
export function smsFullText(payload: SmsNoticeFields, numbers: SmsNoticeNumbers | null | undefined): string {
  const [center, optOut] = noticeNumbers(numbers);
  return (
    (payload.body ?? "") +
    (payload.customerCenter && center ? `\n고객센터 ${center}` : "") +
    (payload.optOut && optOut ? `\n무료 수신거부 ${optOut}` : "")
  );
}

/** Preview text: like `smsFullText`, but an enabled line without a number reads `고객센터 (번호 미설정)`. */
export function smsPreviewText(payload: SmsNoticeFields, numbers: SmsNoticeNumbers | null | undefined): string {
  const [center, optOut] = noticeNumbers(numbers);
  return (
    (payload.body ?? "") +
    (payload.customerCenter ? `\n고객센터 ${center ?? SMS_NUMBER_UNSET}` : "") +
    (payload.optOut ? `\n무료 수신거부 ${optOut ?? SMS_NUMBER_UNSET}` : "")
  );
}

/** Bytes of the SMS including the notice lines that are sent (`smsBytes` of the contract). */
export function smsBytes(payload: SmsNoticeFields, numbers: SmsNoticeNumbers | null | undefined): number {
  return textBytes(smsFullText(payload, numbers));
}
