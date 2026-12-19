export default function UserDashboardLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-56 animate-pulse rounded-xl bg-[#E2E8F0]" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-full bg-[#E2E8F0]" />
        </div>
        <div className="h-10 w-40 animate-pulse rounded-xl bg-[#E2E8F0]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-[92px] animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="h-80 animate-pulse rounded-xl border border-[#E2E8F0] bg-white lg:col-span-3" />
        <div className="h-80 animate-pulse rounded-xl border border-[#E2E8F0] bg-white lg:col-span-2" />
      </div>
    </div>
  );
}
