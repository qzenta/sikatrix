import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import {
  createNotionClient,
  CLIENT_REGISTER,
  ENGAGEMENTS_LOG,
  MAX_ROWS_PER_CALL,
  NotionAccessError,
  assertAllowedRequest,
} from "../lib/workspace/notion";

const TOKEN = "secret_test_token_value_123456";
const EMAIL = "jane.client@example.com";
const PHONE = "+27 82 555 0199";
const OTHER_ID = "11111111-2222-3333-4444-555555555555";

const row = (i: number) => ({
  object: "page",
  id: `row-${i}`,
  parent: { type: "data_source_id", data_source_id: CLIENT_REGISTER.dataSourceId },
  properties: { Email: { email: EMAIL }, Phone: { phone_number: PHONE } },
});
const rows = (n: number, from = 0) => Array.from({ length: n }, (_, i) => row(from + i));
const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });

let logs: string[];
const make = (fetchImpl: typeof fetch, sleep = vi.fn(async () => {})) =>
  createNotionClient({ fetchImpl, sleep, log: (l) => logs.push(l) });

beforeEach(() => {
  logs = [];
  process.env.NOTION_CLIENT_WORKSPACE_TOKEN = TOKEN;
});
afterEach(() => {
  delete process.env.NOTION_CLIENT_WORKSPACE_TOKEN;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("token handling", () => {
  it("throws a clear error when NOTION_CLIENT_WORKSPACE_TOKEN is missing, without any token text", async () => {
    delete process.env.NOTION_CLIENT_WORKSPACE_TOKEN;
    process.env.NOTION_TOKEN = "must_not_be_used_abc";
    const fetchImpl = vi.fn();
    const client = make(fetchImpl as unknown as typeof fetch);
    try {
      await client.queryDataSource(CLIENT_REGISTER.dataSourceId);
      throw new Error("should have thrown");
    } catch (e) {
      expect((e as Error).message).toContain("NOTION_CLIENT_WORKSPACE_TOKEN is not set");
      expect((e as Error).message).not.toContain("must_not_be_used_abc");
      expect((e as Error).message).not.toContain(TOKEN);
    } finally {
      delete process.env.NOTION_TOKEN;
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("never reads NOTION_TOKEN (runtime spy and source scan)", async () => {
    const reads: string[] = [];
    const realEnv = process.env;
    process.env = new Proxy(realEnv, {
      get(t, p, r) {
        if (typeof p === "string") reads.push(p);
        return Reflect.get(t, p, r);
      },
    });
    try {
      const fetchImpl = vi.fn(async () => json({ results: rows(1), has_more: false }));
      await make(fetchImpl as unknown as typeof fetch).queryDataSource(CLIENT_REGISTER.dataSourceId);
    } finally {
      process.env = realEnv;
    }
    expect(reads).toContain("NOTION_CLIENT_WORKSPACE_TOKEN");
    expect(reads).not.toContain("NOTION_TOKEN");
    expect(fs.readFileSync("lib/workspace/notion.ts", "utf8")).not.toMatch(/\bNOTION_TOKEN\b/);
  });

  it("sends the token as a Bearer header to api.notion.com only", async () => {
    const fetchImpl = vi.fn(async () => json({ results: [], has_more: false }));
    await make(fetchImpl as unknown as typeof fetch).queryDatabase(ENGAGEMENTS_LOG.databaseId);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(`https://api.notion.com/v1/databases/${ENGAGEMENTS_LOG.databaseId}/query`);
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${TOKEN}`);
    expect(init.method).toBe("POST");
  });
});

describe("allowed IDs", () => {
  it("accepts the four allowed IDs", async () => {
    const fetchImpl = vi.fn(async () => json({ results: [], has_more: false }));
    const c = make(fetchImpl as unknown as typeof fetch);
    await c.queryDatabase(CLIENT_REGISTER.databaseId);
    await c.queryDataSource(CLIENT_REGISTER.dataSourceId);
    await c.queryDatabase(ENGAGEMENTS_LOG.databaseId);
    await c.queryDataSource(ENGAGEMENTS_LOG.dataSourceId);
    await c.queryDatabase(CLIENT_REGISTER.databaseId.replace(/-/g, "").toUpperCase());
    expect(fetchImpl).toHaveBeenCalledTimes(5);
  });

  it("refuses unknown IDs, wrong-kind IDs and path tricks before any network call", async () => {
    const fetchImpl = vi.fn();
    const c = make(fetchImpl as unknown as typeof fetch);
    const bad: [() => Promise<unknown>, string][] = [
      [() => c.queryDatabase(OTHER_ID), "unknown database"],
      [() => c.queryDataSource(OTHER_ID), "unknown data source"],
      [() => c.queryDatabase(CLIENT_REGISTER.dataSourceId), "data source id used as database"],
      [() => c.queryDataSource(ENGAGEMENTS_LOG.databaseId), "database id used as data source"],
      [() => c.queryDatabase(`${CLIENT_REGISTER.databaseId}/../../users`), "path traversal"],
      [() => c.queryDatabase(""), "empty"],
      [() => c.getPage("not-a-uuid"), "bad page id"],
      [() => c.getPage(`${OTHER_ID}/comments`), "page subpath"],
    ];
    for (const [fn, name] of bad) await expect(fn(), name).rejects.toBeInstanceOf(NotionAccessError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("getPage returns a page only if its parent is an allowed database or data source", async () => {
    const ok = { id: OTHER_ID, parent: { type: "data_source_id", data_source_id: ENGAGEMENTS_LOG.dataSourceId } };
    const foreign = { id: OTHER_ID, parent: { type: "database_id", database_id: "99999999-9999-9999-9999-999999999999" } };
    const orphan = { id: OTHER_ID, parent: { type: "workspace", workspace: true } };
    const mk = (body: unknown) => make(vi.fn(async () => json(body)) as unknown as typeof fetch);
    await expect(mk(ok).getPage(OTHER_ID)).resolves.toMatchObject({ id: OTHER_ID });
    await expect(mk(foreign).getPage(OTHER_ID)).rejects.toBeInstanceOf(NotionAccessError);
    await expect(mk(orphan).getPage(OTHER_ID)).rejects.toBeInstanceOf(NotionAccessError);
  });
});

describe("read-only enforcement", () => {
  it("exposes no write-capable methods", () => {
    const c = make(vi.fn() as unknown as typeof fetch) as Record<string, unknown>;
    expect(Object.keys(c).sort()).toEqual(["getPage", "queryDataSource", "queryDatabase"]);
  });

  it("source contains no write endpoints or write HTTP verbs", () => {
    const src = fs.readFileSync("lib/workspace/notion.ts", "utf8");
    expect(src).not.toMatch(/["'`](PATCH|PUT|DELETE)["'`]/);
    expect(src).not.toMatch(/\/blocks|\/comments|\/children|archived|in_trash/);
  });

  it("refuses write methods and non-read endpoints through the request guard", async () => {
    // The guard is exercised through the only public paths; also verify it by a spoofed fetch call count.
    const fetchImpl = vi.fn();
    const c = make(fetchImpl as unknown as typeof fetch);
    // Attempts to smuggle a write via the ID argument must be refused.
    await expect(c.queryDatabase(`${CLIENT_REGISTER.databaseId}/query?x=1`)).rejects.toBeInstanceOf(NotionAccessError);
    await expect(c.getPage(`${OTHER_ID}?archived=true`)).rejects.toBeInstanceOf(NotionAccessError);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("only issues POST query and GET page requests", async () => {
    const methods: string[] = [];
    const fetchImpl = vi.fn(async (url: string, init: RequestInit) => {
      methods.push(`${init.method} ${new URL(url).pathname}`);
      return String(url).includes("/pages/")
        ? json({ id: OTHER_ID, parent: { database_id: CLIENT_REGISTER.databaseId } })
        : json({ results: [], has_more: false });
    });
    const c = make(fetchImpl as unknown as typeof fetch);
    await c.queryDataSource(CLIENT_REGISTER.dataSourceId);
    await c.getPage(OTHER_ID);
    expect(methods).toEqual([
      `POST /v1/data_sources/${CLIENT_REGISTER.dataSourceId}/query`,
      `GET /v1/pages/${OTHER_ID}`,
    ]);
  });
});

describe("pagination and limits", () => {
  it("follows has_more / next_cursor and returns raw results", async () => {
    const bodies: Record<string, unknown>[] = [];
    const fetchImpl = vi.fn(async (_u: string, init: RequestInit) => {
      const b = JSON.parse(init.body as string);
      bodies.push(b);
      return b.start_cursor
        ? json({ results: rows(30, 100), has_more: false, next_cursor: null })
        : json({ results: rows(100), has_more: true, next_cursor: "cur-1" });
    });
    const out = await make(fetchImpl as unknown as typeof fetch).queryDataSource(CLIENT_REGISTER.dataSourceId, {
      filter: { property: "Status", status: { equals: "Active" } },
    });
    expect(out.results).toHaveLength(130);
    expect(out.truncated).toBe(false);
    expect(out.results[0]).toEqual(row(0)); // raw, unmapped
    expect(bodies[0]).toMatchObject({ page_size: 100, filter: { property: "Status" } });
    expect(bodies[1]).toMatchObject({ start_cursor: "cur-1" });
  });

  it("stops at the 500-row cap and reports truncation", async () => {
    let n = 0;
    const fetchImpl = vi.fn(async (_u: string, init: RequestInit) => {
      const b = JSON.parse(init.body as string);
      const out = rows(b.page_size, n);
      n += b.page_size;
      return json({ results: out, has_more: true, next_cursor: `c${n}` });
    });
    const out = await make(fetchImpl as unknown as typeof fetch).queryDatabase(CLIENT_REGISTER.databaseId);
    expect(MAX_ROWS_PER_CALL).toBe(500);
    expect(out.results).toHaveLength(500);
    expect(out.truncated).toBe(true);
    expect(fetchImpl).toHaveBeenCalledTimes(5);
  });

  it("does not report truncation when exactly 500 rows exist", async () => {
    let n = 0;
    const fetchImpl = vi.fn(async (_u: string, init: RequestInit) => {
      const b = JSON.parse(init.body as string);
      const out = rows(b.page_size, n);
      n += b.page_size;
      return json({ results: out, has_more: n < 500, next_cursor: n < 500 ? `c${n}` : null });
    });
    const out = await make(fetchImpl as unknown as typeof fetch).queryDatabase(CLIENT_REGISTER.databaseId);
    expect(out.results).toHaveLength(500);
    expect(out.truncated).toBe(false);
  });
});

describe("rate limiting", () => {
  it("retries once after Retry-After on 429, then succeeds", async () => {
    const sleep = vi.fn(async () => {});
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(json({ message: `leaks ${EMAIL}` }, 429, { "retry-after": "2" }))
      .mockResolvedValueOnce(json({ results: rows(2), has_more: false }));
    const out = await make(fetchImpl as unknown as typeof fetch, sleep).queryDataSource(CLIENT_REGISTER.dataSourceId);
    expect(out.results).toHaveLength(2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledTimes(1);
    expect(sleep).toHaveBeenCalledWith(2000);
  });

  it("gives up after a second 429 and does not retry again", async () => {
    const sleep = vi.fn(async () => {});
    const fetchImpl = vi.fn(async () => json({ message: "slow down" }, 429, { "retry-after": "1" }));
    await expect(
      make(fetchImpl as unknown as typeof fetch, sleep).queryDataSource(CLIENT_REGISTER.dataSourceId)
    ).rejects.toThrow(/429/);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it("does not retry other errors, and error text never contains the body or token", async () => {
    const fetchImpl = vi.fn(async () => json({ message: `bad ${EMAIL} ${PHONE}` }, 500));
    try {
      await make(fetchImpl as unknown as typeof fetch).queryDataSource(CLIENT_REGISTER.dataSourceId);
      throw new Error("should have thrown");
    } catch (e) {
      const m = (e as Error).message;
      expect(m).toContain("500");
      for (const s of [EMAIL, PHONE, TOKEN]) expect(m).not.toContain(s);
    }
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

describe("logging", () => {
  it("writes no console output containing emails, phone numbers or the token", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}));
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(json({ results: rows(3), has_more: true, next_cursor: "x" }))
      .mockResolvedValueOnce(json({ results: rows(2, 3), has_more: false }));
    // default logger (console.info) on purpose
    const c = createNotionClient({ fetchImpl: fetchImpl as unknown as typeof fetch, sleep: async () => {} });
    await c.queryDataSource(CLIENT_REGISTER.dataSourceId);
    const all = spies.flatMap((s) => s.mock.calls.map((a) => a.map(String).join(" "))).join("\n");
    expect(all).toContain("status=200");
    expect(all).toContain("rows=5");
    for (const s of [EMAIL, PHONE, TOKEN, "jane", "555"]) expect(all).not.toContain(s);
  });

  it("injected log lines contain only status codes and row counts", async () => {
    const fetchImpl = vi.fn(async () => json({ results: rows(4), has_more: false }));
    await make(fetchImpl as unknown as typeof fetch).queryDataSource(CLIENT_REGISTER.dataSourceId);
    expect(logs.length).toBeGreaterThan(0);
    for (const l of logs) {
      expect(l).toMatch(/^\[notion\] /);
      for (const s of [EMAIL, PHONE, TOKEN, CLIENT_REGISTER.dataSourceId]) expect(l).not.toContain(s);
    }
  });
});

describe("server-only boundary", () => {
  it("is not imported by any app, component or middleware file yet", () => {
    const walk = (d: string): string[] =>
      fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(ts|tsx)$/.test(e.name) ? [`${d}/${e.name}`] : []
      );
    const files = [...walk("app"), ...walk("components"), "middleware.ts"];
    for (const f of files) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/workspace\/notion/);
  });
});

describe("request guard", () => {
  const dbQuery = `/databases/${CLIENT_REGISTER.databaseId}/query`;
  it("refuses every write method on every path", () => {
    for (const m of ["PATCH", "PUT", "DELETE", "patch", "HEAD", "OPTIONS", "TRACE"]) {
      for (const p of [dbQuery, `/pages/${OTHER_ID}`, `/blocks/${OTHER_ID}/children`, "/pages", "/comments"]) {
        expect(() => assertAllowedRequest(m, p), `${m} ${p}`).toThrow(NotionAccessError);
      }
    }
  });
  it("refuses POST to create, update, comment or append endpoints", () => {
    for (const p of ["/pages", `/pages/${OTHER_ID}`, "/comments", `/blocks/${OTHER_ID}/children`, "/databases", `/databases/${CLIENT_REGISTER.databaseId}`, "/search", `/data_sources/${CLIENT_REGISTER.dataSourceId}`]) {
      expect(() => assertAllowedRequest("POST", p), p).toThrow(NotionAccessError);
    }
  });
  it("allows exactly the three read shapes", () => {
    expect(() => assertAllowedRequest("POST", dbQuery)).not.toThrow();
    expect(() => assertAllowedRequest("POST", `/data_sources/${ENGAGEMENTS_LOG.dataSourceId}/query`)).not.toThrow();
    expect(() => assertAllowedRequest("GET", `/pages/${OTHER_ID}`)).not.toThrow();
    expect(() => assertAllowedRequest("GET", dbQuery)).toThrow(NotionAccessError);
  });
});
