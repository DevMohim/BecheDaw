"use client";

import { useState } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SellerOverviewSalesChart } from "@/lib/apiActions/dashboard/dashboard.action";

type ChartRange = "daily" | "monthly";

const RANGE_TABS: { value: ChartRange; label: string }[] = [
  { value: "daily", label: "Last 7 Days" },
  { value: "monthly", label: "Monthly" },
];

function formatPrice(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `৳${safe.toLocaleString("en-US")}`;
}

function formatCompact(value: number) {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe >= 1_000_000)
    return `৳${(safe / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1_000)
    return `৳${(safe / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return `৳${Math.round(safe)}`;
}

interface TooltipEntry {
  name?: string;
  value?: number | string;
  dataKey?: string | number;
  color?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const revenue = Number(
    payload.find((entry) => entry.dataKey === "revenue")?.value ?? 0,
  );
  const orders = Number(
    payload.find((entry) => entry.dataKey === "orders")?.value ?? 0,
  );

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 text-xs shadow-[0_14px_35px_-12px_rgba(15,23,42,0.25)]">
      <p className="font-heading text-sm font-bold text-[#0F172A]">{label}</p>
      <div className="mt-2 space-y-1.5">
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-[#64748B]">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#16A34A]"
              aria-hidden="true"
            />
            Revenue
          </span>
          <span className="font-semibold text-[#0F172A] tabular-nums">
            {formatPrice(revenue)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-[#64748B]">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]"
              aria-hidden="true"
            />
            Orders
          </span>
          <span className="font-semibold text-[#0F172A] tabular-nums">
            {Number.isFinite(orders) ? Math.trunc(orders) : 0}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive Recharts revenue + orders chart. Revenue comes from paid orders
 * that are not cancelled/refunded; the order count includes every order placed
 * in the bucket.
 */
export default function SellerOverviewChart({
  data,
}: {
  data: SellerOverviewSalesChart;
}) {
  const [range, setRange] = useState<ChartRange>("daily");

  const points = range === "daily" ? (data.daily ?? []) : (data.monthly ?? []);

  const hasActivity = points.some(
    (point) => point.orders > 0 || point.revenue > 0,
  );
  const rangeRevenue = points.reduce(
    (sum, point) => sum + (Number.isFinite(point.revenue) ? point.revenue : 0),
    0,
  );
  const rangeOrders = points.reduce(
    (sum, point) =>
      sum + (Number.isFinite(point.orders) ? Math.trunc(point.orders) : 0),
    0,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#64748B]">
          <span>
            Range revenue:{" "}
            <span className="font-heading text-sm font-bold text-[#15803D] tabular-nums">
              {formatPrice(rangeRevenue)}
            </span>
          </span>
          <span>
            Orders:{" "}
            <span className="font-heading text-sm font-bold text-[#0F172A] tabular-nums">
              {rangeOrders}
            </span>
          </span>
        </div>

        <div
          role="group"
          aria-label="Chart range"
          className="inline-flex w-fit rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
        >
          {RANGE_TABS.map((tab) => {
            const active = range === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(tab.value)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]/40",
                  active
                    ? "bg-white text-[#15803D] shadow-sm"
                    : "text-[#64748B] hover:text-[#0F172A]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {!hasActivity ? (
        <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#16A34A]/10 text-[#16A34A]">
            <BarChart3 className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-3 font-heading text-sm font-bold text-[#0F172A]">
            No sales data yet
          </p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#64748B]">
            {range === "daily"
              ? "Orders from the last 7 days will appear here as buyers shop your listings."
              : "Monthly revenue and order volume will appear once you start making sales."}
          </p>
        </div>
      ) : (
        <div
          className="h-[280px] w-full min-w-0"
          role="img"
          aria-label={`${range === "daily" ? "Last 7 days" : "Monthly"} revenue and orders chart`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={points}
              margin={{ top: 8, right: 4, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="sellerRevenueFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#16A34A" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#16A34A" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#E2E8F0"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
                interval="preserveStartEnd"
                tickMargin={8}
              />
              <YAxis
                yAxisId="revenue"
                tickLine={false}
                axisLine={false}
                width={58}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickFormatter={(value) => formatCompact(Number(value))}
              />
              <YAxis
                yAxisId="orders"
                orientation="right"
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={30}
                tick={{ fill: "#64748B", fontSize: 11 }}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "rgba(22, 163, 74, 0.06)" }}
              />
              <Bar
                yAxisId="orders"
                dataKey="orders"
                name="Orders"
                fill="#F59E0B"
                fillOpacity={0.85}
                radius={[6, 6, 0, 0]}
                barSize={range === "daily" ? 18 : 28}
              />
              <Area
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#16A34A"
                strokeWidth={2.5}
                fill="url(#sellerRevenueFill)"
                activeDot={{
                  r: 4,
                  fill: "#16A34A",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
