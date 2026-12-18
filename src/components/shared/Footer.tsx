// src/components/shared/Footer.tsx
import Link from "next/link";
import { ArrowUpRight, MapPin, Recycle } from "lucide-react";

const quickLinks = [
  { label: "Browse", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Become a Seller", href: "/dashboard/user/become-seller" },
];

const supportLinks = [
  { label: "FAQ", href: "/faq" },
  { label: "Safety Tips", href: "/safety" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
];

const linkClass =
  "inline-flex items-center gap-1 text-sm text-white/70 transition-colors hover:text-[#86EFAC] focus-visible:rounded focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A] focus-visible:outline-none";

const headingClass =
  "font-heading text-sm font-bold tracking-wider text-white uppercase";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#0F172A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A] focus-visible:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <Recycle aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="font-heading text-lg font-extrabold tracking-tight text-white">
                BecheDaw<span className="text-[#86EFAC]">.com</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              Old Things, New Homes. A trusted marketplace for buying and
              selling pre-owned goods across Bangladesh.
            </p>
          </div>

          {/* Quick links */}
          <nav aria-labelledby="footer-quick-links">
            <h3 id="footer-quick-links" className={headingClass}>
              Quick Links
            </h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support */}
          <nav aria-labelledby="footer-support">
            <h3 id="footer-support" className={headingClass}>
              Support
            </h3>
            <ul className="mt-4 space-y-3">
              {supportLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className={linkClass}>
                    {label}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className={headingClass}>Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#86EFAC]"
                />
                <span>Faridpur / Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} BecheDaw.com. All rights reserved.</p>
          <p>Old Things, New Homes.</p>
        </div>
      </div>
    </footer>
  );
}
