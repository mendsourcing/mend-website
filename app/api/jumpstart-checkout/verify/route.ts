import { NextResponse } from "next/server";
import Stripe from "stripe";
import { generateICS, pstToEst, formatTimePST } from "@/lib/calendar";
import { readChunked, escapeHtml as h } from "@/lib/stripeMeta";

export const dynamic = "force-dynamic";

import { CRM_URL, crmHeaders } from "@/lib/crm";

interface AdditionalAttendee { firstName: string; lastName?: string; email: string; }

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2026-03-25.dahlia" });
}

// Stamp the session once processing is done so a success-page refresh
// (or a second tab) short-circuits instead of re-sending every email.
async function markVerified(stripe: Stripe, sessionId: string, cohortTitle: string) {
  try {
    await stripe.checkout.sessions.update(sessionId, {
      metadata: { verified_at: new Date().toISOString(), cohortTitle: cohortTitle.slice(0, 200) },
    });
  } catch (err) {
    console.error("Could not stamp verified_at on session:", err);
  }
}

export async function POST(request: Request) {
  let sessionId: unknown;
  try {
    ({ sessionId } = await request.json());
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request body" }, { status: 400 });
  }

  if (!sessionId || typeof sessionId !== "string") {
    return NextResponse.json({ success: false, error: "No session ID" }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["total_details", "discounts.promotion_code"],
    });

    // "no_payment_required" = a 100%-off code covered the whole order; only
    // accept it once Stripe marks the session complete.
    const paidOrComped = session.payment_status === "paid"
      || (session.payment_status === "no_payment_required" && session.status === "complete");
    if (!paidOrComped) {
      return NextResponse.json({ success: false, error: "Payment not completed" }, { status: 400 });
    }

    const meta = session.metadata || {};
    if (meta.source !== "Jumpstart Enrollment") {
      return NextResponse.json({ success: false, error: "Not a Jumpstart checkout session" }, { status: 400 });
    }

    const discountCents = session.total_details?.amount_discount || 0;
    const promoCodeUsed = (() => {
      if (Array.isArray(session.discounts) && session.discounts.length > 0) {
        const first = session.discounts[0];
        const pc = first.promotion_code;
        if (pc && typeof pc === "object" && "code" in pc) return pc.code;
      }
      return meta.promotionCode || "";
    })();
    const firstName = meta.firstName || "";
    const lastName = meta.lastName || "";
    const email = meta.email || session.customer_email || "";
    const phone = meta.phone || "";
    const company = meta.company || "";
    const preferredDates = meta.preferredDates || "Next available";
    const cohortId = meta.cohortId || "";
    const message = readChunked(meta, "message");
    const attendeeCount = Math.max(1, parseInt(meta.attendeeCount || "1", 10) || 1);
    let additionalAttendees: AdditionalAttendee[] = [];
    try {
      const parsed = JSON.parse(readChunked(meta, "additionalAttendees") || "[]");
      if (Array.isArray(parsed)) additionalAttendees = parsed;
    } catch { /* ignore */ }

    const totalAmountCents = session.amount_total || 0;
    const details = {
      name: `${firstName} ${lastName}`.trim(),
      email,
      attendeeCount,
      amountTotal: totalAmountCents / 100,
      cohortTitle: meta.cohortTitle || "",
    };

    // Already fully processed on an earlier visit — nothing left to do.
    if (meta.verified_at) {
      return NextResponse.json({ success: true, alreadyVerified: true, details });
    }

    // Payer is attendee #1; extras follow.
    const allAttendees: AdditionalAttendee[] = [
      { firstName, lastName, email },
      ...additionalAttendees,
    ];
    // Split what Stripe ACTUALLY charged across attendees, weighted like
    // list price (first seat $500, extras $250). A promo code scales every
    // seat down proportionally instead of recording list-price revenue
    // that was never collected; the payer absorbs rounding so the seats
    // sum exactly to amount_total (feeds CRM amount_paid + PostHog
    // training_purchase — 12/05/2026 review).
    const listCents = allAttendees.map((_, i) => (i === 0 ? 50000 : 25000));
    const listTotal = listCents.reduce((a, b) => a + b, 0);
    const scaled = listCents.map((c) => (listTotal > 0 ? Math.floor((c * totalAmountCents) / listTotal) : 0));
    scaled[0] += totalAmountCents - scaled.reduce((a, b) => a + b, 0);
    const perAttendeeCents = (i: number) => scaled[i] ?? 0;

    // Enroll every attendee against the cohort. We suffix stripe_session_id
    // with the attendee index so the CRM's dedupe (which is keyed on
    // stripe_session_id UNIQUE) doesn't collapse the whole group into a
    // single seat. The CRM answers alreadyEnrolled:true on a repeat, which
    // is how we detect a success-page refresh that beat the verified_at stamp.
    const enrollResults: Array<{ email: string; ok: boolean; alreadyEnrolled: boolean; error?: string }> = [];
    if (cohortId) {
      for (let i = 0; i < allAttendees.length; i++) {
        const a = allAttendees[i];
        const enrollBody = {
          cohort_id: parseInt(cohortId),
          name: `${a.firstName} ${a.lastName || ""}`.trim() || a.email,
          email: a.email,
          phone: i === 0 ? (phone || null) : null,
          company_name: company || null,
          stripe_session_id: `${sessionId}::${i + 1}`,
          program: "jumpstart",
          amount_paid: perAttendeeCents(i),
          message: i === 0 ? (message || null) : `Group booking under ${firstName} ${lastName} (${email}).`,
        };
        try {
          const enrollRes = await fetch(`${CRM_URL}/api/training-cohorts/enroll`, {
            method: "POST",
            headers: crmHeaders(),
            body: JSON.stringify(enrollBody),
          });
          if (!enrollRes.ok) throw new Error(`HTTP ${enrollRes.status}`);
          const enrollJson = await enrollRes.json().catch(() => ({}));
          enrollResults.push({ email: a.email, ok: true, alreadyEnrolled: Boolean(enrollJson?.alreadyEnrolled) });
        } catch (err) {
          // No seat-counter fallback here: blindly incrementing seats_taken
          // double-counts once the customer refreshes and enroll succeeds.
          // The internal email below flags the failure for a manual fix.
          enrollResults.push({ email: a.email, ok: false, alreadyEnrolled: false, error: err instanceof Error ? err.message : String(err) });
        }
      }
    }
    const alreadyProcessed = enrollResults.length > 0 && enrollResults.every((r) => r.ok && r.alreadyEnrolled);

    // Fetch cohort details for Zoom link and time
    let cohortData: { session_time?: string; zoom_link?: string; start_date?: string; title?: string; session_dates?: string[] | null; calendar_event_id?: string | null; status?: string; max_seats?: number; seats_taken?: number; program?: string } = {};
    if (cohortId) {
      try {
        // With the website secret the CRM returns every cohort (even one
        // hidden or closed after this payment) plus zoom_link and
        // calendar_event_id. Without it, only public fields come back.
        const cohortRes = await fetch(`${CRM_URL}/api/training-cohorts`, { headers: crmHeaders() });
        const allCohorts = await cohortRes.json();
        if (Array.isArray(allCohorts)) {
          cohortData = allCohorts.find((c: { id: number }) => c.id === parseInt(cohortId)) || {};
        }
      } catch { /* ignore */ }
    }
    details.cohortTitle = cohortData.title || "";

    // Paid already, so never refuse here. Just tell Tristan right away if the
    // cohort was closed, over capacity or not a Jumpstart cohort, so he can
    // keep, move or refund before class instead of finding out on Zoom.
    // Only when the CRM actually answered (status present), so a CRM hiccup
    // never raises a false alarm.
    const cohortWarnings: string[] = [];
    if (cohortId && cohortData.status) {
      if (cohortData.status !== "open") cohortWarnings.push(`cohort is marked "${cohortData.status}"`);
      if (cohortData.program && cohortData.program !== "jumpstart") cohortWarnings.push(`cohort is a ${cohortData.program} cohort, not Jumpstart`);
      if (typeof cohortData.max_seats === "number" && typeof cohortData.seats_taken === "number" && cohortData.seats_taken > cohortData.max_seats) {
        cohortWarnings.push(`cohort is over capacity (${cohortData.seats_taken} of ${cohortData.max_seats} seats)`);
      }
    }

    if (alreadyProcessed) {
      await markVerified(stripe, sessionId, details.cohortTitle);
      return NextResponse.json({ success: true, alreadyVerified: true, details });
    }

    // Generate .ics calendar invite ONLY when the cohort has no canonical
    // Google Calendar event to add the enrollee to. When one exists, the
    // CRM's enroll endpoint adds them as an attendee and Google sends the
    // real invite — attaching an .ics here is redundant for them AND, via
    // the tristan@ BCC below, Gmail auto-imports it as a NEW duplicate
    // recurring event on Tristan's calendar, one per enrollment (Tristan
    // 12/04/2026: three stacked "GovTraining Jumpstart" blocks at 2 PM).
    let icsContent = "";
    // Only when the CRM actually sent calendar_event_id (secret-authenticated
    // read). If the key is missing we cannot tell, so no .ics: better a
    // missing invite than the duplicate-calendar bug coming back.
    if (cohortData.start_date && cohortData.session_time && "calendar_event_id" in cohortData && !cohortData.calendar_event_id) {
      icsContent = generateICS({
        title: `GovTraining Jumpstart! — ${cohortData.title || "Training Session"}`,
        description: `Your GovTraining Jumpstart! session. 4 weekly sessions.\\nCompany: ${company}\\n${cohortData.zoom_link ? `Join Zoom (same link for all 4 weeks): ${cohortData.zoom_link}` : "Zoom link will be sent separately."}`,
        startDate: cohortData.start_date.split("T")[0],
        startTime: cohortData.session_time,
        durationMinutes: 60,
        zoomLink: cohortData.zoom_link || undefined,
        organizerEmail: "sales@mendsourcing.com",
        recurring: { freq: "WEEKLY", count: 4 },
      });
    }

    const timeDisplay = cohortData.session_time
      ? `${formatTimePST(cohortData.session_time)} PST / ${pstToEst(cohortData.session_time)} EST`
      : preferredDates;

    // Human-friendly session schedule block used inside the welcome
    // emails when the cohort has explicit session_dates.
    const scheduleRowsHtml = (() => {
      const dates = Array.isArray(cohortData.session_dates) && cohortData.session_dates.length === 4
        ? cohortData.session_dates
        : (cohortData.start_date ? Array.from({ length: 4 }, (_, i) => {
            const [y, m, d] = cohortData.start_date!.split("T")[0].split("-").map(Number);
            const dt = new Date(y, m - 1, d + i * 7);
            return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
          }) : []);
      if (!dates.length) return "";
      return dates.map((d, i) => {
        const [y, m, day] = String(d).split("-").map(Number);
        const dt = new Date(y, m - 1, day);
        const label = dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
        return `<li><strong>Session ${i + 1}:</strong> ${label}${cohortData.session_time ? ` @ ${formatTimePST(cohortData.session_time)} PT` : ""}</li>`;
      }).join("");
    })();

    // (The old extra call to the CRM's /api/training-session was removed
    // 12/2026: it wrote to columns that never existed and failed on every
    // sale since 04/2026. The enroll call above is the real CRM record.)

    const zoomLinkHtml = cohortData.zoom_link
      ? `<a href="${h(cohortData.zoom_link)}" style="color:#03ACED;">${h(cohortData.zoom_link)}</a>`
      : "";

    // Send a personalized confirmation email to every attendee — payer
    // and extras alike — so each one has the Zoom link and calendar
    // invite in their own inbox.
    async function sendWelcomeEmail(a: AdditionalAttendee, isPayer: boolean) {
      if (!process.env.RESEND_API_KEY) return;
      const displayName = a.firstName || a.email;
      const payerLine = isPayer
        ? (totalAmountCents === 0
          ? `<p>Your enrollment is confirmed${attendeeCount > 1 ? ` for ${attendeeCount} attendees` : ""} (no payment due). You're officially enrolled in GovTraining Jumpstart!.</p>`
          : `<p>Your <strong>$${(totalAmountCents / 100).toFixed(0)} payment</strong> has been received${attendeeCount > 1 ? ` for ${attendeeCount} attendees` : ""}. You're officially enrolled in GovTraining Jumpstart!.</p>`)
        : `<p>You've been enrolled in GovTraining Jumpstart! by <strong>${h(firstName)} ${h(lastName)}</strong> at <strong>${h(company)}</strong>. Everything you need is below.</p>`;
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "MeND Sourcing Solutions <sales@mendsourcing.com>",
            to: [a.email],
            bcc: ["tristan@mendsourcing.com"],
            subject: `Jumpstart! Enrollment Confirmed — Welcome, ${displayName}!`,
            html: `
              <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
                <h2 style="color:#03ACED;">Welcome to GovTraining Jumpstart!</h2>
                <p>Hi ${h(displayName)},</p>
                ${payerLine}

                <h3 style="margin-top:24px;">Your Enrollment Details:</h3>
                <table style="width:100%;border-collapse:collapse;">
                  <tr><td style="padding:8px 0;color:#666;">Company:</td><td style="padding:8px 0;font-weight:bold;">${h(company)}</td></tr>
                  <tr><td style="padding:8px 0;color:#666;">Program:</td><td style="padding:8px 0;font-weight:bold;">Jumpstart! — 4 weeks via Zoom</td></tr>
                  <tr><td style="padding:8px 0;color:#666;">Session Time:</td><td style="padding:8px 0;font-weight:bold;">${h(timeDisplay)}</td></tr>
                  ${zoomLinkHtml ? `<tr><td style="padding:8px 0;color:#666;">Zoom Link:</td><td style="padding:8px 0;font-weight:bold;">${zoomLinkHtml}</td></tr>` : ""}
                </table>

                ${scheduleRowsHtml ? `
                <h3 style="margin-top:24px;">Session Schedule:</h3>
                <ul style="color:#333;line-height:1.8;padding-left:20px;">${scheduleRowsHtml}</ul>
                ` : ""}

                <h3 style="margin-top:24px;">What Happens Next:</h3>
                <ol style="color:#333;line-height:1.8;">
                  ${cohortData.zoom_link ? `<li>Your Zoom link is above — <strong>same link for all 4 sessions</strong>.</li>` : `<li>We'll contact you within <strong>24 hours</strong> to confirm your cohort dates and send your Zoom link.</li>`}
                  <li>Sessions are <strong>1 hour each week for 4 consecutive weeks</strong>.</li>
                  <li>You'll also receive a Google Calendar invite from Tristan — accept it to lock everything into your calendar.</li>
                </ol>

                <p style="margin-top:24px;">Questions? Reply to this email or contact <a href="mailto:sales@mendsourcing.com" style="color:#03ACED;">sales@mendsourcing.com</a>.</p>

                <p>Let's get you winning contracts!</p>
                <p><strong>— The MeND Team</strong></p>

                <hr style="border:none;border-top:1px solid #eee;margin:24px 0;"/>
                <p style="color:#888;font-size:12px;">MeND Sourcing Solutions<br/>1713 E. 58th Pl. Unit G, Los Angeles, CA 90001<br/>sales@mendsourcing.com</p>
              </div>
            `,
            ...(icsContent ? {
              attachments: [{
                filename: "govtraining-jumpstart.ics",
                content: Buffer.from(icsContent).toString("base64"),
                type: "text/calendar",
              }],
            } : {}),
          }),
        });
      } catch (err) {
        console.error(`Confirmation email error for ${a.email}:`, err);
      }
    }

    for (let i = 0; i < allAttendees.length; i++) {
      await sendWelcomeEmail(allAttendees[i], i === 0);
    }

    // Internal notification
    if (process.env.RESEND_API_KEY) {
      try {
        const attendeeListHtml = allAttendees.map((a, i) =>
          `<li>${i + 1}. ${h(a.firstName)} ${h(a.lastName || "")} — <a href="mailto:${h(a.email)}">${h(a.email)}</a>${i === 0 ? " <em>(payer)</em>" : ""}</li>`
        ).join("");
        const enrollFailedList = enrollResults.filter(r => !r.ok);
        const enrollNoteHtml = (enrollFailedList.length
          ? `<p style="color:#c00;"><strong>⚠ Enroll failed for:</strong> ${enrollFailedList.map(f => `${h(f.email)} (${h(f.error)})`).join("; ")}. Add manually from the CRM.</p>`
          : "") + (!cohortId
          ? `<p style="color:#c00;"><strong>⚠ No cohort picked:</strong> this buyer is NOT in the CRM yet. Add them by hand (GovTraining, Add Enrollee Manually) once their cohort exists.</p>`
          : "") + (cohortWarnings.length
          ? `<p style="color:#c00;"><strong>⚠ CHECK COHORT:</strong> ${cohortWarnings.map((w) => h(w)).join("; ")}. Keep, move or refund before class.</p>`
          : "");
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "MeND Website <sales@mendsourcing.com>",
            to: ["sales@mendsourcing.com"],
            bcc: ["tristan@mendsourcing.com"],
            subject: `${cohortWarnings.length ? "⚠ CHECK COHORT — " : ""}🎉 NEW Jumpstart! Enrollment — ${firstName} ${lastName} (${company})${attendeeCount > 1 ? ` — group of ${attendeeCount}` : ""}`,
            html: `
              <h2>New Jumpstart! Enrollment</h2>
              <p><strong>Payer:</strong> ${h(firstName)} ${h(lastName)}</p>
              <p><strong>Company:</strong> ${h(company)}</p>
              <p><strong>Email:</strong> ${h(email)}</p>
              <p><strong>Phone:</strong> ${h(phone) || "Not provided"}</p>
              <p><strong>Cohort:</strong> ${h(cohortData.title || preferredDates)}</p>
              <p><strong>Attendees (${attendeeCount}):</strong></p>
              <ul>${attendeeListHtml}</ul>
              <p><strong>Paid:</strong> $${(totalAmountCents / 100).toFixed(2)} via Stripe</p>
              ${promoCodeUsed ? `<p><strong>Coupon:</strong> <code>${h(promoCodeUsed)}</code> (−$${(discountCents / 100).toFixed(2)})</p>` : ""}
              <p><strong>Message:</strong> ${message ? h(message).replace(/\n/g, "<br/>") : "None"}</p>
              ${enrollNoteHtml}
              <hr/>
              <p style="color:#888;font-size:12px;">Stripe Session: ${h(sessionId)}</p>
              <p style="color:#888;font-size:12px;">Every attendee has been emailed the Zoom link; they get their calendar invite as attendees on the cohort Google event (.ics attached only if the cohort has no calendar event).</p>
            `,
          }),
        });
      } catch (err) {
        console.error("Internal notification error:", err);
      }
    }

    await markVerified(stripe, sessionId, details.cohortTitle);

    return NextResponse.json({ success: true, details });
  } catch (err) {
    console.error("Verify error:", err);
    return NextResponse.json({ success: false, error: "Verification failed" }, { status: 500 });
  }
}
