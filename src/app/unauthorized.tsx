import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100 text-amber-700 mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M12 1v3M12 21v3M4.93 4.93l2.83 2.83a2 2 0 1 1 2.83 2.83M2 12h3m15.56 4.48l2.83 2.83a2 2 0 1 1 2.83 2.83M2 12h3m-7.08-7.08l2.83-2.83a2 2 0 1 1 2.83 2.83M9 10h.01M15 10h.01M 9 7v.01M 15 7v.01M 12 3v.01" />
          </svg>
        </span>
        <h2 className="font-heading text-2xl font-bold text-[#0F172A] mb-2">
          Unauthorized
        </h2>
        <p className="text-[#64748B] mb-8 max-w-md mx-auto">
          You don't have permission to view this page. Please sign in or return
          to the home page.
        </p>
        <Button variant="default" className="mt-4" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </div>
    </main>
  );
}
