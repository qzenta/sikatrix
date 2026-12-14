// Server-only loader for the workspace pages (PR B4). Reads ONLY through lib/workspace/data.ts.
// No caching or memoisation; every request reads fresh. Never logs row content or error detail.

import { getClients, getEngagements, type WorkspaceClient, type WorkspaceEngagement } from "./data";
import { todayInSA } from "./rules";

if (typeof window !== "undefined") {
  throw new Error("lib/workspace/load is server-only and must not be imported into client code");
}

export type WorkspaceData =
  | { ok: true; clients: WorkspaceClient[]; engagements: WorkspaceEngagement[]; truncated: boolean; today: string }
  | { ok: false };

export async function loadWorkspace(): Promise<WorkspaceData> {
  try {
    const [c, e] = await Promise.all([getClients(), getEngagements()]);
    return { ok: true, clients: c.rows, engagements: e.rows, truncated: c.truncated || e.truncated, today: todayInSA() };
  } catch {
    // Missing token, Notion outage or rate limit: show a neutral message, expose no detail.
    return { ok: false };
  }
}
