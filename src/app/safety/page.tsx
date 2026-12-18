// app/safety/page.tsx
import Link from "next/link";
import {
  AlertTriangle,
  Eye,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Safety Tips | BecheDaw",
  description: "Stay safe when buying and selling pre-owned items on BecheDaw.",
};

const tips = [
  {
    icon: Wallet,
    title: "Pay only through BecheDaw",
    text: "Complete every payment on the platform. Payments made outside BecheDaw are not protected by our escrow process.",
  },
  {
    icon: MessageSquare,
    title: "Keep conversations on the platform",
    text: "Avoid sharing personal bank details, OTPs, or card numbers with anyone, even if they claim to be from BecheDaw.",
  },
  {
    icon: Eye,
    title: "Inspect before you confirm",
    text: "Check the item carefully on delivery. Only mark an order as delivered once you are satisfied with it.",
  },
  {
    icon: MapPin,
    title: "Meet in public places",
    text: "If you meet in person to hand over an item, choose a busy, public place and bring someone with you when possible.",
  },
  {
    icon: ShieldCheck,
    title: "Check seller details",
    text: "Look at a seller's ratings, reviews, and verified status before you order. Be cautious with new accounts that have no history.",
  },
  {
    icon: AlertTriangle,
    title: "Trust your instincts",
    text: "If a deal looks too good to be true, asks you to skip the platform, or pressures you to act fast, stop and report it.",
  },
];

const redFlags = [
  "Asking you to pay by mobile transfer or bank deposit outside the platform",
  "Requests for your OTP, PIN, or password",
  "Prices far below market value for brand-new items",
  "Pressure to decide immediately or to move the chat elsewhere",
  "Refusal to show the actual item or to answer simple questions",
];

export default function SafetyPage() {
  return (
    <main className="bg-[#F8FAFC]">
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Safety
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Safety tips for buyers and sellers
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#64748B]">
            A few simple habits can keep your transactions safe and smooth.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tips.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-heading text-base font-bold text-[#0F172A]">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#64748B]">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#0F172A]">
            <AlertTriangle
              aria-hidden="true"
              className="h-5 w-5 text-[#F59E0B]"
            />
            Warning signs to watch for
          </h2>
          <ul className="mt-4 space-y-3">
            {redFlags.map((flag) => (
              <li
                key={flag}
                className="flex gap-3 text-sm leading-6 text-[#0F172A]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]"
                />
                {flag}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-col items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#0F172A]">
              Something looks wrong?
            </p>
            <p className="text-sm text-[#64748B]">
              Report it to us so we can review the listing or account.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
          >
            Report an issue
          </Link>
        </div>
      </section>
    </main>
  );
}
