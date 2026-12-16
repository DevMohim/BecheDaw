import Link from "next/link";
import { BadgeCheck, Recycle, ShieldCheck, Truck } from "lucide-react";
import type { ReactNode } from "react";

const highlights = [
  { icon: ShieldCheck, text: "Verified sellers and secure payments" },
  { icon: Truck, text: "Track every order from confirmed to delivered" },
  { icon: BadgeCheck, text: "Honest reviews after every completed order" },
];

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:py-14">
      {/* Subtle decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(22,163,74,0.08),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.06),transparent_40%)]"
      />

      <div className="grid w-full max-w-5xl overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-[0_18px_45px_-22px_rgba(15,23,42,0.25)] lg:grid-cols-[1fr_1.15fr]">
        {/* Brand panel (desktop) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#15803D] via-[#16A34A] to-[#0f6b33] p-8 text-white lg:flex xl:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#F59E0B]/20 blur-3xl"
          />

          <Link
            href="/"
            className="relative flex w-fit items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Recycle className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight">
              BecheDaw<span className="text-[#FCD34D]">.com</span>
            </span>
          </Link>

          <div className="relative space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FCD34D]" />
              Old Things, New Homes
            </span>
            <h2 className="font-heading text-3xl leading-tight font-bold xl:text-[34px]">
              Give pre-loved items a second story.
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-green-50/90">
              Buy and sell quality pre-owned goods in a community built on
              trust, clarity, and fair prices.
            </p>
          </div>

          <ul className="relative space-y-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-green-50">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </aside>

        {/* Form panel */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <div className="mb-6 space-y-1.5 lg:mb-7">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[28px]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[#64748B]">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
