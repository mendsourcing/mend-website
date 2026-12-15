import type { Metadata } from "next";
import YoutubeMemberLinkForm from "@/components/YoutubeMemberLinkForm";

// Members only page: the link goes in members posts on YouTube. Kept out of
// search, the sitemap and the nav on purpose.
export const metadata: Metadata = {
  title: "YouTube Member Details | MeND Sourcing Solutions",
  description: "MeND Sourcing channel members: tell us who you are so we can match your YouTube membership.",
  alternates: { canonical: "/youtube-members" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

// The welcome video for channel members. Paste the YouTube video id here
// (the part after "v=" in the link) when the video is up. Empty = the
// "coming soon" box is shown in its place.
const WELCOME_VIDEO_ID = "";

const steps = [
  { title: "Tell us who you are", desc: "Your name, email, level and the @handle you joined with on YouTube. Four boxes. The rest is optional." },
  { title: "We match your handle", desc: "We check it against our YouTube member list. A person does this by hand." },
  { title: "We can reach you", desc: "Your perks keep showing up in the members posts on YouTube. With your email we can also set up the things we do by hand, like the extra GovScraper trial days." },
];

export default function YoutubeMembersPage() {
  return (
    <section className="relative pt-[72px] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#03ACED]/10 via-transparent to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-15 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[auto_1fr] gap-x-12 gap-y-10 items-start">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#03ACED]/15 border border-[#03ACED]/40 rounded-full text-xs font-semibold text-[#03ACED] uppercase tracking-wider mb-6">
              YouTube Members
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight mb-6">
              Tell Us Who You Are, <span className="text-[#03ACED]">YouTube Member</span>
            </h1>
            <p className="text-lg text-[#ccc] leading-relaxed mb-4">
              Thank you for joining the channel. YouTube does not share your name or email with us, so we have no way to reach you outside YouTube until you tell us who you are.
            </p>
            <p className="text-sm text-[#03ACED] font-semibold">
              It takes under a minute. You only need to do it once.
            </p>
            <div className="mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04]">
              {WELCOME_VIDEO_ID ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${WELCOME_VIDEO_ID}?rel=0`}
                  title="Welcome to the MeND YouTube War Room"
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#03ACED]/50 bg-[#03ACED]/15">
                    <span className="ml-1 block h-0 w-0 border-y-[9px] border-l-[15px] border-y-transparent border-l-[#03ACED]" />
                  </span>
                  <p className="font-bold text-white">Welcome to the YouTube War Room</p>
                  <p className="text-sm text-[#999]">A short welcome video from Tristan is coming soon.</p>
                </div>
              )}
            </div>
          </div>
          {/* On a phone the form comes right after the intro, before the steps. */}
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 rounded-2xl border border-[#03ACED]/30 shadow-[0_0_40px_rgba(3,172,237,0.15)] overflow-hidden">
            <YoutubeMemberLinkForm />
          </div>
          <div className="max-w-2xl">
            <ol className="space-y-5">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#03ACED]/15 border border-[#03ACED]/40 text-sm font-black text-[#03ACED]">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-bold text-white">{s.title}</p>
                    <p className="text-sm text-[#bbb] leading-relaxed">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="text-sm text-[#999] leading-relaxed mt-10">
              Not sure what your handle is? Open YouTube, tap your picture, and look for the name that starts with @ under your channel name.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
