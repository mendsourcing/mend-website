"use client";

/**
 * YouTube member intake form on /youtube-members. YouTube never gives us a
 * member's email, so the member gives it here with their @handle. Posts
 * straight to the CRM's public claim endpoint (same style as
 * LeadCaptureForm and /api/lead).
 *
 * 4 required boxes (name, email, @handle, level) and
 * 8 optional ones (company, phone, CAGE, what they sell, first bid yes/no,
 * packaging and labeling yes/no,
 * GovScraper email address, Weekly MeND tick).
 *
 * The CRM answers { ok: true } whether or not the handle is on the member
 * list, so the thank-you text never says "you are a member" and never
 * promises an email. It says the details were received, the membership is
 * being matched, and what the level they picked includes.
 *
 * The thank-you shows to anyone who fills in the form, member or not. So
 * no Zoom link, no discount code and no Drive link on this page: those
 * stay in the members posts on YouTube.
 *
 * The level names, prices and perks mirror the CRM's
 * src/lib/youtube-member-perks.ts. Change both when the perks change.
 */
import { useEffect, useRef, useState } from "react";
import { getAttribution } from "@/lib/attribution";
import { trackEvent, identifyVisitor } from "@/lib/analytics";

const CLAIM_ENDPOINT = "https://services.mendsourcing.com/api/youtube-member-claim";
const HELP_EMAIL = "tristan@mendsourcing.com";

// First calls channel members are invited to. The "first one" lines are
// shown only until that day has passed (Pacific time, end of the call).
const FIRST_QA_CALL = { label: "Friday 01/22/2027", until: Date.UTC(2027, 0, 22, 19, 0) };
const FIRST_WAR_ROOM = { label: "Friday 01/08/2027", until: Date.UTC(2027, 0, 8, 21, 0) };

type Level = "insider" | "sneaky_access" | "war_room";
type FirstBid = "" | "yes" | "no";
type Perk = { title: string; detail?: string; trialSteps?: boolean };

const LEVELS: Array<{ key: Level; label: string; price: string; rank: number }> = [
  { key: "insider", label: "Insider", price: "$3.99", rank: 1 },
  { key: "sneaky_access", label: "GovScraper Sneaky Access", price: "$9.99", rank: 2 },
  { key: "war_room", label: "War Room", price: "$49.99", rank: 3 },
];

function perkGroups(rank: number, sentAt: number): Array<{ heading: string; perks: Perk[] }> {
  const insider: Perk[] = [
    { title: "Early access to new videos" },
    { title: "Member only posts" },
    { title: "RFQ of the Month", detail: "A members post in the first week of each month." },
    { title: "Priority replies to your comments" },
    { title: "Archived Training Replays", detail: "Replays of the member Q&As and Deep Dives, twice a month." },
    { title: "Loyalty badges and custom emoji" },
    { title: "14-Day GovScraper Pro Trial", trialSteps: true },
  ];
  const sneaky: Perk[] = [
    {
      title: "Two live calls a month on Zoom",
      detail:
        "Live Q&A on the 2nd Friday and Deep Dive on the 4th Friday, both at 10:00 AM PT. The Zoom links are in your welcome email and in a members post a week before each call." +
        (sentAt < FIRST_QA_CALL.until ? ` The first call for channel members is the Deep Dive on ${FIRST_QA_CALL.label}.` : ""),
    },
    { title: "Live Q&A and Deep Dive replays", detail: "Posted as members only videos on YouTube." },
    { title: "Templates and Resources", detail: "The link is in the members posts on YouTube." },
    { title: "Beta Feature Previews" },
  ];
  const warRoom: Perk[] = [
    {
      title: "War Room Session",
      detail:
        "Monthly on Zoom, the first Friday of the month at 12:00 PM PT." +
        (sentAt < FIRST_WAR_ROOM.until ? ` The first one is ${FIRST_WAR_ROOM.label}.` : "") +
        " We go through real RFQs live on the call. The Zoom link is in your welcome email.",
    },
    { title: "$49.99 off GovTraining", detail: "The code is in the War Room members posts. Use it at checkout on mendsourcing.com/jumpstart." },
    { title: "Up to 20% off GovPacking", detail: "For War Room members who are also GovScraper members. Say you are a War Room member when you ask for a packaging quote." },
  ];
  const groups: Array<{ heading: string; perks: Perk[] }> = [];
  if (rank >= 3) groups.push({ heading: "War Room", perks: warRoom });
  if (rank >= 2) groups.push({ heading: rank > 2 ? "Plus everything in GovScraper Sneaky Access" : "GovScraper Sneaky Access", perks: sneaky });
  groups.push({ heading: rank > 1 ? "Plus everything in Insider" : "Insider", perks: insider });
  return groups;
}

const inputClass =
  "w-full bg-white/[0.08] border border-white/15 rounded-lg px-4 py-3 text-base text-white placeholder:text-white/25 focus:outline-none focus:border-[#03ACED]/60";
const labelClass = "block text-xs font-semibold text-[#999] uppercase tracking-wider mb-1.5";
const helpClass = "text-[11px] text-white/40 mt-1.5 leading-relaxed";
const optionalTag = <span className="ml-1 font-normal normal-case tracking-normal text-white/35">(optional)</span>;

export default function YoutubeMemberLinkForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [level, setLevel] = useState<Level | "">("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [cage, setCage] = useState("");
  const [sells, setSells] = useState("");
  const [firstBid, setFirstBid] = useState<FirstBid>("");
  const [selfPacking, setSelfPacking] = useState<FirstBid>("");
  const [govscraperEmail, setGovscraperEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState(""); // honeypot: people never see or fill this
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState("");
  const [sentAt, setSentAt] = useState(0);
  const thanksRef = useRef<HTMLDivElement>(null);

  // The form is much taller than the thank-you card, so on a phone the
  // card would be off screen after sending. Bring it into view.
  useEffect(() => {
    if (status !== "sent" || !thanksRef.current) return;
    thanksRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    thanksRef.current.focus({ preventScroll: true });
  }, [status]);

  const cageClean = cage.trim().toUpperCase();
  const cageBad = cageClean !== "" && !/^[A-Z0-9]{5}$/.test(cageClean);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (cageBad) {
      setErrorText("A CAGE code is 5 letters or numbers. Fix it or leave that box empty.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    setErrorText("");
    const gsEmail = govscraperEmail.trim();
    try {
      const res = await fetch(CLAIM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          handle: handle.trim(),
          name: fullName.trim(),
          level,
          company: company.trim() || undefined,
          phone: phone.trim() || undefined,
          cage_code: cageClean || undefined,
          sells: sells.trim() || undefined,
          first_bid: firstBid || undefined,
          self_packing: selfPacking || undefined,
          govscraper_email: gsEmail || undefined,
          consent,
          website_url: websiteUrl,
          attribution: getAttribution(),
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) {
        if (j.error === "valid email required") setErrorText("That email does not look right. Please check it and try again.");
        else if (j.error === "handle required") setErrorText("We could not read that @handle. Please type it the way YouTube shows it, like @yourhandle.");
        else setErrorText("");
        setStatus("error");
        return;
      }
      setSentAt(Date.now());
      setStatus("sent");
      identifyVisitor(email.trim());
      trackEvent("youtube_member_link_submitted", {
        level,
        newsletter_consent: consent,
        gave_govscraper_email: gsEmail !== "",
        gave_cage: cageClean !== "",
        gave_company: company.trim() !== "",
      });
    } catch {
      setErrorText("");
      setStatus("error");
    }
  }

  if (status === "sent") {
    const picked = LEVELS.find((l) => l.key === level);
    const gaveGsEmail = govscraperEmail.trim() !== "";
    return (
      <div ref={thanksRef} tabIndex={-1} className="bg-[#0c0f13] border border-[#03ACED]/30 rounded-2xl p-6 sm:p-8 scroll-mt-24 focus:outline-none">
        <p className="text-xl font-bold text-white mb-2">Thank you. We have your details.</p>
        <p className="text-[#bbb] text-sm leading-relaxed mb-5">
          We are matching your @handle to our YouTube member list.
        </p>
        {picked && (
          <>
            <p className="text-sm font-semibold text-white mb-1">
              What {picked.label} includes ({picked.price} a month)
            </p>
            <p className="text-xs text-white/40 leading-relaxed mb-4">
              Your level comes from the YouTube member list. If you picked the wrong one here, nothing breaks.
            </p>
            {perkGroups(picked.rank, sentAt).map((g) => (
              <div key={g.heading} className="mb-5">
                <p className="text-[11px] font-semibold text-[#03ACED] uppercase tracking-wider mb-2">{g.heading}</p>
                <ul className="space-y-2.5">
                  {g.perks.map((p) => (
                    <li key={p.title} className="flex gap-2 text-sm text-[#ccc] leading-relaxed">
                      <span className="text-[#03ACED] font-bold" aria-hidden="true">+</span>
                      <div>
                        <span className="font-semibold text-white">{p.title}</span>
                        {p.detail && <span className="block text-[#aaa]">{p.detail}</span>}
                        {p.trialSteps && (
                          <ol className="mt-1 space-y-1 list-decimal pl-5 text-[#aaa]">
                            <li>
                              Start the normal 7-day free trial at{" "}
                              <a href="https://www.govscraper.com" target="_blank" rel="noopener noreferrer" className="text-[#03ACED] underline">govscraper.com</a>.
                            </li>
                            <li>
                              {gaveGsEmail ? (
                                "You gave us your GovScraper signup email, so we know which account is yours."
                              ) : (
                                <>
                                  Send the email you signed up with to{" "}
                                  <a href={`mailto:${HELP_EMAIL}`} className="text-[#03ACED] underline">{HELP_EMAIL}</a>.
                                </>
                              )}
                            </li>
                            <li>Tristan adds 7 more days by hand. That makes 14.</li>
                          </ol>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
        {consent && (
          <p className="text-sm text-[#ccc] leading-relaxed mb-5">
            You are also signed up for The Weekly MeND. It goes out Friday nights.
          </p>
        )}
        <p className="text-xs text-white/40 leading-relaxed">
          Your perks keep showing up in the members posts on our YouTube channel. Questions? Email{" "}
          <a href={`mailto:${HELP_EMAIL}`} className="underline">{HELP_EMAIL}</a>.
        </p>
      </div>
    );
  }

  const packButton = (value: "yes" | "no", text: string) => (
    <button
      type="button"
      aria-pressed={selfPacking === value}
      onClick={() => setSelfPacking(selfPacking === value ? "" : value)}
      className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
        selfPacking === value
          ? "border-[#03ACED] bg-[#03ACED]/20 text-white"
          : "border-white/15 bg-white/[0.08] text-[#bbb] hover:border-white/30"
      }`}
    >
      {text}
    </button>
  );
  const bidButton = (value: "yes" | "no", text: string) => (
    <button
      type="button"
      aria-pressed={firstBid === value}
      onClick={() => setFirstBid(firstBid === value ? "" : value)}
      className={`flex-1 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors ${
        firstBid === value
          ? "border-[#03ACED] bg-[#03ACED]/20 text-white"
          : "border-white/15 bg-white/[0.08] text-[#bbb] hover:border-white/30"
      }`}
    >
      {text}
    </button>
  );

  return (
    <form onSubmit={submit} className="bg-[#0c0f13] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-4">
      <input
        type="text"
        name="website_url"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
      />

      <p className="text-xs text-white/50 leading-relaxed">
        The first 4 boxes are needed. Everything after that is optional.
      </p>

      <div>
        <label htmlFor="ytm-name" className={labelClass}>Name</label>
        <input id="ytm-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={120} autoComplete="name" placeholder="Your name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="ytm-email" className={labelClass}>Email</label>
        <input id="ytm-email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@company.com" className={inputClass} />
        <p className={helpClass}>YouTube does not give us this. We use it to reach you about your membership.</p>
      </div>
      <div>
        <label htmlFor="ytm-handle" className={labelClass}>YouTube @handle</label>
        <input id="ytm-handle" value={handle} onChange={(e) => setHandle(e.target.value)} required maxLength={200} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="@yourhandle" className={inputClass} />
        <p className={helpClass}>The one you joined with. A link to your channel works too.</p>
      </div>
      <div>
        <label htmlFor="ytm-level" className={labelClass}>Membership level</label>
        <select id="ytm-level" value={level} onChange={(e) => setLevel(e.target.value as Level | "")} required className={`${inputClass} appearance-none ${level ? "" : "text-white/40"}`}>
          <option value="" disabled className="bg-[#0c0f13]">Pick your level</option>
          {LEVELS.map((l) => (
            <option key={l.key} value={l.key} className="bg-[#0c0f13] text-white">{l.label} ({l.price} a month)</option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-white/10">
        <p className="text-sm font-bold text-white">Optional</p>
        <p className="text-xs text-white/50 leading-relaxed">Skip any of these. They help us set up your perks faster.</p>
      </div>

      <div>
        <label htmlFor="ytm-gs-email" className={labelClass}>GovScraper email address {optionalTag}</label>
        <input id="ytm-gs-email" type="email" inputMode="email" value={govscraperEmail} onChange={(e) => setGovscraperEmail(e.target.value)} maxLength={254} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Your GovScraper email address" className={inputClass} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ytm-company" className={labelClass}>Company name {optionalTag}</label>
          <input id="ytm-company" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={120} autoComplete="organization" placeholder="Your company" className={inputClass} />
        </div>
        <div>
          <label htmlFor="ytm-phone" className={labelClass}>Phone {optionalTag}</label>
          <input id="ytm-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={40} autoComplete="tel" placeholder="(555) 555-5555" className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="ytm-cage" className={labelClass}>CAGE code {optionalTag}</label>
        <input id="ytm-cage" value={cage} onChange={(e) => setCage(e.target.value)} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="5 letters or numbers" aria-invalid={cageBad} aria-describedby="ytm-cage-help" className={`${inputClass} uppercase placeholder:normal-case`} />
        <p id="ytm-cage-help" className={cageBad ? "text-[11px] text-amber-400 mt-1.5 leading-relaxed" : helpClass}>
          {cageBad ? "A CAGE code is 5 letters or numbers. Fix it or leave this box empty." : "Leave it empty if you do not have one yet."}
        </p>
      </div>
      <div>
        <label htmlFor="ytm-sells" className={labelClass}>What you sell, or the FSCs you bid {optionalTag}</label>
        <textarea id="ytm-sells" value={sells} onChange={(e) => setSells(e.target.value)} maxLength={500} rows={2} placeholder="Example: fasteners and hardware, FSC 5305 and 5340" className={`${inputClass} resize-y`} />
      </div>
      <div role="group" aria-labelledby="ytm-bid-label">
        <p id="ytm-bid-label" className={labelClass}>Have you placed a DIBBS bid yet? {optionalTag}</p>
        <div className="flex gap-3">
          {bidButton("yes", "Yes")}
          {bidButton("no", "Not yet")}
        </div>
      </div>
      <div role="group" aria-labelledby="ytm-pack-label">
        <p id="ytm-pack-label" className={labelClass}>Do you handle packaging and labeling yourself? {optionalTag}</p>
        <div className="flex gap-3">
          {packButton("yes", "Yes")}
          {packButton("no", "No")}
        </div>
      </div>
      <label className="flex items-start gap-3 cursor-pointer pt-1">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#03ACED]" />
        <span className="text-sm text-[#ccc] leading-relaxed">
          Also send me The Weekly MeND, one email every Friday night with our real numbers and DLA tips. <span className="text-white/35">(optional)</span>
        </span>
      </label>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-400">
          {errorText || "Something went wrong. Please check your email and @handle, then try again."}
        </p>
      )}
      <button type="submit" disabled={status === "sending"}
        className="w-full px-8 py-3.5 bg-[#03ACED] text-white rounded-lg font-bold hover:bg-[#0290c8] transition-colors disabled:opacity-50">
        {status === "sending" ? "Sending..." : "Send My Details"}
      </button>
      <p className="text-[11px] text-white/25 text-center">We will never share your details.</p>
    </form>
  );
}
