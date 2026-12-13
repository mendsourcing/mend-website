import { NextResponse } from "next/server";
import Stripe from "stripe";
import { MESSAGE_MAX, clampMeta, putChunked, type StripeMeta } from "@/lib/stripeMeta";
import { CRM_URL } from "@/lib/crm";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.SITE_URL || "https://mendsourcing.com";

// Group pricing — first seat is $500, each additional seat is $250.
// Mirrored in /jumpstart/page.tsx so the visible total matches what
// Stripe actually charges.
const PRICE_FIRST_CENTS = 50_000;
const PRICE_ADDITIONAL_CENTS = 25_000;

const NAME_MAX = 100;
const EMAIL_MAX = 254;

interface AdditionalAttendee { firstName: string; lastName?: string; email: string; }

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-03-25.dahlia" });
}

function isValidEmail(s: unknown): s is string {
  return typeof s === "string" && s.length <= EMAIL_MAX && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function isNonEmptyString(s: unknown): s is string {
  return typeof s === "string" && s.trim().length > 0;
}

type PublicCohort = { id: number; program?: string; max_seats?: number; seats_taken?: number };

// Returns a buyer-facing reason to stop, or null to continue. Any CRM
// problem (timeout, non-200, unexpected shape) returns null: never block a
// sale because the CRM hiccuped.
async function checkCohortOpen(cohortNum: number, attendeeCount: number): Promise<string | null> {
  let list: unknown;
  try {
    const res = await fetch(`${CRM_URL}/api/training-cohorts?status=open&program=jumpstart`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn("Cohort check skipped: CRM returned HTTP", res.status);
      return null;
    }
    list = await res.json();
  } catch (err) {
    console.warn("Cohort check skipped: CRM unreachable", err);
    return null;
  }
  if (!Array.isArray(list)) {
    console.warn("Cohort check skipped: unexpected CRM reply");
    return null;
  }
  const cohort = (list as PublicCohort[]).find((c) => Number(c.id) === cohortNum);
  if (!cohort) {
    return "That start date is no longer open. Refresh the page and pick another date.";
  }
  const max = Number(cohort.max_seats);
  const taken = Number(cohort.seats_taken);
  if (Number.isFinite(max) && Number.isFinite(taken)) {
    const left = Math.max(0, max - taken);
    if (left === 0) {
      return "That start date just filled up. Refresh the page and pick another date.";
    }
    if (attendeeCount > left) {
      return `Only ${left} seat${left === 1 ? "" : "s"} left in that cohort. Lower the number of attendees or pick another date.`;
    }
  }
  return null;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const {
    firstName,
    lastName,
    email,
    phone,
    company,
    preferredDates,
    cohortId,
    message,
    attendeeCount: rawCount,
    additionalAttendees: rawExtras,
    promotionCode,
  } = body;

  if (!isNonEmptyString(firstName)) {
    return NextResponse.json({ error: "First name is required." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!isNonEmptyString(company)) {
    return NextResponse.json({ error: "Company is required." }, { status: 400 });
  }
  if (typeof message === "string" && Array.from(message).length > MESSAGE_MAX) {
    return NextResponse.json({ error: `Message is too long (max ${MESSAGE_MAX.toLocaleString()} characters).` }, { status: 400 });
  }

  // Clamp attendee count to 1-5 and normalize the additional-attendees
  // array so the two always line up (attendeeCount 3 -> 2 extras).
  const attendeeCount = Math.max(1, Math.min(5, Number(rawCount) || 1));
  const extras: AdditionalAttendee[] = Array.isArray(rawExtras)
    ? rawExtras.slice(0, attendeeCount - 1).map((a: unknown) => {
        const o = (a || {}) as Record<string, unknown>;
        return {
          firstName: String(o.firstName || "").trim(),
          lastName: String(o.lastName || "").trim(),
          email: String(o.email || "").trim().toLowerCase(),
        };
      })
    : [];

  if (attendeeCount > 1 && extras.length !== attendeeCount - 1) {
    return NextResponse.json({ error: "Attendee list doesn't match the selected count." }, { status: 400 });
  }
  for (const [i, a] of extras.entries()) {
    if (!a.firstName || !isValidEmail(a.email)) {
      return NextResponse.json({ error: `Attendee ${i + 2} is missing a name or a valid email.` }, { status: 400 });
    }
    if (a.firstName.length > NAME_MAX || (a.lastName || "").length > NAME_MAX) {
      return NextResponse.json({ error: `Attendee ${i + 2}'s name is too long (max ${NAME_MAX} characters).` }, { status: 400 });
    }
  }

  // Re-check the chosen cohort against the CRM's live public list BEFORE the
  // buyer pays. The page already hides closed/full dates, but a tab left
  // open can be stale (cohort closed, hidden or filled since it loaded).
  // Fails OPEN: if the CRM is slow or errors, checkout continues as before
  // (verify flags anything odd in the internal email). No cohort chosen =
  // the "we'll coordinate dates" path, unchanged.
  const cohortRaw = cohortId === null || cohortId === undefined ? "" : String(cohortId).trim();
  if (cohortRaw) {
    const cohortNum = Number(cohortRaw);
    if (!Number.isInteger(cohortNum) || cohortNum <= 0) {
      return NextResponse.json({ error: "Please pick a start date from the list." }, { status: 400 });
    }
    const blocked = await checkCohortOpen(cohortNum, attendeeCount);
    if (blocked) return NextResponse.json({ error: blocked }, { status: 409 });
  }

  const totalCents = PRICE_FIRST_CENTS + (attendeeCount - 1) * PRICE_ADDITIONAL_CENTS;

  try {
    const stripe = getStripe();

    // Two line items when >1 attendee so the receipt is legible on
    // Stripe's side: first seat priced full, additional seats bundled
    // with quantity so the totals reconcile transparently.
    const line_items: Array<{
      price_data: {
        currency: string;
        product_data: { name: string; description?: string };
        unit_amount: number;
      };
      quantity: number;
    }> = [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "GovTraining Jumpstart! — First attendee",
            description: "$500 for the first attendee. 4-week virtual training (1 hr/week via Zoom). Includes 2 weeks free GovScraper access.",
          },
          unit_amount: PRICE_FIRST_CENTS,
        },
        quantity: 1,
      },
    ];
    if (attendeeCount > 1) {
      line_items.push({
        price_data: {
          currency: "usd",
          product_data: {
            name: "GovTraining Jumpstart! — Additional attendee",
            description: "$250 per additional attendee. Same 4 sessions, same Zoom link.",
          },
          unit_amount: PRICE_ADDITIONAL_CENTS,
        },
        quantity: attendeeCount - 1,
      });
    }

    // Resolve promotion code (customer-facing string) into a promotion_code id.
    // Bad codes are silently skipped so the checkout still succeeds — the UI
    // has already validated it, so this catches race conditions (deactivated
    // between apply and enroll) rather than user error.
    let discounts: Array<{ promotion_code: string }> | undefined;
    let resolvedPromoCode = "";
    if (promotionCode && typeof promotionCode === "string" && promotionCode.trim()) {
      try {
        const list = await stripe.promotionCodes.list({
          code: promotionCode.trim().toUpperCase(),
          active: true,
          limit: 1,
        });
        if (list.data.length > 0) {
          discounts = [{ promotion_code: list.data[0].id }];
          resolvedPromoCode = list.data[0].code;
        }
      } catch (err) {
        console.error("Promotion code lookup failed:", err);
      }
    }

    // Every value must stay under Stripe's 500-char metadata cap. The
    // free-text message and the attendee JSON are the two that can grow,
    // so they're chunked across numbered keys and reassembled in /verify.
    // Key budget: 12 fixed + 20 message + 8 attendees = 40 of Stripe's 50.
    const metadata: StripeMeta = {
      firstName: clampMeta(firstName.trim()),
      lastName: clampMeta(lastName || ""),
      email: clampMeta(email),
      phone: clampMeta(phone || ""),
      company: clampMeta(company.trim()),
      preferredDates: clampMeta(preferredDates || "Next available"),
      totalCost: String(totalCents / 100),
      attendeeCount: String(attendeeCount),
      cohortId: clampMeta(cohortId || ""),
      program: "Jumpstart",
      source: "Jumpstart Enrollment",
      promotionCode: resolvedPromoCode,
    };
    putChunked(metadata, "message", message || "", 20);
    putChunked(metadata, "additionalAttendees", JSON.stringify(extras), 8);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      customer_email: email,
      line_items,
      ...(discounts ? { discounts } : {}),
      metadata,
      success_url: `${SITE_URL}/jumpstart/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/jumpstart#enroll`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe error:", err);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}
