import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import ChatbotWidget from "@/components/chat/ChatbotWidget";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BecheDaw.com — Old Things, New Homes",
    template: "%s | BecheDaw.com",
  },
  description:
    "BecheDaw is a trusted community marketplace to buy and sell pre-owned goods. Old Things, New Homes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
    suppressContentEditableWarning
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-[#F8FAFC] text-[#0F172A]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatbotWidget />
        <Toaster
          position="bottom-right"
          duration={1000}
          offset={{ bottom: 80, right: 24 }}
          mobileOffset={{ bottom: 72, right: 16 }}
          richColors
          toastOptions={{
            style: {
              borderRadius: "12px",
              fontFamily: "var(--font-inter), sans-serif",
            },
          }}
        />
      </body>
    </html>
  );
}
