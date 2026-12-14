/**
 * PII redaction helpers for safe production logging in Next.js server actions.
 */
export function maskPhone(phone: unknown): string {
  if (phone === null || phone === undefined) return "[none]";
  const raw = String(phone).trim();
  if (!raw) return "[none]";
  const digits = raw.replace(/\D/g, "");
  if (digits.length <= 4) return "****";
  return `******${digits.slice(-4)}`;
}

export function sanitizeCallLogSummary(payload: Record<string, any>): Record<string, any> {
  return {
    customer_number: maskPhone(payload.customer_number || payload.to),
    customer_country_code: payload.customer_country_code || undefined,
    assigned_number: payload.assigned_number ? maskPhone(payload.assigned_number) : undefined,
    assistant_id: payload.assistant_id || undefined,
    source: payload.additional_data?.source || undefined,
    demo_id: payload.additional_data?.demo_id || undefined,
    additional_data_keys: payload.additional_data ? Object.keys(payload.additional_data) : [],
  };
}
