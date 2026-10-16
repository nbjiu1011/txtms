import { ADMIN_TOPICS } from "./topics-admin";
import { OPS_TOPICS } from "./topics-ops";
import { START_TOPICS } from "./topics-start";
import { WORK_TOPICS } from "./topics-work";
import type { GuideTopic } from "./types";

/** Every guide topic in index order (start, work, admin, ops, personal). */
export const GUIDE_TOPICS: readonly GuideTopic[] = [...START_TOPICS, ...WORK_TOPICS, ...ADMIN_TOPICS, ...OPS_TOPICS];
