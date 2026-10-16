import { describe, expect, it } from "vitest";
import { ADMIN_MENU, OPS_MENU, ROUTES, WORK_MENU, isRouteKey } from "@/shared/config/routes";
import { topicOfRoute } from "./topic-of-route";
import { GUIDE_TOPICS } from "./topics";

describe("guide topics", () => {
  it("covers every menu of the sidebar and 내 설정", () => {
    for (const route of [...WORK_MENU, ...ADMIN_MENU, ...OPS_MENU, "profile" as const]) {
      expect(GUIDE_TOPICS.some((t) => t.route === route), route).toBe(true);
    }
  });

  it("has unique keys, real routes and related keys, and something to read", () => {
    const keys = GUIDE_TOPICS.map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const t of GUIDE_TOPICS) {
      if (t.route) expect(isRouteKey(t.route) && ROUTES[t.route].enabled, t.key).toBe(true);
      for (const r of t.related ?? []) expect(keys, `${t.key} → ${r}`).toContain(r);
      expect(t.summary.length, t.key).toBeGreaterThan(0);
      expect(t.screen.length + t.tasks.length + t.rules.length, t.key).toBeGreaterThan(0);
    }
  });

  it("maps detail tabs to their menu's topic", () => {
    expect(topicOfRoute("request", GUIDE_TOPICS)?.key).toBe("requests");
    expect(topicOfRoute("content", GUIDE_TOPICS)?.key).toBe("requests");
    expect(topicOfRoute("adminUser", GUIDE_TOPICS)?.key).toBe("adminUsers");
    expect(topicOfRoute("opsCustomer", GUIDE_TOPICS)?.key).toBe("opsCustomers");
    expect(topicOfRoute("review", GUIDE_TOPICS)?.key).toBe("review");
    expect(topicOfRoute("guide", GUIDE_TOPICS)).toBeNull();
    expect(topicOfRoute(null, GUIDE_TOPICS)).toBeNull();
  });
});
