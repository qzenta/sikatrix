// Server-only, READ-ONLY Notion client for the staff workspace (PR B2).
// Built-in fetch only; no dependencies. Nothing imports this module yet (B3/B4 will).
//
// Safety properties, enforced in code and covered by tests/workspace-notion.test.ts:
//  - Token comes only from NOTION_CLIENT_WORKSPACE_TOKEN, read at call time.
//  - Only the two allowed databases / data sources can be queried; any other ID is refused.
//  - Only: POST .../databases/{id}/query, POST .../data_sources/{id}/query (reads), and GET /pages/{id}.
//    Every other method or endpoint throws before any network call.
//  - Raw Notion results are returned; no field mapping here (B3 owns the field allowlist).
//  - Logs contain only status codes and row counts, never bodies, contact details or the token.

if (typeof window !== "undefined") {
  throw new Error("lib/workspace/notion is server-only and must not be imported into client code");
}

export const CLIENT_REGISTER = {
  databaseId: "32d8e3e0-4cde-8093-afbe-e879f5a7ce2b",
  dataSourceId: "32d8e3e0-4cde-8071-b7b0-000b763c7f72",
} as const;

export const ENGAGEMENTS_LOG = {
  databaseId: "32f8e3e0-4cde-80ef-814f-e20b74d9a12e",
  dataSourceId: "32f8e3e0-4cde-80ed-9572-000bdabaf187",
} as const;

export const MAX_ROWS_PER_CALL = 500;
const PAGE_SIZE = 100;
const NOTION_API = "https://api.notion.com/v1";
const NOTION_VERSION = "2025-09-03";
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRY_WAIT_MS = 30_000;

const normId = (id: string) => id.replace(/-/g, "").toLowerCase();
const UUID_RE = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

const ALLOWED_DATABASES = new Set([CLIENT_REGISTER.databaseId, ENGAGEMENTS_LOG.databaseId].map(normId));
const ALLOWED_DATA_SOURCES = new Set([CLIENT_REGISTER.dataSourceId, ENGAGEMENTS_LOG.dataSourceId].map(normId));

export class NotionAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotionAccessError";
  }
}

export type NotionQuery = {
  filter?: unknown;
  sorts?: unknown[];
};

export type NotionQueryResult = {
  /** Raw Notion page objects, unmapped. */
  results: Record<string, unknown>[];
  /** True if more rows existed beyond MAX_ROWS_PER_CALL and were not fetched. */
  truncated: boolean;
};

export type NotionClientDeps = {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  log?: (line: string) => void;
};

function getToken(): string {
  const token = process.env.NOTION_CLIENT_WORKSPACE_TOKEN;
  if (!token || !token.trim()) {
    throw new NotionAccessError("NOTION_CLIENT_WORKSPACE_TOKEN is not set; the workspace Notion client is disabled");
  }
  return token.trim();
}

/** Validate method + path against the read-only allowlist. Throws on anything else. */
export function assertAllowedRequest(method: string, path: string): void {
  const m = method.toUpperCase();
  if (m === "POST") {
    const q = /^\/(databases|data_sources)\/([^/]+)\/query$/.exec(path);
    if (!q) throw new NotionAccessError(`Refused: POST ${path.split("?")[0].slice(0, 40)} is not an allowed read endpoint`);
    const allowed = q[1] === "databases" ? ALLOWED_DATABASES : ALLOWED_DATA_SOURCES;
    if (!UUID_RE.test(q[2]) || !allowed.has(normId(q[2]))) {
      throw new NotionAccessError("Refused: ID is not one of the allowed workspace databases or data sources");
    }
    return;
  }
  if (m === "GET") {
    const p = /^\/pages\/([^/?]+)$/.exec(path);
    if (!p || !UUID_RE.test(p[1])) throw new NotionAccessError("Refused: GET is only allowed for /pages/{id}");
    return;
  }
  throw new NotionAccessError(`Refused: HTTP method ${m} is not allowed (read-only client)`);
}

export function createNotionClient(deps: NotionClientDeps = {}) {
  const fetchImpl = deps.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const log = deps.log ?? ((line: string) => console.info(line));

  async function request(method: string, path: string, body?: unknown): Promise<Record<string, unknown>> {
    assertAllowedRequest(method, path);
    const token = getToken();
    const label = `${method.toUpperCase()} ${path.replace(/\/[0-9a-f-]{32,36}\//i, "/{id}/").replace(/\/[0-9a-f-]{32,36}$/i, "/{id}")}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetchImpl(`${NOTION_API}${path}`, {
        method: method.toUpperCase(),
        headers: {
          Authorization: `Bearer ${token}`,
          "Notion-Version": NOTION_VERSION,
          "Content-Type": "application/json",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        cache: "no-store",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      log(`[notion] ${label} status=${res.status}`);

      if (res.status === 429 && attempt === 0) {
        const secs = Number(res.headers.get("retry-after"));
        const wait = Number.isFinite(secs) && secs > 0 ? Math.min(secs * 1000, MAX_RETRY_WAIT_MS) : 1000;
        await sleep(wait);
        continue;
      }
      if (!res.ok) throw new NotionAccessError(`Notion request failed with status ${res.status}`);
      return (await res.json()) as Record<string, unknown>;
    }
    throw new NotionAccessError("Notion request failed with status 429 after one retry");
  }

  async function queryAll(kind: "databases" | "data_sources", id: string, query: NotionQuery): Promise<NotionQueryResult> {
    const results: Record<string, unknown>[] = [];
    let cursor: string | undefined;
    let truncated = false;

    while (true) {
      const remaining = MAX_ROWS_PER_CALL - results.length;
      const body: Record<string, unknown> = { page_size: Math.min(PAGE_SIZE, remaining) };
      if (query.filter !== undefined) body.filter = query.filter;
      if (query.sorts !== undefined) body.sorts = query.sorts;
      if (cursor) body.start_cursor = cursor;

      const page = await request("POST", `/${kind}/${id}/query`, body);
      const rows = Array.isArray(page.results) ? (page.results as Record<string, unknown>[]) : [];
      results.push(...rows.slice(0, remaining));

      const hasMore = page.has_more === true && typeof page.next_cursor === "string";
      if (!hasMore) break;
      if (results.length >= MAX_ROWS_PER_CALL) {
        truncated = true;
        break;
      }
      cursor = page.next_cursor as string;
    }
    log(`[notion] ${kind}/query rows=${results.length} truncated=${truncated}`);
    return { results, truncated };
  }

  return {
    /** Query a database (read). Only the two allowed databases are accepted. */
    queryDatabase: (databaseId: string, query: NotionQuery = {}) => queryAll("databases", databaseId, query),
    /** Query a data source (read). Only the two allowed data sources are accepted. */
    queryDataSource: (dataSourceId: string, query: NotionQuery = {}) => queryAll("data_sources", dataSourceId, query),
    /**
     * GET a page. The ID cannot be allowlisted in advance, so the page is only returned if
     * its parent is one of the allowed databases or data sources; otherwise it is refused.
     */
    async getPage(pageId: string): Promise<Record<string, unknown>> {
      const page = await request("GET", `/pages/${pageId}`);
      const parent = (page.parent ?? {}) as Record<string, unknown>;
      const pid = (k: string) => (typeof parent[k] === "string" ? normId(parent[k] as string) : "");
      if (!ALLOWED_DATABASES.has(pid("database_id")) && !ALLOWED_DATA_SOURCES.has(pid("data_source_id"))) {
        throw new NotionAccessError("Refused: page does not belong to an allowed workspace database");
      }
      return page;
    },
  };
}

export type NotionClient = ReturnType<typeof createNotionClient>;
