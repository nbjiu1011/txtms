import type { RouteKey } from "@/shared/config/routes";

/** Index groups of the guide (the start topics, then the sidebar menu groups). */
export type GuideGroup = "start" | "work" | "admin" | "ops" | "personal";

export const GUIDE_GROUP_LABEL: Record<GuideGroup, string> = {
  start: "시작하기",
  work: "업무",
  admin: "고객사 관리",
  ops: "운영 관리",
  personal: "개인",
};

/** One frequent job on the screen, as numbered steps. */
export interface GuideTask {
  title: string;
  steps: string[];
}

export interface GuideTopic {
  key: string;
  title: string;
  group: GuideGroup;
  /** The menu the topic explains (「이 화면 열기」 and the access check); none for the start topics. */
  route?: RouteKey;
  /** Who uses it. */
  audience: string;
  summary: string;
  /** 화면 구성 */
  screen: string[];
  /** 자주 하는 일 */
  tasks: GuideTask[];
  /** 알아 둘 규칙 */
  rules: string[];
  /** Keys of related topics. */
  related?: string[];
}
