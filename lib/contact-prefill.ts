/**
 * Maps a ?service= value on /contact to a label in the contact form's service
 * list. Only known values are accepted, so a link cannot put free text into
 * the form.
 */
export const AI_AUDIT_SERVICE = "AI visibility audit (for accounting firms)";

const SERVICE_PREFILL: Record<string, string> = {
  "ai-visibility-audit": AI_AUDIT_SERVICE,
};

export function serviceFromQuery(search: string): string {
  const value = new URLSearchParams(search).get("service");
  if (!value) return "";
  return SERVICE_PREFILL[value.trim().toLowerCase()] ?? "";
}
