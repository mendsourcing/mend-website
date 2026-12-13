// Server-only helpers for calling the MeND CRM (services.mendsourcing.com).
//
// CRM_WEBSITE_SECRET has no NEXT_PUBLIC_ prefix, so Next never inlines it
// into browser bundles. Import this file only from server code (route
// handlers, server components). The CRM requires the header on
// /api/training-cohorts/enroll, /masterclass-deposit and /api/training-session,
// and returns the Zoom link + calendar id on the cohort list only when the
// header is present.

export const CRM_URL = process.env.CRM_URL || "https://services.mendsourcing.com";

export function crmHeaders(): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.CRM_WEBSITE_SECRET) h["x-mend-website-secret"] = process.env.CRM_WEBSITE_SECRET;
  return h;
}
