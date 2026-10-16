import type { RouteKey } from "@/shared/config/routes";
import type { GuideTopic } from "./types";

/** Detail tabs share their menu's topic (요청 상세 → 요청, 공지 상세 → 공지 …). */
const DETAIL_OF: Partial<Record<RouteKey, RouteKey>> = {
  request: "requests",
  content: "requests",
  notice: "notices",
  adminUser: "adminUsers",
  adminNotice: "adminNotices",
  opsCustomer: "opsCustomers",
};

/** The topic explaining a route (the help button of the top bar), or null for routes without one. */
export function topicOfRoute(route: string | null, topics: readonly GuideTopic[]): GuideTopic | null {
  if (!route) return null;
  const menu = DETAIL_OF[route as RouteKey] ?? route;
  return topics.find((t) => t.route === menu) ?? null;
}
