// app/privacy/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | BecheDaw",
  description:
    "How BecheDaw collects, uses, and protects your personal information.",
};

// Update these values before launch
const LAST_UPDATED = "December 19, 2026";
const CONTACT_EMAIL = "support@example.com";

const sections = [
  {
    title: "1. Information we collect",
    body: [
      "Account details such as your name, email address, phone number, and address when you register or update your profile.",
      "Seller application details, including business information and the document number you provide for verification.",
      "Order, payment status, and delivery information needed to complete transactions.",
      "Basic technical data such as device type and pages visited, used to keep the platform secure and working well.",
    ],
  },
  {
    title: "2. How we use your information",
    body: [
      "To create and manage your account, process orders, and support payments and deliveries.",
      "To review seller applications and listings, and to prevent fraud and misuse.",
      "To send important updates about your orders, listings, or account.",
    ],
  },
  {
    title: "3. Payments",
    body: [
      "Payment processing is handled by our payment partners. We do not store full card numbers on our own servers.",
    ],
  },
  {
    title: "4. Sharing your information",
    body: [
      "We share only the information needed for a transaction, such as delivery details shared between a buyer and a seller.",
      "We may share information with service providers who help us run the platform, or when required by law.",
      "We do not sell your personal information.",
    ],
  },
  {
    title: "5. Data security",
    body: [
      "We use reasonable technical and organisational measures to protect your data, including server-side verification and access controls. No system is completely secure, so please keep your password private.",
    ],
  },
  {
    title: "6. Your choices",
    body: [
      "You can view and update your profile information in your dashboard. You can also contact us to request access to or deletion of your personal data, subject to legal and transaction record requirements.",
    ],
  },
  {
    title: "7. Cookies and sessions",
    body: [
      "We use cookies and similar technologies to keep you signed in and to keep the platform secure.",
    ],
  },
  {
    title: "8. Changes to this policy",
    body: [
      "We may update this policy from time to time. The latest version will always be posted on this page with an updated date.",
    ],
  },
  {
    title: "9. Contact",
    body: [`For privacy questions, contact us at ${CONTACT_EMAIL}.`],
  },
];

export default function PrivacyPage() {
  return (
    <main className="bg-[#F8FAFC]">
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <span className="text-sm font-semibold tracking-wider text-[#16A34A] uppercase">
            Legal
          </span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#64748B]">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      <article className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-heading text-xl font-bold text-[#0F172A]">
              {section.title}
            </h2>
            <ul className="mt-3 space-y-3">
              {section.body.map((paragraph) => (
                <li
                  key={paragraph}
                  className="flex gap-3 text-sm leading-7 text-[#64748B] sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]"
                  />
                  <span>{paragraph}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </main>
  );
}
