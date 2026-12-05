// Conversion events for GA4 (gtag) and PostHog. Call once per successful
// form submit. Both tags load from app/layout.tsx; gtag only when
// NEXT_PUBLIC_GA_ID is set, so every call is guarded for absence.
//
// GA4 event name `generate_lead` is a recommended event; it gets marked
// as a key event in the GA4 admin (property 481225128) so it counts as a
// conversion in reports and in the CRM acquisition panel.
type Gtag = (...args: unknown[]) => void;
type PostHog = {
  capture?: (event: string, props?: Record<string, unknown>) => void;
  identify?: (id: string, setProps?: Record<string, unknown>) => void;
};

/**
 * Tie the anonymous browsing person to their email the moment we have it
 * (PostHog audit gap 7: window.mendIdentify was dead code, so form
 * submitters stayed anonymous and attribution-to-paid was blind). $set-s
 * email (+company) on the person profile. Safe to repeat.
 */
export function identifyVisitor(email: unknown, props: Record<string, unknown> = {}): void {
  try {
    const em = String(email || "").trim().toLowerCase();
    if (!em || !em.includes("@")) return;
    const ph = (window as unknown as { posthog?: PostHog }).posthog;
    if (ph && typeof ph.identify === "function") ph.identify(em, { email: em, ...props });
  } catch { /* PostHog stub not ready */ }
}

/** Fire a bare PostHog event (begin_checkout etc.) — guarded like the rest. */
export function trackEvent(event: string, props: Record<string, unknown> = {}): void {
  try {
    const ph = (window as unknown as { posthog?: PostHog }).posthog;
    if (ph && typeof ph.capture === "function") ph.capture(event, props);
  } catch { /* PostHog stub not ready */ }
}

export type LeadForm =
  | "guide"
  | "newsletter"
  | "contact"
  | "govscraper"
  | "govtraining"
  | "govadmin"
  | "packaging-logistics"
  | "government-defense-contracting"
  | "federal";

export function trackLead(form: LeadForm | string, props: Record<string, string | number | boolean | undefined> = {}, email?: unknown): void {
  // Identify FIRST so generate_lead lands on the identified person.
  if (email) identifyVisitor(email, props.company ? { company: String(props.company) } : {});
  const payload: Record<string, unknown> = { form };
  for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== "") payload[k] = v;
  try {
    const w = window as unknown as { gtag?: Gtag };
    if (typeof w.gtag === "function") w.gtag("event", "generate_lead", payload);
  } catch { /* GA4 not loaded */ }
  try {
    const ph = (window as unknown as { posthog?: PostHog }).posthog;
    if (ph && typeof ph.capture === "function") ph.capture("generate_lead", payload);
  } catch { /* PostHog stub not ready */ }
}
