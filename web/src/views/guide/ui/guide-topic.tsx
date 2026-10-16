import { Panel, PanelBody, PanelHeader, Tag } from "@/shared/ui";
import { Button } from "@/shared/common";
import type { GuideTopic } from "../model/types";
import styles from "./guide.module.css";

export interface GuideTopicViewProps {
  topic: GuideTopic;
  /** Whether the user may open the topic's menu now (else a note instead of the button). */
  canOpen: boolean;
  onOpen: () => void;
  related: GuideTopic[];
  onSelect: (key: string) => void;
}

/** One topic: who and what, 화면 구성, 자주 하는 일 (numbered steps), 알아 둘 규칙, related topics. */
export function GuideTopicView({ topic, canOpen, onOpen, related, onSelect }: GuideTopicViewProps) {
  return (
    <article className={styles.topic} aria-labelledby={`guide-${topic.key}`}>
      <header className={styles.topicHead}>
        <div>
          <h2 id={`guide-${topic.key}`}>{topic.title}</h2>
          <p className={styles.summary}>{topic.summary}</p>
          <p className={styles.audience}>
            <Tag variant="fill">사용자</Tag> {topic.audience}
          </p>
        </div>
        {topic.route ? (
          canOpen ? (
            <Button variant="pri" onClick={onOpen}>
              이 화면 열기
            </Button>
          ) : (
            <span className={styles.locked}>지금 선택한 고객사·프로젝트의 역할로는 열 수 없는 메뉴입니다</span>
          )
        ) : null}
      </header>

      {topic.screen.length ? (
        <Panel className={styles.block}>
          <PanelHeader title="화면 구성" />
          <PanelBody>
            <ul className={styles.list}>
              {topic.screen.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
      ) : null}

      {topic.tasks.length ? (
        <Panel className={styles.block}>
          <PanelHeader title="자주 하는 일" />
          <PanelBody className={styles.tasks}>
            {topic.tasks.map((task) => (
              <section key={task.title} className={styles.task}>
                <h3>{task.title}</h3>
                <ol>
                  {task.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>
            ))}
          </PanelBody>
        </Panel>
      ) : null}

      {topic.rules.length ? (
        <Panel className={styles.block}>
          <PanelHeader title="알아 둘 규칙" />
          <PanelBody>
            <ul className={styles.list}>
              {topic.rules.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
      ) : null}

      {related.length ? (
        <nav className={styles.related} aria-label="관련 안내">
          <span>관련 안내</span>
          {related.map((r) => (
            <Button key={r.key} size="sm" variant="ghost" onClick={() => onSelect(r.key)}>
              {r.title}
            </Button>
          ))}
        </nav>
      ) : null}
    </article>
  );
}
