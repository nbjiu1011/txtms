"use client";

import { useState } from "react";
import { cn, useViewIntent } from "@/shared/lib";
import { ROUTES } from "@/shared/config/routes";
import { Page, PageHeader } from "@/shared/ui";
import { Checkbox } from "@/shared/common";
import { canAccessRoute } from "@/entities/me";
import { ServiceFlow, SetupLane } from "@/widgets/service-flow";
import type { WorkViewProps } from "@/widgets/app-shell";
import { GUIDE_TOPICS } from "../model/topics";
import { topicOfRoute } from "../model/topic-of-route";
import { GUIDE_GROUP_LABEL, type GuideGroup, type GuideTopic } from "../model/types";
import { GuideTopicView } from "./guide-topic";
import styles from "./guide.module.css";

/** View-intent key (= route key): the top bar's help button names the menu to explain. */
const GUIDE_INTENT = "guide";
const GROUPS: GuideGroup[] = ["start", "work", "admin", "ops", "personal"];

/**
 * `guide` tab — 사용 가이드 per menu: the service flow and roles, then each menu's screen, frequent jobs and rules.
 * The index shows the menus the user can open in the selected customer/project (all of them on request).
 */
export function GuideView({ me, context, openTab }: WorkViewProps) {
  const [selected, setSelected] = useState("flow");
  const [mine, setMine] = useState(true);
  // the help button of the top bar asks for the active menu's topic until the user picks another one
  const intent = useViewIntent((s) => s.intents[GUIDE_INTENT] ?? null);
  const fromIntent = topicOfRoute(intent, GUIDE_TOPICS);
  const current = fromIntent ?? GUIDE_TOPICS.find((t) => t.key === selected) ?? GUIDE_TOPICS[0];

  const access = { me, customer: context.customer, projectId: context.projectId };
  const canOpen = (t: GuideTopic) => !t.route || canAccessRoute(ROUTES[t.route].access, access);
  const listed = GUIDE_TOPICS.filter((t) => !mine || canOpen(t) || t.key === current.key);
  const select = (key: string) => {
    useViewIntent.getState().consume(GUIDE_INTENT);
    setSelected(key);
  };

  return (
    <Page>
      <PageHeader
        title="사용 가이드"
        description="메뉴마다 화면 구성, 자주 하는 일, 알아 둘 규칙을 안내합니다. 화면 위쪽의 책 아이콘을 누르면 지금 보고 있는 메뉴의 안내가 열립니다."
      />
      <div className={styles.layout}>
        <nav className={styles.index} aria-label="가이드 목차">
          <Checkbox label="내가 쓸 수 있는 메뉴만" checked={mine} onChange={(e) => setMine(e.target.checked)} />
          {GROUPS.map((group) => {
            const items = listed.filter((t) => t.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className={styles.indexGroup}>
                <h3>{GUIDE_GROUP_LABEL[group]}</h3>
                <ul>
                  {items.map((t) => (
                    <li key={t.key}>
                      <button
                        type="button"
                        className={cn(styles.indexItem, t.key === current.key && styles.on)}
                        aria-current={t.key === current.key ? "page" : undefined}
                        onClick={() => select(t.key)}
                      >
                        {t.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>
        <div className={styles.content}>
          <GuideTopicView
            topic={current}
            canOpen={canOpen(current)}
            onOpen={() => current.route && openTab({ route: current.route, params: {} })}
            related={(current.related ?? [])
              .map((key) => GUIDE_TOPICS.find((t) => t.key === key))
              .filter((t): t is GuideTopic => t !== undefined)}
            onSelect={select}
          />
          {current.key === "flow" ? (
            <div className={styles.flow}>
              <h3>준비</h3>
              <SetupLane />
              <h3>요청 한 건의 흐름</h3>
              <ServiceFlow />
            </div>
          ) : null}
        </div>
      </div>
    </Page>
  );
}
