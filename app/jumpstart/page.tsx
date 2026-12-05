"use client";

import { useEffect, useState } from "react";
import { identifyVisitor, trackEvent } from "@/lib/analytics";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { MESSAGE_MAX } from "@/lib/stripeMeta";

const weeks = [
  { week: "Week 1", title: "FSCs & Finding the Right Vendor", desc: "Choose the correct FSC codes and source reliable vendors so your quotes stay competitive and compliant." },
  { week: "Week 2", title: "Understand & Review of RFQ", desc: "Break down each section of an RFQ, interpret requirements correctly, and avoid common mistakes new contractors make." },
  { week: "Week 3", title: "Bidding on Government Contracts", desc: "Pricing strategy, delivery terms, packaging requirements, and how to submit strong quotes that win." },
  { week: "Week 4", title: "Q&A and Tools to Streamline", desc: "Get answers and learn the tools, shortcuts, and workflows that make government contracting faster and easier." },
];

const includes = [
  { icon: "💻", title: "100% Virtual", desc: "Done entirely over Zoom. Join from anywhere — all you need is a laptop and internet." },
  { icon: "👥", title: "Groups of 5 Max", desc: "Small group sessions ensure you get personal attention, real interaction, and space to ask every question." },
  { icon: "🔍", title: "2 Weeks GovScraper", desc: "Free access to our RFQ platform so you can start sourcing opportunities during training." },
  { icon: "📅", title: "1 Hour Per Week", desc: "Focused sessions that teach the essentials without overwhelming you. Built for busy people." },
  { icon: "🎯", title: "Practical & Actionable", desc: "No theory dumps. Every session is built around real examples you can apply immediately." },
  { icon: "📋", title: "Start Bidding Fast", desc: "By Week 4, you'll have the knowledge and tools to submit your first competitive bid." },
];

export default function JumpstartPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative pt-[72px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1588702547923-7093a6c3ba33?w=1920&q=80&fit=crop')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/80 to-black/50" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-15 py-24 md:py-32">
          <div className="max-w-2xl">
            <Reveal direction="up" delay={0} className="inline-flex items-center gap-2 px-4 py-2 bg-[#03ACED]/15 border border-[#03ACED]/40 rounded-full text-xs font-semibold text-[#03ACED] uppercase tracking-wider mb-6">
              Virtual Training Program
            </Reveal>
            <Reveal direction="up" delay={80}>
              <Image
                src="/images/govtraining-logo.png"
                alt="GovTraining"
                width={200}
                height={40}
                className="h-10 w-auto brightness-0 invert mb-4"
              />
            </Reveal>
            <Reveal direction="up" delay={180} as="h1" className="text-4xl md:text-6xl font-black tracking-tight leading-tight mb-6">
              <span className="text-[#03ACED]">Jumpstart!</span>
            </Reveal>
            <Reveal direction="up" delay={260} as="p" className="text-lg text-[#ccc] leading-relaxed mb-4 max-w-xl">
              A focused, four-week virtual program that gives you the fundamentals of government contracting. Learn to read RFQs, find vendors, price bids, and avoid the costly mistakes that trip up new contractors.
            </Reveal>
            <Reveal direction="up" delay={320} as="p" className="text-sm text-[#03ACED] font-semibold mb-8">
              4 weeks. 1 hour per week. Everything you need to submit your first bid with confidence.
            </Reveal>
            <Reveal direction="up" delay={380} className="flex flex-wrap gap-4 mb-8">
              <a href="#enroll" className="group bg-[#03ACED] text-black px-8 py-4 rounded-lg font-bold text-[15px] hover:bg-[#02a0db] transition-colors inline-flex items-center gap-2">
                Enroll Now — $500 <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
              </a>
              <Link href="/govtraining#programs" className="bg-white/[0.06] text-white px-8 py-4 rounded-lg font-semibold text-[15px] border border-white/[0.12] hover:bg-white/10 transition-colors">
                Compare Programs
              </Link>
            </Reveal>
            <Reveal direction="up" delay={460} className="flex items-center gap-6">
              <div>
                <div className="text-3xl font-black text-[#03ACED]">$500</div>
                <div className="text-xs text-[#999]">Per person</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <div className="text-3xl font-black text-white">4 Weeks</div>
                <div className="text-xs text-[#999]">Via Zoom, 1 hr/week</div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div>
                <div className="text-3xl font-black text-white">Max 5</div>
                <div className="text-xs text-[#999]">Per cohort</div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section className="py-16 md:py-24 px-6 md:px-15">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" className="text-xs uppercase tracking-[3px] text-[#03ACED] font-semibold mb-4">
            What&apos;s Included
          </Reveal>
          <Reveal direction="up" delay={80} as="h2" className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-16">
            Built for Busy People
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {includes.map((item, i) => (
              <Reveal key={item.title} direction="up" delay={i * 90} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 hover:border-[#03ACED]/30 transition-colors">
                <div className="text-3xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-[#bbb] leading-relaxed">{item.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WEEK BY WEEK */}
      <section className="py-16 md:py-24 px-6 md:px-15 bg-gradient-to-b from-[#0a0a0a] to-[#0d1117]">
        <div className="max-w-7xl mx-auto">
          <Reveal direction="up" className="text-xs uppercase tracking-[3px] text-[#03ACED] font-semibold mb-4">
            4-Week Curriculum
          </Reveal>
          <Reveal direction="up" delay={80} as="h2" className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
            From Zero to First Bid
          </Reveal>
          <Reveal direction="up" delay={160} as="p" className="text-[#bbb] mb-16 max-w-2xl">
            Each week builds on the last. By the end, you&apos;ll have everything you need to confidently enter the government contracting space.
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {weeks.map((w, i) => (
              <Reveal key={w.week} direction="left" delay={i * 120} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8 hover:border-[#03ACED]/30 transition-colors relative">
                <div className="absolute top-4 right-4">
                  <span className="bg-[#03ACED]/10 text-[#03ACED] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {w.week}
                  </span>
                </div>
                <div className="text-[#03ACED] text-3xl sm:text-4xl font-black opacity-20 mb-4">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="text-lg font-bold mb-3">{w.title}</h3>
                <p className="text-sm text-[#bbb] leading-relaxed">{w.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING CTA */}
      <section className="py-16 md:py-24 px-6 md:px-15">
        <div className="max-w-4xl mx-auto">
          <Reveal direction="up" className="bg-gradient-to-br from-[#03ACED]/15 via-[#03ACED]/5 to-transparent border border-[#03ACED]/30 rounded-3xl p-12 md:p-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-black mb-4">Ready to Get Started?</h2>
                <div className="mb-6">
                  <span className="text-5xl font-black text-[#03ACED]">$500</span>
                  <p className="text-sm text-[#999] mt-1">Per person — everything included</p>
                </div>
                <ul className="space-y-2 mb-6">
                  {["4 weekly sessions, 1 hour each", "Groups of 5 max", "2 weeks free GovScraper access", "Practical and actionable content", "Start bidding with confidence"].map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-[#ccc]">
                      <span className="text-[#03ACED]">✓</span> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-center">
                <a href="#enroll" className="group bg-[#03ACED] text-black px-10 py-4 rounded-lg font-bold text-base hover:bg-[#02a0db] transition-colors inline-flex items-center gap-2">
                  Enroll Now <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </a>
                <p className="text-xs text-[#999] mt-4">Next cohort starts soon — limited to 5 spots.</p>
                <div className="mt-6">
                  <Link href="/masterclass" className="text-[#03ACED] text-sm font-semibold hover:underline">
                    Want deeper training? Check out MasterClass ($4,000) →
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ENROLLMENT FORM */}
      <section id="enroll" className="py-16 md:py-24 px-6 md:px-15 bg-gradient-to-b from-[#0a0a0a] to-[#0d1117]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <Reveal direction="up" className="text-xs uppercase tracking-[3px] text-[#03ACED] font-semibold mb-4">
              Enroll Now
            </Reveal>
            <Reveal direction="up" delay={80} as="h2" className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
              Join the Next Jumpstart! Cohort
            </Reveal>
            <Reveal direction="up" delay={160} as="p" className="text-[#bbb]">
              Fill out the form below and pay $500 to secure your spot. We&apos;ll reach out to coordinate your cohort dates.
            </Reveal>
          </div>
          <EnrollForm />
        </div>
      </section>

      {/* BACK */}
      <section className="py-16 px-6 text-center">
        <Link href="/govtraining" className="text-[#03ACED] text-sm font-semibold hover:underline">
          ← Back to All Training Programs
        </Link>
      </section>
    </>
  );
}

interface Cohort {
  id: number;
  title: string;
  start_date: string;
  end_date: string | null;
  max_seats: number;
  seats_taken: number;
  price: number;
  status: string;
  session_time?: string | null;
  session_dates?: string[] | null;
}

// Group pricing: first seat is $500, each additional seat is $250.
// Keep these constants — the checkout API validates against the same
// numbers, so a mismatch shows up as a rejected checkout rather than
// silent over/undercharging.
const PRICE_FIRST = 500;
const PRICE_ADDITIONAL = 250;

function calcTotal(count: number) {
  if (count <= 0) return 0;
  return PRICE_FIRST + Math.max(0, count - 1) * PRICE_ADDITIONAL;
}

interface AdditionalAttendee { firstName: string; lastName: string; email: string; }

function EnrollForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [selectedCohort, setSelectedCohort] = useState("");
  const [attendeeCount, setAttendeeCount] = useState<number>(1);
  const [extras, setExtras] = useState<AdditionalAttendee[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<"idle" | "checking">("idle");
  const [couponError, setCouponError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountCents: number; label: string } | null>(null);
  const [messageLength, setMessageLength] = useState(0);
  // Submit stays disabled until the cohort list has answered, so a fast
  // visitor can't pay before a cohort is attached to the order.
  const [cohortsLoaded, setCohortsLoaded] = useState(false);

  useEffect(() => {
    // Pull all open + visible cohorts. Full ones stay in the list but render
    // as a disabled "Fully Booked" option (instead of being hidden), so
    // visitors can see upcoming dates that will open up later.
    fetch(`${process.env.NEXT_PUBLIC_CRM_URL || "https://services.mendsourcing.com"}/api/training-cohorts?status=open&program=jumpstart`)
      .then((r) => r.json())
      .then((data) => {
        const list: Cohort[] = Array.isArray(data) ? data : [];
        setCohorts(list);
        // /upcoming-courses links here with ?cohort=<id> — preselect it.
        const wanted = new URLSearchParams(window.location.search).get("cohort");
        const match = wanted ? list.find((c) => c.id.toString() === wanted) : undefined;
        if (match && match.seats_taken < match.max_seats) setSelectedCohort(wanted!);
      })
      .catch(() => {})
      .finally(() => setCohortsLoaded(true));
  }, []);

  function formatCohortDate(d: string) {
    // Parse as local calendar date — not UTC midnight — so PST viewers don't
    // see the previous day.
    const dateOnly = typeof d === "string" ? d.split("T")[0] : d;
    const [y, m, day] = String(dateOnly).split("-").map(Number);
    const dt = new Date(y, (m || 1) - 1, day || 1);
    return dt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }

  function formatSessionTime(t?: string | null) {
    if (!t) return "";
    const [hStr, mStr] = t.split(":");
    const h = Number(hStr);
    const m = Number(mStr || 0);
    if (Number.isNaN(h)) return "";
    const minutes = m.toString().padStart(2, "0");
    const fmt = (hour: number) => {
      const period = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;
      return `${hour12}:${minutes} ${period}`;
    };
    const estH = (h + 3) % 24;
    return `${fmt(h)} PST (${fmt(estH)} EST)`;
  }

  function updateAttendeeCount(next: number) {
    const n = Math.max(1, Math.min(5, Math.floor(next) || 1));
    setAttendeeCount(n);
    setExtras((prev) => {
      const needed = n - 1;
      if (prev.length === needed) return prev;
      if (prev.length < needed) {
        return [...prev, ...Array.from({ length: needed - prev.length }, () => ({ firstName: "", lastName: "", email: "" }))];
      }
      return prev.slice(0, needed);
    });
    // Attendee count affects the discount amount for percentage coupons and
    // the eligibility for minimum-amount coupons — clear the applied one so
    // the visitor re-applies with the new subtotal.
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setCouponError("Attendee count changed — please re-apply your coupon.");
    }
  }

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }
    setCouponStatus("checking");
    setCouponError("");
    try {
      const res = await fetch("/api/jumpstart-checkout/validate-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, attendeeCount }),
      });
      const result = await res.json();
      if (result.valid) {
        setAppliedCoupon({ code: result.code, discountCents: result.discountCents, label: result.label });
        setCouponError("");
      } else {
        setAppliedCoupon(null);
        setCouponError(result.error || "Invalid coupon.");
      }
    } catch {
      setAppliedCoupon(null);
      setCouponError("Could not validate coupon. Try again.");
    } finally {
      setCouponStatus("idle");
    }
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  function updateExtra(idx: number, field: keyof AdditionalAttendee, value: string) {
    setExtras((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: value } : a)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    const form = e.currentTarget;
    const data = new FormData(form);

    // Validate additional attendees before hitting Stripe. Each extra
    // needs at least a first name + a valid-looking email so we can send
    // them the Zoom link and calendar invite.
    for (let i = 0; i < extras.length; i++) {
      const a = extras[i];
      if (!a.firstName.trim() || !a.email.trim()) {
        setErrorMsg(`Fill in the name and email for attendee ${i + 2}.`);
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email.trim())) {
        setErrorMsg(`Attendee ${i + 2}'s email doesn't look valid.`);
        return;
      }
    }

    const cohort = cohorts.find((c) => c.id.toString() === selectedCohort);

    // Safety net: don't let the visitor book more seats than the cohort
    // has available. Stripe would still succeed, but we'd be over-booked
    // in the CRM.
    if (cohort) {
      const remaining = cohort.max_seats - cohort.seats_taken;
      if (attendeeCount > remaining) {
        setErrorMsg(`This cohort only has ${remaining} seat${remaining === 1 ? "" : "s"} left. Reduce the number of attendees or choose a different cohort.`);
        return;
      }
    }

    setStatus("sending");

    try {
      const res = await fetch("/api/jumpstart-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.get("firstName"),
          lastName: data.get("lastName"),
          email: data.get("email"),
          phone: data.get("phone"),
          company: data.get("company"),
          preferredDates: cohort ? `${cohort.title} — Starting ${formatCohortDate(cohort.start_date)}` : (data.get("dates") || "Next available cohort"),
          cohortId: selectedCohort || null,
          message: data.get("message") || "",
          attendeeCount,
          additionalAttendees: extras.map((a) => ({
            firstName: a.firstName.trim(),
            lastName: a.lastName.trim(),
            email: a.email.trim().toLowerCase(),
          })),
          promotionCode: appliedCoupon?.code || undefined,
        }),
      });
      const result = await res.json();
      // PostHog: stitch the buyer + record checkout intent (audit gaps 4+7).
      identifyVisitor(data.get("email"), { company: String(data.get("company") || "") });
      if (result.url) {
        // Only when Stripe actually handed back a session (not on sold-out / error).
        trackEvent("begin_checkout", { program: "jumpstart", attendees: attendeeCount });
        window.location.href = result.url;
      } else {
        setStatus("error");
        setErrorMsg(result.error || "Something went wrong. Try again or email sales@mendsourcing.com.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Try again or email sales@mendsourcing.com.");
    }
  }

  const total = calcTotal(attendeeCount);
  const selectedCohortObj = cohorts.find((c) => c.id.toString() === selectedCohort);
  const remainingSeats = selectedCohortObj ? selectedCohortObj.max_seats - selectedCohortObj.seats_taken : null;

  return (
    <form onSubmit={handleSubmit} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8 md:p-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">First Name *</label>
          <input name="firstName" required maxLength={100} className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="John" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">Last Name</label>
          <input name="lastName" maxLength={100} className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="Doe" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">Email *</label>
          <input name="email" type="email" required maxLength={254} className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="john@company.com" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">Phone</label>
          <input name="phone" type="tel" maxLength={14} className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="(555) 000-0000"
            onInput={(e) => { const input = e.currentTarget; let v = input.value.replace(/\D/g, "").slice(0, 10); if (v.length >= 7) v = `(${v.slice(0,3)}) ${v.slice(3,6)}-${v.slice(6)}`; else if (v.length >= 4) v = `(${v.slice(0,3)}) ${v.slice(3)}`; else if (v.length >= 1) v = `(${v}`; input.value = v; }}
          />
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">Company *</label>
        <input name="company" required maxLength={100} className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="Company Name" />
      </div>

      {/* Number of attendees — payer is always attendee #1 */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">Number of Attendees *</label>
        <div className="flex flex-wrap items-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => {
            const disabled = remainingSeats !== null && n > remainingSeats;
            const active = attendeeCount === n;
            return (
              <button
                type="button"
                key={n}
                disabled={disabled}
                onClick={() => updateAttendeeCount(n)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  active
                    ? "bg-[#03ACED] text-black border-[#03ACED]"
                    : disabled
                      ? "bg-white/[0.02] text-[#555] border-white/[0.05] cursor-not-allowed"
                      : "bg-white/[0.04] text-white border-white/10 hover:border-[#03ACED]"
                }`}
              >
                {n} {n === 1 ? "person" : "people"}
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-[#999] mt-2">
          $500 for the first person · $250 for each additional person.
          {remainingSeats !== null && ` This cohort has ${remainingSeats} seat${remainingSeats === 1 ? "" : "s"} left.`}
        </p>
      </div>

      {/* Additional attendees — one name + email per extra seat so each
          person receives their own Zoom link + calendar invite. */}
      {attendeeCount > 1 && (
        <div className="mb-4 bg-[#03ACED]/[0.05] border border-[#03ACED]/25 rounded-xl p-4 space-y-3">
          <div className="text-[11px] uppercase tracking-[2px] text-[#03ACED] font-semibold">Additional Attendees</div>
          {extras.map((a, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-medium text-[#bbb] mb-1">Attendee {i + 2} First Name *</label>
                <input
                  value={a.firstName}
                  onChange={(e) => updateExtra(i, "firstName", e.target.value)}
                  required
                  maxLength={100}
                  className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
                  placeholder="Jane"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#bbb] mb-1">Last Name</label>
                <input
                  value={a.lastName}
                  onChange={(e) => updateExtra(i, "lastName", e.target.value)}
                  maxLength={100}
                  className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
                  placeholder="Smith"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-[#bbb] mb-1">Email * (Zoom link goes here)</label>
                <input
                  type="email"
                  value={a.email}
                  onChange={(e) => updateExtra(i, "email", e.target.value)}
                  required
                  maxLength={254}
                  className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
                  placeholder="jane@company.com"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cohort Selection */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">Select Your Cohort *</label>
        {!cohortsLoaded ? (
          <div className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-[#999] text-sm animate-pulse">
            Loading upcoming cohorts…
          </div>
        ) : cohorts.length > 0 ? (
          <>
            <select
              value={selectedCohort}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedCohort(id);
                // Picking a cohort with fewer open seats than the current
                // attendee count would leave a disabled-but-active button
                // and a total the safety-net rejects; pull the count down.
                const c = cohorts.find((x) => x.id.toString() === id);
                if (c) {
                  const remaining = c.max_seats - c.seats_taken;
                  if (attendeeCount > remaining) updateAttendeeCount(Math.max(1, remaining));
                }
              }}
              required
              className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
            >
              <option value="" className="bg-[#111]">Choose a start date...</option>
              {cohorts.map((c) => {
                const isFull = c.seats_taken >= c.max_seats;
                const time = formatSessionTime(c.session_time);
                const timeSuffix = time ? ` @ ${time}` : "";
                const label = isFull
                  ? `${c.title} — Starts ${formatCohortDate(c.start_date)}${timeSuffix} — Fully Booked`
                  : `${c.title} — Starts ${formatCohortDate(c.start_date)}${timeSuffix}`;
                return (
                  <option
                    key={c.id}
                    value={c.id}
                    disabled={isFull}
                    className="bg-[#111]"
                    style={isFull ? { color: "#666" } : undefined}
                  >
                    {label}
                  </option>
                );
              })}
            </select>
            {(() => {
              const c = cohorts.find((x) => x.id.toString() === selectedCohort);
              if (!c) return null;
              const time = formatSessionTime(c.session_time);
              // Fall back to weekly-from-start so every cohort renders
              // its 4-session schedule, even ones whose session_dates
              // column isn't populated.
              const explicit = Array.isArray(c.session_dates) ? c.session_dates : [];
              let dates: string[] = explicit.length === 4 ? explicit : [];
              if (dates.length !== 4 && c.start_date) {
                const dateOnly = String(c.start_date).split("T")[0];
                const [y, m, d] = dateOnly.split("-").map(Number);
                if (y && m && d) {
                  dates = Array.from({ length: 4 }, (_, i) => {
                    const dt = new Date(y, m - 1, d + i * 7);
                    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
                  });
                }
              }
              if (dates.length !== 4) return null;
              return (
                <div className="mt-3 bg-[#03ACED]/[0.06] border border-[#03ACED]/25 rounded-lg px-4 py-3">
                  <div className="text-[10px] uppercase tracking-[2px] text-[#03ACED] font-semibold mb-2">Session Schedule</div>
                  <ul className="space-y-1.5">
                    {dates.map((d, i) => {
                      const dateOnly = String(d).split("T")[0];
                      const [y, m, day] = dateOnly.split("-").map(Number);
                      const dt = new Date(y, (m || 1) - 1, day || 1);
                      const label = dt.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
                      return (
                        <li key={i} className="text-xs text-white flex gap-2">
                          <span className="text-[#03ACED] font-semibold shrink-0">Session {i + 1}:</span>
                          <span>{label}{time ? ` @ ${time}` : ""}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })()}
          </>
        ) : (
          <div>
            <p className="text-xs text-[#999] mb-2">No upcoming cohorts scheduled yet. Enter your preferred start date and we&apos;ll coordinate with you.</p>
            <input name="dates" className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors" placeholder="e.g. First week of May, or 'next available'" />
          </div>
        )}
      </div>

      <div className="mb-6">
        <label className="block text-xs font-medium text-[#bbb] mb-2">Anything else?</label>
        <textarea
          name="message"
          rows={3}
          maxLength={MESSAGE_MAX}
          onChange={(e) => setMessageLength(e.target.value.length)}
          className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors resize-none"
          placeholder="Tell us about your experience level or goals..."
        />
        <p className="text-[10px] text-[#999] mt-1 text-right">{messageLength.toLocaleString()} / {MESSAGE_MAX.toLocaleString()} characters</p>
      </div>

      {/* Coupon */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">Have a coupon?</label>
        {appliedCoupon ? (
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#03ACED]/[0.08] border border-[#03ACED]/40 rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#03ACED] font-semibold">✓ {appliedCoupon.code}</span>
              <span className="text-[#bbb]">— {appliedCoupon.label}</span>
            </div>
            <button
              type="button"
              onClick={removeCoupon}
              className="text-xs text-[#999] hover:text-white transition-colors"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }}
              className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors uppercase tracking-wider"
              placeholder="ENTER CODE"
            />
            <button
              type="button"
              onClick={applyCoupon}
              disabled={couponStatus === "checking" || !couponInput.trim()}
              className="px-5 py-3 bg-white/[0.06] border border-white/10 rounded-lg text-white text-sm font-semibold hover:border-[#03ACED] hover:text-[#03ACED] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {couponStatus === "checking" ? "Checking..." : "Apply"}
            </button>
          </div>
        )}
        {couponError && <p className="text-xs text-red-400 mt-2">{couponError}</p>}
      </div>

      {/* Payment Summary */}
      <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-5 mb-6 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-[#bbb]">First attendee</span>
          <span className="text-sm text-white font-mono">${PRICE_FIRST}.00</span>
        </div>
        {attendeeCount > 1 && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#bbb]">
              Additional attendees ({attendeeCount - 1} × ${PRICE_ADDITIONAL})
            </span>
            <span className="text-sm text-white font-mono">${(attendeeCount - 1) * PRICE_ADDITIONAL}.00</span>
          </div>
        )}
        {appliedCoupon && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-[#03ACED]">Coupon {appliedCoupon.code} ({appliedCoupon.label})</span>
            <span className="text-sm text-[#03ACED] font-mono">−${(appliedCoupon.discountCents / 100).toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-2 border-t border-white/[0.08]">
          <span className="text-sm font-semibold text-white">Total</span>
          <span className="text-xl text-[#03ACED] font-bold">
            ${((total * 100 - (appliedCoupon?.discountCents || 0)) / 100).toFixed(2)}
          </span>
        </div>
        <p className="text-[10px] text-[#999] pt-1">4 weekly sessions via Zoom. Includes 2 weeks free GovScraper access. Every attendee receives their own Zoom link + calendar invite.</p>
      </div>

      <button type="submit" disabled={status === "sending" || !cohortsLoaded} className="w-full py-4 bg-[#03ACED] text-black font-bold text-sm rounded-lg hover:bg-[#02a0db] transition-colors disabled:opacity-50">
        {status === "sending" ? "Redirecting to payment..." : !cohortsLoaded ? "Loading cohorts…" : `Pay $${((total * 100 - (appliedCoupon?.discountCents || 0)) / 100).toFixed(2)} & Enroll →`}
      </button>
      {errorMsg && <p className="text-red-400 text-sm mt-3 text-center">{errorMsg}</p>}
    </form>
  );
}
