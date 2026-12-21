import { VAT201_FIELDS, checkVat201, type Vat201FieldKey, type Vat201Input, type Vat201Result } from "@/lib/rules/vat201-check";

/**
 * Bulk VAT201 checks: many returns in one go, from a CSV the bookkeeper pastes or
 * opens on their own device. Runs in the browser; figures are never sent or stored.
 */

export const BULK_FREE_ROWS = 3;
export const BULK_MAX_ROWS = 500;

const FIELD_BY_NUMBER = new Map(VAT201_FIELDS.map((f) => [f.number.toUpperCase(), f.key]));

export const BULK_TEMPLATE_HEADER = ["client", ...VAT201_FIELDS.map((f) => f.number)].join(",");

export interface BulkRow {
  row: number;
  client: string;
  input: Vat201Input;
  problems: string[];
}

export interface BulkResult extends BulkRow {
  result: Vat201Result | null;
  status: "ok" | "errors" | "review" | "unreadable";
}

/** Split one CSV line, honouring double-quoted cells. */
export function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cell); cell = ""; }
    else cell += ch;
  }
  out.push(cell);
  return out.map((c) => c.trim());
}

function parseAmount(raw: string): number | null {
  const s = raw.replace(/[R\s]/g, "").replace(/,(?=\d{3}(\D|$))/g, "");
  if (s === "") return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
  return Number(s);
}

export function parseBulkCsv(text: string): { rows: BulkRow[]; errors: string[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return { rows: [], errors: ["Paste or open a CSV with a header row and at least one return."] };
  const header = splitCsvLine(lines[0]).map((h) => h.replace(/^field\s*/i, "").toUpperCase());
  if (header[0] !== "CLIENT") return { rows: [], errors: ['The first column must be "client". Download the template to see the layout.'] };
  const keys: (Vat201FieldKey | null)[] = header.slice(1).map((h) => FIELD_BY_NUMBER.get(h) ?? null);
  const unknown = header.slice(1).filter((_, i) => !keys[i]);
  const errors = unknown.length ? [`Unknown column${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}. These are ignored.`] : [];
  const body = lines.slice(1);
  if (body.length > BULK_MAX_ROWS) errors.push(`Only the first ${BULK_MAX_ROWS} returns are checked in one batch.`);
  const rows = body.slice(0, BULK_MAX_ROWS).map((line, i) => {
    const cells = splitCsvLine(line);
    const input: Vat201Input = {};
    const problems: string[] = [];
    keys.forEach((key, j) => {
      if (!key) return;
      const amount = parseAmount(cells[j + 1] ?? "");
      if (amount === null) return;
      if (Number.isNaN(amount)) problems.push(`Field ${header[j + 1]} is not a number.`);
      else input[key] = amount;
    });
    return { row: i + 2, client: cells[0] || `Row ${i + 2}`, input, problems };
  });
  return { rows, errors };
}

export function checkBulk(rows: BulkRow[]): BulkResult[] {
  return rows.map((r) => {
    if (r.problems.length) return { ...r, result: null, status: "unreadable" as const };
    const result = checkVat201(r.input);
    const status = result.errors.length ? "errors" : result.reviewPoints.length ? "review" : "ok";
    return { ...r, result, status };
  });
}

const STATUS_TEXT: Record<BulkResult["status"], string> = {
  ok: "No errors found",
  errors: "Errors to fix",
  review: "Review points",
  unreadable: "Could not read",
};

export const statusText = (s: BulkResult["status"]) => STATUS_TEXT[s];

const csvCell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

export function resultsToCsv(results: BulkResult[]): string {
  const head = ["row", "client", "status", "expected_13", "expected_19", "expected_20", "findings"].join(",");
  const lines = results.map((r) =>
    [
      String(r.row),
      csvCell(r.client),
      statusText(r.status),
      r.result ? r.result.expected13.toFixed(2) : "",
      r.result ? r.result.expected19.toFixed(2) : "",
      r.result ? r.result.expected20.toFixed(2) : "",
      csvCell([...r.problems, ...(r.result?.errors ?? []), ...(r.result?.reviewPoints ?? [])].join(" | ")),
    ].join(",")
  );
  return [head, ...lines].join("\r\n") + "\r\n";
}
