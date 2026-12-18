// app/faq/page.tsx
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ | BecheDaw",
  description:
    "Frequently asked questions about buying and selling on BecheDaw.",
};

type FaqGroup = {
  title: string;
  items: { question: string; answer: string }[];
};

const groups: FaqGroup[] = [
  {
    title: "Buying",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Open a listing, click Buy Now, and complete the secure payment. Your order is confirmed once the payment is verified.",
      },
      {
        question: "Is my payment safe?",
        answer:
          "Payments are verified on our server through our payment gateway. Seller payouts are released only after you confirm delivery.",
      },
      {
        question: "How do I confirm delivery?",
        answer:
          "Go to your orders page, open the order, and mark it as delivered. After that you can leave a review for the seller.",
      },
      {
        question: "Can I save listings for later?",
        answer:
          "Yes. Use the heart icon on any listing to add it to your wishlist. You can see saved items in your dashboard.",
      },
    ],
  },
  {
    title: "Selling",
    items: [
      {
        question: "How do I become a seller?",
        answer:
          "Register and choose Sell, or apply from your user dashboard. Your application is reviewed by our admin team.",
      },
      {
        question: "Why is my listing not visible yet?",
        answer:
          "New listings are reviewed before they go public. Once approved, they appear in browse results and search.",
      },
      {
        question: "When do I get paid?",
        answer:
          "Your payout is released after the buyer confirms delivery of the order.",
      },
      {
        question: "What happens if an item sells?",
        answer:
          "The listing is marked as sold and is removed from public browsing. Your order and payment history stays available in your dashboard.",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        question: "Do I need an account to browse?",
        answer:
          "No. You can browse listings and categories freely. You need an account to buy, sell, save items, or contact a seller.",
      },
      {
        question: "I forgot my password. What should I do?",
        answer:
          "Use the password reset option on the login page. If you still have trouble, contact us and we will help.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <main className="bg-[#F8FAFC]">
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Help center
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#64748B]">
            Quick answers about buying, selling, and managing your account on
            BecheDaw.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        {groups.map((group) => (
          <div key={group.title}>
            <h2 className="font-heading text-xl font-bold text-[#0F172A]">
              {group.title}
            </h2>
            <div className="mt-4 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
              {group.items.map((item) => (
                <details key={item.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[#0F172A] transition-colors hover:text-[#15803D] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                    {item.question}
                    <ChevronDown
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-[#64748B] transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-[#64748B]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        ))}

        <div className="flex flex-col items-start gap-3 rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#0F172A]">Still need help?</p>
            <p className="text-sm text-[#64748B]">
              Send us a message and we will get back to you.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D]"
          >
            Contact us
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
