"use client";

import { getAttribution } from "@/lib/attribution";
import { trackLead } from "@/lib/analytics";
import { useState } from "react";
import TurnstileWidget from "./TurnstileWidget";

const topics = [
  "GovPacking - Packaging Needs",
  "GovScraper - Automated Opportunity Tool",
  "GovTraining - Government Training",
  "Request for Quote on Item",
  "Other",
];

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!turnstileToken) {
      setStatus("error");
      return;
    }
    setStatus("sending");

    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attribution: getAttribution(),
          firstName: data.get("firstName"),
          lastName: data.get("lastName"),
          email: data.get("email"),
          phone: data.get("phone"),
          company: data.get("company"),
          topic: data.get("topic"),
          message: data.get("message"),
          turnstileToken,
        }),
      });

      if (res.ok) {
        setStatus("sent");
        trackLead("contact", { company: String(data.get("company") || "") }, data.get("email"));
        form.reset();
      } else {
        setStatus("error");
        setTurnstileToken("");
        setTurnstileKey((k) => k + 1);
      }
    } catch {
      setStatus("error");
      setTurnstileToken("");
      setTurnstileKey((k) => k + 1);
    }
  }

  if (status === "sent") {
    return (
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-12 text-center">
        <div className="text-4xl mb-4">&#9989;</div>
        <h3 className="text-2xl font-bold mb-2">Thank You!</h3>
        <p className="text-[#bbb]">
          We&apos;ll get back to you within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8 md:p-12"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">
            First Name *
          </label>
          <input
            name="firstName"
            required
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
            placeholder="John"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">
            Last Name
          </label>
          <input
            name="lastName"
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
            placeholder="Doe"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">
            Email *
          </label>
          <input
            name="email"
            type="email"
            required
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
            placeholder="john@company.com"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#bbb] mb-2">
            Phone
          </label>
          <input
            name="phone"
            type="tel"
            pattern="\(\d{3}\) \d{3}-\d{4}"
            maxLength={14}
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
            placeholder="(555) 000-0000"
            onInput={(e) => {
              const input = e.currentTarget;
              let v = input.value.replace(/\D/g, "").slice(0, 10);
              if (v.length >= 7) v = `(${v.slice(0,3)}) ${v.slice(3,6)}-${v.slice(6)}`;
              else if (v.length >= 4) v = `(${v.slice(0,3)}) ${v.slice(3)}`;
              else if (v.length >= 1) v = `(${v}`;
              input.value = v;
            }}
          />
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">
          Company *
        </label>
        <input
          name="company"
          required
          className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
          placeholder="Company Name"
        />
      </div>
      <div className="mb-4">
        <label className="block text-xs font-medium text-[#bbb] mb-2">
          Topic
        </label>
        <select
          name="topic"
          className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors"
        >
          <option value="" className="bg-[#111]">
            Select a topic...
          </option>
          {topics.map((t) => (
            <option key={t} value={t} className="bg-[#111]">
              {t}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-6">
        <label className="block text-xs font-medium text-[#bbb] mb-2">
          Message
        </label>
        <textarea
          name="message"
          rows={4}
          className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-lg text-white text-sm outline-none focus:border-[#03ACED] transition-colors resize-none"
          placeholder="Tell us about your needs..."
        />
      </div>
      <TurnstileWidget
        key={turnstileKey}
        onVerify={setTurnstileToken}
        className="mb-4 flex justify-center"
      />
      <button
        type="submit"
        disabled={status === "sending" || !turnstileToken}
        className="w-full py-4 bg-[#03ACED] text-black font-bold text-sm rounded-lg hover:bg-[#02a0db] transition-colors disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send Message →"}
      </button>
      {status === "error" && (
        <p className="text-red-400 text-sm mt-3 text-center">
          Something went wrong. Please email us directly at
          sales@mendsourcing.com
        </p>
      )}
    </form>
  );
}
