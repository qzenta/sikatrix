/**
 * Maps a ?service= value on /contact to a label in the contact form's service
 * list. Only known values are accepted, so a link cannot put free text into
 * the form.
 */
export const AI_AUDIT_SERVICE = "AI visibility audit (for accounting firms)";
export const PRACTICE_FEEDS_SERVICE = "Practice deadline feeds (for accounting firms)";
export const BULK_VAT201_SERVICE = "Bulk VAT201 checker (for bookkeepers)";

const SERVICE_PREFILL: Record<string, string> = {
  "ai-visibility-audit": AI_AUDIT_SERVICE,
  "practice-deadline-feeds": PRACTICE_FEEDS_SERVICE,
  "bulk-vat201-checker": BULK_VAT201_SERVICE,
};

export function serviceFromQuery(search: string): string {
  const value = new URLSearchParams(search).get("service");
  if (!value) return "";
  return SERVICE_PREFILL[value.trim().toLowerCase()] ?? "";
}
