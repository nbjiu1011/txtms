/**
 * Fixed sample shown in the AI 초안 생성 preview. The feature is not built yet: the popup only shows what it will
 * look like (customer QA, 2026-11-06), so these are not generated and never sent anywhere.
 */
export const AI_DRAFT_SAMPLE = {
  phraseType: "알림톡 본문",
  reference: [
    "- 알림 유형: 이체 완료 안내",
    "- 발송 시점: 고객이 모바일뱅킹에서 계좌이체를 완료한 직후",
    "- 포함 정보: 고객명, 출금계좌, 받는 분, 이체금액, 이체일시",
    "- 참고 사항: 본인이 요청하지 않은 거래일 경우",
    "고객센터(1588-0000)로 연락하도록 안내해야 합니다.",
  ].join("\n"),
  results: [
    {
      title: "[OO은행] 이체 완료 안내",
      body: [
        "#{고객명}님, 요청하신 이체가 정상적으로 완료되었습니다.",
        "",
        "■ 출금계좌: #{출금계좌}",
        "■ 받는 분: #{받는분}",
        "■ 이체금액: #{이체금액}원",
        "■ 이체일시: #{이체일시}",
        "",
        "본인이 요청하지 않은 거래라면 즉시",
        "고객센터(1588-0000)로 연락해 주세요.",
      ].join("\n"),
    },
    {
      title: "[OO은행] 이체가 완료되었어요",
      body: [
        "안녕하세요, #{고객명}님.",
        "#{받는분}님에게 #{이체금액}원을 보냈습니다.",
        "",
        "▶ 이체 정보",
        "- 출금계좌: #{출금계좌}",
        "- 이체일시: #{이체일시}",
        "",
        "※ 본 메시지는 고객님의 금융거래 안전을 위해 발송되었습니다.",
        "본인이 요청하지 않은 거래라면 고객센터(1588-0000)로 연락해 주세요.",
      ].join("\n"),
    },
  ],
} as const;

/** Splits a body into plain text and `#{변수}` parts (the variables are highlighted). */
export function splitVariables(text: string): { text: string; variable: boolean }[] {
  return text
    .split(/(#\{[^}]+\})/)
    .filter((part) => part !== "")
    .map((part) => ({ text: part, variable: /^#\{[^}]+\}$/.test(part) }));
}
