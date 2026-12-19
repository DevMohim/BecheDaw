import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  notFound();
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-100 text-red-600 mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#0F172A] mb-2">Page Not Found</h2>
        <p className="text-[#64748B] mb-8 max-w-md mx-auto">
          The page you are looking for doesn't exist. It might have been removed
          or the URL is incorrect.
        </p>
        <Button variant="default" className="mt-4" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </div>
    </main>
  );
}
